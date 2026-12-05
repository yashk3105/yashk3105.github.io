import { expect, test } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

test.describe("home", () => {
  test("communicates who, what and how to act above the fold", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Yash Khairnar | Technical Lead | AI Engineer | Forward Deployed Engineer");
    await expect(page.getByRole("heading", { level: 1, name: "Yash Khairnar" })).toBeVisible();
    await expect(page.getByText("Forward Deployed Engineer").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /explore my work/i })).toBeVisible();
  });

  test("has no broken internal links or placeholder URLs", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")!));
    for (const h of hrefs) expect(h).not.toMatch(/INSERT|example\.com|^#$|^$/);
    const internal = [...new Set(hrefs.filter((h) => h.startsWith("/")).map((h) => h.split("#")[0]))];
    for (const path of internal) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
    }
    const ids = [...new Set(hrefs.filter((h) => h.includes("#")).map((h) => h.split("#")[1]).filter(Boolean))];
    for (const id of ids) await expect(page.locator(`[id="${id}"]`), `#${id}`).toHaveCount(1);
  });

  test("does not publish unverified content in production", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/Pending verification|Step Functions|Tennis|IBM Consulting|github\.com/);
    expect(text).toMatch(/Technical Lead \| AI Engineer \| Forward Deployed Engineer/);
  });

  test("has no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("theme preference persists across reloads", async ({ page }) => {
    await page.goto("/");
    const html = page.locator("html");
    const switcher = page.getByRole("radiogroup", { name: "Color theme" }).first();
    if (!(await switcher.isVisible())) await page.getByRole("button", { name: /open menu/i }).click();
    await page.getByRole("radio", { name: "Light theme" }).locator("visible=true").first().click();
    await expect(html).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "light");
  });

  test("profile panel shows the essentials beside About", async ({ page }) => {
    await page.goto("/#about");
    const about = page.locator("#about");
    await expect(about.getByText("Technical Lead | AI Engineer | Forward Deployed Engineer")).toBeVisible();
    await expect(about.getByText(/Developer Senior, 2021–2023/)).toBeVisible();
    await expect(about.getByRole("link", { name: /Résumé/ })).toBeVisible();
  });

  test("architecture lab runs a failure scenario", async ({ page }) => {
    await page.goto("/#architecture");
    await page.getByRole("tab", { name: "Backend API" }).click();
    await page.getByRole("button", { name: "API timeout" }).click();
    const log = page.getByRole("list", { name: "Simulation log" });
    await expect(log.getByText(/Circuit breaker opens/)).toBeVisible({ timeout: 15_000 });
    await expect(log.getByText(/degraded response/)).toBeVisible({ timeout: 15_000 });
  });

  test("Ask about Yash answers from site content", async ({ page }) => {
    await page.goto("/#ask");
    await page.getByLabel(/ask a question/i).fill("Does he use Python?");
    await page.getByRole("button", { name: "Ask", exact: true }).click();
    await expect(page.getByText(/Primary language for data validation/)).toBeVisible();
  });
});

test.describe("navigation", () => {
  test("command palette opens with keyboard and navigates", async ({ page, isMobile }) => {
    test.skip(isMobile, "Keyboard shortcut is a desktop affordance");
    await page.goto("/");
    await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: /command palette/i });
    await expect(dialog).toBeVisible();
    await page.keyboard.type("experience");
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#experience/);
  });

  test("mobile menu opens, navigates and closes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "Mobile only");
    await page.goto("/");
    await page.getByRole("button", { name: /open menu/i }).click();
    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: /Projects/ }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#projects/);
  });

  test("case study page renders with table of contents and next link", async ({ page }) => {
    await page.goto("/projects/clinical-agentic-ai-platform/");
    await expect(page.getByRole("heading", { level: 1, name: /Clinical Agentic AI Platform/ })).toBeVisible();
    await expect(page.getByText(/Illustrative architecture/).first()).toBeVisible();
    await page.getByRole("button", { name: /Human review/ }).click();
    await expect(page.getByRole("heading", { name: "Human review", level: 4 })).toBeVisible();
    await expect(page.getByRole("link", { name: /Next case study/ })).toBeVisible();
  });

  test("unverified project pages are not generated", async ({ request }) => {
    const res = await request.get("/projects/fullstack-dotnet-react/");
    expect(res.status()).toBe(404);
  });
});

test.describe("accessibility (axe, WCAG 2.2 AA)", () => {
  for (const theme of ["dark", "light"] as const) {
    for (const path of ["/", "/projects/clinical-agentic-ai-platform/"]) {
      test(`${path} in ${theme} mode has no violations`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
        await page.addInitScript(() => localStorage.setItem("matrix", "off"));
        await page.goto(path);
        await page.waitForTimeout(300);
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        const summary = results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`);
        expect(summary).toEqual([]);
      });
    }
  }

  test("/ in Matrix mode (default) has no violations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-matrix", "on");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
});

test("Matrix is the default; the blue pill leaves it, typing neo brings it back", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-matrix", "on");
  await page.getByRole("radio", { name: /blue pill/i }).first().click();
  await expect(page.locator("html")).not.toHaveAttribute("data-matrix", "on");
  await page.locator("body").click({ position: { x: 5, y: 300 } });
  await page.keyboard.type("neo");
  await expect(page.locator("html")).toHaveAttribute("data-matrix", "on");
});

test.describe("pill gate", () => {
  test("a first visit chooses a pill before the landing page; red keeps the Matrix look", async ({ gated: page }) => {
    await page.goto("/");
    const gate = page.getByRole("dialog", { name: "Choose your pill." });
    await expect(gate).toBeVisible();
    await expect(page.locator("main")).toHaveAttribute("inert", "");
    await gate.getByRole("button", { name: /red pill/i }).click();
    await expect(gate).toBeHidden({ timeout: 5_000 });
    await expect(page.locator("html")).toHaveAttribute("data-matrix", "on");
    await expect(page.locator("main")).not.toHaveAttribute("inert", "");
    await expect(page.getByRole("link", { name: /explore my work/i })).toBeVisible();
    // Same session: no gate on reload.
    await page.reload();
    await expect(page.getByRole("dialog", { name: "Choose your pill." })).toHaveCount(0);
  });

  test("the blue pill opens the classic look (keyboard)", async ({ gated: page, isMobile }) => {
    test.skip(isMobile, "Keyboard path is a desktop affordance");
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/");
    await expect(page.getByRole("dialog", { name: "Choose your pill." })).toBeVisible();
    await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
    await page.keyboard.press("b");
    await expect(page.getByRole("dialog", { name: "Choose your pill." })).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveAttribute("data-matrix", "on");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("deep links skip the gate", async ({ gated: page }) => {
    await page.goto("/#contact");
    await expect(page.getByRole("dialog", { name: "Choose your pill." })).toHaveCount(0);
  });

  test("the gate has no accessibility violations", async ({ gated: page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("dialog", { name: "Choose your pill." })).toBeVisible();
    const results = await new AxeBuilder({ page })
      .include(".pill-gate")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
});

test.describe("SEO", () => {
  test("ships metadata, structured data, sitemap and robots", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Technical Lead, AI Engineer and Forward Deployed Engineer/);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
    expect(ld["@graph"][0]["@type"]).toBe("Person");
    expect((await request.get("/sitemap.xml")).status()).toBe(200);
    expect(await (await request.get("/robots.txt")).text()).toMatch(/Allow: \//);
    expect((await request.get("/og.png")).status()).toBe(200);
  });
});
