import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiError } from '../errors/apiError.js';

export const apiLimiter = rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => next(new ApiError('RATE_LIMITED')),
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => next(new ApiError('RATE_LIMITED')),
});

export function originCheck(req, res, next) {
  const allowedOrigins = env.allowedOrigin.split(',').map((origin) => origin.trim());
  const writes = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
  const origin = req.headers.origin;
  if (writes.has(req.method) && origin && !allowedOrigins.includes(origin)) {
    throw new ApiError('FORBIDDEN');
  }
  next();
}

export function jsonOnly(req, res, next) {
  if (!['POST', 'PUT', 'PATCH'].includes(req.method)) return next();
  if (req.method === 'POST' && req.path === '/materials') return next();
  if (req.method === 'PUT' && /^\/assignments\/\d+\/submission$/.test(req.path)) return next();

  const hasBody = Number(req.headers['content-length'] ?? 0) > 0 || 'transfer-encoding' in req.headers;
  if (hasBody && !req.is('application/json')) throw new ApiError('UNSUPPORTED_MEDIA_TYPE');
  next();
}

export function auth(req, res, next) {
  const token = req.cookies?.access_token;
  if (!token) throw new ApiError('UNAUTHENTICATED');
  try {
    const payload = jwt.verify(token, env.accessTokenSecret, { algorithms: ['HS256'] });
    if (payload.type !== 'access') throw new Error();
    req.user = { id: Number(payload.sub), role: payload.role };
  } catch (error) {
    throw new ApiError(error.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'UNAUTHENTICATED');
  }
  next();
}

export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new ApiError('FORBIDDEN');
  next();
};
