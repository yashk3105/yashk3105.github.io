# Yash Khairnar: engineering portfolio

**[See the live site](https://yashk3105.github.io)**

The personal portfolio of Yash Khairnar, Technical Lead, AI Engineer and Forward Deployed Engineer at IBM. It is a statically exported Next.js site built to show clear technical thinking and verified impact.

**Signature features**

- **Inside the Architecture.** An interactive lab with four reference systems (AI workflow, data pipeline, backend API, cloud). Every component can be clicked. A deterministic **failure-scenario simulator** shows timeouts, retries, circuit breakers, fallbacks, logging and the point where a person steps in.
- **Case studies** covering the problem, context, role, solution, an illustrative architecture diagram, decisions, security, tradeoffs, results and lessons.
- **Capability explorer.** Skills are linked to how they're used and to the case studies they appear in. There are no self-rated percentages.
- **Engineering credential card.** A 3D flip card that works with the keyboard and touch, with tenure computed live.
- **Ask about Yash.** An offline assistant that answers only from the site's own content. It uses no LLM, no backend and no tracking.
- **Command palette** (⌘K / Ctrl K), dark, light and system themes, an expandable experience timeline, and impact counters.
- **Verification-aware content.** Every fact carries a status. Unconfirmed facts never reach production (see [`docs/CONTENT_VERIFICATION.md`](docs/CONTENT_VERIFICATION.md)).

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, `output: "export"`) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 with CSS-variable design tokens |
| Motion | CSS spring easing, IntersectionObserver reveals, and a canvas system graph. No animation library is needed, which keeps the JS small. All motion respects `prefers-reduced-motion`. |
| Icons | lucide-react, plus inline brand marks |
| Fonts | Geist and JetBrains Mono via `next/font` (self-hosted at build time) |
| Tests | Vitest + React Testing Library, Playwright + axe-core |
| CI/CD | GitHub Actions → GitHub Pages |

## Getting started

```bash
npm install
npm run dev            # http://localhost:3000
```

Other scripts:

```bash
npm run build          # production static export → out/ (pending content hidden)
npm run build:preview  # preview export: pending content shown with badges, noindex
npm run start          # serve out/ on http://localhost:3000
npm run typecheck
npm run lint
npm run test           # unit + component tests
npm run test:e2e       # Playwright (desktop, tablet, mobile) + axe accessibility; run after `npm run build`
npm run check          # everything above, in order
npm run og             # regenerate public/og.png
```

For Playwright on a machine with Chrome installed, you can skip the browser download with `PW_CHROME_PATH=/path/to/chrome npm run test:e2e`. Otherwise, run `npx playwright install chromium` once.

## Project structure

```
src/
  app/                 layout, home page, /projects/[slug] case studies, sitemap, robots, 404
  components/          one folder per section (hero, identity, about, skills, experience,
                       projects, architecture, impact, education, beyond, assistant, contact, layout, ui)
  content/             ALL site copy and facts: profile, skills, projects, architecture-lab
  data/site.ts         name, title, links (null = hidden), navigation
  hooks/ lib/ types/   theme, active section, visibility rules, assistant, SEO helpers
tests/unit/            content integrity, logic and component tests
tests/e2e/             browser tests, link checks, axe scans at three viewports in both themes
docs/                  content verification report
.github/workflows/     ci.yml (checks), deploy.yml (GitHub Pages)
```

Content is kept separate from presentation. To update the site, you normally only edit `src/content/*` and `src/data/site.ts`.

## Updating content

1. **Links.** In `src/data/site.ts`, set `href` for LinkedIn, email (`mailto:you@domain`) and résumé (`/resume/Yash-Khairnar-Resume.pdf`, with the file placed in `public/resume/`). A link with a `null` href is hidden everywhere.
2. **Headshot.** Put the image in `public/images/` and set `site.headshot`. The ID card currently shows the "YK" monogram.
3. **Confirm a fact.** Change its `status` from `"pending"` to `"verified"`. It then appears in production builds. The Impact and Beyond the Terminal sections appear automatically once they have at least one visible item.
4. **Add a case study.** Add an entry to `projects` in `src/content/projects.ts`. Its page is generated at `/projects/<slug>/`.
5. **Engineering Notes.** The section is deliberately left out until real articles exist. The brief asks for it to be hidden rather than filled with placeholder posts.

Run `npm run check` before pushing.

## Deployment (GitHub Pages)

The site is fully static, so it needs no server, database or secrets.

1. Create a GitHub repository and push this project to `main`.
2. In the repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Push to `main`. `.github/workflows/deploy.yml` runs type checks, lint and tests, then builds and deploys. The base path and site URL are set automatically from the Pages configuration, so it works for both `https://<user>.github.io/` (repo named `<user>.github.io`) and `https://<user>.github.io/<repo>/`.
4. Open the URL shown in the workflow's **deploy** step and confirm the site loads.

**Custom domain.** Add it under Settings → Pages and set `NEXT_PUBLIC_SITE_URL` accordingly. Also add `public/CNAME` containing the domain.

**Vercel** also works without changes: import the repo, and Vercel detects Next.js and serves the static export.

### Environment variables

See `.env.example`. All are public build-time values, and there are no secrets.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap and JSON-LD |
| `NEXT_PUBLIC_BASE_PATH` | Sub-path for GitHub project pages (e.g. `/portfolio`) |
| `NEXT_PUBLIC_SHOW_PENDING` | `true` only for private review builds |

## Quality status

These figures were measured locally against the production export.

- TypeScript, ESLint: clean
- Unit/component tests: 34 passing
- Playwright: 48 passing across desktop (1440), tablet (820) and mobile (Pixel 7). Coverage includes navigation, the command palette, theme persistence, the card flip, a lab failure simulation, the assistant, case study pages, an internal link check, a horizontal-overflow check, and a guard that pending content stays out of production.
- axe-core (WCAG 2.0/2.1/2.2 A + AA): 0 violations on the home and case study pages, in dark and light themes, at all three viewports
- Lighthouse, desktop: 100 / 100 / 100 / 100. Mobile (simulated slow 4G): Performance 92–96, Accessibility 100, Best Practices 100, SEO 100. CLS 0.

## Security and privacy

- There is no backend, no forms, no analytics, no cookies and no third-party scripts. The assistant runs entirely in the browser.
- No employer code, endpoints, identifiers or data are included. Simulations use synthetic data and are labelled as such.
- External links use `rel="noopener noreferrer"`.
- GitHub Pages does not support custom response headers. If you need a strict CSP or other headers, deploy on Vercel or Netlify and add them there.
