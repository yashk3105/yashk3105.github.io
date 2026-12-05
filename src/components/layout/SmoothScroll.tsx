"use client";

import { useEffect } from "react";
import { isGateOpen, whenGateDone } from "@/lib/gate";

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
      // Hold still while the pill gate is up, then start from the top.
      let stopGate = () => {};
      if (isGateOpen()) {
        lenis.stop();
        stopGate = whenGateDone(() => {
          lenis.scrollTo(0, { immediate: true, force: true });
          lenis.start();
        });
      }
      cleanup = () => {
        stopGate();
        lenis.destroy();
      };
    });
    return () => {
      destroyed = true;
      cleanup();
    };
  }, []);
  return null;
}
