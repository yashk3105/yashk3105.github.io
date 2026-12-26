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
  await page.getByRole("radio", { name: "Senior SDE" }).click(); await expect(first).toContainText("Black Swan"); await expect(page.locator("#impact [data-group]").first()).toContainText("2,613"); await expect(page.locator("#architecture article")).toHaveCount(4);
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
  await page.goto("/"); await page.waitForLoadState("networkidle"); await page.keyboard.press("ControlOrMeta+k"); const box = page.getByRole("combobox"); await expect(box).toBeFocused();
  await box.fill("copy"); await page.keyboard.press("Enter"); await expect(page.getByRole("status").filter({ hasText: "Email copied" })).toBeVisible(); expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("@");
  await page.keyboard.press("ControlOrMeta+k"); await box.fill("light theme"); await page.keyboard.press("Enter"); await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.keyboard.press("ControlOrMeta+k"); await box.fill("experience"); await page.keyboard.press("Enter"); await expect(page.locator("#experience-title")).toBeInViewport();
  await page.keyboard.press("ControlOrMeta+k"); await box.fill("preview"); await page.keyboard.press("Enter"); await expect(page.getByRole("dialog", { name: "Resume" })).toBeVisible();
});
test("experience and skills respond", async ({ page }) => {
  await page.goto("/"); await page.getByRole("button", { name: /Elevance Health/ }).click(); await expect(page.getByText("Claims data engineering")).toBeVisible();
  await page.getByRole("button", { name: "Snowflake", exact: true }).click(); await expect(page.locator("#systems").getByText("Snowflake", { exact: false }).filter({ visible: true }).nth(1)).toBeVisible(); await expect(page.locator("#systems").getByRole("button", { name: /Platform|Pipeline|Modernization/ }).filter({ visible: true })).toHaveText(["Clinical Agentic AI Platform"]);
});
test("the content is there without JavaScript", async ({ browser }) => { const c = await browser.newContext({ javaScriptEnabled: false }); const p = await c.newPage(); await p.goto("http://localhost:4173/"); await expect(p.getByText("2,613").last()).toBeVisible(); await p.getByRole("link", { name: /Clinical Agentic/ }).click(); await expect(p.getByRole("heading", { level: 1 })).toContainText("Clinical"); await c.close(); });
test("résumé PDF downloads", async ({ request }) => { const r = await request.get("/resume/Yash_Khairnar_Resume.pdf"); expect(r.status()).toBe(200); expect(r.headers()["content-type"]).toContain("pdf"); });
test("the portrait resolves from signal to photo, and shows the signal under the pointer", async ({ page }) => {
  await page.goto("/"); const box = page.locator(".portrait"), reveal = () => box.evaluate((n) => parseFloat(getComputedStyle(n).getPropertyValue("--reveal")));
  await page.locator("#systems").scrollIntoViewIfNeeded(); await box.scrollIntoViewIfNeeded(); await expect(box).toHaveAttribute("data-seen", "1"); await expect.poll(reveal).toBe(110);
  await expect(page.getByRole("img", { name: "Portrait of Yash Khairnar" })).toBeVisible(); expect(await box.locator("canvas").evaluate((c: HTMLCanvasElement) => c.width)).toBe(1280);
  await box.hover(); await expect(box).toHaveAttribute("data-lens", "1"); await page.mouse.move(2, 2); await expect(box).not.toHaveAttribute("data-lens", "1");
});
test("the hero network reroutes, gives up honestly, and recovers", async ({ page }) => {
  await page.goto("/"); const hit = page.getByRole("button", { name: "Break a node" }), route = page.locator("#top .route"), before = await route.getAttribute("d");
  await hit.click(); await expect(page.getByText("1 down. The request found another way.")).toBeVisible(); expect(await route.getAttribute("d")).not.toBe(before);
  for (let i = 0; i < 9 && await hit.count(); i++) await hit.click();
  await expect(page.getByText(/failures to stop it/)).toBeVisible(); await expect(route).toHaveCount(0);
  await page.getByRole("button", { name: "Bring it back" }).click(); await expect(route).toHaveAttribute("d", before!);
  await page.locator('[data-node="11"]').click(); await expect(page.getByText("1 down.")).toBeVisible();
});
test("an outcome opens, and leads to its case study", async ({ page }) => {
  await page.goto("/"); const row = page.locator("#experience details").filter({ hasText: "Clinical agentic AI" }); await expect(row.getByText(/^I architected an agentic platform/)).toBeHidden();
  await row.locator("summary").click(); await expect(row.getByText(/^I architected an agentic platform/)).toBeVisible(); await row.getByRole("button", { name: "See how it was built" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { level: 2, name: /Clinical Agentic/ }).or(page.getByRole("dialog").getByText("Clinical Agentic AI Platform")).first()).toBeVisible();
});
test("the pursuit drawings finish, rest complete, and replay", async ({ page }) => {
  await page.goto("/"); const art = page.locator(".motif").first(); await art.scrollIntoViewIfNeeded(); await expect(art).toHaveAttribute("data-play", "true"); await expect(art).not.toHaveAttribute("data-play", "true");
  expect(await art.locator("path").last().evaluate((n) => getComputedStyle(n).strokeDashoffset)).toBe("0px"); await page.mouse.move(1, 1); await art.hover(); await expect(art).toHaveAttribute("data-play", "true");
});
test("the next case study opens at the top, and Back returns", async ({ page }) => {
  await page.goto("/?work=agentic-ai-evaluation-observability"); const d = page.getByRole("dialog"); await d.getByRole("button", { name: /Next case study/ }).click();
  await expect(d.getByRole("heading", { level: 2 })).toContainText("Black Swan"); expect(await d.evaluate((n) => n.scrollTop)).toBe(0); await page.goBack(); await expect(d.getByRole("heading", { level: 2 })).toContainText("Evaluation");
});
test("each case study has an experiment that answers", async ({ page }) => {
  const open = async (slug: string) => { await page.goto(`/projects/${slug}/`); return page.locator(".lab"); };
  let lab = await open("agentic-ai-evaluation-observability"); await expect(lab.getByRole("button", { name: /Tool call/ })).toBeDisabled(); await lab.getByRole("button", { name: "Full trace" }).click(); await lab.getByRole("button", { name: /Plan/ }).click(); await expect(lab.getByText("This step is fine. The plan")).toBeVisible(); await lab.getByRole("button", { name: /Tool call/ }).click(); await expect(lab.getByText(/^Found it/)).toBeVisible();
  lab = await open("clinical-agentic-ai-platform"); await lab.getByRole("button", { name: "A patient record" }).click(); await expect(lab.getByText(/^Stopped/)).toBeVisible(); await lab.getByRole("button", { name: "An aggregated summary" }).click(); await expect(lab.getByText(/^It passes/)).toBeVisible();
  lab = await open("black-swan-multi-model-ai-platform"); await lab.getByRole("switch", { name: "AI writer" }).click(); await expect(lab.getByText(/The AI reviewer writes, the backup model reviews/)).toBeVisible(); await lab.getByRole("switch", { name: "Backup model" }).click(); await expect(lab.getByText(/stays blocked/)).toBeVisible(); await lab.getByRole("switch", { name: "AI reviewer" }).click(); await expect(lab.getByText(/^Writing waits/)).toBeVisible(); await lab.getByRole("switch", { name: "Local model" }).click(); await expect(lab.getByText(/^All four are out/)).toBeVisible();
  lab = await open("claims-automation-analytics"); for (let i = 0; i < 3; i++) await lab.getByRole("button", { name: "Move one" }).click(); await expect(lab.getByRole("button", { name: "Move one" })).toBeDisabled(); for (let i = 0; i < 5; i++) await lab.getByRole("button", { name: "Roll one back" }).click(); await expect(lab.getByText(/never stopped/)).toBeVisible();
});
for (const theme of ["dark", "light"]) test(`experiments are accessible in ${theme}`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
  for (const s of ["agentic-ai-evaluation-observability", "black-swan-multi-model-ai-platform", "claims-automation-analytics"]) { await page.goto(`/projects/${s}/`); await clean(page); }
});
test("each project has a small version that answers", async ({ page }) => {
  await page.goto("/"); const team = page.locator("#project-ai-team"), flood = page.locator("#project-rate-limiter"), quiz = page.locator("#project-mastery");
  await team.getByRole("button", { name: "Push it to GitHub" }).click(); await expect(team.getByText("Refused", { exact: true })).toBeVisible(); await team.getByRole("button", { name: "Write the code" }).click(); await expect(team.getByText("Allowed")).toBeVisible();
  await flood.getByRole("button", { name: "Send 12 at once" }).click(); await expect(flood.locator("[data-lane]").first()).toContainText("10 through"); await expect(flood.getByText(/Come back in/)).toHaveCount(2);
  await page.waitForTimeout(3200); await flood.getByRole("button", { name: "Send 12 at once" }).click(); await expect(flood.locator("[data-lane]").first()).toContainText("13 through"); await expect(flood.locator("[data-lane]").last()).toContainText("10 through");
  const code = quiz.locator("pre"), first = await code.innerText(); await quiz.locator("pre + div button").first().click(); await quiz.getByRole("button", { name: "Next question" }).click(); expect(await code.innerText()).not.toBe(first); await expect(quiz.getByText(/of 1 right so far/)).toBeVisible();
});
test("a wrong figure is caught, and a right one passes at its own precision", async ({ page }) => {
  await page.goto("/"); const one = page.locator("#projects article").first(), box = one.getByRole("textbox"), says = one.getByRole("status"), cell = (n: string) => one.getByRole("cell", { name: n });
  await expect(one).toHaveAttribute("id", "project-veriledger"); await expect(says).toContainText("$128.5 billion is wrong. The filing gives $155.2 billion"); await expect(cell("128,528")).toHaveClass(/outline-fault/);
  for (const right of ["155.2", "155", "155.24", "155.237"]) { await box.fill(right); await expect(says).toContainText(`$${right} billion is right`); await expect(box).toHaveAttribute("aria-invalid", "false"); }
  for (const wrong of ["155.3", "156", "155.23", "15.5"]) { await box.fill(wrong); await expect(says).toContainText(`$${wrong} billion is wrong`); await expect(box).toHaveAttribute("aria-invalid", "true"); }
  await box.fill(""); await expect(says).toContainText("Type a number");
  await one.getByRole("button", { name: "Last year's number" }).click(); await expect(says).toContainText("the wrong column"); await one.getByRole("button", { name: "Swap two digits" }).click(); await expect(says).toContainText("$515.2 billion is wrong"); await expect(says).toContainText("Two digits are swapped."); await expect(cell("128,528")).not.toHaveClass(/outline-fault/);
  await one.getByRole("button", { name: "The filing's figure" }).click(); await expect(box).toHaveValue("155.2"); await expect(says).toContainText("$155.2 billion is right");
});
test("each project's main button leads to its live page, the second to its repository", async ({ page }) => {
  await page.goto("/"); const all = page.locator("#projects article"); await expect(all).toHaveCount(7);
  for (const one of await all.all()) { const name = (await one.getAttribute("id"))!.replace("project-", ""); await expect(one.locator("a.btn-go")).toHaveAttribute("href", `https://yashk3105.github.io/${name}/`); await expect(one.locator("a.btn")).toHaveAttribute("href", `https://github.com/yashk3105/${name}`); }
  await page.goto("/projects/black-swan-multi-model-ai-platform/"); await expect(page.locator("article a.btn-go")).toHaveAttribute("href", "https://yashk3105.github.io/black-swan/"); await expect(page.locator('article a.btn[href$="github.com/yashk3105/black-swan"]')).toBeVisible();
});
test("the lab gives its saved verdict, and a stopped worker loses no event", async ({ page }) => {
  await page.goto("/"); const lab = page.locator("#project-agent-test-lab"), pipe = page.locator("#project-event-pipeline");
  await lab.getByRole("button", { name: "Read the refund rule only when unsure" }).click(); await expect(lab.getByText("Don't release.")).toBeVisible(); await expect(lab.getByText(/13 of 61 cases/)).toBeVisible();
  await lab.getByRole("button", { name: "End with an offer of more help" }).click(); await expect(lab.getByText("Can't tell.")).toBeVisible();
  const next = pipe.getByRole("button", { name: "Count the next 8" }), stop = pipe.getByRole("button", { name: "Stop the worker" });
  await next.click(); await expect(pipe.getByText("8 counted")).toBeVisible(); await stop.click(); await expect(stop).toBeDisabled(); await expect(pipe.getByText("8 counted")).toBeVisible(); await expect(pipe.getByText(/saved place is still 8/)).toBeVisible();
  await pipe.getByRole("button", { name: "Send the next worker" }).click(); await expect(pipe.getByText("15 counted")).toBeVisible(); for (let i = 0; i < 4; i++) await next.click();
  await expect(pipe.getByText("46 counted", { exact: true })).toBeVisible(); await expect(pipe.getByText(/You stopped a worker, and nothing is missing/)).toBeVisible();
});
test("the same day read twice: the loud sector gives way to the unusual one", async ({ page }) => {
  await page.goto("/"); const climb = page.locator("#project-the-climb-demo"), says = climb.getByRole("status"), screen = climb.getByRole("radio", { name: "As a screen shows it" }), usual = climb.getByRole("radio", { name: "Against its own usual" });
  await expect(climb.locator("svg[aria-hidden] circle.stroke-card")).toHaveCount(96); await expect(screen).toBeChecked(); await expect(says).toContainText("Power: Kelbarrow Power rose 7.4%.");
  const far = () => climb.locator('g[data-sector="Shipping"] circle').evaluateAll((all) => Math.min(...all.map((c) => new DOMMatrix(getComputedStyle(c).transform).e)));
  expect(await far()).toBeLessThan(100); await usual.click(); await expect(says).toContainText("Shipping: All 12 traded more than twice their usual money."); await expect.poll(far).toBeGreaterThan(146);
  await usual.press("ArrowLeft"); await expect(screen).toBeChecked(); await expect(screen).toBeFocused(); await expect(says).toContainText("Power");
});
test("the depth gauge reaches 18 m at the bottom of the page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto("/"); await page.waitForLoadState("networkidle");
  await expect(page.getByText("0 m", { exact: true })).toBeVisible(); await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" })); await expect(page.getByText("18 m", { exact: true })).toBeVisible();
});
test("on a phone, the hero leads to experience and a skill keeps its evidence beside it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto("/"); await page.waitForLoadState("networkidle");
  await expect(page.locator("#top").getByRole("link", { name: "Experience" })).toHaveAttribute("href", "#experience"); await expect(page.locator("#top").getByRole("link", { name: "Download resume" })).toBeHidden();
  await page.locator("#systems").getByRole("button", { name: "Snowflake" }).click(); await expect(page.locator("#systems").getByRole("button", { name: "Clinical Agentic AI Platform" }).first()).toBeVisible();
});
