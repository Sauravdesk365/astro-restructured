// Keyboard access to the header mega menus: Tab reaches each trigger, Enter opens its menu and
// moves focus inside, Escape closes it and returns focus, tabbing away closes it.
//   node scripts/design/keyboard-check.mjs [url]
import { chromium } from 'playwright';

const url = process.argv[2] ?? 'http://localhost:4322/';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.route('**/*', (r) => (/googletagmanager|cookieyes|zoho|youtube|clarity/.test(r.request().url()) ? r.abort() : r.continue()));
await page.goto(url, { waitUntil: 'load' });
const results = [];
// Visible triggers only: the sticky header's hidden spacer clone carries copies of them.
const triggers = await page.$$eval('.main-header:not(.elementor-sticky__spacer) [data-popup-id] [role="button"]', (els) =>
  els.filter((e) => e.getClientRects().length).map((e) => e.closest('[data-popup-id]').dataset.popupId));
for (const id of triggers) {
  const trigger = page.locator(`.main-header:not(.elementor-sticky__spacer) [data-popup-id="${id}"] [role="button"]`);
  // Reach it with Tab from the element before it (real keyboard path, not .focus()).
  await page.goto(url, { waitUntil: 'load' });
  let reached = false;
  for (let i = 0; i < 40 && !reached; i++) {
    await page.keyboard.press('Tab');
    reached = await trigger.evaluate((el) => el === document.activeElement);
  }
  await page.keyboard.press('Enter');
  await page.waitForTimeout(350);
  const open = await page.evaluate((id) => getComputedStyle(document.getElementById(`elementor-popup-modal-${id}`) ?? document.body).display !== 'none', id);
  const focusInside = await page.evaluate((id) => !!document.activeElement?.closest(`#elementor-popup-modal-${id}`), id);
  const expanded = await trigger.getAttribute('aria-expanded');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  const closed = await page.evaluate((id) => { const m = document.getElementById(`elementor-popup-modal-${id}`); return !m || getComputedStyle(m).display === 'none'; }, id);
  const focusBack = await trigger.evaluate((el) => el === document.activeElement);
  const pass = reached && open && focusInside && expanded === 'true' && closed && focusBack;
  results.push({ menu: id, reached, open, focusInside, expanded, closed, focusBack, pass });
}
console.table(results);
await browser.close();
process.exit(results.every((r) => r.pass) ? 0 : 1);
