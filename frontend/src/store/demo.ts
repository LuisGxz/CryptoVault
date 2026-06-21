import { create } from "zustand";

export interface TourStep {
  target: string | null;
  title: { en: string; es: string };
  body: { en: string; es: string };
}

const SEEN_KEY = "cv-tour-seen";

export const TOUR_STEPS: TourStep[] = [
  {
    target: null,
    title: { en: "Welcome to CryptoVault", es: "Bienvenido a CryptoVault" },
    body: {
      en: "Live crypto markets, candlestick charts and a paper-trading desk — the market is simulated so it's always live. Take the 30-second tour.",
      es: "Mercados cripto en vivo, gráficos de velas y mesa de paper trading — el mercado es simulado para estar siempre vivo. Haz el tour de 30 segundos.",
    },
  },
  {
    target: '[data-tour="market"]',
    title: { en: "The market, live", es: "El mercado, en vivo" },
    body: {
      en: "Prices stream over WebSocket and flash green/red on every tick. Sort the columns, filter by category, and ★ a coin to watch it.",
      es: "Los precios llegan por WebSocket y parpadean verde/rojo en cada tick. Ordena columnas, filtra por categoría y marca ★ para seguir una moneda.",
    },
  },
  {
    target: '[data-tour="nav-portfolio"]',
    title: { en: "Your portfolio", es: "Tu portafolio" },
    body: {
      en: "Buy and sell with paper money. Track your allocation donut and live P&L as prices move.",
      es: "Compra y vende con dinero de práctica. Sigue tu dona de distribución y el P&L en vivo mientras se mueven los precios.",
    },
  },
  {
    target: '[data-tour="nav-watchlist"]',
    title: { en: "Watchlist & alerts", es: "Favoritas y alertas" },
    body: {
      en: "Keep an eye on favorites and set price alerts that fire in real time when a coin crosses your target.",
      es: "Vigila tus favoritas y crea alertas de precio que se disparan en tiempo real al cruzar tu objetivo.",
    },
  },
  {
    target: '[data-tour="help"]',
    title: { en: "Explore freely", es: "Explora libremente" },
    body: {
      en: "Reopen this guide here anytime. Tip: open any asset for its full candlestick chart and trade from there.",
      es: "Reabre esta guía aquí cuando quieras. Tip: abre cualquier activo para ver su gráfico de velas y operar desde ahí.",
    },
  },
];

interface DemoState {
  helpOpen: boolean;
  tourActive: boolean;
  stepIndex: number;
  openHelp: () => void;
  closeHelp: () => void;
  startTour: () => void;
  next: () => void;
  prev: () => void;
  endTour: () => void;
  maybeAutoStart: () => void;
}

function hasSeen(): boolean {
  try { return localStorage.getItem(SEEN_KEY) === "1"; } catch { return false; }
}
function markSeen() {
  try { localStorage.setItem(SEEN_KEY, "1"); } catch { /* ignore */ }
}

export const useDemo = create<DemoState>((set, get) => ({
  helpOpen: false,
  tourActive: false,
  stepIndex: 0,
  openHelp: () => set({ helpOpen: true }),
  closeHelp: () => set({ helpOpen: false }),
  startTour: () => set({ helpOpen: false, stepIndex: 0, tourActive: true }),
  next: () => {
    if (get().stepIndex >= TOUR_STEPS.length - 1) get().endTour();
    else set((s) => ({ stepIndex: s.stepIndex + 1 }));
  },
  prev: () => set((s) => ({ stepIndex: Math.max(0, s.stepIndex - 1) })),
  endTour: () => { markSeen(); set({ tourActive: false }); },
  maybeAutoStart: () => { if (!hasSeen()) setTimeout(() => set({ tourActive: true, stepIndex: 0 }), 1000); },
}));
