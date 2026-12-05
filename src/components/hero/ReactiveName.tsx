"use client";

import { useEffect, useRef } from "react";
import { GLYPHS, MATRIX_EVENT, isMatrixOn } from "@/lib/matrix";
import { whenGateDone } from "@/lib/gate";

/**
 * The hero name. Letters respond to the cursor: the font's weight and width axes ease toward
 * thin and wide as you get close, so the name "breathes" around the pointer. In the Matrix look
 * the letters also decode from glyphs when the page opens. Decorative only: the <h1> carries an
 * sr-only copy of the name.
 */
export function ReactiveName({ lines }: { lines: { text: string; className?: string; delay: number }[] }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const letters = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-ch]"));
    const cur = letters.map(() => 0);
    const goal = letters.map(() => 0);
    let raf = 0;
    let px = -9999;
    let py = -9999;

    const apply = () => {
      letters.forEach((el, i) => {
        const f = cur[i];
        el.style.fontVariationSettings = `"wght" ${Math.round(800 - f * 440)}, "wdth" ${(75 + f * 17).toFixed(1)}`;
      });
    };
    const tick = () => {
      // Read all positions first, then write, so layout is computed once per frame.
      const rects = letters.map((el) => el.getBoundingClientRect());
      const R = Math.max(180, window.innerWidth * 0.16);
      rects.forEach((r, i) => {
        const dx = px - (r.left + r.width / 2);
        const dy = py - (r.top + r.height / 2);
        const d = Math.sqrt(dx * dx + dy * dy);
        const f = Math.max(0, 1 - d / R);
        goal[i] = f * f * (3 - 2 * f);
      });
      let moving = false;
      cur.forEach((c, i) => {
        const n = c + (goal[i] - c) * 0.14;
        cur[i] = Math.abs(n - goal[i]) < 0.002 ? goal[i] : n;
        if (cur[i] !== goal[i]) moving = true;
      });
      apply();
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      px = e.clientX;
      py = e.clientY;
      wake();
    };
    const onLeave = () => {
      px = py = -9999;
      wake();
    };

    // Decode: each letter cycles glyphs, then settles left to right.
    let dec = 0;
    const decode = () => {
      if (reduce) return;
      cancelAnimationFrame(dec);
      // Hold each letter's width so the scramble doesn't jostle the line.
      letters.forEach((el) => {
        el.style.width = `${el.getBoundingClientRect().width}px`;
        el.style.textAlign = "center";
      });
      const start = performance.now();
      const step = (t: number) => {
        const e = t - start;
        let done = true;
        letters.forEach((el, i) => {
          const settle = 280 + i * 70;
          if (e < settle) {
            done = false;
            el.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
          } else if (el.textContent !== el.dataset.ch) {
            el.textContent = el.dataset.ch!;
            el.style.width = "";
            el.style.textAlign = "";
          }
        });
        if (!done) dec = requestAnimationFrame(step);
      };
      dec = requestAnimationFrame(step);
    };
    const onMatrix = () => isMatrixOn() && decode();

    const stop = whenGateDone(() => {
      if (isMatrixOn()) window.setTimeout(decode, 120);
    });
    window.addEventListener(MATRIX_EVENT, onMatrix);
    if (!reduce && fine) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", wake, { passive: true });
    }
    return () => {
      stop();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(dec);
      window.removeEventListener(MATRIX_EVENT, onMatrix);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", wake);
    };
  }, []);

  return (
    <span ref={ref} aria-hidden className="block">
      {lines.map((l) => (
        <span
          key={l.text}
          className="hero-line hero-anim block pb-[0.04em]"
          style={{ "--line-delay": `${l.delay}ms` } as React.CSSProperties}
        >
          <span
            className={`hero-anim block whitespace-nowrap ${l.className ?? ""}`}
            style={{ animation: "maskUp 1.1s var(--ease-spring) both", animationDelay: `${l.delay}ms` }}
          >
            {l.text.split("").map((c, i) => (
              <span key={i} data-ch={c} className="inline-block">
                {c}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
