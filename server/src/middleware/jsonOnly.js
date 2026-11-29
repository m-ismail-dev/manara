import { AppError } from "../errors/appError.js";

const writeMethods = new Set(["POST", "PUT", "PATCH"]);

export default function jsonOnly(req, res, next) {
  if (!writeMethods.has(req.method)) return next();
  if (
    (req.method === "POST" && req.path === "/materials") ||
    (req.method === "PUT" && /^\/assignments\/\d+\/submission$/.test(req.path))
  )
    return next();
  const hasBody =
    Number(req.headers["content-length"] ?? 0) > 0 ||
    "transfer-encoding" in req.headers;
  if (hasBody && !req.is("application/json"))
    return next(new AppError("UNSUPPORTED_MEDIA_TYPE"));
  return next();
}
