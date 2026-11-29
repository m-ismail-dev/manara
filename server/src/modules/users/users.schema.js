import { z } from "zod";

const username = z
  .string()
  .trim()
  .min(3)
  .max(30)
  .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/);
const fullName = z
  .string()
  .trim()
  .min(2)
  .max(200)
  .regex(/\S+\s+\S+/);
const role = z.enum(["student", "lecturer", "admin"]);

export const createUserSchema = z.object({
  body: z
    .object({
      username,
      fullName,
      password: z.string().min(8).max(72),
      role,
    })
    .strict(),
});

export const updateUserRoleSchema = z.object({
  params: z.object({ id: z.coerce.number().int().positive() }).strict(),
  body: z.object({ role }).strict(),
});
