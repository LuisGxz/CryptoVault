"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { TOUR_STEPS, useDemo } from "@/store/demo";
import { useI18n, useT } from "@/store/i18n";

interface Rect { top: number; left: number; width: number; height: number; }

export function Tour() {
  const active = useDemo((s) => s.tourActive);
  const stepIndex = useDemo((s) => s.stepIndex);
  const demo = useDemo();
  const lang = useI18n((s) => s.lang);
  const t = useT();
  const [rect, setRect] = useState<Rect | null>(null);
  const [card, setCard] = useState<{ top: number; left: number }>({ top: 80, left: 12 });

  const step = TOUR_STEPS[stepIndex];
  const last = stepIndex === TOUR_STEPS.length - 1;

  useLayoutEffect(() => {
    if (!active) return;
    const measure = () => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const el = step?.target ? (document.querySelector(step.target) as HTMLElement | null) : null;
      if (!el) {
        setRect(null);
        setCard({ top: Math.max(24, vh / 2 - 120), left: Math.max(12, vw / 2 - 165) });
        return;
      }
      el.scrollIntoView({ block: "center", inline: "nearest" });
      const b = el.getBoundingClientRect();
      setRect({ top: b.top, left: b.left, width: b.width, height: b.height });
      const cardW = 330, cardH = 200;
      let top = b.bottom + 14;
      if (top + cardH > vh - 12) top = Math.max(14, b.top - cardH - 14);
      let left = b.left + b.width / 2 - cardW / 2;
      left = Math.max(12, Math.min(left, vw - cardW - 12));
      setCard({ top, left });
    };
    const id = setTimeout(measure, 60);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(id); window.removeEventListener("resize", measure); };
  }, [active, stepIndex, step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") demo.endTour(); };
    if (active) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, demo]);

  if (!active || !step) return null;

  return (
    <div className="fixed inset-0 z-[1000]">
      {rect ? (
        <div className="absolute rounded-xl transition-all duration-200 pointer-events-none ring-2 ring-neon-400"
          style={{ top: rect.top - 6, left: rect.left - 6, width: rect.width + 12, height: rect.height + 12, boxShadow: "0 0 0 9999px rgba(8,9,12,.72)" }} />
      ) : (
        <div className="absolute inset-0" style={{ background: "rgba(8,9,12,.74)" }} />
      )}

      <div className="absolute w-[330px] max-w-[calc(100vw-24px)] rounded-2xl border border-void-600 bg-void-900 shadow-2xl p-5" style={{ top: card.top, left: card.left }}>
        <div className="flex items-center justify-between mb-1.5">
          <span className="mono text-[11px] text-neon-400">{stepIndex + 1} / {TOUR_STEPS.length}</span>
          <button onClick={demo.endTour} className="text-xs font-semibold text-void-400 hover:text-void-200 transition-colors">{t("demo.skip")}</button>
        </div>
        <h3 className="text-base font-semibold text-white">{lang === "es" ? step.title.es : step.title.en}</h3>
        <p className="text-sm text-void-300 mt-1.5 leading-relaxed">{lang === "es" ? step.body.es : step.body.en}</p>
        <div className="flex items-center gap-2 mt-4">
          {stepIndex > 0 && <button onClick={demo.prev} className="text-sm font-semibold text-void-300 hover:text-white rounded-lg px-3 py-1.5 transition-colors">{t("demo.back")}</button>}
          <span className="flex-1" />
          <button onClick={demo.next} className="rounded-lg bg-neon-400 hover:opacity-90 text-void-950 text-sm font-bold px-5 py-2 transition-opacity">
            {last ? t("demo.finish") : t("demo.next")}
          </button>
        </div>
        <div className="flex justify-center gap-1.5 mt-4">
          {TOUR_STEPS.map((_, i) => (
            <span key={i} className={`w-1.5 h-1.5 rounded-full ${i === stepIndex ? "bg-neon-400" : "bg-void-600"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
