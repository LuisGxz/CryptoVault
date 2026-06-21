import { describe, expect, it } from 'vitest';
import { MarketEngine, type CoinMeta } from './engine.js';

const COINS: CoinMeta[] = [
  { symbol: 'BTC', name: 'Bitcoin', color: '#F7931A', icon: '₿', category: 'L1', rank: 1, basePrice: 100000, volatility: 0.02, circulatingSupply: 19_800_000 },
  { symbol: 'USDC', name: 'USD Coin', color: '#2775CA', icon: '$', category: 'Stablecoin', rank: 2, basePrice: 1, volatility: 0.0006, circulatingSupply: 34_000_000_000 },
];

function engine(): MarketEngine {
  const e = new MarketEngine();
  e.load(COINS);
  return e;
}

describe('MarketEngine', () => {
  it('loads coins and exposes a ranked snapshot', () => {
    const snap = engine().snapshot();
    expect(snap.map((c) => c.symbol)).toEqual(['BTC', 'USDC']);
    expect(snap[0].marketCap).toBeCloseTo(100000 * 19_800_000, 0);
  });

  it('keeps prices positive and bounded over many ticks', () => {
    const e = engine();
    for (let i = 0; i < 2000; i++) e.tick();
    const btc = e.get('BTC')!;
    expect(btc.price).toBeGreaterThan(0);
    // Mean reversion keeps it within a sane band of the base price.
    expect(btc.price).toBeGreaterThan(100000 * 0.3);
    expect(btc.price).toBeLessThan(100000 * 3);
  });

  it('a stablecoin barely moves', () => {
    const e = engine();
    for (let i = 0; i < 500; i++) e.tick();
    const usdc = e.get('USDC')!;
    expect(Math.abs(usdc.price - 1)).toBeLessThan(0.05);
  });

  it('tracks 24h high/low around the live price and sets a direction', () => {
    const e = engine();
    for (let i = 0; i < 50; i++) e.tick();
    const btc = e.get('BTC')!;
    expect(btc.high24h).toBeGreaterThanOrEqual(btc.price);
    expect(btc.low24h).toBeLessThanOrEqual(btc.price);
    expect(['up', 'down', null]).toContain(btc.dir);
    expect(btc.spark.length).toBe(30);
  });

  it('notifies tick listeners with a snapshot', () => {
    const e = engine();
    let received: number | null = null;
    e.onTick((snap) => { received = snap.length; });
    e.tick();
    expect(received).toBe(2);
  });
});
