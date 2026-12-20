"use client";
import { Briefcase, CalendarDays, Copy, Download, Eye, FileText, Hash, Moon, Search, Sun, Timer, type LucideIcon } from "lucide-react";
import { useMemo, useState, type SVGProps } from "react";
import { lenses, profile, projects } from "@/data/portfolio";
import { asset } from "@/lib/site";
import { Github, Linkedin } from "./BrandIcons";
import { Dialog } from "./Dialog";
import { sections } from "./Nav";
import { useApp } from "./Provider";

interface Item { id: string; group: string; label: string; hint?: string; icon: LucideIcon | ((p: SVGProps<SVGSVGElement>) => React.ReactNode); run: () => void }

export function Palette() {
  const app = useApp(), open = app.overlay === "palette";
  return <Dialog open={open} onClose={() => { if (open) app.setOverlay(null); }} label="Command palette" plain>{open && <Commands />}</Dialog>;
}
function Commands() {
  const { setOverlay, setLens, lens, openProject, toggleTheme, theme, copyEmail } = useApp();
  const [query, setQuery] = useState(""), [at, setAt] = useState(0);
  const items = useMemo<Item[]>(() => {
    const go = (url: string) => () => window.open(url, "_blank", "noopener");
    const jump = (id: string) => () => setTimeout(() => document.getElementById(id)?.scrollIntoView(), 60); // after the dialog lets the page scroll again
    return [
      { id: "email", group: "Actions", label: "Copy email", hint: profile.email, icon: Copy, run: () => void copyEmail() },
      { id: "pdf", group: "Actions", label: "Download resume (PDF)", icon: Download, run: () => { const a = document.createElement("a"); a.href = asset(profile.resumePdf); a.download = ""; a.click(); } },
      { id: "resume", group: "Actions", label: "Preview resume", icon: FileText, run: () => setOverlay("resume") },
      { id: "brief", group: "Actions", label: "30-second executive brief", icon: Timer, run: () => setOverlay("brief") },
      { id: "theme", group: "Actions", label: theme === "dark" ? "Switch to light theme" : "Switch to dark theme", icon: theme === "dark" ? Sun : Moon, run: toggleTheme },
      ...(profile.calendar ? [{ id: "calendar", group: "Actions", label: "Book a call", icon: CalendarDays, run: go(profile.calendar) }] : []),
      ...lenses.map((l) => ({ id: `lens-${l.id}`, group: "View as", label: l.label, hint: l.id === lens ? "Current" : undefined, icon: Eye, run: () => { setLens(l.id); jump("impact")(); } })),
      ...projects.map((p) => ({ id: p.id, group: "Case studies", label: p.title, icon: Briefcase, run: () => openProject(p.id) })),
      ...sections.map((s) => ({ id: `go-${s.id}`, group: "Go to", label: s.label, icon: Hash, run: jump(s.id) })),
      { id: "linkedin", group: "Links", label: "LinkedIn", icon: Linkedin, run: go(profile.linkedin) },
      { id: "github", group: "Links", label: "GitHub", icon: Github, run: go(profile.github) },
    ];
  }, [copyEmail, lens, openProject, setLens, setOverlay, theme, toggleTheme]);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = items.filter((i) => words.every((w) => `${i.group} ${i.label}`.toLowerCase().includes(w)));
  const current = found[Math.min(at, found.length - 1)];
  const pick = (i: Item | undefined) => { if (!i) return; setOverlay(null); i.run(); };
  const move = (n: number) => { const next = (Math.min(at, found.length - 1) + n + found.length) % found.length; setAt(next); document.getElementById(`cmd-${found[next]?.id}`)?.scrollIntoView({ block: "nearest" }); };
  return (
    <div className="flex max-h-[min(560px,80dvh)] flex-col">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="size-4 shrink-0 text-meta" aria-hidden />
        <input autoFocus role="combobox" aria-expanded="true" aria-controls="commands" aria-activedescendant={current ? `cmd-${current.id}` : undefined} aria-label="Search commands" placeholder="Search actions, work and sections"
          value={query} onChange={(e) => { setQuery(e.target.value); setAt(0); }} className="h-14 w-full bg-transparent text-base text-ink outline-none placeholder:text-meta"
          onKeyDown={(e) => { if (!found.length) return; if (e.key === "ArrowDown") { e.preventDefault(); move(1); } else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); } else if (e.key === "Enter") { e.preventDefault(); pick(current); } }} />
        <kbd className="rounded-md border border-line px-1.5 py-0.5 font-mono text-xs text-meta">esc</kbd>
      </div>
      <ul id="commands" role="listbox" aria-label="Commands" className="overflow-y-auto p-2">
        {found.map((i, n) => (
          <li key={i.id} role="presentation">
            {i.group !== found[n - 1]?.group && <p className="label px-3 pb-1 pt-3" aria-hidden>{i.group}</p>}
            <div id={`cmd-${i.id}`} role="option" aria-selected={i === current} onPointerMove={() => setAt(n)} onClick={() => pick(i)} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm text-body aria-selected:bg-hover aria-selected:text-ink">
              <i.icon className="size-4 shrink-0" aria-hidden /><span className="min-w-0 flex-1 truncate">{i.label}</span>{i.hint && <span className="label truncate">{i.hint}</span>}
            </div>
          </li>
        ))}
        {!found.length && <li className="px-3 py-8 text-center text-sm">Nothing matches “{query}”.</li>}
      </ul>
    </div>
  );
}
