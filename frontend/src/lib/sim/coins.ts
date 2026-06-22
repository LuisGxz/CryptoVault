import type { CoinMeta } from "./engine";

export const COINS: CoinMeta[] = [
  { symbol: 'BTC', name: 'Bitcoin', color: '#F7931A', icon: '₿', category: 'L1', rank: 1, basePrice: 104212, volatility: 0.018, circulatingSupply: 19_800_000 },
  { symbol: 'ETH', name: 'Ethereum', color: '#627EEA', icon: 'Ξ', category: 'L1', rank: 2, basePrice: 5118, volatility: 0.025, circulatingSupply: 120_500_000 },
  { symbol: 'SOL', name: 'Solana', color: '#9945FF', icon: '◎', category: 'L1', rank: 3, basePrice: 312.85, volatility: 0.045, circulatingSupply: 470_000_000 },
  { symbol: 'BNB', name: 'BNB', color: '#F3BA2F', icon: '◆', category: 'L1', rank: 4, basePrice: 712.4, volatility: 0.022, circulatingSupply: 146_000_000 },
  { symbol: 'XRP', name: 'XRP', color: '#99A1B3', icon: '✕', category: 'L1', rank: 5, basePrice: 3.04, volatility: 0.03, circulatingSupply: 57_000_000_000 },
  { symbol: 'USDC', name: 'USD Coin', color: '#2775CA', icon: '$', category: 'Stablecoin', rank: 6, basePrice: 1.0, volatility: 0.0006, circulatingSupply: 34_000_000_000 },
  { symbol: 'ADA', name: 'Cardano', color: '#3468D1', icon: '₳', category: 'L1', rank: 7, basePrice: 1.18, volatility: 0.035, circulatingSupply: 35_800_000_000 },
  { symbol: 'DOGE', name: 'Dogecoin', color: '#C2A633', icon: 'Ð', category: 'L1', rank: 8, basePrice: 0.42, volatility: 0.05, circulatingSupply: 147_000_000_000 },
  { symbol: 'LINK', name: 'Chainlink', color: '#2A5ADA', icon: '⬡', category: 'DeFi', rank: 9, basePrice: 28.94, volatility: 0.04, circulatingSupply: 657_000_000 },
  { symbol: 'AVAX', name: 'Avalanche', color: '#E84142', icon: '▲', category: 'L1', rank: 10, basePrice: 48.2, volatility: 0.045, circulatingSupply: 410_000_000 },
  { symbol: 'MATIC', name: 'Polygon', color: '#8247E5', icon: '⬠', category: 'L2', rank: 11, basePrice: 0.92, volatility: 0.04, circulatingSupply: 10_000_000_000 },
  { symbol: 'UNI', name: 'Uniswap', color: '#FF007A', icon: 'U', category: 'DeFi', rank: 12, basePrice: 14.6, volatility: 0.04, circulatingSupply: 600_000_000 },
  { symbol: 'ARB', name: 'Arbitrum', color: '#28A0F0', icon: 'a', category: 'L2', rank: 13, basePrice: 1.35, volatility: 0.05, circulatingSupply: 3_200_000_000 },
  { symbol: 'OP', name: 'Optimism', color: '#FF0420', icon: 'o', category: 'L2', rank: 14, basePrice: 2.85, volatility: 0.05, circulatingSupply: 1_100_000_000 },
];
