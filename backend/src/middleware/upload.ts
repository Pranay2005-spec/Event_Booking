import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ApiError } from './errorHandler';

/** Everything served under /media lives in backend/public. */
export const PUBLIC_DIR = path.resolve(__dirname, '../../public');
export const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');
export const UPLOAD_URL_PREFIX = '/media/uploads/';
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const extensions: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

// The server owns the uploads directory; make sure it exists on boot.
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, UPLOADS_DIR),
  filename: (_req, file, callback) => {
    const extension = extensions[file.mimetype] ?? '.jpg';
    callback(null, `${randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!extensions[file.mimetype]) {
      callback(ApiError.badRequest('Upload a JPEG, PNG, WebP or GIF image'));
      return;
    }
    callback(null, true);
  },
});

/** Parses a single `image` file field and surfaces friendly errors. */
export const uploadEventImage = (req: Request, res: Response, next: NextFunction) => {
  upload.single('image')(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      next(
        ApiError.badRequest(
          error.code === 'LIMIT_FILE_SIZE'
            ? `Image must be ${MAX_IMAGE_BYTES / (1024 * 1024)} MB or smaller`
            : error.message,
        ),
      );
      return;
    }

    next(error);
  });
};

export const uploadedFileUrl = (filename: string) => `${UPLOAD_URL_PREFIX}${filename}`;

/** Deletes a previously uploaded file, ignoring anything outside our uploads dir. */
export const removeUploadedFile = async (imageUrl?: string | null) => {
  if (!imageUrl || !imageUrl.startsWith(UPLOAD_URL_PREFIX)) return;

  const target = path.join(UPLOADS_DIR, path.basename(imageUrl));
  await fs.promises.rm(target, { force: true });
};
