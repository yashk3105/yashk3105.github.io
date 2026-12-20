"use client";
import { ChevronDown, GraduationCap } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useRef, useState } from "react";
import { education, roles } from "@/data/portfolio";

export function Timeline() {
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
                <span>{r.company}<span className="mt-1 block text-base font-medium tracking-normal text-body">{r.title}</span></span>
                <ChevronDown aria-hidden className={`mt-1.5 size-5 shrink-0 text-meta transition-transform duration-300 ${on ? "rotate-180" : ""}`} />
              </button>
            </h3>
            <p className="label mt-2">{[r.period, r.location].filter(Boolean).join(" · ")}</p>
            <p className="mt-3 max-w-[64ch] leading-relaxed">{r.summary}</p>
            <div id={`role-${r.id}`}>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <ul className="grid gap-4 pt-6">
                      {r.outcomes.map((o) => (
                        <li key={o.title} className="panel p-5 sm:p-6">
                          <h4 className="text-lg">{o.title}</h4>
                          <dl className="mt-4 grid gap-4 md:grid-cols-3 md:gap-8">
                            {([["Context", o.context], ["Action", o.action], ["Result", o.result]] as const).map(([k, v]) => <div key={k}><dt className="text-sm font-medium text-ink">{k}</dt><dd className="mt-1 text-sm leading-relaxed">{v}</dd></div>)}
                          </dl>
                        </li>
                      ))}
                    </ul>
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
