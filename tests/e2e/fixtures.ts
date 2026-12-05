import { test as base, expect } from "@playwright/test";

/**
 * Most specs test the landing page itself, so they start as a visitor who has already taken a
 * pill this session (the gate has its own spec). Use `gated` for a first-time visit.
 */
export const test = base.extend<{ gated: import("@playwright/test").Page }>({
  page: async ({ page }, provide) => {
    await page.addInitScript(() => sessionStorage.setItem("pill", "red"));
    await provide(page);
  },
  gated: async ({ context }, provide) => {
    const page = await context.newPage();
    await provide(page);
    await page.close();
  },
});

export { expect };
