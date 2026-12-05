"use client";

import { useEffect, useRef } from "react";
import { GLYPHS } from "@/lib/matrix";

/**
 * Canvas digital rain. `intensity` 0..1 controls column density and trail length.
 * Pauses when the tab is hidden; renders a single static frame for reduced motion.
 */
export function MatrixRain({ intensity = 0.5, className }: { intensity?: number; className?: string }) {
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
    const size = 16;
    let w = 0;
    let h = 0;
    let drops: number[] = [];
    let speeds: number[] = [];
    let raf = 0;
    let last = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(w / size);
      drops = Array.from({ length: cols }, () => Math.random() * -h / size);
      speeds = Array.from({ length: cols }, () => 0.35 + Math.random() * 0.75);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (t - last < 33) return; // ~30fps is plenty and kind to batteries
      last = t;
      const k = level.current;
      ctx.fillStyle = `rgba(0, 6, 2, ${0.16 - k * 0.08})`;
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${size - 2}px "JetBrains Mono", monospace`;
      for (let i = 0; i < drops.length; i++) {
        if (Math.random() > 0.35 + k * 0.65) continue;
        const ch = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        const x = i * size;
        const y = drops[i] * size;
        const head = Math.random() < 0.08;
        ctx.fillStyle = head ? "#d9ffe4" : "#00ff66";
        ctx.globalAlpha = head ? 0.95 : 0.55 + Math.random() * 0.4;
        ctx.fillText(ch, x, y);
        ctx.globalAlpha = 1;
        drops[i] += speeds[i];
        if (y > h && Math.random() > 0.975) drops[i] = Math.random() * -20;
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
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
