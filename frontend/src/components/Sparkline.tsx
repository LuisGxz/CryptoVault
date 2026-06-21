"use client";

import { useMemo } from "react";

/** A tiny inline-SVG sparkline from a series of values. */
export function Sparkline({ values, color, width = 100, height = 32 }: { values: number[]; color: string; width?: number; height?: number }) {
  const path = useMemo(() => {
    if (values.length < 2) return "";
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const pad = 3;
    const h = height - pad * 2;
    return values
      .map((v, i) => {
        const x = (i / (values.length - 1)) * width;
        const y = pad + (1 - (v - min) / span) * h;
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [values, width, height]);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="inline-block" preserveAspectRatio="none">
      <path d={path} fill="none" stroke={color} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
