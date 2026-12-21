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
    progress tracker, carousels (Swiper 8, dynamically imported only where used).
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

## Open dependencies / known gaps
| # | Item | Impact | Proposed resolution |
|---|---|---|---|
| 1 | Ad click tracking posts to WordPress `admin-ajax.php` (`set_gclid_local_storage`, server code in the theme's functions.php, not visible publicly) | `ad_click_data` for trial links | Re-implement as a Lambda/API Gateway endpoint and set `PUBLIC_AD_TRACKING_ENDPOINT`; until then it calls the current WordPress URL |
| 2 | Elementor Pro form on /partner-program/ submits to `admin-ajax.php` | Partner form submissions | Serverless form handler (Lambda + SES) or a form SaaS; to be implemented with that page |
| 3 | cookie-law-info plugin's Google Consent Mode bridge (`gcm.min.js`) dropped | Consent-mode updates after the banner choice | Enable Google Consent Mode in the CookieYes dashboard (CookieYes script supports it natively) |
| 4 | Blog posts, categories, other sitemaps (post-sitemap etc.) are out of scope | Links from these pages point to them | Keep WordPress serving them (CloudFront path behaviours to the WP origin) or migrate separately; sitemap index must list them |
| 5 | Search forms (if any) used WordPress search `/?s=` | Site search | Point to the blog/WordPress host or a static search |

## Environment notes
- Homebrew `node@22` 22.24.0 bottle links against an older simdjson than the one installed
  (upgrade on 2026-12-21). A from-source rebuild was started; meanwhile a checksum-verified
  official Node 22.24.0 binary is used from the session scratchpad.
