import { env } from '../config/env.js';
import { ApiError } from '../errors/apiError.js';

const writeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
export default function originCheck(req, res, next) {
  if (!writeMethods.has(req.method)) return next();
  const sameOrigin = `${req.protocol}://${req.get('host')}`;
  const allowedOrigins = env.allowedOrigin.split(',').map((origin) => origin.trim()).filter(Boolean);
  if (req.headers.origin === sameOrigin || allowedOrigins.includes(req.headers.origin)) return next();
  return next(new ApiError('FORBIDDEN'));
}
