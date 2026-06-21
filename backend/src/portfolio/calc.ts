export interface HoldingInput {
  coinSymbol: string;
  amount: number;
  costBasis: number;
}

export interface HoldingValue extends HoldingInput {
  price: number;
  value: number;
  pnl: number;
  pnlPct: number;
  allocation: number;
}

export interface PortfolioSummary {
  cashBalance: number;
  holdingsValue: number;
  totalValue: number;
  costBasis: number;
  pnl: number;
  pnlPct: number;
  holdings: HoldingValue[];
}

/** Mark holdings to market and roll up portfolio value + P&L. Pure given a price lookup. */
export function summarize(
  holdings: HoldingInput[],
  cashBalance: number,
  priceOf: (symbol: string) => number | undefined,
): PortfolioSummary {
  const valued = holdings.map((h) => {
    const price = priceOf(h.coinSymbol) ?? 0;
    const value = h.amount * price;
    const pnl = value - h.costBasis;
    return {
      ...h,
      price,
      value,
      pnl,
      pnlPct: h.costBasis > 0 ? (pnl / h.costBasis) * 100 : 0,
      allocation: 0,
    };
  });

  const holdingsValue = valued.reduce((sum, h) => sum + h.value, 0);
  const totalValue = holdingsValue + cashBalance;
  for (const h of valued) h.allocation = totalValue > 0 ? (h.value / totalValue) * 100 : 0;
  valued.sort((a, b) => b.value - a.value);

  const costBasis = holdings.reduce((sum, h) => sum + h.costBasis, 0);
  const pnl = holdingsValue - costBasis;
  return {
    cashBalance,
    holdingsValue,
    totalValue,
    costBasis,
    pnl,
    pnlPct: costBasis > 0 ? (pnl / costBasis) * 100 : 0,
    holdings: valued,
  };
}
