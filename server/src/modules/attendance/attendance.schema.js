import { z } from "zod";

const id = z.coerce.number().int().positive();

export const idSchema = z.object({
  params: z.object({ id }).strict(),
});

export const saveSchema = z.object({
  params: z.object({ id }).strict(),
  body: z
    .object({
      presentStudentIds: z.array(z.coerce.number().int().positive()).max(1000),
    })
    .strict(),
});
