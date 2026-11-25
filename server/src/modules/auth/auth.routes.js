import { Router } from 'express';
import requireAuth from '../../middleware/requireAuth.js';
import { makeLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import { loginSchema, registerSchema } from './auth.schema.js';
import * as auth from './auth.service.js';

const router = Router();

const loginLimiter = makeLimiter({ windowMs: 15 * 60_000, max: 10, skipSuccessfulRequests: true });

router.post('/register', loginLimiter, validate(registerSchema), auth.register);
router.post('/login', loginLimiter, validate(loginSchema), auth.login);
router.post('/refresh', auth.refresh);
router.post('/logout', auth.logout);
router.get('/me', requireAuth, auth.me);

export default router;
