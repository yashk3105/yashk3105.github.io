"use client";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { layers } from "@/data/portfolio";

/* Four layers, top to bottom. Each node is [x, y]; links join neighbours in the next layer. */
const W = 520, H = 440;
const rows: Array<Array<[number, number]>> = [
  [[150, 52], [330, 40]],
  [[92, 160], [248, 148], [420, 166]],
  [[170, 272], [352, 284]],
  [[96, 384], [262, 396], [428, 380]],
];
const links = rows.slice(0, -1).flatMap((row, r) => row.flatMap(([x1, y1], a) => rows[r + 1].flatMap(([x2, y2], b) => Math.abs(x1 - x2) < 190 ? [{ id: `${r}${a}${b}`, r, d: `M${x1} ${y1} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}` }] : [])));

function Layer({ r, on, x, y }: { r: number; on: boolean; x: MotionValue<number>; y: MotionValue<number> }) {
  const depth = (r + 1) * 2.2, dx = useTransform(x, (v) => v * depth), dy = useTransform(y, (v) => v * depth);
  return (
    <motion.g style={{ x: dx, y: dy }}>
      {rows[r].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={on ? 19 : 15} fill="var(--card)" stroke={on ? "var(--accent)" : "var(--line-strong)"} style={{ transition: "r 250ms, stroke 250ms" }} />
          <circle cx={cx} cy={cy} r={4} fill={on ? "var(--accent)" : "var(--meta)"} style={{ transition: "fill 250ms" }} />
        </g>
      ))}
    </motion.g>
  );
}

export function Topology() {
  const box = useRef<HTMLDivElement>(null), [on, setOn] = useState(1);
  const mx = useMotionValue(0), my = useMotionValue(0), x = useSpring(mx, { stiffness: 60, damping: 18 }), y = useSpring(my, { stiffness: 60, damping: 18 });
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const move = (e: PointerEvent) => {
      const r = box.current?.getBoundingClientRect(); if (!r || r.bottom < 0) return;
      mx.set(Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width))); my.set(Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height)));
    };
    window.addEventListener("pointermove", move, { passive: true }); return () => window.removeEventListener("pointermove", move);
  }, [mx, my]);
  return (
    <div ref={box} className="relative">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch gap-3 sm:gap-6">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" aria-hidden
          onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setOn(Math.max(0, Math.min(3, Math.floor(((e.clientY - r.top) / r.height) * 4)))); }}>
          {links.map((l, i) => {
            const lit = l.r === on || l.r + 1 === on;
            return <g key={l.id} fill="none"><path d={l.d} stroke={lit ? "var(--line-strong)" : "var(--line)"} style={{ transition: "stroke 250ms" }} /><path d={l.d} className="pulse" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" pathLength={100} style={{ animationDelay: `${-(i * 0.73) % 4.5}s` }} /></g>;
          })}
          {rows.map((_, r) => <Layer key={r} r={r} on={r === on} x={x} y={y} />)}
        </svg>
        <div role="group" aria-label="System layers" className="flex flex-col justify-around">
          {layers.map((l, r) => <button key={l.id} type="button" aria-pressed={r === on} onClick={() => setOn(r)} onFocus={() => setOn(r)} onPointerEnter={() => setOn(r)} className="min-h-11 text-left font-mono text-xs text-meta transition-colors aria-pressed:text-ink">{l.label}</button>)}
        </div>
      </div>
      <p className="mt-5 min-h-12 border-t border-line pt-4 text-sm sm:min-h-0" aria-live="polite">{layers[on].caption}</p>
    </div>
  );
}
