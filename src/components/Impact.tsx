"use client";
import { animate, AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { lenses, metrics } from "@/data/portfolio";
import { getLens } from "@/lib/lens";
import { useApp } from "./Provider";

/** Counts every number in the text up from zero, once, when it first comes into view. */
function Count({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null), seen = useInView(ref, { once: true, amount: 0.6 }), still = useReducedMotion();
  useEffect(() => {
    const el = ref.current; if (!el || !seen || still) return;
    const run = animate(0, 1, { duration: 0.9, ease: [0.22, 1, 0.36, 1], onUpdate: (t) => { el.textContent = t >= 1 ? text : text.replace(/\d[\d,]*/g, (n) => Math.round(Number(n.replace(/,/g, "")) * t).toLocaleString("en-US")); } });
    return () => { run.stop(); el.textContent = text; };
  }, [seen, still, text]);
  return <><span className="sr-only">{text}</span><span ref={ref} aria-hidden>{text}</span></>;
}

export function LensBar() {
  const { lens, setLens } = useApp();
  return (
    <div className="sticky top-[4.75rem] z-20 -mx-5 flex justify-center px-3 sm:top-[5.25rem] sm:mx-0 sm:px-0">
      <div role="radiogroup" aria-label="Show what matters for" className="glass flex max-w-full gap-0.5 rounded-full border border-line p-1"
        onKeyDown={(e) => {
          const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step) return; e.preventDefault();
          const next = lenses[(lenses.findIndex((l) => l.id === lens) + step + lenses.length) % lenses.length]; setLens(next.id); e.currentTarget.querySelector<HTMLElement>(`[data-lens="${next.id}"]`)?.focus();
        }}>
        {lenses.map((l) => (
          <button key={l.id} type="button" role="radio" data-lens={l.id} aria-checked={l.id === lens} aria-label={l.label} tabIndex={l.id === lens ? 0 : -1} onClick={() => setLens(l.id)} className="relative min-h-11 whitespace-nowrap rounded-full px-3.5 text-[13px] text-body transition-colors hover:text-ink aria-checked:text-ink sm:px-4">
            {l.id === lens && <motion.span layoutId="lens" className="absolute inset-0 rounded-full border border-line-strong bg-hover" />}
            <span className="relative md:hidden">{l.short}</span><span className="relative hidden md:inline">{l.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Impact() {
  const { lens } = useApp(), view = getLens(lens);
  const shown = view.metrics.map((id) => metrics.find((m) => m.id === id)!);
  return (
    <section id="impact" className="wrap scroll-mt-10 pt-10" aria-labelledby="impact-title">
      <h2 id="impact-title" className="text-3xl sm:text-4xl">Impact</h2>
      <p className="mt-3" aria-live="polite">{view.line}</p>
      <dl className="mt-10 grid grid-cols-1 border-y border-line sm:grid-cols-2 lg:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((m, i) => (
            <motion.div key={m.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className={`flex flex-col py-7 sm:px-6 ${i ? "border-t border-line" : ""} ${i === 1 ? "sm:border-t-0" : ""} ${i % 2 ? "sm:border-l" : "sm:pl-0"} lg:border-t-0 ${i ? "lg:border-l lg:pl-6" : ""}`}>
              <dt className="order-2 mt-3 text-sm font-medium text-ink">{m.label}</dt>
              <dd className="order-1 whitespace-nowrap font-mono text-[1.75rem] tracking-tight text-ink tabular-nums"><Count text={m.value} /></dd>
              <dd className="order-3 mt-1.5 text-sm leading-relaxed">{m.detail}</dd>
            </motion.div>
          ))}
        </AnimatePresence>
      </dl>
    </section>
  );
}
