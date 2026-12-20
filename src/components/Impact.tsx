"use client";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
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
    <div className="z-20 flex justify-center px-3 sm:sticky sm:top-[5.25rem] sm:px-0">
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

/** Where those years were spent, drawn to scale in months. */
function CareerLine() {
  return (
    <motion.div aria-hidden initial="off" whileInView="on" viewport={{ once: true, amount: 0.5 }} className="mt-8 flex gap-1.5 font-mono text-xs text-meta">
      {[["Elevance Health", "2021", 29], ["IBM", "2023 to now", 38]].map(([name, when, months], i) => (
        <div key={name} style={{ flexGrow: Number(months), flexBasis: 0 }} className="min-w-0">
          <span className="block h-1.5 overflow-hidden rounded-full bg-line-strong"><motion.span variants={{ off: { scaleX: 0 }, on: { scaleX: 1 } }} transition={{ duration: 0.7, delay: i * 0.6, ease: "easeInOut" }} className={`block h-full origin-left rounded-full ${i ? "bg-accent" : "bg-meta"}`} /></span>
          <span className="mt-2.5 block text-ink">{name}</span><span>{when}</span>
        </div>
      ))}
    </motion.div>
  );
}

export function Impact() {
  const { lens } = useApp(), view = getLens(lens), shown = view.metrics.map((id) => metrics.find((m) => m.id === id)!);
  // The first metric decides which group leads: the leading group is larger, the other supports it.
  const groups = [shown[0].source, ...(["Career", "Personal project"] as const).filter((s) => s !== shown[0].source)];
  return (
    <section id="impact" className="wrap scroll-mt-10 pt-10" aria-labelledby="impact-title">
      <h2 id="impact-title" className="text-3xl sm:text-4xl">Impact</h2>
      <p className="mt-3" aria-live="polite">{view.line}</p>
      <div className="mt-10 grid border-y border-line lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {groups.map((source, g) => (
          <motion.div layout="position" key={source} data-group={source} className={g ? "border-t border-line py-8 lg:border-l lg:border-t-0 lg:pl-10" : "py-8 lg:pr-12"}>
            <h3 className="text-base">{source === "Career" ? "Career" : "Black Swan, my own platform"}</h3>
            <dl className={`mt-5 grid gap-x-10 gap-y-7 ${g ? "sm:grid-cols-2 lg:grid-cols-1" : "sm:grid-cols-2"}`}>
              {shown.filter((m) => m.source === source).map((m) => (
                <div key={m.id} className="flex flex-col">
                  <dt className={`order-2 text-sm font-medium text-ink ${g ? "mt-1" : "mt-3"}`}>{m.label}</dt>
                  <dd className={`order-1 whitespace-nowrap text-ink tabular-nums ${g ? "font-mono text-2xl tracking-tight" : "text-6xl font-semibold tracking-[-0.045em] sm:text-7xl"}`}><Count text={m.value} /></dd>
                  <dd className="order-3 mt-1.5 text-sm leading-relaxed">{m.detail}</dd>
                </div>
              ))}
            </dl>
            {source === "Career" && !g && <CareerLine />}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
