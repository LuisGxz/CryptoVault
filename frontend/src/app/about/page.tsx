"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Vault, Activity, CandlestickChart, Wallet, Bell, Sparkles, ChevronLeft } from "lucide-react";
import { hydrateLang, useI18n, useT } from "@/store/i18n";

interface Feature { icon: typeof Vault; en: [string, string]; es: [string, string]; }
interface Tier { layer: string; tech: string; }

export default function AboutPage() {
  const i18n = useI18n();
  const t = useT();
  const es = i18n.lang === "es";
  useEffect(() => hydrateLang(), []);

  const features: Feature[] = [
    { icon: Activity, en: ["Live market feed", "Prices stream over a WebSocket and flash green/red on every tick."], es: ["Mercado en vivo", "Los precios llegan por WebSocket y parpadean verde/rojo en cada tick."] },
    { icon: CandlestickChart, en: ["Candlestick charts", "TradingView Lightweight Charts with timeframes and a live last bar."], es: ["Gráficos de velas", "TradingView Lightweight Charts con timeframes y última vela en vivo."] },
    { icon: Wallet, en: ["Paper trading", "Buy/sell with paper money; allocation donut and live P&L, persisted to Postgres."], es: ["Paper trading", "Compra/vende con dinero de práctica; dona de distribución y P&L en vivo en Postgres."] },
    { icon: Bell, en: ["Price alerts", "Server-side alerts that fire in real time and push over WebSocket."], es: ["Alertas de precio", "Alertas evaluadas en el servidor que se disparan en tiempo real por WebSocket."] },
    { icon: Sparkles, en: ["Market simulator", "A random-walk engine keeps the whole market alive — no external API."], es: ["Simulador de mercado", "Un motor random-walk mantiene vivo el mercado — sin API externa."] },
    { icon: Vault, en: ["Dark terminal UX", "Pro-trader dark theme, IBM Plex Mono prices, EN/ES, responsive."], es: ["UX terminal oscuro", "Tema oscuro pro-trader, precios en IBM Plex Mono, EN/ES, responsive."] },
  ];

  const stack: Tier[] = [
    { layer: "Frontend", tech: "Next.js 16 + React 19, Zustand, TanStack Query, Lightweight Charts, Tailwind v4" },
    { layer: "Backend", tech: "Node + Express (TypeScript), WebSocket price feed, market engine" },
    { layer: "Database", tech: "PostgreSQL (Prisma) for the portfolio + Redis price cache" },
    { layer: "Auth", tech: "JWT access + rotating refresh tokens" },
    { layer: "Testing", tech: "22 backend unit tests (Vitest) + Playwright E2E" },
  ];

  return (
    <div className="min-h-screen bg-void-950 text-void-100">
      <header className="flex items-center justify-between px-6 h-14 border-b border-void-700 bg-void-950/90 backdrop-blur sticky top-0 z-10">
        <Link prefetch={false} href="/" className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-neon-400 grid place-items-center"><Vault className="w-4 h-4 text-void-950" /></span>
          <span className="font-semibold text-white">CryptoVault</span>
        </Link>
        <button onClick={() => i18n.toggle()} className="h-9 px-2.5 rounded-lg text-xs font-semibold text-void-200 hover:bg-void-800 transition-colors">{es ? "ES" : "EN"}</button>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <Link prefetch={false} href="/" className="inline-flex items-center gap-1.5 text-sm text-void-300 hover:text-white transition-colors mb-6"><ChevronLeft className="w-4 h-4" />{t("nav.markets")}</Link>

        <div className="flex items-center gap-3 mb-4">
          <span className="w-11 h-11 rounded-2xl bg-neon-400 grid place-items-center"><Vault className="w-6 h-6 text-void-950" /></span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">CryptoVault</h1>
            <p className="text-sm text-void-400">{es ? "Dashboard de mercados cripto" : "Crypto markets dashboard"}</p>
          </div>
        </div>
        <p className="text-base text-void-300 leading-relaxed max-w-2xl">
          {es
            ? "Una terminal de trading cripto pro: precios en vivo por WebSocket, gráficos de velas, portafolio de paper trading con P&L y alertas de precio. El mercado está simulado por un motor random-walk en el backend (sin API externa) — la demo siempre está viva. Construido como pieza de portfolio con auth JWT, caché Redis, tests y una capa de demo guiada."
            : "A pro crypto trading terminal: live WebSocket prices, candlestick charts, a paper-trading portfolio with P&L, and price alerts. The market is simulated by a backend random-walk engine (no external API), so the demo is always live. Built as a portfolio piece with JWT auth, a Redis cache, tests, and a guided demo layer."}
        </p>

        <h2 className="text-xs font-semibold uppercase tracking-wide text-void-400 mt-10 mb-4">{es ? "Lo destacado" : "Highlights"}</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {features.map((f) => (
            <div key={f.en[0]} className="rounded-xl border border-void-700 bg-void-900 p-4 flex gap-3">
              <span className="w-9 h-9 rounded-lg bg-neon-400/15 grid place-items-center shrink-0"><f.icon className="w-5 h-5 text-neon-400" /></span>
              <div>
                <h3 className="text-sm font-semibold text-white">{es ? f.es[0] : f.en[0]}</h3>
                <p className="text-xs text-void-400 mt-0.5 leading-snug">{es ? f.es[1] : f.en[1]}</p>
              </div>
            </div>
          ))}
        </div>

        <h2 className="text-xs font-semibold uppercase tracking-wide text-void-400 mt-10 mb-4">{es ? "Arquitectura" : "Architecture"}</h2>
        <div className="rounded-xl border border-void-700 bg-void-900 divide-y divide-void-700">
          {stack.map((tier) => (
            <div key={tier.layer} className="flex items-center gap-4 px-4 py-2.5">
              <span className="w-24 shrink-0 text-xs font-semibold text-void-400">{tier.layer}</span>
              <span className="text-sm text-void-100">{tier.tech}</span>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-void-400 mono mt-10">CryptoVault · Luis Chiquito Vera · {es ? "demo de portfolio" : "portfolio demo"}</p>
      </div>
    </div>
  );
}
