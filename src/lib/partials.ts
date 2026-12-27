// Page markup, assembled at build time from:
//   src/content/pages/<section>/<page>/<page>.html  the page's markup
//   src/content/pages/<section>/<page>/<page>.js    its inline scripts, put back into the markup
//                                                   at their <script>/* @script N */</script> placeholders
//   src/content/partials/{popups,sections}/*.html    shared popups and sections, placed with
//                                                   <!--@partial:sections/name-->
// and shared stylesheets placed with <!--@stylesheet:styles/shared/name-->, which become a
// <link> at that exact spot (same cascade position as the inline <style> they replaced).
import { refineMarkup } from './design';
import { stylesheetHref } from './styles';

// (import.meta.glob options must be written inline: Vite reads them statically.)
const partials = import.meta.glob<string>('/src/content/partials/**/*.html', { query: '?raw', import: 'default', eager: true });
const pageMarkup = import.meta.glob<string>('/src/content/pages/**/*.html', { query: '?raw', import: 'default', eager: true });
const pageScripts = import.meta.glob<string>('/src/content/pages/**/*.js', { query: '?raw', import: 'default', eager: true });

/** Markup of a partial, e.g. `popups/menu-solutions` or `sections/customer-logos`. */
export function partial(name: string): string {
  const html = partials[`/src/content/partials/${name}.html`];
  if (html === undefined) throw new Error(`Unknown partial: ${name}`);
  return refineMarkup(expandStylesheets(html));
}

/** Replaces `<!--@stylesheet:id-->` placeholders with links to that stylesheet. */
function expandStylesheets(html: string): string {
  return html.replace(/<!--@stylesheet:([\w./-]+)-->/g, (_, id: string) => `<link rel="stylesheet" href="${stylesheetHref(id)}">`);
}

/** Replaces `<!--@partial:name-->` placeholders with the partial's markup. */
export function expandPartials(html: string): string {
  return html.replace(/<!--@partial:([\w./-]+)-->/g, (_, name: string) => partial(name));
}

/** The blocks of a page's <page>.js file, by number (see scripts/migration/organize-pages.mjs). */
function scriptBlocks(js: string | undefined): string[] {
  if (!js) return [];
  const parts = js.split(/\n\/\/ @script (\d+)\n/);
  const blocks: string[] = [];
  for (let i = 1; i < parts.length; i += 2) blocks[+parts[i] - 1] = parts[i + 1].replace(/\n$/, '');
  return blocks;
}

/** Full markup of the page whose JSON file is `file` (e.g. src/content/pages/features/ai-agent/ai-agent.json). */
export function pageBody(file: string): string {
  const base = '/' + file.replace(/^\/+/, '').replace(/\.json$/, '');
  const html = pageMarkup[`${base}.html`];
  if (html === undefined) throw new Error(`Missing page markup: ${base}.html`);
  const scripts = scriptBlocks(pageScripts[`${base}.js`]);
  const withScripts = html.replace(/(<script\b[^>]*>)\/\* @script (\d+) \*\/(<\/script>)/g, (_, open: string, n: string, close: string) => {
    const code = scripts[+n - 1];
    if (code === undefined) throw new Error(`${base}.js has no @script ${n}`);
    return open + code + close;
  });
  return expandPartials(refineMarkup(expandStylesheets(withScripts)));
}

export interface CurrentItem {
  key: string | null;
  href: string | null;
  classes: string[];
}

/** Re-applies the page's active menu-item classes to shared header/footer markup. */
export function markCurrent(html: string, current: CurrentItem[]): string {
  for (const item of current) {
    if (!item.key) continue;
    const re = new RegExp(`(class="[^"]*\\b${item.key}\\b)([^"]*")`, 'g');
    html = html.replace(re, (_, start: string, rest: string) => `${start} ${item.classes.join(' ')}${rest}`);
  }
  const byHref = current.filter((item) => !item.key && item.href);
  if (byHref.length) {
    html = html.replace(/<a\b[^>]*>/g, (tag) => {
      const item = byHref.find((i) => tag.includes(`href="${i.href}"`));
      if (!item) return tag;
      return tag.replace(/class="([^"]*)"/, (_, cls: string) => `class="${cls} ${item.classes.join(' ')}"`);
    });
  }
  return html;
}
