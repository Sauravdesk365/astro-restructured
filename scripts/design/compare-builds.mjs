// Compares two builds page by page, ignoring what a restructure may change (asset paths, hashed
// names, how stylesheets are bundled):
//   node scripts/design/compare-builds.mjs <distA> <distB>
// Reports pages whose visible text, element structure, links, SEO head or design classes differ.
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

const [A, B] = process.argv.slice(2);
const pages = (dir) => fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.html')).sort();
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
const read = (dir, f) => {
  const $ = cheerio.load(fs.readFileSync(path.join(dir, f), 'utf8'));
  const list = (sel, fn) => $(sel).map((_, el) => fn($(el), el)).get();
  const seo = [norm($('title').text()), ...list('head meta[name],head meta[property]', (e) => `${e.attr('name') || e.attr('property')}=${e.attr('content')}`).filter((m) => !/^(generator)=/.test(m)).sort(), ...list('link[rel=canonical],link[rel=alternate]', (e) => `${e.attr('hreflang')} ${e.attr('href')}`), ...list('script[type="application/ld+json"]', (e) => e.html())];
  const tracking = list('script', (e) => (/GTM-|AW-|cookieyes/.test((e.attr('src') || '') + (e.html() || '')) ? norm((e.attr('src') || '') + e.html()) : null)).filter(Boolean);
  const design = list('[class]', (e) => (e.attr('class').match(/\bd-[a-z-]+/g) || []).join(' ')).filter(Boolean);
  const links = list('body a[href]', (e) => e.attr('href'));
  const elements = list('body *', (_, el) => el.tagName).filter((t) => !['style', 'link', 'script', 'template'].includes(t));
  $('script,style,template').remove();
  return { seo, tracking, design, links, elements, text: [norm($('body').text())] };
};
const a = pages(A), b = pages(B);
const only = [...a.filter((f) => !b.includes(f)).map((f) => `only in A: ${f}`), ...b.filter((f) => !a.includes(f)).map((f) => `only in B: ${f}`)];
let same = 0;
for (const f of a.filter((x) => b.includes(x))) {
  const x = read(A, f), y = read(B, f);
  const diff = Object.keys(x).filter((k) => JSON.stringify(x[k]) !== JSON.stringify(y[k]));
  if (!diff.length) { same++; continue; }
  console.log(f, diff.map((k) => { const i = x[k].findIndex((v, n) => v !== y[k][n]); let p = x[k][i] ?? '', q = y[k][i] ?? ''; if (k === 'text') { let c = 0; while (p[c] === q[c]) c++; p = p.slice(Math.max(0, c - 25), c + 60); q = q.slice(Math.max(0, c - 25), c + 60); } return `${k}(${x[k].length}→${y[k].length}): "${p.slice(0, 110)}" → "${q.slice(0, 110)}"`; }).join(' | '));
}
console.log(only.join('\n') || 'same set of pages', `\n${same} pages identical`);
