import { Router } from "express";
import { requireRole } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { idSchema, saveSchema } from "./attendance.schema.js";
import * as attendance from "./attendance.service.js";

const router = Router({ mergeParams: true });
router.use(requireRole("lecturer", "admin"));
router.get("/", validate(idSchema), attendance.get);
router.put("/", validate(saveSchema), attendance.replace);
export default router;
