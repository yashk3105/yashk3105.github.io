/**
 * The first-visit "choose your pill" gate.
 *
 * An inline script in the layout adds `gate-open` to <html> before first paint when the
 * visitor lands on the home page without having chosen a pill this session. The gate removes
 * the class and fires GATE_EVENT once a pill is chosen, and the landing page starts its
 * entrance from there.
 */
export const GATE_EVENT = "gate:done";
export const GATE_KEY = "pill";

export function isGateOpen(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains("gate-open");
}

/** Run `cb` now if the gate is closed, or as soon as it closes. Returns a cleanup function. */
export function whenGateDone(cb: () => void): () => void {
  if (!isGateOpen()) {
    cb();
    return () => {};
  }
  const on = () => cb();
  window.addEventListener(GATE_EVENT, on, { once: true });
  return () => window.removeEventListener(GATE_EVENT, on);
}
