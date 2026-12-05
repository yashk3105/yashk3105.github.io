"use client";

import { useEffect } from "react";

/** Adds .is-visible to [data-reveal] elements as they enter the viewport. */
export function RevealObserver() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = () => Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible),[data-reveal-lines]:not(.is-visible)"));
    if (reduce || !("IntersectionObserver" in window)) {
      els().forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const observeAll = () => els().forEach((el) => io.observe(el));
    observeAll();
    // Pick up elements rendered later (e.g. expanded panels, route changes).
    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}
