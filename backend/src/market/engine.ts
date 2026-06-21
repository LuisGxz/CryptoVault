import type Redis from 'ioredis';
import { Candle, Timeframe, generateCandles } from './candles.js';

export interface CoinMeta {
  symbol: string;
  name: string;
  color: string;
  icon: string;
  category: string;
  rank: number;
  basePrice: number;
  volatility: number;
  circulatingSupply: number;
}

export interface CoinTick {
  symbol: string;
  name: string;
  color: string;
  icon: string;
  category: string;
  rank: number;
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  marketCap: number;
  spark: number[];
  dir: 'up' | 'down' | null;
}

interface State extends CoinMeta {
  price: number;
  prevPrice: number;
  open24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  spark: number[];
  dir: 'up' | 'down' | null;
}

const SPARK_LEN = 30;
const REDIS_KEY = 'market:snapshot';

/** In-memory market simulator: random-walk prices with gentle mean reversion, 24h stats and candles. */
export class MarketEngine {
  private states = new Map<string, State>();
  private timer: NodeJS.Timeout | null = null;
  private listeners = new Set<(snapshot: CoinTick[]) => void>();

  constructor(private readonly redis?: Redis) {}

  load(coins: CoinMeta[]): void {
    for (const c of coins) {
      // Seed an opening price so each coin starts with a 24h change scaled to its volatility
      // (so stablecoins stay ~flat instead of showing a fake big move).
      const initialChange = (Math.random() * 2 - 1) * Math.min(0.08, c.volatility * 2.5);
      const open = c.basePrice / (1 + initialChange);
      this.states.set(c.symbol, {
        ...c,
        price: c.basePrice,
        prevPrice: c.basePrice,
        open24h: open,
        high24h: Math.max(c.basePrice, open),
        low24h: Math.min(c.basePrice, open),
        volume24h: c.basePrice * c.circulatingSupply * (0.02 + Math.random() * 0.04),
        spark: Array.from({ length: SPARK_LEN }, () => c.basePrice),
        dir: null,
      });
    }
  }

  start(intervalMs = 1000): void {
    if (this.timer) return;
    this.timer = setInterval(() => this.tick(), intervalMs);
  }
  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  onTick(fn: (snapshot: CoinTick[]) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  tick(): void {
    for (const s of this.states.values()) {
      const shock = randNormal() * s.volatility * 0.06;
      const reversion = ((s.basePrice - s.price) / s.basePrice) * 0.01;
      const next = Math.max(s.basePrice * 0.2, s.price * (1 + shock + reversion));
      s.prevPrice = s.price;
      s.dir = next > s.price ? 'up' : next < s.price ? 'down' : null;
      s.price = next;
      s.high24h = Math.max(s.high24h, next);
      s.low24h = Math.min(s.low24h, next);
      s.volume24h += Math.abs(shock) * s.circulatingSupply * next * 0.5;
      s.spark.push(next);
      if (s.spark.length > SPARK_LEN) s.spark.shift();
    }
    const snap = this.snapshot();
    if (this.redis) void this.redis.set(REDIS_KEY, JSON.stringify(snap)).catch(() => {});
    for (const fn of this.listeners) fn(snap);
  }

  snapshot(): CoinTick[] {
    return [...this.states.values()]
      .map((s) => this.toTick(s))
      .sort((a, b) => a.rank - b.rank);
  }

  get(symbol: string): CoinTick | undefined {
    const s = this.states.get(symbol.toUpperCase());
    return s ? this.toTick(s) : undefined;
  }

  priceOf(symbol: string): number | undefined {
    return this.states.get(symbol.toUpperCase())?.price;
  }

  candles(symbol: string, tf: Timeframe): Candle[] | undefined {
    const s = this.states.get(symbol.toUpperCase());
    if (!s) return undefined;
    return generateCandles(s.symbol, s.basePrice, s.volatility, s.price, tf, Math.floor(Date.now() / 1000));
  }

  private toTick(s: State): CoinTick {
    return {
      symbol: s.symbol, name: s.name, color: s.color, icon: s.icon, category: s.category, rank: s.rank,
      price: s.price,
      change24h: ((s.price - s.open24h) / s.open24h) * 100,
      high24h: s.high24h, low24h: s.low24h, volume24h: s.volume24h,
      marketCap: s.price * s.circulatingSupply,
      spark: [...s.spark],
      dir: s.dir,
    };
  }
}

function randNormal(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
