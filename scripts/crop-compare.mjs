// Writes a side-by-side crop (live | local) of a band of a visual-compare result.
//   node scripts/crop-compare.mjs <slug> <width> <y0> <y1> <out.png>
import fs from 'node:fs';
import { VISUAL_DIR, VISUAL_REPORT } from './lib/paths.mjs';
import path from 'node:path';
import { PNG } from 'pngjs';

const [slug, width, y0s, y1s, out] = process.argv.slice(2);
const dir = path.join(VISUAL_DIR, slug);
const load = (n) => PNG.sync.read(fs.readFileSync(path.join(dir, `${width}-${n}.png`)));
const live = load('live');
const local = load('local');
const y0 = +y0s;
const y1 = Math.min(+y1s, live.height, local.height);
const h = y1 - y0;
const gap = 10;
const res = new PNG({ width: live.width + gap + local.width, height: h });
res.data.fill(255);
for (const [img, xOff] of [[live, 0], [local, live.width + gap]]) {
  for (let y = 0; y < h; y++) img.data.copy(res.data, ((y * res.width) + xOff) * 4, ((y0 + y) * img.width) * 4, ((y0 + y) * img.width + img.width) * 4);
}
fs.writeFileSync(out, PNG.sync.write(res));
