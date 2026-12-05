// Regenerates public/og.png (1200×630) from inline HTML using Playwright.
// Usage: node scripts/generate-og.mjs   (PW_CHROME_PATH=/usr/bin/google-chrome to reuse a local Chrome)
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
import path from "node:path";

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "og.png");
const html = `<!doctype html><html><head><style>
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@500;600&family=JetBrains+Mono:wght@400;500&display=swap');
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#07090f;color:#e8ecf4;font-family:Geist,system-ui,sans-serif;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(148,163,184,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(148,163,184,.07) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(ellipse at 80% 30%,#000,transparent 70%)}
.glow{position:absolute;right:-200px;top:-220px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(91,157,255,.25),transparent 65%)}
.wrap{position:absolute;left:80px;top:96px;right:80px}
.eyebrow{font-family:'JetBrains Mono',monospace;font-size:20px;letter-spacing:.14em;text-transform:uppercase;color:#8590a5;display:flex;gap:14px;align-items:center}
.dot{width:10px;height:10px;border-radius:50%;background:#34d399}
h1{font-size:112px;letter-spacing:-.045em;line-height:1;margin-top:36px;font-weight:600}
.role{font-family:'JetBrains Mono',monospace;font-size:22px;margin-top:28px;color:#a3acbd}
.role b{color:#5b9dff;font-weight:500}
.tag{margin-top:56px;font-size:34px;line-height:1.3;max-width:900px;letter-spacing:-.02em;font-weight:500}
.tag span{background:linear-gradient(100deg,#5b9dff,#22d3ee);-webkit-background-clip:text;color:transparent}
.yk{position:absolute;right:80px;bottom:72px;width:84px;height:84px;border-radius:20px;border:2px solid rgba(91,157,255,.5);display:grid;place-items:center;font-family:'JetBrains Mono',monospace;font-size:30px}
</style></head><body><div class="grid"></div><div class="glow"></div>
<div class="wrap"><div class="eyebrow"><span class="dot"></span>IBM · Atlanta, GA</div>
<h1>Yash Khairnar</h1>
<p class="role"><b>Technical Lead</b> | AI Engineer | Forward Deployed Engineer</p>
<p class="tag">Engineering intelligent systems that turn <span>complex enterprise problems</span> into reliable software.</p></div>
<div class="yk">YK</div></body></html>`;

const browser = await chromium.launch(process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.screenshot({ path: out });
await browser.close();
console.log("wrote", out);
