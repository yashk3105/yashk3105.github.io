"use client";
import { MotionConfig } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import { profile, projects, type LensId } from "@/data/portfolio";
import { isLens } from "@/lib/lens";

export type Overlay = "palette" | "brief" | "resume" | null;
interface App {
  lens: LensId; setLens: (l: LensId) => void;
  overlay: Overlay; setOverlay: (o: Overlay) => void;
  project: string | null; openProject: (id: string | null) => void;
  theme: "dark" | "light"; toggleTheme: () => void;
  copyEmail: () => Promise<boolean>; toast: (message: string) => void;
}
const Ctx = createContext<App | null>(null);
export const useApp = () => { const app = useContext(Ctx); if (!app) throw new Error("useApp needs <Provider>"); return app; };

/* The address bar holds the lens and the open case study, so any view can be sent as a link. */
const CHANGED = "app:url";
const subscribeUrl = (fn: () => void) => { for (const e of ["popstate", "hashchange", CHANGED]) window.addEventListener(e, fn); return () => { for (const e of ["popstate", "hashchange", CHANGED]) window.removeEventListener(e, fn); }; };
function setParam(key: string, value: string | null, push = false) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
  window.history[push ? "pushState" : "replaceState"](window.history.state, "", url);
  window.dispatchEvent(new Event(CHANGED));
}
const subscribeTheme = (fn: () => void) => { const o = new MutationObserver(fn); o.observe(document.documentElement, { attributeFilter: ["data-theme"] }); return () => o.disconnect(); };

export function Provider({ children }: { children: React.ReactNode }) {
  const search = useSyncExternalStore(subscribeUrl, () => window.location.search, () => "");
  const theme = useSyncExternalStore(subscribeTheme, () => (document.documentElement.dataset.theme === "light" ? "light" : "dark"), () => "dark" as const);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const params = useMemo(() => new URLSearchParams(search), [search]);
  const asked = params.get("lens"), lens: LensId = isLens(asked) ? asked : "all";
  const project = projects.find((p) => p.slug === params.get("work"))?.id ?? null;

  const toast = useCallback((m: string) => { setMessage(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMessage(""), 2600); }, []);
  const copyEmail = useCallback(async () => {
    try { await navigator.clipboard.writeText(profile.email); toast("Email copied"); return true; }
    catch { toast(`Copy it here: ${profile.email}`); return false; }
  }, [toast]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setOverlay((o) => (o === "palette" ? null : "palette")); } };
    const light = (e: PointerEvent) => { // one listener moves the light on whichever card is under the pointer
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(".spot"); if (!el) return;
      const r = el.getBoundingClientRect(); el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    window.addEventListener("keydown", key); window.addEventListener("pointermove", light, { passive: true });
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("pointermove", light); };
  }, []);

  const value = useMemo<App>(() => ({
    lens, setLens: (l) => setParam("lens", l === "all" ? null : l),
    overlay, setOverlay, project, openProject: (id) => setParam("work", projects.find((p) => p.id === id)?.slug ?? null, !!id),
    theme, toggleTheme: () => { const next = theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = next; try { localStorage.setItem("theme", next); } catch { /* private mode */ } },
    copyEmail, toast,
  }), [lens, overlay, project, theme, copyEmail, toast]);

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.35, bounce: 0 }}>
      <Ctx value={value}>{children}</Ctx>
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {message && <p className="glass flex items-center gap-2 rounded-full border border-line-strong px-4 py-2.5 text-sm text-ink"><Check className="size-4 text-accent" aria-hidden />{message}</p>}
      </div>
    </MotionConfig>
  );
}
