import { describe, expect, it } from 'vitest';
import { AppError } from '../http.js';
import { applyTrade } from './trade.js';

describe('applyTrade', () => {
  it('BUY debits cash and opens/extends a position', () => {
    const r = applyTrade('BUY', 0.5, 100000, 80000, null);
    expect(r.total).toBe(50000);
    expect(r.cash).toBe(30000);
    expect(r.position).toEqual({ amount: 0.5, costBasis: 50000 });
  });

  it('BUY adds to an existing position (averaged cost basis)', () => {
    const r = applyTrade('BUY', 0.5, 120000, 100000, { amount: 0.5, costBasis: 50000 });
    expect(r.position).toEqual({ amount: 1, costBasis: 110000 });
    expect(r.cash).toBe(40000);
  });

  it('BUY rejects when cash is insufficient', () => {
    expect(() => applyTrade('BUY', 1, 100000, 50000, null)).toThrow(AppError);
  });

  it('SELL credits cash and reduces the position, scaling cost basis', () => {
    const r = applyTrade('SELL', 0.5, 120000, 0, { amount: 1, costBasis: 100000 });
    expect(r.total).toBe(60000);
    expect(r.cash).toBe(60000);
    expect(r.position).toEqual({ amount: 0.5, costBasis: 50000 });
  });

  it('SELL fully closes a position (returns null) when selling the whole amount', () => {
    const r = applyTrade('SELL', 1, 120000, 0, { amount: 1, costBasis: 100000 });
    expect(r.position).toBeNull();
    expect(r.cash).toBe(120000);
  });

  it('SELL rejects when holdings are insufficient', () => {
    expect(() => applyTrade('SELL', 2, 100000, 0, { amount: 1, costBasis: 100000 })).toThrow(AppError);
    expect(() => applyTrade('SELL', 1, 100000, 0, null)).toThrow(AppError);
  });

  it('rejects non-positive amounts', () => {
    expect(() => applyTrade('BUY', 0, 100000, 1000, null)).toThrow(AppError);
  });
});
