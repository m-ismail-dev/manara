import { z } from "zod";

const id = z.coerce.number().int().positive();
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(
    (value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)),
    "تاريخ غير صالح",
  );
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const location = z.string().trim().min(1).max(200).nullable();
const onlineUrl = z
  .string()
  .url()
  .refine((value) => value.startsWith("https://"), "يجب أن يكون الرابط https")
  .nullable();

export const listSchema = z.object({
  query: z.object({ from: date, to: date, courseId: id.optional() }).strict(),
});
export const idSchema = z.object({ params: z.object({ id }).strict() });
export const updateSchema = z.object({
  params: z.object({ id }).strict(),
  body: z
    .object({
      date: date.optional(),
      startTime: time.optional(),
      endTime: time.optional(),
      room: location.optional(),
      onlineUrl: onlineUrl.optional(),
      status: z.enum(["scheduled", "moved", "cancelled"]).optional(),
      topic: z.string().trim().min(1).max(300).nullable().optional(),
      description: z.string().trim().min(1).max(5000).nullable().optional(),
    })
    .strict()
    .refine(
      (value) => Object.keys(value).length > 0,
      "أرسل حقلاً واحداً على الأقل",
    ),
});
