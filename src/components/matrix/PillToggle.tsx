"use client";

import { useEffect, useState } from "react";
import { MATRIX_EVENT, isMatrixOn } from "@/lib/matrix";
import { requestMatrix } from "./MatrixLayer";
import { cn } from "@/lib/utils";

/** Red pill enters matrix mode, blue pill leaves it. */
export function PillToggle({ className }: { className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const sync = () => setOn(isMatrixOn());
    sync();
    window.addEventListener(MATRIX_EVENT, sync);
    return () => window.removeEventListener(MATRIX_EVENT, sync);
  }, []);
  const label = on ? "Take the blue pill (leave Matrix mode)" : "Take the red pill (Matrix mode)";
  return (
    <button
      type="button"
      onClick={() => requestMatrix(!on)}
      aria-pressed={on}
      aria-label={label}
      title={on ? "Blue pill: back to reality" : "Red pill: see the Matrix (or type “neo”)"}
      className={cn(
        "group grid h-8 w-8 place-items-center rounded-full border border-line bg-surface transition-transform hover:-translate-y-0.5",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "block h-2.5 w-5 -rotate-[30deg] rounded-full transition-all duration-500 group-hover:rotate-[150deg]",
          on
            ? "bg-gradient-to-r from-[#1d4ed8] to-[#60a5fa] shadow-[0_0_10px_#3b82f6]"
            : "bg-gradient-to-r from-[#b91c1c] to-[#f87171] shadow-[0_0_10px_#ef4444]",
        )}
      />
    </button>
  );
}
