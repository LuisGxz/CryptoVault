/**
 * Client-side "backend" for the static demo. The market engine runs in the browser;
 * portfolio / watchlist / alerts persist to localStorage. Mirrors the REST API shapes
 * so the rest of the app (queries, stores) is unchanged.
 */
import { MarketEngine } from "./engine";
import { isTimeframe, type Timeframe } from "./candles";
import { summarize } from "./calc";
import { applyTrade } from "./trade";
import { COINS } from "./coins";

const DEMO = { email: "trader@cryptovault.app", password: "Trade123!", name: "Luis Chiquito" };
const KEY = "cv-sim-state";

interface Holding { coinSymbol: string; amount: number; costBasis: number; }
interface Trade { id: string; coinSymbol: string; side: "BUY" | "SELL"; amount: number; price: number; total: number; createdAt: string; }
interface Alert { id: string; coinSymbol: string; direction: "ABOVE" | "BELOW"; targetPrice: number; active: boolean; triggeredAt: string | null; createdAt: string; }
interface State { cashBalance: number; holdings: Holding[]; trades: Trade[]; watchlist: string[]; alerts: Alert[]; }

const SEED: State = {
  cashBalance: 8500,
  holdings: [
    { coinSymbol: "BTC", amount: 0.4082, costBasis: 33425 },
    { coinSymbol: "ETH", amount: 4.39, costBasis: 19264 },
    { coinSymbol: "SOL", amount: 44.2, costBasis: 8435 },
    { coinSymbol: "USDC", amount: 7653.62, costBasis: 7653.62 },
  ],
  trades: [
    { id: "t1", coinSymbol: "BTC", side: "BUY", amount: 0.4082, price: 81884, total: 33425, createdAt: new Date().toISOString() },
    { id: "t2", coinSymbol: "ETH", side: "BUY", amount: 4.39, price: 4388, total: 19264, createdAt: new Date().toISOString() },
    { id: "t3", coinSymbol: "SOL", side: "BUY", amount: 44.2, price: 190.84, total: 8435, createdAt: new Date().toISOString() },
  ],
  watchlist: ["BTC", "SOL", "LINK"],
  alerts: [
    { id: "a1", coinSymbol: "BTC", direction: "ABOVE", targetPrice: 110000, active: true, triggeredAt: null, createdAt: new Date().toISOString() },
    { id: "a2", coinSymbol: "ETH", direction: "BELOW", targetPrice: 4800, active: true, triggeredAt: null, createdAt: new Date().toISOString() },
  ],
};

let state: State;
function load(): State {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? JSON.parse(raw) : structuredClone(SEED);
  } catch { state = structuredClone(SEED); }
  return state;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } }
function rid() { return Math.random().toString(36).slice(2, 10); }

export const engine = new MarketEngine();
let started = false;
export function startEngine() {
  if (started) return;
  engine.load(COINS);
  engine.start(1000);
  started = true;
}

class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }

/** Routes an API-style call to the in-browser state. */
export async function localApi<T>(method: string, path: string, body?: unknown): Promise<T> {
  startEngine();
  const s = load();
  const url = path.split("?")[0];
  const q = new URLSearchParams(path.includes("?") ? path.split("?")[1] : "");
  const b = (body ?? {}) as Record<string, unknown>;

  // ── auth ──
  if (url === "/api/auth/login") {
    if (b.email !== DEMO.email || b.password !== DEMO.password) throw new HttpError(401, "Invalid email or password.");
    return { accessToken: "local", refreshToken: "local", expiresIn: 900, user: { id: "u1", email: DEMO.email, name: DEMO.name, cashBalance: s.cashBalance } } as T;
  }
  if (url === "/api/auth/register") {
    return { accessToken: "local", refreshToken: "local", expiresIn: 900, user: { id: "u1", email: String(b.email), name: String(b.name ?? "Trader"), cashBalance: s.cashBalance } } as T;
  }
  if (url === "/api/auth/me") return { id: "u1", email: DEMO.email, name: DEMO.name, cashBalance: s.cashBalance } as T;
  if (url === "/api/auth/refresh") return { accessToken: "local", refreshToken: "local", expiresIn: 900, user: { id: "u1", email: DEMO.email, name: DEMO.name, cashBalance: s.cashBalance } } as T;
  if (url === "/api/auth/logout") return undefined as T;

  // ── market ──
  if (url === "/api/market") return engine.snapshot() as T;
  const candleM = url.match(/^\/api\/market\/([^/]+)\/candles$/);
  if (candleM) {
    const tf = q.get("tf") ?? "1h";
    if (!isTimeframe(tf)) throw new HttpError(400, "Bad timeframe");
    const c = engine.candles(candleM[1], tf as Timeframe);
    if (!c) throw new HttpError(404, "Unknown symbol");
    return { symbol: candleM[1].toUpperCase(), tf, candles: c } as T;
  }
  const coinM = url.match(/^\/api\/market\/([^/]+)$/);
  if (coinM) { const t = engine.get(coinM[1]); if (!t) throw new HttpError(404, "Unknown symbol"); return t as T; }

  // ── portfolio ──
  if (url === "/api/portfolio") {
    const sum = summarize(s.holdings, s.cashBalance, (sym) => engine.priceOf(sym));
    const holdings = sum.holdings.map((h) => {
      const t = engine.get(h.coinSymbol);
      return { ...h, name: t?.name ?? h.coinSymbol, color: t?.color ?? "#697288", icon: t?.icon ?? "•", change24h: t?.change24h ?? 0 };
    });
    return { ...sum, holdings } as T;
  }
  if (url === "/api/portfolio/trades") return s.trades.slice().reverse() as T;

  // ── trade ──
  if (url === "/api/trade" && method === "POST") {
    const symbol = String(b.symbol).toUpperCase();
    const tick = engine.get(symbol); if (!tick) throw new HttpError(404, "Unknown symbol");
    const cur = s.holdings.find((h) => h.coinSymbol === symbol) ?? null;
    const r = applyTrade(b.side as "BUY" | "SELL", Number(b.amount), tick.price, s.cashBalance, cur ? { amount: cur.amount, costBasis: cur.costBasis } : null);
    s.cashBalance = r.cash;
    s.holdings = s.holdings.filter((h) => h.coinSymbol !== symbol);
    if (r.position) s.holdings.push({ coinSymbol: symbol, amount: r.position.amount, costBasis: r.position.costBasis });
    const trade: Trade = { id: rid(), coinSymbol: symbol, side: b.side as "BUY" | "SELL", amount: Number(b.amount), price: tick.price, total: r.total, createdAt: new Date().toISOString() };
    s.trades.push(trade); save();
    return trade as T;
  }

  // ── watchlist ──
  if (url === "/api/watchlist" && method === "GET") {
    return s.watchlist.map((sym) => engine.get(sym)).filter(Boolean) as T;
  }
  if (url === "/api/watchlist" && method === "POST") {
    const sym = String(b.symbol).toUpperCase();
    if (!s.watchlist.includes(sym)) { s.watchlist.push(sym); save(); }
    return { symbol: sym } as T;
  }
  const wlDel = url.match(/^\/api\/watchlist\/([^/]+)$/);
  if (wlDel && method === "DELETE") { s.watchlist = s.watchlist.filter((x) => x !== wlDel[1].toUpperCase()); save(); return undefined as T; }

  // ── alerts ──
  if (url === "/api/alerts" && method === "GET") return s.alerts.slice().reverse() as T;
  if (url === "/api/alerts" && method === "POST") {
    const al: Alert = { id: rid(), coinSymbol: String(b.symbol).toUpperCase(), direction: b.direction as "ABOVE" | "BELOW", targetPrice: Number(b.targetPrice), active: true, triggeredAt: null, createdAt: new Date().toISOString() };
    s.alerts.push(al); save();
    return al as T;
  }
  const alDel = url.match(/^\/api\/alerts\/([^/]+)$/);
  if (alDel && method === "DELETE") { s.alerts = s.alerts.filter((a) => a.id !== alDel[1]); save(); return undefined as T; }

  throw new HttpError(404, "Not found: " + path);
}

/** Evaluate active alerts against live prices; returns newly-triggered ones. */
export function evaluateAlerts(): Alert[] {
  const s = load();
  const fired: Alert[] = [];
  for (const a of s.alerts) {
    if (!a.active) continue;
    const price = engine.priceOf(a.coinSymbol);
    if (price === undefined) continue;
    const hit = a.direction === "ABOVE" ? price >= a.targetPrice : price <= a.targetPrice;
    if (hit) { a.active = false; a.triggeredAt = new Date().toISOString(); fired.push({ ...a, ...{ price } as object }); }
  }
  if (fired.length) save();
  return fired;
}
