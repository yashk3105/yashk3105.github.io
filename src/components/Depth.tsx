"use client";
import { useMotionValueEvent, useScroll, useTransform, motion } from "motion/react";
import { useRef } from "react";

const LIMIT = 18; // metres: the depth limit of an Open Water certification, and the bottom of this page
/** A dive gauge for the page. Wide screens only, and purely decorative. */
export function Depth() {
  const { scrollYProgress } = useScroll(), top = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]), num = useRef<HTMLSpanElement>(null);
  useMotionValueEvent(scrollYProgress, "change", (v) => { if (num.current) num.current.textContent = `${Math.round(v * LIMIT)} m`; });
  return (
    <div aria-hidden className="no-print fixed left-7 top-1/2 z-10 hidden h-48 -translate-y-1/2 min-[1380px]:block">
      <span className="absolute inset-y-0 left-0 flex flex-col justify-between">{Array.from({ length: 7 }, (_, i) => <span key={i} className={`h-px bg-line-strong ${i % 3 ? "w-1.5" : "w-3"}`} />)}</span>
      <motion.span style={{ top }} className="absolute left-0 flex -translate-y-1/2 items-center gap-2"><span className="h-0.5 w-5 rounded-full bg-accent" /><span ref={num} className="whitespace-nowrap font-mono text-[11px] tabular-nums text-meta">0 m</span></motion.span>
    </div>
  );
}
