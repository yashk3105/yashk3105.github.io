import type { Verification } from "@/types/content";

/** Visible only on pending items, which only render in preview builds. */
export function PendingBadge({ status, className = "" }: { status: Verification; className?: string }) {
  if (status !== "pending") return null;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-warn/40 bg-warn/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-warn ${className}`}
      title="Shown in preview only. Hidden from production until confirmed."
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-warn" />
      Pending verification
    </span>
  );
}
