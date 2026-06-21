import { create } from "zustand";
import type { CoinTick } from "@/lib/types";

interface MarketState {
  coins: Record<string, CoinTick>;
  order: string[]; // symbols in rank order
  connected: boolean;
  setConnected: (v: boolean) => void;
  applySnapshot: (ticks: CoinTick[]) => void;
  applyTick: (ticks: CoinTick[]) => void;
  list: () => CoinTick[];
}

export const useMarket = create<MarketState>((set, get) => ({
  coins: {},
  order: [],
  connected: false,
  setConnected: (connected) => set({ connected }),
  applySnapshot: (ticks) => {
    const coins: Record<string, CoinTick> = {};
    for (const t of ticks) coins[t.symbol] = t;
    set({ coins, order: ticks.slice().sort((a, b) => a.rank - b.rank).map((t) => t.symbol) });
  },
  applyTick: (ticks) => {
    set((state) => {
      const coins = { ...state.coins };
      for (const t of ticks) coins[t.symbol] = t;
      return { coins };
    });
  },
  list: () => get().order.map((s) => get().coins[s]).filter(Boolean),
}));
