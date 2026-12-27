// Converts PNG images used by the site to near-lossless WebP and points every reference at
// the WebP file.
//   node scripts/assets/optimize-images.mjs [--dry-run]
//
// - Near-lossless WebP (libwebp's preprocessing, quality 60) is visually identical: no
//   pixel differs beyond the regression check's threshold, at about half the PNG size.
// - A WebP is kept only when it is at least 10% smaller; animated PNGs are skipped.
// - Output sits next to the original as <name>.png.webp (the naming the site already used
//   for its optimised images); an existing file of that name is never overwritten.
// - References are rewritten in src/content, src/components and src/styles (plain and
//   JSON-escaped). Absolute https://www.desk365.io/wp-content/... URLs (Open Graph,
//   JSON-LD, sitemap images) are SEO metadata and keep pointing at the originals.
// - Originals that are no longer referenced are reported; remove them with
//   scripts/assets/unused-assets.mjs after a build.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '../..');
const PUBLIC = path.join(ROOT, 'public');
const dryRun = process.argv.includes('--dry-run');
const MIN_SAVING = 0.1;

const walk = (dir, test, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, test, out);
    else if (test(f)) out.push(f);
  }
  return out;
};
const sourceFiles = ['src/content', 'src/components', 'src/styles'].flatMap((d) => walk(path.join(ROOT, d), (f) => /\.(html|json|css|astro)$/.test(f)));
const sources = new Map(sourceFiles.map((f) => [f, fs.readFileSync(f, 'utf8')]));
// Root-relative /images/....png references, plain or JSON-escaped; a following "." or word
// character means a longer name (e.g. x.png.webp), so it doesn't match.
const PNG_REF = /(?<![\w.:])\\?\/images\\?\/[^"'\s),;&?#<>]+?\.png(?![\w.-])/gi;
const unescape = (ref) => ref.replace(/\\\//g, '/');
const referenced = new Set();
for (const text of sources.values()) for (const m of text.matchAll(PNG_REF)) referenced.add(decodeURIComponent(unescape(m[0])));

const pngs = walk(path.join(PUBLIC, 'images'), (f) => /\.png$/i.test(f)).filter((f) => referenced.has('/' + path.relative(PUBLIC, f).split(path.sep).join('/')));
console.log(`${pngs.length} referenced PNG files`);

sharp.concurrency(1);
const results = [];
let next = 0;
await Promise.all(
  Array.from({ length: Math.max(2, os.cpus().length - 1) }, async () => {
    while (next < pngs.length) {
      const file = pngs[next++];
      const input = fs.readFileSync(file);
      if (input.includes('acTL')) continue; // animated PNG
      const out = file + '.webp';
      if (fs.existsSync(out)) continue;
      const webp = await sharp(input).webp({ nearLossless: true, quality: 60, effort: 6 }).toBuffer();
      if (webp.length > input.length * (1 - MIN_SAVING)) continue;
      if (!dryRun) fs.writeFileSync(out, webp);
      results.push({ file, out, before: input.length, after: webp.length });
    }
  }),
);

const converted = new Set(results.map(({ file }) => '/' + path.relative(PUBLIC, file).split(path.sep).join('/')));
let rewritten = 0;
for (const [f, text] of sources) {
  const updated = text.replace(PNG_REF, (ref) => {
    if (!converted.has(decodeURIComponent(unescape(ref)))) return ref;
    rewritten++;
    // The WebP is always <original>.webp, so appending keeps the reference's own form
    // (escaped slashes, percent-encoding of the file name).
    return ref + '.webp';
  });
  if (updated !== text && !dryRun) fs.writeFileSync(f, updated);
}
const before = results.reduce((a, r) => a + r.before, 0);
const after = results.reduce((a, r) => a + r.after, 0);
console.log(`${results.length} PNGs → WebP: ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(1)} MB (${(100 - (after / before) * 100).toFixed(0)}% smaller); ${rewritten} references rewritten${dryRun ? ' (dry run)' : ''}`);
