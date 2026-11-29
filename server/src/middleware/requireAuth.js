import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../errors/appError.js";

export default function requireAuth(req, res, next) {
  const token = req.cookies?.access_token;
  if (!token) return next(new AppError("UNAUTHENTICATED"));
  try {
    const payload = jwt.verify(token, env.accessTokenSecret, {
      algorithms: ["HS256"],
    });
    if (payload.type !== "access") throw new Error("Invalid token type");
    req.user = { id: Number(payload.sub), role: payload.role };
    return next();
  } catch (error) {
    return next(
      new AppError(
        error.name === "TokenExpiredError"
          ? "TOKEN_EXPIRED"
          : "UNAUTHENTICATED",
      ),
    );
  }
}

export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) return next(new AppError("FORBIDDEN"));
    return next();
  };
