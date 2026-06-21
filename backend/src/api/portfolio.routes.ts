import { Router } from 'express';
import { AppError } from '../http.js';
import type { MarketEngine } from '../market/engine.js';
import { summarize } from '../portfolio/calc.js';
import { prisma } from '../prisma.js';
import { AuthedRequest, requireAuth } from '../auth/middleware.js';

export function portfolioRoutes(engine: MarketEngine): Router {
  const r = Router();
  r.use(requireAuth);

  r.get('/', async (req: AuthedRequest, res) => {
    const userId = req.user!.sub;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError(401, 'Not authenticated.');
    const holdings = await prisma.holding.findMany({ where: { userId } });
    const summary = summarize(
      holdings.map((h) => ({ coinSymbol: h.coinSymbol, amount: h.amount, costBasis: h.costBasis })),
      user.cashBalance,
      (s) => engine.priceOf(s),
    );
    // Decorate each holding with its coin's display metadata.
    const decorated = summary.holdings.map((h) => {
      const tick = engine.get(h.coinSymbol);
      return { ...h, name: tick?.name ?? h.coinSymbol, color: tick?.color ?? '#697288', icon: tick?.icon ?? '•', change24h: tick?.change24h ?? 0 };
    });
    res.json({ ...summary, holdings: decorated });
  });

  r.get('/trades', async (req: AuthedRequest, res) => {
    const trades = await prisma.trade.findMany({ where: { userId: req.user!.sub }, orderBy: { createdAt: 'desc' }, take: 50 });
    res.json(trades);
  });

  return r;
}
