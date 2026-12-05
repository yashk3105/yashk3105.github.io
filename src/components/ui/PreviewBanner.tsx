import { SHOW_PENDING } from "@/lib/visibility";

/** Shown only in preview builds (NEXT_PUBLIC_SHOW_PENDING=true). */
export function PreviewBanner() {
  if (!SHOW_PENDING) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-warn/40 bg-bg/90 px-4 py-2 text-center font-mono text-[11px] text-warn backdrop-blur">
      Preview build: items marked “Pending verification” are hidden in production until confirmed.
    </div>
  );
}
