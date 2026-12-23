// Converts the reference HTML snapshots of www.desk365.io (in _reference/html) into
// plugin-free Astro content, in the importer's legacy (WordPress-shaped) layout:
//   src/content/pages/<slug>.json   page metadata (SEO, stylesheets, templates used)
//   src/content/pages/<slug>.html   main page markup
//   src/templates/**                shared header / footer / popup / section markup
//   public/css/**                   inline CSS blocks extracted from the snapshots
//   _reference/assets.json          remote assets to mirror (see fetch-assets.mjs)
// Then run fetch-assets.mjs and restructure.mjs, which moves everything into the project
// layout (src/content/pages/{data,html}, src/content/partials, src/styles, public/images).
// This was the one-off migration. Content has been edited by hand since, so re-importing
// over the current tree would overwrite those edits: import into a fresh checkout instead.
//
// Only HTML + the CSS/media needed to render it are kept. WordPress, Elementor,
// WP Rocket, Jetpack and cookie-plugin scripts are dropped; the site's own snippets
// are ported by hand into src/scripts.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as cheerio from 'cheerio';
import { addTrailingSlash, assets, localAsset, makeRewriter, ORIGIN } from '../lib/assets.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const REF = path.join(ROOT, '_reference');

const urls = fs.readFileSync(path.join(REF, 'urls.txt'), 'utf8').trim().split('\n');
const pagePaths = new Set(urls.map((u) => new URL(u).pathname));
const slugOf = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '__'));

const rewriter = makeRewriter(pagePaths);
const { rewriteRootRelative } = rewriter;
// Rewrites URLs in markup, leaving JSON-LD untouched (structured data keeps its published URLs).
const rewrite = (html) => {
  const kept = [];
  const masked = html.replace(/<script type="application\/ld\+json"[\s\S]*?<\/script>/g, (m) => `<!--@ldjson:${kept.push(m) - 1}-->`);
  return rewriter.rewrite(masked).replace(/<!--@ldjson:(\d+)-->/g, (_, i) => kept[+i]);
};
const hash = (s) => crypto.createHash('md5').update(s).digest('hex').slice(0, 10);
const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
};

// ---------------------------------------------------------------------------
// WP Rocket lazy-background CSS variables -> real url()s
// ---------------------------------------------------------------------------
function rocketPairs($) {
  const map = {};
  $('script').each((_, el) => {
    const t = $(el).html() || '';
    if (!t.includes('rocket_pairs')) return;
    for (const m of t.matchAll(/"hash":"([a-f0-9-]+)","url":"([^"]+)"/g)) map[m[1]] = m[2].replace(/\\\//g, '/');
  });
  return map;
}
const unRocketCss = (css, pairs) =>
  css.replace(/var\(--wpr-bg-([a-f0-9-]+)\)/g, (all, h) => (pairs[h] ? `url('${pairs[h]}')` : all));

// ---------------------------------------------------------------------------
// Script / style classification
// ---------------------------------------------------------------------------
// Scripts ported into src/scripts (site-wide snippets) or provided by Analytics.astro.
const GLOBAL_SNIPPETS = [
  /gtag\('consent', 'default'/,
  /gtag\('config', 'AW-10786136538'\)/,
  /GTM-5THKF8Z/,
  /expandable-search-bar \.elementor-search-form/,
  /custom-search-bar \.elementor-search-form/,
  /var headerHeight = \$\('\.header-23'\)/,
  /const button = document\.querySelector\('\.no-after'\)/,
  /isMobileDevice/,
  /function captureUTMParameters/,
  /setupPopupInteraction\('\.showpopup'/,
  /add 'scrolled' class to the header/,
  /var adClickData = localStorage\.getItem\('ad_click_data'\)/,
  /toggleIconBasedOnPopup/,
  /\[data-lang-grid\]/,
  /function openPopup\(\)/,
  /jQuery\('\.hide-friday \.elementor-icon'\)/,
  /document\.getElementById\('section1'\)\.style\.display = 'block'/,
  /e\.target\.closest\('\.buy__now'\)/,
];
// Plugin / WordPress / WP Rocket runtime: dropped entirely.
const DROP_INLINE = [
  /rocket_pairs|RocketLazyLoadScripts|RocketElementorPreload|lazyLoadOptions|rocket_beacon_data|RocketPreloadLinksConfig|rocket_lazyload_css/,
  /lazyloadRunObserver/,
  /MSIE\|Internet Explorer/,
  /_stq = window\._stq/,
  /elementorFrontendConfig|ElementorProFrontendConfig/,
  /wp\.i18n\.setLocaleData|jQuery\.uiBackCompat/,
  /var trackingData = \{"ajax_url"/,
  /var _ckyGcm/,
];
const DROP_STYLE_IDS = /^(rocket-|wpr-|jetpack-|wp-emoji-styles|wp-img-auto-sizes)/;

// Page-level jQuery snippets written for the site, replaced by generic vanilla handlers
// in src/scripts/snippets.ts. Returns replacement markup ('' = drop) or null (keep as is).
function portScript(text) {
  if (/\[data-showme\]/.test(text) && /jQuery/.test(text)) return ''; // tabs: showmeTabs()
  if (/const buttons = \$\("\[id\^='button'\]"\)/.test(text)) return ''; // section nav: sectionNavSpy()
  if (/your-toggle-class/.test(text)) return ''; // placeholder selector, matches nothing on the live site either
  if (/\.elementor-section\[link\]/.test(text)) return ''; // clickable sections: linkedSections()
  if (/Accordion Image Map/.test(text)) {
    // Accordion items swap the image beside them: keep only the data.
    const maps = {};
    for (const m of text.matchAll(/var imageMap(\d+) = (\{[^}]*\});/g)) maps[m[1]] = JSON.parse(m[2].replace(/,\s*\}/, '}'));
    const groups = {};
    const click = /\$\("(#[\w-]+)"\)\.find\("div"\)\.click\(function\(\) \{\s*var id = [^;]+;\s*if \(imageMap(\d+)\[id\]\) \{\s*\$\("(#[\w-]+) img"\)/g;
    for (const m of text.matchAll(click)) groups[m[1]] = { image: m[3], map: maps[m[2]] };
    return `<script type="application/json" data-accordion-image-map>${JSON.stringify(groups)}</script>`;
  }
  return null;
}

function classifyScript($, el) {
  const s = $(el);
  const type = (s.attr('type') || '').toLowerCase();
  const src = s.attr('src') || s.attr('data-rocket-src') || '';
  const text = s.html() || '';
  if (type === 'application/ld+json') return 'schema';
  if (type === 'speculationrules') return 'drop';
  if (src) {
    if (/googletagmanager\.com\/gtag\/js|cdn-cookieyes\.com/.test(src)) return 'global';
    if (/desk365\.io\/wp-|c0\.wp\.com|stats\.wp\.com|code\.jquery\.com/.test(src) || src.startsWith('/wp-')) return 'drop';
    return 'keep'; // other third-party embeds (e.g. Zoho, Tally)
  }
  if (DROP_INLINE.some((re) => re.test(text))) return 'drop';
  if (GLOBAL_SNIPPETS.some((re) => re.test(text))) return 'global';
  return 'keep';
}

// Normalise a kept <script>: undo WP Rocket's delayed-script markup.
function restoreScript($, el) {
  const s = $(el);
  if (s.attr('type') === 'text/rocketlazyloadscript') {
    const real = s.attr('data-rocket-type');
    if (real && real !== 'text/javascript') s.attr('type', real);
    else s.removeAttr('type');
  }
  if (s.attr('data-rocket-src')) s.attr('src', s.attr('data-rocket-src')).removeAttr('data-rocket-src');
  if (s.attr('data-rocket-defer') !== undefined) s.attr('defer', '').removeAttr('data-rocket-defer');
  s.removeAttr('data-rocket-type').removeAttr('nitro-exclude').removeAttr('data-no-minify').removeAttr('data-minify');
}

// ---------------------------------------------------------------------------
// Markup clean-up shared by main content and templates
// ---------------------------------------------------------------------------
const animations = new Set();
function cleanFragment($, root, ctx) {
  // Lazy-loaded images/iframes from WP Rocket -> native lazy loading.
  root.find('img[data-lazy-src], img[data-lazy-srcset]').each((_, el) => {
    const i = $(el);
    if (i.attr('data-lazy-src')) i.attr('src', i.attr('data-lazy-src'));
    if (i.attr('data-lazy-srcset')) i.attr('srcset', i.attr('data-lazy-srcset'));
    if (i.attr('data-lazy-sizes')) i.attr('sizes', i.attr('data-lazy-sizes'));
    i.removeAttr('data-lazy-src').removeAttr('data-lazy-srcset').removeAttr('data-lazy-sizes');
    if (!i.attr('loading')) i.attr('loading', 'lazy');
    const next = i.next('noscript');
    if (next.length) next.remove();
  });
  root.find('iframe[data-lazy-src]').each((_, el) => {
    const f = $(el);
    f.attr('src', f.attr('data-lazy-src')).removeAttr('data-lazy-src').removeAttr('data-rocket-lazyload');
    if (!f.attr('loading')) f.attr('loading', 'lazy');
    const next = f.next('noscript');
    if (next.length) next.remove();
  });
  // Remaining <noscript> image fallbacks (the real <img> is already restored).
  root.find('noscript').each((_, el) => {
    const n = $(el);
    if (/^\s*<(img|iframe)|wpr-lazyload|rocket-lazyload/i.test(n.html() || '')) n.remove();
  });
  // Root-relative page links always end with a slash (WordPress redirected slash-less ones).
  root.find('a[href^="/"], [link^="/"]').each((_, el) => {
    for (const attr of ['href', 'link']) {
      const v = $(el).attr(attr);
      if (v && v.startsWith('/') && !v.startsWith('//')) $(el).attr(attr, addTrailingSlash(v.trim()));
    }
  });
  // WP Rocket bookkeeping attributes (location hashes, lazy render markers).
  root.find('*').each((_, el) => {
    for (const a of Object.keys(el.attribs || {})) if (/^data-(rocket|wpr)-/.test(a)) $(el).removeAttr(a);
  });
  root.find('[data-rocket-lazyload]').removeAttr('data-rocket-lazyload');
  root.find('.rocket-lazyload').removeClass('rocket-lazyload');
  root.find('.lazyloaded').removeClass('lazyloaded');
  root.find('[data-lazy-type]').removeAttr('data-lazy-type');
  // Inline style attributes using WP Rocket background variables.
  root.find('[style*="--wpr-bg-"]').each((_, el) => $(el).attr('style', unRocketCss($(el).attr('style'), ctx.pairs)));
  root.find('[data-bg]').each((_, el) => {
    const e = $(el);
    const bg = e.attr('data-bg');
    e.attr('style', ((e.attr('style') || '') + `;background-image:${/^url\(/.test(bg) ? bg : `url(${bg})`}`).replace(/^;/, ''));
    e.removeAttr('data-bg');
  });
  // Elementor entrance animations used on this page (CSS is linked in <head>).
  root.find('[data-settings]').each((_, el) => {
    const raw = $(el).attr('data-settings');
    for (const m of raw.matchAll(/"_?animation(?:_tablet|_mobile)?":"([A-Za-z]+)"/g)) if (m[1] !== 'none') animations.add(m[1]), ctx.animations.add(m[1]);
  });
  // Scripts: keep only page-specific custom snippets and third-party embeds.
  root.find('script').each((_, el) => {
    const kind = classifyScript($, el);
    if (kind === 'keep') {
      const ported = portScript($(el).html() || '');
      if (ported !== null) return void $(el).replaceWith(ported);
      restoreScript($, el);
    } else if (kind !== 'schema') $(el).remove(); // JSON-LD stays where it was (it can affect :last-child styling)
  });
  root.find('style').each((_, el) => {
    const s = $(el);
    if (DROP_STYLE_IDS.test(s.attr('id') || '')) return void s.remove();
    s.text(unRocketCss(s.html() || '', ctx.pairs));
  });
  root.find('link[rel="stylesheet"]').each((_, el) => {
    const href = $(el).attr('href');
    const local = href && localAsset(href);
    if (local && !ctx.styles.includes(local)) ctx.bodyStyles.push(local);
    $(el).remove();
  });
  root.find('link[rel="preconnect"], link[rel="dns-prefetch"], link[rel="preload"]').each((_, el) => {
    ctx.hints.push($.html(el));
    $(el).remove();
  });
}

const escapeHtml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Elementor Pro table of contents, generated at build time instead of by JS:
// anchors before each matching heading and the list Elementor would render.
function buildTocs($, scope) {
  scope.find('.elementor-widget-table-of-contents').each((_, el) => {
    const toc = $(el);
    const s = JSON.parse(toc.attr('data-settings') || '{}');
    const tags = (s.headings_by_tags || ['h2', 'h3', 'h4', 'h5', 'h6']).join(',');
    const exclude = s.exclude_headings_by_selector || '';
    const items = [];
    scope.find(tags).each((_, h) => {
      const heading = $(h);
      if (heading.closest('.elementor-widget-table-of-contents, header, footer, .elementor-location-header, .elementor-location-footer').length) return;
      if (exclude && heading.closest(exclude).length) return;
      const text = heading.text().replace(/\s+/g, ' ').trim();
      if (!text) return;
      const id = `elementor-toc__heading-anchor-${items.length}`;
      heading.before(`<span id="${id}" class="elementor-menu-anchor "></span>`);
      items.push({ id, text });
    });
    const icon = s.icon?.value ? `<i class="${s.icon.value}"></i>` : '';
    const list = items.length
      ? `<ul class="elementor-toc__list-wrapper">${items
          .map((it, i) => `<li class="elementor-toc__list-item"><div class="elementor-toc__list-item-text-wrapper">${s.marker_view === 'bullets' ? icon : ''}<a href="#${it.id}" class="elementor-toc__list-item-text elementor-toc__top-level${i === 0 ? ' elementor-item-active' : ''}">${escapeHtml(it.text)}</a></div></li>`)
          .join('')}</ul>`
      : `<div class="elementor-toc__no-headings">${s.no_headings_message || ''}</div>`;
    toc.find('.elementor-toc__body').html(list);
  });
}

// Active-menu state is page specific; strip it from shared templates and record it.
const CURRENT_CLASSES = /\b(current-menu-item|current_page_item|current-menu-ancestor|current-menu-parent|current_page_parent|current_page_ancestor|elementor-item-active)\b/g;
function stripCurrent($, root) {
  const current = [];
  root.find('[class]').each((_, el) => {
    const e = $(el);
    const cls = e.attr('class');
    const found = cls.match(CURRENT_CLASSES);
    if (!found) return;
    const id = (cls.match(/\bmenu-item-(\d+)\b/) || [])[1] || e.attr('id');
    current.push({ key: id ? `menu-item-${id}` : null, href: e.attr('href') || null, classes: [...new Set(found)] });
    e.attr('class', cls.replace(CURRENT_CLASSES, '').replace(/\s+/g, ' ').trim());
  });
  root.find('[aria-current="page"]').removeAttr('aria-current');
  return current;
}

// ---------------------------------------------------------------------------
// Shared templates (header / footer / popup / section), deduplicated by content.
// ---------------------------------------------------------------------------
const templates = new Map(); // key -> {file, html}
// WP Rocket adds lazy-loading and missing image dimensions inconsistently between
// pages; those differences are ignored when matching, and the fullest copy is kept.
const templateFingerprint = (html) =>
  hash(html.replace(/ loading="lazy"/g, '').replace(/ (width|height|decoding)="[^"]*"/g, '').replace(/\s+/g, ' '));
function saveTemplate(type, id, html) {
  const key = `${type}-${id}`;
  if (type === 'footer' || type === 'popup') html = html.replace(/<img(?![^>]*\bloading=)/g, '<img loading="lazy"');
  if (type === 'header') html = html.replace(/ loading="lazy"/g, '');
  const h = templateFingerprint(html);
  const existing = [...templates.values()].find((t) => t.key === key && t.hash === h);
  if (existing) {
    if (html.length > existing.html.length) existing.html = html;
    return existing.name;
  }
  const variants = [...templates.values()].filter((t) => t.key === key).length;
  const name = variants ? `${key}.v${variants + 1}` : key;
  templates.set(name, { key, hash: h, name, html });
  return name;
}

// ---------------------------------------------------------------------------
// SEO head
// ---------------------------------------------------------------------------
function extractSeo($) {
  const metas = [];
  $('head meta').each((_, el) => {
    const m = $(el);
    const key = m.attr('name') || m.attr('property');
    if (!key || /^(viewport|generator|msapplication-TileColor|theme-color)$/.test(key)) return;
    metas.push({ [m.attr('name') ? 'name' : 'property']: key, content: m.attr('content') });
  });
  return {
    lang: $('html').attr('lang') || 'en-US',
    dir: $('html').attr('dir') || 'ltr',
    title: $('head title').text(),
    canonical: $('head link[rel="canonical"]').attr('href') || null,
    metas,
    alternates: $('head link[rel="alternate"][hreflang]')
      .map((_, el) => ({ hreflang: $(el).attr('hreflang'), href: $(el).attr('href') }))
      .get(),
    prev: $('head link[rel="prev"]').attr('href') || null,
    next: $('head link[rel="next"]').attr('href') || null,
  };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
const cssBlocks = new Map(); // local path -> css text
const DIALOG_CSS = localAsset(`${ORIGIN}/wp-content/plugins/elementor/assets/css/conditionals/dialog.min.css`);
// Stylesheet id -> href, from every snapshot (pages inline some stylesheets others link).
const linkedStyles = new Map();
for (const f of fs.readdirSync(path.join(REF, 'html'))) {
  const html = fs.readFileSync(path.join(REF, 'html', f), 'utf8');
  for (const m of html.matchAll(/<link[^>]*rel=['"]stylesheet['"][^>]*>/g)) {
    const id = (m[0].match(/id=['"]([^'"]+)['"]/) || [])[1];
    const href = (m[0].match(/href=['"]([^'"]+)['"]/) || [])[1];
    if (id && href) linkedStyles.set(id, href);
  }
}
const report = [];
const outPages = path.join(ROOT, 'src/content/pages');
fs.rmSync(outPages, { recursive: true, force: true });

// Sitemap pages plus the theme's 404 page (rendered by src/pages/404.astro).
const entries = [...urls.map((url) => ({ url, pagePath: new URL(url).pathname })), { url: `${ORIGIN}/404/`, pagePath: '/404/', slug: '404' }];
for (const { url, pagePath, slug: fixedSlug } of entries) {
  const slug = fixedSlug ?? slugOf(pagePath);
  const file = path.join(REF, 'html', slug + '.html');
  if (!fs.existsSync(file)) {
    report.push({ slug, error: 'missing snapshot' });
    continue;
  }
  const $ = cheerio.load(fs.readFileSync(file, 'utf8'), { decodeEntities: false });
  const ctx = { pairs: rocketPairs($), styles: [], bodyStyles: [], hints: [], schema: [], animations: new Set(), scripts: [] };

  const seo = extractSeo($);
  $('head script[type="application/ld+json"]').each((_, el) => ctx.schema.push(($(el).html() || '').trim()));

  // Head stylesheets, in cascade order.
  $('head').children('link[rel="stylesheet"], style').each((_, el) => {
    const e = $(el);
    if (el.tagName === 'link') {
      if (DROP_STYLE_IDS.test(e.attr('id') || '')) return;
      const local = localAsset(e.attr('href'));
      if (local) ctx.styles.push(local);
      else if (/fonts\.googleapis\.com/.test(e.attr('href'))) ctx.styles.push(e.attr('href').replace(/&#0?38;/g, '&'));
      return;
    }
    const id = e.attr('id') || '';
    if (DROP_STYLE_IDS.test(id)) return;
    const css = unRocketCss(e.html() || '', ctx.pairs);
    if (/\.e-con\.e-parent:nth-of-type\(n\+4\):not\(\.e-lazyloaded\)/.test(css)) return; // Elementor lazy-bg (JS dropped)
    if (/data-wpr-lazyrender/.test(css)) return;
    // Inlined copy of a stylesheet that other pages <link>: share that file instead.
    if (linkedStyles.has(id)) {
      const local = localAsset(linkedStyles.get(id));
      if (local) return void ctx.styles.push(local);
    }
    const inlined = e.attr('data-d365-inlined');
    let local;
    if (inlined && /^post-\d+\.css$/.test(inlined)) local = '/css/elementor/' + inlined;
    else if (id) local = '/css/inline/' + id.replace(/-inline-css$|-css$/, '') + '.css';
    else local = '/css/inline/snippet-' + hash(css) + '.css';
    const body = rewrite(css);
    if (cssBlocks.has(local) && cssBlocks.get(local) !== body) local = local.replace(/\.css$/, '-' + hash(body).slice(0, 6) + '.css');
    cssBlocks.set(local, body);
    ctx.styles.push(local);
  });
  // Head preconnect/preload hints worth keeping (fonts, LCP images, third-party origins).
  $('head link[rel="preload"], head link[rel="preconnect"], head link[rel="dns-prefetch"]').each((_, el) => {
    const l = $(el);
    if (l.attr('as') === 'style') return;
    if (/c0\.wp\.com|stats\.wp\.com/.test(l.attr('href') || '')) return;
    for (const a of Object.keys(el.attribs)) if (a.startsWith('data-')) l.removeAttr(a);
    ctx.hints.push($.html(el));
  });
  // Page-specific head scripts (unknown inline snippets / third-party tags).
  const headScripts = [];
  $('head script').each((_, el) => {
    if (classifyScript($, el) !== 'keep') return;
    const ported = portScript($(el).html() || '');
    if (ported !== null) {
      if (ported) headScripts.push(ported);
      return;
    }
    restoreScript($, el);
    headScripts.push($.html(el));
  });

  // Body: header, main content, footer, popups.
  const body = $('body');
  const bodyClass = (body.attr('class') || '').replace(/\s+/g, ' ').trim();
  cleanFragment($, body, ctx);

  const headerEl = body.find('[data-elementor-type="header"]').first();
  const footerEl = body.find('[data-elementor-type="footer"]').first();
  const current = [...stripCurrent($, headerEl), ...stripCurrent($, footerEl)];

  const sections = [];
  const mainEl = body.find('main').first().length
    ? body.find('main').first()
    : body.find('[data-elementor-type]:not([data-elementor-type="header"], [data-elementor-type="footer"], [data-elementor-type="popup"], [data-elementor-type="section"])').first();
  body.find('[data-elementor-type="section"]').each((_, el) => {
    const id = $(el).attr('data-elementor-id');
    const name = saveTemplate('section', id, rewrite($.html(el)));
    sections.push(name);
    $(el).replaceWith(`<!--@template:${name}-->`);
  });
  const popups = [];
  body.find('[data-elementor-type="popup"]').each((_, el) => {
    const name = saveTemplate('popup', $(el).attr('data-elementor-id'), rewrite($.html(el)));
    popups.push(name);
  });
  const header = headerEl.length ? saveTemplate('header', headerEl.attr('data-elementor-id'), rewrite($.html(headerEl))) : null;
  const footer = footerEl.length ? saveTemplate('footer', footerEl.attr('data-elementor-id'), rewrite($.html(footerEl))) : null;

  buildTocs($, mainEl);
  // Anything between </footer> and the popups that is not plugin runtime (rare custom markup).
  const mainHtml = rewrite($.html(mainEl));
  const mainTag = mainEl.length ? mainEl.get(0).tagName : null;

  const animList = [...ctx.animations].sort();
  for (const a of animList) localAsset(`${ORIGIN}/wp-content/plugins/elementor/assets/lib/animations/styles/${a}.min.css`);

  const meta = {
    slug,
    path: pagePath,
    url,
    bodyClass,
    seo,
    schema: ctx.schema.map(rewriteRootRelative),
    hints: [...new Set(ctx.hints.map(rewrite))],
    // dialog.min.css is loaded on demand by Elementor's JS when a popup opens.
    styles: [...ctx.styles, ...ctx.bodyStyles.filter((s) => !ctx.styles.includes(s)), DIALOG_CSS],
    animations: animList.map((a) => `/css/elementor/${a}.min.css`),
    headScripts: headScripts.map(rewrite),
    header,
    footer,
    current,
    sections,
    popups,
    mainTag,
  };
  write(path.join(outPages, slug + '.json'), JSON.stringify(meta, null, 2) + '\n');
  write(path.join(outPages, slug + '.html'), mainHtml + '\n');
  report.push({ slug, header, footer, popups: popups.length, sections: sections.length, styles: meta.styles.length, keptScripts: (mainHtml.match(/<script/g) || []).length + headScripts.length });
}

// Elementor animation CSS lives under the plugin; serve it from /css/elementor.
for (const [local, remote] of [...assets]) {
  const m = remote.match(/\/animations\/styles\/([A-Za-z]+\.min\.css)$/);
  if (m && local !== '/css/elementor/' + m[1]) {
    assets.delete(local);
    localNames.delete(local);
    assets.set('/css/elementor/' + m[1], remote);
  }
}

const tplDir = path.join(ROOT, 'src/templates');
fs.rmSync(tplDir, { recursive: true, force: true });
for (const t of templates.values()) write(path.join(tplDir, t.name + '.html'), t.html + '\n');
for (const [local, css] of cssBlocks) write(path.join(ROOT, 'public', local), css);
write(path.join(REF, 'assets.json'), JSON.stringify(Object.fromEntries([...assets].sort()), null, 1));
write(path.join(REF, 'import-report.json'), JSON.stringify(report, null, 1));

console.log(`pages: ${report.length}, templates: ${templates.size}, inline css: ${cssBlocks.size}, assets: ${assets.size}`);
const variants = [...templates.values()].filter((t) => /\.v\d+$/.test(t.name)).map((t) => t.name);
if (variants.length) console.log('template variants:', variants.join(', '));
const errors = report.filter((r) => r.error);
if (errors.length) console.log('missing:', errors.map((e) => e.slug).join(', '));
