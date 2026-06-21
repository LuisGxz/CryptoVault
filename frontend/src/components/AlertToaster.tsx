"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { onAlert } from "@/lib/ws";
import { useT } from "@/store/i18n";
import { fmtPrice } from "@/lib/format";

interface Toast { id: number; symbol: string; direction: "ABOVE" | "BELOW"; price: number; }

/** Listens for WS `alert` events and shows transient toasts. */
export function AlertToaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);
  const seen = useRef<Set<string>>(new Set());
  const qc = useQueryClient();
  const t = useT();

  useEffect(
    () =>
      onAlert((a) => {
        if (seen.current.has(a.id)) return; // collapse a double-fire of the same alert
        seen.current.add(a.id);
        const id = ++counter.current;
        setToasts((ts) => [...ts, { id, symbol: a.coinSymbol, direction: a.direction, price: a.price }]);
        qc.invalidateQueries({ queryKey: ["alerts"] });
        setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 6000);
      }),
    [qc],
  );

  return (
    <div className="fixed bottom-4 right-4 z-[60] space-y-2">
      {toasts.map((toast) => (
        <div key={toast.id} className="flex items-center gap-3 rounded-xl border border-up-500/40 bg-void-900 px-4 py-3 shadow-2xl w-72 animate-[flash-up_0.8s_ease-out]">
          <span className="w-8 h-8 rounded-full bg-up-900 grid place-items-center shrink-0"><Bell className="w-4 h-4 text-up-500" /></span>
          <div>
            <p className="text-sm font-semibold text-white">{t("alerts.fired")}</p>
            <p className="mono text-xs text-void-300">{toast.symbol} {toast.direction === "ABOVE" ? "≥" : "≤"} ${fmtPrice(toast.price)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
