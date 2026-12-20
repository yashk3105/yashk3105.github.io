import { lenses, type Lens, type LensId } from "@/data/portfolio";

export const getLens = (id: string | null | undefined): Lens => lenses.find((l) => l.id === id) ?? lenses[0];
export const isLens = (id: string | null): id is LensId => lenses.some((l) => l.id === id);

/** Puts the listed ids first, in that order, and keeps everything else after them. */
export function prioritize<T extends { id: string }>(items: T[], order: string[]): T[] {
  const rank = (id: string) => { const i = order.indexOf(id); return i < 0 ? order.length : i; };
  return items.map((item, i) => ({ item, i })).sort((a, b) => rank(a.item.id) - rank(b.item.id) || a.i - b.i).map((x) => x.item);
}
