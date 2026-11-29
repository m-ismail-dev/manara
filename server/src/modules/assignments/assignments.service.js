import prisma from "../../lib/prisma.js";
import { AppError } from "../../errors/appError.js";
import { removeStoredFile } from "../../lib/uploads.js";

const courseSelect = { select: { id: true, code: true, name: true } };
const assignmentInclude = {
  course: courseSelect,
  author: { select: { fullName: true } },
};
const visibleCourse = (user) =>
  user.role === "admin"
    ? {}
    : user.role === "student"
      ? { enrollments: { some: { studentId: user.id } } }
      : { lecturerId: user.id };
const submissionDto = (item) => ({
  id: item.id,
  student: { id: item.student.id, fullName: item.student.fullName },
  file: {
    name: item.fileName,
    size: item.fileSize,
    url: `/api/submissions/${item.id}/file`,
  },
  submittedAt: item.submittedAt.toISOString(),
});

async function toDto(item, user) {
  const result = {
    id: item.id,
    title: item.title,
    description: item.description,
    course: item.course,
    dueAt: item.dueAt.toISOString(),
    authorName: item.author.fullName,
    createdAt: item.createdAt.toISOString(),
    mySubmission: null,
    submissionCount: null,
  };
  if (user.role === "student") {
    const submission = await prisma.submission.findUnique({
      where: {
        assignmentId_studentId: { assignmentId: item.id, studentId: user.id },
      },
      include: { student: { select: { id: true, fullName: true } } },
    });
    result.mySubmission = submission ? submissionDto(submission) : null;
  } else
    result.submissionCount = await prisma.submission.count({
      where: { assignmentId: item.id },
    });
  return result;
}

export async function list(req, res) {
  const { courseId, limit } = req.valid.query;
  const rows = await prisma.assignment.findMany({
    where: { ...(courseId && { courseId }), course: visibleCourse(req.user) },
    include: assignmentInclude,
    orderBy: [{ dueAt: "desc" }, { id: "desc" }],
    take: limit,
  });
  res.json(await Promise.all(rows.map((row) => toDto(row, req.user))));
}

export async function create(req, res) {
  const { courseId, title, description = null, dueAt } = req.valid.body;
  const deadline = new Date(dueAt);
  if (deadline <= new Date()) throw new AppError("VALIDATION_ERROR");
  const course = await prisma.course.findFirst({
    where: {
      id: courseId,
      ...(req.user.role === "admin" ? {} : { lecturerId: req.user.id }),
    },
  });
  if (!course) throw new AppError("NOT_FOUND");
  const item = await prisma.assignment.create({
    data: {
      courseId,
      title,
      description,
      dueAt: deadline,
      authorId: req.user.id,
    },
    include: assignmentInclude,
  });
  res.status(201).json(await toDto(item, req.user));
}

export async function update(req, res) {
  const item = await prisma.assignment.findFirst({
    where: {
      id: req.valid.params.id,
      course: req.user.role === "admin" ? {} : { lecturerId: req.user.id },
    },
    include: assignmentInclude,
  });
  if (!item) throw new AppError("NOT_FOUND");
  const data = {
    ...req.valid.body,
    ...(req.valid.body.dueAt ? { dueAt: new Date(req.valid.body.dueAt) } : {}),
  };
  if (data.dueAt && data.dueAt <= new Date())
    throw new AppError("VALIDATION_ERROR");
  const updated = await prisma.assignment.update({
    where: { id: item.id },
    data,
    include: assignmentInclude,
  });
  res.json(await toDto(updated, req.user));
}

export async function remove(req, res) {
  const item = await prisma.assignment.findFirst({
    where: {
      id: req.valid.params.id,
      course: req.user.role === "admin" ? {} : { lecturerId: req.user.id },
    },
    include: { submissions: true },
  });
  if (!item) throw new AppError("NOT_FOUND");
  await prisma.assignment.delete({ where: { id: item.id } });
  await Promise.all(
    item.submissions.map((submission) =>
      removeStoredFile(submission.storedName),
    ),
  );
  res.status(204).end();
}

export async function submit(req, res) {
  const assignment = await prisma.assignment.findFirst({
    where: {
      id: req.valid.params.id,
      course: { enrollments: { some: { studentId: req.user.id } } },
    },
  });
  if (!assignment) {
    if (req.file) await removeStoredFile(req.file.filename);
    throw new AppError("NOT_FOUND");
  }
  if (assignment.dueAt <= new Date()) {
    if (req.file) await removeStoredFile(req.file.filename);
    throw new AppError("DEADLINE_PASSED");
  }
  if (!req.file) throw new AppError("VALIDATION_ERROR");
  const existing = await prisma.submission.findUnique({
    where: {
      assignmentId_studentId: {
        assignmentId: assignment.id,
        studentId: req.user.id,
      },
    },
  });
  const submission = await prisma.submission.upsert({
    where: {
      assignmentId_studentId: {
        assignmentId: assignment.id,
        studentId: req.user.id,
      },
    },
    create: {
      assignmentId: assignment.id,
      studentId: req.user.id,
      fileName: req.file.originalname,
      storedName: req.file.filename,
      fileSize: req.file.size,
    },
    update: {
      fileName: req.file.originalname,
      storedName: req.file.filename,
      fileSize: req.file.size,
      submittedAt: new Date(),
    },
    include: { student: { select: { id: true, fullName: true } } },
  });
  if (existing) await removeStoredFile(existing.storedName);
  res.json(submissionDto(submission));
}

export async function submissions(req, res) {
  const assignment = await prisma.assignment.findFirst({
    where: {
      id: req.valid.params.id,
      course: req.user.role === "admin" ? {} : { lecturerId: req.user.id },
    },
  });
  if (!assignment) throw new AppError("NOT_FOUND");
  const rows = await prisma.submission.findMany({
    where: { assignmentId: assignment.id },
    include: { student: { select: { id: true, fullName: true } } },
    orderBy: { submittedAt: "asc" },
  });
  res.json(rows.map(submissionDto));
}
