import { Router } from "express";
import requireAuth, { requireRole } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { createUserSchema, updateUserRoleSchema } from "./users.schema.js";
import * as users from "./users.service.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));
router.post("/", validate(createUserSchema), users.create);
router.patch("/:id", validate(updateUserRoleSchema), users.updateRole);

export default router;
