"use client";

import { useEffect, useState } from "react";

const lines = [
  "I lead the design of AI-assisted workflows for clinical data at IBM.",
  "I architect agentic systems where models assist and people stay in control.",
  "I turn manual enterprise processes into reliable, observable software.",
];

/** A speech bubble that types, pauses and moves to the next line. Static under reduced motion. */
export function TypingBubble({ className = "" }: { className?: string }) {
  const [idx, setIdx] = useState(0);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setN(lines[0].length), 0);
      return () => clearTimeout(t);
    }
    const full = lines[idx].length;
    const t =
      n < full
        ? setTimeout(() => setN(n + 1), 28 + Math.random() * 30)
        : setTimeout(() => {
            setIdx((idx + 1) % lines.length);
            setN(0);
          }, 2600);
    return () => clearTimeout(t);
  }, [idx, n]);

  return (
    <div className={`glass rounded-2xl p-5 shadow-[0_20px_60px_-20px_var(--glow)] ${className}`}>
      <p className="sr-only">{lines.join(" ")}</p>
      <p aria-hidden className="min-h-[4.5em] text-[15px] leading-relaxed text-fg sm:text-base">
        {lines[idx].slice(0, n)}
        <span className="caret" />
      </p>
      <div className="mt-3 flex gap-1.5" aria-hidden>
        {lines.map((_, i) => (
          <span
            key={i}
            className={`h-1 rounded-full transition-all duration-500 ${i === idx ? "w-6 bg-warm" : "w-1.5 bg-[var(--border-strong)]"}`}
          />
        ))}
      </div>
    </div>
  );
}
