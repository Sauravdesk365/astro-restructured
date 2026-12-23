// Finds files under public/images and public/fonts that no built page uses.
//   npm run build && node scripts/assets/unused-assets.mjs [--delete]
// A file counts as used when any built text file (HTML, CSS, JS, JSON, XML, manifest)
// references its root-relative URL, plain, JSON-escaped or percent-encoded. That covers
// markup, stylesheets, inline scripts, data-settings JSON (backgrounds, slideshows) and
// the client bundles. --delete removes the unused files with `git rm`.
//
// Absolute https://www.desk365.io/wp-content/uploads/... URLs in SEO metadata are served by
// WordPress (the blog keeps /wp-content/* there), not by these files, so they don't count.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '../..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC = path.join(ROOT, 'public');
if (!fs.existsSync(DIST)) throw new Error('Run `npm run build` first.');

const walk = (dir, test, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, test, out);
    else if (test(f)) out.push(f);
  }
  return out;
};
const text = walk(DIST, (f) => /\.(html|css|js|json|xml|webmanifest|txt)$/.test(f) && !/[\\/](images|fonts)[\\/]/.test(path.relative(DIST, f)))
  .map((f) => fs.readFileSync(f, 'utf8'))
  .join('\n')
  .replace(/\\\//g, '/');
const used = new Set();
for (const m of text.matchAll(/(?<![\w.:])\/(?:images|fonts)\/[^"'\s),;&?#<>]+/g)) {
  const url = m[0].replace(/\.$/, '');
  used.add(url);
  try {
    used.add(decodeURIComponent(url));
  } catch {}
}

const unused = [];
for (const dir of ['images', 'fonts']) {
  for (const f of walk(path.join(PUBLIC, dir), () => true)) {
    const url = '/' + path.relative(PUBLIC, f).split(path.sep).join('/');
    if (!used.has(url)) unused.push([path.relative(ROOT, f), fs.statSync(f).size]);
  }
}
const bytes = unused.reduce((a, [, s]) => a + s, 0);
console.log(`${unused.length} unused files (${(bytes / 1048576).toFixed(1)} MB)`);
if (process.argv.includes('--delete')) {
  for (let i = 0; i < unused.length; i += 200) execFileSync('git', ['rm', '-q', '-f', '--', ...unused.slice(i, i + 200).map(([f]) => f)], { cwd: ROOT });
  console.log('removed with git rm');
} else {
  for (const [f, s] of unused) console.log(`${(s / 1024).toFixed(0).padStart(7)} KB  ${f}`);
}
