import type { NextFunction, Request, Response } from 'express';

export class AppError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Final error middleware — maps AppError + Zod-ish errors to JSON. */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  if (err && typeof err === 'object' && 'issues' in err) {
    res.status(400).json({ message: 'Invalid request', issues: (err as { issues: unknown }).issues });
    return;
  }
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
}
