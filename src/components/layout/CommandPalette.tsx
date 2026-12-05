"use client";

import { requestMatrix } from "@/components/matrix/MatrixLayer";
import { isMatrixOn } from "@/lib/matrix";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  FileText,
  FolderGit2,
  Hash,
  Mail,
  MessageCircleQuestion,
  Monitor,
  Moon,
  Search,
  Sun, Binary } from "lucide-react";
import { Github, Linkedin } from "@/components/ui/BrandIcons";
import { getLink, nav } from "@/data/site";
import { projects } from "@/content/projects";
import { visible } from "@/lib/visibility";
import { chooseTheme } from "@/hooks/useTheme";
import { asset, cn } from "@/lib/utils";

export interface PaletteCommand {
  id: string;
  label: string;
  group: "Navigate" | "Projects" | "Links" | "Theme";
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords?: string;
  run: (router: ReturnType<typeof useRouter>) => void;
}

export function buildCommands(): PaletteCommand[] {
  const cmds: PaletteCommand[] = nav.map((n) => ({
    id: `nav-${n.id}`,
    label: n.label,
    group: "Navigate",
    hint: `#${n.id}`,
    icon: Hash,
    run: (r) => r.push(`/#${n.id}`),
  }));
  cmds.push({
    id: "nav-ask",
    label: "Ask about Yash",
    group: "Navigate",
    icon: MessageCircleQuestion,
    keywords: "assistant question faq",
    run: (r) => r.push("/#ask"),
  });
  cmds.push({
    id: "nav-education",
    label: "Education",
    group: "Navigate",
    icon: Briefcase,
    keywords: "degree university school",
    run: (r) => r.push("/#education"),
  });
  for (const p of visible(projects)) {
    cmds.push({
      id: `proj-${p.id}`,
      label: p.title,
      group: "Projects",
      hint: "Case study",
      icon: FolderGit2,
      keywords: p.stack.map((s) => s.name).join(" "),
      run: (r) => r.push(`/projects/${p.slug}/`),
    });
  }
  const external = (href: string) => () => window.open(href, "_blank", "noopener,noreferrer");
  const gh = getLink("github");
  if (gh) cmds.push({ id: "gh", label: "GitHub", group: "Links", hint: "Opens in new tab", icon: Github, run: external(gh.href!) });
  const li = getLink("linkedin");
  if (li) cmds.push({ id: "li", label: "LinkedIn", group: "Links", hint: "Opens in new tab", icon: Linkedin, run: external(li.href!) });
  const cv = getLink("resume");
  if (cv) cmds.push({ id: "cv", label: "Résumé", group: "Links", hint: "PDF", icon: FileText, keywords: "resume cv", run: external(asset(cv.href!)) });
  const em = getLink("email");
  if (em) cmds.push({ id: "em", label: "Email", group: "Links", icon: Mail, run: () => (window.location.href = em.href!) });
  cmds.push(
    { id: "t-dark", label: "Dark theme", group: "Theme", icon: Moon, run: () => chooseTheme("dark") },
    { id: "t-light", label: "Light theme", group: "Theme", icon: Sun, run: () => chooseTheme("light") },
    { id: "t-system", label: "System theme", group: "Theme", icon: Monitor, run: () => chooseTheme("system") },
    { id: "t-matrix", label: "Toggle Matrix look (red / blue pill)", group: "Theme", icon: Binary, keywords: "matrix neo red blue pill", run: () => requestMatrix(!isMatrixOn()) },
  );
  return cmds;
}

export function filterCommands(cmds: PaletteCommand[], q: string): PaletteCommand[] {
  const query = q.trim().toLowerCase();
  if (!query) return cmds;
  const terms = query.split(/\s+/);
  return cmds.filter((c) => {
    const hay = `${c.label} ${c.group} ${c.keywords ?? ""} ${c.hint ?? ""}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
}

export function CommandPalette({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(defaultOpen);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(
    typeof document !== "undefined" ? (document.activeElement as HTMLElement | null) : null,
  );

  const all = useMemo(() => buildCommands(), []);
  const results = useMemo(() => filterCommands(all, q), [all, q]);

  const show = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setQ("");
    setIdx(0);
    setOpen(true);
  }, []);
  const hide = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => returnFocus.current?.focus?.());
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) hide();
        else show();
      }
    };
    const onOpen = () => show();
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-palette", onOpen);
    };
  }, [open, show, hide]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  const run = (c: PaletteCommand) => {
    hide();
    c.run(router);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      hide();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setIdx((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIdx((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && results[idx]) {
      e.preventDefault();
      run(results[idx]);
    } else if (e.key === "Tab") {
      // Simple focus trap: keep focus inside the dialog.
      const f = dialogRef.current?.querySelectorAll<HTMLElement>("input,button");
      if (!f?.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]" onKeyDown={onKeyDown}>
      <div className="absolute inset-0 bg-bg/70 backdrop-blur-sm" onClick={hide} aria-hidden />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="panel relative w-full max-w-xl overflow-hidden"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="h-4 w-4 text-subtle" aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setIdx(0);
            }}
            placeholder="Jump to a section, project or link…"
            className="h-14 w-full bg-transparent text-[15px] outline-none placeholder:text-subtle"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[idx] ? `cmd-${results[idx].id}` : undefined}
            aria-label="Search commands"
          />
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-subtle">Esc</kbd>
        </div>
        <ul id="palette-list" role="listbox" aria-label="Commands" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-subtle">No matches.</li>}
          {results.map((c, i) => {
            const header = i === 0 || results[i - 1].group !== c.group;
            const Icon = c.icon;
            return (
              <li key={c.id} role="presentation">
                {header && <p className="t-eyebrow px-3 pb-1 pt-3" aria-hidden>{c.group}</p>}
                <div
                  id={`cmd-${c.id}`}
                  role="option"
                  aria-selected={i === idx}
                  onMouseMove={() => setIdx(i)}
                  onClick={() => run(c)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm",
                    i === idx ? "bg-surface-2 text-fg" : "text-muted",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="flex-1 truncate">{c.label}</span>
                  {c.hint && <span className="font-mono text-[11px] text-subtle">{c.hint}</span>}
                  {i === idx && <ArrowRight className="h-3.5 w-3.5" aria-hidden />}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 font-mono text-[10px] text-subtle">
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
