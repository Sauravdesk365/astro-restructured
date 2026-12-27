// Offline SEO / content parity check: compares each built page (dist/) with the
// original snapshot (_reference/html). No requests to the live site.
//   node scripts/verify/seo-check.mjs [slug...]      (default: all pages)
// Checks: title, meta (description, robots, Open Graph, Twitter), canonical, hreflang,
// JSON-LD, heading outline, image alt text, links, and that internal links resolve.
// Writes _reference/seo-report.json; exits non-zero when any page fails.
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { addTrailingSlash } from '../lib/assets.mjs';
import { missingOnLive } from '../lib/paths.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const DIST = path.join(ROOT, 'dist');
const urls = fs.readFileSync(path.join(ROOT, '_reference/urls.txt'), 'utf8').trim().split('\n');
const slugOf = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '__'));
const only = process.argv.slice(2);
// Intentional differences from the design layer (e.g. the home hero image replaced by HeroDemo),
// each with a reason; only the listed values are excused.
const accepted = fs.existsSync(path.join(ROOT, 'design/seo-accepted.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'design/seo-accepted.json'), 'utf8')) : {};

const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
// Links compare on path: absolute desk365.io URLs and root-relative ones are equivalent.
// Trailing slashes are normalised: slash-less page links were made canonical on purpose.
const normHref = (h) =>
  addTrailingSlash(
    (h || '')
      .trim()
      .replace(/&amp;|&#0?38;/g, '&')
      .replace(/^https?:\/\/(www\.)?desk365\.io(?=\/|$)/, '')
      .replace(/^$/, '/'),
  );
const IGNORED_META = /^(viewport|generator|msapplication-TileColor|theme-color|msapplication-TileImage)$/;

function metas($) {
  const out = {};
  $('head meta').each((_, el) => {
    const key = $(el).attr('name') || $(el).attr('property');
    if (!key || IGNORED_META.test(key)) return;
    out[key] = [...(out[key] || []), $(el).attr('content')];
  });
  return out;
}
const schema = ($) =>
  $('script[type="application/ld+json"]')
    .map((_, el) => {
      try {
        return JSON.stringify(JSON.parse($(el).html()));
      } catch {
        return norm($(el).html());
      }
    })
    .get()
    .sort();
// Only page content: the shared header/footer/popups are checked once, through the home page.
const content = ($) => $('main, [data-elementor-type="wp-page"]').first();
const headings = ($) => content($).find('h1,h2,h3,h4,h5,h6').map((_, el) => `${el.tagName}:${norm($(el).text())}`).get();
const alts = ($) => content($).find('img').map((_, el) => norm($(el).attr('alt'))).get().filter(Boolean).sort();
// TOC anchors are generated at build time (Elementor added them with JS).
const links = ($) => content($).find('a[href]').map((_, el) => normHref($(el).attr('href'))).get().filter((h) => !h.startsWith('#elementor-toc__')).sort();
// Paths served outside this project (blog on WordPress, see docs/DECISIONS.md #4) and
// assets that are also missing on the live site.
const OUT_OF_SCOPE = /^\/blog(\/|$)/;
const knownMissing = missingOnLive();

function diffList(a, b) {
  const count = (arr) => arr.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
  const ca = count(a);
  const cb = count(b);
  const missing = [...ca].filter(([k, n]) => (cb.get(k) || 0) < n).map(([k]) => k);
  const extra = [...cb].filter(([k, n]) => (ca.get(k) || 0) < n).map(([k]) => k);
  return missing.length || extra.length ? { missing: missing.slice(0, 10), extra: extra.slice(0, 10) } : null;
}

function resolves(href) {
  const p = decodeURIComponent(href.trim().split('#')[0].split('?')[0]);
  if (OUT_OF_SCOPE.test(p) || knownMissing.has(p)) return true;
  if (!p.startsWith('/') || p.startsWith('//')) return true;
  const file = path.join(DIST, p);
  return fs.existsSync(p.endsWith('/') ? path.join(file, 'index.html') : file) || fs.existsSync(path.join(file, 'index.html'));
}

const report = {};
let failed = 0;
let pinned; // PIN=<slug> records that page's current headings/alts/links as its approved set
for (const url of urls) {
  const p = new URL(url).pathname;
  const slug = slugOf(p);
  if (only.length && !only.includes(slug)) continue;
  const built = path.join(DIST, p, 'index.html');
  if (!fs.existsSync(built)) {
    report[slug] = { pass: false, problems: { build: 'page missing from dist' } };
    failed++;
    continue;
  }
  const a = cheerio.load(fs.readFileSync(path.join(ROOT, '_reference/html', slug + '.html'), 'utf8'));
  const b = cheerio.load(fs.readFileSync(built, 'utf8'));
  const problems = {};
  if (norm(a('title').text()) !== norm(b('title').text())) problems.title = [a('title').text(), b('title').text()];
  const ma = metas(a);
  const mb = metas(b);
  // Pre-launch builds are deliberately "noindex, nofollow" (see PageLayout.astro); robots
  // parity with the live site is checked on an INDEXABLE=1 build.
  if (mb.robots?.join() === 'noindex, nofollow') delete ma.robots, delete mb.robots;
  for (const k of new Set([...Object.keys(ma), ...Object.keys(mb)])) {
    if (JSON.stringify(ma[k]) !== JSON.stringify(mb[k])) (problems.meta ??= {})[k] = [ma[k], mb[k]];
  }
  const canon = (c) => c('link[rel="canonical"]').attr('href');
  if (canon(a) !== canon(b)) problems.canonical = [canon(a), canon(b)];
  const hreflang = (c) => c('link[rel="alternate"][hreflang]').map((_, el) => `${c(el).attr('hreflang')} ${c(el).attr('href')}`).get().sort();
  const h = diffList(hreflang(a), hreflang(b));
  if (h) problems.hreflang = h;
  const s = diffList(schema(a), schema(b));
  if (s) problems.schema = s;
  // A redesigned page ("replaced") is held to its own approved headings, alts and links instead of
  // the snapshot's. Title, meta, canonical, hreflang and schema always compare with the snapshot.
  const replaced = accepted[slug]?.replaced;
  if (process.env.PIN === slug) pinned = { headings: headings(b), alt: alts(b), links: links(b) };
  const wantHeadings = replaced?.headings ?? headings(a);
  if (JSON.stringify(wantHeadings) !== JSON.stringify(headings(b))) problems.headings = diffList(wantHeadings, headings(b)) ?? 'order differs';
  const al = diffList(replaced?.alt ?? alts(a).filter((x) => !(accepted[slug]?.alt ?? []).map(norm).includes(x)), alts(b));
  if (al) problems.alt = al;
  const ln = diffList(replaced?.links ?? links(a), links(b));
  if (ln) problems.links = ln;
  const broken = [...new Set(b('a[href], link[href], img[src], script[src]').map((_, el) => b(el).attr('href') || b(el).attr('src')).get())].filter((x) => !resolves(x));
  if (broken.length) problems.brokenInternal = broken.slice(0, 15);
  const external = [...new Set(b('a[href]').map((_, el) => b(el).attr('href').trim()).get())].filter((x) => OUT_OF_SCOPE.test(x.split('#')[0]));
  const pass = Object.keys(problems).length === 0;
  if (!pass) failed++;
  report[slug] = { pass, problems, outOfScopeLinks: external };
}
fs.writeFileSync(path.join(ROOT, '_reference/seo-report.json'), JSON.stringify(report, null, 1));
if (pinned) {
  accepted[process.env.PIN] = { ...accepted[process.env.PIN], replaced: pinned };
  fs.writeFileSync(path.join(ROOT, 'design/seo-accepted.json'), JSON.stringify(accepted, null, 1) + '\n');
}
const total = Object.keys(report).length;
console.log(`SEO/content parity: ${total - failed}/${total} pages pass`);
for (const [slug, r] of Object.entries(report)) if (!r.pass) console.log(`  ${slug}: ${Object.keys(r.problems).join(', ')}`);
process.exitCode = failed ? 1 : 0;
