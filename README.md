# yashk3105.github.io

Personal portfolio of Yash Khairnar. Next.js static export, TypeScript, Tailwind CSS, Motion (Framer Motion) and Lucide, hosted on GitHub Pages.

## Change the content

All content lives in `src/data/portfolio.ts`: profile, metrics, case studies, experience, skills and role lenses. The types and `tests/unit/content.test.ts` catch broken links between them.

The resume PDF and share image are made from the same content. After an edit:

```sh
npm run build && npm run resume && npm run build
```

Set `profile.calendar` to a booking link to show the calendar button.

## Run it

```sh
npm ci
npm run dev          # http://localhost:3000
npm run typecheck && npm run lint && npm test
npm run build && npm run test:e2e
```

Set `PW_CHROME_PATH` to use an installed Chrome for the browser tests.

## Publish

A push to `main` runs the checks, builds the site and publishes it.
