import { Router } from "express";
import requireAuth, { requireRole } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import {
  announcementIdSchema,
  createAnnouncementSchema,
  listAnnouncementsSchema,
} from "./announcements.schema.js";
import * as announcements from "./announcements.service.js";

const router = Router();
router.use(requireAuth);

router.get("/", validate(listAnnouncementsSchema), announcements.list);
router.post(
  "/",
  requireRole("lecturer", "admin"),
  validate(createAnnouncementSchema),
  announcements.create,
);
router.delete("/:id", validate(announcementIdSchema), announcements.remove);

export default router;
