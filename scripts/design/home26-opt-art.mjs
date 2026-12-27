// Right-sizes the raster assets the Figma illustrations use (exports are up to 4096 px wide for
// ~150 px logos) to WebP at ≥3× display size, repoints the components, and removes unused files.
// Usage: node scripts/design/home26-opt-art.mjs   (run after home26-fig2html.mjs)
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
const wide = { 'b9157fc57ef6464e.png': 1000, 'd1bdac3111fc5dd5.png': 640 };
let before = 0, after = 0, pruned = 0;
for (const [dir, comps, css] of [['art', 'art', 'art'], ['demo', 'demo', 'demo-screens']]) {
	const A = `public/assets/home26/${dir}`;
	const files = [...fs.readdirSync(`src/components/home26/${comps}`).map((f) => `src/components/home26/${comps}/${f}`), `src/styles/home26/${css}.css`];
	const text = () => files.map((f) => fs.readFileSync(f, 'utf8')).join('');
	let all = text();
	for (const f of fs.readdirSync(A)) {
		const p = path.join(A, f), size = fs.statSync(p).size;
		if (!all.includes(f)) { if (!(f.endsWith('.webp'))) { fs.rmSync(p); pruned++; } else if (!all.includes(f)) { fs.rmSync(p); pruned++; } continue; }
		before += size;
		if (f.endsWith('.png')) {
			const out = p.replace(/png$/, 'webp');
			const meta = await sharp(p).metadata();
			await sharp(p).resize({ width: Math.min(meta.width, wide[f] || 480) }).webp({ quality: 88, alphaQuality: 95 }).toFile(out);
			fs.rmSync(p);
			for (const file of files) { const t = fs.readFileSync(file, 'utf8'); if (t.includes(f)) fs.writeFileSync(file, t.replaceAll(f, f.replace(/png$/, 'webp'))); }
			after += fs.statSync(out).size;
		} else after += size;
	}
	all = text();
}
console.log(`assets ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB, pruned ${pruned}`);
