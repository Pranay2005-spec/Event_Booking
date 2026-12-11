import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env';

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly errors?: unknown;

  constructor(statusCode: number, message: string, errors?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = 'Bad request', errors?: unknown) {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = 'Authentication required') {
    return new ApiError(401, message);
  }

  static forbidden(message = 'You do not have permission to perform this action') {
    return new ApiError(403, message);
  }

  static notFound(message = 'Resource not found') {
    return new ApiError(404, message);
  }

  static conflict(message = 'Request conflicts with the current state') {
    return new ApiError(409, message);
  }
}

interface PrismaLikeError {
  code: string;
}

const isPrismaError = (error: unknown): error is PrismaLikeError =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  typeof (error as { code?: unknown }).code === 'string';

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction) => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} was not found`));
};

export const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.errors ? { errors: error.errors } : {}),
    });
  }

  if (error instanceof ZodError) {
    const details = error.issues.map((issue) => ({
      field: issue.path.join('.') || 'request',
      message: issue.message,
    }));

    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: details,
    });
  }

  if (isPrismaError(error)) {
    if (error.code === 'P2002') {
      return res.status(409).json({
        success: false,
        message: 'A record with this unique value already exists',
      });
    }

    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'The requested record was not found',
      });
    }

    if (error.code === 'P2003') {
      return res.status(409).json({
        success: false,
        message: 'This record is still referenced by other data',
      });
    }
  }

  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON body',
    });
  }

  console.error('[Unhandled error]', error);

  return res.status(500).json({
    success: false,
    message: 'An unexpected error occurred',
    ...(env.isProduction ? {} : { debug: error instanceof Error ? error.message : String(error) }),
  });
};
