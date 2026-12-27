# Architecture decisions and open dependencies

## Architecture
- **Content model.** Each sitemap page has a folder, grouped by site section as in the
  navigation: `src/content/pages/<section>/<page>/` (e.g. `features/ai-agent`,
  `company/pricing`; map in `scripts/migration/page-sections.mjs`) holding `<page>.json`
  (SEO: title, meta, canonical, hreflang, JSON-LD; the ordered stylesheet list; partials used
  — the `pages` content collection), `<page>.html` (markup), `<page>.css` (page styles) and
  `<page>.js` (its inline scripts, put back in place at build time so they still run
  inline). One catch-all route, `src/pages/[...slug].astro`, renders every page through
  `src/layouts/PageLayout.astro`; the URL comes from the JSON `path`, not the folder.
- **Components and partials.** Header and footer are components (`src/components/header`,
  `src/components/footer`: `.astro` + markup `.html` + `.css`); the current page's menu item
  gets its active classes at build time (`markCurrent`). Popups (mega menus, mobile menu,
  language switcher, videos) and reusable sections (testimonials, logos, CTAs) live once in
  `src/content/partials/{popups,sections}/<name>.html`, named by purpose; pages place
  sections with `<!--@partial:sections/name-->`.
- **Repeated inline CSS.** `<style>` blocks repeated across pages (sliders, buttons, the
  feature bullet list, gradient headlines…) are `src/styles/shared/<name>.css`, placed with
  `<!--@stylesheet:styles/shared/name-->`, which renders a `<link>` at that spot: same
  position in the cascade, cached instead of repeated in every page. Repeated `style=""`
  values are classes in `src/styles/global/utilities.css` (`text-navy`, `indent-40`,
  `table-cell-bordered`…), written as `:where(.name){…!important}` and loaded first, which
  matches an inline style's precedence exactly. SVG artwork internals, per-element custom
  properties and script-animated properties stay inline. Variants (`-v2`…) exist only where the
  source differs (translations, different responsive `sizes`). The markup stays in `.html`
  files rendered with `set:html` because it contains inline scripts and styles whose braces
  aren't valid Astro template syntax.
- **Markup fidelity.** The rendered page-builder (Elementor) HTML is kept verbatim: its
  `elementor-*` class names and data attributes are what the stylesheets and the client
  runtime target, so they are not renamed; file, folder, component and code names are.
  WP Rocket artefacts are undone by the importer: delayed scripts, lazy-image placeholders
  (→ native `loading="lazy"`), lazy background CSS variables (→ real `url()`s).
- **CSS.** The original stylesheets, under descriptive names in `src/styles` (`base/`,
  `global/design-tokens.css`, `fonts/`, `icons/`, `framework/`, `pages/<slug>.css`,
  `partials/…`) and next to the header/footer components. Each page lists its stylesheets
  as style ids in cascade order; `src/lib/styles.ts` concatenates them in exactly that
  order into two files, `/css/<content-hash>.css` (`src/pages/css/[bundle].css.ts`): a
  shared chunk (the leading run of files that at least 10 pages start with: reset,
  framework core, design tokens, fonts…; 7 distinct chunks, cached across pages) and the
  page's remainder. Each page has 2 render-blocking stylesheets instead of ~40. The order
  differs from page to page and the page-builder CSS depends on it, so files are split and
  concatenated, never reordered or merged; a check confirmed that every page's two bundles,
  in link order, equal its original stylesheets in order.
  `dialog.css` (injected by Elementor JS when a popup opens) is included up front. Jetpack,
  emoji, WP Rocket and lazy-load styles are dropped.
- **Media.** Every image is served from `/images/…`: uploads in `/images/<year>/<month>/`
  (previously `/wp-content/uploads/…`), favicons and app icons in `/images/favicons/`.
  Byte-identical duplicates were merged (`scripts/assets/dedupe-images.mjs`). PNGs were converted to near-lossless WebP
  (`scripts/assets/optimize-images.mjs`: no visible pixel change, 55% smaller) where that
  saves at least 10%. Absolute `https://www.desk365.io/wp-content/uploads/…` URLs in SEO
  metadata (Open Graph, JSON-LD, sitemap image entries) are unchanged; they are served by
  WordPress, which keeps `/wp-content/*` for the blog (see docs/DEPLOYMENT.md).
- **Fonts.** Self-hosted (`/fonts/google`, `/fonts/icons`); WOFF2 with WOFF fallback. The
  Google Fonts `@import`s and links in page content are replaced by self-hosted copies of
  exactly what Google serves for them (Roboto v51, `src/styles/fonts/google-roboto-*.css`)
  at the same cascade positions, so typography is unchanged without third-party requests.
- **Image prefetches.** Pages that warm up images further down or in tabs (home's feature
  tabs, Teams integration…) declare them in `<template data-idle-prefetch>`; they are added
  once the page has loaded and the browser is idle (`src/scripts/idle-prefetch.ts`), so they
  never compete with the first render.
- **JavaScript (no plugins).** `src/scripts/site.ts` is the only bundle (a deferred module, ~23 KB; the carousel code loads separately, only on pages with carousels):
  - `popups.ts` – Elementor Pro popups (same dialog wrapper markup, action links
    `#elementor-action:action=popup:open…`, ESC/background close, prevent-scroll).
  - `widgets/*` – sticky, video (YouTube on overlay click), counter, accordion/toggle,
    progress tracker, carousels (Swiper 14, dynamically imported only where used; Elementor markup targets Swiper 8, which has a security advisory).
  - `snippets.ts` – the site's own snippets ported from jQuery: header hover mega-menus,
    mobile menu, anchor scrolling, UTM capture, language grid, conversions, etc.
  - `ad-tracking.ts` – port of the theme's ad-tracking.js.
  - Page-specific inline scripts written by the site (e.g. rotating hero text) stay inline.
- **Third-party tags kept:** (production builds only: they are left out of the dev server and
  preview builds, so local work doesn't send visits to analytics) Google Ads gtag + consent defaults, GTM, CookieYes CDN script,
  Zoho/Tally embeds. Jetpack stats (WordPress.com) dropped.
- **URLs.** `trailingSlash: 'always'`, `build.format: 'directory'` → `/pricing/index.html`,
  identical to WordPress URLs. Links to in-scope pages are root-relative; links to pages
  outside the page sitemap (blog posts, categories…) stay absolute `https://www.desk365.io/…`.
- **Deployment.** Fully static `dist/` → S3 + CloudFront (see `docs/DEPLOYMENT.md`).

- **Behaviour parity notes.**
  - Accordions open their first item on load (Elementor default); toggles start closed.
  - Body JSON-LD stays where Elementor printed it (moving it changed `:last-child` margins).
  - Tables of contents (changelog pages) are generated at build time: anchors + list, as
    Elementor Pro's JS produced them; only collapse/active-item logic runs client side.
  - The site's own page scripts that used jQuery (`[data-showme]` tabs, clickable
    `[link]` sections, accordion image maps) are replaced by generic handlers in
    `src/scripts/snippets.ts`; the importer swaps each script for data or removes it.
  - Pre-existing JS errors on the live site (e.g. pricing's legacy `#buttton1` currency
    script) are reproduced as-is where the code is carried over verbatim; they are logged as
    "pre-existing" by the functional check, not treated as regressions.
- **404 page.** The theme's `error-404` template is imported as the `404` entry and
  rendered by `src/pages/404.astro` → `dist/404.html`.
- **Redirects.** The 45 active Rank Math redirections are in `src/data/redirects.json` and
  compiled into a CloudFront Function (`deploy/cloudfront-viewer-request.js`).
- **Sitemaps / robots.** `page-sitemap.xml` reproduces Rank Math's output (same lastmod and
  image entries); `sitemap_index.xml` also lists the blog's post/author sitemaps, served by
  WordPress. `robots.txt` is identical to the original.

## Verification method
- `scripts/verify/visual-compare.mjs`: anonymous headless Chromium, analytics/ads/cookie banner
  blocked on both sites, Playwright fake clock paused (timers advance < 1 s, so rotators,
  carousels and counters are compared in their initial state), images forced to load,
  instant scrolling (the theme's `scroll-behavior:smooth` can't progress on a paused clock),
  and the site header's sticky positioning neutralised for the full-page capture. Pass:
  < 1 % pixel mismatch and ≤ 4 px height difference per width.
- `scripts/verify/functional-check.mjs`: menus, popups, accordions, carousels, video, counters,
  TOC, forms, mobile menu, JS errors and failed requests on the local build.
- `scripts/verify/interaction-compare.mjs`: header mega menus and mobile-menu states, live vs local.
- `scripts/verify/seo-check.mjs`: offline parity of title/meta/canonical/hreflang/JSON-LD/headings/
  alt text/links, and internal-link resolution.
- `scripts/verify/layout-diff.mjs`: finds the first element whose box differs (debugging aid).
- `scripts/verify/regression-compare.mjs`: the same capture method between two local builds
  (no live traffic), every sitemap page plus the 404 page at 1920/1440/1024/768/390/320 px.
  Used to prove a refactor changes nothing visible: a page/width that differs is
  re-captured, and only a difference that reproduces counts (the sticky header's
  scroll-shrink state occasionally lands differently between runs).

## Open dependencies / known gaps
| # | Item | Impact | Proposed resolution |
|---|---|---|---|
| 1 | Ad click tracking posts to WordPress `admin-ajax.php` (`set_gclid_local_storage`, server code in the theme's functions.php, not visible publicly) | `ad_click_data` for trial links | Re-implement as a Lambda/API Gateway endpoint and set `PUBLIC_AD_TRACKING_ENDPOINT`; until then it calls the current WordPress URL |
| 2 | Elementor Pro form on /partner-program/ submits to `admin-ajax.php` | Partner form submissions | Serverless form handler (Lambda + SES) or a form SaaS; to be implemented with that page |
| 3 | cookie-law-info plugin's Google Consent Mode bridge (`gcm.min.js`) dropped | Consent-mode updates after the banner choice | Enable Google Consent Mode in the CookieYes dashboard (CookieYes script supports it natively) |
| 4 | Blog posts, categories, other sitemaps (post-sitemap etc.) are out of scope | Links from these pages point to them | Keep WordPress serving them (CloudFront path behaviours to the WP origin) or migrate separately; sitemap index must list them |
| 5 | Search forms (if any) used WordPress search `/?s=` | Site search | Point to the blog/WordPress host or a static search |
| 6 | Three referenced images return 404 on the live site too (`Group-192.png`, `enhanced-2.png`, `sla-pause-2.png`) | Same broken images as today | Replace the references or upload the images |
| 7 | Elementor form success/error messages use Elementor's defaults; custom messages configured in WordPress were not visible from the frontend | Partner form feedback text | Confirm the wording in the Elementor form settings |
| 8 | `npm audit`: `domutils` ≤ 4.0.2 denial-of-service advisories (deeply nested HTML), via `cheerio` (verification/migration scripts) and Astro's `svgo` (SVG optimisation, not used by this site). No compatible fix yet: every `cheerio` release needs `domutils` 3, and overriding to 4 breaks its selector engine | Build-time only; the parsers read this project's own files, never visitor input | Update `cheerio` / `astro` when releases support `domutils` ≥ 4.1.2, then re-run `npm audit` |

## Environment notes
- Node 22.24.0 (Homebrew `node@22`, rebuilt from source on 2026-12-21 because the bottle
  linked against an older simdjson). Astro 7.4 requires Node ≥ 22.23.4.
- Playwright Chromium is installed for the verification scripts (`npx playwright install chromium`).
- CookieYes refuses non-production hosts ("website URL has changed" console error on localhost).
