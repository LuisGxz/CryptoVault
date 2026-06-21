import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../http.js';
import { JwtPayload, verifyAccess } from './tokens.js';

export interface AuthedRequest extends Request {
  user?: JwtPayload;
}

/** Require a valid Bearer access token; attaches req.user. */
export function requireAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new AppError(401, 'Missing bearer token.');
  try {
    req.user = verifyAccess(header.slice(7));
    next();
  } catch {
    throw new AppError(401, 'Invalid or expired token.');
  }
}
