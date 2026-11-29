import { Router } from "express";
import requireAuth, { requireRole } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { idSchema, listSchema, updateSchema } from "./lectures.schema.js";
import * as lectures from "./lectures.service.js";
import attendanceRouter from "../attendance/attendance.routes.js";

const router = Router();
router.use(requireAuth);
router.get("/", validate(listSchema), lectures.list);
router.get("/:id", validate(idSchema), lectures.get);
router.patch(
  "/:id",
  requireRole("lecturer", "admin"),
  validate(updateSchema),
  lectures.update,
);
router.use("/:id/attendance", attendanceRouter);
export default router;
