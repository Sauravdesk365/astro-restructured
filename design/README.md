# Desk365 design layer

A design evolution of the migrated site. Content, URLs, SEO, forms and integrations are
unchanged. Everything is applied on top of the Elementor markup, at build time or through one
stylesheet, so the 284 content files stay as imported.

- First audit and plan: [AUDIT.md](AUDIT.md) · Second audit: [AUDIT-2.md](AUDIT-2.md)
- Tracker: [`design-progress.json`](design-progress.json) → generated [`/DESIGN-PROGRESS.md`](../DESIGN-PROGRESS.md)

## How it fits together

| Piece | File | What it does |
|---|---|---|
| Tokens | `src/styles/design-system/tokens.css` | Brand palette, neutrals, radius, elevation, motion. The single source for the layer. |
| Global refinements | `src/styles/design-system/enhance.css` | Focus ring, typography, header and mega menus, hero backdrop, logos, forms, tables, accordions, carousels, footer, tablet/mobile fixes, reveal states, reduced motion. |
| Components | `src/styles/design-system/components.css` | `d-card`, `d-card--link`, `d-btn--filled`, `d-btn--outline`, `d-btn--outline-wrap`, `d-stack-btns`. |
| Loader | `src/components/design-system/DesignSystem.astro` | The CSS loads last in every page bundle (`pageStyleIds` in `src/lib/design.ts`); this sets `html.d-motion` before first paint (unless reduced motion). |
| Classifier | `scripts/design/classify-components.mjs` | Finds cards, buttons, oversized mobile H1s, squeezed tablet heroes and stacked mobile CTAs by **computed style on the baseline build**, then writes `src/data/design-components.json`. |
| Build-time markup | `src/lib/design.ts` | Adds the classifier's classes to the markup, sentence-cases ALL-CAPS button labels (`SENTENCE_CASE_BUTTONS`). |
| Motion | `src/scripts/motion.ts` | Staggered scroll reveal and count-up stats. Progressive: nothing is hidden without JS or with reduced motion. |
| Keyboard menus | `src/scripts/snippets.ts` (`headerMenus`) | Focusable triggers, Enter/Space/ArrowDown open, Escape returns focus, focus-out closes, `aria-expanded`. |

## Common tasks

- **New or changed page content:** re-run the classifier so new cards and buttons get the
  treatment. It must read the original styles, so serve the baseline:
  ```sh
  node scripts/design/serve.mjs _baseline/dist 4400 &   # frozen original build
  node scripts/design/classify-components.mjs           # → src/data/design-components.json
  npm run build
  ```
  To include brand-new pages, build them once without the design layer into `_baseline/dist`,
  or accept that they inherit only the global refinements.
- **Keep labels exactly as authored:** set `SENTENCE_CASE_BUTTONS = false` in `src/lib/design.ts`.

## Homepage

`/` is built from the Figma frames "Homepage 2026 – Desktop 1920" and "Homepage 2026 – Mobile 390".
It uses components instead of page-builder markup, with its own layout and stylesheets, so nothing
leaks into other pages. Node IDs, tokens and timings: [homepage-figma-notes.md](homepage-figma-notes.md).

| Piece | Where |
|---|---|
| Route and page shell | `src/pages/index.astro`, `src/layouts/HomepageLayout.astro` |
| SEO data and stylesheet order | `src/content/pages/home/home.json` |
| Sections, in page order | listed in `HomepageLayout.astro`; one file each in `src/components/homepage/` |
| Product illustrations | `src/components/homepage/illustrations/`, `src/styles/homepage/illustrations.css` |
| Hero demo screens | `src/components/homepage/demo-screens/`, `src/styles/homepage/demo-screens.css` |
| Menu and footer links | `src/data/homepage-navigation.ts`, `src/data/homepage-footer.ts` |
| Motion and controls | `src/scripts/homepage/` |
| Images | `public/images/homepage/{header,footer,icons,illustrations}/` |

- Class names follow `<component>__<part>`. In illustrations the part is the Figma layer name.
- `data-layer` marks the few illustration parts that scripts or CSS animate; keep those names in sync.
- Spacing scales between the two frames through `--fluid-unit`. Text goes from the phone size to the current website's
  desktop size through `--type-unit`, which is complete at 900px. The desktop layout starts at 900px and
  the full header at 1180px.
- The Solutions menu's video is set in `src/data/homepage-navigation.ts` (`video`). `VideoCard.astro` renders it and the
  player loads only when the card is clicked.
- After changing homepage copy or links, run `PIN=home node scripts/verify/seo-check.mjs` and review
  the diff of `design/seo-accepted.json`. Title, meta, canonical, hreflang and JSON-LD are always
  held to the original.
- Checks: `npm run verify:homepage` (needs `dist` served on :4371).

## Verification tools

```sh
node scripts/design/serve.mjs dist 4322 &                 # enhanced build
node scripts/design/qa.mjs                                 # every page × 1440/1280/820/390 vs baseline
node scripts/verify/functional-check.mjs                   # existing interactive checks
node scripts/verify/seo-check.mjs                          # SEO/content parity with the original
node scripts/design/keyboard-check.mjs                     # header menus by keyboard
node scripts/design/perf.mjs                               # CLS / LCP / TBT, throttled mobile
node scripts/design/tracker.mjs verify                     # fold results into the tracker
node scripts/design/shoot.mjs <url> <dir> <slugs> [widths] # screenshots for visual review
```
