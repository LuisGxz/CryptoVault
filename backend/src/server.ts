import cors from 'cors';
import express from 'express';
import { createServer } from 'node:http';
import { startAlertEvaluator } from './alerts/evaluator.js';
import { alertRoutes } from './api/alerts.routes.js';
import { marketRoutes } from './api/market.routes.js';
import { portfolioRoutes } from './api/portfolio.routes.js';
import { tradeRoutes } from './api/trade.routes.js';
import { watchlistRoutes } from './api/watchlist.routes.js';
import { authRoutes } from './auth/routes.js';
import { errorHandler } from './http.js';
import { MarketEngine } from './market/engine.js';
import { prisma } from './prisma.js';
import { redis } from './redis.js';
import { setupWebSocket } from './ws/stream.js';

const PORT = Number(process.env.PORT ?? 4014);

async function main() {
  const coins = await prisma.coin.findMany();
  if (coins.length === 0) console.warn('No coins — run `npx prisma db seed` first.');

  const engine = new MarketEngine(redis ?? undefined);
  engine.load(coins);
  engine.start(1000);

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'cryptovault-api', coins: coins.length }));
  app.use('/api/auth', authRoutes());
  app.use('/api/market', marketRoutes(engine));
  app.use('/api/portfolio', portfolioRoutes(engine));
  app.use('/api/trade', tradeRoutes(engine));
  app.use('/api/watchlist', watchlistRoutes(engine));
  app.use('/api/alerts', alertRoutes(engine));
  app.use(errorHandler);

  const server = createServer(app);
  const hub = setupWebSocket(server, engine);
  startAlertEvaluator(engine, hub, 2000);

  server.listen(PORT, () => console.log(`CryptoVault API + WS → http://localhost:${PORT}`));
}

main().catch((e) => { console.error(e); process.exit(1); });
