"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMarket } from "@/store/market";
import { useAuth } from "@/store/auth";
import { useT } from "@/store/i18n";
import { usePortfolio } from "@/lib/queries";
import { Donut } from "@/components/Donut";
import { TradeModal } from "@/components/TradeModal";
import { fmtUsd, fmtPct, fmtAmount, upDown } from "@/lib/format";

export default function PortfolioPage() {
  const t = useT();
  const { data: pf, isLoading } = usePortfolio();
  const coinsMap = useMarket((s) => s.coins);
  const userName = useAuth((s) => s.user?.name ?? "");
  const [tradeSymbol, setTradeSymbol] = useState<string | null>(null);

  const live = useMemo(() => {
    if (!pf) return null;
    const holdings = pf.holdings.map((h) => {
      const price = coinsMap[h.coinSymbol]?.price ?? h.price;
      const value = h.amount * price;
      const pnl = value - h.costBasis;
      const chg = coinsMap[h.coinSymbol]?.change24h ?? 0;
      return { ...h, price, value, pnl, pnlPct: h.costBasis > 0 ? (pnl / h.costBasis) * 100 : 0, chg, allocation: 0 };
    });
    const holdingsValue = holdings.reduce((s, h) => s + h.value, 0);
    const totalValue = holdingsValue + pf.cashBalance;
    holdings.forEach((h) => (h.allocation = totalValue > 0 ? (h.value / totalValue) * 100 : 0));
    holdings.sort((a, b) => b.value - a.value);
    const costBasis = holdings.reduce((s, h) => s + h.costBasis, 0);
    const pnl = holdingsValue - costBasis;
    const todayChange = holdings.reduce((s, h) => s + (h.value - h.value / (1 + h.chg / 100)), 0);
    const best = holdings.length ? holdings.reduce((b, h) => (h.chg > b.chg ? h : b), holdings[0]) : null;
    return { holdings, totalValue, costBasis, pnl, pnlPct: costBasis > 0 ? (pnl / costBasis) * 100 : 0, todayChange, cash: pf.cashBalance, best };
  }, [pf, coinsMap]);

  if (isLoading || !live) return <p className="text-sm text-void-400 mono">{t("common.loading")}</p>;

  const [whole, dec] = fmtUsd(live.totalValue).split(".");
  const slices = [
    ...live.holdings.filter((h) => h.allocation >= 0.5).map((h) => ({ label: h.coinSymbol, pct: h.allocation, color: h.color })),
    ...(live.cash > 0 ? [{ label: t("portfolio.cash"), pct: (live.cash / live.totalValue) * 100, color: "#4A5266" }] : []),
  ];
  const todayPct = live.totalValue - live.todayChange > 0 ? (live.todayChange / (live.totalValue - live.todayChange)) * 100 : 0;

  return (
    <div>
      <h1 className="text-xl font-semibold text-white mb-5">{t("nav.portfolio")}</h1>
      {live.holdings.length === 0 ? (
        <div className="rounded-xl border border-void-700 bg-void-900 p-12 text-center">
          <p className="text-white font-semibold">{t("portfolio.empty")}</p>
          <p className="text-sm text-void-400 mt-1">{t("portfolio.emptyHint")}</p>
          <Link prefetch={false} href="/" className="inline-block mt-4 rounded-lg bg-neon-400 text-void-950 text-sm font-bold px-5 py-2.5">{t("nav.markets")}</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-5">
          {/* total value */}
          <div className="rounded-xl border border-void-700 bg-void-900 p-6">
            <p className="text-xs text-void-300 mb-1">{t("portfolio.totalValue")} · {userName}</p>
            <p className="mono text-4xl font-bold text-white">{whole}<span className="text-void-300 text-2xl">.{dec}</span></p>
            <p className="mono text-sm mt-2"><span className={upDown(live.todayChange)}>{live.todayChange >= 0 ? "+" : ""}{fmtUsd(live.todayChange)} ({fmtPct(todayPct)})</span> <span className="text-void-300">{t("portfolio.today")}</span></p>
            <div className="grid grid-cols-2 gap-2 mt-6">
              <button onClick={() => setTradeSymbol(live.best?.coinSymbol ?? "BTC")} className="rounded-lg bg-neon-400 text-void-950 font-bold text-sm py-3 hover:opacity-90 transition-opacity">{t("trade.buy")}</button>
              <Link prefetch={false} href="/" className="rounded-lg border border-void-600 font-bold text-sm py-3 text-center hover:border-void-400 transition-colors">{t("nav.markets")}</Link>
            </div>
            <dl className="mt-6 space-y-2 text-xs mono text-void-300 border-t border-void-700 pt-4">
              <div className="flex justify-between"><dt>{t("portfolio.costBasis")}</dt><dd className="text-void-100">{fmtUsd(live.costBasis)}</dd></div>
              <div className="flex justify-between"><dt>{t("portfolio.allTimePnl")}</dt><dd className={upDown(live.pnl)}>{live.pnl >= 0 ? "+" : ""}{fmtUsd(live.pnl)} ({fmtPct(live.pnlPct)})</dd></div>
              {live.best && <div className="flex justify-between"><dt>{t("portfolio.best")}</dt><dd className="text-void-100">{live.best.coinSymbol} <span className={upDown(live.best.chg)}>{fmtPct(live.best.chg)}</span></dd></div>}
            </dl>
          </div>

          {/* allocation donut */}
          <div className="rounded-xl border border-void-700 bg-void-900 p-6">
            <p className="text-sm font-semibold text-white mb-5">{t("portfolio.allocation")}</p>
            <div className="flex items-center gap-6">
              <div className="relative">
                <Donut slices={slices} />
                <span className="absolute inset-0 grid place-items-center mono text-xs text-void-200">{live.holdings.length}</span>
              </div>
              <ul className="text-xs space-y-2.5 flex-1 mono">
                {slices.map((s) => (
                  <li key={s.label} className="flex justify-between">
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: s.color }} />{s.label}</span>
                    <span>{s.pct.toFixed(0)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* holdings */}
          <div className="rounded-xl border border-void-700 bg-void-900 overflow-hidden">
            <p className="text-sm font-semibold text-white px-5 pt-5 pb-3">{t("portfolio.holdings")}</p>
            <div>
              {live.holdings.map((h) => (
                <button key={h.coinSymbol} onClick={() => setTradeSymbol(h.coinSymbol)}
                  className="w-full flex items-center gap-3 px-5 py-3 border-t border-void-700 hover:bg-void-800/60 transition-colors text-left">
                  <span className="w-8 h-8 rounded-full grid place-items-center text-xs font-bold text-void-950 shrink-0" style={{ background: h.color }}>{h.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white text-sm">{h.coinSymbol}</p>
                    <p className="mono text-[11px] text-void-300">{fmtAmount(h.amount)} {h.coinSymbol}</p>
                  </div>
                  <div className="text-right">
                    <p className="mono text-sm text-white">{fmtUsd(h.value)}</p>
                    <p className={`mono text-[11px] ${h.pnl === 0 ? "text-void-300" : upDown(h.pnl)}`}>{h.pnl >= 0 ? "+" : ""}{fmtUsd(h.pnl)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tradeSymbol && coinsMap[tradeSymbol] && (
        <TradeModal symbol={tradeSymbol} name={coinsMap[tradeSymbol].name} price={coinsMap[tradeSymbol].price} initialSide="BUY" onClose={() => setTradeSymbol(null)} />
      )}
    </div>
  );
}
