import { create } from "zustand";

export type Lang = "en" | "es";

export const TRANSLATIONS: Record<string, { en: string; es: string }> = {
  "common.email": { en: "Email", es: "Correo" },
  "common.password": { en: "Password", es: "Contraseña" },
  "common.retry": { en: "Retry", es: "Reintentar" },
  "common.cancel": { en: "Cancel", es: "Cancelar" },
  "common.loading": { en: "Loading…", es: "Cargando…" },

  "auth.signIn": { en: "Sign in", es: "Iniciar sesión" },
  "auth.signOut": { en: "Sign out", es: "Cerrar sesión" },
  "auth.welcome": { en: "Trade the market", es: "Opera el mercado" },
  "auth.subtitle": { en: "Live prices, charts and a paper-trading desk.", es: "Precios en vivo, gráficos y mesa de paper trading." },
  "auth.signingIn": { en: "Signing in…", es: "Entrando…" },
  "auth.demo": { en: "Demo account", es: "Cuenta demo" },
  "auth.demoHint": { en: "Live · simulated market", es: "En vivo · mercado simulado" },

  "demo.explore": { en: "How to explore", es: "Cómo explorar" },
  "demo.intro": { en: "This is a live demo of a crypto trading desk. The market is simulated — prices, charts and alerts all move in real time so it's lively even solo.", es: "Esta es una demo en vivo de una mesa de trading cripto. El mercado es simulado — precios, gráficos y alertas se mueven en tiempo real, vivo aunque entres solo." },
  "demo.startTour": { en: "Take the 30-second tour", es: "Haz el tour de 30 segundos" },
  "demo.whatsReal": { en: "What's real here", es: "Qué es real aquí" },
  "demo.real1": { en: "Node + Express API with JWT auth and a WebSocket price feed", es: "API Node + Express con auth JWT y feed de precios por WebSocket" },
  "demo.real2": { en: "A market engine (random-walk prices, OHLC candles) cached in Redis", es: "Un motor de mercado (precios random-walk, velas OHLC) cacheado en Redis" },
  "demo.real3": { en: "Real paper-trading: buy/sell persist to PostgreSQL with live P&L", es: "Paper trading real: compras/ventas en PostgreSQL con P&L en vivo" },
  "demo.real4": { en: "Price alerts evaluated server-side and pushed over WebSocket", es: "Alertas de precio evaluadas en el servidor y enviadas por WebSocket" },
  "demo.tryThis": { en: "Try this", es: "Prueba esto" },
  "demo.try1": { en: "Open an asset to see its candlestick chart and switch timeframes", es: "Abre un activo para ver sus velas y cambiar de timeframe" },
  "demo.try2": { en: "Buy a coin, then watch your portfolio P&L move", es: "Compra una moneda y mira moverse el P&L de tu portafolio" },
  "demo.try3": { en: "Set a price alert and watch it fire in real time", es: "Crea una alerta de precio y mírala dispararse en tiempo real" },
  "demo.account": { en: "Sign in with the demo account:", es: "Entra con la cuenta demo:" },
  "demo.skip": { en: "Skip", es: "Saltar" },
  "demo.back": { en: "Back", es: "Atrás" },
  "demo.next": { en: "Next", es: "Siguiente" },
  "demo.finish": { en: "Got it", es: "Entendido" },
  "demo.about": { en: "About this project", es: "Sobre este proyecto" },

  "nav.markets": { en: "Markets", es: "Mercado" },
  "nav.portfolio": { en: "Portfolio", es: "Portafolio" },
  "nav.watchlist": { en: "Watchlist", es: "Favoritas" },

  "markets.title": { en: "Markets", es: "Mercado" },
  "markets.totalMcap": { en: "Total mcap", es: "Cap. total" },
  "markets.all": { en: "All", es: "Todas" },
  "markets.asset": { en: "Asset", es: "Activo" },
  "markets.price": { en: "Price", es: "Precio" },
  "markets.mcap": { en: "Mcap", es: "Cap." },
  "markets.trade": { en: "Trade", es: "Operar" },
  "markets.empty": { en: "No assets in this view", es: "Sin activos en esta vista" },

  "detail.high24h": { en: "24h High", es: "Máx 24h" },
  "detail.low24h": { en: "24h Low", es: "Mín 24h" },
  "detail.vol24h": { en: "24h Vol", es: "Volumen 24h" },
  "detail.mcap": { en: "Mkt Cap", es: "Cap. mercado" },
  "detail.buy": { en: "Buy", es: "Comprar" },
  "detail.sell": { en: "Sell", es: "Vender" },

  "trade.buy": { en: "Buy", es: "Comprar" },
  "trade.sell": { en: "Sell", es: "Vender" },
  "trade.amount": { en: "Amount", es: "Cantidad" },
  "trade.total": { en: "Total", es: "Total" },
  "trade.available": { en: "Available", es: "Disponible" },
  "trade.cash": { en: "Cash", es: "Efectivo" },
  "trade.confirm": { en: "Confirm", es: "Confirmar" },
  "trade.placing": { en: "Placing…", es: "Enviando…" },
  "trade.success": { en: "Order filled", es: "Orden ejecutada" },
  "trade.max": { en: "Max", es: "Máx" },

  "portfolio.totalValue": { en: "Total value", es: "Valor total" },
  "portfolio.today": { en: "today", es: "hoy" },
  "portfolio.costBasis": { en: "Cost basis", es: "Coste base" },
  "portfolio.allTimePnl": { en: "All-time P&L", es: "P&L total" },
  "portfolio.best": { en: "Best performer", es: "Mejor activo" },
  "portfolio.allocation": { en: "Allocation", es: "Distribución" },
  "portfolio.holdings": { en: "Holdings", es: "Activos" },
  "portfolio.cash": { en: "Cash", es: "Efectivo" },
  "portfolio.empty": { en: "No holdings yet", es: "Aún no tienes activos" },
  "portfolio.emptyHint": { en: "Buy an asset from the markets to start your portfolio.", es: "Compra un activo del mercado para empezar tu portafolio." },
  "portfolio.assets": { en: "assets", es: "activos" },

  "watchlist.empty": { en: "Your watchlist is empty", es: "Tu lista de favoritas está vacía" },
  "watchlist.emptyHint": { en: "Tap the star on any market to track it here.", es: "Toca la estrella en el mercado para seguirla aquí." },

  "alerts.title": { en: "Price alerts", es: "Alertas de precio" },
  "alerts.add": { en: "New alert", es: "Nueva alerta" },
  "alerts.above": { en: "Above", es: "Por encima" },
  "alerts.below": { en: "Below", es: "Por debajo" },
  "alerts.target": { en: "Target price", es: "Precio objetivo" },
  "alerts.create": { en: "Create alert", es: "Crear alerta" },
  "alerts.triggered": { en: "Triggered", es: "Disparada" },
  "alerts.empty": { en: "No alerts set", es: "Sin alertas" },
  "alerts.fired": { en: "Alert triggered", es: "Alerta disparada" },
  "alerts.asset": { en: "Asset", es: "Activo" },

  "error.network": { en: "Cannot reach the server.", es: "No se puede conectar con el servidor." },
  "error.credentials": { en: "Invalid email or password.", es: "Correo o contraseña inválidos." },
  "error.generic": { en: "Something went wrong.", es: "Algo salió mal." },
};

interface I18nState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggle: () => void;
}

function initialLang(): Lang {
  try {
    const saved = (localStorage.getItem("cv-lang") ?? localStorage.getItem("portfolio-lang")) as Lang | null;
    return saved === "es" ? "es" : "en";
  } catch { return "en"; }
}

export const useI18n = create<I18nState>((set, get) => ({
  lang: "en",
  setLang: (lang) => { try { localStorage.setItem("cv-lang", lang); } catch { /* ignore */ } set({ lang }); },
  toggle: () => get().setLang(get().lang === "en" ? "es" : "en"),
}));

/** Reactive translator hook — re-renders when the language changes. */
export function useT(): (key: string) => string {
  const lang = useI18n((s) => s.lang);
  return (key: string) => TRANSLATIONS[key]?.[lang] ?? key;
}

export function hydrateLang() {
  useI18n.getState().setLang(initialLang());
}
