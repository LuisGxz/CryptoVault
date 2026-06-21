import { Router } from 'express';
import { z } from 'zod';
import { AuthedRequest, requireAuth } from './middleware.js';
import * as auth from './service.js';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
});
const loginSchema = z.object({ email: z.string().email(), password: z.string() });
const refreshSchema = z.object({ refreshToken: z.string() });

export function authRoutes(): Router {
  const r = Router();

  r.post('/register', async (req, res) => {
    const dto = registerSchema.parse(req.body);
    res.json(await auth.register(dto.email, dto.password, dto.name));
  });

  r.post('/login', async (req, res) => {
    const dto = loginSchema.parse(req.body);
    res.json(await auth.login(dto.email, dto.password));
  });

  r.post('/refresh', async (req, res) => {
    const dto = refreshSchema.parse(req.body);
    res.json(await auth.refresh(dto.refreshToken));
  });

  r.post('/logout', async (req, res) => {
    const dto = refreshSchema.parse(req.body);
    await auth.logout(dto.refreshToken);
    res.status(204).end();
  });

  r.get('/me', requireAuth, async (req: AuthedRequest, res) => {
    res.json(await auth.me(req.user!.sub));
  });

  return r;
}
