# desk365.io — Astro

Static replica of the Desk365 marketing site (every page of
https://www.desk365.io/page-sitemap.xml), built with Astro and no CMS or WordPress plugins.

- **Status:** see [PROGRESS.md](PROGRESS.md) (generated) and the final report in `docs/REPORT.md`.
- **Architecture & decisions:** [docs/DECISIONS.md](docs/DECISIONS.md)
- **Deployment (S3 + CloudFront):** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

## Shareable preview
Every push to `main` builds a preview and publishes it with GitHub Pages
(`.github/workflows/pages.yml`): **https://sauravdesk365.github.io/desk365_astro/**

The preview is the same site with three differences: it is served under `/desk365_astro/`
(URLs are rebased by `scripts/preview-rebase.mjs`), it is `noindex` with a `Disallow: /`
robots.txt so it never competes with www.desk365.io in search, and analytics/ads/cookie-banner
tags are left out. Links to the blog go to the live site. Forms don't submit from the preview.

## Local development
```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in dist/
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
scripts/                      import, asset mirroring, tracker and verification tools
serverless/                   Lambda replacing WordPress form handling
```

## Editing content
Page content is the original Elementor-rendered HTML, so edits are HTML edits:
- Page text/images: `src/content/pages/<slug>.html`
- Title, description, Open Graph, schema: `src/content/pages/<slug>.json` (`seo`, `schema`)
- Header / footer / menus: `src/templates/header-42115.html`, `footer-38995.html`, `popup-*.html`
- Shared sections (logos, testimonials, CTAs): `src/templates/section-*.html`
- New images: put them under `public/wp-content/uploads/...` (or any public path) and reference them.

Note: `scripts/import-pages.mjs` regenerates `src/content/pages` and `src/templates` from the
WordPress snapshots. It was used for the migration; after content is edited by hand,
don't re-run it (or re-apply edits).

## Verification tools
```sh
node scripts/visual-compare.mjs --all       # live vs local screenshots at 9 widths
node scripts/functional-check.mjs           # menus, popups, accordions, carousels, forms…
node scripts/seo-check.mjs                  # meta/canonical/hreflang/schema/headings/links parity
node scripts/tracker.mjs                    # regenerate PROGRESS.md
```
