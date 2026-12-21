// Compares interactive header states, live vs local: each desktop mega menu on hover,
// the mobile menu and each of its sub-menus. The header is shared by every page, so
// this runs on one page (default: home).
//   node scripts/interaction-compare.mjs [--local http://localhost:4322] [path]
// Output: <VISUAL_DIR>/_interactions/<state>-{live,local,diff}.png
import fs from 'node:fs';
import { VISUAL_DIR, VISUAL_REPORT } from './lib/paths.mjs';
import path from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(VISUAL_DIR, '_interactions');
fs.mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
const li = args.indexOf('--local');
const LOCAL = li >= 0 ? args.splice(li, 2)[1] : 'http://localhost:4322';
const PAGE = args[0] || '/';
const BLOCK = /googletagmanager|google-analytics|doubleclick|cookieyes|clarity\.ms|snitcher|factors\.ai|apollo\.io|g2\.com|licdn|bing\.com|reddit|facebook|openai\.com|stats\.wp\.com/;
const FREEZE = `*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important;caret-color:transparent!important}`;

const DESKTOP_TRIGGERS = ['.displaypopup', '.showpopup', '.displayteams', '.triggerModal', '.customTriggerPopup', '.multilingual_switcher'];

async function states(base) {
  const shots = {};
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.route('**/*', (r) => (BLOCK.test(r.request().url()) ? r.abort() : r.continue()));
  const page = await context.newPage();
  await page.goto(base + PAGE, { waitUntil: 'load' });
  await page.addStyleTag({ content: FREEZE });
  await page.mouse.move(700, 600);
  await page.waitForTimeout(1500);
  for (const sel of DESKTOP_TRIGGERS) {
    const trigger = page.locator(sel).filter({ visible: true }).first();
    if (!(await trigger.count())) continue;
    await page.mouse.move(700, 700);
    await page.waitForTimeout(400);
    await trigger.hover();
    await page.waitForTimeout(800);
    shots[`desktop${sel.replace('.', '-')}`] = await page.screenshot();
  }
  await page.mouse.move(700, 700);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'load' });
  await page.addStyleTag({ content: FREEZE });
  await page.waitForTimeout(1200);
  await page.locator('.toggle-icon-button a').filter({ visible: true }).first().click();
  await page.waitForTimeout(800);
  shots['mobile-menu'] = await page.screenshot();
  const titles = page.locator('.mo-pop .elementor-tab-title, .mo-pop summary');
  for (let i = 0; i < (await titles.count()); i++) {
    const t = titles.nth(i);
    if (!(await t.isVisible())) continue;
    const label = (await t.innerText()).trim().replace(/\W+/g, '-').toLowerCase();
    await t.click();
    await page.waitForTimeout(900);
    shots[`mobile-menu-${label}`] = await page.screenshot();
  }
  await browser.close();
  return shots;
}

const live = await states('https://www.desk365.io');
const local = await states(LOCAL);
for (const name of new Set([...Object.keys(live), ...Object.keys(local)])) {
  if (!live[name] || !local[name]) {
    console.log(`${name}: only on ${live[name] ? 'live' : 'local'}`);
    continue;
  }
  const a = PNG.sync.read(live[name]);
  const b = PNG.sync.read(local[name]);
  const d = new PNG({ width: a.width, height: a.height });
  const n = pixelmatch(a.data, b.data, d.data, a.width, a.height, { threshold: 0.1 });
  fs.writeFileSync(path.join(OUT, `${name}-live.png`), live[name]);
  fs.writeFileSync(path.join(OUT, `${name}-local.png`), local[name]);
  fs.writeFileSync(path.join(OUT, `${name}-diff.png`), PNG.sync.write(d));
  console.log(`${name}: ${((n / (a.width * a.height)) * 100).toFixed(3)}%`);
}
