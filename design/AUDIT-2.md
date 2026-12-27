# Second UI/UX audit: enhanced vs original

Run on the final build of `desk365-astro-enhanced` against the frozen original
(`_baseline/dist`), side by side, on 2026-12-22.

## Results

| Check | Original | Enhanced |
|---|---|---|
| Design QA: 142 pages × 1440/1280/820/390 (overflow, errors, height drift, H1 size) | baseline | **568/568 pass** |
| Functional suite (menus, popups, accordions, carousels, video, counters, TOC, forms, mobile menu) | 141/141 | **141/141** |
| SEO / content parity (title, meta, canonical, hreflang, JSON-LD, headings, alt, links) | n/a | **141/141** (1 accepted difference, below) |
| Header mega menus by keyboard | **0/4 reachable** | **4/4**: reach, open, focus inside, `aria-expanded`, Escape returns focus |
| Production build (`npm run build`) | ok | ok, 0 type errors (`astro check`) |
| CLS, mobile 4× CPU, home | 0.000 | 0.000 |
| LCP, mobile 4× CPU, home | 172–212 ms | 172–224 ms (no hero image to download) |
| Design CSS added (all pages) | n/a | 31 KB raw / 7.3 KB gzip |
| JS added | n/a | +3 KB site bundle; hero demo 12 KB (4.3 KB gzip), home only |

The pass counts are as measured. CLS and LCP ranges span repeated runs.

## Side-by-side findings, by template group

- **Header and menus.** The frosted header appears only after scrolling, at every breakpoint.
  The menus lose the off-palette 2px outline for a hairline border, soft shadow and 20px radius,
  and animate in. Keyboard access is new.
- **Buttons.** Sentence-case labels across 104 "Start your free trial" and 62 "Request demo"
  instances (plus localised ones). 8px radius, lift and sheen on hover, press state. The two live
  typos are fixed. On tablet, the pricing CTAs no longer wrap onto two lines.
- **Cards.** 475 cards share one radius and border tone. The 93 linked cards lift on hover; the
  rest only firm their border.
- **Home.** The hero is now an interactive product demo (portal and knowledge base, AI Agent
  chat, ticket list, ticket details with Draft with AI, dashboard), with step tabs, three
  scenarios and pause. It is checked for tab and arrow-key navigation, scenario switching,
  pausing, reduced-motion static mode, no duplicate rows on replay, and no page errors. Muted
  logos, a count-up stats band and staggered reveals follow.
- **Feature, solution and industry pages (46).** Mobile H1s capped at 34 px on the 121 heroes
  that were larger, for example IT helpdesk going from 4 lines to 3 with the CTA back above the
  fold. Hero CTA pairs stack on phones as before.
- **Tablet (768–1024 px).** The home page, 12 localised homes and helpdesk-notifications no
  longer squeeze hero text into half the width. The MSP headline no longer runs under its
  illustration.
- **Alternatives, pricing, comparison tables.** Row hover aid. Consistent CTAs inside navy hero
  cards.
- **Customer stories, glossary, legal, changelog.** Typography wrapping and consistent cards
  and buttons. The changelog year switcher keeps its own segmented style.

## Issues found in this audit, and what happened

| Found | Resolution |
|---|---|
| Card borders broke at the corners: the inner wrapper's square white background covered the new radius | Inner wrappers inherit the radius |
| Globe icon got a filled-button box | Icon-only controls excluded from button classification |
| Blanket mobile H1 cap enlarged 4 pages (30–32 → 34 px) | Cap applied only to H1s measured above it on the original |
| Shorter labels put hero CTAs side by side on phones; outline drawn by the widget looked mismatched | Original stacking kept (29 groups); widget-drawn outlines classified separately |
| That stacking let logo carousels size to their full track (33 pages overflowing on mobile) | Only button widgets change alignment; others stay stretched |
| Sticky header showed its shadow at scroll position 0 | Effect tied to the `scrolled` state |
| Theme `<button>` styles (green, italic, caps) leaked into the demo controls | Scoped reset |
| Hover-to-pause stopped the demo right after a scenario was picked | Hover pause removed; explicit pause button kept |
| Pricing: linked lazy thumbnail reserved 0 px, then grew 178 px | Space reserved (block link) |

## Accepted difference

- **Home hero alt text.** The `Desk365 Hero` image was replaced by the interactive demo, which
  carries a text description. Recorded in `design/seo-accepted.json`.

## Still open

These are listed in the tracker:

- **O-01:** a pricing sticky-header spacer shift. It predates this work.
- **O-02:** the hero demo is English-only.
- **O-03:** sentence-case labels need marketing sign-off.
- **O-04:** CTA colour decision.
- **O-05:** CookieYes on localhost.

## Round 3: Figma-accurate hero and service loop (Dec 22)

Requested changes: product visuals recreated from the Figma designs, a centred hero with a
larger product screen, logos restored to brand colours, a subtly animated service loop, and
purposeful micro-interactions only.

| Check | Result |
|---|---|
| Design QA, 142 pages × 4 widths vs original | 566/568. The 2 flags are home at desktop and laptop, 7.2% taller because of the centred hero. Reviewed; intended. |
| Functional suite | 141/141 |
| SEO / content parity | 141/141. Accepted: alt texts of the 4 replaced images, now described by the demo's figcaption and the loop's `aria-label`. |
| Keyboard (header menus) | 4/4 |
| Demo interactions | Autoplay, tab jumps, arrow keys with focus, step content, idempotent replays, pause, reduced-motion static mode, compact mode at 390 and 820px: all pass. No demo console errors (only the third-party factors.ai CORS refusal on localhost). |
| Type check / build | 0 errors / OK |

**Side-by-side with Figma:**
- The chat widget, ticket list, ticket view and System Dashboard match their frames in layout,
  type (Roboto, and Roboto Mono for numbers), colour tokens, radii, icons and copy.
- One deliberate difference: every app screen uses the dark "Final Nav bar".
- The service loop matches `10571:6525` once settled, and the phone crop matches the site's
  mobile layout.

**Issues found and fixed in this round:**
- The service loop's layers rendered huge, because the replaced Elementor image widget applies
  `#id img { width: 93% }`. Components now size images through `--w`/`--h` with one strong rule.
- The Employee Support connector drew before its pill. Connectors now share each pill's timing.
- The phone crop clipped the ring's bottom edge. The crop was widened.
- Screen A showed a double frame. It now inherits the demo frame.
- The survey split lost its spaces inside the flex container. The text is now wrapped.

## Round 4: Homepage 2026 (Dec 27)

| Check | Result |
|---|---|
| Homepage checks (menus, keyboard, demo, carousels, switchers, drawer, 15 widths 320–2560, reduced motion, no JS) | 134/134 |
| Functional suite, all pages | 141/141 |
| Design QA, 142 pages × 4 widths | 564/568. The 4 flags are the homepage's height, which changed by design. |
| SEO parity | 141/141. The homepage's headings, alts and links are pinned to the approved new set. |
| Type check / build | 0 errors, 0 warnings / 142 pages |
| Throttled mobile, original → new homepage | LCP 416 → 168 ms, blocking 101 → 44 ms, CLS 0 → 0 (local server) |

**Fixed during the audit:** overflow at 320px and 1180px, integration cards covering their heading and the closing
banner clipping its text at 1024px, an uneven last feature card at 1024px.

## Round 5: project restructure (Dec 27)

The finished `Folder-restructure` layout from `../desk365-astro` was merged into this copy, and the
design layer and homepage were moved onto its conventions: descriptive file, class and image names,
images under `/images`, homepage CSS through the page's `styles` list. The first-version hero demo and
service loop, and the previous homepage's markup, were removed (they are in git history).

## Round 6: homepage feedback (Dec 27)

Designed in Figma first, then coded from it: exact "AI" gradient, demo steps 1 and 4 reworked, new type scale, the
Solutions menu's video, plug without the purple glow, underlined footer headings.

| Check | Result |
|---|---|
| Homepage checks (now also type sizes, gradient, underlines, video, demo states) | 189/189 |
| Functional suite, all pages | 141/141 |
| SEO parity | 141/141 |
| Other pages against the previous build | 141/141 identical |
| Type check / unused files | 0 errors, 0 warnings / 0 |

**Fixed during the audit:** heading letter-spacing tighter than Figma, section gaps 20-40px short, focus lost after closing the
video, testimonial over the wave lines and the comparison button touching its column at 900-1180px.

**Restructure checks completed in this round** (build before the restructure → current build)

- Computed styles, 140 pages at 1440px and 390px, about 230,000 elements per width, 29 properties: no differences except up to 5
  pages per width where a script-driven animation or carousel was read mid-run (the pages change from run to run).
- The two unexplained captures (government page, helpdesk-notifications) are a screenshot-timing artifact: in repeat runs
  the blank image appears in either build, and matching captures are pixel-identical.
- Throttled mobile: LCP home 216 → 128, pricing 316 → 156, features 132 → 128, SLA 172 → 108, CCKeys 148 → 132 ms; CLS equal or lower.

**Font sizes reverted afterwards** (user request): the type scale of this round (85/53/20/18/16) was undone in Figma and in the
code, and every text is back to its size before the round. The other changes of the round stay. Homepage checks: 178/178, now
asserting the restored sizes.

**Current website's desktop font sizes and menu icons** (user request): every desktop text now has the size its counterpart has on
the current website (measured on the local copy at 1440 and 1920), and all 28 dropdown items have the current website's icon, also in
the phone menu. The homepage checks assert each size at 1920, 1280 and 390 and each icon.

**Hero title 66px and smaller product demo** (user request): the demo is 1120px wide at 1920 (was 1440) and about 1040px at 1440
(was 1150). Labels under 16px inside its screens were set larger, so the smallest text is 11px at 1440 (was 10.4px).

**Service loop diagram** (user request): same size as on the current website (360px ring, was 500px) with its 16px labels and 17px
text; medium weight and the page's heading and text colours instead of bold and grey; the AI gradient in the centre; the inactive
side at 75% (was 60%). Phone: ring unchanged, card titles 18 and text 16. The animation is unchanged.

**Comparison table** (user request): narrower, with the same width as the product demo and the current website's table (1120px at
1920, was 1520; about 1040px at 1440, was 1153), so the columns are closer together and both blocks share their left and right edges.

**Section titles 48px** (user request; 52 was tried first): all 12 titles below the hero, from 1180px up (were 32). They ease down to 28px on phones, and
wrapped titles get balanced line breaks from 900px up.

**Section details** (user request): smaller ITSM screenshots with a wider gap, plain feature cards (no link, no hover), 16px comparison table
text and button on desktop, a smaller compliance diagram with unchanged seals and labels, original blog thumbnails, no underline on footer link hover.

**Body and card text 18px** (user request, desktop): all descriptions, card links and small labels; card titles 20px. Table and buttons stay 16px.

**Feedback round of 28 December 2026**: see the last section of `homepage-figma-notes.md` (reviews carousel, lighter shadows, larger loop,
narrower metrics, plain integration texts, colouring apps, roomier menus, shorter banner, footer gap and size).
