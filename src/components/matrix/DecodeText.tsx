"use client";

import { useEffect, useRef } from "react";
import { GLYPHS, MATRIX_EVENT, isMatrixOn } from "@/lib/matrix";

/**
 * Text that "decodes" from Matrix glyphs, left to right: on hover, and whenever
 * matrix mode switches on. Writes to the DOM directly so React never re-renders per frame.
 */
export function DecodeText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const run = () => {
      if (reduce) return;
      cancelAnimationFrame(raf);
      const start = performance.now();
      const dur = 900;
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / dur);
        const solved = Math.floor(p * text.length);
        let out = text.slice(0, solved);
        for (let i = solved; i < text.length; i++) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
        el.textContent = out;
        if (p < 1) raf = requestAnimationFrame(tick);
        else el.textContent = text;
      };
      raf = requestAnimationFrame(tick);
    };
    const onMatrix = () => isMatrixOn() && run();
    // In the Matrix look, decode once as the name rises in.
    let first = 0;
    if (isMatrixOn()) {
      const delay = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--intro-delay")) || 0;
      first = window.setTimeout(run, delay * 1000 + 250);
    }
    el.addEventListener("pointerenter", run);
    window.addEventListener(MATRIX_EVENT, onMatrix);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(first);
      el.removeEventListener("pointerenter", run);
      window.removeEventListener(MATRIX_EVENT, onMatrix);
    };
  }, [text]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
