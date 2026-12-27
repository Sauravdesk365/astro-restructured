// Half-scale grid of PNGs for quick overview: node scripts/design/grid.mjs <out.png> <cols> <files...>
import { PNG } from 'pngjs';
import { readFileSync, writeFileSync } from 'node:fs';

const [out, cols, ...files] = process.argv.slice(2);
const half = (p) => {
  const o = new PNG({ width: p.width >> 1, height: p.height >> 1 });
  for (let y = 0; y < o.height; y++) for (let x = 0; x < o.width; x++) for (let c = 0; c < 4; c++) {
    const i = (a, b) => p.data[((b * p.width + a) << 2) + c];
    o.data[((y * o.width + x) << 2) + c] = (i(2 * x, 2 * y) + i(2 * x + 1, 2 * y) + i(2 * x, 2 * y + 1) + i(2 * x + 1, 2 * y + 1)) >> 2;
  }
  return o;
};
const imgs = files.map((f) => half(PNG.sync.read(readFileSync(f))));
const cw = Math.max(...imgs.map((i) => i.width)), gap = 16, rows = Math.ceil(imgs.length / cols);
const rh = [...Array(rows)].map((_, r) => Math.max(...imgs.slice(r * cols, r * cols + +cols).map((i) => i.height)));
const outPng = new PNG({ width: cols * (cw + gap), height: rh.reduce((a, b) => a + b + gap, 0) });
outPng.data.fill(0x88);
imgs.forEach((img, k) => {
  const r = Math.floor(k / cols), c = k % cols;
  PNG.bitblt(img, outPng, 0, 0, img.width, img.height, c * (cw + gap), rh.slice(0, r).reduce((a, b) => a + b + gap, 0));
});
writeFileSync(out, PNG.sync.write(outPng));
