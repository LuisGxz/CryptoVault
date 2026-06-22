"use client";

import Link from "next/link";
import { Compass, Play, X, CheckCircle2, TrendingUp, ChevronRight } from "lucide-react";
import { useDemo } from "@/store/demo";
import { useT } from "@/store/i18n";

const REAL = ["demo.real1", "demo.real2", "demo.real3", "demo.real4"];
const TRY = ["demo.try1", "demo.try2", "demo.try3"];

export function HelpPanel() {
  const open = useDemo((s) => s.helpOpen);
  const demo = useDemo();
  const t = useT();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <div className="absolute inset-0 bg-void-950/60 backdrop-blur-[1px]" onClick={demo.closeHelp} />
      <aside className="relative w-full sm:w-[400px] h-full bg-void-900 border-l border-void-700 shadow-2xl flex flex-col">
        <header className="flex items-center gap-2.5 px-5 py-4 border-b border-void-700">
          <span className="w-8 h-8 rounded-lg bg-neon-400 grid place-items-center"><Compass className="w-4 h-4 text-void-950" /></span>
          <h2 className="font-semibold text-white">{t("demo.explore")}</h2>
          <button onClick={demo.closeHelp} className="ml-auto w-8 h-8 rounded-lg grid place-items-center text-void-400 hover:bg-void-800 hover:text-white transition-colors"><X className="w-4 h-4" /></button>
        </header>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <p className="text-sm text-void-300 leading-relaxed">{t("demo.intro")}</p>

          <button onClick={demo.startTour} className="w-full rounded-lg bg-neon-400 hover:opacity-90 text-void-950 text-sm font-bold py-2.5 transition-opacity flex items-center justify-center gap-2">
            <Play className="w-4 h-4" />{t("demo.startTour")}
          </button>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-void-400 mb-3">{t("demo.whatsReal")}</h3>
            <ul className="space-y-2">
              {REAL.map((k) => (
                <li key={k} className="flex items-start gap-2.5 text-sm text-void-100"><CheckCircle2 className="w-4 h-4 text-up-500 shrink-0 mt-0.5" /><span>{t(k)}</span></li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-void-400 mb-3">{t("demo.tryThis")}</h3>
            <ul className="space-y-2">
              {TRY.map((k) => (
                <li key={k} className="flex items-start gap-2.5 text-sm text-void-100"><TrendingUp className="w-4 h-4 text-neon-400 shrink-0 mt-0.5" /><span>{t(k)}</span></li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl bg-neon-400/10 border border-neon-400/25 p-4">
            <p className="text-sm font-medium text-void-100">{t("demo.account")}</p>
            <p className="mono text-xs text-void-300 mt-1.5">trader@cryptovault.app · Trade123!</p>
          </section>

          <Link prefetch={false} href="/about" onClick={demo.closeHelp} className="flex items-center gap-2 text-sm font-semibold text-neon-400 hover:opacity-80 transition-opacity">
            <Compass className="w-4 h-4" />{t("demo.about")}<ChevronRight className="w-4 h-4 ml-auto" />
          </Link>
        </div>
      </aside>
    </div>
  );
}
