"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/utils";
import { isMatrixOn, MATRIX_EVENT } from "@/lib/matrix";
import { whenGateDone } from "@/lib/gate";

/**
 * Yash's headshot, rendered live.
 *
 * Matrix look: the portrait is made of falling code. Each cell's glyph brightness comes from the
 * photo (tone plus edges, with the grey studio background suppressed), rain streams light it up
 * as they pass, and a few glyphs flicker every frame. On arrival the rain "paints" the portrait
 * column by column; as you scroll away, the columns fall out of frame.
 *
 * Classic look: the same map rendered as a calm halftone of dots.
 *
 * Both: a lens follows the cursor (or a tap) and decodes the real photograph underneath.
 * The static layer is drawn once to an offscreen canvas, so each frame is a few hundred
 * drawImage calls at most.
 */

type Mode = "matrix" | "classic";
type Sprite = { img: HTMLCanvasElement; w: number; h: number };

const CHARS = "01010101ｱｲｳｴｵｶﾘﾅ";
const LEVELS = 10;
const ZOOM = 1.2;

export function CodePortrait({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let W = 0;
    let H = 0;
    let cols = 0;
    let rows = 0;
    let cw = 7;
    let ch = 9;
    let val = new Float32Array(0); // 0..1 brightness per cell (glyphs)
    let soft = new Float32Array(0); // gentler tone curve for the halftone
    let glyph = new Uint8Array(0);
    let mode: Mode = isMatrixOn() ? "matrix" : "classic";
    let sprites: Sprite[][] = []; // [level][char]
    let dot: Sprite | null = null;
    const base = document.createElement("canvas");
    const bctx = base.getContext("2d")!;
    const img = new Image();
    let ready = false;
    let raf = 0;
    let prev = 0;
    let visible = true;
    let started = reduce; // intro done (or skipped)
    let startAt = 0;
    let delays = new Float32Array(0);
    let falls = new Float32Array(0);
    let streams: { c: number; r: number; speed: number; len: number }[] = [];
    const lens = { x: 0, y: 0, tx: 0, ty: 0, r: 0, tr: 0, until: 0, hinted: false, touched: false };
    let cover = { sx: 0, sy: 0, sw: 1, sh: 1 };
    let fam = "ui-monospace, monospace";
    let accentRgb = "165,168,255";

    const fontFamily = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains").trim();
      return `${v ? `${v}, ` : ""}ui-monospace, monospace`;
    };
    const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

    /** Glyph sprites per brightness level (glow on the top levels only). */
    const buildSprites = () => {
      fam = fontFamily();
      const hex = css("--accent").replace("#", "");
      if (/^[0-9a-f]{6}$/i.test(hex)) accentRgb = [0, 2, 4].map((o) => parseInt(hex.slice(o, o + 2), 16)).join(",");
      const size = ch * 0.92;
      sprites = [];
      for (let l = 0; l < LEVELS; l++) {
        const b = (l + 1) / LEVELS;
        const top = l >= LEVELS - 2;
        const g = Math.round(70 + 185 * b);
        const color = top ? "#eafff1" : `rgb(${Math.round(g * 0.22)},${g},${Math.round(g * 0.46)})`;
        const row: Sprite[] = [];
        for (const chr of CHARS) {
          const pad = top ? 6 : 1;
          const w = Math.ceil(cw + pad * 2);
          const h = Math.ceil(ch + pad * 2);
          const c = document.createElement("canvas");
          c.width = Math.ceil(w * dpr);
          c.height = Math.ceil(h * dpr);
          const x = c.getContext("2d")!;
          x.scale(dpr, dpr);
          x.font = `${top ? 700 : 500} ${size}px ${fam}`;
          x.textAlign = "center";
          x.textBaseline = "middle";
          if (top) {
            x.shadowColor = "#00ff66";
            x.shadowBlur = 6;
          }
          x.fillStyle = color;
          x.fillText(chr, w / 2, h / 2 + 0.5);
          row.push({ img: c, w, h });
        }
        sprites.push(row);
      }
      // A soft glowing dot for the classic shimmer.
      const s = Math.ceil(cw * 2.4);
      const c = document.createElement("canvas");
      c.width = c.height = Math.ceil(s * dpr);
      const x = c.getContext("2d")!;
      x.scale(dpr, dpr);
      const grad = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      const a2 = css("--accent-2") || "#67e8f9";
      grad.addColorStop(0, a2);
      grad.addColorStop(1, "transparent");
      x.fillStyle = grad;
      x.fillRect(0, 0, s, s);
      dot = { img: c, w: s, h: s };
    };

    /** Sample the photo into a brightness map: tone + edges, background suppressed. */
    const sample = () => {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      // Cover the frame, zoomed in a little on the face.
      const scale = Math.max(W / iw, H / ih) * ZOOM;
      const sw = W / scale;
      const sh = H / scale;
      const clamp = (v: number, max: number) => Math.min(Math.max(0, v), max);
      cover = { sx: clamp(iw * 0.52 - sw / 2, iw - sw), sy: clamp(ih * 0.4 - sh * 0.42, ih - sh), sw, sh };
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.imageSmoothingQuality = "high";
      o.drawImage(img, cover.sx, cover.sy, cover.sw, cover.sh, 0, 0, cols, rows);
      const px = o.getImageData(0, 0, cols, rows).data;
      const n = cols * rows;
      const L = new Float32Array(n);
      const R = new Float32Array(n);
      const G = new Float32Array(n);
      const B = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        R[i] = px[i * 4] / 255;
        G[i] = px[i * 4 + 1] / 255;
        B[i] = px[i * 4 + 2] / 255;
        L[i] = 0.2126 * R[i] + 0.7152 * G[i] + 0.0722 * B[i];
      }
      // Background colour: median of the side and top borders.
      const border: number[] = [];
      for (let x = 0; x < cols; x++) border.push(x);
      for (let y = 0; y < rows; y++) border.push(y * cols, y * cols + cols - 1);
      const med = (arr: Float32Array) => {
        const v = border.map((i) => arr[i]).sort((a, b) => a - b);
        return v[v.length >> 1];
      };
      const br = med(R);
      const bg = med(G);
      const bb = med(B);
      val = new Float32Array(n);
      soft = new Float32Array(n);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const at = (xx: number, yy: number) => L[Math.min(rows - 1, Math.max(0, yy)) * cols + Math.min(cols - 1, Math.max(0, xx))];
          // Light sharpening keeps brows, eyes and mouth readable at this resolution.
          const blur = (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1)) / 4;
          const l = L[i] + (L[i] - blur) * 0.9;
          const gx = at(x + 1, y) - at(x - 1, y);
          const gy = at(x, y + 1) - at(x, y - 1);
          const edge = Math.sqrt(gx * gx + gy * gy);
          const tone = Math.pow(Math.min(1, Math.max(0, (l - 0.27) / 0.52)), 1.25);
          const d = Math.sqrt((R[i] - br) ** 2 + (G[i] - bg) ** 2 + (B[i] - bb) ** 2);
          const subject = Math.min(1, Math.max(0, (d - 0.05) / 0.1));
          val[i] = Math.min(1, (tone + edge * 0.7) * (0.08 + 0.92 * subject));
          const t2 = Math.pow(Math.min(1, Math.max(0, (l - 0.2) / 0.72)), 1.35);
          soft[i] = Math.min(1, (t2 + edge * 0.5) * (0.05 + 0.95 * subject));
        }
      }
      glyph = new Uint8Array(n);
      for (let i = 0; i < n; i++) glyph[i] = Math.random() < 0.1 ? 8 + ((Math.random() * 8) | 0) : (Math.random() * 8) | 0;
      delays = new Float32Array(cols);
      falls = new Float32Array(cols);
      for (let c = 0; c < cols; c++) {
        delays[c] = Math.random() * 0.75 + Math.abs(c / cols - 0.5) * 0.35;
        falls[c] = Math.random() * 0.55;
      }
      streams = Array.from({ length: Math.max(6, Math.round(cols / 5)) }, () => newStream(true));
    };

    const newStream = (anywhere: boolean) => ({
      c: (Math.random() * cols) | 0,
      r: anywhere ? Math.random() * rows : -Math.random() * rows * 0.5,
      speed: 9 + Math.random() * 16,
      len: 6 + ((Math.random() * 12) | 0),
    });

    const level = (v: number) => Math.min(LEVELS - 1, Math.max(0, Math.round(v * (LEVELS - 1))));

    const drawCell = (c: CanvasRenderingContext2D, i: number, v: number, x: number, y: number) => {
      const sp = sprites[level(v)][glyph[i]];
      c.drawImage(sp.img, x + (cw - sp.w) / 2, y + (ch - sp.h) / 2, sp.w, sp.h);
    };

    /** The static layer: every glyph (or dot) at its base brightness. */
    const buildBase = () => {
      base.width = Math.round(W * dpr);
      base.height = Math.round(H * dpr);
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, W, H);
      if (mode === "matrix") {
        for (let y = 0; y < rows; y++)
          for (let x = 0; x < cols; x++) {
            const i = y * cols + x;
            if (val[i] > 0.045) drawCell(bctx, i, val[i], x * cw, y * ch);
          }
      } else {
        const g = bctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, css("--accent") || "#a5a8ff");
        g.addColorStop(1, css("--accent-3") || "#c4b5fd");
        bctx.fillStyle = g;
        bctx.beginPath();
        const max = Math.min(cw, ch) * 0.56;
        for (let y = 0; y < rows; y++)
          for (let x = 0; x < cols; x++) {
            const v = soft[y * cols + x];
            if (v < 0.06) continue;
            const r = Math.max(0.6, v * max);
            const cx = x * cw + cw / 2 + (y % 2 ? cw / 2 : 0);
            const cy = y * ch + ch / 2;
            bctx.moveTo(cx + r, cy);
            bctx.arc(cx, cy, r, 0, Math.PI * 2);
          }
        bctx.fill();
      }
    };

    const resize = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cw = Math.max(5.5, Math.min(8, W / 76));
      ch = cw * (mode === "matrix" ? 1.28 : 1);
      cols = Math.floor(W / cw);
      rows = Math.floor(H / ch);
      cw = W / cols;
      ch = H / rows;
      if (!ready) return;
      buildSprites();
      sample();
      buildBase();
      frame(performance.now(), true);
    };

    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const frame = (t: number, still = false) => {
      if (!ready || !W) return;
      const dt = prev ? Math.min(0.05, (t - prev) / 1000) : 0.016;
      prev = t;
      ctx.clearRect(0, 0, W, H);

      // Scroll: columns fall away as the hero leaves.
      const p = reduce ? 0 : Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.9)));
      const intro = started && startAt ? (t - startAt) / 1000 : started ? 99 : -1;
      const colW = cw * dpr;
      const offs = new Float32Array(cols);
      if (p < 0.001 && intro > 2.2) ctx.drawImage(base, 0, 0, W, H);
      else {
        for (let c = 0; c < cols; c++) {
          // Arrival: each column is painted from the top down behind a bright head.
          const q = intro < 0 ? 0 : Math.min(1, Math.max(0, (intro - delays[c]) / 1.1));
          const front = ease(q) * H;
          const f = Math.max(0, p * 1.7 - falls[c]);
          const off = f * f * H * 1.1;
          offs[c] = off;
          const alpha = Math.max(0, 1 - f * 1.3);
          if (front <= 0 || alpha <= 0) continue;
          ctx.globalAlpha = alpha;
          ctx.drawImage(base, c * colW, 0, colW, front * dpr, c * cw, off, cw, front);
          if (q > 0 && q < 1 && mode === "matrix") {
            const r = Math.min(rows - 1, Math.floor(front / ch));
            const i = r * cols + c;
            drawCell(ctx, i, 1, c * cw, r * ch + off);
          }
        }
        ctx.globalAlpha = 1;
      }

      if (!still && !reduce && intro > 0.4) {
        // Rain streams brighten the cells they pass through.
        for (const s of streams) {
          s.r += s.speed * dt;
          const head = Math.floor(s.r);
          for (let k = 0; k < s.len; k++) {
            const r = head - k;
            if (r < 0 || r >= rows) continue;
            const i = r * cols + s.c;
            const fade = 1 - k / s.len;
            const off = offs[s.c] || 0;
            if (mode === "matrix") {
              const v = k === 0 ? 1 : Math.min(0.92, Math.max(val[i] + fade * 0.45, fade * 0.32));
              if (v < 0.06) continue;
              ctx.globalAlpha = Math.max(0, 1 - p * 1.5);
              drawCell(ctx, i, v, s.c * cw, r * ch + off);
            } else if (dot && soft[i] > 0.06) {
              ctx.globalAlpha = fade * 0.5 * Math.max(0, 1 - p * 1.5);
              ctx.drawImage(dot.img, s.c * cw + cw / 2 - dot.w / 2, r * ch + ch / 2 - dot.h / 2 + off, dot.w, dot.h);
            }
          }
          if (head - s.len > rows) Object.assign(s, newStream(false));
        }
        ctx.globalAlpha = 1;

        // Flicker: a few glyphs change each frame (baked into the static layer).
        if (mode === "matrix") {
          const n = Math.ceil(cols * rows * 0.003);
          for (let k = 0; k < n; k++) {
            const i = (Math.random() * cols * rows) | 0;
            if (val[i] <= 0.045) continue;
            glyph[i] = Math.random() < 0.1 ? 8 + ((Math.random() * 8) | 0) : (Math.random() * 8) | 0;
            const x = (i % cols) * cw;
            const y = ((i / cols) | 0) * ch;
            bctx.clearRect(x, y, cw, ch);
            drawCell(bctx, i, val[i], x, y);
          }
        }
      }

      // Lens: decode the real photo under the cursor (or the first-visit hint).
      if (lens.until && t > lens.until) {
        lens.until = 0;
        if (!lens.touched || coarse) lens.tr = 0;
      }
      const k = reduce ? 1 : Math.min(1, dt * 10);
      lens.x += (lens.tx - lens.x) * k;
      lens.y += (lens.ty - lens.y) * k;
      lens.r += (lens.tr - lens.r) * (reduce ? 1 : Math.min(1, dt * 7));
      if (lens.r > 1.5 && p < 0.6) {
        const matrix = mode === "matrix";
        ctx.save();
        ctx.beginPath();
        ctx.arc(lens.x, lens.y, lens.r, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, cover.sx, cover.sy, cover.sw, cover.sh, 0, 0, W, H);
        if (matrix) {
          // A faint scanline texture so the photo still feels like it's on a screen.
          ctx.fillStyle = "rgba(0,255,102,0.06)";
          for (let y = Math.floor((lens.y - lens.r) / 3) * 3; y < lens.y + lens.r; y += 3) ctx.fillRect(lens.x - lens.r, y, lens.r * 2, 1);
        }
        ctx.restore();
        const accent = matrix ? "0,255,102" : accentRgb;
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `rgba(${accent},0.9)`;
        ctx.beginPath();
        ctx.arc(lens.x, lens.y, lens.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([3, 7]);
        ctx.lineDashOffset = -t / 60;
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${accent},0.5)`;
        ctx.beginPath();
        ctx.arc(lens.x, lens.y, lens.r + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        // Ticks at the four compass points.
        ctx.strokeStyle = `rgba(${accent},0.85)`;
        for (let a = 0; a < 4; a++) {
          const ang = (a * Math.PI) / 2;
          const c = Math.cos(ang);
          const s = Math.sin(ang);
          ctx.beginPath();
          ctx.moveTo(lens.x + c * (lens.r + 11), lens.y + s * (lens.r + 11));
          ctx.lineTo(lens.x + c * (lens.r + 18), lens.y + s * (lens.r + 18));
          ctx.stroke();
        }
        if (lens.r > 40) {
          ctx.font = `500 10px ${fam}`;
          ctx.fillStyle = `rgba(${accent},0.9)`;
          ctx.textAlign = "left";
          ctx.fillText(matrix ? "DECODED" : "PHOTO", lens.x + lens.r * 0.72 + 8, lens.y - lens.r * 0.72 - 6);
        }
      }
    };

    const loop = (t: number) => {
      frame(t);
      raf = requestAnimationFrame(loop);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      prev = 0;
      if (reduce || !visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });

    // Face centre in the source photo, for the first-visit hint.
    const hint = () => {
      if (lens.hinted || lens.touched) return;
      lens.hinted = true;
      const fx = ((0.52 * img.naturalWidth - cover.sx) / cover.sw) * W;
      const fy = ((0.4 * img.naturalHeight - cover.sy) / cover.sh) * H;
      lens.x = lens.tx = fx;
      lens.y = lens.ty = fy;
      lens.tr = Math.min(W, H) * 0.19;
      lens.until = performance.now() + 1700;
    };

    let stopGate = () => {};
    img.decoding = "async";
    img.src = asset("/images/yash-640.webp");
    img
      .decode()
      .catch(() => new Promise<void>((r) => (img.onload = () => r())))
      .then(() => {
        ready = true;
        resize();
        stopGate = whenGateDone(() => {
          started = true;
          startAt = reduce ? 0 : performance.now();
          if (!reduce) window.setTimeout(hint, 2300);
          run();
          if (reduce) frame(performance.now(), true);
        });
        ro.observe(canvas);
        io.observe(canvas);
      });

    const setLens = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      lens.tx = e.clientX - r.left;
      lens.ty = e.clientY - r.top;
      if (lens.r < 2) {
        lens.x = lens.tx;
        lens.y = lens.ty;
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      lens.touched = true;
      lens.until = 0;
      setLens(e);
      lens.tr = Math.min(W, H) * 0.2;
      if (reduce) frame(performance.now(), true);
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      lens.tr = 0;
      if (reduce) frame(performance.now(), true);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      lens.touched = true;
      setLens(e);
      lens.x = lens.tx;
      lens.y = lens.ty;
      lens.tr = Math.min(W, H) * 0.24;
      lens.until = performance.now() + 2600;
      if (reduce) frame(performance.now(), true);
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    document.addEventListener("visibilitychange", run);

    // Re-render when the look changes (Matrix <-> classic, or the theme).
    const restyle = () => {
      const next: Mode = isMatrixOn() ? "matrix" : "classic";
      const changed = next !== mode;
      mode = next;
      if (!ready) return;
      if (changed) return resize(); // the grid differs per look
      buildSprites();
      buildBase();
      frame(performance.now(), true);
    };
    window.addEventListener(MATRIX_EVENT, restyle);
    const mo = new MutationObserver(restyle);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      cancelAnimationFrame(raf);
      stopGate();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener(MATRIX_EVENT, restyle);
      document.removeEventListener("visibilitychange", run);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Portrait of Yash Khairnar, drawn in code. Move over it to reveal the photo."
      className={`block h-full w-full touch-pan-y ${className}`}
    />
  );
}
