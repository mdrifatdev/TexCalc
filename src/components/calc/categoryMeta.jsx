'use client';

import {
  RotateCw,
  Grid3x3,
  Layers,
  Droplets,
  Shirt,
  ClipboardCheck,
  ArrowLeftRight,
  Sparkles,
  Printer,
  Boxes,
  LayoutGrid,
  Gauge,
  Calculator,
} from 'lucide-react';

// Per-category glyph + accent colour (muted editorial hues like the
// Flutter v1.0.33 categoryIcon / categoryColor helpers).
export const CATEGORY_META = {
  spinning: { color: '#818cf8', Icon: RotateCw },
  weaving: { color: '#2dd4bf', Icon: Grid3x3 },
  knitting: { color: '#f472b6', Icon: Layers },
  dyeing: { color: '#fbbf24', Icon: Droplets },
  garments: { color: '#fb923c', Icon: Shirt },
  ttqc: { color: '#4ade80', Icon: ClipboardCheck },
  converter: { color: '#d6c2a1', Icon: ArrowLeftRight },
  finishing: { color: '#c084fc', Icon: Sparkles },
  printing: { color: '#f87171', Icon: Printer },
  'spinning-prep': { color: '#bef264', Icon: Boxes },
  'weaving-prep': { color: '#60a5fa', Icon: LayoutGrid },
  ie: { color: '#a78bfa', Icon: Gauge },
};

export function categoryColor(id) {
  return (CATEGORY_META[id] || { color: '#f59e0b' }).color;
}

/** Solid-tint icon tile for categories and calculator rows. */
export function CategoryIconTile({ categoryId, size = 44, className = '' }) {
  const meta = CATEGORY_META[categoryId] || { color: '#f59e0b', Icon: Calculator };
  const Icon = meta.Icon;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.3),
        backgroundColor: `${meta.color}2e`,
        color: meta.color,
      }}
      aria-hidden="true"
    >
      <Icon size={Math.round(size * 0.56)} strokeWidth={2.2} />
    </span>
  );
}
