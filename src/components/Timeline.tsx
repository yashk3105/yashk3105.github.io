"use client";
import { ArrowUpRight, ChevronDown, GraduationCap, Plus } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useRef, useState } from "react";
import { education, roles } from "@/data/portfolio";
import { useApp } from "./Provider";

export function Timeline() {
  const { openProject } = useApp();
  const rail = useRef<HTMLOListElement>(null), [open, setOpen] = useState<string[]>([roles[0].id]);
  const { scrollYProgress } = useScroll({ target: rail, offset: ["start 70%", "end 55%"] }), progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <section id="experience" className="wrap pt-28" aria-labelledby="experience-title">
      <h2 id="experience-title" className="text-3xl sm:text-4xl">Experience</h2>
      <ol ref={rail} className="relative mt-10 pl-8 sm:pl-12">
        <span aria-hidden className="absolute bottom-2 left-[5px] top-3 w-px bg-line sm:left-[9px]" />
        <motion.span aria-hidden style={{ scaleY: progress }} className="absolute bottom-2 left-[5px] top-3 w-px origin-top bg-accent sm:left-[9px]" />
        {roles.map((r) => { const on = open.includes(r.id); return (
          <li key={r.id} className="relative pb-12 last:pb-0">
            <span aria-hidden className="absolute -left-8 top-2.5 size-[11px] rounded-full border-2 border-accent bg-canvas sm:-left-[43px]" />
            <h3 className="text-2xl">
              <button type="button" aria-expanded={on} aria-controls={`role-${r.id}`} onClick={() => setOpen(on ? open.filter((x) => x !== r.id) : [...open, r.id])} className="flex w-full items-start justify-between gap-4 text-left">
                <span>{r.company}<span className="mt-1 block text-base font-medium tracking-normal text-body">{r.title.replaceAll(" |", "\u00a0|")}</span></span>
                <ChevronDown aria-hidden className={`mt-1.5 size-5 shrink-0 text-meta transition-transform duration-300 ${on ? "rotate-180" : ""}`} />
              </button>
            </h3>
            <p className="label mt-2">{[r.period, r.location].filter(Boolean).join(" · ")}</p>
            <p className="mt-3 max-w-[64ch] leading-relaxed">{r.summary}</p>
            <div id={`role-${r.id}`}>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="mt-6 border-t border-line">
                      {r.outcomes.map((o, i) => (
                        <details key={o.title} open={i === 0} className="group/row border-b border-line">
                          <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 py-5 transition-colors hover:bg-hover/50 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)_auto] [&::-webkit-details-marker]:hidden">
                            <h4 className="text-[17px]">{o.title}</h4>
                            <p className="order-last col-span-2 leading-relaxed md:order-none md:col-span-1">{o.result}</p>
                            <Plus aria-hidden className="mt-1 size-4 text-meta transition-transform duration-300 group-open/row:rotate-45" />
                          </summary>
                          <div className="pb-7 md:grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)_auto] md:gap-x-6">
                            <span aria-hidden className="max-md:hidden" />
                            <ol className="relative ml-1 grid gap-4 border-l border-line-strong pl-5 text-sm leading-relaxed">
                              <li>{o.context}</li>
                              <li className="relative text-[15px] text-ink"><span aria-hidden className="absolute -left-[23.5px] top-2 size-1.5 rounded-full bg-accent" />I {o.action[0].toLowerCase() + o.action.slice(1)}</li>
                              {o.project && <li><button type="button" onClick={() => openProject(o.project!)} className="inline-flex min-h-11 items-center gap-1.5 font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-accent">See how it was built<ArrowUpRight className="size-4" aria-hidden /></button></li>}
                            </ol>
                            <span aria-hidden className="size-4 max-md:hidden" />
                          </div>
                        </details>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </li>
        ); })}
      </ol>
      <h3 className="mt-16 text-xl">Education</h3>
      <ul className="mt-4 grid border-y border-line sm:grid-cols-2">
        {education.map((e, i) => (
          <li key={e.id} className={`flex gap-4 py-6 ${i ? "border-t border-line sm:border-l sm:border-t-0 sm:pl-8" : "sm:pr-8"}`}>
            <GraduationCap className="mt-0.5 size-5 shrink-0 text-meta" aria-hidden />
            <div><p className="font-medium text-ink">{e.degree}</p><p className="mt-1 text-sm">{[e.school, e.detail].filter(Boolean).join(" · ")}</p><p className="label mt-1.5">{e.date}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
