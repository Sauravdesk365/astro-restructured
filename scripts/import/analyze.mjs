// Inventory Elementor templates, styles and scripts across downloaded reference pages.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as cheerio from 'cheerio';

const ROOT = path.resolve(import.meta.dirname, '../..');
const dir = path.join(ROOT, '_reference/html');
const hash = (s) => crypto.createHash('md5').update(s).digest('hex').slice(0, 8);
const norm = (s) => s.replace(/current[-_](menu|page)[-_][a-z_-]+/g, '').replace(/ aria-current="page"/g, '').replace(/\s+/g, ' ');

const out = {};
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.html'))) {
  const $ = cheerio.load(fs.readFileSync(path.join(dir, f), 'utf8'));
  const tpl = (type) => $(`[data-elementor-type="${type}"]`).map((_, e) => $(e).attr('data-elementor-id')).get();
  out[f.replace('.html', '')] = {
    lang: $('html').attr('lang'),
    header: tpl('header').map((id) => id + ':' + hash(norm($.html($(`[data-elementor-id="${id}"]`))))),
    footer: tpl('footer').map((id) => id + ':' + hash(norm($.html($(`[data-elementor-id="${id}"]`))))),
    page: tpl('wp-page').concat(tpl('single-page'), tpl('single-post'), tpl('single')),
    sections: tpl('section'),
    popups: tpl('popup'),
    styles: $('link[rel=stylesheet],style').map((_, e) => $(e).attr('id') || 'anon').get(),
    scripts: $('script').map((_, e) => $(e).attr('id') || $(e).attr('src') || $(e).attr('data-rocket-src') || 'inline').get(),
    forms: $('form').map((_, e) => ($(e).attr('class') || '') + ' -> ' + ($(e).attr('action') || '')).get(),
    iframes: $('iframe').map((_, e) => $(e).attr('src') || $(e).attr('data-lazy-src')).get(),
  };
}
fs.writeFileSync(path.join(ROOT, '_reference/analysis.json'), JSON.stringify(out, null, 1));
const count = (key) => {
  const c = {};
  for (const p of Object.values(out)) for (const v of p[key]) c[v] = (c[v] || 0) + 1;
  return Object.entries(c).sort((a, b) => b[1] - a[1]);
};
for (const k of ['header', 'footer', 'sections', 'popups', 'lang', 'forms', 'iframes']) {
  console.log('==', k);
  if (k === 'lang') { const c = {}; Object.values(out).forEach((p) => (c[p.lang] = (c[p.lang] || 0) + 1)); console.log(c); continue; }
  console.log(count(k).slice(0, 40).map(([v, n]) => `${n}\t${v}`).join('\n'));
}
