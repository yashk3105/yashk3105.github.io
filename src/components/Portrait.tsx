"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { profile } from "@/data/portfolio";
import { asset } from "@/lib/site";
import { useApp } from "./Provider";

const W = 640, H = 592, STEP = 8;
/* The hero's network again, one node larger: the links now lead to a person. */
const links: Array<[string, number, number]> = [
  ["M-70 96 C40 96 20 190 96 214", -70, 96], ["M-96 300 C-20 300 10 300 80 300", -96, 300], ["M-40 478 C30 478 40 420 112 398", -40, 478],
  ["M700 70 C610 70 620 170 546 204", 700, 70], ["M728 268 C660 268 630 290 560 292", 728, 268], ["M690 452 C620 452 600 410 530 394", 690, 452],
];

/** Draws the photo as dots: brighter areas get larger dots on dark, darker areas on light. */
function drawSignal(canvas: HTMLCanvasElement, img: HTMLImageElement, theme: string) {
  const cols = W / STEP, rows = H / STEP, small = document.createElement("canvas"); small.width = cols; small.height = rows;
  const s = small.getContext("2d", { willReadFrequently: true }), c = canvas.getContext("2d"); if (!s || !c) return false;
  s.drawImage(img, 0, 0, cols, rows);
  const px = s.getImageData(0, 0, cols, rows).data, css = getComputedStyle(document.documentElement), ink = css.getPropertyValue("--ink"), accent = css.getPropertyValue("--accent");
  canvas.width = W * 2; canvas.height = H * 2; c.scale(2, 2);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = (y * cols + x) * 4, a = px[i + 3] / 255; if (a < 0.4) continue;
    const light = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255, v = theme === "light" ? 1 - light : light;
    c.fillStyle = px[i + 2] > px[i] + 8 ? accent : ink; c.globalAlpha = 0.35 + v * 0.65;
    c.beginPath(); c.arc(x * STEP + STEP / 2, y * STEP + STEP / 2, 0.8 + v * 2.9, 0, 7); c.fill();
  }
  return true;
}

export function Portrait({ className = "" }: { className?: string }) {
  const { theme } = useApp(), box = useRef<HTMLDivElement>(null), img = useRef<HTMLImageElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false), [state, setState] = useState<"photo" | "signal">("photo");

  useEffect(() => { // prepare the dots shortly before the section arrives
    const el = box.current; if (!el) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); o.disconnect(); } }, { rootMargin: "600px" }); o.observe(el); return () => o.disconnect();
  }, []);
  useEffect(() => {
    const el = box.current, i = img.current, c = canvas.current; if (!near || !el || !i || !c) return;
    let off = false, o: IntersectionObserver | undefined;
    i.decode().then(() => {
      if (off || !drawSignal(c, i, theme) || el.dataset.seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (el.getBoundingClientRect().top > innerHeight * 0.8) setState("signal"); // never hide a photo already on screen
      o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.seen = "1"; setState("photo"); o?.disconnect(); } }, { threshold: 0.45 }); o.observe(el);
    }).catch(() => { /* the plain photo stays */ });
    return () => { off = true; o?.disconnect(); };
  }, [near, theme]);

  const lens = (e: PointerEvent<HTMLDivElement>) => {
    const el = box.current!, r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`); el.style.setProperty("--y", `${e.clientY - r.top}px`); el.dataset.lens = "1";
  };
  const close = () => { delete box.current?.dataset.lens; };
  return (
    <div ref={box} data-state={state} onPointerMove={lens} onPointerDown={lens} onPointerLeave={close} onPointerUp={(e) => { if (e.pointerType !== "mouse") close(); }} onPointerCancel={close} className={`portrait relative aspect-[640/592] ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" fill="none" aria-hidden>
        {links.map(([d, x, y], i) => (
          <g key={d}><path d={d} stroke="var(--line-strong)" /><path d={d} className="pulse" stroke="var(--accent)" strokeWidth={2.5} strokeLinecap="round" pathLength={100} style={{ animationDelay: `${-i * 0.8}s` }} />
            <circle cx={x} cy={y} r={17} fill="var(--card)" stroke="var(--line-strong)" /><circle cx={x} cy={y} r={4.5} fill="var(--meta)" /></g>
        ))}
        {/* A thermocline: the water turns colder in one soft step. */}
        <defs><linearGradient id="thermocline" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="var(--disc)" /><stop offset="0.47" stopColor="color-mix(in srgb, var(--disc) 70%, var(--disc-deep))" /><stop offset="0.53" stopColor="color-mix(in srgb, var(--disc) 35%, var(--disc-deep))" /><stop offset="1" stopColor="var(--disc-deep)" /></linearGradient></defs>
        <circle cx={320} cy={300} r={240} fill="url(#thermocline)" stroke="var(--accent)" strokeOpacity={0.55} strokeWidth={1.5} />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
      <img ref={img} src={asset("/images/yash.webp")} width={W} height={H} loading="lazy" decoding="async" alt={`Portrait of ${profile.name}`} className="portrait-photo absolute inset-0 size-full select-none" draggable={false} />
      <canvas ref={canvas} aria-hidden className="portrait-signal pointer-events-none absolute inset-0 size-full" />
    </div>
  );
}

/** The brief promises 30 seconds, so the ring around the photo keeps the time. */
export function BriefPhoto() {
  return (
    <span className="relative block size-[76px] shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
      <img src={asset("/images/yash-small.webp")} width={64} height={64} alt={`Portrait of ${profile.name}`} className="absolute inset-1.5 size-16 rounded-full bg-disc" />
      <svg viewBox="0 0 76 76" className="absolute inset-0 -rotate-90" fill="none" aria-hidden><circle cx={38} cy={38} r={36.5} stroke="var(--line-strong)" strokeWidth={1.5} /><circle cx={38} cy={38} r={36.5} className="brief-ring" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" pathLength={100} /></svg>
    </span>
  );
}
