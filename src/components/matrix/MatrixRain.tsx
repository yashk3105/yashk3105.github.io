"use client";

import { useEffect, useRef } from "react";

/** Words that occasionally run down a column, brighter than the binary around them. */
const WORDS = ["HEALTHCARE", "AGENTIC AI", "FINANCE", "IBM", "YASH", "LANGCHAIN", "SNOWFLAKE", "BEDROCK"];

/**
 * Binary digital rain with a few twists:
 * - mostly 1s and 0s, with rare columns that spell a word (domains, tools, the name);
 * - the rain parts around the cursor like it's dodging (`interactive`);
 * - a click triggers "bullet time": the rain slows almost to a stop, with a ripple, then recovers.
 * `intensity` 0..1 sets density. Pauses when hidden; one static frame for reduced motion.
 */
export function MatrixRain({
  intensity = 0.5,
  interactive = false,
  className,
}: {
  intensity?: number;
  interactive?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const level = useRef(intensity);
  useEffect(() => {
    level.current = intensity;
  }, [intensity]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = 18;
    let w = 0;
    let h = 0;
    type Col = { y: number; speed: number; word: string | null; wi: number };
    let cols: Col[] = [];
    let raf = 0;
    let last = 0;
    const pointer = { x: -9999, y: -9999 };
    let timeScale = 1;
    let bulletUntil = 0;
    const ripples: Array<{ x: number; y: number; t: number }> = [];

    const newCol = (startAbove = true): Col => ({
      y: startAbove ? Math.random() * -h / size : Math.random() * (h / size),
      speed: 0.3 + Math.random() * 0.7,
      word: Math.random() < 0.06 ? WORDS[(Math.random() * WORDS.length) | 0] : null,
      wi: 0,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Array.from({ length: Math.ceil(w / size) }, () => newCol(true));
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (t - last < 33) return;
      last = t;
      const k = level.current;
      // Bullet time eases back to full speed.
      const target = t < bulletUntil ? 0.08 : 1;
      timeScale += (target - timeScale) * 0.08;

      ctx.fillStyle = `rgba(0, 6, 2, ${(0.14 - k * 0.07) * (0.4 + timeScale * 0.6)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.font = `600 ${size - 4}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";

      for (let i = 0; i < cols.length; i++) {
        const c = cols[i];
        if (Math.random() > 0.4 + k * 0.6) continue;
        const x = i * size + size / 2;
        const y = c.y * size;

        // Dodge: skip glyphs inside the cursor's radius, brighten the rim.
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const d = Math.hypot(dx, dy);
        const R = 90;
        if (d < R) {
          c.y += c.speed * timeScale;
          continue;
        }
        const rim = d < R + 40;

        let ch: string;
        let isWord = false;
        if (c.word) {
          ch = c.word[c.wi % c.word.length];
          isWord = true;
          c.wi++;
          if (c.wi >= c.word.length) c.word = null;
          if (ch === " ") ch = "·";
        } else {
          ch = Math.random() < 0.5 ? "0" : "1";
        }

        const head = !isWord && Math.random() < 0.06;
        ctx.fillStyle = isWord ? "#eaffef" : head || rim ? "#c9ffd9" : "#00ff66";
        ctx.globalAlpha = isWord ? 1 : rim ? 0.95 : 0.45 + Math.random() * 0.45;
        if (isWord) {
          ctx.shadowColor = "#00ff66";
          ctx.shadowBlur = 12;
        }
        ctx.fillText(ch, x, y);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;

        c.y += c.speed * timeScale;
        if (y > h && Math.random() > 0.97) cols[i] = newCol(true);
      }

      // Bullet-time ripples.
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        const age = (t - rp.t) / 1000;
        if (age > 1.2) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(0, 255, 102, ${0.5 * (1 - age / 1.2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, 20 + age * 260, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    resize();
    if (reduce) {
      for (let n = 0; n < 60; n++) frame(n * 40);
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(frame);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", onVis);

    const fine = window.matchMedia("(pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };
    const onDown = (e: PointerEvent) => {
      // Bullet time only for clicks on empty space, not on buttons or links.
      if ((e.target as HTMLElement | null)?.closest("a, button, input, textarea, select, [role='button']")) return;
      const r = canvas.getBoundingClientRect();
      bulletUntil = performance.now() + 1400;
      ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() });
    };
    if (interactive && !reduce) {
      if (fine) window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      window.addEventListener("pointerdown", onDown, { passive: true });
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [interactive]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
