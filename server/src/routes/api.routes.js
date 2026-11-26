import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import announcementRoutes from '../modules/announcements/announcements.routes.js';
import courseRoutes from '../modules/courses/courses.routes.js';
import lectureRoutes from '../modules/lectures/lectures.routes.js';
import userRoutes from '../modules/users/users.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/announcements', announcementRoutes);
router.use('/courses', courseRoutes);
router.use('/lectures', lectureRoutes);
router.use('/users', userRoutes);

export default router;
