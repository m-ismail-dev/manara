import { z } from "zod";

const username = z
  .string()
  .trim()
  .min(3)
  .max(30)
  .regex(
    /^[a-zA-Z][a-zA-Z0-9_]*$/,
    "اسم المستخدم يجب أن يبدأ بحرف ويحتوي حروفاً وأرقاماً وشرطة سفلية فقط",
  );
const fullName = z
  .string()
  .trim()
  .min(2)
  .max(200)
  .regex(/\S+\s+\S+/, "أدخل الاسم الكامل");

export const registerSchema = z.object({
  body: z
    .object({
      username,
      fullName,
      password: z.string().min(8).max(72),
    })
    .strict(),
});

export const loginSchema = z.object({
  body: z
    .object({
      username,
      password: z.string().min(1).max(72),
    })
    .strict(),
});

export const changePasswordSchema = z.object({
  body: z
    .object({
      currentPassword: z.string().min(1).max(72),
      newPassword: z.string().min(8).max(72),
    })
    .strict()
    .refine((value) => value.currentPassword !== value.newPassword),
});
