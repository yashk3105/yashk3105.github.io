"use client";
import { motion } from "motion/react";
import { useState } from "react";

const PEAKS = [20, 34, 26, 44, 30, 52]; // six, one for each Best Speaker award
/** A small line drawing for each pursuit. It draws itself on arrival, and again on hover. */
export function Motif({ id }: { id: string }) {
  const [play, setPlay] = useState(false); // off again when finished, so the resting drawing is always complete
  return (
    <motion.svg data-play={play || undefined} onViewportEnter={() => setPlay(true)} viewport={{ once: true, amount: 0.9 }} onPointerEnter={() => setPlay(true)} onAnimationEnd={() => setPlay(false)} viewBox="0 0 220 72" fill="none" aria-hidden className="motif h-[72px] w-[220px] overflow-visible max-sm:h-[42px] max-sm:w-[128px] max-sm:shrink-0" strokeLinecap="round" strokeLinejoin="round">
      {id === "speaking" && <><path d="M2 64H218" stroke="var(--line-strong)" /><path d={`M2 64 ${PEAKS.map((h, i) => { const x = 10 + i * 34; return `C${x + 8} 64 ${x + 8} ${64 - h} ${x + 17} ${64 - h} C${x + 26} ${64 - h} ${x + 26} 64 ${x + 34} 64`; }).join(" ")}`} className="m-draw" pathLength={100} stroke="var(--accent)" strokeWidth={1.8} /></>}
      {id === "lifting" && <><path d="M2 68H218" stroke="var(--line-strong)" /><g className="m-lift" stroke="var(--accent)" strokeWidth={1.8}><path d="M8 50H212" stroke="var(--ink)" /><rect x={34} y={32} width={9} height={36} rx={3} fill="var(--deep)" /><rect x={22} y={37} width={8} height={26} rx={3} fill="var(--deep)" /><rect x={177} y={32} width={9} height={36} rx={3} fill="var(--deep)" /><rect x={190} y={37} width={8} height={26} rx={3} fill="var(--deep)" /></g></>}
      {id === "diving" && <><path d="M2 8q9 -6 18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0" stroke="var(--line-strong)" /><path d="M14 8C26 8 34 62 58 62H104C124 62 122 34 142 34H164C176 34 176 22 186 22H194C202 22 202 8 208 8" className="m-draw" pathLength={100} stroke="var(--accent)" strokeWidth={1.8} /></>}
    </motion.svg>
  );
}
