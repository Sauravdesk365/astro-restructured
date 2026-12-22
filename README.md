# desk365.io — Astro

Static replica of the Desk365 marketing site (every page of
https://www.desk365.io/page-sitemap.xml), built with Astro and no CMS or WordPress plugins.

- **Status:** see [PROGRESS.md](PROGRESS.md) (generated) and the final report in `docs/REPORT.md`.
- **Architecture & decisions:** [docs/DECISIONS.md](docs/DECISIONS.md)
- **Deployment (S3 + CloudFront):** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

## Shareable preview
`.github/workflows/pages.yml` builds a preview and publishes it with GitHub Pages. It runs only
on the `Sauravdesk365/desk365_astro` mirror, and is currently disabled there (the repository is
private). Build the same preview locally with `npm run build:preview`.

The preview is the same site with three differences: it is served under `/desk365_astro/`
(URLs are rebased by `scripts/deploy/preview-rebase.mjs`), it is `noindex` with a `Disallow: /`
robots.txt so it never competes with www.desk365.io in search, and analytics/ads/cookie-banner
tags are left out. Links to the blog go to the live site. Forms don't submit from the preview.

## Local development
```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in dist/ (noindex, nofollow until launch)
npm run build:production   # same, with the live site's robots tags (index, follow)
npm run preview    # serve dist/
```

## Project layout
```
src/pages/[...slug].astro     one route renders every page from the content collection
src/layouts/PageLayout.astro  <html>/<head> shell: SEO, stylesheets, header/footer/popups
src/components/               SEO head, analytics tags, favicons, shared template renderer
src/content/pages/            <slug>.json (SEO + page config) and <slug>.html (page markup)
src/templates/                shared header, footer, popups and reusable sections
src/scripts/                  client runtime (popups, sticky header, carousels, forms, …)
src/data/page-sitemap.json    sitemap lastmod/image data
public/                       CSS, fonts and media (media keeps /wp-content/uploads/ URLs)
scripts/import/               sitemap/snapshot import and asset mirroring (WordPress → src/, public/)
scripts/verify/               visual, functional, SEO and trailing-slash checks
scripts/tracking/             progress tracker, triage of verification results, final report
scripts/deploy/               CloudFront Function generator, GitHub Pages preview rebasing
scripts/lib/                  helpers shared by the scripts
deploy/                       generated CloudFront viewer-request function
serverless/                   Lambda replacing WordPress form handling
docs/                         brief (PROMPT.md), decisions, deployment guide, completion report
_reference/                   import inputs and verification reports (HTML snapshots gitignored)
progress.json / PROGRESS.md   per-page migration tracker (PROGRESS.md is generated)
```

## Editing content
Page content is the original Elementor-rendered HTML, so edits are HTML edits:
- Page text/images: `src/content/pages/<slug>.html`
- Title, description, Open Graph, schema: `src/content/pages/<slug>.json` (`seo`, `schema`)
- Header / footer / menus: `src/templates/header-42115.html`, `footer-38995.html`, `popup-*.html`
- Shared sections (logos, testimonials, CTAs): `src/templates/section-*.html`
- New images: put them under `public/wp-content/uploads/...` (or any public path) and reference them.

Note: `scripts/import/import-pages.mjs` regenerates `src/content/pages` and `src/templates` from the
WordPress snapshots. It was used for the migration; after content is edited by hand,
don't re-run it (or re-apply edits).

## Verification tools
Read `.claude/skills/desk365-live-access/SKILL.md` before anything that requests www.desk365.io
(the site's firewall bans an IP after 25 404s/403s a minute).
```sh
node scripts/verify/visual-compare.mjs --all   # live vs local screenshots at 9 widths
npm run verify:functional                      # menus, popups, accordions, carousels, forms…
npm run verify:seo                             # meta/canonical/hreflang/schema/headings/links parity
npm run tracker                                # regenerate PROGRESS.md
```
