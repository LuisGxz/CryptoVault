import { WS_URL } from "./config";
import { getAccessToken } from "./auth-tokens";
import { useMarket } from "@/store/market";
import type { Alert, WsMessage } from "./types";

type AlertEvent = Alert & { price: number };

let socket: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let manualClose = false;
const alertListeners = new Set<(a: AlertEvent) => void>();

function connect() {
  manualClose = false;
  const token = getAccessToken();
  const url = token ? `${WS_URL}?token=${encodeURIComponent(token)}` : WS_URL;
  socket = new WebSocket(url);

  socket.onopen = () => useMarket.getState().setConnected(true);
  socket.onmessage = (e) => {
    let msg: WsMessage;
    try { msg = JSON.parse(e.data as string); } catch { return; }
    if (msg.type === "snapshot") useMarket.getState().applySnapshot(msg.data);
    else if (msg.type === "tick") useMarket.getState().applyTick(msg.data);
    else if (msg.type === "alert") alertListeners.forEach((l) => l(msg.data));
  };
  socket.onclose = () => {
    useMarket.getState().setConnected(false);
    if (!manualClose) scheduleReconnect();
  };
  socket.onerror = () => socket?.close();
}

function scheduleReconnect() {
  if (reconnectTimer) return;
  reconnectTimer = setTimeout(() => { reconnectTimer = null; connect(); }, 1500);
}

/** Open the market stream (idempotent). Returns a stop function. */
export function startMarketStream(): void {
  if (socket && socket.readyState <= WebSocket.OPEN) return;
  connect();
}

export function stopMarketStream(): void {
  manualClose = true;
  if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
  socket?.close();
  socket = null;
}

/** Reconnect with the current token (e.g. right after login). */
export function reconnectStream(): void {
  stopMarketStream();
  connect();
}

export function onAlert(fn: (a: AlertEvent) => void): () => void {
  alertListeners.add(fn);
  return () => alertListeners.delete(fn);
}
