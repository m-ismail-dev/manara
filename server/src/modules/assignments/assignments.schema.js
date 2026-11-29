import { z } from "zod";
const id = z.coerce.number().int().positive();
const dateTime = z.string().datetime({ offset: true });
const text = z.string().trim().min(1).max(150);
const description = z.string().trim().min(1).max(5000).nullable();
export const listSchema = z.object({
  query: z
    .object({
      courseId: id.optional(),
      limit: z.coerce.number().int().min(1).max(100).default(50),
    })
    .strict(),
});
export const idSchema = z.object({ params: z.object({ id }).strict() });
export const createSchema = z.object({
  body: z
    .object({
      courseId: id,
      title: text,
      description: description.optional(),
      dueAt: dateTime,
    })
    .strict(),
});
export const updateSchema = z.object({
  params: z.object({ id }).strict(),
  body: z
    .object({
      title: text.optional(),
      description: description.optional(),
      dueAt: dateTime.optional(),
    })
    .strict()
    .refine((value) => Object.keys(value).length > 0),
});
