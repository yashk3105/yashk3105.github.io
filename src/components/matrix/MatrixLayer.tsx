"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MATRIX_EVENT, isMatrixOn, setMatrix } from "@/lib/matrix";
import { MatrixRain } from "./MatrixRain";
import { GATE_EVENT, isGateOpen } from "@/lib/gate";

export const MATRIX_REQUEST = "matrix-request";

/** Ask the layer to switch matrix mode on/off (with the wake-up sequence when turning on). */
export function requestMatrix(on: boolean) {
  window.dispatchEvent(new CustomEvent(MATRIX_REQUEST, { detail: on }));
}

const LINES = ["Wake up, visitor…", "The Matrix has you…", "Follow the white rabbit.", "Loading Yash Khairnar's system_"];

/**
 * Ambient rain behind the page while matrix mode is on, the wake-up sequence when it
 * turns on, and the "neo" keyboard easter egg.
 */
export function MatrixLayer() {
  const [on, setOn] = useState(false);
  const [gated, setGated] = useState(true);
  const [intro, setIntro] = useState(false);
  const [typed, setTyped] = useState<string[]>([]);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const finish = useCallback(() => {
    clear();
    setIntro(false);
    setTyped([]);
  }, []);

  const toggle = useCallback(
    (next: boolean) => {
      setMatrix(next);
      if (!next) return finish();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      clear();
      setIntro(true);
      setTyped([]);
      let t = 250;
      LINES.forEach((line, li) => {
        for (let c = 1; c <= line.length; c++) {
          const text = line.slice(0, c);
          timers.current.push(
            window.setTimeout(() => setTyped((prev) => {
              const copy = prev.slice(0, li);
              copy[li] = text;
              return copy;
            }), t),
          );
          t += 38;
        }
        t += 420;
      });
      timers.current.push(window.setTimeout(finish, t + 500));
    },
    [finish],
  );

  useEffect(() => {
    const sync = () => {
      setOn(isMatrixOn());
      setGated(isGateOpen());
    };
    sync();
    window.addEventListener(GATE_EVENT, sync);
    const onReq = (e: Event) => toggle((e as CustomEvent<boolean>).detail);
    window.addEventListener(MATRIX_EVENT, sync);
    window.addEventListener(MATRIX_REQUEST, onReq);

    // Easter egg: type "neo" anywhere outside a text field.
    let buf = "";
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.key === "Escape" && intro) return finish();
      if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey) return;
      buf = (buf + e.key.toLowerCase()).slice(-3);
      if (buf === "neo") {
        buf = "";
        toggle(!isMatrixOn());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(MATRIX_EVENT, sync);
      window.removeEventListener(GATE_EVENT, sync);
      window.removeEventListener(MATRIX_REQUEST, onReq);
      window.removeEventListener("keydown", onKey);
    };
  }, [toggle, finish, intro]);

  useEffect(() => clear, []);

  // Mark when the hero is behind us so the rain can recede behind reading sections.
  useEffect(() => {
    const d = document.documentElement;
    const onScroll = () => d.classList.toggle("scrolled-past-hero", window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {on && !gated && (
        <>
          <MatrixRain
            intensity={0.8}
            interactive
            className="matrix-ambient pointer-events-none fixed inset-0 -z-10 h-full w-full transition-opacity duration-700"
          />
          <div aria-hidden className="crt pointer-events-none fixed inset-0 z-[70]" />
        </>
      )}
      {intro && (
        <div
          className="fixed inset-0 z-[200] cursor-pointer bg-black"
          onClick={finish}
          role="status"
          aria-live="polite"
        >
          <MatrixRain intensity={1} className="absolute inset-0 h-full w-full opacity-60" />
          <div className="absolute inset-0 grid place-items-center p-6">
            <div className="w-full max-w-xl rounded-lg border border-[#00ff66]/30 bg-black/80 p-6 font-mono text-base text-[#00ff66] shadow-[0_0_60px_-10px_#00ff66] sm:text-lg">
              {typed.map((l, i) => (
                <p key={i} className="min-h-[1.6em] [text-shadow:0_0_8px_#00ff66]">
                  {l}
                  {i === typed.length - 1 && <span className="caret ml-0.5 inline-block h-[1.1em] w-[0.55em] translate-y-[0.15em] bg-[#00ff66]" />}
                </p>
              ))}
              <p className="mt-6 text-xs text-[#00ff66]/60">Click or press Esc to skip</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
