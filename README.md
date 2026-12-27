# desk365.io — Astro

Static replica of the Desk365 marketing site (every page of
https://www.desk365.io/page-sitemap.xml), built with Astro and no CMS or WordPress plugins.

- **Status:** see [PROGRESS.md](PROGRESS.md) (generated) and the final report in `docs/REPORT.md`.
- **Architecture & decisions:** [docs/DECISIONS.md](docs/DECISIONS.md)
- **Deployment (S3 + CloudFront):** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

## Shareable preview
`.github/workflows/pages.yml` builds a preview and publishes it with GitHub Pages. It runs only
on the private `Sauravdesk365/astro-restructured` repository (GitHub Pages on a private repository
needs a paid GitHub plan, and the published pages are public). Build the same preview locally with `npm run build:preview`.

The preview is the same site with three differences: it is served under `/astro-restructured/`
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
src/
  pages/
    [...slug].astro             one route renders every page from the `pages` collection
    404.astro                   404 page (dist/404.html)
    css/[bundle].css.ts         stylesheet bundles: shared chunk + page remainder (src/lib/styles.ts)
    page-sitemap.xml.ts, sitemap_index.xml.ts
  layouts/HomepageLayout.astro  the homepage: components in components/homepage (see design/README.md)
  layouts/PageLayout.astro      <html>/<head> shell: SEO, stylesheet, header, body, footer, popups
  components/
    header/                     Header.astro + header.html (markup) + header.css
    footer/                     Footer.astro + footer.html (markup) + footer.css
    seo/                        SeoHead.astro (title, meta, canonical, hreflang, JSON-LD), Favicons.astro
    analytics/Analytics.astro   Google Ads, GTM and CookieYes tags
    Partial.astro               renders a shared popup or section
  content/
    pages/<section>/<page>/     one folder per page: <page>.json (SEO + config), <page>.html
                                (markup), <page>.css (styles), <page>.js (inline scripts)
                                e.g. pages/features/ai-agent/, pages/company/pricing/
    partials/popups/*.html      menus, mobile menu, language switcher, video popups
    partials/sections/*.html    reusable sections: testimonials, logos, CTAs, compliance…
  styles/
    base/                       reset, content defaults, block buttons, global presets, custom snippets
    global/                     design-tokens.css (colours, typography), utilities.css (shared classes)
    shared/                     styles shared by several pages' markup (sliders, buttons, lists…)
    fonts/                      @font-face rules for the self-hosted fonts
    icons/                      Font Awesome and UI icon fonts
    framework/                  layout framework: grid, widgets, popups, sticky, carousel, animations
    partials/{popups,sections}/ styles of each shared popup/section
  lib/                          build-time helpers: partials.ts (markup), styles.ts (CSS bundles)
  scripts/                      client runtime (popups, menus, sticky header, carousels, forms, …)
  data/                         sitemap data, redirects
public/
  images/<year>/<month>/        all images (WebP where smaller; SEO metadata URLs unchanged)
  images/favicons/              favicons and app icons
  fonts/google, fonts/icons     self-hosted web fonts and icon fonts
scripts/
  assets/                       image optimisation, resource-hint clean-up, unused-asset finder
  verify/                       visual, regression, functional, SEO and trailing-slash checks
  tracking/                     progress tracker, triage of verification results, final report
  deploy/                       CloudFront Function generator, GitHub Pages preview rebasing
  migration/                    one-off WordPress import (import → fetch assets → restructure)
  lib/                          helpers shared by the scripts
deploy/                         generated CloudFront viewer-request function
serverless/                     Lambda replacing WordPress form handling
docs/                           brief (PROMPT.md), decisions, deployment guide, completion report
_reference/                     import inputs and verification reports (HTML snapshots gitignored)
progress.json / PROGRESS.md     per-page migration tracker (PROGRESS.md is generated)
```

## Editing content
Conventions for new and changed work (folders, naming, CSS, images, verification) are in
`.claude/skills/desk365-site-conventions/SKILL.md`.

Page markup is the original page-builder HTML (its `elementor-*` class names are what the
stylesheets target, so they stay), and edits are HTML edits. Everything for a page is in
its folder, e.g. `src/content/pages/company/pricing/`:
- Page text/images: `pricing.html`; its inline scripts: `pricing.js`; its styles: `pricing.css`
- Title, description, Open Graph, schema: `pricing.json` (`seo`, `schema`)
- Header / footer: `src/components/header/header.html`, `src/components/footer/footer.html`
- Menus and popups: `src/content/partials/popups/*.html` (e.g. `menu-solutions.html`)
- Shared sections (logos, testimonials, CTAs): `src/content/partials/sections/*.html`,
  placed in page markup with `<!--@partial:sections/name-->`
- Styles: the page's `.css`, the component's or partial's own CSS file, or the shared
  files in `src/styles`. A page's stylesheet list (`styles` in its JSON) is in cascade
  order; keep new files in the right place in that list. Repeated styles go in
  `src/styles/shared/` or `src/styles/global/utilities.css`, not inline.
- New images: put them under `public/images/...` and reference them as `/images/...`.
  `npm run assets:optimize-images` converts new PNGs to WebP and updates references;
  `npm run build && npm run assets:unused` lists files no page uses;
  `node scripts/assets/dedupe-images.mjs` removes byte-identical copies.
- CSS that browsers would discard as invalid (editor "problems"):
  `node scripts/assets/clean-invalid-css.mjs --dry-run --list`.

The WordPress importer (`scripts/migration/`) was used once for the migration. Content has
been edited by hand since, so don't re-run it over this tree.

## Verification tools
Read `.claude/skills/desk365-live-access/SKILL.md` before anything that requests www.desk365.io
(the site's firewall bans an IP after 25 404s/403s a minute).
```sh
node scripts/verify/visual-compare.mjs --all   # live vs local screenshots at 9 widths
npm run verify:regression -- capture <url> <name>   # screenshots of a build (no live traffic)
npm run verify:regression -- compare <a> <b>        # pixel diff between two captures
npm run verify:functional                      # menus, popups, accordions, carousels, forms…
npm run verify:seo                             # meta/canonical/hreflang/schema/headings/links parity
npm run tracker                                # regenerate PROGRESS.md
```
