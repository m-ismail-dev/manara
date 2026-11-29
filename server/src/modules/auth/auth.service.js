import crypto from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../lib/prisma.js";
import { env } from "../../config/env.js";
import { AppError } from "../../errors/appError.js";

const DAY = 24 * 60 * 60 * 1000;
const REFRESH_DAYS = 7;
const base = {
  httpOnly: true,
  sameSite: "strict",
  secure: env.nodeEnv === "production",
};
const accessCookie = { ...base, path: "/", maxAge: 15 * 60 * 1000 };
const refreshCookie = {
  ...base,
  path: "/api/auth",
  maxAge: REFRESH_DAYS * DAY,
};
const dummyHash = bcrypt.hashSync("not-a-real-password", 10);
const sha256 = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");
const toDto = (user) => ({
  id: user.id,
  username: user.username,
  fullName: user.fullName,
  role: user.role,
});

async function startSession(res, user) {
  const access = jwt.sign(
    { role: user.role, type: "access" },
    env.accessTokenSecret,
    { subject: String(user.id), expiresIn: "15m", algorithm: "HS256" },
  );
  const refresh = jwt.sign({ type: "refresh" }, env.refreshTokenSecret, {
    subject: String(user.id),
    jwtid: crypto.randomBytes(32).toString("hex"),
    expiresIn: `${REFRESH_DAYS}d`,
    algorithm: "HS256",
  });
  await prisma.refreshToken.create({
    data: {
      tokenHash: sha256(refresh),
      userId: user.id,
      expiresAt: new Date(Date.now() + REFRESH_DAYS * DAY),
    },
  });
  res.cookie("access_token", access, accessCookie);
  res.cookie("refresh_token", refresh, refreshCookie);
}

export async function register(req, res) {
  const { username, fullName, password } = req.valid.body;
  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) throw new AppError("USERNAME_TAKEN");
  const user = await prisma.user.create({
    data: {
      username,
      fullName,
      passwordHash: await bcrypt.hash(password, 12),
      role: "student",
    },
  });
  await startSession(res, user);
  res.status(201).json(toDto(user));
}

export async function login(req, res) {
  const { username, password } = req.valid.body;
  const user = await prisma.user.findUnique({ where: { username } });
  const match = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);
  if (!user || !match) throw new AppError("INVALID_CREDENTIALS");
  await startSession(res, user);
  res.json(toDto(user));
}

export async function refresh(req, res) {
  const raw = req.cookies.refresh_token;
  if (!raw) throw new AppError("INVALID_REFRESH");
  let payload;
  try {
    payload = jwt.verify(raw, env.refreshTokenSecret, {
      algorithms: ["HS256"],
    });
  } catch {
    throw new AppError("INVALID_REFRESH");
  }
  if (payload.type !== "refresh") throw new AppError("INVALID_REFRESH");
  const row = await prisma.refreshToken.findUnique({
    where: { tokenHash: sha256(raw) },
    include: { user: true },
  });
  if (!row || row.expiresAt < new Date()) throw new AppError("INVALID_REFRESH");
  await prisma.refreshToken.delete({ where: { id: row.id } });
  await startSession(res, row.user);
  res.status(204).end();
}

export async function logout(req, res) {
  const raw = req.cookies.refresh_token;
  if (raw)
    await prisma.refreshToken.deleteMany({ where: { tokenHash: sha256(raw) } });
  res.clearCookie("access_token", { ...base, path: "/" });
  res.clearCookie("refresh_token", { ...base, path: "/api/auth" });
  res.status(204).end();
}

export async function me(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) throw new AppError("UNAUTHENTICATED");
  res.json(toDto(user));
}

export async function changePassword(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (
    !user ||
    !(await bcrypt.compare(req.valid.body.currentPassword, user.passwordHash))
  ) {
    throw new AppError("INVALID_CREDENTIALS");
  }
  const passwordHash = await bcrypt.hash(req.valid.body.newPassword, 12);
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
    prisma.refreshToken.deleteMany({ where: { userId: user.id } }),
  ]);
  await startSession(res, { ...user, passwordHash });
  res.status(204).end();
}
