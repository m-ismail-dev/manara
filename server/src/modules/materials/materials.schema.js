import { z } from "zod";
const id = z.coerce.number().int().positive();
export const listSchema = z.object({
  query: z
    .object({
      courseId: id.optional(),
      lectureId: id.optional(),
      limit: z.coerce.number().int().min(1).max(100).default(50),
    })
    .strict(),
});
export const idSchema = z.object({ params: z.object({ id }).strict() });
export const updateSchema = z.object({
  params: z.object({ id }).strict(),
  body: z
    .object({
      title: z.string().trim().min(1).max(150).optional(),
      lectureId: id.nullable().optional(),
    })
    .strict()
    .refine((value) => Object.keys(value).length > 0),
});
export const uploadFieldsSchema = z
  .object({
    courseId: id,
    title: z.string().trim().min(1).max(150),
    lectureId: id.optional(),
  })
  .strict();
