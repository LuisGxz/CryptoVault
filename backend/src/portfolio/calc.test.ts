import { describe, expect, it } from 'vitest';
import { summarize } from './calc.js';

const PRICES: Record<string, number> = { BTC: 104212, ETH: 5118, SOL: 312.85, USDC: 1 };
const priceOf = (s: string) => PRICES[s];

describe('summarize', () => {
  const holdings = [
    { coinSymbol: 'BTC', amount: 0.4082, costBasis: 33425 },
    { coinSymbol: 'ETH', amount: 4.39, costBasis: 19264 },
    { coinSymbol: 'SOL', amount: 44.2, costBasis: 8435 },
    { coinSymbol: 'USDC', amount: 7653.62, costBasis: 7653.62 },
  ];

  it('marks holdings to market with per-position P&L', () => {
    const s = summarize(holdings, 8500, priceOf);
    const btc = s.holdings.find((h) => h.coinSymbol === 'BTC')!;
    expect(btc.value).toBeCloseTo(0.4082 * 104212, 0);
    expect(btc.pnl).toBeCloseTo(btc.value - 33425, 0);
    expect(btc.pnlPct).toBeGreaterThan(0);
  });

  it('rolls up total value including cash and overall P&L', () => {
    const s = summarize(holdings, 8500, priceOf);
    const holdingsValue = holdings.reduce((sum, h) => sum + h.amount * PRICES[h.coinSymbol], 0);
    expect(s.holdingsValue).toBeCloseTo(holdingsValue, 0);
    expect(s.totalValue).toBeCloseTo(holdingsValue + 8500, 0);
    expect(s.pnl).toBeCloseTo(holdingsValue - s.costBasis, 0);
  });

  it('computes allocations that sum to ~100% of invested + cash', () => {
    const s = summarize(holdings, 8500, priceOf);
    const allocSum = s.holdings.reduce((sum, h) => sum + h.allocation, 0);
    const cashAlloc = (8500 / s.totalValue) * 100;
    expect(allocSum + cashAlloc).toBeCloseTo(100, 4);
  });

  it('sorts holdings by value descending', () => {
    const s = summarize(holdings, 0, priceOf);
    const values = s.holdings.map((h) => h.value);
    expect(values).toEqual([...values].sort((a, b) => b - a));
  });

  it('handles an empty portfolio', () => {
    const s = summarize([], 1000, priceOf);
    expect(s.totalValue).toBe(1000);
    expect(s.pnl).toBe(0);
    expect(s.holdings).toEqual([]);
  });
});
