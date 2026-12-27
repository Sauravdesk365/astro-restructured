// Visual regression between two builds of this site (no live-site traffic).
//   node scripts/verify/regression-compare.mjs capture <baseUrl> <name> [--widths ...] [--concurrency 4] [slug...]
//   node scripts/verify/regression-compare.mjs compare <nameA> <nameB> [--threshold 0.1]
// capture: full-page screenshots of every sitemap page (or the given slugs) served from
//   <baseUrl> into <VISUAL_DIR>/regression/<name>/<slug>/<width>.png, using the same
//   deterministic settle sequence as visual-compare.mjs; JS errors and failed same-origin
//   requests go to errors.json.
// compare: pixel diff per page and width; writes <nameB>-vs-<nameA>.json and diff PNGs,
//   prints every page/width with a mismatch or height change.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { VISUAL_DIR, ROOT } from '../lib/paths.mjs';
import { BLOCK, FREEZE, fullPageScreenshot, settle } from '../lib/capture.mjs';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  if (i < 0) return def;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const WIDTHS = opt('--widths', '1920,1440,1024,768,390,320').split(',').map(Number);
const CONCURRENCY = +opt('--concurrency', '4');
const THRESHOLD = +opt('--threshold', '0.1');
const [mode, ...rest] = args;
const DIR = path.join(VISUAL_DIR, 'regression');

const urls = fs.readFileSync(path.join(ROOT, '_reference/urls.txt'), 'utf8').trim().split('\n');
const slugOf = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '__'));
const pages = [...urls.map((u) => new URL(u).pathname), '/404-check-missing-page/'].map((p) => ({ path: p, slug: slugOf(p) }));

if (mode === 'capture') {
  const [base, name, ...slugs] = rest;
  const targets = slugs.length ? pages.filter((p) => slugs.includes(p.slug)) : pages;
  const out = path.join(DIR, name);
  const errorsFile = path.join(out, 'errors.json');
  fs.mkdirSync(out, { recursive: true });
  const errors = fs.existsSync(errorsFile) ? JSON.parse(fs.readFileSync(errorsFile, 'utf8')) : {};
  const queue = [...targets];
  let done = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      let browser = await chromium.launch();
      while (queue.length) {
        const p = queue.shift();
        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            if (!browser.isConnected()) browser = await chromium.launch();
            const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
            await context.route('**/*', (route) => (BLOCK.test(route.request().url()) ? route.abort() : route.continue()));
            const page = await context.newPage();
            await page.clock.install({ time: new Date('2026-12-22T10:00:00Z') });
            await page.clock.pauseAt(new Date('2026-12-22T10:00:00.001Z'));
            const errs = new Set();
            page.on('pageerror', (e) => errs.add('js: ' + e.message));
            page.on('response', (r) => {
              if (r.status() >= 400 && r.url().startsWith(base) && !r.url().includes('/404-check-missing-page/')) errs.add(`${r.status()} ${r.url().slice(base.length)}`);
            });
            page.on('requestfailed', (r) => {
              // ERR_ABORTED: cancelled by the next navigation (one load per width), not a failure.
              if (r.url().startsWith(base) && r.failure()?.errorText !== 'net::ERR_ABORTED') errs.add(`failed ${r.url().slice(base.length)}`);
            });
            fs.mkdirSync(path.join(out, p.slug), { recursive: true });
            for (const w of WIDTHS) {
              await page.setViewportSize({ width: w, height: 900 });
              await page.goto(base + p.path, { waitUntil: 'load', timeout: 90_000 });
              await page.addStyleTag({ content: FREEZE });
              await settle(page);
              await fullPageScreenshot(page, path.join(out, p.slug, `${w}.png`));
            }
            await context.close();
            errors[p.slug] = [...errs];
            break;
          } catch (e) {
            console.log(`ERROR ${p.slug} (attempt ${attempt}): ${e.message.split('\n')[0]}`);
            if (!browser.isConnected()) browser = await chromium.launch();
          }
        }
        if (++done % 10 === 0) console.log(`${done}/${targets.length}`);
      }
      await browser.close();
    }),
  );
  fs.writeFileSync(errorsFile, JSON.stringify(errors, null, 1));
  console.log(`captured ${targets.length} pages × ${WIDTHS.length} widths → ${out}`);
} else if (mode === 'compare') {
  const [a, b] = rest;
  const report = {};
  const lines = [];
  for (const p of pages) {
    for (const w of WIDTHS) {
      const fa = path.join(DIR, a, p.slug, `${w}.png`);
      const fb = path.join(DIR, b, p.slug, `${w}.png`);
      if (!fs.existsSync(fa) || !fs.existsSync(fb)) continue;
      const A = PNG.sync.read(fs.readFileSync(fa));
      const B = PNG.sync.read(fs.readFileSync(fb));
      const width = Math.min(A.width, B.width);
      const height = Math.min(A.height, B.height);
      const crop = (img) => {
        if (img.width === width && img.height === height) return img.data;
        const buf = Buffer.alloc(width * height * 4);
        for (let y = 0; y < height; y++) img.data.copy(buf, y * width * 4, y * img.width * 4, y * img.width * 4 + width * 4);
        return buf;
      };
      const d = new PNG({ width, height });
      const n = pixelmatch(crop(A), crop(B), d.data, width, height, { threshold: THRESHOLD });
      const r = { mismatch: +((n / (width * height)) * 100).toFixed(4), heightA: A.height, heightB: B.height };
      (report[p.slug] ??= {})[w] = r;
      if (n || A.height !== B.height) {
        fs.writeFileSync(path.join(DIR, b, p.slug, `${w}-diff-vs-${a}.png`), PNG.sync.write(d));
        lines.push(`${p.slug} ${w}: ${r.mismatch}%${A.height !== B.height ? ` height ${A.height} → ${B.height}` : ''}`);
      }
    }
  }
  fs.writeFileSync(path.join(DIR, `${b}-vs-${a}.json`), JSON.stringify(report, null, 1));
  const cells = Object.values(report).flatMap((x) => Object.values(x));
  console.log(lines.join('\n'));
  console.log(`\n${Object.keys(report).length} pages, ${cells.length} screenshots: ${cells.filter((c) => c.mismatch === 0 && c.heightA === c.heightB).length} identical, ${lines.length} differ (max ${Math.max(0, ...cells.map((c) => c.mismatch))}%)`);
} else {
  console.log('usage: regression-compare.mjs capture <baseUrl> <name> [slug...] | compare <nameA> <nameB>');
}
