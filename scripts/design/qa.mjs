// Design QA across every page at desktop / tablet / mobile, for the enhanced build and the
// frozen baseline:  node scripts/design/qa.mjs [enhancedUrl] [baselineUrl] [slug...]
// Per page and width: horizontal overflow, JS errors, failed local requests, h1 size/lines,
// page height, focusable-control and image-alt counts. Writes _audit/qa-report.json, which
// scripts/design/tracker.mjs turns into the per-page verification columns.
import { chromium } from 'playwright';
import { readdir, writeFile } from 'node:fs/promises';

const [ENH = 'http://localhost:4322', BASE = 'http://localhost:4400', ...only] = process.argv.slice(2);
const WIDTHS = { desktop: 1440, laptop: 1280, tablet: 820, mobile: 390 };
const BLOCK = /googletagmanager|google-analytics|googleadservices|doubleclick|cookieyes|clarity\.ms|zoho|tally\.so|youtube|snitcher|factors\.ai|apollo\.io|g2\.com|licdn|bing\.com|reddit|facebook|openai\.com/;
const slugs = only.length ? only : (await readdir('src/content/pages')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
const pathOf = (slug) => (slug === 'home' ? '/' : `/${slug.replaceAll('__', '/')}/`);

function measure() {
  const doc = document.documentElement;
  // Overflow that actually shows: an element sticking out past the viewport's right edge.
  const offenders = [];
  if (doc.scrollWidth > innerWidth + 1) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.right > innerWidth + 1 && r.width && getComputedStyle(el).position !== 'fixed') offenders.push(el.className?.toString().slice(0, 60) || el.tagName);
      if (offenders.length > 4) break;
    }
  }
  const h1 = [...document.querySelectorAll('h1')].find((h) => h.getClientRects().length);
  const h1cs = h1 && getComputedStyle(h1);
  return {
    overflow: doc.scrollWidth - innerWidth,
    offenders,
    height: doc.scrollHeight,
    h1: h1 ? { size: parseFloat(h1cs.fontSize), lines: Math.round(h1.getBoundingClientRect().height / parseFloat(h1cs.lineHeight || h1cs.fontSize)) } : null,
    unfocusableTriggers: [...document.querySelectorAll('a[role="button"]:not([href]):not([tabindex])')].filter((e) => e.getClientRects().length).length,
    imgsNoAlt: [...document.querySelectorAll('img:not([alt])')].length,
    cards: document.querySelectorAll('.d-card, .d-card-wrap').length,
  };
}

async function run(base, label) {
  const browser = await chromium.launch();
  const out = {};
  for (const [device, width] of Object.entries(WIDTHS)) {
    const ctx = await browser.newContext({ viewport: { width, height: width > 1000 ? 900 : 900 }, reducedMotion: 'reduce' });
    await ctx.route('**/*', (r) => (BLOCK.test(r.request().url()) ? r.abort() : r.continue()));
    const page = await ctx.newPage();
    let errors = [];
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
    page.on('response', (r) => r.url().startsWith(base) && r.status() >= 400 && errors.push(`${r.status()} ${new URL(r.url()).pathname}`));
    for (const slug of slugs) {
      errors = [];
      await page.goto(base + pathOf(slug), { waitUntil: 'load' }).catch((e) => errors.push(e.message));
      await page.waitForTimeout(250);
      const m = await page.evaluate(measure).catch((e) => ({ error: e.message }));
      (out[slug] ??= {})[device] = { ...m, errors: errors.filter((e) => !/CookieYes/.test(e)) };
    }
    await ctx.close();
    console.log(`${label} ${device} done`);
  }
  await browser.close();
  return out;
}

const [enhanced, baseline] = await Promise.all([run(ENH, 'enhanced'), run(BASE, 'baseline')]);
const report = {};
for (const slug of slugs) {
  report[slug] = {};
  for (const device of Object.keys(WIDTHS)) {
    const e = enhanced[slug][device], b = baseline[slug][device];
    const newErrors = e.errors.filter((x) => !b.errors.includes(x));
    report[slug][device] = {
      pass: e.overflow <= b.overflow && newErrors.length === 0 && Math.abs(e.height - b.height) / b.height < 0.06 && !(e.h1 && b.h1 && e.h1.size > b.h1.size + 0.5),
      overflow: e.overflow, baselineOverflow: b.overflow, offenders: e.offenders,
      heightDelta: +(((e.height - b.height) / b.height) * 100).toFixed(1),
      h1: e.h1, baselineH1: b.h1,
      newErrors, preexistingErrors: e.errors.filter((x) => b.errors.includes(x)),
      unfocusableTriggers: e.unfocusableTriggers, baselineUnfocusableTriggers: b.unfocusableTriggers,
      cards: e.cards,
    };
  }
}
await writeFile('_audit/qa-report.json', JSON.stringify(report, null, 1));
const fails = Object.entries(report).flatMap(([slug, d]) => Object.entries(d).filter(([, r]) => !r.pass).map(([dev, r]) => `${slug} @${dev}: overflow ${r.baselineOverflow}→${r.overflow} height ${r.heightDelta}% h1 ${r.baselineH1?.size}→${r.h1?.size} ${r.newErrors.join('; ')} ${r.offenders.join(',')}`));
console.log(`${slugs.length} pages × ${Object.keys(WIDTHS).length} widths; ${fails.length} failing checks`);
fails.forEach((f) => console.log('  ' + f));
