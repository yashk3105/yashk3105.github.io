import fs from "node:fs";
import { describe, expect, it } from "vitest";
import * as data from "@/data/portfolio";
import { getLens, prioritize } from "@/lib/lens";

const { lenses, metrics, projects, roles, skills, domains, profile } = data;
const ids = (list: Array<{ id: string }>) => list.map((x) => x.id);

describe("content", () => {
  it("keeps client engagements free of figures", () => {
    const ibm = JSON.stringify([projects.filter((p) => p.timeframe === "IBM"), roles]);
    expect(ibm).not.toMatch(/\d+(\.\d+)?\s?%|\$\s?\d|\d[\d,]*\+|\d+x\b/);
    expect(JSON.stringify(data)).not.toMatch(/\d\s?%|\$\s?\d|lorem|\[your/i);
  });
  it("links every id to something real", () => {
    for (const p of projects) {
      const nodes = ids(p.nodes); expect(new Set(nodes).size).toBe(nodes.length);
      expect(new Set(p.nodes.map((n) => `${n.col},${n.row}`)).size).toBe(nodes.length);
      for (const [a, b] of p.edges) { expect(nodes).toContain(a); expect(nodes).toContain(b); }
      expect(ids(p.deepDive.map((d) => ({ id: d.topic })))).toEqual(["Scalability", "Reliability", "Observability"]);
    }
    for (const s of skills) { expect(ids(domains)).toContain(s.domain); for (const p of s.projects) expect(ids(projects)).toContain(p); }
    for (const l of lenses) { for (const m of l.metrics) expect(ids(metrics)).toContain(m); for (const s of l.skills) expect(ids(skills)).toContain(s); expect([...l.projects].sort()).toEqual(ids(projects).sort()); }
  });
  it("keeps one fact the same everywhere", () => { const all = JSON.stringify(data); for (const n of all.match(/\d,\d{3}/g) ?? []) expect(["2,438", "2,400"]).toContain(n); expect(all).not.toMatch(/4\.5\+/); });
  it("has the résumé file it links to", () => expect(fs.statSync(`public${profile.resumePdf}`).size).toBeGreaterThan(10_000));
});
describe("role lens", () => {
  it("moves the listed items first and keeps the rest", () => expect(prioritize([{ id: "a" }, { id: "b" }, { id: "c" }], ["c", "a"]).map((x) => x.id)).toEqual(["c", "a", "b"]));
  it("falls back to everything", () => expect(getLens("nope").id).toBe("all"));
});
