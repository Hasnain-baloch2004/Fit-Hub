import { useState } from 'react';
import { formatDate } from '../../lib/format';

const W = 640;
const H = 220;
const PAD = { top: 16, right: 56, bottom: 28, left: 40 };

/**
 * Single-series weight line (no legend needed — the card title names it).
 * 2px line, 8px end marker with a surface ring, hairline grid, direct label
 * on the latest value, and a crosshair tooltip that snaps to the nearest entry.
 */
export function WeightChart({ points }) {
  const [active, setActive] = useState(null);
  if (points.length < 2) return <p className="py-8 text-center text-sm text-ink-500">Log your weight on at least two days to see a trend.</p>;

  const values = points.map((p) => p.weightKg);
  const min = Math.floor(Math.min(...values) - 1);
  const max = Math.ceil(Math.max(...values) + 1);
  const x = (i) => PAD.left + (i / (points.length - 1)) * (W - PAD.left - PAD.right);
  const y = (v) => PAD.top + (1 - (v - min) / (max - min)) * (H - PAD.top - PAD.bottom);
  const ticks = [min, (min + max) / 2, max];
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.weightKg).toFixed(1)}`).join(' ');
  const last = points.at(-1);
  const hovered = active != null ? points[active] : null;

  const onMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const svgX = ((event.clientX - rect.left) / rect.width) * W;
    const index = Math.round(((svgX - PAD.left) / (W - PAD.left - PAD.right)) * (points.length - 1));
    setActive(Math.max(0, Math.min(points.length - 1, index)));
  };

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Weight from ${points[0].weightKg} kg to ${last.weightKg} kg`} onPointerMove={onMove} onPointerLeave={() => setActive(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#e7e7e7" strokeWidth="1" />
            <text x={PAD.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" className="fill-ink-500 text-[11px] tabular-nums">
              {Number.isInteger(t) ? t : t.toFixed(1)}
            </text>
          </g>
        ))}
        <text x={x(0)} y={H - 6} className="fill-ink-500 text-[11px]">{formatDate(points[0].date)}</text>
        <text x={x(points.length - 1)} y={H - 6} textAnchor="end" className="fill-ink-500 text-[11px]">{formatDate(last.date)}</text>

        <path d={path} fill="none" stroke="var(--color-series-1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(points.length - 1)} cy={y(last.weightKg)} r="4" fill="var(--color-series-1)" stroke="white" strokeWidth="2" />
        <text x={x(points.length - 1) + 10} y={y(last.weightKg)} dominantBaseline="middle" className="fill-ink-900 text-[12px] font-semibold">
          {last.weightKg} kg
        </text>

        {hovered && (
          <g>
            <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={H - PAD.bottom} stroke="#c2c2c2" strokeWidth="1" />
            <circle cx={x(active)} cy={y(hovered.weightKg)} r="4" fill="var(--color-series-1)" stroke="white" strokeWidth="2" />
          </g>
        )}
      </svg>
      {hovered && (
        <div
          className="pointer-events-none absolute top-0 rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm shadow-lg"
          style={{ left: `${(x(active) / W) * 100}%`, transform: `translateX(${active > points.length / 2 ? '-110%' : '10%'})` }}
        >
          <p className="font-semibold text-ink-950">{hovered.weightKg} kg</p>
          <p className="text-xs text-ink-500">{formatDate(hovered.date)}</p>
        </div>
      )}
    </div>
  );
}
