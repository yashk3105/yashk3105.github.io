"use client";

import { useEffect, useRef } from "react";

/**
 * A layered "intelligent system" graph drawn on canvas: sources → processing → AI →
 * review → outcomes. Packets travel along edges; nodes near the cursor light up and
 * the graph shifts subtly with the pointer (desktop only). Static under reduced motion.
 */
interface N {
  x: number;
  y: number;
  layer: number;
  r: number;
}

const LAYERS = [3, 4, 3, 4, 2];

function buildGraph(w: number, h: number) {
  const nodes: N[] = [];
  const padX = w * 0.08;
  const padY = h * 0.14;
  LAYERS.forEach((count, li) => {
    const x = padX + ((w - padX * 2) * li) / (LAYERS.length - 1);
    for (let i = 0; i < count; i++) {
      const y = padY + ((h - padY * 2) * (i + 0.5)) / count + (li % 2 ? 10 : -10);
      nodes.push({ x, y, layer: li, r: li === 2 ? 5 : 3.5 });
    }
  });
  const edges: Array<[number, number]> = [];
  // Deterministic connections between adjacent layers.
  for (let a = 0; a < nodes.length; a++) {
    for (let b = 0; b < nodes.length; b++) {
      if (nodes[b].layer !== nodes[a].layer + 1) continue;
      if ((a * 7 + b * 3) % 3 !== 0 && Math.abs(nodes[a].y - nodes[b].y) > h * 0.32) continue;
      edges.push([a, b]);
    }
  }
  return { nodes, edges };
}

export function SystemGraph({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let graph = buildGraph(1, 1);
    const pointer = { x: -9999, y: -9999, tx: 0, ty: 0, ox: 0, oy: 0 };
    let raf = 0;
    let running = true;
    const t0 = performance.now();

    const css = () => {
      const s = getComputedStyle(document.documentElement);
      return {
        accent: s.getPropertyValue("--accent").trim() || "#5b9dff",
        accent2: s.getPropertyValue("--accent-2").trim() || "#22d3ee",
        line: s.getPropertyValue("--border-strong").trim() || "rgba(148,163,184,.2)",
        fg: s.getPropertyValue("--fg-subtle").trim() || "#8590a5",
      };
    };
    let colors = css();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      graph = buildGraph(w, h);
      if (reduce) draw(0);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      pointer.ox += (pointer.tx - pointer.ox) * 0.06;
      pointer.oy += (pointer.ty - pointer.oy) * 0.06;
      const { nodes, edges } = graph;
      const pos = nodes.map((n) => {
        const depth = 0.4 + n.layer * 0.15;
        return { x: n.x + pointer.ox * depth, y: n.y + pointer.oy * depth };
      });

      // edges
      ctx.lineWidth = 1;
      for (const [a, b] of edges) {
        ctx.strokeStyle = colors.line;
        ctx.beginPath();
        ctx.moveTo(pos[a].x, pos[a].y);
        const mx = (pos[a].x + pos[b].x) / 2;
        ctx.bezierCurveTo(mx, pos[a].y, mx, pos[b].y, pos[b].x, pos[b].y);
        ctx.stroke();
      }

      // packets
      if (!reduce) {
        edges.forEach(([a, b], i) => {
          if (i % 2) return;
          const p = ((time / 2600 + i * 0.137) % 1 + 1) % 1;
          const mx = (pos[a].x + pos[b].x) / 2;
          const u = 1 - p;
          const x = u * u * u * pos[a].x + 3 * u * u * p * mx + 3 * u * p * p * mx + p * p * p * pos[b].x;
          const y = u * u * u * pos[a].y + 3 * u * u * p * pos[a].y + 3 * u * p * p * pos[b].y + p * p * p * pos[b].y;
          ctx.fillStyle = i % 3 ? colors.accent : colors.accent2;
          ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9;
          ctx.beginPath();
          ctx.arc(x, y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      // nodes
      nodes.forEach((n, i) => {
        const d = Math.hypot(pos[i].x - pointer.x, pos[i].y - pointer.y);
        const near = Math.max(0, 1 - d / 160);
        if (near > 0) {
          ctx.fillStyle = colors.accent;
          ctx.globalAlpha = near * 0.18;
          ctx.beginPath();
          ctx.arc(pos[i].x, pos[i].y, n.r + 14 * near, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.55 + near * 0.45;
        ctx.fillStyle = n.layer === 2 ? colors.accent : near > 0.2 ? colors.accent2 : colors.fg;
        ctx.beginPath();
        ctx.arc(pos[i].x, pos[i].y, n.r + near * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });
    };

    const loop = (now: number) => {
      if (!running) return;
      draw(now - t0);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * -18;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * -12;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
      pointer.tx = pointer.ty = 0;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const mo = new MutationObserver(() => {
      colors = css();
      if (reduce) draw(0);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let io: IntersectionObserver | null = null;
    if (!reduce) {
      io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !running) {
          running = true;
          raf = requestAnimationFrame(loop);
        } else if (!e.isIntersecting) {
          running = false;
          cancelAnimationFrame(raf);
        }
      });
      io.observe(canvas);
      raf = requestAnimationFrame(loop);
      if (finePointer) {
        window.addEventListener("pointermove", onMove, { passive: true });
        canvas.addEventListener("pointerleave", onLeave);
      }
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      io?.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
