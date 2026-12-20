"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface Props { open: boolean; onClose: () => void; label: string; kind?: "modal" | "sheet"; wide?: boolean; plain?: boolean; children: React.ReactNode }

/** A native <dialog>: the browser keeps focus inside, closes on Escape and returns focus afterwards. */
export function Dialog({ open, onClose, label, kind = "modal", wide, plain, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal(); else if (!open && d.open) d.close();
  }, [open]);
  const shape = kind === "sheet"
    ? "sheet ml-auto mr-0 my-0 h-dvh max-h-none w-full max-w-[860px] border-l"
    : `modal m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-2xl border ${wide ? "max-w-[820px]" : "max-w-[600px]"}`;
  return (
    <dialog ref={ref} aria-label={label} onClose={() => { if (!ref.current?.open) onClose(); /* reopened before the event arrived */ }} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
      className={`${shape} overflow-y-auto overscroll-contain border-line-strong bg-canvas text-body`}>
      {!plain && (
        <div className="pointer-events-none sticky top-0 z-20 flex h-0 justify-end">
          <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="pointer-events-auto m-4 grid size-11 shrink-0 place-items-center rounded-full border border-line-strong bg-card text-ink transition-colors hover:bg-hover"><X className="size-4" aria-hidden /></button>
        </div>
      )}
      {children}
    </dialog>
  );
}
