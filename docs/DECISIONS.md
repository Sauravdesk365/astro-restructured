# Architecture decisions and open dependencies

## Architecture
- **Content model.** Each sitemap page is one entry of the `pages` content collection
  (`src/content/pages/<slug>.json` + `<slug>.html`), rendered by one catch-all route
  `src/pages/[...slug].astro` through `src/layouts/PageLayout.astro`. Page JSON holds SEO
  (title, meta, canonical, hreflang, JSON-LD), the ordered stylesheet list, and which shared
  templates the page uses.
- **Shared templates.** Header (Elementor template 42115), footer (38995), popups (mega menus,
  mobile menu, language switcher…) and reusable sections (testimonials, logos, CTAs) are
  stored once in `src/templates/<type>-<id>.html` and referenced by name; pages contain
  `<!--@template:name-->` placeholders. Variants (`.v2`…) exist only where the source differs
  (translations, different responsive `sizes`). Active menu-item classes are stripped from the
  shared header/footer and re-applied per page (`markCurrent`).
- **Markup fidelity.** The rendered Elementor HTML is kept verbatim (class names, data
  attributes) so the original CSS applies unchanged. WP Rocket artefacts are undone by the
  importer: delayed scripts, lazy-image placeholders (→ native `loading="lazy"`), lazy
  background CSS variables (→ real `url()`s), location-hash attributes.
- **CSS.** Original stylesheets in the original cascade order, served locally:
  `/css/elementor`, `/css/elementor-pro`, `/css/theme`, `/css/fonts`, `/css/inline`.
  `dialog.min.css` (injected by Elementor JS when a popup opens) is linked up front.
  Jetpack, emoji, WP Rocket and lazy-load styles are dropped.
- **Media.** Images keep their `/wp-content/uploads/...` paths so image URLs (and image
  search indexing) are unchanged. Plugin fonts/icons move to `/fonts/<owner>/`.
- **JavaScript (no plugins).** `src/scripts/site.ts` is the only bundle:
  - `popups.ts` – Elementor Pro popups (same dialog wrapper markup, action links
    `#elementor-action:action=popup:open…`, ESC/background close, prevent-scroll).
  - `widgets/*` – sticky, video (YouTube on overlay click), counter, accordion/toggle,
    progress tracker, carousels (Swiper 14, dynamically imported only where used; Elementor markup targets Swiper 8, which has a security advisory).
  - `snippets.ts` – the site's own snippets ported from jQuery: header hover mega-menus,
    mobile menu, anchor scrolling, UTM capture, language grid, conversions, etc.
  - `ad-tracking.ts` – port of the theme's ad-tracking.js.
  - Page-specific inline scripts written by the site (e.g. rotating hero text) stay inline.
- **Third-party tags kept:** Google Ads gtag + consent defaults, GTM, CookieYes CDN script,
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

## Environment notes
- Node 22.24.0 (Homebrew `node@22`, rebuilt from source on 2026-12-21 because the bottle
  linked against an older simdjson). Astro 7.4 requires Node ≥ 22.23.4.
- Playwright Chromium is installed for the verification scripts (`npx playwright install chromium`).
- CookieYes refuses non-production hosts ("website URL has changed" console error on localhost).
