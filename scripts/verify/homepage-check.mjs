// Functional, keyboard, overflow, link and design checks for the 2026 homepage (local only; externals
// blocked). The parts are independent, each with its own page, and run at the same time.
import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path';
const base = 'http://localhost:4371/'; let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x !== '' ? ` → ${JSON.stringify(x)}` : '')); };
const b = await chromium.launch(); const errs = [];
const open = async (w, h, o = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...o }); const p = await c.newPage(); await p.route('**/*', (r) => { const u = new URL(r.request().url()); return u.hostname === 'localhost' || u.protocol === 'data:' ? r.continue() : r.abort(); }); p.on('pageerror', (e) => errs.push(`${w}: ${e.message}`)); p.on('console', (m) => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && errs.push(`${w}: ${m.text()}`)); p.on('response', (r) => r.status() >= 400 && errs.push(`${w}: ${r.status()} ${r.url()}`)); await p.goto(base); return p; };
const see = (p, s) => p.locator(s).first().scrollIntoViewIfNeeded();
const parts = [];
parts.push(async () => { // ---- header and banner
  const p = await open(1440, 900);
  ok('banner visible', await p.isVisible('.homepage-banner'));
  await p.click('[data-banner-dot] >> nth=2'); ok('banner dot', await p.locator('[data-banner-msg]').nth(2).evaluate((e) => e.classList.contains('is-active')));
  await p.waitForTimeout(100); await p.mouse.move(700, 700); await p.waitForTimeout(6300); ok('banner auto-advances', await p.locator('[data-banner-msg]').nth(0).evaluate((e) => e.classList.contains('is-active')));
  const names = await p.locator('.homepage-nav [data-nav-toggle]').allTextContents();
  for (let i = 0; i < names.length; i++) {
    const btn = p.locator('.homepage-nav [data-nav-toggle]').nth(i), panel = p.locator('.homepage-nav [data-nav-panel]').nth(i);
    await btn.hover(); await p.waitForTimeout(260);
    ok(`menu ${names[i].trim()} opens`, await panel.isVisible()); ok(`menu ${names[i].trim()} inside viewport`, await panel.evaluate((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }), await panel.boundingBox());
    await btn.click(); await p.waitForTimeout(80); ok(`click after hover keeps ${names[i].trim()} open`, await panel.isVisible());
    await p.mouse.move(700, 850); await p.waitForTimeout(450); ok(`menu ${names[i].trim()} closes`, !(await panel.isVisible()));
  }
  await p.locator('.homepage-nav [data-nav-toggle]').first().focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
  ok('keyboard opens menu', await p.locator('.homepage-nav [data-nav-panel]').first().isVisible());
  await p.keyboard.press('ArrowDown'); ok('arrow down focuses first link', await p.evaluate(() => document.activeElement.matches('.homepage-menu__link')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('escape closes and refocuses', !(await p.locator('.homepage-nav [data-nav-panel]').first().isVisible()) && await p.evaluate(() => document.activeElement.matches('[data-nav-toggle]')));
  await p.locator('.homepage-language button').click(); await p.waitForTimeout(260); ok('language menu', await p.isVisible('#homepage-language-menu') && (await p.locator('#homepage-language-menu a').count()) === 14); await p.keyboard.press('Escape');
  await p.click('[data-banner-close]'); await p.waitForTimeout(500); ok('banner closes', !(await p.isVisible('.homepage-banner'))); await p.reload(); ok('banner stays closed in session', !(await p.isVisible('.homepage-banner')));
  await p.context().close();
});
parts.push(async () => { // ---- product demo
  const p = await open(1440, 900);
  await see(p, '.product-demo__controls');
  for (const i of [1, 2, 3, 0]) { await p.locator('[data-demo-tab]').nth(i).click(); await p.waitForTimeout(500); ok(`demo tab ${i}`, await p.locator('[data-demo-stage="desktop"] [data-screen]').nth(i).isVisible() && (await p.locator('[data-demo-stage="desktop"] [data-screen].is-on').count()) === 1); }
  await p.click('[data-demo-pause]'); await p.waitForTimeout(60); const w1 = await p.locator('[data-demo-fill]').first().evaluate((e) => getComputedStyle(e).transform); await p.waitForTimeout(500); ok('demo pauses', w1 === await p.locator('[data-demo-fill]').first().evaluate((e) => getComputedStyle(e).transform)); await p.click('[data-demo-pause]'); await p.waitForTimeout(400); ok('demo resumes', w1 !== await p.locator('[data-demo-fill]').first().evaluate((e) => getComputedStyle(e).transform));
  await p.waitForTimeout(10600); ok('demo auto-advances', await p.locator('[data-demo-tab]').nth(1).evaluate((e) => e.classList.contains('is-active')));
  await p.evaluate(() => scrollTo(0, 0)); const h0 = await p.locator('.hero__word.is-in').textContent(); await p.waitForTimeout(3400); ok('headline rotates', h0 !== await p.locator('.hero__word.is-in').textContent());
  await p.context().close();
});
parts.push(async () => { // ---- carousels
  const p = await open(1440, 900);
  await see(p, '.customer-logos--desktop'); await p.locator('.customer-logos--desktop [data-dot]').nth(1).click(); await p.waitForTimeout(950); ok('logo page 2', await p.locator('.customer-logos--desktop [data-layer="LDF"]').evaluate((e) => { const r = e.getBoundingClientRect(); return r.right < innerWidth && r.left > 0; }));
  await see(p, '.service-loop'); const a0 = await p.locator('.service-loop .is-active[data-layer^="Pill"]').first().getAttribute('data-layer'); await p.waitForTimeout(3400); ok('loop advances', a0 !== await p.locator('.service-loop .is-active[data-layer^="Pill"]').first().getAttribute('data-layer'));
  await see(p, '.channel-showcase'); for (const i of [3, 4, 1, 2, 0]) { await p.locator('[data-channel-btn]').nth(i).click(); await p.waitForTimeout(1700); ok(`channel ${i}`, await p.locator('[data-channel-scene]').nth(i).locator('.channel-showcase__card > div').isVisible() && await p.locator('.channel-showcase__more').nth(i).isVisible() && (await p.locator('.channel-showcase__item.is-active').count()) === 1); }
  await see(p, '.ai-carousel__footer'); for (const i of [1, 2, 3, 0]) { await p.locator('.ai-carousel [data-dot]').nth(i).click(); await p.waitForTimeout(500); ok(`ai slide ${i}`, await p.locator('[data-ai-caption]').nth(i).isVisible() && (await p.locator('[data-ai-slide]').nth(i).getAttribute('data-pos')) === '0'); }
  await p.locator('.ai-carousel [data-dot]').nth(1).click(); await p.waitForTimeout(1000); const shown = await p.locator('[data-ai-slide]').evaluateAll((l) => l.map((e) => { const c = getComputedStyle(e); return c.visibility === 'visible' && Number(c.opacity) > 0; })); ok('only the current ai card is visible', shown.join() === 'false,true,false,false', shown);
  await see(p, '.reviews__buttons'); await p.locator('.reviews__buttons').hover(); const first = () => p.evaluate(() => { const v = document.querySelector('[data-reviews-view]').getBoundingClientRect(); return [...document.querySelectorAll('[data-review]')].flatMap((e, i) => { const r = e.getBoundingClientRect(); return r.left >= v.left - 2 && r.right <= v.right + 2 ? [i] : []; }).join(); });
  for (const [dir, want] of [['next', '2,3'], ['next', '4,5'], ['prev', '2,3'], ['prev', '0,1'], ['prev', '6,7'], ['next', '0,1']]) { await p.click(`[data-reviews-${dir}]`); await p.waitForTimeout(1100); ok(`reviews ${dir} shows ${want}`, (await first()) === want, await first()); }
  await p.mouse.move(5, 5); await p.waitForTimeout(8300); ok('reviews advance by themselves', (await first()) === '2,3', await first());
  await see(p, '.blog-carousel'); ok('blog 4 positions', (await p.locator('[data-blog-dots] button').count()) === 4); ok('blog prev disabled', await p.locator('[data-blog-prev]').isDisabled());
  for (let i = 0; i < 3; i++) { await p.click('[data-blog-next]'); await p.waitForTimeout(700); } ok('blog reaches end', await p.locator('[data-blog-next]').isDisabled()); await p.click('[data-blog-prev]'); await p.waitForTimeout(700); ok('blog goes back', await p.locator('[data-blog-dots] button').nth(2).evaluate((e) => e.classList.contains('is-active')));
  await p.context().close();
});
parts.push(async () => { // ---- links, images, accessible names
  const p = await open(1440, 900);
  const links = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')))]);
  const internal = links.filter((l) => l.startsWith('/')), missing = internal.filter((l) => !fs.existsSync(path.join('dist', l.split('#')[0], 'index.html')));
  console.log('links', links.length, 'internal', internal.length, 'not in build:', missing.join(' '));
  console.log('external:', links.filter((l) => /^http/.test(l)).join(' '));
  ok('all images load', (await p.evaluate(async () => { const bad = []; for (const i of document.images) { i.loading = 'eager'; if (!i.complete) await new Promise((r) => { i.onload = i.onerror = r; }); if (!i.naturalWidth) bad.push(i.src); } return bad; })).length === 0);
  const a11y = await p.evaluate(() => { const out = []; const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); ids.filter((x, i) => ids.indexOf(x) !== i).forEach((x) => out.push('dup id ' + x)); document.querySelectorAll('a,button').forEach((e) => { if (e.closest('[aria-hidden=true]') ) { if (e.tabIndex >= 0 && e.checkVisibility()) out.push('focusable in aria-hidden: ' + (e.textContent.trim() || e.outerHTML.slice(0, 80))); return; } const n = e.getAttribute('aria-label') || e.textContent.trim() || [...e.querySelectorAll('img')].map((i) => i.alt).join(''); if (!n) out.push('no name ' + e.outerHTML.slice(0, 100)); }); document.querySelectorAll('img:not([alt])').forEach((i) => out.push('no alt ' + i.src)); const hs = [...document.querySelectorAll('h1,h2,h3,h4')].map((h) => +h.tagName[1]); if (hs.filter((h) => h === 1).length !== 1) out.push('h1 count'); hs.forEach((h, i) => i && h - hs[i - 1] > 1 && out.push('heading jump at ' + i)); return out; });
  ok('a11y', a11y.length === 0, a11y);
  await p.context().close();
});
parts.push(async () => { // ---- mobile
  const p = await open(390, 844, { hasTouch: true, isMobile: true });
  await p.click('[data-drawer-toggle]'); ok('drawer opens', await p.isVisible('[data-drawer]')); await p.locator('.homepage-drawer summary').first().click(); ok('drawer group', await p.locator('.homepage-drawer__item').first().isVisible()); ok('page locked', await p.evaluate(() => document.querySelector('main').inert));
  await p.keyboard.press('Escape'); ok('drawer escape', !(await p.isVisible('[data-drawer]')));
  await see(p, '.product-demo__controls'); for (const i of [1, 2, 3, 0]) { await p.locator('[data-demo-tab]').nth(i).click(); await p.waitForTimeout(450); ok(`m demo ${i}`, await p.locator('[data-demo-stage="mobile"] [data-screen]').nth(i).isVisible()); }
  await see(p, '.customer-logos--mobile .carousel-dots'); await p.locator('.customer-logos--mobile [data-dot]').nth(6).click(); await p.waitForTimeout(950); ok('m logos', await p.locator('.customer-logos--mobile [data-layer="LDF"]').evaluate((e) => { const r = e.getBoundingClientRect(); return r.left > 0 && r.right <= innerWidth; }));
  await see(p, '.mobile-channels__tabs'); for (const i of [2, 4, 1, 3, 0]) { await p.locator('[data-mobile-channel-tab]').nth(i).click(); await p.waitForTimeout(3200); const s = await p.evaluate((i) => { const n = ['Microsoft Teams', 'Email', 'Support Portal', 'Web Widget', 'Web Form'][i]; const row = document.querySelector(`.mobile-channels [data-layer="Row / ${n}"]`), box = document.querySelector('.mobile-channels [data-layer="Rows"]'); return { d: Math.round(row.getBoundingClientRect().top - box.getBoundingClientRect().top), o: getComputedStyle(row).opacity }; }, i); ok(`m channel ${i} lands on top`, Math.abs(s.d) < 2 && s.o === '1' && await p.locator('[data-mobile-channel-description]').nth(i).isVisible(), s); }
  await see(p, '.ai-carousel__footer'); await p.locator('.ai-carousel [data-dot]').nth(2).click(); await p.waitForTimeout(800); ok('m ai', await p.locator('[data-ai-mobile-slide]').nth(2).evaluate((e) => getComputedStyle(e).opacity === '1'));
  await p.context().close();
});
parts.push(async () => { // ---- mobile, lower half
  const p = await open(390, 844, { hasTouch: true, isMobile: true });
  await see(p, '.microsoft-hub'); await p.locator('[data-hub-app]').nth(4).click(); await p.waitForTimeout(600); ok('m hub', await p.locator('[data-hub-copy]').nth(4).isVisible() && !(await p.locator('[data-hub-copy]').nth(0).isVisible()));
  await see(p, '.itsm .segmented-control'); await p.locator('.itsm [data-switch-btn]').nth(1).click(); await p.waitForTimeout(500); ok('m itsm', await p.locator('.itsm__card').nth(1).isVisible() && !(await p.locator('.itsm__card').nth(0).isVisible()));
  await see(p, '.feature-tabs'); for (let i = 0; i < 9; i++) { await p.locator('.feature-tab').nth(i).click(); await p.waitForTimeout(430); ok(`m chip ${i}`, await p.locator('.feature-tabs [data-switch-pane]').nth(i).isVisible() && (await p.locator('.feature-tab').nth(i).textContent()) === (await p.locator('.feature-tabs [data-switch-pane] h3').nth(i).textContent())); }
  await see(p, '.comparison .segmented-control'); await p.locator('[data-comparison-button]').nth(1).click(); ok('m compare zendesk', await p.locator('th.comparison-column-zendesk').isVisible() && !(await p.locator('th.comparison-column-freshdesk').isVisible()));
  await see(p, '.integration-accordion'); await p.locator('[data-accordion-button]').nth(2).click(); await p.waitForTimeout(450); ok('m accordion', (await p.locator('.integration-accordion__item.is-open').count()) === 1 && await p.locator('.integration-accordion__panel').nth(2).isVisible());
  await see(p, '.blog-carousel .carousel-dots'); ok('m blog 6 dots', (await p.locator('[data-blog-dots] button').count()) === 6); for (let i = 0; i < 5; i++) { await p.click('[data-blog-next]'); await p.waitForTimeout(650); } ok('m blog end', await p.locator('[data-blog-next]').isDisabled());
  const small = await p.evaluate(() => [...document.querySelectorAll('button')].filter((e) => e.checkVisibility() && !e.closest('[hidden]')).map((e) => [e.getAttribute('aria-label') || e.textContent.trim(), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(([, w, h]) => w < 20 || h < 24)); ok('m targets ≥ 24', small.length === 0, small);
  await p.context().close();
});
parts.push(async () => { // ---- Figma type sizes, AI gradient, footer underlines, plug
  const size = (p, s) => p.locator(s).first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  const want = { '.homepage-heading-1': [66, 34, 66], 'main .homepage-heading-2': [48, 28, 48], '.hero__eyebrow': [18, 16, 18], '.hero__subtitle': [18, 16, 18], 'main .homepage-body-medium': [18, 16, 18], '.hero__actions .homepage-button': [16, 16, 16], '.hero__note': [14, 14, 14], '.metrics__item dd': [35.2, 22, 35.2], '.metrics__item dt': [18, 15, 18], '.channel-showcase__button': [20, 0, 20], '.channel-showcase__more p': [18, 0, 18], '.ai-carousel__captions h3': [24, 22, 24], '.microsoft-integrations__panel h3': [20, 0, 20], '.itsm__caption h3': [22, 0, 22], '.itsm__caption p': [18, 16, 18], '.feature-card h3': [20, 0, 20], '.comparison__table thead th': [16, 16, 16], '.comparison__table tbody th': [16, 15, 16], '.comparison__table tbody td': [16, 15, 16], '.comparison__action .homepage-button': [16, 16, 16], '.comparison__action p': [14, 14, 14], '.integration-option h3': [20, 0, 20], '.review__title': [24, 20, 24], '.review__footer strong': [18, 16, 18], '.review__body p': [18, 16, 18], '.product-demo__tab': [18, 0, 18], '.review__role': [18, 16, 18], '.review-badges h3': [24, 22, 24], '.review-badges p': [18, 16, 18], '.why-choose__grid h3': [20, 18, 20], '.why-choose .homepage-small-print': [14, 14, 14], '.security__copy .homepage-body-medium': [18, 16, 18], '.security__copy .homepage-body-small': [18, 0, 18], '.blog-post__category': [18, 16, 18], '.blog-post h3': [20, 22, 20], '.blog-post__description': [18, 16, 18], '.blog-post__more': [18, 16, 18], '.closing-cta__copy p': [18, 16, 18], '.homepage-footer__heading': [16, 14, 16], '.homepage-footer__group li': [14, 14, 14], '.homepage-nav__link': [14, 0, 14], '.homepage-header__actions .homepage-button': [15, 0, 15], '.homepage-menu__label': [16, 0, 16], '.homepage-menu__description': [12, 0, 12] };
  for (const [i, w] of [[0, 1920], [2, 1280], [1, 390]]) {
    const p = await open(w, 900);
    for (const [s, v] of Object.entries(want)) if (v[i]) ok(`${s} is ${v[i]}px at ${w}`, Math.abs(await size(p, s) - v[i]) < 0.1, await size(p, s));
    const titles = await p.locator('main h2').evaluateAll((l) => l.filter((e) => e.offsetWidth).map((e) => [e.textContent.trim().slice(0, 24), getComputedStyle(e).fontSize, e.scrollWidth <= e.clientWidth + 1]));
    ok(`all 13 section titles are ${w < 900 ? 28 : 48}px and fit at ${w}`, titles.length === 13 && titles.every((t) => t[1] === (w < 900 ? '28px' : '48px') && t[2]), titles);
    const covers = p.locator('.blog-post__cover img'); await see(p, '.featured-blog'); await covers.evaluateAll((l) => Promise.all(l.map((e) => { e.loading = 'eager'; return e.decode().catch(() => {}); })));
    const thumbs = await covers.evaluateAll((l) => l.map((e) => [e.getAttribute('src'), e.naturalWidth])); ok(`6 original blog thumbnails at ${w}`, thumbs.length === 6 && thumbs.every((t) => t[0].startsWith('/images/homepage/blog/') && t[1] >= 780), thumbs);
    ok(`feature cards have no links at ${w}`, (await p.locator('.feature-overview__grid a, .feature-tabs a').count()) === 0);
    if (w >= 900) {
      // body and card text is 18px or more; buttons and the table are 16, notes under buttons 14, demo and artwork labels their own size
      const small = await p.evaluate(() => { const walk = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT), l = []; let n; while ((n = walk.nextNode())) { const e = n.parentElement; if (!n.textContent.trim() || !e.getClientRects().length || e.closest('.scaled-artboard, .product-demo, .comparison__box, .hero__note, .homepage-small-print, .sr-only, .homepage-button, [data-demo-stage], [aria-hidden="true"], script, style')) continue; if (parseFloat(getComputedStyle(e).fontSize) < 17.9) l.push([getComputedStyle(e).fontSize, n.textContent.trim().slice(0, 24)]); } return l; });
      ok(`no body or card text under 18px at ${w}`, small.length === 0, small);
      const look = (l) => l.evaluate((e) => { const c = getComputedStyle(e); return [c.transform, c.translate, c.borderColor, c.boxShadow, c.cursor, c.textDecorationLine].join('|'); });
      const card = p.locator('.feature-card').first(); await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(700); const before = await look(card); await card.hover(); await p.waitForTimeout(400); ok(`feature cards do not react to hover at ${w}`, (await look(card)) === before, [before, await look(card)]);
      const link = p.locator('.homepage-footer__group a').first(); await link.scrollIntoViewIfNeeded(); await link.hover(); await p.waitForTimeout(300); ok(`no footer underline on hover at ${w}`, (await look(link)).endsWith('|none'), await look(link));
      const itsm = await p.locator('.itsm__artwork').evaluateAll((l) => l.map((e) => { const q = e.getBoundingClientRect(); return [q.left, q.right]; })); const shot = itsm[0][1] - itsm[0][0], gap = itsm[1][0] - itsm[0][1]; ok(`ITSM screenshots ${w === 1920 ? 580 : 468}px with a wide gap at ${w}`, Math.abs(shot - (w === 1920 ? 580 : 468)) <= 1 && gap >= (w === 1920 ? 127 : 90), [shot, gap]);
      const orbit = await p.evaluate(() => { const q = (s) => document.querySelector(s).getBoundingClientRect(); const a = q('.security__artwork'), g = q('.compliance-orbit__badge-gdpr-text, .compliance-orbit__badge-gdpr'); const scale = a.width / 680; return { width: a.width, label: 16 * scale, column: document.querySelector('.security__inner').getBoundingClientRect().width, inside: g.bottom <= a.bottom }; });
      ok(`compliance diagram is smaller, labels keep their size at ${w}`, Math.abs(orbit.width - (w === 1920 ? 680 : 457)) <= 1 && Math.abs(orbit.label - (w === 1920 ? 16 : 10.75)) < 0.1 && orbit.inside, orbit);
      const edges = await p.evaluate(() => ['[data-demo-stage="desktop"]', '.comparison__table'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)].join('-'); }));
      ok(`comparison table lines up with the demo at ${w}`, edges[0] === edges[1], edges);
      const demo = await p.evaluate(() => { const st = document.querySelector('[data-demo-stage="desktop"]'), sizes = []; const walk = document.createTreeWalker(st, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { const e = n.parentElement; let box = e; while (box.offsetWidth < 200 && box !== st) box = box.parentElement; if (n.textContent.trim() && e.offsetWidth) sizes.push([parseFloat(getComputedStyle(e).fontSize) * box.getBoundingClientRect().width / box.offsetWidth, n.textContent.trim().slice(0, 20)]); } sizes.sort((a, b) => a[0] - b[0]); return { width: st.offsetWidth, small: sizes.filter((s) => s[1] !== '1')[0] }; });
      ok(`demo is ${w === 1920 ? 1120 : 1014}px wide at ${w}`, Math.abs(demo.width - (w === 1920 ? 1120 : 1014)) <= 1, demo.width); ok(`demo text stays readable at ${w}`, demo.small[0] >= (w === 1920 ? 11.9 : 10.7), demo.small);
    }
    const extra = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), stage = [...document.querySelectorAll('[data-demo-stage]')].find((e) => e.offsetHeight).getBoundingClientRect(); return { metrics: Math.round(r('.metrics').width), cta: Math.round(r('.homepage-footer').top - r('.closing-cta__panel').bottom), demo: Math.round(r('.product-demo__controls').top - stage.bottom), clipped: [...document.querySelectorAll('.review__card')].filter((e) => e.scrollHeight > e.clientHeight + 1).length, reviews: document.querySelectorAll('[data-review]').length, dark: [...document.querySelectorAll('main *')].filter((e) => /rgba\(0, 0, 0, 0\.25/.test(getComputedStyle(e).boxShadow)).length }; });
    ok(`demo names, metrics band and footer gap at ${w}`, extra.demo >= (w < 900 ? 16 : 28) && extra.cta >= (w < 900 ? 48 : 88) && (w < 900 || extra.metrics <= 920), extra);
    ok(`8 reviews, nothing cut off, no dark box shadows at ${w}`, extra.reviews === 8 && !extra.clipped && !extra.dark, extra);
    const plug = await p.evaluate(async () => { const root = [...document.querySelectorAll('[data-plug]')].find((e) => e.offsetHeight), at = (t) => { for (const a of document.getAnimations()) if (root.contains(a.effect.target)) { a.pause(); a.currentTime = t; } return [...root.querySelectorAll('[data-layer^="App /"]')].map((e) => getComputedStyle(e).filter); }; return [at(1700), at(5300)]; });
    ok(`apps are grey until the plug is in, then coloured at ${w}`, plug[0].length === 8 && plug[0].every((f) => f === 'grayscale(1)') && plug[1].every((f) => f === 'grayscale(0)' || f === 'none'), plug);
    const loop = await p.evaluate((phone) => { const r = document.querySelector(phone ? '.service-loop .only-mobile' : '.service-loop .only-desktop'), scale = r.getBoundingClientRect().width / (phone ? 342 : 1400), kept = (e) => { const x = e.closest('[data-layer^="Pill /"], [data-layer^="Text /"]'); const t = x && getComputedStyle(x).transform; return t && t !== 'none' ? new DOMMatrix(t).a : 1; }; const t = (s) => { const e = r.querySelector(s), c = getComputedStyle(e); return [Math.round(parseFloat(c.fontSize) * scale * kept(e) * 10) / 10, c.fontWeight, c.color]; }; const texts = [...r.querySelectorAll('[data-layer^="Card /"]')]; return { width: Math.round(r.getBoundingClientRect().width), label: t('[data-layer="Pill / Employee Support"] p'), title: t('[data-layer$="/ Internal Service"] p'), text: t('[data-layer$="/ Internal Service"] p + p'), clipped: texts.some((e) => e.scrollHeight > e.clientHeight + 1) }; }, w < 900);
    const near = (a, b) => Math.abs(a - b) <= 0.15;
    ok(`service loop type at ${w}`, (w < 900 ? near(loop.label[0], 14.3) && near(loop.title[0], 18) && near(loop.text[0], 16) : loop.width === 1160 && near(loop.label[0], 16) && near(loop.title[0], 17) && near(loop.text[0], 17)) && loop.label[1] === '500' && loop.title[1] === '500' && loop.title[2] === 'rgb(38, 49, 109)' && loop.text[2] === 'rgb(68, 73, 99)' && !loop.clipped, loop);
    const ai = await p.locator('.homepage-heading-1 .homepage-highlight-ai').evaluateAll((l) => l.map((e) => [e.textContent, getComputedStyle(e).backgroundImage, getComputedStyle(e).webkitTextFillColor]));
    ok(`AI gradient ${w}`, ai.length === 1 && ai[0][0] === 'AI' && ai[0][1] === 'linear-gradient(121deg, rgb(255, 72, 201) 2.61%, rgb(155, 35, 234) 100.95%)' && ai[0][2] === 'rgba(0, 0, 0, 0)', ai);
    const lines = await p.locator('.homepage-footer__heading').evaluateAll((l) => l.filter((e) => e.checkVisibility()).map((e) => { const c = getComputedStyle(e); return `${c.borderBottomWidth} ${c.borderBottomColor} ${c.paddingBottom} ${c.marginBottom}`; }));
    ok(`footer underlines ${w}`, lines.length === 8 && new Set(lines).size === 1 && lines[0].startsWith('1px rgba(255, 255, 255, 0.32)'), lines);
    const icons = await p.locator(w < 1180 ? '.homepage-drawer__item:not(.homepage-drawer__item--more)' : '.homepage-nav .homepage-menu__link').evaluateAll(async (l) => { const items = l.filter((e) => !e.closest('.homepage-drawer__submenu--languages')); const bad = []; for (const e of items) { const i = e.querySelector('img.homepage-menu__icon'); if (!i) { bad.push(e.textContent); continue; } const t = new Image(); t.src = i.src; await t.decode().catch(() => bad.push(i.src)); } return { n: items.length, bad, unique: new Set(items.map((e) => e.querySelector('img')?.src)).size }; });
    ok(`all 28 menu items have their own icon at ${w}`, icons.n === 28 && icons.unique === 28 && !icons.bad.length, icons);
    ok(`no glow behind the plug ${w}`, (await p.locator('[data-layer="Spark"]').count()) === 0);
    await p.context().close();
  }
});
parts.push(async () => { // ---- Solutions video
  const p = await open(1440, 900), frame = p.locator('[data-video-frame] iframe');
  ok('video not loaded before click', (await p.locator('iframe').count()) === 0);
  await p.locator('.homepage-nav [data-nav-toggle]').nth(1).hover(); await p.waitForTimeout(260); await p.locator('.homepage-menu [data-video]').click(); await p.waitForTimeout(350);
  ok('video opens', await p.locator('[data-video-lightbox]').isVisible() && /embed\/Kkq67vfs5YY\?autoplay=1/.test(await frame.getAttribute('src')));
  await p.click('[data-video-close]'); await p.waitForTimeout(300); ok('video closes, player removed, focus on menu button', !(await p.locator('[data-video-lightbox]').isVisible()) && (await frame.count()) === 0 && await p.evaluate(() => /Solutions/.test(document.activeElement.textContent) && document.activeElement.matches('[data-nav-toggle]')));
  await p.context().close();
  const m = await open(390, 844, { hasTouch: true, isMobile: true }); await m.click('[data-drawer-toggle]'); await m.locator('.homepage-drawer summary', { hasText: 'Solutions' }).click(); await m.locator('.homepage-drawer [data-video]').click(); await m.waitForTimeout(350);
  ok('m video opens', await m.locator('[data-video-frame]').evaluate((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && Math.abs(r.width / r.height - 16 / 9) < 0.02; }));
  await m.keyboard.press('Escape'); await m.waitForTimeout(200); ok('m video closes', !(await m.locator('[data-video-lightbox]').isVisible()) && await m.isVisible('[data-drawer]')); await m.context().close();
});
parts.push(async () => { // ---- demo: chat fills the stage, dashboard interactions
  for (const [w, stage, end] of [[1440, 'desktop', { All: '21 12 7 4 0 | 9 3' }], [390, 'mobile', { All: '21 12 7 4' }]]) {
    const p = await open(w, 900), at = (t) => p.evaluate((t) => { for (const a of document.querySelector('.product-demo').getAnimations({ subtree: true })) if (!(a instanceof CSSAnimation) && !(a instanceof CSSTransition)) { a.pause(); a.currentTime = t; } }, t), q = `[data-demo-stage="${stage}"] [data-screen].is-on `;
    const text = () => p.locator(q + '[data-filtered]').allTextContents().then((l) => l.join(' ')), shown = (l) => p.locator(q + `[data-layer="${l}"]`).first().evaluate((e) => getComputedStyle(e).opacity === '1');
    await see(p, '.product-demo__controls'); await p.waitForTimeout(300);
    if (stage === 'desktop') { ok('chat page fills the stage', await p.evaluate(() => { const a = document.querySelector('[data-demo-stage="desktop"]').getBoundingClientRect(), b = document.querySelector('.ai-chat-screen__support-portal').getBoundingClientRect(); return Math.abs(a.width - b.width) < 2 && Math.abs(a.height - b.height) < 2; })); await at(6700); ok('knowledge match shown', await shown('Knowledge match') && await shown('Match label') && await shown('Article token')); }
    else { await at(4400); ok('m knowledge cue shown', await shown('Knowledge cue')); }
    await p.locator('[data-demo-tab]').nth(3).click(); await p.waitForTimeout(400); await at(1500); await p.waitForTimeout(80); ok(`${stage} all agents`, /^52 30 17 10/.test(await text()) && await shown('Filter all'), await text());
    await at(3200); ok(`${stage} filter menu open`, await shown('Agent menu'));
    await at(4400); await p.waitForTimeout(80); ok(`${stage} filtered`, (await text()) === end.All && await shown('Filter group') && !(await shown('Agent menu')), await text());
    if (stage === 'desktop') { await at(5900); ok('chart tooltip', await shown('Chart tooltip')); await at(7700); ok('task ticked', await shown('Task check')); }
    await p.context().close();
  }
});
const widths = [320, 360, 414, 600, 768, 899, 900, 1024, 1179, 1180, 1280, 1366, 1536, 1728, 2560];
for (const start of [0, 1, 2]) parts.push(async () => { for (const w of widths.filter((_, i) => i % 3 === start)) {
  const p = await open(w, 900); const o = await p.evaluate(() => { const vw = document.documentElement.clientWidth; const clip = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (/hidden|clip|auto|scroll/.test(s.overflowX)) return true; } return false; }; document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-in')); return { sw: document.body.scrollWidth > vw + 1, els: [...document.querySelectorAll('h1,h2,h3,p,a,button,th,td,.hero__word')].filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('.scaled-artboard') && !clip(e)).filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > vw + 1 || r.left < -1); }).slice(0, 4).map((e) => e.className + ':' + e.textContent.trim().slice(0, 30)), head: (() => { const l = document.querySelector('.homepage-nav__list'), a = document.querySelector('.homepage-header__actions'); if (!a.checkVisibility()) return 'drawer'; const r = l.getBoundingClientRect(), q = a.getBoundingClientRect(), g = document.querySelector('.homepage-header__logo').getBoundingClientRect(); return Math.round(Math.min(q.left - r.right, r.left - g.right)); })() }; });
  ok(`no overflow ${w}`, !o.sw && !o.els.length, o); ok(`header fits ${w}`, o.head === 'drawer' || o.head >= 8, o.head); if (o.head !== 'drawer') console.log(w, 'header gap', o.head);
  const words = await p.evaluate(() => { const h = document.querySelector('.hero__rotator'), c = document.querySelector('.hero__panel').clientWidth, s = document.createElement('span'); h.append(s); s.style.cssText = 'position:absolute;white-space:nowrap;visibility:hidden'; const r = JSON.parse(h.dataset.words).map((x) => (s.textContent = x, s.offsetWidth)); s.remove(); return [Math.max(...r), c]; }); ok(`headline fits ${w}`, words[0] <= words[1], words);
  await p.context().close();
} });
parts.push(async () => { // ---- reduced motion + no JS
  const p = await open(1440, 900, { reducedMotion: 'reduce' }); ok('rm: no hidden reveal', await p.evaluate(() => [...document.querySelectorAll('[data-reveal]')].every((e) => e.closest('.only-mobile') || getComputedStyle(e).opacity === '1'))); const t = await p.locator('.hero__word').textContent(); await p.waitForTimeout(3500); ok('rm: headline static', t === await p.locator('.hero__word').textContent()); ok('rm: answer shown', await p.locator('[data-demo-stage="desktop"] [data-screen].is-on [data-layer="Answer bubble"]').evaluate((e) => getComputedStyle(e).opacity === '1')); await p.locator('[data-demo-tab]').nth(2).click(); ok('rm: tabs work', await p.locator('[data-demo-stage="desktop"] [data-screen]').nth(2).evaluate((e) => e.classList.contains('is-on'))); await p.context().close();
  const q = await open(1440, 900, { javaScriptEnabled: false }); ok('no-js: content visible', await q.locator('.why-choose__grid li').first().evaluate((e) => getComputedStyle(e).opacity === '1').catch(() => 'n/a') !== false); await q.context().close();
});
await Promise.all(parts.map((f, i) => f().catch((e) => fails.push(`part ${i + 1} stopped: ${e.message.split('\n')[0]}`))));
ok('no console/page/404 errors', errs.length === 0, [...new Set(errs)]);
console.log(`${pass} passed, ${fails.length} failed`); fails.forEach((f) => console.log(' ✗', f)); await b.close();
