// Gives every page its own folder, grouped by site section, holding all of its files:
//   src/content/pages/<section>/<page>/<page>.json   SEO metadata and configuration
//   src/content/pages/<section>/<page>/<page>.html   markup
//   src/content/pages/<section>/<page>/<page>.css    page styles (was src/styles/pages/<slug>.css)
//   src/content/pages/<section>/<page>/<page>.js     the page's inline scripts, if it has any
// e.g. src/content/pages/features/ai-agent/ai-agent.html. Sections: scripts/migration/page-sections.mjs.
//   node scripts/migration/organize-pages.mjs        (run once, after restructure.mjs)
//
// Inline scripts move to <page>.js; the markup keeps each <script> tag with a placeholder,
// <script>/* @script 1 */</script>, and the build puts the code back in place (see
// src/lib/partials.ts), so the HTML sent to browsers is unchanged.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pageFolder } from './page-sections.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const abs = (p) => path.join(ROOT, p);
const mv = (from, to) => {
  fs.mkdirSync(path.dirname(abs(to)), { recursive: true });
  execFileSync('git', ['mv', from, to], { cwd: ROOT });
};
if (!fs.existsSync(abs('src/content/pages/data'))) {
  console.log('already organised');
  process.exit(0);
}

const INLINE_SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;
const isCode = (attrs) => !/\bsrc=|type="application\/(ld\+)?json"/.test(attrs);

const moves = new Map(); // old style id → new style id
const slugs = fs.readdirSync(abs('src/content/pages/data')).map((f) => f.replace(/\.json$/, ''));
for (const slug of slugs) {
  const folder = `src/content/pages/${pageFolder(slug)}`;
  const name = path.basename(folder);
  mv(`src/content/pages/data/${slug}.json`, `${folder}/${name}.json`);
  mv(`src/content/pages/html/${slug}.html`, `${folder}/${name}.html`);
  if (fs.existsSync(abs(`src/styles/pages/${slug}.css`))) {
    mv(`src/styles/pages/${slug}.css`, `${folder}/${name}.css`);
    moves.set(`styles/pages/${slug}`, `${folder.replace(/^src\//, '')}/${name}`);
  }

  // Inline scripts → <page>.js
  const htmlFile = abs(`${folder}/${name}.html`);
  const html = fs.readFileSync(htmlFile, 'utf8');
  const chunks = [];
  const updated = html.replace(INLINE_SCRIPT, (all, attrs, code) => {
    if (!isCode(attrs) || !code.trim()) return all;
    chunks.push(code);
    return `<script${attrs}>/* @script ${chunks.length} */</script>`;
  });
  if (chunks.length) {
    const header =
      `// Inline scripts of ${name}.html. At build time each block is put back into the page at its\n` +
      `// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.\n` +
      `// The blocks are separate scripts: they are not run together as one file.\n`;
    fs.writeFileSync(abs(`${folder}/${name}.js`), header + chunks.map((c, i) => `\n// @script ${i + 1}\n${c}\n`).join(''));
    fs.writeFileSync(htmlFile, updated);
  }
}

// Page `styles` lists point at the moved page stylesheets.
const dataFiles = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.json') && dataFiles.push(path.join(d, e.name))));
walk(abs('src/content/pages'));
for (const f of dataFiles) {
  const page = JSON.parse(fs.readFileSync(f, 'utf8'));
  const styles = page.styles.map((id) => moves.get(id) ?? id);
  if (styles.join() !== page.styles.join()) fs.writeFileSync(f, JSON.stringify({ ...page, styles }, null, 1) + '\n');
}
for (const d of ['src/content/pages/data', 'src/content/pages/html', 'src/styles/pages']) if (fs.existsSync(abs(d)) && !fs.readdirSync(abs(d)).length) fs.rmdirSync(abs(d));
console.log(`${slugs.length} pages organised into section/page folders`);
