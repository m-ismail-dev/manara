import bcrypt from "bcrypt";
import prisma from "../../lib/prisma.js";
import { AppError } from "../../errors/appError.js";

const toDto = (user) => ({
  id: user.id,
  username: user.username,
  fullName: user.fullName,
  role: user.role,
});

export async function create(req, res) {
  const { username, fullName, password, role } = req.valid.body;
  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) throw new AppError("USERNAME_TAKEN");
  const user = await prisma.user.create({
    data: {
      username,
      fullName,
      passwordHash: await bcrypt.hash(password, 12),
      role,
    },
  });
  res.status(201).json(toDto(user));
}

export async function updateRole(req, res) {
  const { id } = req.valid.params;
  const { role } = req.valid.body;
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw new AppError("NOT_FOUND");
  const user = await prisma.user.update({ where: { id }, data: { role } });
  res.json(toDto(user));
}
