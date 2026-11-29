import rateLimit from "express-rate-limit";
import { AppError } from "../errors/appError.js";

export function makeLimiter({ windowMs, max, skipSuccessfulRequests = false }) {
  return rateLimit({
    windowMs,
    limit: max,
    skipSuccessfulRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next) => next(new AppError("RATE_LIMITED")),
  });
}
