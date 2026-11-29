import path from "node:path";
import fs from "node:fs";
import prisma from "../../lib/prisma.js";
import { AppError } from "../../errors/appError.js";
import { filePath, removeStoredFile } from "../../lib/uploads.js";

const include = {
  course: { select: { id: true, code: true, name: true } },
  lecture: { select: { id: true, date: true, topic: true } },
  uploadedBy: { select: { fullName: true } },
};
const visibleCourse = (user) =>
  user.role === "admin"
    ? {}
    : user.role === "student"
      ? { enrollments: { some: { studentId: user.id } } }
      : { lecturerId: user.id };
const toDto = (item) => ({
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
export async function list(req, res) {
  const { courseId, lectureId, limit } = req.valid.query;
  const rows = await prisma.material.findMany({
    where: {
      ...(courseId && { courseId }),
      ...(lectureId && { lectureId }),
      course: visibleCourse(req.user),
    },
    include,
    take: limit,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  res.json(rows.map(toDto));
}

export async function create(req, res) {
  const { courseId, title, lectureId = null } = req.valid.body;
  const extension =
    req.file && path.extname(req.file.originalname).toLowerCase();
  if (
    !req.file ||
    ![
      ".pdf",
      ".ppt",
      ".pptx",
      ".doc",
      ".docx",
      ".xls",
      ".xlsx",
      ".png",
      ".jpg",
    ].includes(extension)
  ) {
    if (req.file) await removeStoredFile(req.file.filename);
    throw new AppError("VALIDATION_ERROR");
  }
  const course = await prisma.course.findFirst({
    where: {
      id: courseId,
      ...(req.user.role === "admin" ? {} : { lecturerId: req.user.id }),
    },
  });
  const lecture =
    lectureId &&
    (await prisma.lecture.findFirst({ where: { id: lectureId, courseId } }));
  if (!course || (lectureId && !lecture)) {
    await removeStoredFile(req.file.filename);
    throw new AppError("NOT_FOUND");
  }
  const item = await prisma.material.create({
    data: {
      courseId,
      title,
      lectureId,
      fileName: path.basename(req.file.originalname),
      storedName: req.file.filename,
      fileSize: req.file.size,
      uploadedById: req.user.id,
    },
    include,
  });
  res.status(201).json(toDto(item));
}

export async function update(req, res) {
  const item = await prisma.material.findUnique({
    where: { id: req.valid.params.id },
    include,
  });
  if (!item || (req.user.role !== "admin" && item.uploadedById !== req.user.id))
    throw new AppError("NOT_FOUND");
  const data = req.valid.body;
  if (data.lectureId) {
    const lecture = await prisma.lecture.findFirst({
      where: { id: data.lectureId, courseId: item.courseId },
    });
    if (!lecture) throw new AppError("VALIDATION_ERROR");
  }
  const updated = await prisma.material.update({
    where: { id: item.id },
    data,
    include,
  });
  res.json(toDto(updated));
}

export async function remove(req, res) {
  const item = await prisma.material.findUnique({
    where: { id: req.valid.params.id },
  });
  if (!item || (req.user.role !== "admin" && item.uploadedById !== req.user.id))
    throw new AppError("NOT_FOUND");
  await prisma.material.delete({ where: { id: item.id } });
  await removeStoredFile(item.storedName);
  res.status(204).end();
}

export async function download(req, res) {
  const item = await prisma.material.findFirst({
    where: { id: req.valid.params.id, course: visibleCourse(req.user) },
  });
  if (!item) throw new AppError("NOT_FOUND");
  const target = filePath(item.storedName);
  if (!target || !fs.existsSync(target)) throw new AppError("NOT_FOUND");
  res.download(target, item.fileName);
}
