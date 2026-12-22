// How Mastery picks the next question, written again for the demo page. No AI: one number for each topic, replayed from the answers.
const HARD = { 1: -0.8, 2: 0.2, 3: 1.2 }, AIM = 0.75, GAP = 3, STUCK = 3;
export const chance = (known, level) => 1 / 3 + (2 / 3) / (1 + Math.exp(-1.2 * (known - HARD[level])));

/** Goes through all answers in order. `overall` lets a good or bad run shift topics that were not asked yet. */
export function replay(topics, answers) {
  const by = Object.fromEntries(topics.map((t, order) => [t.id, { ...t, order, known: 0, n: 0, row: 0, fails: 0, turn: null }])); let overall = 0;
  answers.forEach(({ q, right }, i) => {
    const t = by[q.topic], got = right ? 1 : 0, p = chance(t.known + overall, q.level);
    t.known += Math.max(0.5, 1.6 / (1 + 0.25 * t.n)) * (got - p); overall += 0.2 * (got - p);
    t.n++; t.row = right ? t.row + 1 : 0; t.fails = right ? 0 : t.fails + 1; t.turn = i + 1;
  });
  return { by, overall };
}

/** The next question: the topic where an answer helps most, at the level that should go right about 3 times in 4. */
export function choose(topics, bank, answers) {
  const { by, overall } = replay(topics, answers), turn = answers.length, asked = {}, last = {}, slips = {};
  answers.forEach(({ q, right }, i) => { asked[q.id] = i + 1; last[q.kind] = i + 1; if (!right) slips[q.habit] = (slips[q.habit] || 0) + 1; });
  const missed = new Set(answers.filter((a) => !a.right && !answers[last[a.q.kind] - 1].right).map((a) => a.q.kind));
  const of = (t) => bank.filter((q) => q.topic === t.id), rest = (t) => (t.turn ? turn - t.turn : 99), cands = Object.values(by).filter((t) => t.fails < STUCK);
  if (!cands.length) return null;
  const first = cands.filter((t) => rest(t) >= (t.row === 0 ? GAP : 2)), second = cands.filter((t) => rest(t) >= 1), fresh = first.length ? first : second.length ? second : cands;
  const score = (t) => 1 - chance(t.known + overall, 2) + (t.n ? (t.row ? -0.25 : 0.5) : 0.25) + (of(t).some((q) => slips[q.habit] >= 2) ? 0.15 : 0);
  const t = fresh.reduce((a, b) => (score(b) > score(a) ? b : a)), qs = of(t), kinds = new Set(qs.map((q) => q.kind)).size;
  const fit = (q) => { const again = asked[q.id] || 0; return [turn - (last[q.kind] ?? -99) < GAP && kinds > 1 ? 1 : 0, Math.abs(chance(t.known + overall, q.level) - AIM) - (missed.has(q.kind) ? 0.12 : 0) + (again ? 0.3 : 0), again, q.id]; };
  const less = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; };
  const q = qs.reduce((a, b) => (less(fit(b), fit(a)) ? b : a));
  const why = missed.has(q.kind) ? "The same idea as one you missed, with other values" : !t.n ? "You haven't been tested on this yet" : t.row === 0 ? "The last one on this topic went wrong" : q.level === 3 && t.row >= 2 ? `Harder: ${t.row} right in a row on this topic` : "It can win you the most right now";
  return { q, why, p: chance(t.known + overall, q.level) };
}
