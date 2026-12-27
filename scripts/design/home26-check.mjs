// Functional, keyboard, overflow and link checks for the 2026 homepage (local only; externals blocked).
import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path';
const base = 'http://localhost:4371/'; let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x !== '' ? ` → ${JSON.stringify(x)}` : '')); };
const b = await chromium.launch(); const errs = [];
const open = async (w, h, o = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...o }); const p = await c.newPage(); await p.route('**/*', (r) => { const u = new URL(r.request().url()); return u.hostname === 'localhost' || u.protocol === 'data:' ? r.continue() : r.abort(); }); p.on('pageerror', (e) => errs.push(`${w}: ${e.message}`)); p.on('console', (m) => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && errs.push(`${w}: ${m.text()}`)); p.on('response', (r) => r.status() >= 400 && errs.push(`${w}: ${r.status()} ${r.url()}`)); await p.goto(base); return p; };
const see = (p, s) => p.locator(s).first().scrollIntoViewIfNeeded();
{ // ---- desktop
  const p = await open(1440, 900);
  ok('banner visible', await p.isVisible('.h26-banner'));
  await p.click('[data-banner-dot] >> nth=2'); ok('banner dot', await p.locator('[data-banner-msg]').nth(2).evaluate((e) => e.classList.contains('is-active')));
  await p.waitForTimeout(100); await p.mouse.move(700, 700); await p.waitForTimeout(6300); ok('banner auto-advances', await p.locator('[data-banner-msg]').nth(0).evaluate((e) => e.classList.contains('is-active')));
  const names = await p.locator('.h26-nav [data-nav-toggle]').allTextContents();
  for (let i = 0; i < names.length; i++) {
    const btn = p.locator('.h26-nav [data-nav-toggle]').nth(i), panel = p.locator('.h26-nav [data-nav-panel]').nth(i);
    await btn.hover(); await p.waitForTimeout(260);
    ok(`menu ${names[i].trim()} opens`, await panel.isVisible()); ok(`menu ${names[i].trim()} inside viewport`, await panel.evaluate((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }), await panel.boundingBox());
    await btn.click(); await p.waitForTimeout(80); ok(`click after hover keeps ${names[i].trim()} open`, await panel.isVisible());
    await p.mouse.move(700, 850); await p.waitForTimeout(450); ok(`menu ${names[i].trim()} closes`, !(await panel.isVisible()));
  }
  await p.locator('.h26-nav [data-nav-toggle]').first().focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
  ok('keyboard opens menu', await p.locator('.h26-nav [data-nav-panel]').first().isVisible());
  await p.keyboard.press('ArrowDown'); ok('arrow down focuses first link', await p.evaluate(() => document.activeElement.matches('.h26-menu__link')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('escape closes and refocuses', !(await p.locator('.h26-nav [data-nav-panel]').first().isVisible()) && await p.evaluate(() => document.activeElement.matches('[data-nav-toggle]')));
  await p.locator('.h26-lang button').click(); await p.waitForTimeout(260); ok('language menu', await p.isVisible('#h26-lang') && (await p.locator('#h26-lang a').count()) === 14); await p.keyboard.press('Escape');
  await p.click('[data-banner-close]'); await p.waitForTimeout(500); ok('banner closes', !(await p.isVisible('.h26-banner'))); await p.reload(); ok('banner stays closed in session', !(await p.isVisible('.h26-banner')));
  // demo
  await see(p, '.demo__controls');
  for (const i of [1, 2, 3, 0]) { await p.locator('[data-demo-tab]').nth(i).click(); await p.waitForTimeout(500); ok(`demo tab ${i}`, await p.locator('[data-demo-stage="desktop"] [data-screen]').nth(i).isVisible() && (await p.locator('[data-demo-stage="desktop"] [data-screen].is-on').count()) === 1); }
  await p.click('[data-demo-pause]'); await p.waitForTimeout(60); const w1 = await p.locator('[data-demo-fill]').first().evaluate((e) => getComputedStyle(e).transform); await p.waitForTimeout(500); ok('demo pauses', w1 === await p.locator('[data-demo-fill]').first().evaluate((e) => getComputedStyle(e).transform)); await p.click('[data-demo-pause]'); await p.waitForTimeout(400); ok('demo resumes', w1 !== await p.locator('[data-demo-fill]').first().evaluate((e) => getComputedStyle(e).transform));
  await p.waitForTimeout(8300); ok('demo auto-advances', await p.locator('[data-demo-tab]').nth(1).evaluate((e) => e.classList.contains('is-active')));
  await p.evaluate(() => scrollTo(0, 0)); const h0 = await p.locator('.hero__word.is-in').textContent(); await p.waitForTimeout(3400); ok('headline rotates', h0 !== await p.locator('.hero__word.is-in').textContent());
  // carousels
  await see(p, '.logos--d'); await p.locator('.logos--d [data-dot]').nth(1).click(); await p.waitForTimeout(950); ok('logo page 2', await p.locator('.logos--d [data-n="LDF"]').evaluate((e) => { const r = e.getBoundingClientRect(); return r.right < innerWidth && r.left > 0; }));
  await see(p, '.loop'); const a0 = await p.locator('.loop .is-active[data-n^="Pill"]').first().getAttribute('data-n'); await p.waitForTimeout(3400); ok('loop advances', a0 !== await p.locator('.loop .is-active[data-n^="Pill"]').first().getAttribute('data-n'));
  await see(p, '.chan'); for (const i of [3, 4, 1, 2, 0]) { await p.locator('[data-channel-btn]').nth(i).click(); await p.waitForTimeout(1700); ok(`channel ${i}`, await p.locator('[data-channel-scene]').nth(i).locator('.chan__card > div').isVisible() && await p.locator('.chan__more').nth(i).isVisible() && (await p.locator('.chan__item.is-active').count()) === 1); }
  await see(p, '.aic__foot'); for (const i of [1, 2, 3, 0]) { await p.locator('.aic [data-dot]').nth(i).click(); await p.waitForTimeout(500); ok(`ai slide ${i}`, await p.locator('[data-aic-cap]').nth(i).isVisible() && (await p.locator('[data-aic-slide]').nth(i).getAttribute('data-pos')) === '0'); }
  await p.waitForTimeout(500); await p.locator('[data-aic-slide]').nth(1).click({ position: { x: 20, y: 200 } }); await p.waitForTimeout(500); ok('ai side slide click', (await p.locator('[data-aic-slide]').nth(1).getAttribute('data-pos')) === '0');
  await see(p, '.quotes__in'); await p.locator('.quotes [data-dot]').nth(2).click(); await p.waitForTimeout(500); ok('quote 3', await p.locator('[data-quote]').nth(2).isVisible() && !(await p.locator('[data-quote]').nth(0).isVisible()));
  await see(p, '.blogc'); ok('blog 4 positions', (await p.locator('[data-blog-dots] button').count()) === 4); ok('blog prev disabled', await p.locator('[data-blog-prev]').isDisabled());
  for (let i = 0; i < 3; i++) { await p.click('[data-blog-next]'); await p.waitForTimeout(700); } ok('blog reaches end', await p.locator('[data-blog-next]').isDisabled()); await p.click('[data-blog-prev]'); await p.waitForTimeout(700); ok('blog goes back', await p.locator('[data-blog-dots] button').nth(2).evaluate((e) => e.classList.contains('is-active')));
  // links
  const links = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')))]);
  const internal = links.filter((l) => l.startsWith('/')), missing = internal.filter((l) => !fs.existsSync(path.join('dist', l.split('#')[0], 'index.html')));
  console.log('links', links.length, 'internal', internal.length, 'not in build:', missing.join(' '));
  console.log('external:', links.filter((l) => /^http/.test(l)).join(' '));
  ok('all images load', (await p.evaluate(async () => { const bad = []; for (const i of document.images) { i.loading = 'eager'; if (!i.complete) await new Promise((r) => { i.onload = i.onerror = r; }); if (!i.naturalWidth) bad.push(i.src); } return bad; })).length === 0);
  const a11y = await p.evaluate(() => { const out = []; const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); ids.filter((x, i) => ids.indexOf(x) !== i).forEach((x) => out.push('dup id ' + x)); document.querySelectorAll('a,button').forEach((e) => { if (e.closest('[aria-hidden=true]') ) { if (e.tabIndex >= 0 && e.checkVisibility()) out.push('focusable in aria-hidden: ' + (e.textContent.trim() || e.outerHTML.slice(0, 80))); return; } const n = e.getAttribute('aria-label') || e.textContent.trim() || [...e.querySelectorAll('img')].map((i) => i.alt).join(''); if (!n) out.push('no name ' + e.outerHTML.slice(0, 100)); }); document.querySelectorAll('img:not([alt])').forEach((i) => out.push('no alt ' + i.src)); const hs = [...document.querySelectorAll('h1,h2,h3,h4')].map((h) => +h.tagName[1]); if (hs.filter((h) => h === 1).length !== 1) out.push('h1 count'); hs.forEach((h, i) => i && h - hs[i - 1] > 1 && out.push('heading jump at ' + i)); return out; });
  ok('a11y', a11y.length === 0, a11y);
  await p.context().close();
}
{ // ---- mobile
  const p = await open(390, 844, { hasTouch: true, isMobile: true });
  await p.click('[data-drawer-toggle]'); ok('drawer opens', await p.isVisible('[data-drawer]')); await p.locator('.h26-drawer summary').first().click(); ok('drawer group', await p.locator('.h26-drawer__item').first().isVisible()); ok('page locked', await p.evaluate(() => document.querySelector('main').inert));
  await p.keyboard.press('Escape'); ok('drawer escape', !(await p.isVisible('[data-drawer]')));
  await see(p, '.demo__controls'); for (const i of [1, 2, 3, 0]) { await p.locator('[data-demo-tab]').nth(i).click(); await p.waitForTimeout(450); ok(`m demo ${i}`, await p.locator('[data-demo-stage="mobile"] [data-screen]').nth(i).isVisible()); }
  await see(p, '.logos--m .dots'); await p.locator('.logos--m [data-dot]').nth(6).click(); await p.waitForTimeout(950); ok('m logos', await p.locator('.logos--m [data-n="LDF"]').evaluate((e) => { const r = e.getBoundingClientRect(); return r.left > 0 && r.right <= innerWidth; }));
  await see(p, '.mchan__tabs'); for (const i of [2, 4, 1, 3, 0]) { await p.locator('[data-mtab]').nth(i).click(); await p.waitForTimeout(3200); const s = await p.evaluate((i) => { const n = ['Microsoft Teams', 'Email', 'Support Portal', 'Web Widget', 'Web Form'][i]; const row = document.querySelector(`.mchan [data-n="Row / ${n}"]`), box = document.querySelector('.mchan [data-n="Rows"]'); return { d: Math.round(row.getBoundingClientRect().top - box.getBoundingClientRect().top), o: getComputedStyle(row).opacity }; }, i); ok(`m channel ${i} lands on top`, Math.abs(s.d) < 2 && s.o === '1' && await p.locator('[data-mdesc]').nth(i).isVisible(), s); }
  await see(p, '.aic__foot'); await p.locator('.aic [data-dot]').nth(2).click(); await p.waitForTimeout(800); ok('m ai', await p.locator('[data-aic-mslide]').nth(2).evaluate((e) => getComputedStyle(e).opacity === '1'));
  await see(p, '.hub'); await p.locator('[data-hub-app]').nth(4).click(); await p.waitForTimeout(600); ok('m hub', await p.locator('[data-hub-copy]').nth(4).isVisible() && !(await p.locator('[data-hub-copy]').nth(0).isVisible()));
  await see(p, '.itsm .seg'); await p.locator('.itsm [data-switch-btn]').nth(1).click(); await p.waitForTimeout(500); ok('m itsm', await p.locator('.itsm__card').nth(1).isVisible() && !(await p.locator('.itsm__card').nth(0).isVisible()));
  await see(p, '.chips'); for (let i = 0; i < 9; i++) { await p.locator('.chip').nth(i).click(); await p.waitForTimeout(430); ok(`m chip ${i}`, await p.locator('.chips [data-switch-pane]').nth(i).isVisible() && (await p.locator('.chip').nth(i).textContent()) === (await p.locator('.chips [data-switch-pane] h3').nth(i).textContent())); }
  await see(p, '.cmp .seg'); await p.locator('[data-cmp-btn]').nth(1).click(); ok('m compare zendesk', await p.locator('th.c-z').isVisible() && !(await p.locator('th.c-f').isVisible()));
  await see(p, '.acc'); await p.locator('[data-acc-btn]').nth(2).click(); await p.waitForTimeout(450); ok('m accordion', (await p.locator('.acc__i.is-open').count()) === 1 && await p.locator('.acc__p').nth(2).isVisible());
  await see(p, '.blogc .dots'); ok('m blog 6 dots', (await p.locator('[data-blog-dots] button').count()) === 6); for (let i = 0; i < 5; i++) { await p.click('[data-blog-next]'); await p.waitForTimeout(650); } ok('m blog end', await p.locator('[data-blog-next]').isDisabled());
  const small = await p.evaluate(() => [...document.querySelectorAll('button')].filter((e) => e.checkVisibility() && !e.closest('[hidden]')).map((e) => [e.getAttribute('aria-label') || e.textContent.trim(), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(([, w, h]) => w < 20 || h < 24)); ok('m targets ≥ 24', small.length === 0, small);
  await p.context().close();
}
for (const w of [320, 360, 414, 600, 768, 899, 900, 1024, 1179, 1180, 1280, 1366, 1536, 1728, 2560]) {
  const p = await open(w, 900); const o = await p.evaluate(() => { const vw = document.documentElement.clientWidth; const clip = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (/hidden|clip|auto|scroll/.test(s.overflowX)) return true; } return false; }; document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-in')); return { sw: document.body.scrollWidth > vw + 1, els: [...document.querySelectorAll('h1,h2,h3,p,a,button,th,td,.hero__word')].filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('.fit') && !clip(e)).filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > vw + 1 || r.left < -1); }).slice(0, 4).map((e) => e.className + ':' + e.textContent.trim().slice(0, 30)), head: (() => { const l = document.querySelector('.h26-nav__list'), a = document.querySelector('.h26-header__actions'); if (!a.checkVisibility()) return 'drawer'; const r = l.getBoundingClientRect(), q = a.getBoundingClientRect(), g = document.querySelector('.h26-header__logo').getBoundingClientRect(); return Math.round(Math.min(q.left - r.right, r.left - g.right)); })() }; });
  ok(`no overflow ${w}`, !o.sw && !o.els.length, o); ok(`header fits ${w}`, o.head === 'drawer' || o.head >= 8, o.head); if (o.head !== 'drawer') console.log(w, 'header gap', o.head);
  const words = await p.evaluate(() => { const h = document.querySelector('.hero__rot'), c = document.querySelector('.hero__panel').clientWidth, s = document.createElement('span'); h.append(s); s.style.cssText = 'position:absolute;white-space:nowrap;visibility:hidden'; const r = JSON.parse(h.dataset.words).map((x) => (s.textContent = x, s.offsetWidth)); s.remove(); return [Math.max(...r), c]; }); ok(`headline fits ${w}`, words[0] <= words[1], words);
  await p.context().close();
}
{ // ---- reduced motion + no JS
  const p = await open(1440, 900, { reducedMotion: 'reduce' }); ok('rm: no hidden reveal', await p.evaluate(() => [...document.querySelectorAll('[data-reveal]')].every((e) => e.closest('.only-m') || getComputedStyle(e).opacity === '1'))); const t = await p.locator('.hero__word').textContent(); await p.waitForTimeout(3500); ok('rm: headline static', t === await p.locator('.hero__word').textContent()); ok('rm: answer shown', await p.locator('[data-demo-stage="desktop"] [data-screen].is-on [data-n="Answer bubble"]').evaluate((e) => getComputedStyle(e).opacity === '1')); await p.locator('[data-demo-tab]').nth(2).click(); ok('rm: tabs work', await p.locator('[data-demo-stage="desktop"] [data-screen]').nth(2).evaluate((e) => e.classList.contains('is-on'))); await p.context().close();
  const q = await open(1440, 900, { javaScriptEnabled: false }); ok('no-js: content visible', await q.locator('.why__grid li').first().evaluate((e) => getComputedStyle(e).opacity === '1').catch(() => 'n/a') !== false); await q.context().close();
}
ok('no console/page/404 errors', errs.length === 0, [...new Set(errs)]);
console.log(`${pass} passed, ${fails.length} failed`); fails.forEach((f) => console.log(' ✗', f)); await b.close();
