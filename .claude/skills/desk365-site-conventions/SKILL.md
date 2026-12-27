---
name: desk365-site-conventions
description: Conventions for the Desk365 Astro site (~/Documents/desk365-astro). Use whenever creating, designing, restructuring or editing a page, section, component, style, script or image in this project, so new work follows the same folder structure, naming and CSS/image rules.
---

# Desk365 site conventions

Follow these every time a page or design is created or changed. Readability for a human
developer comes first: someone opening a file should understand what it is from its path
and names alone.

## Where things live
```
src/content/pages/<section>/<page>/      one folder per page, all of its files together:
    <page>.json                          SEO metadata + config (title, meta, canonical, schema,
                                         `styles` list, partials used)
    <page>.html                          markup
    <page>.css                           page styles
    <page>.js                            the page's inline scripts (only if it has any)
src/content/partials/popups/<name>.html  menus, mobile menu, language switcher, video popups
src/content/partials/sections/<name>.html  reusable sections (testimonials, logos, CTAs…)
src/components/<component>/              Astro component + its markup/.css (header, footer, seo…)
src/components/homepage/                 the homepage's sections, illustrations and demo screens; its CSS
                                         is in src/styles/homepage/, listed in home.json
src/styles/                              shared CSS: base/, global/ (design tokens, utilities),
                                         fonts/, icons/, framework/, partials/, shared/
public/images/<year>/<month>/<file>      every image (favicons in public/images/favicons/)
public/fonts/                            self-hosted fonts
```
- **Sections** follow the site navigation: `features`, `microsoft-integrations`, `for-teams`,
  `for-industries`, `customers`, `company`, `alternatives`, `resources`; pages outside the
  navigation go in `languages`, `legal`, `campaigns`, `tools`, `errors`; the home page is `home`.
  The slug → folder map is `scripts/migration/page-sections.mjs`. Add new pages there too.
- A new page = a new folder with at least `<page>.json` and `<page>.html`; copy the JSON shape
  of a sibling page. The URL comes from `path` in the JSON, not from the folder.
- Never put page files in `src/pages/` (that folder is Astro routing only) or in `dist/`
  (build output, regenerated on every build).

## Naming
- Files and folders: lowercase kebab-case, named after what they are or show
  (`customer-logo-slider.css`, `menu-solutions.html`, `features/ai-agent/`), never ids or
  numbers (`post-36602.css`, `section-81905.html`).
- New classes, ids, containers, sections and divs you add: descriptive kebab-case that says
  what the element is (`pricing-plan-card`, `testimonial-quote`, `hero-actions`), with
  BEM-style parts for pieces of a component (`pricing-plan-card__price`,
  `pricing-plan-card--highlighted`). No random suffixes (`gxA91pQ`, `zqtc7`), no
  abbreviations a newcomer wouldn't know.
- The existing page-builder markup keeps its `elementor-*` classes: the stylesheets and
  scripts target them. Don't rename those; do name everything new properly.

## CSS
- Order is meaningful. A page's `styles` list (style ids = paths under `src/` without
  `.css`) is its cascade order, and `src/lib/styles.ts` concatenates it exactly in that
  order into two files. Never reorder, merge or minify these files; add a new stylesheet
  where it belongs in the list.
- Styles that repeat belong in a shared file, not inline:
  - a repeated `<style>` block → `src/styles/shared/<name>.css`, placed in markup with
    `<!--@stylesheet:styles/shared/<name>-->` (becomes a `<link>` at that spot);
  - a repeated `style="…"` value → a class in `src/styles/global/utilities.css`
    (`:where(.name) { … !important }`, which keeps an inline style's precedence).
    Reuse the existing classes (`text-center`, `text-navy`, `indent-40`,
    `heading-section-navy`, `table-cell-bordered`, …) before writing inline styles.
  - `scripts/assets/extract-shared-styles.mjs` and `extract-utility-classes.mjs` do this
    for existing markup; give every new shared file or class a descriptive name.
- Inline `style=""` only for genuinely one-off values or values set per element (custom
  properties like `--logo-height`), and never for something a script animates.
- Colours and typography: reuse the design tokens in `src/styles/global/design-tokens.css`
  (`--e-global-color-primary`, `-secondary`, `-accent`, `-text` and the page builder's other
  `--e-global-color-*` / `--e-global-typography-*` values) instead of new hex values; when a
  new token is needed, add it to `global/` under a descriptive name (`--color-brand-navy`).

## JavaScript
- Site-wide behaviour lives in `src/scripts/` (TypeScript, no jQuery, no plugin code).
- A page's own inline scripts live in `<page>.js`; the markup keeps
  `<script>/* @script N */</script>` placeholders that the build fills in.
- No new client-side libraries or frameworks unless a feature truly needs one; load heavy
  code only where it is used (as `widgets/carousel.ts` loads Swiper).

## Images
- Only `public/images/` (referenced as `/images/...`). Before adding one, check it isn't
  already there (`scripts/assets/dedupe-images.mjs` finds byte-identical copies).
- After adding PNGs: `npm run assets:optimize-images` (near-lossless WebP, references
  updated). After removing usages: `npm run build && npm run assets:unused`.
- Give every `<img>` width/height and alt text; `loading="lazy"` below the first screen,
  `fetchpriority="high"` only for the main above-the-fold image.

## Verify every change
1. `npm run check` (0 errors, warnings and hints) and `npm run build` with no errors.
   CSS must parse without errors: `node scripts/assets/clean-invalid-css.mjs --dry-run --list`
   reports (and, without `--dry-run`, removes) anything browsers would discard; it never
   touches vendor-prefixed rules and verifies the result in Chromium.
2. `npm run verify:seo` (141/141) and `npm run verify:functional`.
3. For anything that could affect rendering: `npm run verify:regression -- capture <url> <name>`
   on the old and new build, then `-- compare <old> <new>`; re-capture a page that differs
   before treating it as a regression.
4. Never request www.desk365.io without following `.claude/skills/desk365-live-access`.
