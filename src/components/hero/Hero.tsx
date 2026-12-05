import { DecodeText } from "@/components/matrix/DecodeText";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, FileText, MapPin } from "lucide-react";
import { getLink, site } from "@/data/site";
import { asset } from "@/lib/utils";
import { HeroScene } from "./HeroScene";
import { TypingBubble } from "./TypingBubble";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { metrics } from "@/content/profile";
import { visible } from "@/lib/visibility";

const rise = (ms: number, name = "heroIn") => ({
  animation: `${name} 1.1s var(--ease-spring) both`,
  animationDelay: `calc(var(--intro-delay, 0s) + ${ms}ms)`,
});

export function Hero() {
  const resume = getLink("resume");
  const pick = ["analyst-efficiency", "budget-reallocation", "daily-visitors"];
  const stats = visible(metrics).filter((m) => pick.includes(m.id)).sort((a, b) => pick.indexOf(a.id) - pick.indexOf(b.id));
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate min-h-[100svh] overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(60% 50% at 72% 42%, var(--glow), transparent 70%), radial-gradient(40% 40% at 10% 90%, color-mix(in oklab, var(--warm) 10%, transparent), transparent 70%)",
        }}
        aria-hidden
      />

      {/* 3D scene */}
      <HeroScene className="absolute inset-x-0 top-[22%] -z-10 h-[56%] md:inset-y-0 md:left-auto md:right-0 md:top-0 md:h-full md:w-[60%]" />

      <div className="mx-auto flex min-h-[100svh] max-w-7xl flex-col px-5 pb-10 pt-28 sm:px-8 md:pt-32">
        <h1 id="hero-title" className="t-display pointer-events-none relative select-none">
          <span className="sr-only">
            {site.name}, {site.title}
          </span>
          <span aria-hidden className="block overflow-hidden">
            <span className="block" style={rise(150, "maskUp")}><DecodeText text="Yash" className="pointer-events-auto" /></span>
          </span>
          <span aria-hidden className="block overflow-hidden">
            <span className="t-outline block" style={rise(260, "maskUp")}><DecodeText text="Khairnar" className="pointer-events-auto" /></span>
          </span>
        </h1>

        <TypingBubble className="floaty mt-6 max-w-sm self-end md:absolute md:right-[8%] md:top-[18%] md:mt-0 md:w-[340px]" />

        <div className="mt-auto pt-10">
          <div style={rise(380)}>
            <p className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.06em] text-subtle sm:text-xs sm:tracking-[0.14em]">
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
                <span className="text-accent" aria-hidden>·</span>
                {site.domains.map((d, i) => (
                  <span key={d} className="inline-flex items-center gap-2 whitespace-nowrap">
                    {i > 0 && <span className="text-accent" aria-hidden>|</span>}
                    {d}
                  </span>
                ))}
              </span>
            </p>
            <p className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
              Technical Lead <span className="text-accent">|</span> AI Engineer <span className="text-accent">|</span> Forward
              Deployed Engineer
            </p>
            <p className="t-lead mt-3 max-w-xl">
              I engineer intelligent systems that turn <span className="text-gradient font-medium">complex enterprise problems</span>{" "}
              into reliable, scalable software.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/#projects"
                className="group inline-flex items-center gap-2 rounded-full bg-fg px-7 py-3.5 text-sm font-semibold text-bg shadow-[0_10px_40px_-10px_var(--glow)] transition-transform hover:-translate-y-0.5"
              >
                Explore my work
                <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden />
              </Link>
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
              <SocialLinks ids={["linkedin", "email"]} />
            </div>
            {stats.length > 0 && (
              <dl className="mt-9 hidden max-w-2xl grid-cols-3 gap-6 border-t border-line pt-6 md:grid">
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
        </div>
      </div>
    </section>
  );
}
