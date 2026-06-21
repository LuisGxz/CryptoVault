import type { User } from '@prisma/client';
import { AppError } from '../http.js';
import { prisma } from '../prisma.js';
import {
  ACCESS_TTL_S, REFRESH_TTL_MS, hashPassword, hashToken, newRefreshToken, signAccess, verifyPassword,
} from './tokens.js';

const INVALID = 'Invalid email or password.';
const STARTING_CASH = 10000;

export interface AuthUser { id: string; email: string; name: string; cashBalance: number; }
export interface AuthResult { accessToken: string; refreshToken: string; expiresIn: number; user: AuthUser; }

function toUser(u: User): AuthUser {
  return { id: u.id, email: u.email, name: u.name, cashBalance: u.cashBalance };
}

async function issue(user: User): Promise<AuthResult> {
  const accessToken = signAccess({ sub: user.id, email: user.email, name: user.name });
  const refreshToken = newRefreshToken();
  await prisma.refreshToken.create({
    data: { userId: user.id, tokenHash: hashToken(refreshToken), expiresAt: new Date(Date.now() + REFRESH_TTL_MS) },
  });
  return { accessToken, refreshToken, expiresIn: ACCESS_TTL_S, user: toUser(user) };
}

export async function register(email: string, password: string, name: string): Promise<AuthResult> {
  const normalized = email.toLowerCase().trim();
  if (await prisma.user.findUnique({ where: { email: normalized } })) {
    throw new AppError(409, 'An account with this email already exists.');
  }
  const user = await prisma.user.create({
    data: { email: normalized, passwordHash: await hashPassword(password), name: name.trim(), cashBalance: STARTING_CASH },
  });
  return issue(user);
}

export async function login(email: string, password: string): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) throw new AppError(401, INVALID);
  return issue(user);
}

export async function refresh(token: string): Promise<AuthResult> {
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
  if (!stored) throw new AppError(401, 'Invalid refresh token.');
  if (stored.revokedAt) {
    // Reuse of a rotated token → revoke the whole family.
    await prisma.refreshToken.updateMany({ where: { userId: stored.userId, revokedAt: null }, data: { revokedAt: new Date() } });
    throw new AppError(401, 'Refresh token has been revoked.');
  }
  if (stored.expiresAt <= new Date()) throw new AppError(401, 'Refresh token has expired.');

  const next = await issue(stored.user);
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
  return next;
}

export async function logout(token: string): Promise<void> {
  await prisma.refreshToken.updateMany({ where: { tokenHash: hashToken(token), revokedAt: null }, data: { revokedAt: new Date() } });
}

export async function me(userId: string): Promise<AuthUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError(401, 'Not authenticated.');
  return toUser(user);
}
