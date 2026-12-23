// Replaces repeated inline style="" attributes with named classes from
// src/styles/global/utilities.css.
//   node scripts/assets/extract-utility-classes.mjs [--dry-run]
//
// A style attribute whose declarations match an entry in CLASSES (whitespace, order of
// spacing and a trailing ";" don't matter) is removed and the class added to the element.
// The classes keep an inline style's exact precedence: an inline declaration beats every
// normal rule and loses to every !important rule. In utilities.css each class is
// `:where(.name) { … !important }` (specificity 0) and the file is first in every page's
// stylesheet list, so it beats normal rules and loses to any other !important rule.
// Not converted: SVG artwork internals (mask-type, mix-blend-mode), per-element custom
// properties, and properties that scripts animate through element.style (opacity).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const dryRun = process.argv.includes('--dry-run');

// class name → declarations (as they appear inline, used 8+ times across the site)
const CLASSES = {
  'text-red': 'color: #eb5453',
  'text-navy': 'color: #282C81',
  'text-lavender': 'color: #a8b5ff',
  'text-slate': 'color: #555759',
  'text-muted-large': 'color: rgba(84, 89, 95, 0.87); font-size: 20px',
  'text-center': 'text-align: center',
  'text-underline': 'text-decoration: underline',
  'indent-40': 'padding-left: 40px',
  'indent-80': 'padding-left: 80px',
  'list-item-spaced': 'margin-bottom: 10px',
  'heading-hero-navy': "font-family: 'Roboto', sans-serif; font-size: 46px; font-weight: 700; line-height: 52px; color: #282C81",
  'heading-section-navy': "font-family: 'Roboto', sans-serif; font-size: 32px; font-weight: 700; line-height: 42px; color: #282C81",
  'image-fluid-centered': 'width: 100%; height: auto; display: block; margin: 0 auto',
  'image-fluid-rounded': 'width: 100%; height: auto; border: 1px solid #ccd0e6; border-top-left-radius: 15px; border-top-right-radius: 15px; border-bottom-left-radius: 15px; border-bottom-right-radius: 15px',
  'logo-image-small': 'padding-top: 18px; width: 85px',
  'table-cell-bordered': 'border: 1px solid #dddddd; padding: 10px 12px; vertical-align: top',
  'table-cell-half-plain': 'width: 50%; border: none; background: transparent; padding: 6px 16px 6px 0; vertical-align: top; overflow-wrap: anywhere',
};

// Canonical form of a declaration list: "prop:value" pairs, single-spaced, in order.
const canonical = (style) =>
  style
    .split(';')
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => {
      const i = d.indexOf(':');
      return `${d.slice(0, i).trim().toLowerCase()}:${d.slice(i + 1).trim().replace(/\s+/g, ' ')}`;
    })
    .join(';');
const byStyle = new Map(Object.entries(CLASSES).map(([name, decls]) => [canonical(decls), name]));

const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (e.name.endsWith('.html')) out.push(f);
  }
  return out;
};
const files = [...walk(path.join(ROOT, 'src/content')), ...walk(path.join(ROOT, 'src/components'))];

const used = {};
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const updated = html.replace(/<([a-zA-Z][\w-]*)(\s[^<>]*?)?\sstyle="([^"]*)"([^<>]*)>/g, (tag, name, before = '', style, after) => {
    const cls = byStyle.get(canonical(style));
    if (!cls) return tag;
    used[cls] = (used[cls] ?? 0) + 1;
    let attrs = before + after;
    if (/\sclass="/.test(attrs)) attrs = attrs.replace(/\sclass="([^"]*)"/, (_, c) => ` class="${c ? c + ' ' : ''}${cls}"`);
    else attrs = ` class="${cls}"` + attrs;
    return `<${name}${attrs}>`;
  });
  if (updated !== html && !dryRun) fs.writeFileSync(f, updated);
}

const css = [
  '/* Reusable classes for styles that were repeated inline (style="") across the site.',
  ' * Precedence matches an inline style: :where() gives specificity 0 and !important beats',
  ' * normal rules; this file loads first, so any other !important rule still wins.',
  ' * Added by scripts/assets/extract-utility-classes.mjs. */',
  '',
  ...Object.entries(CLASSES).map(([name, decls]) => `:where(.${name}) { ${decls.split(';').map((d) => d.trim()).filter(Boolean).map((d) => `${d} !important;`).join(' ')} }`),
  '',
].join('\n');
if (!dryRun) fs.writeFileSync(path.join(ROOT, 'src/styles/global/utilities.css'), css);

// utilities.css first in every page's stylesheet list.
const pages = [];
const walkJson = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walkJson(path.join(d, e.name)) : e.name.endsWith('.json') && pages.push(path.join(d, e.name))));
walkJson(path.join(ROOT, 'src/content/pages'));
for (const f of pages) {
  const page = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (page.styles[0] === 'styles/global/utilities') continue;
  if (!dryRun) fs.writeFileSync(f, JSON.stringify({ ...page, styles: ['styles/global/utilities', ...page.styles] }, null, 1) + '\n');
}
const total = Object.values(used).reduce((a, b) => a + b, 0);
for (const [c, n] of Object.entries(used).sort((a, b) => b[1] - a[1])) console.log(`${String(n).padStart(4)} × .${c}`);
console.log(`${total} inline style attributes → ${Object.keys(used).length} classes${dryRun ? ' (dry run)' : ''}`);
