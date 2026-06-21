import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../http.js';
import type { MarketEngine } from '../market/engine.js';
import { applyTrade } from '../portfolio/trade.js';
import { prisma } from '../prisma.js';
import { AuthedRequest, requireAuth } from '../auth/middleware.js';

const tradeSchema = z.object({
  symbol: z.string().min(1),
  side: z.enum(['BUY', 'SELL']),
  amount: z.number().positive(),
});

export function tradeRoutes(engine: MarketEngine): Router {
  const r = Router();
  r.use(requireAuth);

  r.post('/', async (req: AuthedRequest, res) => {
    const dto = tradeSchema.parse(req.body);
    const symbol = dto.symbol.toUpperCase();
    const tick = engine.get(symbol);
    if (!tick) throw new AppError(404, 'Unknown symbol.');
    const price = tick.price;
    const userId = req.user!.sub;

    const trade = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: userId } });
      if (!user) throw new AppError(401, 'Not authenticated.');
      const holding = await tx.holding.findUnique({ where: { userId_coinSymbol: { userId, coinSymbol: symbol } } });

      const result = applyTrade(
        dto.side, dto.amount, price, user.cashBalance,
        holding ? { amount: holding.amount, costBasis: holding.costBasis } : null,
      );

      await tx.user.update({ where: { id: userId }, data: { cashBalance: result.cash } });
      if (result.position === null) {
        if (holding) await tx.holding.delete({ where: { id: holding.id } });
      } else {
        await tx.holding.upsert({
          where: { userId_coinSymbol: { userId, coinSymbol: symbol } },
          create: { userId, coinSymbol: symbol, amount: result.position.amount, costBasis: result.position.costBasis },
          update: { amount: result.position.amount, costBasis: result.position.costBasis },
        });
      }
      return tx.trade.create({
        data: { userId, coinSymbol: symbol, side: dto.side, amount: dto.amount, price, total: result.total },
      });
    });

    res.status(201).json(trade);
  });

  return r;
}
