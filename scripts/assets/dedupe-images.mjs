// Finds byte-identical images under public/images, points every reference at one copy and
// removes the others.
//   node scripts/assets/dedupe-images.mjs [--dry-run]
// The copy kept is the first path in sort order (the earliest upload folder). References are
// rewritten in src/ (markup, page data, styles, scripts, components), plain or JSON-escaped.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '../..');
const PUBLIC = path.join(ROOT, 'public');
const dryRun = process.argv.includes('--dry-run');

const walk = (dir, test, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, test, out);
    else if (test(f)) out.push(f);
  }
  return out;
};
const url = (f) => '/' + path.relative(PUBLIC, f).split(path.sep).join('/');

const byHash = new Map();
for (const f of walk(path.join(PUBLIC, 'images'), () => true).sort()) {
  const hash = crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  byHash.set(hash, [...(byHash.get(hash) ?? []), f]);
}
const replace = new Map(); // duplicate URL → kept URL
for (const [keep, ...dups] of byHash.values()) for (const d of dups) replace.set(url(d), url(keep));

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pattern = new RegExp(`(?<![\\w.:])(?:${[...replace.keys()].map((u) => escape(u).replace(/\//g, '\\\\?/')).join('|')})(?![\\w.-])`, 'g');
let refs = 0;
for (const f of walk(path.join(ROOT, 'src'), (f) => /\.(html|json|css|js|ts|astro)$/.test(f))) {
  const text = fs.readFileSync(f, 'utf8');
  const updated = replace.size
    ? text.replace(pattern, (m) => {
        refs++;
        const target = replace.get(m.replace(/\\\//g, '/'));
        return m.includes('\\/') ? target.replace(/\//g, '\\/') : target;
      })
    : text;
  if (updated !== text && !dryRun) fs.writeFileSync(f, updated);
}
for (const [dup, keep] of replace) console.log(`${dup}  →  ${keep}`);
if (!dryRun && replace.size) execFileSync('git', ['rm', '-q', '-f', '--', ...[...replace.keys()].map((u) => path.join('public', u))], { cwd: ROOT });
console.log(`${replace.size} duplicate images removed, ${refs} references repointed${dryRun ? ' (dry run)' : ''}`);
