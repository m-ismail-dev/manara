import rateLimit from 'express-rate-limit';
import { ApiError } from '../errors/apiError.js';

export function makeLimiter({ windowMs, max, skipSuccessfulRequests = false }) {
  return rateLimit({ windowMs, limit: max, skipSuccessfulRequests, standardHeaders: true, legacyHeaders: false, handler: (req, res, next) => next(new ApiError('RATE_LIMITED')) });
}
