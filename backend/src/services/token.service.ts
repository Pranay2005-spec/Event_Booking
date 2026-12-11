import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { Role } from '../generated/prisma/enums';

export interface TokenPayload {
  sub: string;
  role: Role;
}

const ISSUER = 'event-ticket-booking-api';

export const signToken = (payload: TokenPayload): string =>
  jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    issuer: ISSUER,
  });

export const verifyToken = (token: string): TokenPayload => {
  const decoded = jwt.verify(token, env.JWT_SECRET, { issuer: ISSUER });
  if (typeof decoded === 'string' || !decoded.sub) {
    throw new Error('Invalid token payload');
  }

  return {
    sub: String(decoded.sub),
    role: decoded.role as Role,
  };
};
