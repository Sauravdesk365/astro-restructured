# Desk365 website: UI/UX audit and design enhancement plan

**Scope:** all 142 rendered pages of `desk365-astro` (141 sitemap pages + 404), in 12 template
groups. The audit ran against a frozen copy of the original build (`_baseline/dist`, served on
:4400) at 1440 px (desktop), 1280 px (laptop), 820 px (tablet) and 390 px (mobile).
**Method:** full-page captures of every template group (`scripts/design/shoot.mjs`), computed-style
inventory of cards and buttons on every page (`scripts/design/classify-components.mjs`),
automated per-page/per-width checks (`scripts/design/qa.mjs`), the project's existing functional
suite, and a review of the five reference sites.

## 1. What already works

The site is not in poor shape, and the plan keeps these strengths:

- A clear, consistent palette: indigo `#3F51B5`, navy `#282C81` headings, slate `#444963` text,
  conversion green `#82B212`, with purple `#8E55B3` reserved for AI. All on Roboto.
- Predominantly white pages with light `#F9FAFF` bands to separate sections.
- Real product imagery (dashboards, Teams bot, change approvals) instead of generic stock.
- Strong trust content: logos, G2 and Capterra badges, SOC 2, GDPR and HIPAA, case studies.
- Headings in hierarchy, and good section-level messaging.

## 2. Findings

Severity: **High** hurts usability, accessibility or conversion. **Medium** is a visible
inconsistency on many pages. **Low** is polish.

| ID | Area | Finding | Severity |
|---|---|---|---|
| I-01 | Buttons | Three conventions are mixed. Primary CTAs are hard-coded ALL CAPS ("START YOUR FREE TRIAL" ×104, "REQUEST DEMO" ×62, 15 localised variants). The header uses Title Case ("Book a Demo") and section CTAs use sentence case ("Explore all features"). Radii run 3–5 px, and there is no hover lift, press or focus feedback. Two live CTAs contain typos ("START YOUT FREE TRIAL", "START YOUR FREE TRAIL"). | High |
| I-02 | Cards | 475 card-like blocks on 90+ pages use four radii (5/8/10/12 px) and several border tones. None respond to hover, not even the 93 that link somewhere (blog, case studies, integrations). Inner wrappers repeat the card background. | Medium |
| I-03 | Header | Nav triggers flash a square `#E8EAFA` block when opened. On tablet and mobile the header gets no separation from content while scrolling. | Low |
| I-04 | Mega menus | Panels have a 2 px bright `#4E65E4` outline that is not part of the palette, and they appear instantly with no transition. | Medium |
| I-05 | Accessibility | Header menu triggers are `<a role="button">` with no `href` or `tabindex`. The Features, Solutions, Microsoft Integrations and Resources menus cannot be reached by keyboard on any page. Elementor also suppresses focus outlines on buttons. | High |
| I-06 | Mobile type | Hero H1s keep near-desktop sizes on phones: 40–48 px, wrapping to 4–5 lines on many pages (home: 4 lines at 390 px). That pushes the CTA below the fold. | Medium |
| I-07 | Hero | Hero sections are flat white. The product screenshot is static, with no sense of a live product. | Low |
| I-08 | Logos | Full-colour customer logos compete with each other and with the headline. | Low |
| I-09 | Motion | No motion system. Sections appear abruptly, statistics are static, and nothing handles `prefers-reduced-motion`. | Medium |
| I-10 | Forms | Inputs have square corners and the browser-default focus treatment. | Low |
| I-11 | Tables | Wide comparison tables (home, alternatives, pricing) give no row-tracking aid. | Low |
| I-12 | Text wrap | Headings break with orphans ("…all teams of your business can / use"), and paragraphs leave single-word last lines. | Low |
| I-13 | Footer | Footer link lists on mobile have tight tap targets (≈18 px rows). | Low |

### Per-template notes
- **Home and localised homes (13):** the strongest page. Needs only the shared component
  refinements, plus life in the hero (I-07).
- **Features and integrations (23), Solutions and industries (23):** two-column hero, logo
  strip, feature grids and alternating rows. I-01, I-02, I-06 and I-09 apply most here.
- **Alternatives (7):** navy hero card plus comparison table. I-01 and I-11 apply.
- **Customer stories (16):** article layout with sticky sidebar cards. I-02 applies. Body copy is
  small (13 px) but intentional for long-form reading. Left unchanged.
- **Glossary (39):** short articles with a sticky CTA card. Body is consistent. I-01 and I-06
  apply.
- **Pricing:** plan cards, toggles and long feature lists. I-01 and I-02 apply. The plan-card
  structure is left unchanged, because it carries conversion.
- **Changelog (3):** sidebar TOC plus entries. The year switcher is a segmented control and must
  not get CTA styling.
- **Legal and trust (8), Company (6), Resources (3):** text-led. Typography and wrapping (I-12),
  forms (I-10).

## 3. Reference sites: what transfers

| Site | Principle taken | How it is adapted for Desk365 |
|---|---|---|
| frigade.com | Hairline structure, compact crisp buttons, one accent colour | 8 px buttons, hairline card borders, blue kept for interaction only |
| privacyboard.io, frigade.com | Live, in-product moments instead of static screenshots | `HeroDemo`: the home hero screenshot becomes an interactive replica of the product (portal, AI Agent, tickets, Draft with AI, dashboard) |
| fuseai.com | Restrained type, muted logo grids | Greyscale logos that colour on hover; tighter heading tracking |
| notara.ai | Soft depth: blurred, layered surfaces | Frosted sticky header; navy-tinted soft shadows |
| visitors.now | Calm, purposeful motion | Short staggered reveals, count-up statistics, a sheen on primary CTAs |

Not adopted: dark bands, display serifs, sky and gradient backdrops behind screenshots, pill
navigation bars. They would move the site away from its brand.

## 4. Plan

Principles: evolve, don't redesign. Every change is global and token-driven. Content, URLs,
SEO, forms and integrations are untouched.

1. **Design tokens** (`src/styles/tokens.css`): brand colours, neutrals, radius scale
   (6/8/14/20), navy-tinted elevation scale, motion durations and easings.
2. **Component classification:** detect cards and buttons on every page by computed style, and
   tag them at build time with `d-card`, `d-card--link`, `d-btn--filled` and `d-btn--outline`.
   This needs no edits to the 284 content files.
3. **Buttons (I-01):** sentence case at build time (acronyms kept, a one-line switch to turn it
   off), 8 px radius, hover lift with a tinted shadow, a sheen on filled CTAs, a press state, and
   arrow nudges. Fix the two typos.
4. **Cards (I-02):** one radius (14 px), a hairline border, and a soft rest shadow. Linked cards
   lift on hover; others only firm their border.
5. **Header and menus (I-03, I-04, I-05):** frosted header after scrolling (all breakpoints),
   pill hover on nav triggers, softer menu panels with an entrance animation, and full keyboard
   support (focusable triggers, Enter/Space/ArrowDown, Escape, focus-out close, `aria-expanded`).
6. **Typography (I-06, I-12):** mobile H1 capped at 34 px, `text-wrap: balance` on headings and
   `pretty` on paragraphs, tighter tracking on display sizes.
7. **Hero (I-07):** a quiet dot grid and brand glow behind the first section of every page. On
   home, the screenshot is replaced by `HeroDemo`, a coded, interactive replica of the product
   built from the UI documented on help.desk365.io (added on request after the first pass).
8. **Logos (I-08), forms (I-10), tables (I-11), footer (I-13), carousels and accordions:**
   targeted refinements.
9. **Motion (I-09):** `motion.ts` adds scroll reveals (rows staggered, nothing hidden that is
   already on screen) and count-up statistics. All of it is opt-in through `html.d-motion`, so
   without JS or with reduced motion the page renders statically.
10. **Verification:** per-page and per-width QA against the baseline (overflow, errors, height
    drift, H1 size), the existing functional suite, visual before/after review of every template
    group, and a production build. A page is *Completed* only when all of these pass.
