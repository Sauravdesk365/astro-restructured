# Desk365 website → Astro migration

> **This folder is the design-enhancement copy** (`desk365-astro-enhanced`, branch
> `Folder-restructure`; git pushes are disabled; `design-enhancement` is the state before the restructure). The original project is `../desk365-astro`.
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
  that exist, throttle, and stop at the first 403/429 (see `scripts/migration/fetch-assets.mjs`).
  Chrome is logged into WordPress, so the live site shows the admin bar there; automated
  comparisons use a separate anonymous headless browser.
- Builds are `noindex, nofollow` by default; `npm run build:production` (INDEXABLE=1) restores
  the live robots tags. Only the production cut-over uses it.
- Verification needs `npm run build` then `npx astro preview --port 4322` (scripts default
  to http://localhost:4322). Don't rebuild while a visual run is in progress.

## Layout
```
src/content/pages/<section>/<page>/    <page>.json (SEO + config; `styles` = stylesheet ids in
                                       cascade order), <page>.html, <page>.css, <page>.js
src/content/partials/{popups,sections} shared markup, placed with <!--@partial:sections/name-->
src/components/{header,footer}/        Header/Footer components: .astro + markup .html + .css
src/styles/                            all other CSS (base, global, fonts, icons, framework, pages, partials)
src/lib/styles.ts                      concatenates a page's stylesheets, in order, into 2 files under /css/
src/components/homepage/                the homepage (Figma design), with HomepageLayout.astro; see design/README.md
src/components/design-system/          design layer for all other pages: styles/design-system/, lib/design.ts
src/styles/shared/, global/utilities.css  repeated inline CSS, as shared files and classes
public/images/                         every image (WebP where smaller), public/fonts/ fonts
```
- **Follow `.claude/skills/desk365-site-conventions` for every page or design change**
  (folder structure, human-readable naming, CSS, images, verification).
- Never reorder a page's `styles` list or merge/minify CSS: the page-builder CSS depends on
  load order, which differs per page.
- After changing images: `npm run assets:optimize-images`, then `npm run build && npm run assets:unused`.
- Visual regression without live traffic: `npm run verify:regression -- capture <url> <name>`
  for two builds, then `... compare <a> <b>`.

## Migration pipeline (one-off, done)
```
_reference/urls.txt, _reference/html/*.html    sitemap URLs and raw snapshots (gitignored)
scripts/migration/import-pages.mjs             snapshots → legacy layout (src/content/pages, src/templates, public/css)
scripts/migration/fetch-assets.mjs             mirrors CSS/fonts/media → public/ (throttled, WAF-safe)
scripts/migration/restructure.mjs              legacy layout → project layout
scripts/migration/organize-pages.mjs           pages → section/page folders (page-sections.mjs)
```
Content has been edited by hand since: don't re-run the importer over this tree.

## Verification
```
scripts/verify/visual-compare.mjs     screenshot diff live vs local (anonymous, analytics blocked)
scripts/verify/regression-compare.mjs screenshot diff between two local builds
scripts/verify/functional-check.mjs   interactive checks on the local build
scripts/verify/seo-check.mjs          offline SEO/content parity vs snapshots
scripts/tracking/triage.mjs [--apply] reports → per-device verdicts → progress.json
```

## Commands
- `npm run dev` (Astro dev server on :4321), `npm run build`, `npm run preview`
- `node scripts/tracking/tracker.mjs set <slug|all> status=Completed desktop=Pass ...`
