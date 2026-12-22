// The two limiters from python/ and java/, written again for the live demo page.
// tests/demo.mjs runs the shared cases against them. For real use, take the Python or Java version.
const view = new DataView(new ArrayBuffer(8));
/** The distance from x to the next number a double can hold. */
export function ulp(x) {
  x = Math.abs(x); view.setFloat64(0, x); view.setBigInt64(0, view.getBigInt64(0) + 1n);
  return view.getFloat64(0) - x;
}
const good = (...v) => v.every((x) => Number.isFinite(x) && x > 0);

export class TokenBucket {
  constructor(capacity, refillPerSecond, clock) {
    if (!good(capacity, refillPerSecond)) throw new RangeError("capacity and refillPerSecond must be finite and above 0");
    Object.assign(this, { capacity, rate: refillPerSecond, clock, slack: Math.max(1e-9, 4 * ulp(capacity)), buckets: new Map() });
  }
  /** Tokens in the bucket now, without taking any. For the picture. */
  level(client) { const b = this.buckets.get(client); return b ? this.refilled(b, this.clock()) : this.capacity; }
  refilled({ tokens, latest }, now) { return Math.min(this.capacity, tokens + Math.max(0, now - latest) * this.rate); }
  allow(client, cost = 1) {
    if (!good(cost)) throw new RangeError("cost must be finite and above 0");
    const now = this.clock(), b = this.buckets.get(client) || { tokens: this.capacity, latest: now };
    let tokens = this.refilled(b, now), allowed = false, retryAfter = null;
    const latest = Math.max(b.latest, now);
    if (cost <= this.capacity) {
      if (tokens + this.slack >= cost) { allowed = true; retryAfter = 0; tokens -= cost; }
      else retryAfter = this.wait(tokens, cost, latest);
    }
    this.buckets.set(client, { tokens, latest });
    return { allowed, remaining: Math.max(0, Math.floor(tokens + this.slack)), retryAfter };
  }
  wait(tokens, cost, latest) {
    const wait = (cost - tokens) / this.rate; let ready = latest + wait, step = ulp(ready);
    while (tokens + (ready - latest) * this.rate + this.slack < cost) { ready += step; step *= 2; }
    return Math.max(wait, ready - latest);
  }
}

export class SlidingWindow {
  constructor(limit, windowSeconds, clock) {
    if (!good(limit, windowSeconds)) throw new RangeError("limit and windowSeconds must be finite and above 0");
    Object.assign(this, { limit, window: windowSeconds, clock, ceiling: limit + Math.max(1e-9, 4 * ulp(limit)), logs: new Map() });
  }
  /** Calls that still count now. For the picture. */
  entries(client) { const now = this.clock(); return (this.logs.get(client)?.entries || []).filter((e) => now - e.at < this.window); }
  allow(client, cost = 1) {
    if (!good(cost)) throw new RangeError("cost must be finite and above 0");
    const now = this.clock(), log = this.logs.get(client) || { entries: [], latest: now };
    this.logs.set(client, log); log.latest = Math.max(log.latest, now);
    while (log.entries.length && log.latest - log.entries[0].at >= this.window) log.entries.shift();
    let used = log.entries.reduce((n, e) => n + e.cost, 0), allowed = false, retryAfter = null;
    if (cost <= this.limit) {
      if (used + cost <= this.ceiling) { allowed = true; retryAfter = 0; used += cost; log.entries.push({ at: log.latest, cost }); }
      else retryAfter = this.wait(log, used + cost - this.ceiling);
    }
    return { allowed, remaining: Math.max(0, Math.floor(this.ceiling - used)), retryAfter };
  }
  wait(log, excess) {
    let at = log.latest;
    for (const e of log.entries) { excess -= e.cost; at = e.at; if (excess <= 0) break; }
    let ready = at + this.window, step = ulp(ready);
    while (ready - at < this.window) { ready += step; step *= 2; }
    let wait = ready - log.latest; step = ulp(wait);
    while (log.latest + wait < ready) { wait += step; step *= 2; }
    return wait;
  }
}
