// Functional checks on the local build (no live-site requests):
//   node scripts/verify/functional-check.mjs [--local http://localhost:4322] [slug...]   (default: all)
// Per page: JS errors, failed local requests, desktop mega menu, mobile menu, accordions /
// toggles, carousels, video overlays, counters, table of contents, popup action links, forms.
// Writes _reference/functional-report.json.
import fs from 'node:fs';
import { VISUAL_REPORT } from '../lib/paths.mjs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '../..');
const args = process.argv.slice(2);
const li = args.indexOf('--local');
const LOCAL = li >= 0 ? args.splice(li, 2)[1] : 'http://localhost:4322';
const urls = fs.readFileSync(path.join(ROOT, '_reference/urls.txt'), 'utf8').trim().split('\n');
const slugOf = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '__'));
const pages = urls.map((u) => ({ path: new URL(u).pathname, slug: slugOf(new URL(u).pathname) })).filter((p) => !args.length || args.includes(p.slug));
const BLOCK = /googletagmanager|google-analytics|doubleclick|cookieyes|clarity\.ms|snitcher|factors\.ai|apollo\.io|g2\.com|licdn|bing\.com|reddit|facebook|openai\.com/;

// Click like a user; if a floating element covers the target, click it directly.
const click = (loc) => loc.click({ timeout: 4000 }).catch(() => loc.click({ force: true, timeout: 4000 }));
// Errors that also happen on the live site (recorded by visual-compare) are pre-existing,
// as are requests for assets that are missing on the live site too.
const liveReport = fs.existsSync(VISUAL_REPORT) ? JSON.parse(fs.readFileSync(VISUAL_REPORT, 'utf8')) : {};
const capturedLiveErrors = JSON.parse(fs.readFileSync(path.join(ROOT, '_reference/live-errors.json'), 'utf8'));
const missingOnLive = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, '_reference/missing-assets.json'), 'utf8'))));
const visible = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none'), sel);

async function check(browser, p) {
  const result = { checks: {}, errors: [] };
  const ok = (name, pass, detail) => (result.checks[name] = detail === undefined ? pass : { pass, detail });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.route('**/*', (r) => (BLOCK.test(r.request().url()) ? r.abort() : r.continue()));
  const page = await context.newPage();
  const liveErrors = new Set([...(liveReport[p.slug]?.errors?.live ?? []), ...(capturedLiveErrors[p.slug] ?? [])]);
  result.preexisting = [];
  page.on('pageerror', (e) => (liveErrors.has(e.message) || /CookieYes/.test(e.message) ? result.preexisting : result.errors).push('js: ' + e.message));
  page.on('response', (r) => {
    if (!r.url().startsWith(LOCAL) || r.status() < 400) return;
    const p = new URL(r.url()).pathname;
    (missingOnLive.has(p) ? result.preexisting : result.errors).push(`${r.status()} ${p}`);
  });
  await page.goto(LOCAL + p.path, { waitUntil: 'load' });
  await page.waitForTimeout(500);

  // Desktop mega menu (Features) opens on hover.
  if (await page.locator('.displaypopup').first().isVisible().catch(() => false)) {
    await page.locator('.displaypopup').first().hover();
    await page.waitForTimeout(400);
    ok('megaMenu', await visible(page, '#elementor-popup-modal-46792 .elementor-46792'));
    await page.mouse.move(700, 850);
    await page.waitForTimeout(400);
    ok('megaMenuCloses', !(await visible(page, '#elementor-popup-modal-46792')));
  }

  // Accordions / toggles: first title opens its content.
  for (const type of ['accordion', 'toggle']) {
    // Click an item that starts closed (accordions open their first item on load). Pinned by
    // index: a :not(.elementor-active) locator would re-resolve to another item after the click.
    const titles = page.locator(`.elementor-widget-${type} .elementor-tab-title`);
    const index = await titles.evaluateAll((els) => els.findIndex((e) => !e.classList.contains('elementor-active') && e.getClientRects().length));
    if (index < 0) continue;
    const title = titles.nth(index);
    if (!(await title.count()) || !(await title.isVisible())) continue;
    await title.scrollIntoViewIfNeeded();
    await click(title);
    await page.waitForTimeout(600);
    ok(type, await title.evaluate((t) => {
      const c = t.nextElementSibling;
      return t.classList.contains('elementor-active') && !!c && getComputedStyle(c).display !== 'none';
    }));
  }

  // Carousels initialise.
  const carousels = await page.locator('.elementor-widget-image-carousel, .elementor-widget-testimonial-carousel').count();
  if (carousels) {
    await page.waitForTimeout(500);
    const inited = await page.locator('.elementor-widget-image-carousel .swiper-initialized, .elementor-widget-testimonial-carousel .swiper-initialized').count();
    ok('carousels', inited === carousels, `${inited}/${carousels}`);
  }

  // Video overlay click embeds YouTube.
  const overlay = page.locator('.elementor-widget-video .elementor-custom-embed-image-overlay').first();
  if ((await overlay.count()) && (await overlay.isVisible())) {
    await overlay.scrollIntoViewIfNeeded();
    await click(overlay);
    await page.waitForTimeout(300);
    ok('video', (await page.locator('.elementor-widget-video iframe.elementor-video').count()) > 0);
  }

  // Counters reach their target value.
  const counter = page.locator('.elementor-counter-number').first();
  if ((await counter.count()) && (await counter.isVisible())) {
    await counter.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2600);
    const [text, to] = await counter.evaluate((c) => [c.textContent, c.dataset.toValue]);
    ok('counter', text.replace(/,/g, '') === to, `${text} / ${to}`);
  }

  // Table of contents lists headings and links resolve.
  if (await page.locator('.elementor-widget-table-of-contents').count()) {
    const n = await page.evaluate(() => [...document.querySelectorAll('.elementor-toc__list-item-text')].filter((a) => document.getElementById(a.hash.slice(1))).length);
    ok('toc', n > 0, `${n} links`);
  }

  // Popup action links inside page content open their popup.
  const actionLink = page.locator('main a[href*="elementor-action"], [data-elementor-type="wp-page"] a[href*="elementor-action"]').first();
  if ((await actionLink.count()) && (await actionLink.isVisible())) {
    const id = await actionLink.evaluate((a) => {
      const m = decodeURIComponent(a.getAttribute('href')).match(/settings=([^&]+)/);
      try {
        return m ? JSON.parse(atob(m[1])).id : null;
      } catch {
        return null;
      }
    });
    if (id) {
      await actionLink.scrollIntoViewIfNeeded();
      // Activate the link itself: overlaid elements (e.g. a play button) can sit on top of it.
      await actionLink.evaluate((a) => a.click());
      await page.waitForTimeout(400);
      ok('popupLink', await visible(page, `#elementor-popup-modal-${id}`), `popup ${id}`);
      await page.keyboard.press('Escape');
    }
  }

  // Forms are interactive (not submitted).
  if (await page.locator('form.elementor-form').count()) {
    await page.locator('form.elementor-form').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    ok('form', (await page.locator('form.elementor-form button[type="submit"]').count()) > 0);
  }

  // Mobile menu.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const toggle = page.locator('.toggle-icon-button a').first();
  if ((await toggle.count()) && (await toggle.isVisible())) {
    await click(toggle);
    await page.waitForTimeout(500);
    ok('mobileMenu', await visible(page, '.mo-pop .elementor-location-popup'));
  }

  await context.close();
  result.pass = Object.values(result.checks).every((c) => (typeof c === 'object' ? c.pass : c)) && result.errors.length === 0;
  return result;
}

const REPORT = path.join(ROOT, '_reference/functional-report.json');
const report = fs.existsSync(REPORT) ? JSON.parse(fs.readFileSync(REPORT, 'utf8')) : {};
const browser = await chromium.launch();
for (const p of pages) {
  report[p.slug] = await check(browser, p).catch((e) => ({ pass: false, checks: {}, errors: ['runner: ' + e.message] }));
  const r = report[p.slug];
  const failed = Object.entries(r.checks).filter(([, c]) => !(typeof c === 'object' ? c.pass : c)).map(([k]) => k);
  console.log(`${r.pass ? 'PASS' : 'FAIL'} ${p.slug}  [${Object.keys(r.checks).join(',')}]${failed.length ? ' failed: ' + failed.join(',') : ''}${r.errors.length ? ' errors: ' + r.errors.slice(0, 3).join(' | ') : ''}`);
  fs.writeFileSync(REPORT, JSON.stringify(report, null, 1));
}
await browser.close();
