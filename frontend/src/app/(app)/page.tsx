"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { useMarket } from "@/store/market";
import { useT } from "@/store/i18n";
import { useToggleWatchlist, useWatchlist } from "@/lib/queries";
import { Sparkline } from "@/components/Sparkline";
import { fmtPrice, fmtPct, fmtCompact, upDown } from "@/lib/format";
import type { CoinTick } from "@/lib/types";

type SortKey = "rank" | "name" | "price" | "change24h" | "marketCap";
type Filter = "all" | "watchlist" | "DeFi" | "L2";

function FlashPrice({ price }: { price: number }) {
  const prev = useRef(price);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (price === prev.current) return;
    const up = price > prev.current;
    prev.current = price;
    const el = ref.current;
    if (!el) return;
    el.classList.remove("flash-up", "flash-down");
    void el.offsetWidth; // force reflow so the CSS animation restarts
    el.classList.add(up ? "flash-up" : "flash-down");
  }, [price]);
  return <span ref={ref} className="mono text-white px-1 rounded">${fmtPrice(price)}</span>;
}

export default function MarketsPage() {
  const router = useRouter();
  const t = useT();
  const order = useMarket((s) => s.order);
  const coinsMap = useMarket((s) => s.coins);
  const coins = useMemo(() => order.map((s) => coinsMap[s]).filter(Boolean), [order, coinsMap]);

  const { data: watchlist } = useWatchlist();
  const toggle = useToggleWatchlist();
  const watched = useMemo(() => new Set((watchlist ?? []).map((c) => c.symbol)), [watchlist]);

  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "rank", dir: "asc" });

  const totalMcap = useMemo(() => coins.reduce((sum, c) => sum + c.marketCap, 0), [coins]);

  const rows = useMemo(() => {
    let list = coins;
    if (filter === "watchlist") list = list.filter((c) => watched.has(c.symbol));
    else if (filter === "DeFi" || filter === "L2") list = list.filter((c) => c.category === filter);
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sort.key === "name") return a.name.localeCompare(b.name) * factor;
      return ((a[sort.key] as number) - (b[sort.key] as number)) * factor;
    });
  }, [coins, filter, watched, sort]);

  const setSortKey = (key: SortKey) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === "desc" ? "asc" : "desc" }));
  const arrow = (key: SortKey) => (sort.key === key ? (sort.dir === "asc" ? "↑" : "↓") : "↕");

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: t("markets.all") },
    { key: "watchlist", label: t("nav.watchlist") },
    { key: "DeFi", label: "DeFi" },
    { key: "L2", label: "L2" },
  ];

  if (coins.length === 0) return <p className="text-sm text-void-400 mono">{t("common.loading")}</p>;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <h1 className="text-xl font-semibold text-white">{t("markets.title")}</h1>
        <span className="mono text-xs text-void-300">{t("markets.totalMcap")}: {fmtCompact(totalMcap)}</span>
        <div className="ml-auto flex gap-1.5 text-xs font-semibold">
          {filters.map((f) => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              className={`rounded-lg px-3 py-2 transition-colors ${filter === f.key ? "bg-void-700 text-white" : "text-void-300 hover:text-white"}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div data-tour="market" className="rounded-xl border border-void-700 overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="bg-void-800 text-[11px] text-void-300 uppercase tracking-wide">
              <th className="px-4 py-3 text-left font-semibold w-8">#</th>
              <th className="px-4 py-3 text-left font-semibold cursor-pointer hover:text-white" onClick={() => setSortKey("name")}>{t("markets.asset")} {arrow("name")}</th>
              <th className="px-4 py-3 text-right font-semibold cursor-pointer hover:text-white" onClick={() => setSortKey("price")}>{t("markets.price")} {arrow("price")}</th>
              <th className="px-4 py-3 text-right font-semibold cursor-pointer hover:text-white" onClick={() => setSortKey("change24h")}>24h {arrow("change24h")}</th>
              <th className="px-4 py-3 text-right font-semibold">7d</th>
              <th className="px-4 py-3 text-right font-semibold cursor-pointer hover:text-white" onClick={() => setSortKey("marketCap")}>{t("markets.mcap")} {arrow("marketCap")}</th>
              <th className="px-4 py-3 text-right font-semibold w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-void-700">
            {rows.map((c, i) => (
              <Row key={c.symbol} coin={c} index={i + 1} watched={watched.has(c.symbol)}
                onOpen={() => router.push(`/coin/${c.symbol}`)}
                onToggle={() => toggle.mutate({ symbol: c.symbol, watched: watched.has(c.symbol) })} />
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-void-400 text-sm">{t("markets.empty")}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Row({ coin: c, index, watched, onOpen, onToggle }: { coin: CoinTick; index: number; watched: boolean; onOpen: () => void; onToggle: () => void }) {
  return (
    <tr className="hover:bg-void-800/70 transition-colors cursor-pointer" onClick={onOpen}>
      <td className="px-4 py-3.5 mono text-xs text-void-300">{index}</td>
      <td className="px-4 py-3.5">
        <span className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-full grid place-items-center text-xs font-bold text-void-950 shrink-0" style={{ background: c.color }}>{c.icon}</span>
          <span className="font-semibold text-white">{c.name}</span>
          <span className="mono text-xs text-void-300">{c.symbol}</span>
        </span>
      </td>
      <td className="px-4 py-3.5 text-right"><FlashPrice price={c.price} /></td>
      <td className={`px-4 py-3.5 mono text-right ${upDown(c.change24h)}`}>{fmtPct(c.change24h)}</td>
      <td className="px-4 py-3.5 text-right"><Sparkline values={c.spark} color={c.change24h >= 0 ? "#16C784" : "#EA3943"} /></td>
      <td className="px-4 py-3.5 mono text-right text-void-200">{fmtCompact(c.marketCap)}</td>
      <td className="px-4 py-3.5 text-right">
        <button onClick={(e) => { e.stopPropagation(); onToggle(); }} className="p-1.5 rounded-md hover:bg-void-700 transition-colors" aria-label="watchlist">
          <Star className={`w-4 h-4 ${watched ? "fill-neon-400 text-neon-400" : "text-void-400"}`} />
        </button>
      </td>
    </tr>
  );
}
