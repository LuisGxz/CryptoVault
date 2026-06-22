"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bell, Plus, Star, Trash2 } from "lucide-react";
import { useMarket } from "@/store/market";
import { useT } from "@/store/i18n";
import { useAlerts, useDeleteAlert, useToggleWatchlist, useWatchlist } from "@/lib/queries";
import { Sparkline } from "@/components/Sparkline";
import { AlertModal } from "@/components/AlertModal";
import { fmtPrice, fmtPct, upDown } from "@/lib/format";

export default function WatchlistPage() {
  const t = useT();
  const { data: watchlist } = useWatchlist();
  const coinsMap = useMarket((s) => s.coins);
  const toggle = useToggleWatchlist();
  const { data: alerts } = useAlerts();
  const delAlert = useDeleteAlert();
  const [alertSymbol, setAlertSymbol] = useState<string | null>(null);

  const coins = useMemo(
    () => (watchlist ?? []).map((w) => coinsMap[w.symbol]).filter(Boolean),
    [watchlist, coinsMap],
  );

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-5">
      <div>
        <h1 className="text-xl font-semibold text-white mb-5">{t("nav.watchlist")}</h1>
        {coins.length === 0 ? (
          <div className="rounded-xl border border-void-700 bg-void-900 p-12 text-center">
            <Star className="w-8 h-8 mx-auto text-void-500" />
            <p className="text-white font-semibold mt-3">{t("watchlist.empty")}</p>
            <p className="text-sm text-void-400 mt-1">{t("watchlist.emptyHint")}</p>
            <Link prefetch={false} href="/" className="inline-block mt-4 rounded-lg bg-neon-400 text-void-950 text-sm font-bold px-5 py-2.5">{t("nav.markets")}</Link>
          </div>
        ) : (
          <div className="rounded-xl border border-void-700 divide-y divide-void-700">
            {coins.map((c) => (
              <div key={c.symbol} className="flex items-center gap-3 px-4 py-3.5 hover:bg-void-800/60 transition-colors">
                <Link prefetch={false} href={`/coin/${c.symbol}`} className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="w-8 h-8 rounded-full grid place-items-center text-xs font-bold text-void-950 shrink-0" style={{ background: c.color }}>{c.icon}</span>
                  <div className="min-w-0">
                    <p className="font-semibold text-white text-sm">{c.name}</p>
                    <p className="mono text-[11px] text-void-300">{c.symbol}</p>
                  </div>
                </Link>
                <Sparkline values={c.spark} color={c.change24h >= 0 ? "#16C784" : "#EA3943"} width={80} height={28} />
                <div className="text-right w-24">
                  <p className="mono text-sm text-white">${fmtPrice(c.price)}</p>
                  <p className={`mono text-[11px] ${upDown(c.change24h)}`}>{fmtPct(c.change24h)}</p>
                </div>
                <button onClick={() => setAlertSymbol(c.symbol)} className="p-1.5 rounded-md text-void-400 hover:text-neon-400 hover:bg-void-700 transition-colors" aria-label="set alert"><Bell className="w-4 h-4" /></button>
                <button onClick={() => toggle.mutate({ symbol: c.symbol, watched: true })} className="p-1.5 rounded-md hover:bg-void-700 transition-colors" aria-label="remove"><Star className="w-4 h-4 fill-neon-400 text-neon-400" /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* alerts panel */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2"><Bell className="w-4 h-4 text-void-300" />{t("alerts.title")}</h2>
          <button onClick={() => setAlertSymbol(coins[0]?.symbol ?? "BTC")} className="flex items-center gap-1 text-xs font-semibold text-neon-400 hover:underline"><Plus className="w-3.5 h-3.5" />{t("alerts.add")}</button>
        </div>
        <div className="rounded-xl border border-void-700 bg-void-900 divide-y divide-void-700">
          {(alerts ?? []).length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-void-400">{t("alerts.empty")}</p>
          ) : (
            (alerts ?? []).map((a) => (
              <div key={a.id} className="flex items-center gap-3 px-4 py-3">
                <span className={`w-8 h-8 rounded-full grid place-items-center shrink-0 ${a.active ? "bg-void-800" : "bg-up-900"}`}>
                  <Bell className={`w-4 h-4 ${a.active ? "text-void-300" : "text-up-500"}`} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white">{a.coinSymbol} <span className="mono text-xs text-void-300">{a.direction === "ABOVE" ? "≥" : "≤"} ${fmtPrice(a.targetPrice)}</span></p>
                  <p className="text-[11px] text-void-400">{a.active ? (a.direction === "ABOVE" ? t("alerts.above") : t("alerts.below")) : t("alerts.triggered")}</p>
                </div>
                <button onClick={() => delAlert.mutate(a.id)} className="p-1.5 rounded-md text-void-400 hover:text-down-500 hover:bg-void-700 transition-colors" aria-label="delete"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))
          )}
        </div>
      </div>

      {alertSymbol && coinsMap[alertSymbol] && (
        <AlertModal symbol={alertSymbol} name={coinsMap[alertSymbol].name} price={coinsMap[alertSymbol].price} onClose={() => setAlertSymbol(null)} />
      )}
    </div>
  );
}
