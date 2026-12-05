"use client";

import { useEffect } from "react";

/** Lenis inertial scrolling (desktop, motion allowed). Anchor links glide too. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let destroyed = false;
    let cleanup = () => {};
    import("lenis").then(({ default: Lenis }) => {
      if (destroyed) return;
      const lenis = new Lenis({ duration: 1.15, anchors: { offset: -80 }, autoRaf: true });
      cleanup = () => lenis.destroy();
    });
    return () => {
      destroyed = true;
      cleanup();
    };
  }, []);
  return null;
}
