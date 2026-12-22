// Finds the first element whose box differs between live and local (same viewport),
// walking Elementor sections/containers/widgets in document order.
//   node scripts/verify/layout-diff.mjs <path> [width]
import { chromium } from 'playwright';

const [pagePath = '/', width = '1440'] = process.argv.slice(2);
const BLOCK = /googletagmanager|google-analytics|doubleclick|cookieyes|clarity\.ms|snitcher|factors\.ai|apollo\.io|g2\.com|licdn|bing\.com|reddit|facebook|openai\.com|stats\.wp\.com/;
const SEL = '[data-id]';

async function boxes(base) {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: +width, height: 900 } });
  await context.route('**/*', (r) => (BLOCK.test(r.request().url()) ? r.abort() : r.continue()));
  const page = await context.newPage();
  await page.goto(base + pagePath, { waitUntil: 'load' });
  await page.mouse.move(10, 10);
  await page.waitForTimeout(1000);
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(r));
    }
    document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'));
    document.querySelectorAll('img[data-lazy-src]').forEach((i) => (i.src = i.dataset.lazySrc));
    window.scrollTo(0, 0);
  });
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(800);
  const out = await page.evaluate((sel) => {
    const root = document.querySelector('main, [data-elementor-type="wp-page"]') || document.body;
    return [...root.querySelectorAll(sel)].map((el) => {
      const r = el.getBoundingClientRect();
      const id = el.dataset.id ? `${el.dataset.id}` : el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + [...el.classList].slice(0, 2).join('.');
      return { id, top: Math.round(r.top + scrollY), h: Math.round(r.height), w: Math.round(r.width), cls: el.className.toString().slice(0, 120) };
    });
  }, SEL);
  await browser.close();
  return out;
}

const [live, local] = await Promise.all([boxes('https://www.desk365.io'), boxes('http://localhost:4322')]);
const byId = new Map(local.map((b) => [b.id, b]));
let shown = 0;
for (const a of live) {
  const b = byId.get(a.id);
  if (!b) continue;
  // Height/width differences only: position shifts are consequences of an earlier change.
  if (Math.abs(a.h - b.h) > 1 || Math.abs(a.w - b.w) > 1) {
    console.log(`${a.id}  live top ${a.top} h ${a.h} w ${a.w} | local top ${b.top} h ${b.h} w ${b.w}\n   ${a.cls}`);
    if (++shown >= 12) break;
  }
}
if (!shown) console.log('no differing boxes');
