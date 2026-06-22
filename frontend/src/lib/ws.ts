import { useMarket } from "@/store/market";
import type { Alert } from "./types";
import { engine, evaluateAlerts, startEngine } from "./sim/local";

type AlertEvent = Alert & { price: number };

let unsub: (() => void) | null = null;
let alertTimer: ReturnType<typeof setInterval> | null = null;
const alertListeners = new Set<(a: AlertEvent) => void>();

/** Static demo: drive the market store + alert evaluation from the in-browser engine. */
export function startMarketStream(): void {
  if (unsub) return;
  startEngine();
  useMarket.getState().setConnected(true);
  useMarket.getState().applySnapshot(engine.snapshot());
  unsub = engine.onTick((snap) => useMarket.getState().applyTick(snap));
  alertTimer = setInterval(() => {
    for (const a of evaluateAlerts()) {
      const ev = a as unknown as AlertEvent;
      alertListeners.forEach((l) => l(ev));
    }
  }, 2000);
}

export function stopMarketStream(): void {
  unsub?.(); unsub = null;
  if (alertTimer) { clearInterval(alertTimer); alertTimer = null; }
  useMarket.getState().setConnected(false);
}

export function reconnectStream(): void {
  stopMarketStream();
  startMarketStream();
}

export function onAlert(fn: (a: AlertEvent) => void): () => void {
  alertListeners.add(fn);
  return () => alertListeners.delete(fn);
}
