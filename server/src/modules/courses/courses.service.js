import prisma from "../../lib/prisma.js";

const select = {
  id: true,
  code: true,
  name: true,
  lecturer: { select: { fullName: true } },
};
const toDto = (course) => ({
  id: course.id,
  code: course.code,
  name: course.name,
  lecturerName: course.lecturer.fullName,
});

export async function list(req, res) {
  const where =
    req.user.role === "admin"
      ? {}
      : req.user.role === "student"
        ? { enrollments: { some: { studentId: req.user.id } } }
        : { lecturerId: req.user.id };
  const courses = await prisma.course.findMany({
    where,
    select,
    orderBy: { code: "asc" },
  });
  res.json(courses.map(toDto));
}
