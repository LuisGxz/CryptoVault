export interface AuthUser { id: string; email: string; name: string; cashBalance: number; }
export interface AuthResult { accessToken: string; refreshToken: string; expiresIn: number; user: AuthUser; }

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
  dir: "up" | "down" | null;
}

export interface Candle { time: number; open: number; high: number; low: number; close: number; volume: number; }
export type Timeframe = "15m" | "1h" | "4h" | "1d" | "1w";

export interface HoldingValue {
  coinSymbol: string;
  name: string;
  color: string;
  icon: string;
  amount: number;
  costBasis: number;
  price: number;
  value: number;
  pnl: number;
  pnlPct: number;
  allocation: number;
  change24h: number;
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

export interface Trade {
  id: string;
  coinSymbol: string;
  side: "BUY" | "SELL";
  amount: number;
  price: number;
  total: number;
  createdAt: string;
}

export interface Alert {
  id: string;
  coinSymbol: string;
  direction: "ABOVE" | "BELOW";
  targetPrice: number;
  active: boolean;
  triggeredAt: string | null;
  createdAt: string;
}

export type WsMessage =
  | { type: "snapshot"; data: CoinTick[] }
  | { type: "tick"; data: CoinTick[] }
  | { type: "alert"; data: Alert & { price: number } };
