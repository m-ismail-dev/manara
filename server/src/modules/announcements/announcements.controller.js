import { z } from 'zod';
import prisma from '../../lib/prisma.js';
import { ApiError, parse } from '../../errors/apiError.js';

const querySchema = z.object({
  scope: z.enum(['general', 'forYou']),
  limit: z.coerce.number().int().min(1).max(100).default(50),
}).strict();

const createSchema = z.discriminatedUnion('audience', [
  z.object({ title: z.string().min(1).max(150), body: z.string().min(1).max(5000), audience: z.literal('general') }).strict(),
  z.object({ title: z.string().min(1).max(150), body: z.string().min(1).max(5000), audience: z.literal('course'), courseId: z.number().int().positive() }).strict(),
  z.object({ title: z.string().min(1).max(150), body: z.string().min(1).max(5000), audience: z.literal('personal'), recipientId: z.number().int().positive() }).strict(),
]);

const include = {
  course: { select: { id: true, code: true, name: true } },
  author: { select: { fullName: true } },
};

const toDto = (announcement) => ({
  id: announcement.id,
  title: announcement.title,
  body: announcement.body,
  audience: announcement.audience,
  course: announcement.audience === 'course' ? announcement.course : null,
  authorName: announcement.author.fullName,
  createdAt: announcement.createdAt.toISOString(),
});

function forYouWhere({ id, role }) {
  if (role === 'admin') return { audience: { in: ['course', 'personal'] } };
  const myCourses = role === 'student'
    ? { enrollments: { some: { studentId: id } } }
    : { lecturerId: id };
  return {
    OR: [
      { audience: 'course', course: myCourses },
      { audience: 'personal', recipientId: id },
    ],
  };
}

export async function listAnnouncements(req, res) {
  const { scope, limit } = parse(querySchema, req.query);
  const where = scope === 'general' ? { audience: 'general' } : forYouWhere(req.user);
  const rows = await prisma.announcement.findMany({
    where,
    include,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit,
  });
  res.json(rows.map(toDto));
}

export async function createAnnouncement(req, res) {
  const input = parse(createSchema, req.body ?? {});

  if (input.audience === 'general' && req.user.role !== 'admin') {
    throw new ApiError('FORBIDDEN');
  }
  if (input.audience === 'course') {
    const course = await prisma.course.findUnique({ where: { id: input.courseId } });
    if (!course || (req.user.role === 'lecturer' && course.lecturerId !== req.user.id)) {
      throw new ApiError('NOT_FOUND');
    }
  }
  if (input.audience === 'personal') {
    const recipient = await prisma.user.findUnique({ where: { id: input.recipientId } });
    if (!recipient || recipient.role !== 'student') throw new ApiError('NOT_FOUND');
  }

  const announcement = await prisma.announcement.create({
    data: {
      title: input.title,
      body: input.body,
      audience: input.audience,
      courseId: input.audience === 'course' ? input.courseId : null,
      recipientId: input.audience === 'personal' ? input.recipientId : null,
      authorId: req.user.id,
    },
    include,
  });
  res.status(201).json(toDto(announcement));
}

export async function deleteAnnouncement(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new ApiError('VALIDATION_ERROR');

  const announcement = await prisma.announcement.findUnique({ where: { id } });
  if (!announcement || (req.user.role !== 'admin' && announcement.authorId !== req.user.id)) {
    throw new ApiError('NOT_FOUND');
  }

  await prisma.announcement.delete({ where: { id } });
  res.status(204).end();
}
