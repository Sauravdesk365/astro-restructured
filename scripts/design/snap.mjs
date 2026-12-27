// Viewport screenshot with motion enabled (after animations settle), optionally after hovering/
// scrolling: node scripts/design/snap.mjs <url> <out.png> [width] [scrollY] [hoverSelector]
import { chromium } from 'playwright';
const [url, out, width = 1440, scrollY = 0, hover] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +width, height: +width > 1000 ? 900 : 844 } });
await p.route('**/*', (r) => (/googletagmanager|cookieyes|zoho|youtube|clarity/.test(r.request().url()) ? r.abort() : r.continue()));
await p.goto(url, { waitUntil: 'load' });
if (+scrollY) { await p.mouse.wheel(0, +scrollY); }
await p.waitForTimeout(2600);
if (hover) { await p.hover(hover); await p.waitForTimeout(500); }
await p.screenshot({ path: out });
await b.close();
