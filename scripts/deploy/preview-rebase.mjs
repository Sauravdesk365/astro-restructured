// Prepares dist/ for a shareable preview hosted under a sub-path (GitHub Pages project
// site, e.g. https://<user>.github.io/desk365_astro/). Production builds don't use this.
//   PREVIEW=1 npm run build && node scripts/deploy/preview-rebase.mjs /desk365_astro
// - Prefixes every root-relative URL that points into dist/ (HTML, CSS, JS, JSON,
//   webmanifest; plain and JSON-escaped forms) with the base path.
// - Points root-relative links to paths this site doesn't serve (the blog, etc.) at
//   https://www.desk365.io so they keep working.
// - Replaces robots.txt with "Disallow: /" (the preview must not be indexed).
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(import.meta.dirname, '../../dist');
const base = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^\/[\w.-]+(\/[\w.-]+)*$/.test(base)) throw new Error('Usage: node scripts/deploy/preview-rebase.mjs /base-path');

const top = fs.readdirSync(DIST).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const exists = (p) => {
  const clean = decodeURIComponent(p.split(/[?#]/)[0]);
  const f = path.join(DIST, clean);
  return fs.existsSync(f) || fs.existsSync(path.join(f, 'index.html'));
};

const files = [];
const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f);
    else if (/\.(html|css|js|json|webmanifest|xml|xsl)$/.test(e.name)) files.push(f);
  });
walk(DIST);

// A root-relative URL starts after a quote, "(", "=", whitespace or "," (srcset).
const BEFORE = `(["'(=\\s,])`;
const ownPath = new RegExp(`${BEFORE}/(?=(?:${top.join('|')})(?:[/"'?#)\\s,]|$))`, 'g');
const ownPathEscaped = new RegExp(`(\\\\/)(?=(?:${top.join('|')})(?:\\\\/|["'?#]))`, 'g');
const rootLink = /(href=["'])\/(["'#?])/g; // href="/" (home)
const otherLink = /(href=["'])(\/[^"'/][^"']*)(["'])/g; // remaining root-relative links

let changed = 0;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  let out = src
    .replace(ownPath, `$1${base}/`)
    .replace(ownPathEscaped, `\\/${base.slice(1).replace(/\//g, '\\/')}\\/`)
    .replace(rootLink, `$1${base}/$2`);
  if (f.endsWith('.html')) {
    out = out.replace(otherLink, (all, a, href, b) => (href.startsWith(base + '/') || exists(href) ? all : `${a}https://www.desk365.io${href}${b}`));
  }
  if (out !== src) {
    fs.writeFileSync(f, out);
    changed++;
  }
}
fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
console.log(`rebased ${changed} files under ${base}/`);
