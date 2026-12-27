// Figma get_design_context (React + Tailwind) → static HTML + generated CSS.
// usage: node _audit/tools/fig2html.mjs <spec.json>
// spec: { prefix, css, assetsDir, assetsUrl, items: [{ src, out, component?, props? }] }
//   src        file holding the generated code (text of the get_design_context response)
//   out        .astro (or .html) file to write the markup to
//   component  function to render (default: the default export, else the first function)
//   props      props passed to it (for component-set variants)
// Every element's Tailwind classes are compiled to CSS declarations; identical declaration
// sets share one class (`${prefix}N`). data-name is kept as data-n (animation hooks).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ts from 'typescript';

const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const rules = new Map(); // decl string → class
const downloads = new Map();
const unknown = new Set();

const px = (v) => v.replace(/_/g, ' ');
const val = (v) => px(v).replace(/var\(--[^,]+,\s*([^)]+)\)/g, '$1').replace(/calc\(([^)]*)\)/g, (_, e) => `calc(${e.replace(/([\d%a-z])\s*([+-])\s*(?=[\d.])/g, '$1 $2 ')})`);
const colorish = (v) => /^(#|rgb|hsl|var\(|color:|white|black|transparent)/.test(v);

function tw(c) {
	const fixed = {
		absolute: 'position:absolute', relative: 'position:relative', block: 'display:block', contents: 'display:contents',
		flex: 'display:flex', 'inline-flex': 'display:inline-flex', grid: 'display:grid', hidden: 'display:none',
		'flex-col': 'flex-direction:column', 'flex-row': 'flex-direction:row', 'flex-wrap': 'flex-wrap:wrap',
		'items-center': 'align-items:center', 'items-start': 'align-items:flex-start', 'items-end': 'align-items:flex-end', 'items-stretch': 'align-items:stretch',
		'justify-between': 'justify-content:space-between', 'justify-center': 'justify-content:center', 'justify-start': 'justify-content:flex-start', 'justify-end': 'justify-content:flex-end',
		'content-stretch': 'align-content:stretch', 'self-stretch': 'align-self:stretch', 'self-center': 'align-self:center',
		'shrink-0': 'flex-shrink:0', 'grow': 'flex-grow:1', 'flex-none': 'flex:none',
		'overflow-clip': 'overflow:clip', 'overflow-hidden': 'overflow:hidden', 'overflow-visible': 'overflow:visible',
		'max-w-none': 'max-width:none', 'whitespace-nowrap': 'white-space:nowrap', 'whitespace-pre': 'white-space:pre', 'whitespace-pre-wrap': 'white-space:pre-wrap',
		'text-center': 'text-align:center', 'text-left': 'text-align:left', 'text-right': 'text-align:right', 'text-nowrap': 'text-wrap:nowrap',
		'size-full': 'width:100%;height:100%', 'w-full': 'width:100%', 'h-full': 'height:100%', 'min-w-px': 'min-width:1px', 'min-h-px': 'min-height:1px', 'min-w-full': 'min-width:100%',
		'inset-0': 'inset:0', 'left-0': 'left:0', 'top-0': 'top:0', 'right-0': 'right:0', 'bottom-0': 'bottom:0',
		'left-1/2': 'left:50%', 'right-1/2': 'right:50%', 'bottom-1/2': 'bottom:50%', 'bg-clip-text': '-webkit-background-clip:text;background-clip:text', 'top-1/2': 'top:50%',
		'font-thin': 'font-weight:100', 'font-light': 'font-weight:300', 'font-normal': 'font-weight:400', 'font-medium': 'font-weight:500', 'font-semibold': 'font-weight:600', 'font-bold': 'font-weight:700', 'font-extrabold': 'font-weight:800', 'font-black': 'font-weight:900',
		'text-white': 'color:#fff', 'text-black': 'color:#000', 'bg-white': 'background-color:#fff', 'bg-black': 'background-color:#000',
		'border': 'border-width:1px', 'border-solid': 'border-style:solid', 'border-dashed': 'border-style:dashed', 'border-t': 'border-top-width:1px', 'border-b': 'border-bottom-width:1px', 'border-l': 'border-left-width:1px', 'border-r': 'border-right-width:1px',
		'rounded-full': 'border-radius:9999px', 'cursor-pointer': 'cursor:pointer', 'pointer-events-none': 'pointer-events:none',
		'object-cover': 'object-fit:cover', 'object-contain': 'object-fit:contain', 'object-bottom': 'object-position:bottom',
		'mask-alpha': '-webkit-mask-source-type:alpha;mask-mode:alpha', 'mask-intersect': '-webkit-mask-composite:source-in;mask-composite:intersect', 'mask-no-clip': '-webkit-mask-clip:no-clip;mask-clip:no-clip', 'mask-no-repeat': '-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat',
		'underline': 'text-decoration-line:underline', 'line-through': 'text-decoration-line:line-through', 'decoration-solid': 'text-decoration-style:solid', 'not-italic': 'font-style:normal', 'italic': 'font-style:italic', 'uppercase': 'text-transform:uppercase',
		'mb-0': 'margin-bottom:0', 'ms-[18px]': 'margin-inline-start:18px', 'list-disc': 'list-style:disc', 'opacity-0': 'opacity:0', 'z-10': 'z-index:10',
		'border-white': 'border-color:#fff', 'border-transparent': 'border-color:transparent', 'rotate-180': 'R:180deg', 'rotate-90': 'R:90deg', '-rotate-90': 'R:-90deg',
		'decoration-from-font': 'text-decoration-thickness:from-font', 'h-0': 'height:0', 'h-px': 'height:1px', 'w-px': 'width:1px', 'top-px': 'top:1px', 'left-px': 'left:1px', 'bottom-px': 'bottom:1px', 'right-px': 'right:1px', 'w-0': 'width:0', 'flex-1': 'flex:1 1 0%', 'leading-none': 'line-height:1',
		'-rotate-45': 'R:-45deg', 'rotate-45': 'R:45deg', 'content-start': 'align-content:flex-start', 'mix-blend-darken': 'mix-blend-mode:darken', 'mix-blend-multiply': 'mix-blend-mode:multiply',
		'col-1': 'grid-column:1', 'row-1': 'grid-row:1', 'inline-grid': 'display:inline-grid', 'place-items-start': 'place-items:start', 'mt-0': 'margin-top:0', 'ml-0': 'margin-left:0', 'gap-px': 'gap:1px',
		'overflow-x-auto': 'overflow-x:auto', 'overflow-y-clip': 'overflow-y:clip', 'overflow-x-clip': 'overflow-x:clip',
		'-translate-x-1/2': 'TX:-50%', '-translate-y-1/2': 'TY:-50%', 'translate-x-1/2': 'TX:50%', '-scale-y-100': 'SY:-1', '-scale-x-100': 'SX:-1',
	};
	if (fixed[c]) return fixed[c];
	let m;
	if ((m = c.match(/^\[([a-z-]+):(.+)\]$/))) return `${m[1]}:${px(m[2])}`;
	if ((m = c.match(/^font-\['(.+?)(?::(.+))?'\]$/))) {
		const fam = m[1].replace(/_/g, ' ');
		const st = (m[2] || '').toLowerCase();
		let d = `font-family:'${fam}',Roboto,sans-serif`;
		if (st.includes('italic')) d += ';font-style:italic';
		return d;
	}
	if ((m = c.match(/^([a-z-]+?)-\[(.+)\]$/))) {
		const [, k, raw] = m;
		const v = val(raw);
		const map = {
			w: 'width', h: 'height', left: 'left', top: 'top', right: 'right', bottom: 'bottom', inset: 'inset',
			gap: 'gap', 'gap-x': 'column-gap', 'gap-y': 'row-gap', p: 'padding', px: 'padding-inline', py: 'padding-block', pt: 'padding-top', pb: 'padding-bottom', pl: 'padding-left', pr: 'padding-right',
			m: 'margin', mt: 'margin-top', mb: 'margin-bottom', ml: 'margin-left', mr: 'margin-right', mx: 'margin-inline', my: 'margin-block',
			leading: 'line-height', tracking: 'letter-spacing', rounded: 'border-radius', 'rounded-tl': 'border-top-left-radius', 'rounded-tr': 'border-top-right-radius', 'rounded-bl': 'border-bottom-left-radius', 'rounded-br': 'border-bottom-right-radius',
			'rounded-t': 'border-top-left-radius:V;border-top-right-radius', 'rounded-b': 'border-bottom-left-radius:V;border-bottom-right-radius', 'rounded-l': 'border-top-left-radius:V;border-bottom-left-radius', 'rounded-r': 'border-top-right-radius:V;border-bottom-right-radius',
			'max-w': 'max-width', 'min-w': 'min-width', 'max-h': 'max-height', 'min-h': 'min-height', opacity: 'opacity', z: 'z-index', shadow: 'box-shadow', flex: 'flex', basis: 'flex-basis',
			'mask-position': '-webkit-mask-position:V;mask-position', 'mask-size': '-webkit-mask-size:V;mask-size', 'blur': 'filter', 'backdrop-blur': 'backdrop-filter',
			'border-t': 'border-top-width', 'border-b': 'border-bottom-width', 'border-l': 'border-left-width', 'border-r': 'border-right-width', 'border-x': 'border-inline-width', 'border-y': 'border-block-width',
			rotate: 'R', 'translate-x': 'TX', 'translate-y': 'TY', '-translate-x': 'TXN', '-translate-y': 'TYN', size: 'width:V;height',
		};
		if (k === 'blur') return `filter:blur(${v})`;
		if (k === 'backdrop-blur') return `backdrop-filter:blur(${v});-webkit-backdrop-filter:blur(${v})`;
		if (k === 'grid-cols') return `grid-template-columns:${v}`;
		if (k === 'grid-rows') return `grid-template-rows:${v}`;
		if (k === 'skew-x') return `transform:skewX(${v})`;
		if (k === 'drop-shadow') return `filter:drop-shadow(${v})`;
		if (k === 'aspect') return `aspect-ratio:${v}`;
		if (k === 'tracking' && v.endsWith('%')) return `letter-spacing:${parseFloat(v) / 100}em`;
		if (k === 'size') return `width:${v};height:${v}`;
		if (k === 'text') {
			if (raw.startsWith('length:')) return `font-size:${val(raw.slice(7))}`;
			if (raw.startsWith('color:')) return `color:${val(raw.slice(6))}`;
			return colorish(v) ? `color:${v}` : `font-size:${v}`;
		}
		if (k === 'bg') {
			if (/^(linear|radial|conic)-gradient|^url/.test(v)) return `background-image:${v}`;
			return `background-color:${v.replace(/^color:/, '')}`;
		}
		if (k === 'border') return colorish(v) ? `border-color:${v.replace(/^color:/, '')}` : `border-width:${v}`;
		if (['border-t', 'border-b', 'border-l', 'border-r'].includes(k) && colorish(v)) return `${map[k].replace('-width', '-color')}:${v}`;
		if (k === 'opacity' && !v.includes('.') && Number(v) > 1) return `opacity:${Number(v) / 100}`;
		const prop = map[k];
		if (!prop) return null;
		if (prop.includes(':V;')) return prop.replace(/:V;/g, `:${v};`) + `:${v}`;
		if (prop === 'R') return `R:${v}`;
		if (prop === 'TX' || prop === 'TY') return `${prop}:${v}`;
		if (prop === 'TXN' || prop === 'TYN') return `${prop.slice(0, 2)}:-${v}`;
		return `${prop}:${v}`;
	}
	if ((m = c.match(/^border-t-(\d)$|^border-b-(\d)$/))) return c.startsWith('border-t') ? `border-top-width:${m[1]}px` : `border-bottom-width:${m[2]}px`;
	if ((m = c.match(/^opacity-(\d+)$/))) return `opacity:${Number(m[1]) / 100}`;
	return null;
}

function decls(className = '', style = {}) {
	const out = [];
	const cl = className.split(/\s+/);
	if (cl.includes('border-solid') && !cl.includes('border') && !cl.some((c) => /^border-\[[\d.]+px\]$/.test(c))) out.push('border-width:0');
	let tx = null, ty = null, rot = null, sx = null, sy = null;
	const grad = {};
	for (const c of className.split(/\s+/).filter(Boolean)) {
		const g = c.match(/^(from|via|to)-(?:\[(.+)\]|(white|black|transparent)|(1\/2))$/) || c.match(/^bg-gradient-to-(r|l|t|b)$/);
		if (g && c.startsWith('bg-')) { grad.dir = { r: 'to right', l: 'to left', t: 'to top', b: 'to bottom' }[g[1]]; continue; }
		if (g) { if (g[4]) grad[g[1] + 'P'] = '50%'; else if (/%$/.test(g[2] || '')) grad[g[1] + 'P'] = g[2]; else grad[g[1]] = g[3] || val(g[2]); continue; }
		const d = tw(c);
		if (d === null) { unknown.add(c); continue; }
		for (const part of d.split(';')) {
			const [k, ...r] = part.split(':');
			const v = r.join(':');
			if (k === 'TX') tx = v; else if (k === 'TY') ty = v; else if (k === 'R') rot = v; else if (k === 'SX') sx = v; else if (k === 'SY') sy = v;
			else out.push(`${k}:${v}`);
		}
	}
	if (grad.dir) out.push(`background-image:linear-gradient(${[grad.dir, ...['from', 'via', 'to'].filter((k) => grad[k]).map((k) => grad[k] + (grad[k + 'P'] ? ' ' + grad[k + 'P'] : ''))].join(',')})`);
	if (tx || ty) out.push(`translate:${tx || 0} ${ty || 0}`);
	if (rot) out.push(`rotate:${rot}`);
	if (sx || sy) out.push(`scale:${sx || 1} ${sy || 1}`);
	for (const [k, v] of Object.entries(style || {})) {
		if (k === 'fontVariationSettings') continue;
		const prop = k.replace(/[A-Z]/g, (x) => '-' + x.toLowerCase());
		out.push(`${prop}:${v}`);
		if (prop === 'mask-image') out.push(`-webkit-mask-image:${v}`);
	}
	// later declarations win, as in Tailwind's generated order for these utilities
	const seen = new Map();
	for (const d of out) seen.set(d.slice(0, d.indexOf(':')), d);
	return [...seen.values()].join(';');
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\{/g, '&#123;').replace(/\}/g, '&#125;');
const VOID = new Set(['img', 'br', 'hr', 'input']);
class Raw { constructor(s) { this.s = s; } }
const Frag = Symbol('frag');
let pick = null, picked = null, links = false, labels = [];
function flat(ch) {
	if (ch == null || ch === false || ch === true) return '';
	if (Array.isArray(ch)) return ch.map(flat).join('');
	if (ch instanceof Raw) return ch.s;
	// Figma breaks long URLs after a slash; browsers need a hint
	return esc(ch).replace(/((?:https:\/\/)?rtxsolutions\.com\/[a-z/]+)/g, (u) => u.replace(/(\/+)/g, '$1<wbr>'));
}
function h(tag, props, ...children) {
	props = props || {};
	if (tag === Frag) return new Raw(flat(children));
	if (typeof tag === 'function') return tag({ ...props, children: children.length > 1 ? children : children[0] });
	let attrs = '';
	const isLink = tag === 'a';
	// illustrations are decorative: buttons and links inside them are plain elements unless the spec asks for links
	if (tag === 'button' || (isLink && !links)) tag = 'div';
	const label = links && props['data-name'] && labels.includes(props['data-name']);
	if (label) attrs += tag === 'a' ? ` aria-label="${esc(props['data-name'])}: read the case study"` : ` role="img" aria-label="${esc(props['data-name'])}"`;
	const d = decls(props.className, props.style);
	if (d) {
		if (!rules.has(d)) rules.set(d, `${spec.prefix}${rules.size}`);
		attrs += ` class="${rules.get(d)}"`;
	}
	for (const [k, v] of Object.entries(props)) {
		if (['className', 'style', 'children', 'key', 'id'].includes(k) || k === 'data-node-id' || v == null || v === false) continue;
		if (k === 'data-name') { attrs += ` data-n="${esc(v)}"`; continue; }
		let vv = v;
		if (k === 'href') vv = String(v).replace(/^https:\/\/www\.desk365\.io/, '');
		if (k === 'target' || k === 'rel' || k === 'type' || (tag !== 'a' && k === 'href')) continue;
		if (k === 'href' && vv.startsWith('/') && !/[/#?]$/.test(vv)) vv += '/';
		attrs += v === true ? ` ${k}` : ` ${k}="${esc(vv)}"`;
	}
	if (tag === 'img') attrs += ' loading="lazy" decoding="async"';
	if (VOID.has(tag)) return new Raw(`<${tag}${attrs}>`);
	if (props['data-name'] === 'Typing dots') children = [new Raw('<i></i><i></i><i></i>')]; // animated in CSS
	const out = new Raw(`<${tag}${attrs}>${flat(children)}</${tag}>`);
	if (pick && !picked && (props['data-name'] === pick || props['data-node-id'] === pick)) picked = out;
	return out;
}

for (const item of spec.items) {
	let src = fs.readFileSync(item.src, 'utf8');
	if (src.trim().startsWith('[')) src = JSON.parse(src)[0].text;
	// assets: point every const at a local file named by its content hash
	src = src.replace(/const assetPathPrefix = "([^"]+)";/, (_, p) => `const assetPathPrefix = "${p}";`);
	const prefix = (src.match(/const assetPathPrefix = "([^"]+)";/) || [])[1];
	src = src.replace(/`\$\{assetPathPrefix\}\/([^`]+)`/g, (_, file) => {
		downloads.set(file, `${prefix}/${file}`);
		return JSON.stringify(`${spec.assetsUrl}/${file}`);
	});
	src = src.replace(/font-\["([^"\]]+)"\]/g, "font-['$1']").replace(/^export default function /m, 'function ');
	const fns = [...src.matchAll(/^function (\w+)/gm)].map((m) => m[1]);
	const main = item.component || (src.match(/^export default function (\w+)/m) || [])[1] || fns[fns.length - 1];
	const js = ts.transpileModule(src, { compilerOptions: { jsx: ts.JsxEmit.React, jsxFactory: 'h', jsxFragmentFactory: 'Frag', target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None } }).outputText;
	const render = new Function('h', 'Frag', 'props', `${js}\nreturn ${main}(props);`);
	pick = item.pick || null; picked = null; links = !!item.links; labels = item.labels || [];
	let html = flat(render(h, Frag, item.props || {}));
	if (pick) { if (!picked) throw new Error(`pick not found: ${pick}`); html = picked.s; }
	fs.mkdirSync(path.dirname(item.out), { recursive: true });
	const header = item.out.endsWith('.astro') ? `---\n// Generated by _audit/tools/fig2html.mjs from Figma ${item.node || ''} — do not hand-edit; regenerate.\n---\n` : '';
	fs.writeFileSync(item.out, header + html + '\n');
	if (!spec.quiet) console.log(`${item.out}: ${html.length} bytes`);
}

let css = `/* Generated by _audit/tools/fig2html.mjs — Figma screens compiled from get_design_context. Do not hand-edit. */\n`;
const used = spec.items.map((i) => fs.readFileSync(i.out, 'utf8')).join('');
const usedClasses = new Set([...used.matchAll(/class="([^"]+)"/g)].map((m) => m[1]));
for (const [d, c] of rules) if (usedClasses.has(c)) css += `.${c}{${d}}\n`;
fs.writeFileSync(spec.css, css);
console.log(`${spec.css}: ${rules.size} rules`);

fs.mkdirSync(spec.assetsDir, { recursive: true });
const emitted = css + spec.items.map((i) => fs.readFileSync(i.out, 'utf8')).join('');
for (const [file, url] of downloads) {
	if (!emitted.includes(file)) continue;
	const out = path.join(spec.assetsDir, file);
	if (fs.existsSync(out) && fs.statSync(out).size > 0) continue;
	try { execFileSync('curl', ['-sfL', '--retry', '4', '--retry-all-errors', '--max-time', '60', '-o', out, url]); } catch { console.log('FAIL', file, url); fs.rmSync(out, { force: true }); continue; }
	// SVG exports carry the layer's own opacity; animation states set it in CSS instead
	if (out.endsWith('.svg')) {
		const s = fs.readFileSync(out, 'utf8');
		const s2 = s.replace(/(<g\b[^>]*?)\s+opacity="0"/, '$1');
		if (s2 !== s) fs.writeFileSync(out, s2);
	}
}
console.log(`assets: ${downloads.size}`);
if (unknown.size) console.log('UNKNOWN classes:', [...unknown].join(' '));
