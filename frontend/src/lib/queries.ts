"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import type { Alert, Candle, CoinTick, PortfolioSummary, Timeframe, Trade } from "./types";

export function useCandles(symbol: string, tf: Timeframe) {
  return useQuery({
    queryKey: ["candles", symbol, tf],
    queryFn: () => apiFetch<{ candles: Candle[] }>(`/api/market/${symbol}/candles?tf=${tf}`).then((r) => r.candles),
    staleTime: 30_000,
    enabled: !!symbol,
  });
}

export function useWatchlist() {
  return useQuery({
    queryKey: ["watchlist"],
    queryFn: () => apiFetch<CoinTick[]>("/api/watchlist"),
    staleTime: 5_000,
  });
}

export function useToggleWatchlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ symbol, watched }: { symbol: string; watched: boolean }) =>
      watched
        ? apiFetch(`/api/watchlist/${symbol}`, { method: "DELETE" })
        : apiFetch("/api/watchlist", { method: "POST", body: JSON.stringify({ symbol }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["watchlist"] }),
  });
}

export function usePortfolio() {
  return useQuery({
    queryKey: ["portfolio"],
    queryFn: () => apiFetch<PortfolioSummary>("/api/portfolio"),
    staleTime: 4_000,
  });
}

export function useTrades() {
  return useQuery({ queryKey: ["trades"], queryFn: () => apiFetch<Trade[]>("/api/portfolio/trades"), staleTime: 5_000 });
}

export function useTrade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { symbol: string; side: "BUY" | "SELL"; amount: number }) =>
      apiFetch<Trade>("/api/trade", { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["portfolio"] });
      qc.invalidateQueries({ queryKey: ["trades"] });
    },
  });
}

export function useAlerts() {
  return useQuery({ queryKey: ["alerts"], queryFn: () => apiFetch<Alert[]>("/api/alerts"), staleTime: 5_000 });
}

export function useCreateAlert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { symbol: string; direction: "ABOVE" | "BELOW"; targetPrice: number }) =>
      apiFetch<Alert>("/api/alerts", { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alerts"] }),
  });
}

export function useDeleteAlert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiFetch(`/api/alerts/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alerts"] }),
  });
}
