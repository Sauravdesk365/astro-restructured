// Stylesheet bundling. Each page lists its stylesheets as style ids (paths under src/
// without .css, e.g. `styles/framework/core`, `components/header/header`,
// `content/pages/features/ai-agent/ai-agent`) in cascade order.
// A page gets at most two stylesheets, which together are its files concatenated in exactly
// that order:
//   1. a shared chunk: the longest leading run of its list that at least SHARED_MIN pages
//      start with (the reset, framework core, design tokens, fonts…), cached across pages;
//   2. the rest of its list.
// Both are served from /css/<content-hash>.css (src/pages/css/[bundle].css.ts); the hash
// changes whenever the content does, so bundles can be cached as immutable.
//
// Order matters: the files come from a page builder whose generic and page-specific rules
// rely on load order, which differs from page to page. Splitting a list in two and
// concatenating, instead of reordering or merging, keeps every page's cascade identical.
//
// Shared stylesheets used inside page markup (`<!--@stylesheet:styles/shared/name-->`, see
// src/lib/partials.ts) are served on their own, also from /css/<content-hash>.css.
import { createHash } from 'node:crypto';

const SHARED_MIN = 10;

const sources = import.meta.glob<string>(['/src/styles/**/*.css', '/src/components/**/*.css', '/src/content/pages/**/*.css'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
const pageData = import.meta.glob<{ styles: string[] }>('/src/content/pages/**/*.json', { import: 'default', eager: true });
const markup = import.meta.glob<string>(['/src/content/**/*.html', '/src/components/**/*.html'], { query: '?raw', import: 'default', eager: true });

// How many pages start with each leading run of stylesheets.
const prefixCount = new Map<string, number>();
for (const { styles } of Object.values(pageData)) {
  for (let n = 1; n <= styles.length; n++) {
    const key = styles.slice(0, n).join('|');
    prefixCount.set(key, (prefixCount.get(key) ?? 0) + 1);
  }
}

export interface StyleBundle {
  hash: string;
  href: string;
  css: string;
}

const cache = new Map<string, StyleBundle>();

function bundle(ids: string[]): StyleBundle {
  const key = ids.join('|');
  let result = cache.get(key);
  if (!result) {
    const css = ids
      .map((id) => {
        const text = sources[`/src/${id}.css`];
        if (text === undefined) throw new Error(`Unknown stylesheet: ${id}`);
        return `/* ${id} */\n${text.trim()}\n`;
      })
      .join('');
    const hash = createHash('sha256').update(css).digest('hex').slice(0, 12);
    result = { hash, href: `/css/${hash}.css`, css };
    cache.set(key, result);
  }
  return result;
}

/** The page's stylesheets, in load order: a shared chunk (when there is one) and the rest. */
export function pageStyles(ids: string[]): StyleBundle[] {
  let shared = ids.length;
  while (shared > 0 && (prefixCount.get(ids.slice(0, shared).join('|')) ?? 0) < SHARED_MIN) shared--;
  return [ids.slice(0, shared), ids.slice(shared)].filter((part) => part.length).map(bundle);
}

/** URL of a single stylesheet placed in page markup with <!--@stylesheet:id-->. */
export function stylesheetHref(id: string): string {
  return bundle([id]).href;
}

/** Every stylesheet placed in markup with <!--@stylesheet:id-->. */
export function linkedStylesheets(): StyleBundle[] {
  const ids = new Set<string>();
  for (const html of Object.values(markup)) for (const m of html.matchAll(/<!--@stylesheet:([\w./-]+)-->/g)) ids.add(m[1]);
  return [...ids].map((id) => bundle([id]));
}
