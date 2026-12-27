# Homepage 2026 implementation notes (working file)

Figma file KJpwOAG5nwtbuKLoPxuNEh, page "Ads & Social Media" (3358:2943). Figma session 07fe70bb-6346-48a8-8939-cce402e7238c.
- Desktop 1920: 12429:3559 (1920×17748)
- Mobile 390: 12559:24880 (390×12915)
- Component sheets: 12429:3560, rounds 3–8 (12516:7660, 12550:10632, 12571:30284, 12581:29324, 12596:30242, 12629:31725)
- Navbar menus, Solutions video card and lightbox: 12629:31725 (panels 12629:31742, 31811, 31780, 31791; lightbox 12629:32001)
- Product UI components (page 12543:70 "Desk365 Product UI (editable)"): Hero L / Tickets list 12574:941, rows 12574:1055,
  new row 12574:1205, conversation 12574:1227, dashboard 12574:1502, support center 12574:1780

## Sections (desktop id / mobile id)
| Section | Desktop | Mobile |
|---|---|---|
| Announcement banner | 12597:32155 | – |
| Header | 12430:3569 | 12559:24881 |
| Hero | 12430:3619 | 12559:24902 |
| Social proof | 12430:4019 | 12559:24986 |
| Workflow platform | 12442:6696 | 12559:25161 |
| Channels | 12431:4056 | 12559:25308 |
| AI | 12432:4885 | 12559:25378 |
| Microsoft | 12433:5124 | 12559:25431 |
| ITSM | 12433:5022 | 12559:25519 |
| Features | 12435:5163 | 12560:25857 |
| Comparison | 12435:5237 | 12560:25909 |
| Integrations | 12443:6549 | 12560:26050 |
| Testimonials | 12435:5437 | 12560:26166 |
| Why choose | 12443:6644 | 12560:26221 |
| Security | 12589:30635 | 12560:26254 |
| Blog | 12443:6680 | 12560:26284 |
| Closing CTA | 12436:5356 | 12560:26325 |
| Footer | 12436:5371 | 12560:26649 |

## Interactions (from get_interaction_context)
- Buttons: hover variants (200ms ease-out). Rotating words in hero line 2 (12516:7689 → 12552:85950).
- Hero demo 12552:85423 = Player v2; tabs 2–4 click, pause toggle.
- Logo carousel 12572:30243 (2 pages, auto); logo + "Case study"/"Switched from Zendesk" pills link out.
- Service loop 12442:6700 auto animate. Channels showcase 12550:15727: 5 items click-to-switch + auto.
- AI carousel 12516:9234: 4 slides, dots. Microsoft touchpoints 12517:9301 auto.
- Feature cards hover. Plug-in visual 12518:9623 auto. Testimonial 12435:5444: 3 slides.
- Blog carousel 12599:31699: 6 posts, arrows, 4 dots. Announcement banner: 3 messages (AI Agent, Agent Shifts, 2026 Roundup), timer beam.

## Tokens (variables)
brand #3f51b5, brand-hover #324191, heading #26316d, text #444963, text-muted #6c749d, surface #fff, surface-tint #f5f6ff,
surface-soft #ebedf8, surface-band #f9faff, border #e2e3eb, skeleton #d8dbf0, ai-purple #9b23ea, success #688e0e / soft #edf5d8,
connector #c4c7d8, card-shadow #d6d7f2. Radius sm 12, lg 24, xl 40, xs 8, full 999.
Type (desktop sizes are the current website's, by role; phone sizes in brackets): H1 66/74 -3% (34; 66 is a user choice, the current website has 46); H2 48/58 -2% (28; 48 is a user choice, the current website has 32);
H3 24/30 (22); H4 18/24; Eyebrow, Body L and Body M 18/27 (16); Body S 16/24; Label (main buttons) 16; Note 14/21.
By section: Stat 35.2/42 (22); Channel title 20; ITSM title 22, text and link 17; Why title 19; Table 15, heading 14, button and note 12;
Quote 21/31, name 15.5, role 13.5 (22, 16, 16); Reviewers title 24 (16); Security text 17, note 13; Blog category 13, link 14 (16);
Navigation 14; Header buttons 15; Menu title 16/19, subtext 12/18; Footer heading 14, links 12 (14), contact 14.
Service loop: shown at 1008px (artboard 1400 x 0.72, 360px ring), labels 16 Medium, side titles 17 Medium, text and centre 17
(phone: labels 14, card titles 18, card text 16/24); inactive side at 75%.
Weights stay as designed. No counterpart on the current site, so chosen to match: banner 16/14/12, capability chips 16.
"AI" in the H1: linear-gradient(121deg, #FF48C9 2.61%, #9B23EA 100.95%).
Menu icons: 36px tiles (32px in the phone menu), components "Home / Menu icon / …", from "Lighter BG Icons Sets" (10693:251),
files in `public/images/homepage/menu/`, set per item in `src/data/homepage-navigation.ts`.
Comparison table: 1120px wide at 1920, the same as the product demo (label column 325, three columns of 265).
Effects: Card = 0 16 48 -8 #3F51B51A + 0 2 6 0 #3F51B50F; Live card = 0 2 8 #d6d7f2.
Desktop side padding 200 (content 1520).

## Animation timings (from Figma prototype)
- Logo carousel: 2 slides desktop / 7 mobile, 4000ms (3500 mobile) hold, 800ms smart-animate (track slides).
- Service loop: active node cycles Customer Support → Employee Support → Workflows → Ticketing, 1400ms hold (1800 mobile), 900ms.
- Channels: Enter → Window 550ms → 400ms → Ticket card 450ms → Read (progress bar) 5200ms → next channel 400ms. 5 channels.
- AI carousel: AI Agent → AI Agent in Teams → Summarize Ticket → Generate KB Article, 5000ms, 800ms (700 mobile).
- Touchpoints: idle 1200ms, then each app (Copilot, Teams, Entra ID, Power Automate, Intune) pulse 600+600ms, 350ms gap.
- Plug-in: Unplugged 1000 → Plugged in 700ms → 150 → Apps 1/2/3 550ms (50ms gaps) → 300 → float up 1600 / down 1800 → 800 → unplugged 800.
- Testimonials: 3 quotes, 6000ms (5000 mobile), 400ms dissolve.  Blog: manual only, 4 positions desktop / 6 mobile.
- Specs: _audit/fig26/ctx/spec-desktop-{1,2}.txt (geometry+text+colours per section).
- The illustrations were converted from Figma once; edit the components directly from now on.

## Mobile switchers (sets)
- Channels 12582:32069 (Enter→Compose 500 → hold 1300 → Send 700 → Land 500 → Read 2400 → 200 → next 350). AI 12555:23126 (5000/700).
- Microsoft hub 12583:29974 (6 apps, 3400/550). ITSM 12583:30110 (2 tabs). Features 12583:30484 (9). Comparison 12583:30783 (Freshdesk/Zendesk). Integrations accordion 12583:30855 (3). Capability strip marquee 24000 linear.
## Quotes
1 “Truly an outstanding product with a knowledgeable, prompt and courteous staff.” Ryan Geiler, IT Director, Community Medical Center
2 “They really make you feel they are part of your team.” Jeroen H, Scientist, Sensortechnologies
3 “Desk365 has got all the right ingredients that a Helpdesk solution needs under its belt.” Jugal Piplani, Technical Solutions Manager, Gapcloud
## Posts (title | cat | heading | desc | url)
Zendesk Alternatives | Blog · Helpdesk | Thinking of Moving Away from Zendesk? 8 Alternatives to Consider | Discover the best Zendesk alternatives and competitors to consider for 2026. | /blog/zendesk-alternatives/
Microsoft Teams Ticketing System | Blog · Microsoft Teams | Microsoft Teams Ticketing System: The Complete Setup Guide (2026) | Learn how to turn Microsoft Teams into a fully functional ticketing system. | Figma links /blog/
(Concurrent logo) | Case study | How Concurrent used Desk365 to streamline operations | Concurrent stays organized, efficient, and accountable by using Desk365. | /customers/concurrent/
Desk365 2026 Roundup | Blog · Product Updates | Desk365 2026 Roundup: Everything We Shipped This Year | As 2026 comes to a close, a look back at everything new in Desk365. | /blog/desk365-2026-roundup/
HR and Finance Tickets for Banks | Blog · Help Desk | Managing HR and Finance Tickets for Bank Employees | Why a ticketing system is essential for HR and finance teams, especially at banks. | /blog/managing-hr-finance-tickets-for-bank-employees/
Product Updates December 2026 | Blog · Product Updates | Desk365 Product Updates – December 2026 | A ticket that lands with an agent who’s finished the day sits untouched until morning. | /blog/desk365-product-updates-december-2026/
## AI captions
AI Agent | Build, train, and deploy multiple AI Agents that answer simple, repetitive questions on your website, support portal, and Microsoft Teams. | Learn about AI Agent
AI Agent in Microsoft Teams | Give employees instant answers inside Teams. The AI Agent uses your organization’s knowledge and creates support tickets for review. | Learn about the Teams AI Agent
AI Copilot: Summarize Ticket | Get clear, concise ticket summaries without having to read through lengthy threads. | Learn about AI Copilot
AI Copilot: Generate KB Article | Create comprehensive knowledge base articles based on ticket details. | Learn about AI Copilot
- Hero demo step 1 (10.6 s): cursor opens the chat from the launcher → customer types and sends → the AI Agent checks the
  knowledge base (ring moves Quick Start → Email and Accounts, "Found in your knowledge base", article travels to the chat) → answer.
- Hero demo step 4 (9.5 s): Tickets filter "ALL AGENTS" → "All IT Support Agents", ticket counts update → status chart tooltip →
  a task is ticked. Average Times and the status chart keep their values: in the product they have their own filters.
- Mobile: step 1 shows the knowledge cue beside the typing dots; step 4 taps the Tickets filter and picks a group.

Later user changes (Figma and code): ITSM screenshots 580 wide with a 128 gap (468 / 95 at 1280); feature cards have no link and no hover;
comparison table text 16/24 and its button 16 on desktop, the note under it 14 (phones 16 / 15 / 16 / 14); compliance diagram 680x416 with the seals and labels at their old size; blog covers are
the posts' own thumbnails from the current website (`public/images/homepage/blog`); footer links have no hover underline.

**Body and card text is 18/27 on desktop** (user choice, replaces the smaller sizes listed above): card descriptions, card links, blog category,
security note, metrics labels, chips, testimonial name and role. Card titles went from 18-19 to 20/26 so they stay above the text. Unchanged:
buttons 16, the comparison table 16, notes under buttons 14, demo and artwork labels, header, footer, and all phone sizes.

**Feedback round of 28 December 2026** (user choices, replace what is written above):
- Demo: 24-32px between the screen and its step names, names 18px in the heading colour. Metrics band 920px wide at 1920.
- Service loop: 1160px wide from 1210px up (ring 414px); pills and side texts are scaled by 0.869 so they keep their size.
- Every box uses `--shadow-box`: hairline plus the current website's `0 2px 8px #d6d7f2`. On the blue closing panel it is a soft dark shadow.
- Integrations: the three texts have no card, same position. The apps are grey until the plug is in, then colour one after another.
- Testimonials: the current website's section (8 reviews in pages of two, progress line, arrows, reviewers box) in the new type and colours.
  Pages change after 7 seconds and hold on hover, focus and touch.
- 48-120px white space between the closing panel and the footer. Banner 48px high (was 72).
- Menu text 15px, dropdown descriptions 15px, 12px between entries (4px on screens lower than 820px). Footer links 15px, headings 16px.
- Footer background #26316d, the banner's blue, without gradient (desktop and phone). Language menu 15px, wide names on one line.
- Demo, step 1: after the answer the AI Agent asks "Do you still want to create a ticket?", the customer types "Yes, create a ticket." and step 2 shows
  that ticket. The messages scroll inside the chat. The scene is 13s long (9.9s on phones). The chat is titled "Chat with AI Agent" everywhere.
- Security: text and diagram sit on the same left and right edge as the other sections, 80px apart at 1920.
- Integrations: all eight apps are coloured 1.2s after the plug is in.
