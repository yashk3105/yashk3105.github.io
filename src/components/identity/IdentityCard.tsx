"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { site } from "@/data/site";
import { competencies } from "@/content/profile";
import { asset, formatDuration, monthsSince } from "@/lib/utils";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { useClientValue } from "@/hooks/useClientValue";

function TotalYears() {
  const label = useClientValue(() => `${Math.floor(monthsSince(site.careerStart) / 12)}+ years`, "5+ years");
  return <span>{label}</span>;
}

function Tenure() {
  const label = useClientValue(() => formatDuration(monthsSince(site.currentRoleStart)), "3+ yrs");
  return <span>{label}</span>;
}

/**
 * An engineering badge hanging from a lanyard. Drag it to swing it (spring physics),
 * click / tap / press the button to flip it. Physics is disabled under reduced motion.
 */
export function IdentityCard() {
  const [flipped, setFlipped] = useState(false);
  const swing = useRef<HTMLDivElement>(null);
  const phys = useRef({ a: 0, v: 0, drag: false, startX: 0, startA: 0, moved: false, lastY: 0 });

  useEffect(() => {
    const el = swing.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const p = phys.current;
    let raf = 0;
    let last = performance.now();
    p.lastY = window.scrollY;
    p.a = -14; // entrance swing
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      if (!p.drag) {
        const acc = -42 * p.a - 3.2 * p.v;
        p.v += acc * dt;
        p.a += p.v * dt;
      }
      el.style.transform = `rotate(${p.a.toFixed(3)}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onScroll = () => {
      const dy = window.scrollY - p.lastY;
      p.lastY = window.scrollY;
      p.v += Math.max(-40, Math.min(40, dy * 0.6));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a,button")) return;
    const p = phys.current;
    p.drag = true;
    p.moved = false;
    p.startX = e.clientX;
    p.startA = p.a;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const p = phys.current;
    if (!p.drag) return;
    const dx = e.clientX - p.startX;
    if (Math.abs(dx) > 4) p.moved = true;
    const next = Math.max(-35, Math.min(35, p.startA + dx * 0.18));
    p.v = (next - p.a) * 30;
    p.a = next;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const p = phys.current;
    if (!p.drag) return;
    p.drag = false;
    if (!p.moved && !(e.target as HTMLElement).closest("a,button")) setFlipped((f) => !f);
  };

  const face =
    "id-face flip-face absolute inset-0 flex flex-col overflow-hidden rounded-[22px] bg-[var(--card-bg)] p-6 text-[var(--card-fg)] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.65)]";

  return (
    <div className="relative mx-auto w-full max-w-[360px] pt-[110px]">
      <div className="absolute left-1/2 top-0 h-3 w-16 -translate-x-1/2 rounded-full bg-[var(--border-strong)]" aria-hidden />
      <div ref={swing} className="relative will-change-transform" style={{ transformOrigin: "50% -110px" }}>
        <svg className="absolute -top-[110px] left-1/2 h-[118px] w-10 -translate-x-1/2" viewBox="0 0 40 118" aria-hidden>
          <path d="M20 0 L20 100" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round" opacity="0.9" />
          <path d="M20 0 L20 100" stroke="var(--bg)" strokeWidth="1" strokeDasharray="2 6" opacity="0.6" />
          <rect x="8" y="98" width="24" height="16" rx="3" fill="var(--surface-2)" stroke="var(--border-strong)" />
        </svg>

        <div className="flip-scene">
          <div
            className="flip-inner relative h-[560px] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing sm:h-auto sm:aspect-[5/7.4]"
            data-flipped={flipped}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (phys.current.drag = false)}
          >
            {/* FRONT */}
            <div className={face} aria-hidden={flipped} inert={flipped}>
              <div className="flex items-center justify-between text-xs font-medium text-[var(--card-muted)]">
                <span>Engineer ID</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  {site.organization}
                </span>
              </div>

              <div className="id-photo relative mt-5 grid h-40 w-32 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#4f46e5] via-[#7c3aed] to-[#c2410c] shadow-[0_10px_30px_-12px_rgba(49,46,129,0.6)]">
                {site.headshot ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset(`${site.headshot}-320.webp`)}
                    srcSet={`${asset(`${site.headshot}-320.webp`)} 1x, ${asset(`${site.headshot}-640.webp`)} 2x`}
                    alt={`Portrait of ${site.name}`}
                    width={128}
                    height={160}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="condensed text-5xl text-white">{site.initials}</span>
                )}
              </div>

              <p className="condensed mt-5 text-[2.6rem] uppercase leading-[0.9]">
                Yash
                <br />
                Khairnar
              </p>
              <p className="mt-2 text-[13px] font-semibold leading-snug text-[var(--card-accent)]">{site.title}</p>

              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-[13px]">
                <div>
                  <dt className="text-[var(--card-muted)]">Based in</dt>
                  <dd className="font-semibold">{site.location}</dd>
                </div>
                <div>
                  <dt className="text-[var(--card-muted)]">At IBM</dt>
                  <dd className="font-semibold">
                    <Tenure />
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[var(--card-muted)]">Experience</dt>
                  <dd className="font-semibold">
                    <TotalYears /> in {site.domains.join(" | ")}
                  </dd>
                </div>
              </dl>

              <div className="mt-auto flex items-end justify-between pt-5">
                <svg viewBox="0 0 150 28" className="h-7 w-40 text-[var(--card-fg)]" aria-hidden>
                  {Array.from({ length: 46 }).map((_, i) => (
                    <rect key={i} x={i * 3.2} y={0} width={(i * 7) % 3 === 0 ? 2 : 1} height={28} fill="currentColor" />
                  ))}
                </svg>
                <span className="text-[11px] text-[var(--card-muted)]">Tap to flip</span>
              </div>
            </div>

            {/* BACK */}
            <div className={`${face} flip-back`} aria-hidden={!flipped} inert={!flipped}>
              <span className="text-xs font-medium text-[var(--card-muted)]">Summary</span>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--card-body)]">
                Technical lead, AI engineer and forward deployed engineer at IBM, with 5+ years across healthcare, agentic AI and
                finance. I connect software architecture, data engineering and applied AI into systems that are
                auditable and built for production.
              </p>
              <p className="mt-5 text-xs font-medium text-[var(--card-muted)]">Core competencies</p>
              <ul className="mt-2 space-y-1.5 text-sm font-medium">
                {competencies.map((c) => (
                  <li key={c.id} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--card-accent)]" aria-hidden />
                    {c.title}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-5 [&_a]:border-[var(--card-line)] [&_a]:bg-white [&_a]:text-[var(--card-body)]">
                <SocialLinks size="sm" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-pressed={flipped}
          className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-muted transition-colors hover:text-fg"
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden />
          {flipped ? "Show front" : "Flip card"}
        </button>
      </div>
    </div>
  );
}
