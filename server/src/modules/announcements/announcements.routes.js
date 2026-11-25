import { Router } from 'express';
import { auth, requireRole } from '../../middleware/auth.middleware.js';
import {
  listAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
} from './announcements.controller.js';

const router = Router();
router.use(auth);

router.get('/', listAnnouncements);
router.post('/', requireRole('lecturer', 'admin'), createAnnouncement);
router.delete('/:id', deleteAnnouncement);

export default router;
