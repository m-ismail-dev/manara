import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { ApiError } from '../errors/apiError.js';

export const uploadDir = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, done) => done(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
});
const allowed = new Set(['.pdf', '.ppt', '.pptx', '.doc', '.docx', '.xls', '.xlsx', '.png', '.jpg', '.jpeg', '.zip']);
export const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 }, fileFilter: (req, file, done) => done(null, allowed.has(path.extname(file.originalname).toLowerCase())) });
export function uploadError(error, req, res, next) {
  if (error instanceof multer.MulterError || error?.message === 'File type is not allowed') return next(new ApiError('VALIDATION_ERROR'));
  return next(error);
}
export const removeStoredFile = async (storedName) => fs.promises.unlink(path.join(uploadDir, storedName)).catch(() => {});
export const filePath = (storedName) => {
  const resolved = path.resolve(uploadDir, storedName);
  return resolved.startsWith(`${uploadDir}${path.sep}`) ? resolved : null;
};
