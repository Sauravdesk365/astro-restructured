// Shared markup, loaded as raw HTML at build time:
//   src/content/pages/html/<slug>.html          main markup of each page
//   src/content/partials/{popups,sections}/*.html  reusable popups and sections, referenced
//                                                from page markup as <!--@partial:sections/name-->
const partials = import.meta.glob<string>('/src/content/partials/**/*.html', { query: '?raw', import: 'default', eager: true });
const pageBodies = import.meta.glob<string>('/src/content/pages/html/*.html', { query: '?raw', import: 'default', eager: true });

/** Markup of a partial, e.g. `popups/menu-solutions` or `sections/customer-logos`. */
export function partial(name: string): string {
  const html = partials[`/src/content/partials/${name}.html`];
  if (html === undefined) throw new Error(`Unknown partial: ${name}`);
  return html;
}

/** Replaces `<!--@partial:name-->` placeholders with the partial's markup. */
export function expandPartials(html: string): string {
  return html.replace(/<!--@partial:([\w./-]+)-->/g, (_, name: string) => partial(name));
}

export function pageBody(slug: string): string {
  const html = pageBodies[`/src/content/pages/html/${slug}.html`];
  if (html === undefined) throw new Error(`Missing page markup: ${slug}`);
  return expandPartials(html);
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
