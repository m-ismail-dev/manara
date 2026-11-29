import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { AppError } from "../errors/appError.js";

export const uploadDir = path.resolve(process.cwd(), "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, done) =>
    done(
      null,
      `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`,
    ),
});
const materialExtensions = new Set([
  ".pdf",
  ".ppt",
  ".pptx",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".png",
  ".jpg",
]);
const submissionExtensions = new Set([...materialExtensions, ".zip"]);

function makeUpload(allowedExtensions) {
  return multer({
    storage,
    limits: { fileSize: 20 * 1024 * 1024 },
    fileFilter: (req, file, done) => {
      const extension = path.extname(file.originalname).toLowerCase();
      done(
        allowedExtensions.has(extension)
          ? null
          : new Error("File type is not allowed"),
        allowedExtensions.has(extension),
      );
    },
  });
}

export const materialUpload = makeUpload(materialExtensions);
export const submissionUpload = makeUpload(submissionExtensions);
export function uploadError(error, req, res, next) {
  if (
    error instanceof multer.MulterError ||
    error?.message === "File type is not allowed"
  )
    return next(new AppError("VALIDATION_ERROR"));
  return next(error);
}
export const removeStoredFile = async (storedName) =>
  fs.promises.unlink(path.join(uploadDir, storedName)).catch(() => {});
export const filePath = (storedName) => {
  const resolved = path.resolve(uploadDir, storedName);
  return resolved.startsWith(`${uploadDir}${path.sep}`) ? resolved : null;
};
