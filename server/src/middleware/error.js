import { AppError } from "../errors/appError.js";

export function notFound(req, res, next) {
  next(new AppError("NOT_FOUND"));
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.type === "entity.parse.failed" || error.type === "entity.too.large")
    error = new AppError("VALIDATION_ERROR");
  if (error instanceof AppError) {
    const body = { code: error.code, message: error.message };
    if (error.fields) body.fields = error.fields;
    return res.status(error.status).json(body);
  }
  console.error(error);
  const appError = new AppError("INTERNAL_ERROR");
  return res
    .status(appError.status)
    .json({ code: appError.code, message: appError.message });
}
