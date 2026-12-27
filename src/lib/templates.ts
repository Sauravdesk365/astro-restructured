// Shared Elementor-built markup (header, footer, popups, reusable sections),
// stored once in src/templates and referenced by name from page content.
import { refineMarkup } from './design';
const files = import.meta.glob<string>('/src/templates/*.html', { query: '?raw', import: 'default', eager: true });
const pageBodies = import.meta.glob<string>('/src/content/pages/*.html', { query: '?raw', import: 'default', eager: true });

export function template(name: string): string {
  const html = files[`/src/templates/${name}.html`];
  if (html === undefined) throw new Error(`Unknown template: ${name}`);
  return html;
}

/** Replaces `<!--@template:name-->` placeholders with the shared section markup. */
export function expandTemplates(html: string): string {
  return html.replace(/<!--@template:([\w.-]+)-->/g, (_, name: string) => template(name));
}

export function pageBody(slug: string): string {
  const html = pageBodies[`/src/content/pages/${slug}.html`];
  if (html === undefined) throw new Error(`Missing page body: ${slug}`);
  return refineMarkup(expandTemplates(html));
}

export interface CurrentItem {
  key: string | null;
  href: string | null;
  classes: string[];
}

/** Re-applies the page's active menu-item classes to a shared header/footer. */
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
