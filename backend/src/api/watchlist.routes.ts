import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../http.js';
import type { MarketEngine } from '../market/engine.js';
import { prisma } from '../prisma.js';
import { AuthedRequest, requireAuth } from '../auth/middleware.js';

const addSchema = z.object({ symbol: z.string().min(1) });

export function watchlistRoutes(engine: MarketEngine): Router {
  const r = Router();
  r.use(requireAuth);

  r.get('/', async (req: AuthedRequest, res) => {
    const items = await prisma.watchlistItem.findMany({ where: { userId: req.user!.sub } });
    // Return live ticks for the watched symbols (skip any that no longer exist).
    const ticks = items.map((i) => engine.get(i.coinSymbol)).filter((t): t is NonNullable<typeof t> => !!t);
    res.json(ticks);
  });

  r.post('/', async (req: AuthedRequest, res) => {
    const symbol = addSchema.parse(req.body).symbol.toUpperCase();
    if (!engine.get(symbol)) throw new AppError(404, 'Unknown symbol.');
    await prisma.watchlistItem.upsert({
      where: { userId_coinSymbol: { userId: req.user!.sub, coinSymbol: symbol } },
      create: { userId: req.user!.sub, coinSymbol: symbol },
      update: {},
    });
    res.status(201).json({ symbol });
  });

  r.delete('/:symbol', async (req: AuthedRequest, res) => {
    await prisma.watchlistItem.deleteMany({ where: { userId: req.user!.sub, coinSymbol: String(req.params.symbol).toUpperCase() } });
    res.status(204).end();
  });

  return r;
}
