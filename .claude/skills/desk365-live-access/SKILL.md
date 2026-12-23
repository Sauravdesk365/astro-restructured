---
name: desk365-live-access
description: Use EVERY time anything in this project will contact the live site www.desk365.io (or staging.kanidesk.com) — curl/fetch, asset downloads, Playwright/headless or Chrome page loads, visual/interaction comparisons against live. Rules that keep the site's WAF from banning this IP: never request known-missing files, keep 404s under budget across all parallel work, stop on the first 403/429.
---

# Accessing the live Desk365 site safely

The desk365.io WAF bans the visitor's IP after **more than 25 404s or 25 403s within one
minute**. A ban locks the whole office out of the site and wp-admin (CloudFront
"403 ERROR – The request could not be satisfied"). On 2026-12-22 a parallel visual run tripped
it: every live page load also requests the page's own sub-resources, and some live pages
reference files that 404 on the live site itself.

## Rules (apply to direct requests AND to everything a browser loads)

1. **Parallel loads are allowed; the 404/403 budget is the limit.** The WAF limit is about
   repeated 404s/403s, not request volume (confirmed by the site owner, 2026-12-22). Several
   pages may load at once, but the 404 counter must be shared by everything running in
   parallel (one process with workers, not several independent processes).
2. **Never request known-missing files.** `_reference/missing-assets.json` lists URLs that 404
   on live. Block them in the browser (`context.route` → `abort`) and skip them in any fetch
   loop. Add new ones to that file as soon as they are found.
3. **Pause before 404s add up.** Count every 404 from desk365.io in a rolling 60 s window,
   including sub-resources (`page.on('response')`). At 8, wait until the window clears.
4. **Stop on the first 403 or 429.** Stop every process that talks to the site at once
   (`pkill -f visual-compare.mjs; pkill -9 -f chrome-headless-shell`) and tell the user.
   Do not retry, reload or "check if it cleared". Resume only when the user confirms the site
   loads normally for them.
5. **Only request URLs that exist** (sitemap pages and assets they reference). Never guess.
6. **Prefer zero live traffic:** compare against saved live screenshots with
   `node scripts/verify/visual-compare.mjs --reuse-live <slug>` when re-checking after a local fix;
   use the HTML snapshots in `_reference/html/` instead of re-fetching pages.
7. **Block third-party trackers** in automated loads (analytics, ads, CookieYes) so tests
   don't pollute Desk365's tracking.
8. Chrome (Claude in Chrome) is logged into WordPress: treat wp-admin as read-only, never
   save or change anything there.

## Implementation already in place
- `scripts/verify/visual-compare.mjs` (default `--concurrency 3`, one shared 404 counter): rules 1–4 and 6 (route blocking of missing files, rolling
  404 budget, `stopAll` on 403/429, `--reuse-live`, waits for the network after drops).
- `scripts/migration/fetch-assets.mjs`: sequential, throttled, 404 budget, stops on 403/429.
- Any new script that touches live must reuse the same guard (copy the `liveBudget` /
  `stopAll` pattern from visual-compare.mjs) before it is run.
