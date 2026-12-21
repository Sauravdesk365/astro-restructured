// Maps desk365.io (and c0.wp.com) asset URLs to the paths they are served from in
// the Astro site, and records every asset that must be mirrored into public/.
// Media keeps its /wp-content/uploads path (image URLs stay stable for SEO);
// plugin/theme/core assets move to neutral /css, /fonts and /assets folders.
import path from 'node:path';
import crypto from 'node:crypto';

export const ORIGIN = 'https://www.desk365.io';
export const assets = new Map(); // localPath -> remote URL
const hash = (s) => crypto.createHash('md5').update(s).digest('hex').slice(0, 6);

function claim(local, remote) {
  const prev = assets.get(local);
  if (prev && prev !== remote) {
    const ext = path.extname(local);
    local = local.slice(0, -ext.length) + '-' + hash(remote) + ext;
  }
  assets.set(local, remote);
  return local;
}

// Map a remote asset URL to the path it is served from in the Astro site.
// Media keeps its /wp-content/uploads path (image URLs stay stable for SEO);
// plugin/theme/core assets move to neutral /css, /fonts and /assets folders.
export function localAsset(remote, baseUrl = ORIGIN) {
  let u;
  try {
    u = new URL(remote.replace(/&#0?38;|&amp;/g, '&'), baseUrl);
  } catch {
    return null;
  }
  let p = decodeURIComponent(u.pathname);
  if (u.host === 'c0.wp.com') p = p.replace(/^\/c\/[^/]+/, '');
  else if (u.host !== 'www.desk365.io' && u.host !== 'desk365.io') return null;
  p = p
    .replace(/^\/wp-content\/cache\/min\/1\/c\/[^/]+\//, '/')
    .replace(/^\/wp-content\/cache\/min\/1\//, '/')
    .replace(/^\/wp-content\/cache\/background-css\/1\/www\.desk365\.io\//, '/');
  const remoteClean = (u.host === 'c0.wp.com' ? remote.split('?')[0] : ORIGIN + p).replace(/&#0?38;|&amp;/g, '&');
  const base = path.posix.basename(p);
  const ext = path.posix.extname(p).toLowerCase();
  const isFont = /\.(woff2?|ttf|eot|otf)$/.test(ext) || /\/fonts?\//.test(p) && ext === '.svg' && /webfonts|eicons/.test(p);
  let m;
  if ((m = p.match(/^\/wp-content\/uploads\/elementor\/css\/(.+)$/))) return claim('/css/elementor/' + m[1], remoteClean);
  if ((m = p.match(/^\/wp-content\/uploads\/elementor\/google-fonts\/css\/(.+)$/))) return claim('/css/fonts/' + m[1], remoteClean);
  if ((m = p.match(/^\/wp-content\/uploads\/elementor\/google-fonts\/fonts\/(.+)$/))) return claim('/fonts/google/' + m[1], remoteClean);
  if ((m = p.match(/^\/wp-content\/cache\/fonts\/1\/google-fonts\/(css|fonts)\/(.+)$/))) {
    return claim(m[1] === 'css' ? '/css/fonts/gf-' + m[2].replace(/\//g, '') : '/fonts/google/' + path.posix.basename(m[2]), remoteClean);
  }
  if (p.startsWith('/wp-content/uploads/')) return claim(p, remoteClean);
  if ((m = p.match(/^\/wp-content\/(plugins|themes)\/([^/]+)\//))) {
    const owner = m[2].replace(/^hello-elementor$/, 'theme');
    if (ext === '.css') return claim(`/css/${owner}/${base}`, remoteClean);
    if (ext === '.js') return null; // plugin scripts are not carried over
    if (isFont) return claim(`/fonts/${owner}/${base}`, remoteClean);
    return claim(`/assets/${owner}/${base}`, remoteClean);
  }
  if (p.startsWith('/wp-includes/')) {
    if (ext === '.js') return null;
    if (ext === '.css') return claim('/css/wp/' + base, remoteClean);
    return claim('/assets/wp/' + base, remoteClean);
  }
  return null;
}

// Rewrite every desk365.io URL inside a chunk of HTML/CSS/JSON text.
// Assets -> local paths, in-scope pages -> root-relative paths, everything else untouched.
// URL characters, stopping at HTML-escaped quotes inside JSON attributes (&quot; / &#039;).
const URL_CHAR = `(?:(?!&quot;|&#0?39;|&#0?34;)[^"'\\s)<>,])`;
// Adds the trailing slash to a page URL/path (not files, not WordPress endpoints),
// keeping any query string or fragment.
export function addTrailingSlash(url) {
  if (/^[#?]/.test(url)) return url; // in-page anchors / query-only links
  const i = url.search(/[?#]|&#0?38;|&amp;/);
  const base = i < 0 ? url : url.slice(0, i);
  const rest = i < 0 ? '' : url.slice(i);
  const p = base.replace(/^https?:\/\/[^/]+/, '');
  if (p.endsWith('/') || /\.[a-z0-9]{1,5}$/i.test(p) || /^\/(wp-|xmlrpc)/.test(p)) return url;
  return (p === '' ? base + '/' : base + '/') + rest;
}
export const URL_RE = new RegExp(
  `https?:(?:\\\\?\\/){2}(?:www\\.)?desk365\\.io((?:\\\\?\\/)${URL_CHAR}*)?|https?:(?:\\\\?\\/){2}c0\\.wp\\.com(?:\\\\?\\/)${URL_CHAR}*`,
  'g',
);
export function makeRewriter(pagePaths) {
function rewriteUrls(text) {
  return text.replace(URL_RE, (match) => {
    const escaped = match.includes('\\/');
    const raw = escaped ? match.replace(/\\\//g, '/') : match;
    const local = localAsset(raw);
    let out = null;
    if (local) out = local;
    else {
      const u = new URL(raw.replace(/&#0?38;|&amp;/g, '&'));
      if (u.host.endsWith('desk365.io')) {
        // Page URLs always end with a slash (WordPress redirected slash-less ones).
        const fixed = addTrailingSlash(raw);
        if (pagePaths.has(addTrailingSlash(u.pathname))) out = fixed.replace(/^https?:\/\/(www\.)?desk365\.io/, '');
        else if (fixed !== raw) out = fixed;
      }
    }
    if (!out) return match;
    return escaped ? out.replace(/\//g, '\\/') : out;
  });
}
// Root-relative asset paths written without the host (e.g. src="/wp-content/uploads/...").
function rewriteRootRelative(text) {
  return text.replace(new RegExp(`(["'(\\s,;])(\\/wp-content\\/${URL_CHAR}+)`, 'g'), (all, pre, p) => {
    const local = localAsset(ORIGIN + p);
    return local ? pre + local : all;
  }).replace(new RegExp(`(\\\\\\/wp-content\\\\\\/${URL_CHAR}+)`, 'g'), (all) => {
    // JSON-escaped form (\/wp-content\/...) inside data-settings attributes.
    const local = localAsset(ORIGIN + all.replace(/\\\//g, '/'));
    return local ? local.replace(/\//g, '\\/') : all;
  });
}
const rewrite = (t) => rewriteRootRelative(rewriteUrls(t));
return { rewrite, rewriteUrls, rewriteRootRelative };
}
