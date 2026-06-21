import { hashSeed, mulberry32, randn } from './random.js';

export type Timeframe = '15m' | '1h' | '4h' | '1d' | '1w';

export interface Candle {
  time: number; // unix seconds (bucket open)
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const INTERVAL_SECONDS: Record<Timeframe, number> = {
  '15m': 900,
  '1h': 3600,
  '4h': 14400,
  '1d': 86400,
  '1w': 604800,
};

export const TIMEFRAMES: Timeframe[] = ['15m', '1h', '4h', '1d', '1w'];

export function isTimeframe(v: string): v is Timeframe {
  return (TIMEFRAMES as string[]).includes(v);
}

/**
 * Synthetic OHLC history for a coin and timeframe. The walk is seeded (stable shape across
 * calls) and then rescaled so the final candle closes at the live `currentPrice` — the chart
 * looks live while history stays consistent.
 */
export function generateCandles(
  symbol: string,
  basePrice: number,
  volatility: number,
  currentPrice: number,
  tf: Timeframe,
  nowSec: number,
  count = 90,
): Candle[] {
  const rng = mulberry32(hashSeed(`${symbol}:${tf}`));
  const interval = INTERVAL_SECONDS[tf];
  // Per-candle volatility scales with the timeframe span (longer bars move more).
  const stepVol = volatility * Math.sqrt(interval / 86400);

  const candles: Candle[] = [];
  let price = basePrice;
  for (let i = 0; i < count; i++) {
    const open = price;
    // A few intrabar moves to shape high/low and the close.
    let hi = open, lo = open, close = open;
    for (let k = 0; k < 4; k++) {
      close *= 1 + randn(rng) * stepVol * 0.5;
      hi = Math.max(hi, close);
      lo = Math.min(lo, close);
    }
    const volume = (0.5 + rng()) * basePrice * 1000;
    candles.push({ time: 0, open, high: hi, low: lo, close, volume });
    price = close;
  }

  // Rescale the whole series so the last close matches the live price.
  const lastClose = candles[candles.length - 1].close || basePrice;
  const factor = currentPrice / lastClose;
  const bucketNow = Math.floor(nowSec / interval) * interval;
  return candles.map((c, i) => ({
    time: bucketNow - (count - 1 - i) * interval,
    open: round(c.open * factor),
    high: round(c.high * factor),
    low: round(c.low * factor),
    close: round(c.close * factor),
    volume: Math.round(c.volume),
  }));
}

function round(v: number): number {
  if (v >= 1000) return Math.round(v * 100) / 100;
  if (v >= 1) return Math.round(v * 1000) / 1000;
  return Math.round(v * 1e6) / 1e6;
}
