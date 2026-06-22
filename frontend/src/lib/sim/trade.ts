class AppError extends Error { constructor(public status:number,m:string){super(m);} }

export interface Position { amount: number; costBasis: number; }
export interface TradeResult {
  cash: number;
  position: Position | null; // null → holding fully closed (delete)
  total: number;
}

const EPS = 1e-9;

/** Pure trade math + validation. The route persists the result. */
export function applyTrade(
  side: 'BUY' | 'SELL',
  amount: number,
  price: number,
  cash: number,
  current: Position | null,
): TradeResult {
  if (!(amount > 0)) throw new AppError(400, 'Amount must be positive.');
  if (!(price > 0)) throw new AppError(400, 'Price unavailable.');
  const total = amount * price;

  if (side === 'BUY') {
    if (total > cash + EPS) throw new AppError(400, 'Insufficient cash balance.');
    return {
      cash: cash - total,
      position: { amount: (current?.amount ?? 0) + amount, costBasis: (current?.costBasis ?? 0) + total },
      total,
    };
  }

  // SELL
  if (!current || current.amount + EPS < amount) throw new AppError(400, 'Insufficient holdings to sell.');
  const remaining = current.amount - amount;
  if (remaining <= EPS) {
    return { cash: cash + total, position: null, total };
  }
  // Reduce cost basis proportionally to the amount sold.
  const costBasis = current.costBasis * (remaining / current.amount);
  return { cash: cash + total, position: { amount: remaining, costBasis }, total };
}
