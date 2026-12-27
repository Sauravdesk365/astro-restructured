# Desk365 design layer

A design evolution of the migrated site. Content, URLs, SEO, forms and integrations are
unchanged. Everything is applied on top of the Elementor markup, at build time or through one
stylesheet, so the 284 content files stay as imported.

- First audit and plan: [AUDIT.md](AUDIT.md) · Second audit: [AUDIT-2.md](AUDIT-2.md)
- Tracker: [`design-progress.json`](design-progress.json) → generated [`/DESIGN-PROGRESS.md`](../DESIGN-PROGRESS.md)

## How it fits together

| Piece | File | What it does |
|---|---|---|
| Tokens | `src/styles/tokens.css` | Brand palette, neutrals, radius, elevation, motion. The single source for the layer. |
| Global refinements | `src/styles/enhance.css` | Focus ring, typography, header and mega menus, hero backdrop, logos, forms, tables, accordions, carousels, footer, tablet/mobile fixes, reveal states, reduced motion. |
| Components | `src/styles/components.css` | `d-card`, `d-card--link`, `d-btn--filled`, `d-btn--outline`, `d-btn--outline-wrap`, `d-stack-btns`. |
| Loader | `src/components/DesignSystem.astro` | Loads the CSS after every Elementor stylesheet and sets `html.d-motion` before first paint (unless reduced motion). |
| Classifier | `scripts/design/classify-components.mjs` | Finds cards, buttons, oversized mobile H1s, squeezed tablet heroes and stacked mobile CTAs by **computed style on the baseline build**, then writes `src/data/design-components.json`. |
| Build-time markup | `src/lib/design.ts` | Adds the classifier's classes to the markup, sentence-cases ALL-CAPS button labels (`SENTENCE_CASE_BUTTONS`), and defines **embeds** (markup replaced by a component). |
| Motion | `src/scripts/motion.ts` | Staggered scroll reveal and count-up stats. Progressive: nothing is hidden without JS or with reduced motion. |
| Keyboard menus | `src/scripts/snippets.ts` (`headerMenus`) | Focusable triggers, Enter/Space/ArrowDown open, Escape returns focus, focus-out closes, `aria-expanded`. |
| Hero demo | `src/components/HeroDemo.astro`, `src/scripts/hero-demo.ts`, `src/data/hero-demo.ts`, `src/styles/hero-demo.css` | Interactive product demo replacing the home hero screenshot (see below). |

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
- **Edit the hero demo:** scenarios, ticket data, KB categories and KPIs live in
  `src/data/hero-demo.ts`. The step scripts are in `src/scripts/hero-demo.ts`.
- **Replace other page markup with a component:** add an entry to `EMBEDS` in
  `src/lib/design.ts` (pattern plus preloads to drop), then render the component in
  `src/layouts/PageLayout.astro`.

## Homepage 2026 (current homepage)

`/` is built from the Figma frames "Homepage 2026 – Desktop 1920" and "Homepage 2026 – Mobile 390".
It has its own route and CSS, so none of it reaches the other pages. Node IDs, tokens and timings:
[home-2026-notes.md](home-2026-notes.md).

| Piece | Where |
|---|---|
| Route and page shell | `src/pages/index.astro`, `src/layouts/Home2026.astro` |
| Sections | `src/components/home26/*.astro` (hand-written, edit freely) |
| Illustrations and demo screens | `src/components/home26/{art,demo}/`, `art.css`, `demo-screens.css` (generated from Figma by `scripts/design/home26-fig2html.mjs`, then `home26-opt-art.mjs`) |
| Menu and footer links | `src/data/home26-nav.ts`, `src/data/home26-footer.ts` |
| Motion and controls | `src/scripts/home26/` |

- Sizes scale fluidly between the two frames. The desktop layout starts at 900px and the full header at 1180px.
- After changing homepage copy or links, run `PIN=home node scripts/verify/seo-check.mjs` and review the diff of
  `design/seo-accepted.json`. Title, meta, canonical, hreflang and JSON-LD are always held to the original.
- Checks: `node scripts/design/home26-check.mjs` (needs `dist` served on :4371).

## Previous hero demo and service loop (round 3, no longer rendered)

Both are recreated from the **"Desk 365 Website"** Figma file (fileKey `KJpwOAG5nwtbuKLoPxuNEh`).
Every value comes from the Figma frame (pixel coordinates, colours, type, radii, shadows), along
with the frame's own assets, downloaded into `public/assets/hero-demo/`. Each screen keeps its
frame's coordinates and is scaled as a whole with CSS `zoom`, so the spacing stays proportional
to the design at any width.

| Screen | Figma frame | Notes |
|---|---|---|
| AI Agent chat | `11572:5687` "AI agent" (Home page_new) | Support portal backdrop, channel toggles, "Chat with us" widget; the Figma conversation copy |
| New ticket | `526:283` "Product ticket screen" | Views, toolbar, columns, rows (skeleton bars as designed); the incoming "Login issue" row is the only real text |
| AI-assisted reply | `5714:4225` "Tailor answers for every ticket" (AI Agent page) | Ticket view and the in-app AI Agent panel; "Ask AI Agent" sits in the editor footer |
| Dashboard | `2078:2468` "Plus plan" (Dashboard copy) | System Dashboard; Resolved +1 / Unresolved −1 when the ticket is answered |
| Service loop | `10571:6525` (desktop), `11265:455` (phone crop) | Layered ring, spokes, glows, direction ring, pills, connectors and chips |

- **Sidebar:** every app screen uses the newer dark "Final Nav bar" (`5714:4278`) for
  consistency. The ticket list's Figma frame shows an older light sidebar.
- **Fonts:** numbers on the dashboard use Roboto Mono, self-hosted at
  `public/fonts/google/roboto-mono-latin.woff2` and referenced only by the demo's stylesheet.
- **Controls:** step tabs (click, or arrow keys) and pause/play. The demo pauses offscreen and in
  background tabs. With reduced motion it becomes a static walkthrough you step through. Below
  1080px it shows only the chat widget (legible on phones and tablets) and loops the chat step.
- **Service-loop motion:** on first view the ring draws clockwise, and the dots, connectors and
  pills arrive as it passes them. While in view, the direction ring turns once a minute and the
  centre glow breathes. Pills and chips have hover states. All motion is paused offscreen and off
  under reduced motion.
- **Embedding:** `EMBEDS` in `src/lib/design.ts` swaps the original `<img>` tags (the hero
  screenshot and the three loop images) for the components. `design/seo-accepted.json` records
  their alt texts as accepted differences.
- **Elementor image rules:** components size their images through `--w`/`--h` with one
  high-specificity rule, because the Elementor widgets they replace style `<img>` with ID-scoped
  width rules.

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
