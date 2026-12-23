// Removes CSS that browsers discard as invalid, without changing what they apply.
//   node scripts/assets/clean-invalid-css.mjs [--dry-run] [--list] [file.css ...]   (default: all of src/)
//
// The site's hand-written custom CSS (from the old page builder) contains mistakes that
// browsers silently drop: rules with broken selectors (`..elementor-…`, a commented-out
// selector leaving its declarations and `}` stranded), stray braces, empty `{}` rules,
// unfilled template values (`text-align:{{VALUE}}`) and truncated values (`transform: sc)`).
// Editors report these as errors. This removes exactly the dropped parts:
//  - top-level rules (also inside @media/@supports) whose selector Chromium rejects, together
//    with any junk the browser folded into that rule's prelude (rules with vendor-prefixed
//    selectors are kept: they are valid in the browser they target);
//  - declarations Chromium rejects because they cannot parse (known patterns below).
// Safety: every file is parsed by Chromium before and after; the resulting CSS rule trees
// (cssText of every rule) must be identical, or the file is left unchanged.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '../..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const list = args.includes('--list'); // print each rule that is removed
const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (e.name.endsWith('.css')) out.push(f);
  }
  return out;
};
const files = args.filter((a) => a.endsWith('.css')).map((f) => path.resolve(f));
if (!files.length) files.push(...walk(path.join(ROOT, 'src')));

// Declarations that can never parse (the browser drops just the declaration).
const BAD_DECLARATIONS = [
  /text-align:\{\{VALUE\}\};/g, // unfilled page-builder template value
  /[ \t]*transform: sc\);[^\r\n]*\r?\n/g, // truncated value
  /[ \t]*border-radius \+ border width \*\/\r?\n[ \t]*;\r?\n/g, // comment text that lost its /*
];

// --- A small CSS scanner: top-level rules with their source ranges. ---
function skipComment(s, i) {
  const end = s.indexOf('*/', i + 2);
  return end < 0 ? s.length : end + 2;
}
function skipString(s, i) {
  const q = s[i];
  let j = i + 1;
  while (j < s.length && s[j] !== q && s[j] !== '\n') j += s[j] === '\\' ? 2 : 1;
  return j + 1;
}
/** Index just past the block that starts at s[i] === '{'. */
function blockEnd(s, i) {
  let depth = 0;
  for (let j = i; j < s.length; ) {
    const c = s[j];
    if (c === '/' && s[j + 1] === '*') j = skipComment(s, j);
    else if (c === '"' || c === "'") j = skipString(s, j);
    else {
      if (c === '{') depth++;
      if (c === '}' && --depth === 0) return j + 1;
      j += c === '\\' ? 2 : 1;
    }
  }
  return s.length;
}
/** Rules between `from` and `to`: { start, preludeEnd (index of '{'), end, prelude, at }. */
function rules(s, from, to) {
  const out = [];
  let i = from;
  while (i < to) {
    // whitespace and comments between rules
    if (/\s/.test(s[i])) { i++; continue; }
    if (s[i] === '/' && s[i + 1] === '*') { i = skipComment(s, i); continue; }
    const start = i;
    let j = i;
    let brace = -1;
    while (j < to) {
      const c = s[j];
      if (c === '/' && s[j + 1] === '*') j = skipComment(s, j);
      else if (c === '"' || c === "'") j = skipString(s, j);
      else if (c === '{') { brace = j; break; }
      else if (c === ';' && s[start] === '@') { j++; break; } // statement at-rule (@import, @charset…)
      else j += c === '\\' ? 2 : 1;
    }
    if (brace < 0) { out.push({ start, end: j, at: s[start] === '@', prelude: s.slice(start, j), statement: true }); i = j; continue; }
    const end = blockEnd(s, brace);
    out.push({ start, preludeEnd: brace, end, at: s[start] === '@', prelude: s.slice(start, brace) });
    i = end;
  }
  return out;
}
const stripComments = (t) => t.replace(/\/\*[\s\S]*?(\*\/|$)/g, '');

const browser = await chromium.launch();
const page = await browser.newPage();
// The browser's own verdicts.
const validSelectors = (list) =>
  page.evaluate((sels) => sels.map((sel) => {
    const sheet = new CSSStyleSheet();
    try { sheet.insertRule(`${sel}{}`); return true; } catch { return false; }
  }), list);
const ruleTree = (css) =>
  page.evaluate((text) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(text);
    return [...sheet.cssRules].map((r) => r.cssText).join('\n');
  }, css);

let changed = 0;
for (const file of files) {
  const original = fs.readFileSync(file, 'utf8');
  let css = original;
  for (const re of BAD_DECLARATIONS) css = css.replace(re, '');

  // Collect top-level and @media/@supports-nested qualified rules, then ask Chromium about them.
  const candidates = [];
  const collect = (from, to) => {
    for (const r of rules(css, from, to)) {
      if (r.at && /^@(media|supports|container|layer)\b/.test(r.prelude) && r.preludeEnd) collect(r.preludeEnd + 1, r.end - 1);
      else if (!r.at) candidates.push(r);
    }
  };
  collect(0, css.length);
  const verdicts = await validSelectors(candidates.map((r) => stripComments(r.prelude).trim()));
  // Vendor-prefixed selectors (::-moz-focus-inner, :-ms-input-placeholder…) are valid in the
  // browser they target, even if Chromium rejects them: keep those.
  const dead = candidates.filter((r, k) => !verdicts[k] && !/::?-(moz|ms|webkit|o)-/.test(r.prelude));
  if (list) for (const r of dead) console.log(`  removes: ${JSON.stringify(stripComments(r.prelude).trim().slice(0, 140))}`);
  if (dead.length) {
    // Remove from the end so earlier ranges stay valid.
    for (const r of dead.sort((a, b) => b.start - a.start)) css = css.slice(0, r.start) + css.slice(r.end);
  }
  if (css === original) continue;
  const [before, after] = [await ruleTree(original), await ruleTree(css)];
  const rel = path.relative(ROOT, file);
  if (before !== after) {
    console.log(`SKIPPED ${rel}: the cleaned file would parse differently`);
    continue;
  }
  changed++;
  console.log(`${rel}: ${dead.length} dropped rule(s) removed${css.length !== original.length ? `, ${original.length - css.length} bytes` : ''}`);
  if (!dryRun) fs.writeFileSync(file, css);
}
await browser.close();
console.log(`${changed} files cleaned${dryRun ? ' (dry run)' : ''}; parsed rule trees verified identical in Chromium`);
