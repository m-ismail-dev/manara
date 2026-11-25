import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    username: z.string().trim().min(3).max(100),
    fullName: z.string().trim().min(2).max(200),
    password: z.string().min(8).max(200),
  }).strict(),
});

export const loginSchema = z.object({
  body: z.object({
    username: z.string().min(1).max(100),
    password: z.string().min(1).max(200),
  }).strict(),
});
