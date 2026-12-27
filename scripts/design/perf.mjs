// Web-vitals proxy, baseline vs enhanced: CLS, LCP and total blocking time from long tasks,
// on a throttled mobile profile (4× CPU slowdown). Page weight: compare dist/_astro sizes.
//   node scripts/design/perf.mjs [enhancedUrl] [baselineUrl] [slug...]
import { chromium } from 'playwright';

const [ENH = 'http://localhost:4322', BASE = 'http://localhost:4400', ...only] = process.argv.slice(2);
const slugs = only.length ? only : ['home', 'pricing', 'features', 'sla-management', 'kayako-alternative', 'customers__cckeys', 'glossary__api'];
const BLOCK = /googletagmanager|google-analytics|googleadservices|doubleclick|cookieyes|clarity\.ms|zoho|tally\.so|youtube|snitcher|factors\.ai|apollo\.io|g2\.com|licdn|bing\.com|reddit|facebook/;

async function measure(base, slug) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route('**/*', (r) => (BLOCK.test(r.request().url()) ? r.abort() : r.continue()));
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    window.__v = { cls: 0, lcp: 0, tbt: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__v.cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__v.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__v.tbt += Math.max(0, e.duration - 50)))).observe({ type: 'longtask', buffered: true });
  });
  await page.goto(base + (slug === 'home' ? '/' : `/${slug.replaceAll('__', '/')}/`), { waitUntil: 'load', timeout: 120000 });
  // Scroll through so reveal/count-up code runs and any shift it caused is counted.
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });
  await page.waitForTimeout(800);
  const v = await page.evaluate(() => window.__v);
  await browser.close();
  return v;
}

const rows = [];
for (const slug of slugs) {
  const [b, e] = [await measure(BASE, slug), await measure(ENH, slug)];
  rows.push({ slug, cls: `${b.cls.toFixed(3)} → ${e.cls.toFixed(3)}`, lcp: `${Math.round(b.lcp)} → ${Math.round(e.lcp)} ms`, tbt: `${Math.round(b.tbt)} → ${Math.round(e.tbt)} ms` });
}
console.table(rows);
