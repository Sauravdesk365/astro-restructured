// Page preparation shared by the screenshot tools (visual-compare, regression-compare):
// third-party blocking, animation freezing and a deterministic settle sequence.

export const BLOCK = /googletagmanager|google-analytics|doubleclick|googleadservices|cookieyes|clarity\.ms|snitcher|factors\.ai|apollo\.io|g2\.com|licdn|bing\.com|redditstatic|reddit\.com|facebook|openai\.com|stats\.wp\.com|pixel\.wp\.com|hotjar|zohopublic|salesiq/;

export const FREEZE = `*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important;caret-color:transparent!important}`;

// Timers run on Playwright's fake clock (installed before navigation) and advance well
// under a second in total, so rotating text, carousels, rotators and counters are compared
// in their initial state on both sites. Timed behaviour is covered by functional checks.
export async function settle(page) {
  // WP Rocket delays some scripts until user interaction; trigger it on both sites.
  await page.mouse.move(5, 5);
  await page.mouse.move(10, 10);
  // Let delayed scripts load in real time while the clock barely moves, so timers
  // start at the same fake time on both sites.
  for (let i = 0; i < 20; i++) {
    await page.clock.runFor(20);
    await page.waitForTimeout(100);
  }
  await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {});
  // Scroll through the page so scroll-triggered states initialise.
  // A fixed number of steps keeps the fake-time sequence identical on both sites.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let i = 0; i <= 30; i++) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), (height * i) / 30);
    await page.waitForTimeout(60);
    await page.clock.runFor(5);
  }
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(300);
  await page.clock.runFor(100);
  await page.evaluate(() => {
    // Full-page captures don't scroll, so make sure every image is actually loaded.
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
    // WP Rocket lazy images on the live site.
    document.querySelectorAll('img[data-lazy-src]').forEach((img) => {
      img.src = img.dataset.lazySrc;
      if (img.dataset.lazySrcset) img.srcset = img.dataset.lazySrcset;
      if (img.dataset.lazySizes) img.sizes = img.dataset.lazySizes;
    });
    document.querySelectorAll('.elementor-popup-modal').forEach((m) => (m.style.display = 'none'));
    // The theme sets scroll-behavior:smooth, which can't progress on a paused clock.
    window.scrollTo({ top: 0, behavior: 'instant' });
    // Full-page captures stitch the page while position:fixed elements stay put, painting
    // the sticky header mid-page. Put sticky elements back in normal flow (and drop their
    // spacers) on both sites; a stylesheet rule, because Elementor's sticky script rewrites
    // inline styles on resize.
    const pin = document.createElement('style');
    pin.textContent = '.elementor-location-header .elementor-sticky--active{position:relative!important;top:auto!important}.elementor-location-header .elementor-sticky__spacer{display:none!important}';
    document.head.appendChild(pin);
  });
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 6000 }).catch(() => {});
  // Let animation-frame/throttled scroll handlers (e.g. Elementor sticky) settle at the top.
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
  await page.clock.runFor(250);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 3000 }).catch(() => {});
  // `complete` doesn't mean decoded: large images (decoding="async") can still be blank when
  // the screenshot is taken.
  // (The page's own timers run on the paused fake clock, so the timeout lives out here.)
  const decoded = page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {})))).catch(() => {});
  await Promise.race([decoded, new Promise((r) => setTimeout(r, 5000))]);
  await page.waitForTimeout(200);
}

// Chromium's first full-page capture can paint large, freshly decoded images blank (the page
// is re-laid out at its full height for the capture); a warm-up capture avoids it.
export async function fullPageScreenshot(page, file) {
  await page.screenshot({ fullPage: true });
  await page.screenshot({ fullPage: true, path: file });
}
