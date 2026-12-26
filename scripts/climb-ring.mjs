// Writes src/data/climb.ts, the ring of the small Climb demo, from the demo repository's own sums.
// Usage: node scripts/climb-ring.mjs FOLDER   (the-climb-demo, with sums.js and data/market.json). With --json it prints instead.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const folder = process.argv[2].replace(/\/?$/, "/"), { dayOf, wordsOf } = await import(pathToFileURL(`${folder}sums.js`).href);
const day = dayOf(JSON.parse(readFileSync(`${folder}data/market.json`, "utf8")).sectors), words = wordsOf(day);
// The plan of the dial, as in the demo's app.js: a wedge as wide as the sector's share of the money, one ray a company, the ring at distance 1.
const TAU = Math.PI * 2, GAP = 0.36, AIR = 0.03, REACH = 0.46, held = (v, a, b) => Math.min(b, Math.max(a, v)), deg = (a) => +((a * 360) / TAU).toFixed(1);
const from = day.sectors.indexOf(day.loud); let angle = GAP / 2;
const sectors = day.sectors.map((_, i) => day.sectors[(from + i) % day.sectors.length]).map((s) => {
  const wide = (TAU - GAP) * s.share, a0 = angle + AIR / 2, a1 = angle + wide - AIR / 2; angle += wide;
  const room = s.companies.map((c) => Math.sqrt(c.today) + 22), all = room.reduce((a, b) => a + b, 0); let at = 0;
  const dots = s.companies.map((c, i) => { const a = a0 + 0.012 + (a1 - a0 - 0.024) * ((at + room[i] / 2) / all); at += room[i];
    return [deg(a), +(1 + (REACH * held(c.change, -8, 8)) / 5).toFixed(3), +(1 + REACH * Math.log2(held(c.times, 0.5, 3))).toFixed(3), +(0.0118 * Math.sqrt(c.today / 1000)).toFixed(4)]; });
  return { name: s.name, times: +s.times.toFixed(1), arc: [deg(a0), deg(a1)], dots };
});
const every = day.sectors.flatMap((s) => s.companies), up = every.filter((c) => c.change > 0).length, down = every.filter((c) => c.change < 0).length;
const plain = (s) => s.replaceAll("\u00a0", " "), n = day.unusual.companies.length;
const readings = {
  price: { name: words.price.name, kicker: words.price.kicker, line: words.price.line, more: `${up} of the ${every.length} companies rose and ${down} fell.` },
  usual: { name: words.usual.name, kicker: words.usual.kicker, line: words.usual.line.replace(`All ${n} companies`, `All ${n}`), more: plain(words.aside) },
};
if (process.argv.includes("--json")) console.log(JSON.stringify({ sectors, readings }));
else writeFileSync(new URL("../src/data/climb.ts", import.meta.url), `/* Written by scripts/climb-ring.mjs from the sums and records of github.com/yashk3105/the-climb-demo (sums.js, data/market.json). Don't edit by hand.
   The market is invented. A dot: its angle in degrees from the top, its distance by price change, its distance by money against its own usual, its radius. The ring is at distance 1. */
export type Dot = readonly [angle: number, price: number, usual: number, size: number];
export type Reading = "price" | "usual";
export const readings: Record<Reading, { name: string; kicker: string; line: string; more: string }> = ${JSON.stringify(readings, null, 2)};
export const sectors: ReadonlyArray<{ name: string; times: number; arc: readonly [number, number]; dots: readonly Dot[] }> = [
${sectors.map((s) => "  " + JSON.stringify(s)).join(",\n")},
];
`);
