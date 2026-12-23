// Resource-hint and web-font clean-up in page content (one-off, idempotent).
//   node scripts/assets/optimize-hints.mjs
//
// 1. Image preloads without fetchpriority="high" become rel="prefetch". They point at
//    images further down the page or in tabs (home: 12, Teams integration: 9, …), and as
//    preloads they competed with the hero image for bandwidth on first paint; as prefetches
//    they are still fetched, at idle priority, so tab switches stay instant. Preloads of
//    images visible in the first screen (checked at 390px and 1440px) stay preloads.
// 2. Google Fonts @import rules in inline <style> blocks are replaced, in place, by the
//    @font-face rules Google serves for that URL, pointing at self-hosted copies of its font
//    files (src/styles/fonts/google-roboto-*.css, public/fonts/google). Same fonts, same
//    cascade position, no render-blocking requests to fonts.googleapis.com /
//    fonts.gstatic.com; preconnects to those hosts are dropped. (@imports that appear after
//    other rules are invalid and were never applied by browsers; they are simply removed.)
// 3. The DNS hint for code.jquery.com is dropped: no page loads jQuery.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const DATA = path.join(ROOT, 'src/content/pages/data');
const ABOVE_THE_FOLD = new Set(['/images/2025/02/n1.webp']); // helpdesk-notifications, visible at 1440px

const GOOGLE_FONTS = {
  'css?family=Roboto&display=swap': 'google-roboto-400-legacy-api',
  'css2?family=Roboto:wght@300;400;500;700&display=swap': 'google-roboto-300-400-500-700',
  'css2?family=Roboto:wght@400;700&display=swap': 'google-roboto-400-700',
  'css2?family=Roboto:wght@400&display=swap': 'google-roboto-400',
  'css2?family=Roboto:wght@700&display=swap': 'google-roboto-700',
};
const fontRules = (name) =>
  `/* Roboto (Google Fonts), self-hosted: src/styles/fonts/${name}.css */\n` +
  fs.readFileSync(path.join(ROOT, 'src/styles/fonts', `${name}.css`), 'utf8').replace(/^\/\*[^*]*\*\/\n/, '').trim();
// An @import is only valid at the start of a <style> block (or stylesheet).
const LEADING_IMPORT = /(<style[^>]*>\s*)[ \t]*@import url\('https:\/\/fonts\.googleapis\.com\/([^']+)'\);/g;
const GOOGLE_IMPORT = /[ \t]*@import url\(['"]?https:\/\/fonts\.googleapis\.com\/[^)]*\)\s*;?[ \t]*\r?\n?/g;
const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (/\.(html|css)$/.test(e.name)) out.push(f);
  }
  return out;
};

let imports = 0;
for (const f of ['src/content', 'src/components', 'src/styles'].flatMap((d) => walk(path.join(ROOT, d)))) {
  const text = fs.readFileSync(f, 'utf8');
  const updated = text
    .replace(LEADING_IMPORT, (all, start, query) => {
      const name = GOOGLE_FONTS[query.replace(/&amp;/g, '&')];
      if (!name) throw new Error(`${f}: no self-hosted copy of ${query}`);
      imports++;
      return start + fontRules(name);
    })
    .replace(GOOGLE_IMPORT, () => (imports++, ''));
  if (updated !== text) fs.writeFileSync(f, updated);
}

let prefetched = 0;
let dropped = 0;
for (const f of fs.readdirSync(DATA)) {
  const file = path.join(DATA, f);
  const page = JSON.parse(fs.readFileSync(file, 'utf8'));
  const hints = page.hints.flatMap((h) => {
    if (/code\.jquery\.com|fonts\.(googleapis|gstatic)\.com/.test(h)) return dropped++, [];
    const href = h.match(/href="([^"]+)"/)?.[1];
    if (/rel="preload"/.test(h) && /as="image"/.test(h) && !/fetchpriority="high"/.test(h) && !ABOVE_THE_FOLD.has(href)) {
      prefetched++;
      return [h.replace('rel="preload"', 'rel="prefetch"')];
    }
    return [h];
  });
  if (hints.join() !== page.hints.join()) fs.writeFileSync(file, JSON.stringify({ ...page, hints }, null, 1) + '\n');
}
console.log(`${imports} Google Fonts @imports self-hosted, ${prefetched} image preloads → prefetch, ${dropped} unused hints dropped`);
