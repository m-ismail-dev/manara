import prisma from "../../lib/prisma.js";
import { AppError } from "../../errors/appError.js";

async function findLecture(user, id) {
  const lecture = await prisma.lecture.findFirst({
    where: { id, course: user.role === "admin" ? {} : { lecturerId: user.id } },
    select: { id: true, courseId: true },
  });
  if (!lecture) throw new AppError("NOT_FOUND");
  return lecture;
}

async function dto(lecture) {
  const students = await prisma.enrollment.findMany({
    where: { courseId: lecture.courseId },
    select: { student: { select: { id: true, fullName: true } } },
    orderBy: { student: { fullName: "asc" } },
  });
  const present = await prisma.attendance.findMany({
    where: { lectureId: lecture.id },
    select: { studentId: true },
  });
  const presentIds = new Set(present.map((row) => row.studentId));
  const list = students.map(({ student }) => ({
    ...student,
    present: presentIds.has(student.id),
  }));
  return {
    lectureId: lecture.id,
    presentCount: list.filter((item) => item.present).length,
    students: list,
  };
}

export async function get(req, res) {
  const lecture = await findLecture(req.user, req.valid.params.id);
  res.json(await dto(lecture));
}

export async function replace(req, res) {
  const lecture = await findLecture(req.user, req.valid.params.id);
  const ids = [...new Set(req.valid.body.presentStudentIds)];
  const enrolled = await prisma.enrollment.findMany({
    where: { courseId: lecture.courseId, studentId: { in: ids } },
    select: { studentId: true },
  });
  if (enrolled.length !== ids.length) throw new AppError("VALIDATION_ERROR");
  await prisma.$transaction([
    prisma.attendance.deleteMany({ where: { lectureId: lecture.id } }),
    ...(ids.length
      ? [
          prisma.attendance.createMany({
            data: ids.map((studentId) => ({
              lectureId: lecture.id,
              studentId,
            })),
          }),
        ]
      : []),
  ]);
  res.json(await dto(lecture));
}
