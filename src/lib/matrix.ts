/** "Matrix mode": a green-on-black skin with digital rain. Toggled by the red pill, the command palette, or typing "neo". */
export const MATRIX_EVENT = "matrixchange";

export function isMatrixOn(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.matrix === "on";
}

export function setMatrix(on: boolean) {
  const d = document.documentElement;
  if (on) {
    d.dataset.matrix = "on";
    d.dataset.theme = "dark";
  } else {
    delete d.dataset.matrix;
    const pref = d.dataset.themePref ?? "system";
    d.dataset.theme =
      pref === "system" ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : pref;
  }
  try {
    localStorage.setItem("matrix", on ? "on" : "off");
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(MATRIX_EVENT, { detail: on }));
}

/** Glyphs for the rain and the decode effect: half-width katakana, digits and a few Latin capitals. */
export const GLYPHS =
  "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789YKAIZ:=*+<>";
