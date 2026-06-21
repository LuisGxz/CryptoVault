"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useT } from "@/store/i18n";
import { useCreateAlert } from "@/lib/queries";
import { fmtPrice } from "@/lib/format";

export function AlertModal({ symbol, name, price, onClose }: { symbol: string; name: string; price: number; onClose: () => void }) {
  const t = useT();
  const create = useCreateAlert();
  const [direction, setDirection] = useState<"ABOVE" | "BELOW">("ABOVE");
  const [target, setTarget] = useState(String(Math.round(price * 100) / 100));

  const submit = async () => {
    const targetPrice = Number(target);
    if (!(targetPrice > 0) || create.isPending) return;
    await create.mutateAsync({ symbol, direction, targetPrice });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 bg-void-950/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl border border-void-700 bg-void-900 p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white">{t("alerts.add")} · {name}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg grid place-items-center text-void-400 hover:bg-void-800"><X className="w-4 h-4" /></button>
        </div>

        <p className="mono text-xs text-void-300 mb-4">{symbol} · ${fmtPrice(price)}</p>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-void-800 mb-4">
          {(["ABOVE", "BELOW"] as const).map((d) => (
            <button key={d} onClick={() => setDirection(d)}
              className={`rounded-lg py-2 text-sm font-bold transition-colors ${direction === d ? "bg-void-700 text-white" : "text-void-300 hover:text-white"}`}>
              {t(d === "ABOVE" ? "alerts.above" : "alerts.below")}
            </button>
          ))}
        </div>

        <label className="block mb-4">
          <span className="text-xs text-void-300">{t("alerts.target")}</span>
          <input type="number" step="any" min="0" value={target} onChange={(e) => setTarget(e.target.value)}
            className="w-full mt-1.5 rounded-lg border border-void-700 bg-void-800 px-3.5 py-2.5 mono text-white outline-none focus:border-neon-400 transition-colors" />
        </label>

        <button onClick={submit} disabled={create.isPending || !(Number(target) > 0)}
          className="w-full rounded-lg bg-neon-400 text-void-950 font-bold py-2.5 text-sm disabled:opacity-40 hover:opacity-90 transition-opacity">
          {t("alerts.create")}
        </button>
      </div>
    </div>
  );
}
