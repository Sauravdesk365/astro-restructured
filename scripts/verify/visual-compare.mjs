// Screenshot-diff the live site against the local build, page by page and per viewport.
//   node scripts/verify/visual-compare.mjs [--local http://localhost:4322] [--widths 1440,768,390] slug [slug...]
//   node scripts/verify/visual-compare.mjs --all
// Output: <VISUAL_DIR>/<slug>/<width>-{live,local,diff}.png (see scripts/lib/paths.mjs)
// and _reference/visual-report.json
//
// Runs an anonymous headless browser (no WordPress admin bar). Analytics, ads and the
// cookie banner are blocked on both sites so tests don't pollute tracking and both
// renders are comparable. Live-site navigations are sequential and the run stops at the
// first 403/429 (desk365.io WAF).
import fs from 'node:fs';
import { VISUAL_DIR, VISUAL_REPORT } from '../lib/paths.mjs';
import path from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = VISUAL_DIR;
const REPORT = VISUAL_REPORT;
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  if (i < 0) return def;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const LOCAL = opt('--local', 'http://localhost:4322');
const WIDTHS = opt('--widths', '1920,1440,1280,1024,768,430,390,375,320').split(',').map(Number);
const all = args.includes('--all');
// --resume <ISO time>: skip pages already checked (all widths) since that time.
const resumeSince = opt('--resume', null);
// --reuse-live: compare against live screenshots already on disk instead of reloading live.
const reuseLive = args.includes('--reuse-live');
// --live-suffix '?x=1': appended to live URLs, e.g. to bypass WP Rocket's page cache right
// after a content change (WP Rocket doesn't serve cached pages for query strings).
const liveSuffix = opt('--live-suffix', '');
const urls = fs.readFileSync(path.join(ROOT, '_reference/urls.txt'), 'utf8').trim().split('\n');
const slugOf = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '__'));
const pages = urls.map((u) => ({ url: u, path: new URL(u).pathname, slug: slugOf(new URL(u).pathname) }));
const targets = all ? pages : pages.filter((p) => args.includes(p.slug));

const BLOCK = /googletagmanager|google-analytics|doubleclick|googleadservices|cookieyes|clarity\.ms|snitcher|factors\.ai|apollo\.io|g2\.com|licdn|bing\.com|redditstatic|reddit\.com|facebook|openai\.com|stats\.wp\.com|pixel\.wp\.com|hotjar|zohopublic|salesiq/;

const FREEZE = `*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important;caret-color:transparent!important}`;

// Timers run on Playwright's fake clock (installed before navigation) and advance well
// under a second in total, so rotating text, carousels, rotators and counters are compared
// in their initial state on both sites. Timed behaviour is covered by functional checks.
async function settle(page) {
  // WP Rocket delays some scripts until user interaction; trigger it on both sites.
  await page.mouse.move(5, 5);
  await page.mouse.move(10, 10);
  // Let delayed scripts load in real time while the clock barely moves, so timers
  // start at the same fake time on both sites.
  for (let i = 0; i < 20; i++) {
    await page.clock.runFor(20);
    await page.waitForTimeout(100);
  }
  await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {});
  // Scroll through the page so scroll-triggered states initialise.
  // A fixed number of steps keeps the fake-time sequence identical on both sites.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let i = 0; i <= 30; i++) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), (height * i) / 30);
    await page.waitForTimeout(60);
    await page.clock.runFor(5);
  }
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(300);
  await page.clock.runFor(100);
  await page.evaluate(() => {
    // Full-page captures don't scroll, so make sure every image is actually loaded.
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
    // WP Rocket lazy images on the live site.
    document.querySelectorAll('img[data-lazy-src]').forEach((img) => {
      img.src = img.dataset.lazySrc;
      if (img.dataset.lazySrcset) img.srcset = img.dataset.lazySrcset;
      if (img.dataset.lazySizes) img.sizes = img.dataset.lazySizes;
    });
    document.querySelectorAll('.elementor-popup-modal').forEach((m) => (m.style.display = 'none'));
    // The theme sets scroll-behavior:smooth, which can't progress on a paused clock.
    window.scrollTo({ top: 0, behavior: 'instant' });
    // Full-page captures stitch the page while position:fixed elements stay put, painting
    // the sticky header mid-page. Put sticky elements back in normal flow (and drop their
    // spacers) on both sites; a stylesheet rule, because Elementor's sticky script rewrites
    // inline styles on resize.
    const pin = document.createElement('style');
    pin.textContent = '.elementor-location-header .elementor-sticky--active{position:relative!important;top:auto!important}.elementor-location-header .elementor-sticky__spacer{display:none!important}';
    document.head.appendChild(pin);
  });
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 6000 }).catch(() => {});
  // Let animation-frame/throttled scroll handlers (e.g. Elementor sticky) settle at the top.
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
  await page.clock.runFor(250);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(200);
}

function diff(aBuf, bBuf, outFile) {
  const a = PNG.sync.read(aBuf);
  const b = PNG.sync.read(bBuf);
  const w = Math.min(a.width, b.width);
  const h = Math.min(a.height, b.height);
  const crop = (img) => {
    if (img.width === w && img.height === h) return img.data;
    const out = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) img.data.copy(out, y * w * 4, y * img.width * 4, y * img.width * 4 + w * 4);
    return out;
  };
  const d = new PNG({ width: w, height: h });
  const n = pixelmatch(crop(a), crop(b), d.data, w, h, { threshold: 0.1 });
  fs.writeFileSync(outFile, PNG.sync.write(d));
  return { mismatch: +((n / (w * h)) * 100).toFixed(3), liveHeight: a.height, localHeight: b.height };
}

// desk365.io WAF: >25 404s or 403s per minute bans the IP. Every live response is counted
// (including sub-resources the page itself requests); known-missing files are never requested,
// the run pauses when 404s reach 8 in a rolling minute, and it stops on the first 403/429.
const missingOnLive = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, '_reference/missing-assets.json'), 'utf8'))));
const live404 = [];
let stopped = false;
async function liveBudget() {
  for (;;) {
    while (live404.length && Date.now() - live404[0] > 60_000) live404.shift();
    if (live404.length < 8) return;
    console.log(`  pausing: ${live404.length} live 404s in the last minute`);
    await new Promise((r) => setTimeout(r, 60_000 - (Date.now() - live404[0]) + 1000));
  }
}
function stopAll(reason) {
  if (stopped) return;
  stopped = true;
  console.error(`STOP: ${reason}`);
  process.exit(2);
}

const report = fs.existsSync(REPORT) ? JSON.parse(fs.readFileSync(REPORT, 'utf8')) : {};
async function compare(p, browser) {
  const dir = path.join(OUT, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  const errors = { live: [], local: [] };
  for (const [side, base] of [['live', 'https://www.desk365.io'], ['local', LOCAL]]) {
    // The fake clock is per context, so each page gets its own.
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (BLOCK.test(url)) return route.abort();
      // Never ask desk365.io for files we know are missing there.
      if (side === 'live' && /desk365\.io/.test(url) && missingOnLive.has(new URL(url).pathname)) return route.abort();
      return route.continue();
    });
    const page = await context.newPage();
    if (side === 'live') {
      page.on('response', (r) => {
        if (!/^https:\/\/(www\.)?desk365\.io\//.test(r.url())) return;
        if (r.status() === 403 || r.status() === 429) stopAll(`live returned ${r.status()} for ${r.url()}`);
        if (r.status() === 404) live404.push(Date.now());
      });
    }
    await page.clock.install({ time: new Date('2026-12-22T10:00:00Z') });
    await page.clock.pauseAt(new Date('2026-12-22T10:00:00.001Z')); // time moves only via runFor
    page.on('pageerror', (e) => errors[side].push(e.message));
    page.on('response', (r) => {
      if (side === 'local' && r.status() >= 400 && r.url().startsWith(LOCAL)) errors.local.push(`${r.status()} ${r.url()}`);
    });
    // Each width is a fresh load at that viewport, as a visitor on that device would get
    // it (Elementor-style responsive behaviour initialises on load, not on resize).
    for (const w of WIDTHS) {
      await page.setViewportSize({ width: w, height: 900 });
      if (process.env.VERBOSE) console.log(`  ${new Date().toISOString().slice(14, 19)} ${p.slug} ${side} ${w}`);
      if (side === 'live') {
        // Reuse a live reference captured earlier (live pages change rarely): no request at all.
        if (reuseLive && fs.existsSync(path.join(dir, `${w}-live.png`))) continue;
        await liveBudget();
      }
      const res = await page.goto(base + p.path + (side === 'live' ? liveSuffix : ''), { waitUntil: 'load', timeout: 90_000 });
      if (side === 'live' && [403, 429].includes(res.status())) stopAll(`live returned ${res.status()} for ${p.path}`);
      await page.addStyleTag({ content: FREEZE });
      await settle(page);
      // Written straight to disk: holding 18 full-page PNGs per page exhausts memory.
      await page.screenshot({ fullPage: true, path: path.join(dir, `${w}-${side}.png`) });
    }
    await context.close();
  }
  report[p.slug] = { checkedAt: new Date().toISOString(), widths: {}, errors };
  for (const w of WIDTHS) {
    const read = (side) => fs.readFileSync(path.join(dir, `${w}-${side}.png`));
    report[p.slug].widths[w] = diff(read('live'), read('local'), path.join(dir, `${w}-diff.png`));
  }
  const summary = WIDTHS.map((w) => {
    const r = report[p.slug].widths[w];
    return `${w}:${r.mismatch}%${r.liveHeight !== r.localHeight ? `(h ${r.liveHeight}/${r.localHeight})` : ''}`;
  }).join(' ');
  console.log(`${p.slug}  ${summary}${errors.local.length ? '  LOCAL ERRORS: ' + errors.local.length : ''}`);
  saveReport(p.slug);
}

// Merge this page's result into the report on disk (another run may have updated other pages).
function saveReport(slug) {
  const onDisk = fs.existsSync(REPORT) ? JSON.parse(fs.readFileSync(REPORT, 'utf8')) : {};
  onDisk[slug] = report[slug];
  fs.writeFileSync(REPORT, JSON.stringify(onDisk, null, 1));
}
const CONCURRENCY = +opt('--concurrency', '3'); // the shared 404 budget, not volume, protects the WAF
const queue = targets.filter((p) => {
  if (!resumeSince) return true;
  const r = report[p.slug];
  return !(r && r.checkedAt >= resumeSince && WIDTHS.every((w) => r.widths?.[w]));
});
console.log(`${queue.length} of ${targets.length} pages to compare`);
// One browser per worker, relaunched if it crashes (very tall full-page captures can
// take Chromium down); the page is retried once.
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    let browser = await chromium.launch();
    while (queue.length) {
      const p = queue.shift();
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          if (!browser.isConnected()) browser = await chromium.launch();
          await compare(p, browser);
          break;
        } catch (e) {
          console.log(`ERROR ${p.slug} (attempt ${attempt}): ${e.message.split('\n')[0]}`);
          if (!browser.isConnected()) browser = await chromium.launch();
          // Network dropped (e.g. Wi-Fi): wait for it to come back and retry without using up an attempt.
          if (/ERR_INTERNET_DISCONNECTED|ERR_NETWORK_CHANGED|ERR_NAME_NOT_RESOLVED|ERR_ADDRESS_UNREACHABLE/.test(e.message)) {
            while (!(await fetch('https://www.desk365.io/robots.txt', { method: 'HEAD' }).then((r) => r.ok).catch(() => false))) {
              await new Promise((r) => setTimeout(r, 30_000));
            }
            attempt--;
          }
        }
      }
    }
    await browser.close();
  }),
);
