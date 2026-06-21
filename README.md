# CryptoVault — crypto markets & paper trading

A **pro-trader crypto terminal**: live **WebSocket** prices, **candlestick charts**, a **paper-trading
portfolio** with live P&L, a watchlist, and **price alerts**. The market is driven by a backend
**random-walk simulator** (no external API), so the demo is always live. Built on **Next.js + Node/Express +
PostgreSQL + Redis** with JWT auth and a guided demo layer.

> **Status:** complete and runnable end-to-end locally. Cloud deploy is intentionally deferred (batched with
> the rest of the portfolio).

---

## Highlights

- **Live market feed** — prices stream over a WebSocket and **flash green/red** on every tick; a sortable
  market table with sparklines, category filters and a total market cap.
- **Candlestick charts** — TradingView **Lightweight Charts** with 15m–1W timeframes, a volume histogram, a
  crosshair, and a **live last bar** that updates from the price feed.
- **Paper trading** — buy/sell with paper money inside a Postgres transaction; an **allocation donut** and
  **live P&L** that recompute as prices move.
- **Price alerts** — server-side alerts evaluated every couple of seconds; when one fires it's pushed over
  the WebSocket and pops a toast.
- **The market is simulated** — a random-walk engine with mean reversion keeps every coin moving, caching the
  snapshot in Redis and aggregating synthetic OHLC candles per timeframe. No external dependency, always live.
- **Auth** — JWT access + **rotating refresh tokens** (reuse detection).
- **Polish** — absolute-dark pro-trader theme (IBM Plex Mono prices, tabular nums), **EN/ES** i18n, a
  guided-demo tour + "How to explore" panel, and responsive layouts.

## Screenshots

| Market table | Candlestick detail | Portfolio |
|---|---|---|
| ![Market](docs/screenshots/f4/01-market-table-1280.png) | ![Detail](docs/screenshots/f4/02-coin-detail-1280.png) | ![Portfolio](docs/screenshots/f5/01-portfolio-1280.png) |

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 16 + React 19, Zustand, TanStack Query, Lightweight Charts, Tailwind v4 |
| Backend | Node + Express (TypeScript), `ws` WebSocket feed, market engine |
| Database | PostgreSQL (Prisma) for the portfolio + Redis price cache |
| Auth | JWT access + rotating refresh tokens |
| Testing | 22 backend unit tests (Vitest) + Playwright E2E (auth, market, trade, demo) |

## Run it locally

**Prerequisites:** Node 20+, Docker (for PostgreSQL + Redis).

```bash
# 1. PostgreSQL (:5436) + Redis (:6380)
docker compose up -d

# 2. Backend — migrate, seed the market + demo trader, start the engine + WS
cd backend
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev          # → http://localhost:4014 (/health)

# 3. Frontend
cd frontend
npm install
npm run dev          # → http://localhost:3014
```

Open http://localhost:3014 and sign in with the demo account. Watch the prices move, open an asset for its
chart, buy a coin, and set a price alert — everything is live.

### Demo account

| Email | Password |
|---|---|
| `trader@cryptovault.app` | `Trade123!` |

## Tests

```bash
# Backend unit tests (Vitest — pure engine/candles/portfolio/trade logic, no DB)
cd backend && npm test

# Frontend E2E (needs the API on :4014 + Postgres/Redis; starts the web app itself)
cd frontend && npx playwright test
```

## Documentation

- [`docs/PHASES.md`](docs/PHASES.md) — phase-by-phase build log.
- [`TECHNICAL.md`](TECHNICAL.md) — architecture deep-dive (market engine, WebSocket, candles, trading, auth).

---

Built by **Luis Chiquito Vera** as part of a software-engineering portfolio.
