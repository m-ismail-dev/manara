import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.js";
import announcementRoutes from "../modules/announcements/announcements.routes.js";
import courseRoutes from "../modules/courses/courses.routes.js";
import lectureRoutes from "../modules/lectures/lectures.routes.js";
import materialRoutes from "../modules/materials/materials.routes.js";
import assignmentRoutes from "../modules/assignments/assignments.routes.js";
import submissionRoutes from "../modules/submissions/submissions.routes.js";
import userRoutes from "../modules/users/users.routes.js";
import attendanceRoutes from "../modules/attendance/attendance.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/announcements", announcementRoutes);
router.use("/courses", courseRoutes);
router.use("/lectures", lectureRoutes);
router.use("/lectures/:id/attendance", attendanceRoutes);
router.use("/materials", materialRoutes);
router.use("/assignments", assignmentRoutes);
router.use("/submissions", submissionRoutes);
router.use("/users", userRoutes);

export default router;
