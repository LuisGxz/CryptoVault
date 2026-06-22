"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Vault, TrendingUp, Wallet, Star, LogOut, Compass } from "lucide-react";
import { useMarket } from "@/store/market";
import { useAuth } from "@/store/auth";
import { useDemo } from "@/store/demo";
import { useI18n, useT } from "@/store/i18n";
import { stopMarketStream } from "@/lib/ws";
import { fmtPrice, upDown } from "@/lib/format";

function Ticker({ symbol }: { symbol: string }) {
  const coin = useMarket((s) => s.coins[symbol]);
  if (!coin) return null;
  return (
    <span className="mono text-xs">
      {symbol} <span className={upDown(coin.change24h)}>${fmtPrice(coin.price)}</span>
    </span>
  );
}

const NAV = [
  { href: "/", key: "nav.markets", icon: TrendingUp, tour: "nav-markets" },
  { href: "/portfolio", key: "nav.portfolio", icon: Wallet, tour: "nav-portfolio" },
  { href: "/watchlist", key: "nav.watchlist", icon: Star, tour: "nav-watchlist" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const connected = useMarket((s) => s.connected);
  const i18n = useI18n();
  const logout = useAuth((s) => s.logout);
  const demo = useDemo();
  const t = useT();

  const signOut = () => {
    stopMarketStream();
    logout();
    router.replace("/login");
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <div className="min-h-screen bg-void-950">
      <header className="sticky top-0 z-40 flex items-center gap-3 px-4 sm:px-6 h-14 bg-void-950/90 backdrop-blur border-b border-void-700">
        <Link prefetch={false} href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="w-7 h-7 rounded-lg bg-neon-400 grid place-items-center"><Vault className="w-4 h-4 text-void-950" /></span>
          <span className="font-semibold text-white hidden sm:block">CryptoVault</span>
        </Link>

        <nav className="flex items-center gap-1 ml-2 sm:ml-4 text-sm font-semibold">
          {NAV.map((n) => (
            <Link key={n.href} prefetch={false} href={n.href} data-tour={n.tour}
              className={`h-9 px-3 rounded-lg flex items-center gap-2 transition-colors ${
                isActive(n.href) ? "bg-void-800 text-white" : "text-void-300 hover:text-white hover:bg-void-800"
              }`}>
              <n.icon className="w-4 h-4" /><span className="hidden sm:inline">{t(n.key)}</span>
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden md:flex items-center gap-4 text-void-200">
          <Ticker symbol="BTC" />
          <Ticker symbol="ETH" />
        </div>

        <div className="flex items-center gap-1.5 ml-auto md:ml-4">
          <span className="flex items-center gap-1.5 text-[11px] mono text-void-300" title={connected ? "Live" : "Reconnecting"}>
            <span className={`w-2 h-2 rounded-full ${connected ? "bg-up-500" : "bg-void-400"}`} />
            <span className="hidden sm:inline">{connected ? "LIVE" : "···"}</span>
          </span>
          <button onClick={demo.openHelp} data-tour="help" title={t("demo.explore")} className="h-9 w-9 rounded-lg grid place-items-center text-neon-400 hover:bg-void-800 transition-colors">
            <Compass className="w-4 h-4" />
          </button>
          <button onClick={() => i18n.toggle()} className="h-9 px-2.5 rounded-lg text-xs font-semibold text-void-200 hover:bg-void-800 transition-colors">
            {i18n.lang === "en" ? "EN" : "ES"}
          </button>
          <button onClick={signOut} title={t("auth.signOut")} className="h-9 w-9 rounded-lg grid place-items-center text-void-300 hover:bg-void-800 hover:text-white transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">{children}</main>
    </div>
  );
}
