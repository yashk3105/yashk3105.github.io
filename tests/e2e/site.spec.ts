import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const clean = async (page: Page) => { const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze(); expect(r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target + " " + (n.any[0]?.message ?? "")).join(" | ")}`)).toEqual([]); };
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));

for (const theme of ["dark", "light"]) test(`accessible in ${theme}`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
  await page.goto("/"); await expect(page.locator("html")).toHaveAttribute("data-theme", theme); await clean(page);
  await page.getByRole("button", { name: "30-second brief" }).click(); await expect(page.getByRole("dialog")).toBeVisible(); await page.waitForTimeout(100); await clean(page); await page.keyboard.press("Escape");
  await page.goto("/?work=clinical-agentic-ai-platform"); await expect(page.getByRole("dialog")).toBeVisible(); await page.waitForTimeout(100); await clean(page);
  await page.goto("/projects/clinical-agentic-ai-platform/"); await clean(page);
});
test("the nav is frosted", async ({ page }) => { await page.goto("/"); expect(await page.locator("header nav").evaluate((n) => getComputedStyle(n).backdropFilter)).toContain("blur(16px)"); });
test("nothing scrolls sideways", async ({ page }) => { for (const u of ["/", "/projects/claims-automation-analytics/", "/nope/"]) { await page.goto(u); if (u === "/nope/") errors.length = 0; expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); } });
test("the role lens reorders the work, works by keyboard and survives a reload", async ({ page }) => {
  await page.goto("/"); const first = page.locator("#architecture article h3").first(); await expect(first).toContainText("Evaluation");
  await page.getByRole("radio", { name: "Senior SDE" }).click(); await expect(first).toContainText("Black Swan"); await expect(page.locator("#impact dd").first()).toContainText("2,438"); await expect(page.locator("#architecture article")).toHaveCount(4);
  await page.keyboard.press("ArrowRight"); await expect(page.getByRole("radio", { name: "Forward Deployed (FDE)" })).toBeFocused(); await expect(first).toContainText("Clinical");
  expect(page.url()).toContain("lens=fde"); await page.reload(); await expect(first).toContainText("Clinical");
});
test("a case study opens in a drawer, explains each part, and Back closes it", async ({ page }) => {
  await page.goto("/"); const link = page.getByRole("link", { name: /Evaluation & Observability/ }); await link.click(); const d = page.getByRole("dialog"); await expect(d).toBeVisible();
  await d.getByRole("button", { name: "Scoring" }).click(); await expect(d.getByRole("heading", { name: "Scoring" })).toBeVisible(); await expect(d.getByText("Code checks are cheap")).toBeVisible();
  await page.goBack(); await expect(d).toBeHidden(); await link.click(); await expect(d).toBeVisible(); await page.keyboard.press("Escape"); await expect(d).toBeHidden(); await expect(link).toBeFocused();
});
test("the command palette runs by keyboard", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium"); await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/"); await page.keyboard.press("ControlOrMeta+k"); const box = page.getByRole("combobox"); await expect(box).toBeFocused();
  await box.fill("copy"); await page.keyboard.press("Enter"); await expect(page.getByRole("status").filter({ hasText: "Email copied" })).toBeVisible(); expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("@");
  await page.keyboard.press("ControlOrMeta+k"); await box.fill("light theme"); await page.keyboard.press("Enter"); await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.keyboard.press("ControlOrMeta+k"); await box.fill("experience"); await page.keyboard.press("Enter"); await expect(page.locator("#experience-title")).toBeInViewport();
  await page.keyboard.press("ControlOrMeta+k"); await box.fill("preview"); await page.keyboard.press("Enter"); await expect(page.getByRole("dialog", { name: "Resume" })).toBeVisible();
});
test("experience and skills respond", async ({ page }) => {
  await page.goto("/"); await page.getByRole("button", { name: /Elevance Health/ }).click(); await expect(page.getByText("Claims data engineering")).toBeVisible();
  await page.getByRole("button", { name: "Snowflake", exact: true }).click(); await expect(page.locator("#systems").getByRole("heading", { name: "Snowflake" })).toBeVisible(); await expect(page.locator("#systems").getByText(", uses Snowflake")).toHaveCount(1);
});
test("the content is there without JavaScript", async ({ browser }) => { const c = await browser.newContext({ javaScriptEnabled: false }); const p = await c.newPage(); await p.goto("http://localhost:4173/"); await expect(p.getByText("2,438").last()).toBeVisible(); await p.getByRole("link", { name: /Clinical Agentic/ }).click(); await expect(p.getByRole("heading", { level: 1 })).toContainText("Clinical"); await c.close(); });
test("résumé PDF downloads", async ({ request }) => { const r = await request.get("/resume/Yash_Khairnar_Resume.pdf"); expect(r.status()).toBe(200); expect(r.headers()["content-type"]).toContain("pdf"); });
test("the portrait resolves from signal to photo, and shows the signal under the pointer", async ({ page }) => {
  await page.goto("/"); const box = page.locator(".portrait"), reveal = () => box.evaluate((n) => parseFloat(getComputedStyle(n).getPropertyValue("--reveal")));
  await page.locator("#systems").scrollIntoViewIfNeeded(); await box.scrollIntoViewIfNeeded(); await expect(box).toHaveAttribute("data-seen", "1"); await expect.poll(reveal).toBe(110);
  await expect(page.getByRole("img", { name: "Portrait of Yash Khairnar" })).toBeVisible(); expect(await box.locator("canvas").evaluate((c: HTMLCanvasElement) => c.width)).toBe(1280);
  await box.hover(); await expect(box).toHaveAttribute("data-lens", "1"); await page.mouse.move(2, 2); await expect(box).not.toHaveAttribute("data-lens", "1");
});
