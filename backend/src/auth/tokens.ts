import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';

export interface JwtPayload { sub: string; email: string; name: string; }

const SECRET = () => process.env.JWT_SECRET ?? 'dev-only-change-me-cryptovault-secret';
export const ACCESS_TTL_S = 15 * 60;
export const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function signAccess(payload: JwtPayload): string {
  return jwt.sign(payload, SECRET(), { expiresIn: ACCESS_TTL_S });
}
export function verifyAccess(token: string): JwtPayload {
  return jwt.verify(token, SECRET()) as JwtPayload;
}

export function newRefreshToken(): string {
  return randomBytes(32).toString('base64url');
}
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}
export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
