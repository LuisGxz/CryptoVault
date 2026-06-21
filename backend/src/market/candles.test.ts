import { describe, expect, it } from 'vitest';
import { TIMEFRAMES, generateCandles, isTimeframe } from './candles.js';

const NOW = 1_780_000_000; // fixed timestamp for determinism

describe('generateCandles', () => {
  it('returns the requested count with valid OHLC ordering', () => {
    const candles = generateCandles('BTC', 100000, 0.02, 104000, '1h', NOW, 90);
    expect(candles).toHaveLength(90);
    for (const c of candles) {
      expect(c.high).toBeGreaterThanOrEqual(c.open);
      expect(c.high).toBeGreaterThanOrEqual(c.close);
      expect(c.low).toBeLessThanOrEqual(c.open);
      expect(c.low).toBeLessThanOrEqual(c.close);
      expect(c.volume).toBeGreaterThan(0);
    }
  });

  it('ends at the live price (last close == currentPrice)', () => {
    const candles = generateCandles('ETH', 5000, 0.025, 5234.5, '4h', NOW, 60);
    expect(candles[candles.length - 1].close).toBeCloseTo(5234.5, 0);
  });

  it('is deterministic in shape for the same seed', () => {
    const a = generateCandles('SOL', 300, 0.04, 300, '1d', NOW, 40);
    const b = generateCandles('SOL', 300, 0.04, 300, '1d', NOW, 40);
    expect(a).toEqual(b);
  });

  it('spaces buckets by the timeframe interval', () => {
    const candles = generateCandles('BTC', 100000, 0.02, 100000, '1h', NOW, 10);
    expect(candles[1].time - candles[0].time).toBe(3600);
  });

  it('validates timeframe strings', () => {
    expect(TIMEFRAMES.every(isTimeframe)).toBe(true);
    expect(isTimeframe('2h')).toBe(false);
  });
});
