import { Router } from "express";
import requireAuth from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { list } from "./courses.service.js";
import { listSchema } from "./courses.schema.js";

const router = Router();
router.use(requireAuth);
router.get("/", validate(listSchema), list);
export default router;
