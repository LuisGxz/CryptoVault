import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../http.js';
import type { MarketEngine } from '../market/engine.js';
import { prisma } from '../prisma.js';
import { AuthedRequest, requireAuth } from '../auth/middleware.js';

const createSchema = z.object({
  symbol: z.string().min(1),
  direction: z.enum(['ABOVE', 'BELOW']),
  targetPrice: z.number().positive(),
});

export function alertRoutes(engine: MarketEngine): Router {
  const r = Router();
  r.use(requireAuth);

  r.get('/', async (req: AuthedRequest, res) => {
    const alerts = await prisma.alert.findMany({ where: { userId: req.user!.sub }, orderBy: { createdAt: 'desc' } });
    res.json(alerts);
  });

  r.post('/', async (req: AuthedRequest, res) => {
    const dto = createSchema.parse(req.body);
    const symbol = dto.symbol.toUpperCase();
    if (!engine.get(symbol)) throw new AppError(404, 'Unknown symbol.');
    const alert = await prisma.alert.create({
      data: { userId: req.user!.sub, coinSymbol: symbol, direction: dto.direction, targetPrice: dto.targetPrice },
    });
    res.status(201).json(alert);
  });

  r.delete('/:id', async (req: AuthedRequest, res) => {
    await prisma.alert.deleteMany({ where: { id: String(req.params.id), userId: req.user!.sub } });
    res.status(204).end();
  });

  return r;
}
