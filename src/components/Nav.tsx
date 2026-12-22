"use client";
import { Command, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { profile } from "@/data/portfolio";
import { useApp } from "./Provider";

export const sections = [
  { id: "impact", label: "Impact" },
  { id: "architecture", label: "Architecture" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "systems", label: "Systems" },
  { id: "contact", label: "Contact" },
];

export function Nav() {
  const { setOverlay } = useApp();
  const [active, setActive] = useState("");
  useEffect(() => {
    const seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) setActive(e.target.id); }, { rootMargin: "-30% 0px -60% 0px" });
    for (const s of [{ id: "top" }, ...sections]) { const el = document.getElementById(s.id); if (el) seen.observe(el); }
    return () => seen.disconnect();
  }, []);
  return (
    <header className="no-print fixed inset-x-0 top-0 z-30 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav aria-label="Main" className="glass mx-auto flex h-14 max-w-[1180px] items-center justify-between gap-3 rounded-full border border-line pl-2 pr-1.5">
        <a href="#top" className="flex min-h-11 items-center gap-3 rounded-full pr-2 text-sm font-medium text-ink">
          <span aria-hidden className="grid size-10 place-items-center rounded-full border border-line-strong font-mono text-xs">{profile.monogram}</span>
          <span className="whitespace-nowrap max-[359px]:sr-only">{profile.name}</span>
        </a>
        <ul className="hidden items-center lg:flex">
          {sections.map((s) => (
            <li key={s.id}><a href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined} className="flex min-h-11 items-center px-3.5 text-sm text-body transition-colors hover:text-ink aria-[current]:text-ink">{s.label}</a></li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setOverlay("palette")} aria-label="Open the command palette" aria-keyshortcuts="Meta+K Control+K" className="flex h-11 items-center gap-1 rounded-full border border-line px-3.5 font-mono text-xs text-body transition-colors hover:border-line-strong hover:text-ink"><Command className="size-3.5" aria-hidden /><span className="max-sm:hidden">K</span></button>
          <button type="button" onClick={() => setOverlay("resume")} className="btn-main px-4"><FileText className="size-4 max-sm:hidden" aria-hidden />Resume</button>
        </div>
      </nav>
    </header>
  );
}
