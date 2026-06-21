"use client";

import { useEffect, useRef } from "react";
import {
  CandlestickSeries, ColorType, HistogramSeries, createChart,
  type IChartApi, type ISeriesApi, type UTCTimestamp,
} from "lightweight-charts";
import type { Candle } from "@/lib/types";

/** Lightweight-Charts v5 candlestick + volume, with a live-updating last bar. */
export function CandleChart({ candles, livePrice }: { candles: Candle[] | undefined; livePrice: number | null }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const lastRef = useRef<Candle | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = createChart(containerRef.current, {
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: "#697288", fontFamily: "IBM Plex Mono, monospace", fontSize: 11 },
      grid: { vertLines: { color: "#1B1F29" }, horzLines: { color: "#1B1F29" } },
      rightPriceScale: { borderColor: "#1B1F29" },
      timeScale: { borderColor: "#1B1F29", timeVisible: true, secondsVisible: false },
      crosshair: { mode: 1, vertLine: { color: "#4A5266", labelBackgroundColor: "#272C3A" }, horzLine: { color: "#4A5266", labelBackgroundColor: "#272C3A" } },
      autoSize: true,
    });
    const candle = chart.addSeries(CandlestickSeries, {
      upColor: "#16C784", downColor: "#EA3943", borderUpColor: "#16C784", borderDownColor: "#EA3943",
      wickUpColor: "#16C784", wickDownColor: "#EA3943",
    });
    const vol = chart.addSeries(HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" } });
    vol.priceScale().applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });

    chartRef.current = chart;
    candleRef.current = candle;
    volRef.current = vol;
    return () => { chart.remove(); chartRef.current = null; candleRef.current = null; volRef.current = null; };
  }, []);

  useEffect(() => {
    if (!candleRef.current || !volRef.current || !candles?.length) return;
    candleRef.current.setData(candles.map((c) => ({ time: c.time as UTCTimestamp, open: c.open, high: c.high, low: c.low, close: c.close })));
    volRef.current.setData(candles.map((c) => ({
      time: c.time as UTCTimestamp,
      value: c.volume,
      color: c.close >= c.open ? "rgba(22,199,132,.35)" : "rgba(234,57,67,.35)",
    })));
    lastRef.current = candles[candles.length - 1];
    chartRef.current?.timeScale().fitContent();
  }, [candles]);

  useEffect(() => {
    if (!candleRef.current || !lastRef.current || livePrice == null) return;
    const last = lastRef.current;
    const updated: Candle = { ...last, close: livePrice, high: Math.max(last.high, livePrice), low: Math.min(last.low, livePrice) };
    lastRef.current = updated;
    candleRef.current.update({ time: updated.time as UTCTimestamp, open: updated.open, high: updated.high, low: updated.low, close: updated.close });
  }, [livePrice]);

  return <div ref={containerRef} className="w-full h-[340px]" />;
}
