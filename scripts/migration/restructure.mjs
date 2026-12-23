// Converts the importer's legacy (WordPress-shaped) layout into the project layout.
//   node scripts/migration/restructure.mjs
// Run once after scripts/migration/import-pages.mjs + fetch-assets.mjs on a fresh import;
// it is a no-op on an already restructured tree. Files are moved with `git mv` so history
// follows them.
//
//   src/content/pages/<slug>.json        → src/content/pages/data/<slug>.json
//   src/content/pages/<slug>.html        → src/content/pages/html/<slug>.html
//   src/templates/header-42115.html      → src/components/header/header.html
//   src/templates/footer-38995.html      → src/components/footer/footer.html
//   src/templates/popup-<id>[.vN].html   → src/content/partials/popups/<name>[-vN].html
//   src/templates/section-<id>[.vN].html → src/content/partials/sections/<name>[-vN].html
//   public/css/**                        → src/styles/** (descriptive names, see below),
//                                          header/footer CSS next to their components
//   public/wp-content/uploads/**         → public/images/**
//   public/fonts/elementor/**            → public/fonts/icons/**
//
// References are rewritten everywhere: partial placeholders, page `styles` lists (now
// style ids, see src/lib/styles.ts), and root-relative asset URLs in HTML, JSON and CSS.
// Absolute https://www.desk365.io/wp-content/... URLs (Open Graph, JSON-LD, sitemap image
// entries) are SEO metadata and are left exactly as they were.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '../..');
const abs = (p) => path.join(ROOT, p);
const exists = (p) => fs.existsSync(abs(p));
const read = (p) => fs.readFileSync(abs(p), 'utf8');
const write = (p, s) => fs.writeFileSync(abs(p), s);
const mv = (from, to) => {
  fs.mkdirSync(path.dirname(abs(to)), { recursive: true });
  execFileSync('git', ['mv', from, to], { cwd: ROOT });
};
const list = (dir) => (exists(dir) ? fs.readdirSync(abs(dir)) : []);

if (!exists('src/templates') && exists('src/content/pages/data')) {
  console.log('already restructured');
  process.exit(0);
}

// Elementor template ids → descriptive names (from each template's content and triggers).
const POPUPS = {
  42123: 'menu-solutions', 42132: 'menu-microsoft-integrations', 42136: 'menu-resources', 46792: 'menu-features',
  42245: 'mobile-menu', 66787: 'language-switcher',
  37610: 'video-automation-rules', 42593: 'video-automation-rules-2',
  37624: 'video-sla-management', 42572: 'video-sla-management-2',
  37633: 'video-draft-with-ai', 41874: 'video-customer-portal', 41898: 'video-share-tickets', 42584: 'video-share-tickets-2',
  42229: 'video-teams-bots', 43020: 'video-teams-bots-2', 42560: 'video-ticketing-system', 42580: 'video-helpdesk-customization',
  42984: 'video-round-robin-assignment', 43016: 'video-product-overview', 64168: 'video-product-overview-2',
  46293: 'video-knowledge-base', 48727: 'video-reporting-analytics', 49709: 'video-add-watcher', 56047: 'video-change-approval',
  62193: 'video-ai-agent', 62929: 'video-pricing-plans', 65268: 'video-time-tracking', 69638: 'video-teams-integration',
  69786: 'video-asset-types',
};
const SECTIONS = {
  37712: 'cta-pricing', 39850: 'cta-free-trial', 50023: 'cta-free-trial-2', 50058: 'cta-free-trial-3',
  45772: 'testimonial-robin-b', 46044: 'testimonial-robin-b-2', 52998: 'testimonial-robin-b-3',
  45848: 'testimonial-jeroen-h', 53435: 'testimonial-jeroen-h-2', 45867: 'testimonial-marc-w', 53447: 'testimonial-marc-w-2',
  45873: 'testimonial-mirko-b', 53456: 'testimonial-mirko-b-2', 45880: 'testimonial-andy-r', 53443: 'testimonial-andy-roberts',
  45885: 'testimonial-lonny-l', 54120: 'testimonial-lonny-l-2', 52802: 'testimonial-jugal-piplani',
  53430: 'testimonial-jessica-harrison', 53452: 'testimonial-ryan-geiler', 54115: 'testimonial-jan-schwarzel',
  63672: 'customer-logos', 69696: 'customer-testimonials', 78596: 'compliance-badges', 78872: 'security-compliance',
  80588: 'why-choose-desk365', 81905: 'customer-stories',
};
const HEADER_ID = '42115';
const FOOTER_ID = '38995';
const KIT_ID = '55'; // Elementor "kit": the site-wide colours, typography and form defaults

// Shared stylesheets: legacy URL → style id (path under src/, without .css).
const FIXED = {
  '/css/theme/style.min.css': 'styles/base/reset',
  '/css/theme/theme.min.css': 'styles/base/content-defaults',
  '/css/inline/classic-theme-styles.css': 'styles/base/block-buttons',
  '/css/inline/global-styles.css': 'styles/base/global-presets',
  '/css/inline/snippet-afa4272537.css': 'styles/base/custom-snippets',
  '/css/fonts/gf-e89a0a3211c5c64cc5ffe1cbdb445bcd.css': 'styles/fonts/roboto-bold',
  '/css/elementor/frontend.min.css': 'styles/framework/core',
  '/css/elementor/dialog.min.css': 'styles/framework/dialog',
  '/css/elementor-pro/popup.min.css': 'styles/framework/popup',
  '/css/elementor-pro/sticky.min.css': 'styles/framework/sticky',
  '/css/elementor/swiper.min.css': 'styles/framework/swiper',
  '/css/elementor/e-swiper.min.css': 'styles/framework/carousel-layout',
  '/css/elementor/e-animation-float.min.css': 'styles/framework/animations/float',
  '/css/elementor/e-animation-grow.min.css': 'styles/framework/animations/grow',
  '/css/elementor/elementor-icons.min.css': 'styles/icons/ui-icons',
  '/css/elementor/fontawesome.min.css': 'styles/icons/font-awesome',
  '/css/elementor/solid.min.css': 'styles/icons/font-awesome-solid',
  '/css/elementor/regular.min.css': 'styles/icons/font-awesome-regular',
  '/css/elementor/brands.min.css': 'styles/icons/font-awesome-brands',
};
// Google Fonts stylesheets linked directly by a few pages: self-hosted copies of exactly
// what Google serves for each URL (see scripts/assets/optimize-hints.mjs).
const GOOGLE_FONTS = {
  'https://fonts.googleapis.com/css?family=Roboto&display=swap': 'styles/fonts/google-roboto-400-legacy-api',
  'https://fonts.googleapis.com/css2?family=Roboto:wght@700&display=swap': 'styles/fonts/google-roboto-700',
};

// Page Elementor ids → page slug.
const pageIds = {};
for (const f of list('src/content/pages').filter((f) => f.endsWith('.html'))) {
  const m = read(`src/content/pages/${f}`).match(/data-elementor-type="(?:wp-page|error-404)" data-elementor-id="(\d+)"/);
  if (m) pageIds[m[1]] = f.slice(0, -5);
}

const variant = (v) => (v ? `-v${v}` : ''); // legacy ".v2" suffix → "-v2"
function partialName(legacy) {
  const m = legacy.match(/^(popup|section)-(\d+)(?:\.v(\d+))?$/);
  if (!m) throw new Error(`Unknown partial ${legacy}`);
  const name = (m[1] === 'popup' ? POPUPS : SECTIONS)[m[2]];
  if (!name) throw new Error(`No name for ${legacy}`);
  return `${m[1]}s/${name}${variant(m[3])}`;
}

function styleId(url) {
  if (GOOGLE_FONTS[url.replace(/&amp;/g, '&')]) return GOOGLE_FONTS[url.replace(/&amp;/g, '&')];
  if (FIXED[url]) return FIXED[url];
  let m = url.match(/^\/css\/(?:elementor|elementor-pro)\/widget-([\w-]+)\.min\.css$/);
  if (m) return `styles/framework/widgets/${m[1].replace(/^carousel-module-base$/, 'carousel-base')}`;
  m = url.match(/^\/css\/fonts\/([\w-]+)\.css$/);
  if (m) return `styles/fonts/${m[1]}`;
  m = url.match(/^\/css\/elementor\/post-(\d+)\.css$/);
  if (m) {
    const id = m[1];
    if (id === HEADER_ID) return 'components/header/header';
    if (id === FOOTER_ID) return 'components/footer/footer';
    if (id === KIT_ID) return 'styles/global/design-tokens';
    if (pageIds[id]) return `styles/pages/${pageIds[id]}`;
    if (POPUPS[id]) return `styles/partials/popups/${POPUPS[id]}`;
    if (SECTIONS[id]) return `styles/partials/sections/${SECTIONS[id]}`;
  }
  throw new Error(`No style id for ${url}`);
}

// Root-relative asset URLs (plain and JSON-escaped). The lookbehind keeps absolute
// https://www.desk365.io/wp-content/... URLs (SEO metadata) untouched.
function rewriteAssets(text) {
  return text
    .replace(/(?<![\w.])(\\?\/)wp-content\\?\/uploads\\?\//g, (_, slash) => `${slash}images${slash}`)
    .replace(/(?<![\w.])(\\?\/)fonts\\?\/elementor\\?\//g, (_, slash) => `${slash}fonts${slash}icons${slash}`)
    .replace(/(?<![\w.])(\\?\/)assets\\?\/elementor\\?\//g, (_, slash) => `${slash}fonts${slash}icons${slash}`);
}
const rewritePlaceholders = (html) => html.replace(/<!--@template:([\w.-]+)-->/g, (_, name) => `<!--@partial:${partialName(name)}-->`);

// 1. Stylesheets.
const moved = new Set();
const cssFiles = (dir) =>
  list(dir).flatMap((e) => (fs.statSync(abs(`${dir}/${e}`)).isDirectory() ? cssFiles(`${dir}/${e}`) : e.endsWith('.css') ? [`${dir}/${e}`] : []));
for (const file of cssFiles('public/css')) {
  const id = styleId(file.replace(/^public/, ''));
  mv(file, `src/${id}.css`);
  write(`src/${id}.css`, rewriteAssets(read(`src/${id}.css`)));
  moved.add(id);
}

// 2. Shared markup.
for (const f of list('src/templates')) {
  const legacy = f.replace(/\.html$/, '');
  const to = legacy.startsWith('header-')
    ? 'src/components/header/header.html'
    : legacy.startsWith('footer-')
      ? 'src/components/footer/footer.html'
      : `src/content/partials/${partialName(legacy)}.html`;
  mv(`src/templates/${f}`, to);
  write(to, rewriteAssets(rewritePlaceholders(read(to))));
}

// 3. Pages.
for (const f of list('src/content/pages').filter((f) => /\.(json|html)$/.test(f))) {
  const to = `src/content/pages/${f.endsWith('.json') ? 'data' : 'html'}/${f}`;
  mv(`src/content/pages/${f}`, to);
  if (f.endsWith('.html')) {
    write(to, rewriteAssets(rewritePlaceholders(read(to))));
    continue;
  }
  const page = JSON.parse(read(to));
  const styles = [...page.styles, ...page.animations].map(styleId);
  for (const id of styles) if (!moved.has(id)) throw new Error(`${page.slug}: stylesheet ${id} has no file`);
  const out = {
    ...page,
    styles,
    header: Boolean(page.header),
    footer: Boolean(page.footer),
    sections: page.sections.map(partialName),
    popups: page.popups.map(partialName),
  };
  delete out.animations;
  write(to, rewriteAssets(JSON.stringify(out, null, 1)) + '\n');
}

// 4. Static assets.
mv('public/wp-content/uploads', 'public/images');
mv('public/fonts/elementor', 'public/fonts/icons');
for (const f of list('public/assets/elementor')) mv(`public/assets/elementor/${f}`, `public/fonts/icons/${f}`);
// Remove the emptied legacy folders (git doesn't track directories).
const removeEmpty = (dir) => {
  if (!exists(dir) || !fs.statSync(abs(dir)).isDirectory()) return;
  for (const e of fs.readdirSync(abs(dir))) removeEmpty(`${dir}/${e}`);
  if (!fs.readdirSync(abs(dir)).length) fs.rmdirSync(abs(dir));
};
for (const dir of ['public/wp-content', 'public/assets', 'public/css', 'src/templates']) removeEmpty(dir);
console.log(`restructured: ${moved.size} stylesheets, pages in src/content/pages/{data,html}, partials in src/content/partials`);
