"use client";

export interface Slice { label: string; pct: number; color: string; }

/** SVG allocation donut with accumulated stroke segments. */
export function Donut({ slices, size = 128, stroke = 17 }: { slices: Slice[]; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1B1F29" strokeWidth={stroke} />
      {slices.map((s) => {
        const len = (s.pct / 100) * c;
        const el = (
          <circle key={s.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={stroke}
            strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />
        );
        offset += len;
        return el;
      })}
    </svg>
  );
}
