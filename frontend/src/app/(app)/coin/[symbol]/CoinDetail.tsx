"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Bell, ChevronLeft } from "lucide-react";
import { useMarket } from "@/store/market";
import { useT } from "@/store/i18n";
import { useCandles } from "@/lib/queries";
import { CandleChart } from "@/components/CandleChart";
import { TradeModal } from "@/components/TradeModal";
import { AlertModal } from "@/components/AlertModal";
import { fmtPrice, fmtPct, fmtCompact, upDown } from "@/lib/format";
import type { Timeframe } from "@/lib/types";

const TIMEFRAMES: Timeframe[] = ["15m", "1h", "4h", "1d", "1w"];

export default function CoinDetail() {
  const params = useParams<{ symbol: string }>();
  const symbol = String(params.symbol ?? "").toUpperCase();
  const t = useT();

  const coin = useMarket((s) => s.coins[symbol]);
  const [tf, setTf] = useState<Timeframe>("4h");
  const { data: candles, isLoading } = useCandles(symbol, tf);
  const [trade, setTrade] = useState<"BUY" | "SELL" | null>(null);
  const [alertOpen, setAlertOpen] = useState(false);

  return (
    <div>
      <Link prefetch={false} href="/" className="inline-flex items-center gap-1.5 text-sm text-void-300 hover:text-white transition-colors mb-4">
        <ChevronLeft className="w-4 h-4" />{t("nav.markets")}
      </Link>

      {!coin ? (
        <p className="text-sm text-void-400 mono">{t("common.loading")}</p>
      ) : (
        <div className="rounded-xl border border-void-700 bg-void-900 overflow-hidden">
          {/* header */}
          <div className="flex flex-wrap items-center gap-4 px-5 py-4 border-b border-void-700">
            <span className="w-10 h-10 rounded-full grid place-items-center font-bold text-void-950" style={{ background: coin.color }}>{coin.icon}</span>
            <div>
              <p className="font-semibold text-white">{coin.name} <span className="text-void-300 text-xs mono ml-1">{coin.symbol}/USD</span></p>
              <p className="mono text-2xl font-bold text-white">${fmtPrice(coin.price)} <span className={`text-sm ${upDown(coin.change24h)}`}>{fmtPct(coin.change24h)}</span></p>
            </div>
            <div className="ml-auto flex flex-wrap gap-5 mono text-xs text-void-300">
              <span><span className="block text-void-400">{t("detail.high24h")}</span><span className="text-void-100">${fmtPrice(coin.high24h)}</span></span>
              <span><span className="block text-void-400">{t("detail.low24h")}</span><span className="text-void-100">${fmtPrice(coin.low24h)}</span></span>
              <span><span className="block text-void-400">{t("detail.vol24h")}</span><span className="text-void-100">{fmtCompact(coin.volume24h)}</span></span>
              <span><span className="block text-void-400">{t("detail.mcap")}</span><span className="text-void-100">{fmtCompact(coin.marketCap)}</span></span>
            </div>
          </div>

          {/* chart */}
          <div className="p-5">
            <div className="flex items-center gap-1 mb-4 mono text-xs">
              {TIMEFRAMES.map((f) => (
                <button key={f} onClick={() => setTf(f)}
                  className={`rounded-md px-3 py-1.5 transition-colors ${tf === f ? "bg-void-700 text-white" : "text-void-300 hover:text-white"}`}>
                  {f.toUpperCase()}
                </button>
              ))}
              <div className="ml-auto flex gap-2">
                <button onClick={() => setAlertOpen(true)} className="rounded-lg border border-void-600 text-void-300 px-2.5 py-1.5 hover:text-neon-400 hover:border-neon-400 transition-colors" aria-label={t("alerts.add")}><Bell className="w-3.5 h-3.5" /></button>
                <button onClick={() => setTrade("BUY")} className="rounded-lg bg-up-500 text-void-950 text-xs font-bold px-4 py-1.5 hover:opacity-90 transition-opacity">{t("detail.buy")}</button>
                <button onClick={() => setTrade("SELL")} className="rounded-lg border border-void-600 text-void-100 text-xs font-bold px-4 py-1.5 hover:border-down-500 hover:text-down-500 transition-colors">{t("detail.sell")}</button>
              </div>
            </div>

            {isLoading && !candles ? (
              <div className="h-[340px] grid place-items-center text-void-400 mono text-sm">{t("common.loading")}</div>
            ) : (
              <CandleChart candles={candles} livePrice={coin.price} />
            )}
          </div>
        </div>
      )}

      {trade && coin && (
        <TradeModal symbol={coin.symbol} name={coin.name} price={coin.price} initialSide={trade} onClose={() => setTrade(null)} />
      )}
      {alertOpen && coin && (
        <AlertModal symbol={coin.symbol} name={coin.name} price={coin.price} onClose={() => setAlertOpen(false)} />
      )}
    </div>
  );
}
