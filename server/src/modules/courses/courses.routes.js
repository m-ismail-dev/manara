import { Router } from 'express';
import requireAuth from '../../middleware/requireAuth.js';
import { list } from './courses.service.js';

const router = Router();
router.use(requireAuth);
router.get('/', list);
export default router;
