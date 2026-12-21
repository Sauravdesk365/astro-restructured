# Desk365 website → Astro migration

Static Astro replica of every page in https://www.desk365.io/page-sitemap.xml (141 pages).
The full brief is in `PROMPT.md`. Work autonomously until every page is Completed in the tracker.

## Start here (each session)
1. Read `PROGRESS.md` (generated) for status; `progress.json` is the source of truth.
2. Read `docs/DECISIONS.md` for architecture decisions and open dependencies.
3. Continue with the next page that is not Completed. Do not redo Completed pages.

## Rules
- **No WordPress plugin code.** Only the HTML plus the CSS/fonts/media needed to render it.
  Elementor / Elementor Pro / WP Rocket / Jetpack / cookie-law-info scripts are not carried
  over; interactions are re-implemented in `src/scripts` (vanilla TS, Swiper for carousels).
- The live site is read-only reference. Never change it.
- **desk365.io WAF:** more than 25 404s or 403s per minute bans the IP. Only request URLs
  that exist, throttle, and stop at the first 403/429 (see `scripts/fetch-assets.mjs`).
  Chrome is logged into WordPress, so the live site shows the admin bar there; automated
  comparisons use a separate anonymous headless browser.
- System Node: if `node` fails to start, use the verified Node 22.24.0 binary noted in
  `docs/DECISIONS.md` (Homebrew node@22 bottle/simdjson mismatch).

## Pipeline
```
_reference/urls.txt             sitemap URLs
_reference/html/*.html          raw snapshots (gitignored)        ← fetched once, throttled
scripts/import-pages.mjs        snapshots → src/content/pages + src/templates + public/css/inline
scripts/fetch-assets.mjs        mirrors CSS/fonts/media listed in _reference/assets.json → public/
scripts/tracker.mjs             progress.json → PROGRESS.md
scripts/visual-compare.mjs      screenshot diff live vs local (anonymous, analytics blocked)
```
Re-running the importer is safe and idempotent; hand edits belong in `src/scripts`,
`src/components`, `src/layouts`, never in generated `src/content/pages` / `src/templates`
(fix the importer instead).

## Commands
- `npm run dev` (Astro dev server on :4321), `npm run build`, `npm run preview`
- `node scripts/tracker.mjs set <slug|all> status=Completed desktop=Pass ...`
