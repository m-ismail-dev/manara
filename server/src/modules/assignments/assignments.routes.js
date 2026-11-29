import { Router } from "express";
import requireAuth, { requireRole } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { makeLimiter } from "../../middleware/rateLimit.js";
import { submissionUpload, uploadError } from "../../lib/uploads.js";
import {
  createSchema,
  idSchema,
  listSchema,
  updateSchema,
} from "./assignments.schema.js";
import * as assignments from "./assignments.service.js";

const router = Router();
router.use(requireAuth);
router.get("/", validate(listSchema), assignments.list);
router.post(
  "/",
  requireRole("lecturer", "admin"),
  validate(createSchema),
  assignments.create,
);
router.patch(
  "/:id",
  requireRole("lecturer", "admin"),
  validate(updateSchema),
  assignments.update,
);
router.delete(
  "/:id",
  requireRole("lecturer", "admin"),
  validate(idSchema),
  assignments.remove,
);
router.put(
  "/:id/submission",
  requireRole("student"),
  makeLimiter({ windowMs: 10 * 60_000, max: 20 }),
  validate(idSchema),
  submissionUpload.single("file"),
  uploadError,
  assignments.submit,
);
router.get(
  "/:id/submissions",
  requireRole("lecturer", "admin"),
  validate(idSchema),
  assignments.submissions,
);
export default router;
