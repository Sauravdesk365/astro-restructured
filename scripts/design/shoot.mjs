// Design QA screenshots: node scripts/design/shoot.mjs <baseUrl> <outDir> <slug,slug|all> [widths]
// Full-page captures cut into viewport-tall segments so each one can be reviewed at full resolution.
import { chromium } from 'playwright';
import { mkdir, readdir } from 'node:fs/promises';
import { PNG } from 'pngjs';
import { readFileSync, writeFileSync } from 'node:fs';

const [base, out, which = 'home', widthArg = '1440,820,390'] = process.argv.slice(2);
const widths = widthArg.split(',').map(Number);
const slugs = which === 'all'
  ? (await readdir('src/content/pages')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))
  : which.split(',');
const BLOCK = /googletagmanager|google-analytics|googleadservices|doubleclick|cookieyes|clarity\.ms|facebook|linkedin|hotjar|zoho|tally\.so|youtube/;

const browser = await chromium.launch();
await mkdir(out, { recursive: true });
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w >= 1024 ? 900 : w >= 768 ? 1100 : 844 }, deviceScaleFactor: 1, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' });
  await ctx.route('**/*', (r) => (BLOCK.test(r.request().url()) ? r.abort() : r.continue()));
  const page = await ctx.newPage();
  for (const slug of slugs) {
    const path = slug === 'home' ? '/' : `/${slug.replaceAll('__', '/')}/`;
    try {
      await page.goto(base + path, { waitUntil: 'load', timeout: 45000 });
      await page.evaluate(async () => {
        document.querySelectorAll('img[loading=lazy]').forEach((i) => (i.loading = 'eager'));
        for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
        window.scrollTo(0, 0);
        document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-revealed'));
      });
      await page.waitForTimeout(700);
      const buf = await page.screenshot({ fullPage: true });
      const png = PNG.sync.read(buf);
      const segH = Math.round(w * 1.25);
      const max = Number(process.env.SEGMENTS ?? 99);
      for (let i = 0, y = 0; y < png.height && i < max; i++, y += segH) {
        const h = Math.min(segH, png.height - y);
        const seg = new PNG({ width: png.width, height: h });
        PNG.bitblt(png, seg, 0, y, png.width, h, 0, 0);
        writeFileSync(`${out}/${slug}-${w}-${String(i).padStart(2, '0')}.png`, PNG.sync.write(seg));
      }
      console.log(`${slug} @${w}: ${png.height}px`);
    } catch (e) { console.log(`${slug} @${w}: ERROR ${e.message.split('\n')[0]}`); }
  }
  await ctx.close();
}
await browser.close();
