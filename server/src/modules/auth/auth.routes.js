import { Router } from 'express';
import { auth, loginLimiter } from '../../middleware/auth.middleware.js';
import { register, login, refresh, logout, me } from './auth.controller.js';

const router = Router();

router.post('/register', loginLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', auth, me);

export default router;
