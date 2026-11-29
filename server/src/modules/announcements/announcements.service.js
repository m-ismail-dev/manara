import prisma from "../../lib/prisma.js";
import { AppError } from "../../errors/appError.js";

const include = {
  course: { select: { id: true, code: true, name: true } },
  author: { select: { fullName: true } },
};

const toDto = (announcement) => ({
  id: announcement.id,
  title: announcement.title,
  body: announcement.body,
  audience: announcement.audience,
  course: announcement.audience === "course" ? announcement.course : null,
  authorName: announcement.author.fullName,
  createdAt: announcement.createdAt.toISOString(),
});

function forYouWhere({ id, role }) {
  if (role === "admin") return { audience: { in: ["course", "personal"] } };
  const myCourses =
    role === "student"
      ? { enrollments: { some: { studentId: id } } }
      : { lecturerId: id };
  return {
    OR: [
      { audience: "course", course: myCourses },
      { audience: "personal", recipientId: id },
    ],
  };
}

export async function list(req, res) {
  const { scope, limit } = req.valid.query;
  const rows = await prisma.announcement.findMany({
    where:
      scope === "general" ? { audience: "general" } : forYouWhere(req.user),
    include,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
  });
  res.json(rows.map(toDto));
}

export async function create(req, res) {
  const input = req.valid.body;
  if (input.audience === "general" && req.user.role !== "admin")
    throw new AppError("FORBIDDEN");
  if (input.audience === "course") {
    const course = await prisma.course.findUnique({
      where: { id: input.courseId },
    });
    if (
      !course ||
      (req.user.role === "lecturer" && course.lecturerId !== req.user.id)
    )
      throw new AppError("NOT_FOUND");
  }
  if (input.audience === "personal") {
    const recipient = await prisma.user.findUnique({
      where: { id: input.recipientId },
    });
    if (!recipient || recipient.role !== "student")
      throw new AppError("NOT_FOUND");
  }
  const announcement = await prisma.announcement.create({
    data: {
      title: input.title,
      body: input.body,
      audience: input.audience,
      courseId: input.audience === "course" ? input.courseId : null,
      recipientId: input.audience === "personal" ? input.recipientId : null,
      authorId: req.user.id,
    },
    include,
  });
  res.status(201).json(toDto(announcement));
}

export async function remove(req, res) {
  const id = req.valid.params.id;
  const announcement = await prisma.announcement.findUnique({ where: { id } });
  if (
    !announcement ||
    (req.user.role !== "admin" && announcement.authorId !== req.user.id)
  )
    throw new AppError("NOT_FOUND");
  await prisma.announcement.delete({ where: { id } });
  res.status(204).end();
}
