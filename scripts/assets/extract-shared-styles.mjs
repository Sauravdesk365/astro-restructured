// Moves inline CSS that is repeated across the site into shared stylesheets.
//   node scripts/assets/extract-shared-styles.mjs [--dry-run]
//
// - Self-hosted Google Roboto rules inlined into <style> blocks become a link to
//   src/styles/fonts/google-roboto-*.css.
// - A <style> block whose content appears more than once (in any page or partial markup)
//   becomes src/styles/shared/<name>.css, named after what it styles (NAMES below).
// Each occurrence is replaced by <!--@stylesheet:styles/…--> at the same spot; the build turns
// that into <link rel="stylesheet">, which applies at the same position in the cascade as
// the <style> it replaces, so rendering is unchanged, and browsers cache the file instead
// of receiving the same CSS inline in every page. Blocks inside popups are left alone (a
// popup's markup is detached until it opens, and its styles with it).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const dryRun = process.argv.includes('--dry-run');

// Shared stylesheet names, matched against the block's content (first match wins).
const NAMES = [
  [/\.zqtc7__/, 'customer-quote-slider'],
  [/\.L5pQ7_/, 'customer-logo-slider'],
  [/#kbPointsA9f2L3bX/, 'feature-points-list'],
  [/\.gxA91pQ[\s\S]*\.twR92xL/, 'gradient-headline-rotating-text'],
  [/\.gxA91pQ[\s\S]*\.centered-heading[\s\S]*\.brDsk/, 'gradient-headline-centered-mobile-break'],
  [/\.gxA91pQ[\s\S]*\.centered-heading/, 'gradient-headline-centered'],
  [/\.read-more-btn-purple[\s\S]*#801DC1/, 'read-more-button-purple'],
  // Same class, later on the same pages: recolours the purple button to indigo.
  [/\.read-more-btn-purple[\s\S]*#3F51BF/, 'read-more-button-purple-indigo-override'],
  [/\.read-more-btn \{[^}]*font-size: 15px/, 'read-more-button'],
  [/\.read-more-btn \{[^}]*font-size: 14px/, 'read-more-button-small'],
  [/#desk365Changelog/, 'changelog-buttons'],
  [/\.d365-click-card-9f31a/, 'clickable-customer-card'],
  [/\.elementor-section\[link\]/, 'linked-section-cursor'],
];

const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (e.name.endsWith('.html')) out.push(f);
  }
  return out;
};
const files = [...walk(path.join(ROOT, 'src/content/pages')), ...walk(path.join(ROOT, 'src/content/partials/sections'))];
const STYLE = /<style\b([^>]*)>([\s\S]*?)<\/style>/g;
const FONT_RULES = /^(\s*)\/\* Roboto \(Google Fonts\), self-hosted: src\/styles\/fonts\/(google-roboto-[\w-]+)\.css \*\/\n/;
const fontRules = (name) => fs.readFileSync(path.join(ROOT, 'src/styles/fonts', `${name}.css`), 'utf8').replace(/^\/\*[^*]*\*\/\n/, '').trim();

// 1. Font rules → link (kept in front of whatever else the block contains).
const texts = new Map(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));
let fonts = 0;
for (const [f, text] of texts) {
  texts.set(
    f,
    text.replace(STYLE, (all, attrs, css) => {
      const m = css.match(FONT_RULES);
      if (!m) return all;
      const rules = fontRules(m[2]);
      const rest = css.slice(m[0].length);
      if (!rest.startsWith(rules)) throw new Error(`${f}: inlined ${m[2]} rules differ from the file`);
      fonts++;
      const remainder = rest.slice(rules.length);
      return `<!--@stylesheet:styles/fonts/${m[2]}-->` + (remainder.trim() ? `<style${attrs}>${m[1]}${remainder.replace(/^\n/, '')}</style>` : '');
    }),
  );
}

// 2. Repeated blocks → styles/shared/<name>.css
// Blocks with no attributes, or only an id that nothing references (checked), can be shared.
const plain = (attrs) => !attrs.replace(/\s*id="[^"]*"/, '').trim();
const seen = new Map();
for (const text of texts.values()) for (const [, attrs, css] of text.matchAll(STYLE)) if (plain(attrs)) seen.set(css, (seen.get(css) ?? 0) + 1);
const shared = new Map(); // css → name
for (const [css, count] of seen) {
  if (count < 2) continue;
  const name = NAMES.find(([re]) => re.test(css))?.[1];
  if (!name) {
    console.log(`UNNAMED repeated block (${count}×): ${css.trim().slice(0, 160).replace(/\s+/g, ' ')}`);
    continue;
  }
  if ([...shared.values()].includes(name)) throw new Error(`Two different blocks named ${name}`);
  shared.set(css, name);
}
let blocks = 0;
for (const [f, text] of texts) texts.set(f, text.replace(STYLE, (all, attrs, css) => (plain(attrs) && shared.has(css) ? (blocks++, `<!--@stylesheet:styles/shared/${shared.get(css)}-->`) : all)));

for (const [css, name] of shared) console.log(`styles/shared/${name}.css  (${seen.get(css)}×, ${(css.length / 1024).toFixed(1)} KB)`);
console.log(`${fonts} font blocks → links; ${blocks} repeated blocks → ${shared.size} shared stylesheets${dryRun ? ' (dry run)' : ''}`);
if (!dryRun) {
  fs.mkdirSync(path.join(ROOT, 'src/styles/shared'), { recursive: true });
  for (const [css, name] of shared) fs.writeFileSync(path.join(ROOT, 'src/styles/shared', `${name}.css`), css.replace(/^\n/, ''));
  for (const [f, text] of texts) if (text !== fs.readFileSync(f, 'utf8')) fs.writeFileSync(f, text);
}
