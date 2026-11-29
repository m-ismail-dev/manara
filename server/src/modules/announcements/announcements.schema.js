import { z } from "zod";

export const listAnnouncementsSchema = z.object({
  query: z
    .object({
      scope: z.enum(["general", "forYou"]),
      limit: z.coerce.number().int().min(1).max(100).default(50),
    })
    .strict(),
});

export const createAnnouncementSchema = z.object({
  body: z.discriminatedUnion("audience", [
    z
      .object({
        title: z.string().trim().min(1).max(150),
        body: z.string().trim().min(1).max(5000),
        audience: z.literal("general"),
      })
      .strict(),
    z
      .object({
        title: z.string().trim().min(1).max(150),
        body: z.string().trim().min(1).max(5000),
        audience: z.literal("course"),
        courseId: z.number().int().positive(),
      })
      .strict(),
    z
      .object({
        title: z.string().trim().min(1).max(150),
        body: z.string().trim().min(1).max(5000),
        audience: z.literal("personal"),
        recipientId: z.number().int().positive(),
      })
      .strict(),
  ]),
});

export const announcementIdSchema = z.object({
  params: z.object({ id: z.coerce.number().int().positive() }).strict(),
});
