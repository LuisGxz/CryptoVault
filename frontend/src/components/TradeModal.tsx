"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { useT } from "@/store/i18n";
import { usePortfolio, useTrade } from "@/lib/queries";
import { ApiError } from "@/lib/api";
import { fmtAmount, fmtUsd } from "@/lib/format";

export function TradeModal({ symbol, name, price, initialSide, onClose }: {
  symbol: string; name: string; price: number; initialSide: "BUY" | "SELL"; onClose: () => void;
}) {
  const t = useT();
  const { data: portfolio } = usePortfolio();
  const trade = useTrade();

  const [side, setSide] = useState<"BUY" | "SELL">(initialSide);
  const [amountStr, setAmountStr] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const amount = Number(amountStr) || 0;
  const total = amount * price;
  const cash = portfolio?.cashBalance ?? 0;
  const holdingAmount = useMemo(
    () => portfolio?.holdings.find((h) => h.coinSymbol === symbol)?.amount ?? 0,
    [portfolio, symbol],
  );

  const max = side === "BUY" ? (price > 0 ? cash / price : 0) : holdingAmount;
  const overBuy = side === "BUY" && total > cash;
  const overSell = side === "SELL" && amount > holdingAmount;
  const invalid = amount <= 0 || overBuy || overSell;

  const submit = async () => {
    if (invalid || trade.isPending) return;
    setError(null);
    try {
      await trade.mutateAsync({ symbol, side, amount });
      setDone(true);
      setTimeout(onClose, 1100);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t("error.generic"));
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 bg-void-950/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl border border-void-700 bg-void-900 p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white">{t(side === "BUY" ? "trade.buy" : "trade.sell")} {name}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg grid place-items-center text-void-400 hover:bg-void-800"><X className="w-4 h-4" /></button>
        </div>

        {done ? (
          <div className="py-8 text-center">
            <p className="mono text-up-500 font-bold text-lg">✓ {t("trade.success")}</p>
            <p className="text-xs text-void-300 mt-1">{side} {fmtAmount(amount)} {symbol}</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-void-800 mb-4">
              {(["BUY", "SELL"] as const).map((s) => (
                <button key={s} onClick={() => { setSide(s); setError(null); }}
                  className={`rounded-lg py-2 text-sm font-bold transition-colors ${
                    side === s ? (s === "BUY" ? "bg-up-500 text-void-950" : "bg-down-500 text-white") : "text-void-300 hover:text-white"
                  }`}>
                  {t(s === "BUY" ? "trade.buy" : "trade.sell")}
                </button>
              ))}
            </div>

            <label className="block mb-3">
              <span className="flex items-center justify-between text-xs text-void-300 mb-1.5">
                <span>{t("trade.amount")} ({symbol})</span>
                <button onClick={() => setAmountStr(String(Math.floor(max * 1e6) / 1e6))} className="text-neon-400 font-semibold hover:underline">{t("trade.max")}</button>
              </span>
              <input type="number" step="any" min="0" value={amountStr} onChange={(e) => setAmountStr(e.target.value)} placeholder="0.00"
                className="w-full rounded-lg border border-void-700 bg-void-800 px-3.5 py-2.5 mono text-white outline-none focus:border-neon-400 transition-colors" />
            </label>

            <dl className="space-y-1.5 mono text-xs text-void-300 mb-4">
              <div className="flex justify-between"><dt>{t("trade.total")}</dt><dd className="text-void-100">{fmtUsd(total)}</dd></div>
              <div className="flex justify-between"><dt>{t("trade.available")}</dt>
                <dd className="text-void-100">{side === "BUY" ? `${fmtUsd(cash)} ${t("trade.cash")}` : `${fmtAmount(holdingAmount)} ${symbol}`}</dd></div>
            </dl>

            {(error || overBuy || overSell) && (
              <p className="text-xs text-down-500 bg-down-900 rounded-lg px-3 py-2 mb-3">
                {error ?? (overBuy ? "Insufficient cash." : "Insufficient holdings.")}
              </p>
            )}

            <button onClick={submit} disabled={invalid || trade.isPending}
              className={`w-full rounded-lg font-bold py-2.5 text-sm transition-opacity disabled:opacity-40 ${side === "BUY" ? "bg-up-500 text-void-950" : "bg-down-500 text-white"}`}>
              {trade.isPending ? t("trade.placing") : `${t(side === "BUY" ? "trade.buy" : "trade.sell")} ${symbol}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
