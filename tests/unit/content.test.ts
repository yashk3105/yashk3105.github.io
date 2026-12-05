import { describe, expect, it } from "vitest";
import { links } from "@/data/site";
import { metrics, roles, education, interests } from "@/content/profile";
import { projects } from "@/content/projects";
import { skills } from "@/content/skills";
import { labSystems } from "@/content/architecture-lab";
import { visible } from "@/lib/visibility";

describe("content integrity", () => {
  it("never ships placeholder or fake URLs", () => {
    for (const l of links) {
      if (l.href === null) continue;
      expect(l.href).not.toMatch(/INSERT|example\.com|placeholder|lorem/i);
      expect(l.href).toMatch(/^(https:\/\/|mailto:|\/)/);
    }
    for (const p of projects) for (const l of p.links) expect(l.href).toMatch(/^https:\/\//);
  });

  it("references only existing metrics, projects and skills", () => {
    const metricIds = new Set(metrics.map((m) => m.id));
    const projectIds = new Set(projects.map((p) => p.id));
    for (const p of projects) for (const r of p.results) expect(metricIds).toContain(r);
    for (const s of skills) for (const id of s.projects) expect(projectIds).toContain(id);
    for (const r of roles) for (const id of r.projects) expect(projectIds).toContain(id);
    for (const m of metrics) if (m.projectId) expect(projectIds).toContain(m.projectId);
  });

  it("has unique ids", () => {
    for (const list of [skills, projects, metrics, roles]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("hides every unverified metric, interest and project from production", () => {
    expect(visible(metrics, false).every((m) => m.status !== "pending")).toBe(true);
    expect(visible(interests, false).every((i) => i.status !== "pending")).toBe(true);
    expect(visible(projects, false).map((p) => p.id)).not.toContain("fullstack");
    expect(visible(skills, false).some((s) => s.status === "pending")).toBe(false);
  });

  it("matches the résumé's employment dates", () => {
    const ibm = roles.find((r) => r.company === "IBM")!;
    expect(ibm.start).toBe("2023-11");
    expect(ibm.current).toBe(true);
    expect(ibm.functionalTitle).toBe("Technical Lead | AI Engineer | Forward Deployed Engineer");
    expect(roles.find((r) => r.id === "previous")?.start).toBe("2021-06");
  });

  it("never says IBM Consulting", () => {
    expect(JSON.stringify({ roles, metrics, projects, skills })).not.toMatch(/IBM Consulting|Client:/);
  });

  it("lists the two degrees from the brief", () => {
    expect(education.map((e) => e.school)).toEqual(["Georgia State University", "SRM University"]);
  });

  it("does not present proficiency percentages for skills", () => {
    for (const s of skills) expect(`${s.name} ${s.usage}`).not.toMatch(/\d+\s?%/);
  });

  it("lab simulations only reference nodes that exist", () => {
    for (const sys of labSystems) {
      const ids = new Set(sys.nodes.map((n) => n.id));
      for (const e of sys.edges) {
        expect(ids).toContain(e.from);
        expect(ids).toContain(e.to);
      }
      for (const f of sys.failures) for (const s of f.steps) expect(ids).toContain(s.node);
    }
  });
});
