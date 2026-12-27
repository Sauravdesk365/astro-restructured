// Finds card-like elements and buttons on every page of a build by their computed style and writes
// src/styles/generated/{cards,buttons}.css, so the shared card and button treatments
// (radius, hairline border, hover) applies without editing the Elementor markup.
//   node scripts/design/classify-components.mjs [baseUrl]   (default http://localhost:4400 = _baseline/dist)
// Run it against the baseline build (scripts/design/serve.mjs _baseline/dist 4400): the
// classification must see the original styles, not the enhanced ones.
import { chromium } from 'playwright';
import { readdir, writeFile, mkdir } from 'node:fs/promises';

const BASE = process.argv[2] ?? 'http://localhost:4400';
const slugs = (await readdir('src/content/pages')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
const BLOCK = /googletagmanager|google-analytics|googleadservices|doubleclick|cookieyes|clarity\.ms|zoho|tally\.so|youtube|snitcher|factors\.ai|apollo\.io|g2\.com|licdn|bing\.com|reddit|facebook/;

function classify() {
  const parse = (c) => (c.match(/[\d.]+/g) ?? []).map(Number);
  const hasBg = (cs) => { const [, , , a = 1] = parse(cs.backgroundColor); return a > 0.5 && cs.backgroundColor !== 'rgba(0, 0, 0, 0)'; };
  const border = (cs) => ['Top', 'Right', 'Bottom', 'Left'].every((s) => parseFloat(cs[`border${s}Width`]) >= 1 && cs[`border${s}Style`] !== 'none');
  const lum = (c) => { const [r, g, b] = parse(c); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const out = [];
  const skip = (el) => el.closest('header, footer, [data-elementor-type="header"], [data-elementor-type="footer"], [data-elementor-type="popup"], .elementor-location-header, .elementor-location-footer, table, .swiper-slide-duplicate');
  const candidates = document.querySelectorAll('.elementor-column > .elementor-widget-wrap, .elementor-column, .e-con, .elementor-section.elementor-inner-section, .elementor-widget-html div[class]');
  for (const el of candidates) {
    if (skip(el)) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.width < 150 || r.width > 760 || r.height < 70) continue;
    if (!border(cs) || !hasBg(cs) || lum(cs.backgroundColor) < 0.85) continue;
    if ((el.innerText || '').trim().length < 12) continue;
    // Selector: Elementor id (column → its widget-wrap) or the custom HTML widget's class list.
    let selector, kind;
    const owner = el.matches('.elementor-widget-wrap') ? el.parentElement : el;
    const id = [...owner.classList].find((c) => /^elementor-element-[0-9a-f]{6,8}$/.test(c));
    if (id && owner.matches('.elementor-element')) {
      selector = id;
      kind = 'id';
    } else if (!el.matches('.elementor-element, .elementor-widget-wrap')) {
      const cls = [...el.classList].filter((c) => /^[a-z][\w-]*$/i.test(c));
      // Wrappers around tables/toggles are layout, not cards.
      if (!cls.length || cls.some((c) => /table|toggle|accordion|wrap/i.test(c))) continue;
      selector = el.getAttribute('class');
      kind = 'class';
    } else continue;
    out.push({
      selector, kind,
      wrap: el !== owner,
      radius: parseFloat(cs.borderTopLeftRadius) || 0,
      borderLum: lum(cs.borderTopColor),
      linked: !!el.querySelector('a[href]:not([href^="#elementor-action"])') && el.querySelectorAll('a[href]').length <= 3,
      width: Math.round(r.width),
    });
  }
  // Buttons: filled (solid background) or outline (border, no background). Text-style buttons
  // ("Read more", header nav triggers) keep their look and only get the generic link hover.
  const buttons = [];
  for (const el of document.querySelectorAll('.elementor-widget-button .elementor-button, .elementor-widget-html a[class]')) {
    if (el.closest('.swiper-slide-duplicate')) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (!r.width || r.height < 24 || r.height > 90 || r.width > 520) continue;
    // Icon-only controls (language globe, hamburger) are not buttons in the CTA sense.
    if ((el.innerText || '').trim().length < 2) continue;
    const widget = el.closest('.elementor-widget');
    // Some outline buttons are drawn by the widget wrapper (border on the widget, white link inside).
    const wcs = widget && getComputedStyle(widget);
    const wrapOutline = !!wcs && el.matches('.elementor-button') && border(wcs) && lum(cs.backgroundColor) > 0.97;
    const filled = !wrapOutline && hasBg(cs);
    const outline = !wrapOutline && !filled && border(cs);
    if (!filled && !outline && !wrapOutline) continue;
    const id = [...(widget?.classList ?? [])].find((c) => /^elementor-element-[0-9a-f]{6,8}$/.test(c));
    let selector, by;
    if (el.matches('.elementor-button') && id) [selector, by] = [id, 'id'];
    // Segmented controls (changelog year switcher) are not call-to-action buttons.
    else if (!el.matches('.elementor-button') && el.getAttribute('class')?.trim() && !/ppr-/.test(el.className)) [selector, by] = [el.getAttribute('class'), 'class'];
    else continue;
    const radius = parseFloat((wrapOutline ? wcs : cs).borderTopLeftRadius) || 0;
    buttons.push({ selector, by, kind: wrapOutline ? 'outline-wrap' : filled ? 'filled' : 'outline', radius });
  }
  return { cards: out, buttons };
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await ctx.route('**/*', (r) => (BLOCK.test(r.request().url()) ? r.abort() : r.continue()));
const page = await ctx.newPage();
const found = new Map();
const buttons = new Map();
for (const slug of slugs) {
  const path = slug === 'home' ? '/' : `/${slug.replaceAll('__', '/')}/`;
  await page.goto(BASE + path, { waitUntil: 'load' }).catch(() => {});
  const result = await page.evaluate(classify);
  for (const b of result.buttons) {
    const prev = buttons.get(b.selector);
    // A selector seen as both kinds (e.g. per-breakpoint styling) is treated as outline.
    buttons.set(b.selector, prev && prev.kind !== b.kind ? { ...b, kind: 'outline' } : b);
  }
  for (const c of result.cards) {
    const prev = found.get(c.selector);
    found.set(c.selector, prev ? { ...prev, linked: prev.linked && c.linked, radius: Math.max(prev.radius, c.radius), pages: prev.pages + 1 } : { ...c, pages: 1 });
  }
}
// Mobile: hero H1s larger than the mobile cap are tagged so the cap only ever shrinks them.
const H1_CAP = 34;
const fitH1 = new Set();
const stackButtons = new Map();
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
await mobile.route('**/*', (r) => (BLOCK.test(r.request().url()) ? r.abort() : r.continue()));
const mpage = await mobile.newPage();
for (const slug of slugs) {
  await mpage.goto(BASE + (slug === 'home' ? '/' : `/${slug.replaceAll('__', '/')}/`), { waitUntil: 'load' }).catch(() => {});
  // Button widgets that the original stacks on phones (wide all-caps labels) keep stacking
  // after the labels get shorter; record the column and the buttons' alignment.
  const stacked = await mpage.evaluate(() => [...document.querySelectorAll('.elementor-widget-wrap')].flatMap((wrap) => {
    const btns = [...wrap.children].filter((c) => c.matches('.elementor-widget-button.elementor-widget__width-auto') && c.getClientRects().length);
    if (btns.length < 2) return [];
    const tops = btns.map((b) => Math.round(b.getBoundingClientRect().top));
    if (new Set(tops).size !== btns.length) return [];
    const col = wrap.parentElement;
    const id = [...col.classList].find((c) => /^elementor-element-[0-9a-f]{6,8}$/.test(c));
    const wr = wrap.getBoundingClientRect(), br = btns[0].getBoundingClientRect();
    const centered = Math.abs((br.left - wr.left) - (wr.right - br.right)) < 12;
    return id ? [[id, centered ? 'center' : 'start']] : [];
  }));
  stacked.forEach(([id, align]) => stackButtons.set(id, align));
  const ids = await mpage.evaluate((cap) => [...document.querySelectorAll('[data-elementor-type="wp-page"] h1')]
    .filter((h) => h.getClientRects().length && parseFloat(getComputedStyle(h).fontSize) > cap)
    .map((h) => [...(h.closest('.elementor-widget')?.classList ?? [])].find((c) => /^elementor-element-[0-9a-f]{6,8}$/.test(c)))
    .filter(Boolean), H1_CAP);
  ids.forEach((id) => fitH1.add(id));
}
// Tablet: hero rows that Elementor wraps but leaves at ~50% width (text squeezed into half the
// screen, or a non-breaking headline overflowing) are tagged to stack full width on tablets.
const stackTablet = new Set();
const tablet = await browser.newContext({ viewport: { width: 820, height: 1000 }, reducedMotion: 'reduce' });
await tablet.route('**/*', (r) => (BLOCK.test(r.request().url()) ? r.abort() : r.continue()));
const tpage = await tablet.newPage();
for (const slug of slugs) {
  await tpage.goto(BASE + (slug === 'home' ? '/' : `/${slug.replaceAll('__', '/')}/`), { waitUntil: 'load' }).catch(() => {});
  const id = await tpage.evaluate(() => {
    const h1 = [...document.querySelectorAll('[data-elementor-type="wp-page"] > .elementor-top-section:first-child h1')].find((h) => h.getClientRects().length);
    const col = h1?.closest('.elementor-column');
    if (!col || col.getBoundingClientRect().width >= innerWidth * 0.55) return null;
    const r = col.getBoundingClientRect();
    const overflow = [...h1.getClientRects()].some((rc) => rc.right > r.right + 2) || h1.scrollWidth > h1.clientWidth + 2;
    const wrapped = [...col.parentElement.children].some((c) => c !== col && c.getBoundingClientRect().top >= r.bottom - 4);
    if (!overflow && !wrapped) return null;
    const row = col.parentElement.parentElement;
    return [...row.classList].find((c) => /^elementor-element-[0-9a-f]{6,8}$/.test(c)) ?? null;
  });
  if (id) stackTablet.add(id);
}
await browser.close();

// Only soften light, neutral borders; strong coloured borders are intentional accents.
const cards = [...found.values()].filter((c) => c.borderLum > 0.7).sort((a, b) => a.selector.localeCompare(b.selector));
const btns = [...buttons.values()].sort((a, b) => a.selector.localeCompare(b.selector));

// element id or exact class attribute → classes the build adds (src/lib/design.ts).
const byId = {};
const byClass = {};
const add = (map, key, cls) => (map[key] = [...new Set([...(map[key] ?? []), ...cls])]);
for (const c of cards) {
  const cls = [c.wrap ? 'd-card-wrap' : 'd-card', c.linked && 'd-card--link', c.radius > 12 && 'd-keep-radius'].filter(Boolean);
  add(c.kind === 'id' ? byId : byClass, c.selector, cls);
}
for (const id of fitH1) add(byId, id, ['d-h1-fit']);
for (const [id, align] of stackButtons) add(byId, id, ['d-stack-btns', `d-stack-btns--${align}`]);
for (const id of stackTablet) add(byId, id, ['d-stack-tablet']);
for (const b of btns) add(b.by === 'id' ? byId : byClass, b.selector, [`d-btn--${b.kind}`, b.radius >= 14 && 'd-keep-radius'].filter(Boolean));

await mkdir('src/data', { recursive: true });
await writeFile('src/data/design-components.json', JSON.stringify({ generatedBy: 'scripts/design/classify-components.mjs', byId, byClass }, null, 1) + '\n');
console.log(`${btns.filter((b) => b.kind === 'filled').length} filled + ${btns.filter((b) => b.kind === 'outline').length} outline buttons`);
console.log(`${fitH1.size} oversized mobile H1s, ${stackTablet.size} tablet hero rows to stack, ${stackButtons.size} mobile button groups kept stacked`);
console.log(`${cards.length} cards (${cards.filter((c) => c.linked).length} linked) from ${slugs.length} pages`);
