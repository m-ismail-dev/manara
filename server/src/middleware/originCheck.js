import { env } from "../config/env.js";
import { AppError } from "../errors/appError.js";

const writeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);
export default function originCheck(req, res, next) {
  if (!writeMethods.has(req.method)) return next();
  if (!req.headers.origin) return next();
  const sameOrigin =
    `${req.protocol}://${req.get("host")}` === req.headers.origin;
  const allowedOrigin = env.allowedOrigin
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .includes(req.headers.origin);
  if (sameOrigin || allowedOrigin) return next();
  return next(new AppError("FORBIDDEN"));
}
