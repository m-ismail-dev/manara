import { Router } from 'express';
import requireAuth, { requireRole } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import { makeLimiter } from '../../middleware/rateLimit.js';
import { upload, uploadError } from '../../lib/uploads.js';
import { idSchema, listSchema, updateSchema } from './materials.schema.js';
import * as materials from './materials.service.js';

const router = Router();
router.use(requireAuth);
router.get('/', validate(listSchema), materials.list);
router.post('/', requireRole('lecturer', 'admin'), makeLimiter({ windowMs: 10 * 60_000, max: 20 }), upload.single('file'), uploadError, materials.create);
router.patch('/:id', validate(updateSchema), materials.update);
router.delete('/:id', validate(idSchema), materials.remove);
router.get('/:id/file', validate(idSchema), materials.download);
export default router;
