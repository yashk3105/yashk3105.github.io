"use client";

import { useCallback, useEffect, useState } from "react";

export type ThemePref = "light" | "dark" | "system";

function resolve(pref: ThemePref): "light" | "dark" {
  if (pref !== "system") return pref;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function applyTheme(pref: ThemePref) {
  const d = document.documentElement;
  d.dataset.theme = d.dataset.matrix === "on" ? "dark" : resolve(pref);
  d.dataset.themePref = pref;
  try {
    localStorage.setItem("theme", pref);
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent("themechange", { detail: pref }));
}

export function useTheme() {
  const [pref, setPref] = useState<ThemePref>("system");

  useEffect(() => {
    const read = () =>
      setPref((document.documentElement.dataset.themePref as ThemePref | undefined) ?? "system");
    read();
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onSystem = () => {
      if ((document.documentElement.dataset.themePref ?? "system") === "system") applyTheme("system");
    };
    mq.addEventListener("change", onSystem);
    window.addEventListener("themechange", read);
    return () => {
      mq.removeEventListener("change", onSystem);
      window.removeEventListener("themechange", read);
    };
  }, []);

  const set = useCallback((p: ThemePref) => {
    applyTheme(p);
    setPref(p);
  }, []);

  return { pref, setTheme: set };
}
