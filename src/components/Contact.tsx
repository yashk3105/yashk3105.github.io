"use client";
import { CalendarDays, Check, Copy, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { beyond, profile } from "@/data/portfolio";
import { build } from "@/lib/site";
import { Github, Linkedin } from "./BrandIcons";
import { Motif } from "./Motif";
import { Portrait } from "./Portrait";
import { useApp } from "./Provider";

export function Contact() {
  const { copyEmail, theme, toggleTheme } = useApp(), [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 2200); return () => clearTimeout(t); }, [done]);
  const icon = "grid size-12 place-items-center rounded-full border border-line-strong text-ink transition-colors hover:bg-hover";
  return (
    <>
      <section className="wrap pt-28" aria-labelledby="beyond-title">
        <h2 id="beyond-title" className="text-3xl sm:text-4xl">Beyond the terminal</h2>
        <ul className="mt-10 grid border-y border-line sm:grid-cols-3">
          {beyond.map((b, i) => <li key={b.id} className={`group flex items-center gap-5 py-5 sm:block sm:py-6 ${i ? "border-t border-line sm:border-l sm:border-t-0 sm:pl-6" : ""}`}><Motif id={b.id} /><div><p className="font-medium text-ink sm:mt-4">{b.title}</p><p className="mt-0.5 text-sm">{b.detail}</p></div></li>)}
        </ul>
      </section>
      <footer id="contact" className="wrap pb-10 pt-28" aria-labelledby="contact-title">
        <div className="grid items-end gap-14 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-24 lg:pr-10"><div className="lg:pb-16">
        <h2 id="contact-title" className="max-w-[18ch] text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05]">Let’s build something that holds up.</h2>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed">Working on a hard problem in AI, data or software? Email is the fastest way to reach me.</p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <button type="button" onClick={async () => setDone(await copyEmail())} className="btn-go min-h-12 px-6">{done ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}{done ? "Copied" : "Copy email"}</button>
          <a href={profile.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" className={icon}><Linkedin className="size-[18px]" aria-hidden /></a>
          <a href={profile.github} target="_blank" rel="noopener" aria-label="GitHub" className={icon}><Github className="size-[18px]" aria-hidden /></a>
          {profile.calendar && <a href={profile.calendar} target="_blank" rel="noopener" className="btn min-h-12"><CalendarDays className="size-4" aria-hidden />Book a call</a>}
        </div>
        <p className="mt-4"><a href={`mailto:${profile.email}`} className="inline-flex min-h-11 items-center text-ink underline decoration-line-strong underline-offset-4 hover:decoration-accent">{profile.email}</a></p>
        </div><Portrait className="mx-auto w-[min(66vw,340px)] lg:w-full" /></div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5">
          <p className="label">{profile.signoff}<span className="hidden min-[1380px]:inline"> · You’re at 18 m, as deep as my dive certification goes</span></p>
          <div className="flex items-center gap-5"><p className="label">Build {build.id}{build.date && ` · ${build.date}`}</p>
            <button type="button" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} className="grid size-11 place-items-center rounded-full border border-line text-body transition-colors hover:text-ink">{theme === "dark" ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}</button></div>
        </div>
      </footer>
    </>
  );
}
