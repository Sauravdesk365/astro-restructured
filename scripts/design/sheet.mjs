// Stitch a mobile/tablet page's segments into contact sheets: node scripts/design/sheet.mjs <dir> <slug> <width> [perColumn] [columns]
import { PNG } from 'pngjs';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const [dir, slug, w, perCol = 4, cols = 4] = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.startsWith(`${slug}-${w}-`) && /-\d\d\.png$/.test(f)).sort();
const segs = files.map((f) => PNG.sync.read(readFileSync(`${dir}/${f}`)));
const columns = [];
for (let i = 0; i < segs.length; i += +perCol) columns.push(segs.slice(i, i + +perCol));
for (let s = 0; s * cols < columns.length; s++) {
  const group = columns.slice(s * cols, s * cols + +cols);
  const cw = segs[0].width, gap = 24;
  const H = Math.max(...group.map((c) => c.reduce((h, p) => h + p.height, 0)));
  const out = new PNG({ width: group.length * (cw + gap), height: H });
  out.data.fill(0x99);
  group.forEach((col, ci) => { let y = 0; for (const p of col) { PNG.bitblt(p, out, 0, 0, p.width, p.height, ci * (cw + gap), y); y += p.height; } });
  writeFileSync(`${dir}/sheet-${slug}-${w}-${s}.png`, PNG.sync.write(out));
  console.log(`${dir}/sheet-${slug}-${w}-${s}.png`);
}
