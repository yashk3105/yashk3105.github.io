import Link from "next/link";
import { ArrowDown, ArrowUpRight, FileText, MapPin } from "lucide-react";
import { getLink, site } from "@/data/site";
import { asset } from "@/lib/utils";
import { CodePortrait } from "./CodePortrait";
import { ReactiveName } from "./ReactiveName";
import { TypingBubble } from "./TypingBubble";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { Magnetic } from "@/components/ui/Magnetic";
import { metrics } from "@/content/profile";
import { visible } from "@/lib/visibility";

/** Entrance: transform only, so text paints immediately. Paused while the pill gate is open. */
const rise = (ms: number) => ({ animation: "heroIn 1.1s var(--ease-spring) both", animationDelay: `${ms}ms` });

export function Hero() {
  const resume = getLink("resume");
  const pick = ["analyst-efficiency", "budget-reallocation", "daily-visitors"];
  const stats = visible(metrics)
    .filter((m) => pick.includes(m.id))
    .sort((a, b) => pick.indexOf(a.id) - pick.indexOf(b.id));
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(50% 50% at 78% 40%, var(--glow), transparent 70%), radial-gradient(40% 40% at 8% 92%, color-mix(in oklab, var(--warm) 9%, transparent), transparent 70%)",
        }}
        aria-hidden
      />

      <div className="mx-auto grid min-h-[100svh] max-w-7xl grid-cols-1 content-center gap-y-6 px-5 pb-12 pt-24 sm:px-8 md:grid-cols-12 md:gap-x-6 md:pb-14 md:pt-28">
        {/* Portrait */}
        <div className="relative md:col-span-5 md:col-start-8 md:row-start-1 md:self-center">
          <div className="hero-portrait relative mx-auto aspect-[5/6] w-full max-w-[min(100%,calc(42svh*5/6))] md:max-w-none">
            <CodePortrait className="portrait-mask absolute inset-0" />
            {/* HUD */}
            <div aria-hidden className="hero-anim pointer-events-none absolute inset-0" style={rise(500)}>
              <span className="hud-corner left-0 top-0 border-l border-t" />
              <span className="hud-corner right-0 top-0 border-r border-t" />
              <span className="hud-corner bottom-0 left-0 border-b border-l" />
              <span className="hud-corner bottom-0 right-0 border-b border-r" />
              <span className="absolute left-4 top-3 font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                <span className="matrix:hidden">Portrait</span>
                <span className="hidden matrix:inline">subject: yash_khairnar</span>
              </span>
              <span className="absolute right-4 top-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                <span className="h-1.5 w-1.5 rounded-full bg-ok shadow-[0_0_8px_var(--ok)]" />
                live
              </span>
              <span className="absolute bottom-3 right-4 font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                <span className="pointer-coarse:hidden">Hover to decode</span>
                <span className="hidden pointer-coarse:inline">Tap to decode</span>
              </span>
            </div>
          </div>
        </div>

        {/* Words */}
        <div className="relative z-10 md:col-span-7 md:col-start-1 md:row-start-1 md:mt-0 md:self-center">
          <p
            className="hero-anim mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.06em] text-subtle sm:text-xs sm:tracking-[0.14em]"
            style={rise(80)}
          >
            <span className="inline-flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-ok" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
              </span>
              {site.organization}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3 w-3" aria-hidden />
              {site.location}
            </span>
            <span className="inline-flex basis-full flex-wrap items-center gap-x-2 gap-y-1 whitespace-nowrap text-fg/80 sm:basis-auto">
              <span>5+ yrs</span>
              <span className="text-accent" aria-hidden>
                ·
              </span>
              {site.domains.map((d, i) => (
                <span key={d} className="inline-flex items-center gap-2 whitespace-nowrap">
                  {i > 0 && (
                    <span className="text-accent" aria-hidden>
                      |
                    </span>
                  )}
                  {d}
                </span>
              ))}
            </span>
          </p>

          <h1 id="hero-title" className="t-display hero-name relative select-none">
            <span className="sr-only">
              {site.name}, {site.title}
            </span>
            <ReactiveName
              lines={[
                { text: "Yash", delay: 120 },
                { text: "Khairnar", className: "t-outline", delay: 230 },
              ]}
            />
          </h1>

          <div className="hero-anim" style={rise(360)}>
            <p className="mt-6 font-display text-xl font-semibold tracking-tight sm:text-2xl">
              Technical Lead <span className="text-accent">|</span> AI Engineer <span className="text-accent">|</span> Forward
              Deployed Engineer
            </p>
            <p className="t-lead mt-3 max-w-xl">
              I engineer intelligent systems that turn <span className="text-gradient font-medium">complex enterprise problems</span>{" "}
              into reliable, scalable software.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Link
                  href="/#projects"
                  className="group inline-flex items-center gap-2 rounded-full bg-fg px-7 py-3.5 text-sm font-semibold text-bg shadow-[0_10px_40px_-10px_var(--glow)] transition-shadow hover:shadow-[0_14px_50px_-8px_var(--glow)]"
                >
                  Explore my work
                  <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden />
                </Link>
              </Magnetic>
              <Magnetic>
                {resume ? (
                  <a
                    href={asset(resume.href!)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold transition-colors hover:bg-surface-2"
                  >
                    <FileText className="h-4 w-4" aria-hidden />
                    View résumé
                  </a>
                ) : (
                  <Link
                    href="/#contact"
                    className="glass inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold transition-colors hover:bg-surface-2"
                  >
                    Let&apos;s connect
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </Link>
                )}
              </Magnetic>
              <SocialLinks ids={["linkedin", "email"]} />
            </div>
          </div>

          {stats.length > 0 && (
            <dl className="hero-anim mt-10 hidden max-w-xl grid-cols-3 gap-6 border-t border-line pt-6 md:grid" style={rise(480)}>
              {stats.map((m) => (
                <div key={m.id}>
                  <dt className="sr-only">{m.label}</dt>
                  <dd>
                    <span className="condensed block text-4xl leading-none text-fg matrix:[text-shadow:0_0_14px_rgb(0_255_102/0.45)]">
                      {m.prefix}
                      {m.value.toLocaleString("en-US")}
                      {m.suffix}
                    </span>
                    <span aria-hidden className="mt-1.5 block font-mono text-[11px] uppercase tracking-[0.08em] text-subtle">
                      {m.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Terminal, tucked against the portrait */}
        <div className="relative z-10 md:col-span-4 md:col-start-8 md:row-start-1 md:mb-4 md:self-end md:-translate-x-[38%]">
          <div className="hero-anim" style={rise(620)}>
            <TypingBubble className="floaty w-full md:w-[330px]" />
          </div>
        </div>
      </div>

      <a
        href="#about"
        aria-label="Scroll to the overview"
        className="scroll-cue absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-subtle md:flex"
      >
        Scroll
        <span aria-hidden className="scroll-line" />
      </a>
    </section>
  );
}
