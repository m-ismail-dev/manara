import { z } from 'zod';

export const saveSchema = z.object({
  body: z.object({ presentStudentIds: z.array(z.coerce.number().int().positive()).max(1000) }).strict(),
});
