"use client";
import { ArrowDown, Download, Timer } from "lucide-react";
import { profile } from "@/data/portfolio";
import { asset } from "@/lib/site";
import { useApp } from "./Provider";
import { Topology } from "./Topology";

export function Hero() {
  const { setOverlay } = useApp();
  return (
    <section id="top" className="wrap grid items-center gap-14 pb-20 pt-32 lg:min-h-[min(100svh,800px)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:pb-16">
      <div>
        <p className="inline-flex items-center gap-2.5 rounded-full border border-line px-3.5 py-2 text-[13px] text-body">{profile.location}</p>
        <h1 className="mt-7 max-w-[17ch] text-[clamp(2.4rem,4.4vw,3.5rem)] leading-[1.06]">{profile.headline}</h1>
        <p className="mt-6 max-w-[56ch] text-lg leading-relaxed">{profile.lede}</p>
        <ul className="mt-8 grid max-w-[36rem] grid-cols-3 border-y border-line">
          {profile.proof.map((f, i) => (
            <li key={f.value} className={i ? "border-l border-line" : ""}>
              <a href={f.href} className={`group flex h-full flex-col py-4 pr-3 ${i ? "pl-3 sm:pl-5" : ""}`}>
                <span className="font-mono text-2xl tracking-tight text-accent tabular-nums sm:text-[1.7rem]">{f.value}</span>
                <span className="mt-1.5 text-[13px] leading-snug text-body transition-colors group-hover:text-ink">{f.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-9 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:[&>*]:px-[18px] max-sm:[&>*]:px-3 max-sm:[&>:first-child]:col-span-2">
          <a href="#projects" className="btn-go">Try the projects<ArrowDown className="size-4" aria-hidden /></a>
          <button type="button" onClick={() => setOverlay("brief")} className="btn"><Timer className="size-4" aria-hidden />30-second brief</button>
          <a href="#experience" className="btn sm:hidden">Experience<ArrowDown className="size-4" aria-hidden /></a>
          <a href={asset(profile.resumePdf)} download className="btn max-sm:hidden"><Download className="size-4" aria-hidden />Download resume</a>
        </div>
      </div>
      <Topology />
    </section>
  );
}
