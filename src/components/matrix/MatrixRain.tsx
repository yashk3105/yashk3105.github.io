"use client";

import { useEffect, useRef } from "react";

/** Words that occasionally ride a near stream. */
const WORDS = ["HEALTHCARE", "AGENTIC AI", "FINANCE", "IBM", "YASH", "LANGCHAIN", "SNOWFLAKE", "BEDROCK"];

/**
 * "Depth-of-field" binary rain.
 *
 * Three parallax layers on one canvas: a far layer that is small, slow and blurred, a mid
 * layer, and a sharp near layer. Glyphs are pre-rendered sprites (glow and blur baked in), so
 * each frame is only drawImage calls and stays smooth. Each stream is
 * a soft light streak with a glowing head digit and a few digits along its tail, moving
 * continuously with delta-time so it glides instead of stepping.
 *
 * Interactive extras (desktop): a focus lens follows the cursor, magnifying and brightening the
 * digits under it, the way a camera pulls focus; a click on empty space triggers "bullet time"
 * (everything eases to a near stop, then recovers) with a ripple.
 */
type Layer = {
  depth: number; // 0 far .. 1 near
  size: number;
  speed: [number, number];
  gap: number; // column spacing, px
  share: number; // fraction of columns that carry a stream
  blur: number; // CSS blur, px
  opacity: number;
};

const LAYERS: Layer[] = [
  { depth: 0, size: 11, speed: [26, 46], gap: 22, share: 0.55, blur: 2.2, opacity: 0.35 },
  { depth: 0.5, size: 14, speed: [55, 90], gap: 34, share: 0.45, blur: 0.6, opacity: 0.6 },
  { depth: 1, size: 18, speed: [95, 150], gap: 64, share: 0.35, blur: 0, opacity: 1 },
];

type Stream = {
  x: number;
  y: number;
  speed: number;
  len: number; // tail length, px
  digits: string[]; // along the tail, spaced by size*1.6
  word: string | null;
};

type Sprite = { img: HTMLCanvasElement; w: number; h: number };

/** Pre-render a glyph once (with glow and blur baked in) so each frame is just drawImage. */
function makeSprite(ch: string, size: number, color: string, glow: number, blur: number, weight: number, dpr: number): Sprite {
  const pad = Math.ceil(glow + blur * 2 + 2);
  const cw = Math.ceil(size * 0.75) + pad * 2;
  const chh = Math.ceil(size * 1.2) + pad * 2;
  const c = document.createElement("canvas");
  c.width = Math.ceil(cw * dpr);
  c.height = Math.ceil(chh * dpr);
  const x = c.getContext("2d")!;
  x.scale(dpr, dpr);
  if (blur) x.filter = `blur(${blur}px)`;
  x.font = `${weight} ${size}px "JetBrains Mono", ui-monospace, monospace`;
  x.textAlign = "center";
  x.textBaseline = "middle";
  if (glow) {
    x.shadowColor = "#00ff66";
    x.shadowBlur = glow;
  }
  x.fillStyle = color;
  x.fillText(ch, cw / 2, chh / 2);
  return { img: c, w: cw, h: chh };
}

/** A soft vertical light streak, stretched to each tail's length. */
function makeTail(alpha: number, blur: number, dpr: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  const W = 8;
  const H = 256;
  c.width = W * dpr;
  c.height = H * dpr;
  const x = c.getContext("2d")!;
  x.scale(dpr, dpr);
  if (blur) x.filter = `blur(${blur}px)`;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(0,255,102,0)");
  g.addColorStop(1, `rgba(0,255,102,${alpha})`);
  x.fillStyle = g;
  x.fillRect(W / 2 - 0.75, 0, 1.5, H);
  return c;
}

const CHARS = "01ABCDEFGHIJKLMNOPQRSTUVWXYZ·";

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
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let streams: Stream[][] = [];
    let raf = 0;
    let prev = 0;
    const pointer = { x: -9999, y: -9999, sx: -9999, sy: -9999, on: 0 };
    let timeScale = 1;
    let bulletUntil = 0;
    const ripples: Array<{ x: number; y: number; t: number }> = [];
    const bit = () => (Math.random() < 0.5 ? "0" : "1");
    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    // Sprite atlas per layer: body (green), head (white with glow).
    const atlas = LAYERS.map((L) => {
      const body: Record<string, Sprite> = {};
      const head: Record<string, Sprite> = {};
      for (const ch of CHARS) {
        body[ch] = makeSprite(ch, L.size, "#3dff8b", L.depth === 1 ? 3 : 0, L.blur, 500, dpr);
        head[ch] = makeSprite(ch, L.size, "#eafff1", 10, L.blur, 700, dpr);
      }
      return { body, head, tail: makeTail(0.22 + L.depth * 0.18, L.blur, dpr) };
    });

    const makeStream = (L: Layer, x: number, anywhere: boolean): Stream => {
      const word = L.depth === 1 && Math.random() < 0.18 ? WORDS[(Math.random() * WORDS.length) | 0] : null;
      const step = L.size * 1.6;
      const count = word ? word.length : 4 + ((Math.random() * 7) | 0);
      const len = count * step;
      return {
        x,
        y: anywhere ? rand(-len, h + len) : rand(-h * 0.5, -len * 0.2),
        speed: rand(L.speed[0], L.speed[1]) * (coarse ? 0.85 : 1),
        len,
        digits: word ? word.replace(/ /g, "·").split("").reverse() : Array.from({ length: count }, bit),
        word,
      };
    };

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      streams = LAYERS.map((L) => {
        const out: Stream[] = [];
        const share = L.share * (0.5 + level.current);
        for (let x = L.gap / 2 + Math.random() * L.gap; x < w; x += L.gap) {
          if (Math.random() < share) out.push(makeStream(L, x + rand(-L.gap * 0.2, L.gap * 0.2), true));
        }
        return out;
      });
    };

    const LENS = 140;

    const draw = (t: number) => {
      const dt = prev ? Math.min(0.05, (t - prev) / 1000) : 0.016;
      prev = t;
      timeScale += ((t < bulletUntil ? 0.05 : 1) - timeScale) * Math.min(1, dt * 3.5);
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 9);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 9);
      pointer.on += ((pointer.x > -9000 ? 1 : 0) - pointer.on) * Math.min(1, dt * 5);

      ctx.clearRect(0, 0, w, h);
      LAYERS.forEach((L, li) => {
        const A = atlas[li];
        const step = L.size * 1.6;
        for (const s of streams[li]) {
          s.y += s.speed * dt * timeScale;
          if (!s.word && Math.random() < 0.04 * timeScale) s.digits[(Math.random() * s.digits.length) | 0] = bit();
          const top = s.y - s.len;
          ctx.globalAlpha = L.opacity;
          ctx.drawImage(A.tail, s.x - 4, top, 8, s.len);

          for (let i = 0; i < s.digits.length; i++) {
            const gy = s.y - i * step;
            if (gy < -step || gy > h + step) continue;
            let scale = 1;
            let lift = 0;
            if (L.depth > 0 && pointer.on > 0.01) {
              const dx = s.x - pointer.sx;
              const dy = gy - pointer.sy;
              if (dx * dx + dy * dy < LENS * LENS) {
                const f = (1 - Math.sqrt(dx * dx + dy * dy) / LENS) ** 2 * pointer.on;
                scale = 1 + f * (0.4 + L.depth * 0.5);
                lift = f;
              }
            }
            const head = i === 0;
            const bright = head || !!s.word || lift > 0.35;
            const sp = (bright ? A.head : A.body)[s.digits[i]] ?? A.body["0"];
            const fade = 1 - i / s.digits.length;
            const a = head ? 1 : s.word ? 0.85 : 0.25 + fade * 0.55;
            ctx.globalAlpha = Math.min(1, a + lift * 0.5) * L.opacity;
            const dw = sp.w * scale;
            const dh = sp.h * scale;
            ctx.drawImage(sp.img, s.x - dw / 2, gy - dh / 2, dw, dh);
          }
          if (top > h) Object.assign(s, makeStream(L, s.x, false));
        }
      });
      ctx.globalAlpha = 1;

      if (pointer.on > 0.02) {
        ctx.strokeStyle = `rgba(0,255,102,${0.12 * pointer.on})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pointer.sx, pointer.sy, LENS * 0.92, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        const age = (t - rp.t) / 1000;
        if (age > 1.6) {
          ripples.splice(r, 1);
          continue;
        }
        const e = 1 - (1 - age / 1.6) ** 3;
        ctx.strokeStyle = `rgba(0,255,102,${0.5 * (1 - age / 1.6)})`;
        ctx.lineWidth = 1.2;
        for (const k of [0, 0.18]) {
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, 12 + Math.max(0, e - k) * 360, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    resize();
    if (reduce) draw(16);
    else raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(16);
    });
    ro.observe(canvas);
    const onVis = () => {
      cancelAnimationFrame(raf);
      prev = 0;
      if (!document.hidden && !reduce) raf = requestAnimationFrame(loop);
    };
    document.addEventListener("visibilitychange", onVis);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      if (pointer.sx < -9000) {
        pointer.sx = pointer.x;
        pointer.sy = pointer.y;
      }
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.closest("a, button, input, textarea, select, [role='button'], [role='radio']")) return;
      const r = canvas.getBoundingClientRect();
      bulletUntil = performance.now() + 1600;
      ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() });
    };
    if (interactive && !reduce) {
      if (!coarse) window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("pointerdown", onDown, { passive: true });
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [interactive]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
