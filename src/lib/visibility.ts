import type { Verifiable } from "@/types/content";

/**
 * Pending (unconfirmed) content is only rendered in preview builds.
 * Production builds publish "verified" and "provided" facts only.
 */
export const SHOW_PENDING = process.env.NEXT_PUBLIC_SHOW_PENDING === "true";

export function isVisible(item: Verifiable, showPending = SHOW_PENDING): boolean {
  return item.status !== "pending" || showPending;
}

export function visible<T extends Verifiable>(items: T[], showPending = SHOW_PENDING): T[] {
  return items.filter((i) => isVisible(i, showPending));
}
