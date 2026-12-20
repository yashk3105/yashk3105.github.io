// Prints /resume/ to the PDF and draws the share image, both from the built site. Run `npm run build` first, then again after.
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import path from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const root = path.join(import.meta.dirname, ".."), port = 4199, url = `http://localhost:${port}`;
const server = spawn("npx", ["serve", "out", "-l", String(port), "--no-clipboard"], { cwd: root, stdio: "ignore", detached: true });
for (let i = 0; i < 50; i++) { try { if ((await fetch(url)).ok) break; } catch { /* starting */ } await wait(200); }
const browser = await chromium.launch(process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : {});
try {
  const page = await browser.newPage();
  await page.goto(`${url}/resume/`); await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(root, "public/resume/Yash_Khairnar_Resume.pdf"), format: "Letter", printBackground: true, margin: { top: "0", bottom: "0", left: "0", right: "0" } });
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await og.goto(url); await og.evaluate(() => document.fonts.ready); await og.waitForLoadState("networkidle");
  await og.evaluate(() => {
    const h = document.querySelector("h1").textContent, svg = [...document.querySelectorAll("#top svg")].sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0].outerHTML;
    const card = document.createElement("div"); card.style.cssText = "position:fixed;inset:0;z-index:999"; card.innerHTML = `<div style="width:1200px;height:630px;display:grid;grid-template-columns:1fr 400px;align-items:center;gap:56px;padding:0 76px;background:var(--canvas)"><div><p style="color:var(--body);font-size:27px;margin-bottom:26px">Yash Khairnar</p><p style="color:var(--ink);font-weight:600;letter-spacing:-.03em;line-height:1.06;font-size:56px">${h}</p><p style="color:var(--body);font-size:22px;margin-top:30px">Technical Lead | AI Engineer | Forward Deployed Engineer</p></div>${svg}</div>`; document.documentElement.append(card);
  });
  await og.screenshot({ path: path.join(root, "public/og.png") });
} finally { await browser.close(); process.kill(-server.pid); }
console.log("resume PDF and share image written");
