import fs from "node:fs";
import prisma from "../../lib/prisma.js";
import { AppError } from "../../errors/appError.js";
import { filePath } from "../../lib/uploads.js";

export async function download(req, res) {
  const id = req.valid.params.id;
  const item = await prisma.submission.findFirst({
    where: {
      id,
      ...(req.user.role === "admin"
        ? {}
        : req.user.role === "student"
          ? { studentId: req.user.id }
          : { assignment: { course: { lecturerId: req.user.id } } }),
    },
  });
  if (!item) throw new AppError("NOT_FOUND");
  const target = filePath(item.storedName);
  if (!target || !fs.existsSync(target)) throw new AppError("NOT_FOUND");
  res.download(target, item.fileName);
}
