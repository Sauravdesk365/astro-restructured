// Lists the vertical bands where a diff PNG (from visual-compare) has mismatching pixels.
//   node scripts/verify/diff-regions.mjs ~/Library/Caches/desk365-astro/visual/home/1440-diff.png
import fs from 'node:fs';
import { PNG } from 'pngjs';

const img = PNG.sync.read(fs.readFileSync(process.argv[2]));
const bands = [];
let start = -1;
let count = 0;
for (let y = 0; y < img.height; y++) {
  let n = 0;
  for (let x = 0; x < img.width; x++) {
    const i = (y * img.width + x) * 4;
    if (img.data[i] > 200 && img.data[i + 1] < 80 && img.data[i + 2] < 80) n++; // pixelmatch red
  }
  if (n > 0) {
    if (start < 0) (start = y), (count = 0);
    count += n;
  } else if (start >= 0) {
    if (y - start > 2 || count > 20) bands.push(`${start}-${y} (${count}px)`);
    start = -1;
  }
}
console.log(bands.slice(0, 40).join('\n') || 'no differences');
