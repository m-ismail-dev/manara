import { Router } from "express";
import requireAuth from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { idSchema } from "../assignments/assignments.schema.js";
import { download } from "./submissions.service.js";

const router = Router();
router.use(requireAuth);
router.get("/:id/file", validate(idSchema), download);
export default router;
