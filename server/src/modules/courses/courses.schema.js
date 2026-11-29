import { z } from "zod";

export const listSchema = z.object({
  query: z.object({}).strict(),
});
