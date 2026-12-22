// Lists internal page links (href) in dist/ that lack a trailing slash.
//   node scripts/verify/trailing-slash-audit.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

const DIST = path.resolve(import.meta.dirname, '../../dist');
const files = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') && files.push(path.join(d, e.name))));
walk(DIST);
const found = new Map(); // href -> pages
for (const f of files) {
  const $ = cheerio.load(fs.readFileSync(f, 'utf8'));
  $('a[href], link[rel="canonical"], link[rel="alternate"][hreflang], [link]').each((_, el) => {
    const raw = ($(el).attr('href') ?? $(el).attr('link') ?? '').trim();
    const m = raw.match(/^(?:https?:\/\/(?:www\.)?desk365\.io)?(\/[^?#]*)?([?#].*)?$/);
    if (!m || !raw || raw.startsWith('#') || raw.startsWith('//')) return;
    const p = m[1] ?? '/';
    if (p.endsWith('/') || /\.[a-z0-9]+$/i.test(p)) return; // has slash, or is a file
    if (/^\/(wp-|xmlrpc)/.test(p)) return;
    const page = path.relative(DIST, f);
    if (!found.has(raw)) found.set(raw, new Set());
    found.get(raw).add(page);
  });
}
for (const [href, pages] of [...found].sort((a, b) => b[1].size - a[1].size)) console.log(`${String(pages.size).padStart(4)}  ${href}   e.g. ${[...pages][0]}`);
console.log(`\n${found.size} distinct slash-less internal links`);
