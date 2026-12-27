// Mirrors the assets listed in _reference/assets.json into public/.
// CSS files are rewritten so their url() references point at local copies,
// and any newly discovered assets (fonts, background images) are fetched too.
//
// The desk365.io WAF bans an IP after >25 404s or 403s within a minute, so requests
// to that host are sequential and throttled, 404s are capped per rolling minute,
// and the run stops at the first 403 or 429.
import fs from 'node:fs';
import path from 'node:path';
import { assets, localAsset } from '../lib/assets.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const PUBLIC = path.join(ROOT, 'public');
const LIST = path.join(ROOT, '_reference/assets.json');
const MISSING = path.join(ROOT, '_reference/missing-assets.json');
const DELAY_MS = 600;
const MAX_404_PER_MIN = 10;

for (const [local, remote] of Object.entries(JSON.parse(fs.readFileSync(LIST, 'utf8')))) assets.set(local, remote);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const recent404 = [];
const missing = fs.existsSync(MISSING) ? JSON.parse(fs.readFileSync(MISSING, 'utf8')) : {};
let lastDesk365 = 0;

async function get(url) {
  const desk = new URL(url).host.endsWith('desk365.io');
  if (desk) {
    const wait = lastDesk365 + DELAY_MS - Date.now();
    if (wait > 0) await sleep(wait);
    while (recent404.length && Date.now() - recent404[0] > 60_000) recent404.shift();
    if (recent404.length >= MAX_404_PER_MIN) {
      const pause = 60_000 - (Date.now() - recent404[0]) + 1000;
      console.log(`  pausing ${Math.round(pause / 1000)}s (404 budget)`);
      await sleep(pause);
    }
    lastDesk365 = Date.now();
  }
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131 Safari/537.36' } });
  if (desk && res.status === 404) recent404.push(Date.now());
  if (res.status === 403 || res.status === 429) {
    console.error(`STOP: ${res.status} on ${url}`);
    process.exit(2);
  }
  return res;
}

// Rewrite url(...) references in a stylesheet, resolving them against its remote URL.
function localizeCss(css, remote) {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (all, q, ref) => {
    if (/^(data:|#)/.test(ref)) return all;
    const local = localAsset(ref, remote);
    return local ? `url(${q}${local}${q})` : all;
  });
}

const done = new Set();
let fetched = 0;
let pending;
do {
  pending = [...assets].filter(([local]) => !done.has(local));
  for (const [local, remote] of pending) {
    done.add(local);
    const file = path.join(PUBLIC, local);
    const isCss = local.endsWith('.css');
    if (missing[local]) continue;
    if (fs.existsSync(file)) {
      if (!isCss) continue;
      // A stored stylesheet is already localized; if it points at local files that are
      // missing (e.g. an interrupted run), download it again to re-register them.
      const refs = [...fs.readFileSync(file, 'utf8').matchAll(/url\(\s*['"]?(\/[^'")]+)/g)].map((m) => m[1].split(/[?#]/)[0]);
      if (refs.every((r) => fs.existsSync(path.join(PUBLIC, decodeURIComponent(r))) || missing[r])) continue;
    }
    const res = await get(remote);
    if (!res.ok) {
      missing[local] = { remote, status: res.status };
      console.log(`  ${res.status} ${remote}`);
      continue;
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (isCss) fs.writeFileSync(file, localizeCss(await res.text(), remote));
    else fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    if (++fetched % 50 === 0) console.log(`fetched ${fetched} (queue ${assets.size - done.size})`);
  }
} while (pending.length);

// Inline CSS extracted by the importer may reference assets too.
for (const dir of ['css/inline', 'css/elementor', 'css/fonts']) {
  const abs = path.join(PUBLIC, dir);
  if (!fs.existsSync(abs)) continue;
  for (const f of fs.readdirSync(abs)) {
    const file = path.join(abs, f);
    const css = fs.readFileSync(file, 'utf8');
    const out = localizeCss(css, 'https://www.desk365.io/' + dir + '/' + f);
    if (out !== css) fs.writeFileSync(file, out);
  }
}

fs.writeFileSync(LIST, JSON.stringify(Object.fromEntries([...assets].sort()), null, 1));
fs.writeFileSync(MISSING, JSON.stringify(missing, null, 1));
console.log(`done: fetched ${fetched}, total ${assets.size}, missing ${Object.keys(missing).length}`);
