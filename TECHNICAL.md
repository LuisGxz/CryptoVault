# CryptoVault — technical overview

A deep-dive into the architecture and the decisions worth explaining. For setup and a feature tour see
[`README.md`](README.md).

## Shape

```
cryptovault/
├── backend/                       Node + Express (TypeScript, ESM)
│   └── src/
│       ├── market/                the simulator: engine (random walk), candles, seeded PRNG
│       ├── portfolio/             pure trade math + portfolio P&L (summarize)
│       ├── auth/                  JWT + rotating refresh, guards
│       ├── api/                   market / portfolio / trade / watchlist / alerts routes
│       ├── alerts/                periodic alert evaluator
│       ├── ws/                    WebSocket price feed + per-user alert push
│       └── server.ts              wires Express + ws on one HTTP server
│   └── prisma/                    schema + seed (14 coins + demo trader)
├── frontend/                      Next.js 16 (App Router, client-heavy)
│   └── src/{app, components, lib, store}
│   └── e2e/                       Playwright
└── docker-compose.yml             PostgreSQL (5436) + Redis (6380)
```

## The market simulator (the core)

There is **no external price API** — a `MarketEngine` owns the market in memory and is the single source of
truth for live prices:

- **Tick** (every 1s): each coin moves by a random-walk shock (`randn · volatility · k`) plus a gentle
  **mean reversion** toward its base price, so prices stay in a believable band over long sessions. Stablecoins
  get a tiny volatility, so they sit at ~$1.00. 24h open/high/low/volume, a 30-point sparkline and an up/down
  direction are maintained per coin; the snapshot is cached to Redis and pushed to WebSocket listeners.
- **Candles**: `generateCandles(symbol, tf)` produces synthetic OHLC bars per timeframe from a **seeded PRNG**
  (mulberry32), so the historical shape is stable across requests, then **rescales the series so the last bar
  closes at the live price**. The chart therefore looks live while history stays consistent — and it's
  deterministic, so it can be unit-tested.

Because the engine is pure given (coins, bookings), the price/candle/portfolio logic is unit-tested with no
database.

## Real-time

- A single `http.Server` hosts both Express and a `ws` `WebSocketServer` at `/ws`.
- Every client receives a `snapshot` on connect and the `tick` feed thereafter. A client that connects with a
  valid `?token=` is associated with its user and also receives personal `alert` events.
- `startAlertEvaluator` polls active alerts every 2s, marks a crossing alert **triggered once**, and pushes it
  to the owner's sockets. The frontend dedupes by alert id (a double-fire is harmless).

## Trading & portfolio

- `applyTrade(side, amount, price, cash, position)` is **pure**: it validates funds/holdings and returns the
  new cash + position (or `null` to close it), scaling cost basis proportionally on partial sells. The route
  wraps it in a `prisma.$transaction` (update cash, upsert/delete the holding, record the trade).
- `summarize(holdings, cash, priceOf)` marks holdings to market and rolls up value, per-position and total
  P&L, and allocations — also pure. The frontend re-runs the same shape client-side against **live** store
  prices so the portfolio breathes between server fetches.

## Auth

- Passwords hashed with bcryptjs; short-lived JWT access tokens via `jsonwebtoken`.
- Refresh tokens are opaque random strings stored only as a SHA-256 hash; refreshing **rotates** them and
  reusing a rotated token revokes the whole family.

## Frontend

- **Client-heavy App Router.** The interactive surfaces are client components; route params are read with
  `useParams()` rather than the async `params` prop, sidestepping the Next 15/16 change.
- **State.** Zustand stores: `auth` (tokens in localStorage), `i18n` (EN/ES + `useT`), `market` (coins keyed
  by symbol, updated from the WS) and `demo`. TanStack Query owns the REST reads (candles, portfolio,
  watchlist, alerts) with mutations that invalidate.
- **WebSocket.** A singleton client (`lib/ws`) feeds the market store on `snapshot`/`tick` and fans `alert`
  events to listeners, reconnecting on close and re-opening with a fresh token after login.
- **Charts.** A `CandleChart` wraps **Lightweight Charts v5** (`addSeries(CandlestickSeries)` + a volume
  histogram on its own scale) and updates the last bar live from the store price.
- **Live flash.** Price cells flash via the DOM (`classList` + a forced reflow to restart the CSS animation) —
  **no React state in the effect**, which avoids a re-render loop on a 14-row table ticking every second.

## Notable trade-offs

- **Prisma pinned to v6** — v7's new ESM generator/output was friction with the tsx/ESM setup.
- ESM + tsx needs `--env-file=.env` (Node 20+); local imports use `.js` extensions.
- **Zustand v5 selectors** must not build a new array inline (it trips React's "getSnapshot should be cached"
  loop) — select raw state and derive with `useMemo`.
- Express 5 types `req.params.x` as `string | string[]`, so ids are coerced with `String()`.
