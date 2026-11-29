import prisma from "../../lib/prisma.js";
import { AppError } from "../../errors/appError.js";

const include = {
  course: {
    select: {
      id: true,
      code: true,
      name: true,
      lecturer: { select: { fullName: true } },
    },
  },
};
const materialInclude = {
  course: { select: { id: true, code: true, name: true } },
  lecture: { select: { id: true, date: true, topic: true } },
  uploadedBy: { select: { fullName: true } },
};
const courseDto = (course) => ({
  id: course.id,
  code: course.code,
  name: course.name,
  lecturerName: course.lecturer.fullName,
});
const materialDto = (item) => ({
  id: item.id,
  title: item.title,
  course: item.course,
  lecture: item.lecture && {
    id: item.lecture.id,
    date: item.lecture.date.toISOString().slice(0, 10),
    topic: item.lecture.topic,
  },
  file: {
    name: item.fileName,
    size: item.fileSize,
    url: `/api/materials/${item.id}/file`,
  },
  uploadedByName: item.uploadedBy.fullName,
  createdAt: item.createdAt.toISOString(),
});
const toDto = (lecture) => ({
  id: lecture.id,
  course: courseDto(lecture.course),
  date: lecture.date.toISOString().slice(0, 10),
  startTime: lecture.startTime,
  endTime: lecture.endTime,
  room: lecture.room,
  onlineUrl: lecture.onlineUrl,
  status: lecture.status,
  topic: lecture.topic,
  updatedAt: lecture.updatedAt.toISOString(),
});
const visibleCourse = (user) =>
  user.role === "admin"
    ? {}
    : user.role === "student"
      ? { enrollments: { some: { studentId: user.id } } }
      : { lecturerId: user.id };

export async function list(req, res) {
  const { from, to, courseId } = req.valid.query;
  if (
    from > to ||
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
      86_400_000 >
      31
  )
    throw new AppError("VALIDATION_ERROR");
  const rows = await prisma.lecture.findMany({
    where: {
      date: {
        gte: new Date(`${from}T00:00:00Z`),
        lte: new Date(`${to}T00:00:00Z`),
      },
      course: {
        ...visibleCourse(req.user),
        ...(courseId ? { id: courseId } : {}),
      },
    },
    include,
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });
  res.json(rows.map(toDto));
}

export async function get(req, res) {
  const lecture = await prisma.lecture.findFirst({
    where: { id: req.valid.params.id, course: visibleCourse(req.user) },
    include: {
      ...include,
      materials: { include: materialInclude, orderBy: { createdAt: "desc" } },
    },
  });
  if (!lecture) throw new AppError("NOT_FOUND");
  res.json({
    ...toDto(lecture),
    description: lecture.description,
    materials: lecture.materials.map(materialDto),
  });
}

export async function update(req, res) {
  const lecture = await prisma.lecture.findFirst({
    where: {
      id: req.valid.params.id,
      course: req.user.role === "admin" ? {} : { lecturerId: req.user.id },
    },
    include,
  });
  if (!lecture) throw new AppError("NOT_FOUND");
  const data = req.valid.body;
  const next = { ...lecture, ...data };
  if (next.endTime <= next.startTime || (!next.room && !next.onlineUrl))
    throw new AppError("VALIDATION_ERROR");
  const updated = await prisma.lecture.update({
    where: { id: lecture.id },
    data: {
      ...data,
      date: data.date ? new Date(`${data.date}T00:00:00Z`) : undefined,
    },
    include,
  });
  res.json(toDto(updated));
}
