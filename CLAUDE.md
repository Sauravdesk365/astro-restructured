# Desk365 website → Astro migration

> **This folder is the design-enhancement copy** (`desk365-astro-enhanced`, branch
> `design-enhancement`; git pushes are disabled). The original project is `../desk365-astro`.
> Design layer docs: `design/README.md`; tracker: `design/design-progress.json` → `DESIGN-PROGRESS.md`.
> Design classes come from `scripts/design/classify-components.mjs`, which must run against the
> frozen original build in `_baseline/dist` (served on :4400).

Static Astro replica of every page in https://www.desk365.io/page-sitemap.xml (141 pages).
The full brief is in `docs/PROMPT.md`. Work autonomously until every page is Completed in the tracker.

## Start here (each session)
1. Read `PROGRESS.md` (generated) for status; `progress.json` is the source of truth.
2. Read `docs/DECISIONS.md` for architecture decisions and open dependencies.
3. Continue with the next page that is not Completed. Do not redo Completed pages.

## Rules
- **No WordPress plugin code.** Only the HTML plus the CSS/fonts/media needed to render it.
  Elementor / Elementor Pro / WP Rocket / Jetpack / cookie-law-info scripts are not carried
  over; interactions are re-implemented in `src/scripts` (vanilla TS, Swiper for carousels).
- The live site is read-only reference. Never change it.
- **Before any request to www.desk365.io, follow `.claude/skills/desk365-live-access`.**
- **desk365.io WAF:** more than 25 404s or 403s per minute bans the IP. Only request URLs
  that exist, throttle, and stop at the first 403/429 (see `scripts/import/fetch-assets.mjs`).
  Chrome is logged into WordPress, so the live site shows the admin bar there; automated
  comparisons use a separate anonymous headless browser.
- Verification needs `npm run build` then `npx astro preview --port 4322` (scripts default
  to http://localhost:4322). Don't rebuild while a visual run is in progress.

## Pipeline
```
_reference/urls.txt                   sitemap URLs
_reference/html/*.html                raw snapshots (gitignored)   ← fetched once, throttled
scripts/import/import-pages.mjs       snapshots → src/content/pages + src/templates + public/css/inline
scripts/import/fetch-assets.mjs       mirrors CSS/fonts/media listed in _reference/assets.json → public/
scripts/tracking/tracker.mjs          progress.json → PROGRESS.md
scripts/verify/visual-compare.mjs     screenshot diff live vs local (anonymous, analytics blocked)
scripts/verify/functional-check.mjs   interactive checks on the local build
scripts/verify/seo-check.mjs          offline SEO/content parity vs snapshots
scripts/tracking/triage.mjs [--apply] reports → per-device verdicts → progress.json
```
Re-running the importer is safe and idempotent; hand edits belong in `src/scripts`,
`src/components`, `src/layouts`, never in generated `src/content/pages` / `src/templates`
(fix the importer instead).

## Commands
- `npm run dev` (Astro dev server on :4321), `npm run build`, `npm run preview`
- `node scripts/tracking/tracker.mjs set <slug|all> status=Completed desktop=Pass ...`
