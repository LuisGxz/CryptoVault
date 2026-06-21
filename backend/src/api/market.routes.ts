import { Router } from 'express';
import { AppError } from '../http.js';
import { isTimeframe } from '../market/candles.js';
import type { MarketEngine } from '../market/engine.js';

export function marketRoutes(engine: MarketEngine): Router {
  const r = Router();

  r.get('/', (_req, res) => res.json(engine.snapshot()));

  r.get('/:symbol', (req, res) => {
    const tick = engine.get(req.params.symbol);
    if (!tick) throw new AppError(404, 'Unknown symbol.');
    res.json(tick);
  });

  r.get('/:symbol/candles', (req, res) => {
    const tf = String(req.query.tf ?? '1h');
    if (!isTimeframe(tf)) throw new AppError(400, 'Bad timeframe.');
    const candles = engine.candles(req.params.symbol, tf);
    if (!candles) throw new AppError(404, 'Unknown symbol.');
    res.json({ symbol: req.params.symbol.toUpperCase(), tf, candles });
  });

  return r;
}
