"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { GATE_EVENT, GATE_KEY, isGateOpen } from "@/lib/gate";
import { setMatrix } from "@/lib/matrix";
import { site } from "@/data/site";
import { MatrixRain } from "@/components/matrix/MatrixRain";

type Choice = "red" | "blue";

const subscribe = (cb: () => void) => {
  window.addEventListener(GATE_EVENT, cb);
  return () => window.removeEventListener(GATE_EVENT, cb);
};

const WAKE = "> loading yash_khairnar.sys";

/**
 * First-visit gate: two worlds split the screen (the Matrix on the left, the classic look on
 * the right) and the seam between them leans toward whichever pill you move toward. Taking a
 * pill floods the screen with that world, then opens onto the landing page.
 *
 * The markup is server-rendered and shown by the pre-paint script (html.gate-open), so there's
 * no flash of the page underneath. Pointer effects write CSS variables directly (no re-renders).
 */
export function PillGate() {
  const open = useSyncExternalStore(subscribe, isGateOpen, () => true);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [typed, setTyped] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const target = useRef({ split: 0.5, speed: 0.08 });
  const timers = useRef<number[]>([]);

  const finish = useCallback((c: Choice) => {
    const d = document.documentElement;
    try {
      sessionStorage.setItem(GATE_KEY, c);
    } catch {
      /* storage unavailable */
    }
    window.scrollTo(0, 0);
    d.classList.remove("gate-open");
    window.dispatchEvent(new CustomEvent(GATE_EVENT, { detail: c }));
    document.getElementById("main")?.focus({ preventScroll: true });
  }, []);

  const choose = useCallback(
    (c: Choice) => {
      if (choice) return;
      setChoice(c);
      setMatrix(c === "red");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return finish(c);
      target.current = { split: c === "red" ? 1 : 0, speed: 0.12 };
      const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
      if (c === "red") {
        for (let i = 1; i <= WAKE.length; i++) at(380 + i * 22, () => setTyped(WAKE.slice(0, i)));
        at(1350, () => root.current?.setAttribute("data-leaving", ""));
        at(2000, () => finish(c));
      } else {
        at(650, () => root.current?.setAttribute("data-leaving", ""));
        at(1250, () => finish(c));
      }
    },
    [choice, finish],
  );

  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);

  // Keyboard: arrows move between pills, R or B takes one, Esc keeps the default (red).
  const chooseRef = useRef(choose);
  useEffect(() => {
    chooseRef.current = choose;
  }, [choose]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "r" || k === "escape") return chooseRef.current("red");
      if (k === "b") return chooseRef.current("blue");
      if (k === "arrowleft" || k === "arrowright") {
        e.preventDefault();
        root.current?.querySelector<HTMLButtonElement>(`[data-pill="${k === "arrowleft" ? "red" : "blue"}"]`)?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // While open: make the page underneath inert, and focus the dialog.
  useEffect(() => {
    if (!open) return;
    const el = root.current;
    const others = Array.from(document.body.children).filter((n) => n !== el && n.tagName !== "SCRIPT");
    others.forEach((n) => n.setAttribute("inert", ""));
    el?.focus({ preventScroll: true });
    return () => others.forEach((n) => n.removeAttribute("inert"));
  }, [open]);

  // Pointer: the seam leans toward the side you move to; pills tilt toward the cursor.
  useEffect(() => {
    const el = root.current;
    if (!open || !el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pills = Array.from(el.querySelectorAll<HTMLElement>("[data-tilt]"));
    const tilt = pills.map(() => ({ x: 0, y: 0, tx: 0, ty: 0 }));
    let split = 0.5;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const hovered = (e.target as HTMLElement).closest<HTMLElement>("[data-pill]")?.dataset.pill;
      if (!target.current.speed || target.current.speed < 0.1) {
        const fx = e.clientX / window.innerWidth;
        target.current.split = hovered === "red" ? 0.74 : hovered === "blue" ? 0.26 : 0.5 + (0.5 - fx) * 0.3;
      }
      pills.forEach((p, i) => {
        const r = p.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        tilt[i].tx = Math.max(-1, Math.min(1, dx * 2.2)) * 24;
        tilt[i].ty = Math.max(-1, Math.min(1, dy * 2.2)) * -18;
      });
    };
    const onLeave = () => {
      if (target.current.speed < 0.1) target.current.split = 0.5;
      tilt.forEach((t) => ((t.tx = 0), (t.ty = 0)));
    };
    const tick = () => {
      const { split: to, speed } = target.current;
      split += (to - split) * speed;
      el.style.setProperty("--split", split.toFixed(4));
      pills.forEach((p, i) => {
        const t = tilt[i];
        t.x += (t.tx - t.x) * 0.08;
        t.y += (t.ty - t.y) * 0.08;
        p.style.setProperty("--ry", `${t.x.toFixed(2)}deg`);
        p.style.setProperty("--rx", `${t.y.toFixed(2)}deg`);
      });
      raf = requestAnimationFrame(tick);
    };
    if (!reduce) {
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [open]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  if (!open) return null;

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      aria-describedby="gate-desc"
      tabIndex={-1}
      data-state={choice ?? "idle"}
      className="pill-gate outline-none"
    >
      {/* Two worlds */}
      <div aria-hidden className="gate-world gate-world-red">
        <MatrixRain intensity={choice === "red" ? 1 : 0.75} className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_50%,transparent,rgb(0_0_0/0.75))]" />
      </div>
      <div aria-hidden className="gate-world gate-world-blue">
        <div className="gate-orb gate-orb-a" />
        <div className="gate-orb gate-orb-b" />
        <div className="gate-grid absolute inset-0" />
      </div>
      <div aria-hidden className="gate-seam" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(38%_46%_at_50%_54%,rgb(0_0_0/0.6),transparent)]" />

      {/* Corner labels */}
      <div aria-hidden className="gate-ui pointer-events-none absolute inset-x-5 top-5 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] sm:inset-x-8 sm:top-7">
        <span className="text-white/70">{site.name}</span>
        <span className="hidden text-white/50 sm:inline">Portfolio</span>
      </div>
      <div aria-hidden className="gate-ui pointer-events-none absolute inset-x-5 bottom-5 flex items-end justify-between font-mono text-[11px] uppercase tracking-[0.18em] sm:inset-x-8 sm:bottom-7">
        <span className="inline-flex items-center gap-2 text-[#5dff9a]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00ff66] shadow-[0_0_8px_#00ff66]" />
          The Matrix
        </span>
        <span className="hidden text-white/45 md:inline">{site.title}</span>
        <span className="inline-flex items-center gap-2 text-[#b8bcff]">
          Classic
          <span className="h-1.5 w-1.5 rounded-full bg-[#a5a8ff] shadow-[0_0_8px_#a5a8ff]" />
        </span>
      </div>

      {/* Choice */}
      <div className="gate-content relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center px-5 text-center">
        <p className="gate-ui font-mono text-[11px] uppercase tracking-[0.28em] text-white/60">Before you go in</p>
        <h2 id="gate-title" className="gate-ui t-h2 mt-4 text-white">
          Choose your pill.
        </h2>
        <p id="gate-desc" className="gate-ui mt-5 max-w-lg text-[15px] leading-relaxed text-white/75 sm:text-base">
          Red takes you into the Matrix, with live code and a terminal feel. Blue keeps it clean and classic. Same work
          either way, and you can switch any time.
        </p>

        <div className="mt-12 grid w-full max-w-xl grid-cols-2 gap-4 sm:mt-14 sm:gap-10">
          {(
            [
              { id: "red", label: "Red pill", sub: "Enter the Matrix" },
              { id: "blue", label: "Blue pill", sub: "Stay classic" },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              data-pill={p.id}
              onClick={() => choose(p.id)}
              className="gate-choice group flex flex-col items-center rounded-3xl px-2 pb-5 pt-4 outline-none"
            >
              <span className="pill-float" style={{ animationDelay: p.id === "red" ? "0s" : "-2.4s" }}>
                <span data-tilt className="pill-tilt">
                  <span className={`pill-turn pill-turn-${p.id}`}>
                    <span className={`pill pill-${p.id}`} />
                  </span>
                </span>
              </span>
              <span aria-hidden className={`pill-shadow pill-shadow-${p.id}`} />
              <span className={`mt-5 font-display text-lg font-semibold tracking-tight sm:text-xl ${p.id === "red" ? "text-[#ff8a8a]" : "text-[#a9b4ff]"}`}>
                {p.label}
              </span>
              <span className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70">{p.sub}</span>
            </button>
          ))}
        </div>

        <p aria-hidden className="gate-ui mt-8 hidden font-mono text-[11px] tracking-[0.14em] text-white/45 sm:block">
          ← → to choose · Enter to take it · R or B
        </p>
      </div>

      {/* Red: a short boot line before the page opens */}
      {choice === "red" && (
        <p aria-hidden className="gate-wake pointer-events-none absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 text-center font-mono text-base text-[#7dffae] [text-shadow:0_0_12px_#00ff66] sm:text-lg">
          {typed}
          <span className="caret !bg-[#00ff66]" />
        </p>
      )}
      <p role="status" className="sr-only">
        {choice === "red" ? "Red pill taken. Loading the Matrix look." : choice === "blue" ? "Blue pill taken. Loading the classic look." : ""}
      </p>
    </div>
  );
}
