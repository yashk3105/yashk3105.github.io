"use client";

import { useEffect, useState } from "react";
import { MATRIX_EVENT, isMatrixOn } from "@/lib/matrix";
import { requestMatrix } from "./MatrixLayer";
import { cn } from "@/lib/utils";

/** Red pill: the Matrix look (default). Blue pill: the classic look. */
export function PillToggle({ className }: { className?: string }) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const sync = () => setOn(isMatrixOn());
    sync();
    window.addEventListener(MATRIX_EVENT, sync);
    return () => window.removeEventListener(MATRIX_EVENT, sync);
  }, []);
  const pills = [
    { id: "red", label: "Red pill: Matrix look", active: on, color: "from-[#b91c1c] to-[#f87171] shadow-[0_0_10px_#ef4444]", next: true },
    { id: "blue", label: "Blue pill: classic look", active: !on, color: "from-[#1d4ed8] to-[#60a5fa] shadow-[0_0_10px_#3b82f6]", next: false },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Choose your pill"
      className={cn("inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5", className)}
    >
      {pills.map((p) => (
        <button
          key={p.id}
          type="button"
          role="radio"
          aria-checked={p.active}
          aria-label={p.label}
          title={p.id === "red" ? "Red pill: stay in the Matrix (or type “neo”)" : "Blue pill: back to the classic look"}
          onClick={() => !p.active && requestMatrix(p.next)}
          className={cn(
            "group grid h-7 w-8 place-items-center rounded-full transition-colors",
            p.active ? "bg-surface-2 shadow-sm" : "opacity-60 hover:opacity-100",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "block h-2.5 w-5 -rotate-[30deg] rounded-full bg-gradient-to-r transition-transform duration-500 group-hover:rotate-[150deg]",
              p.color,
            )}
          />
        </button>
      ))}
    </div>
  );
}
