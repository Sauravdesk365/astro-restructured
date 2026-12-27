// Build-time markup refinements for the design layer. The page HTML in src/content/pages stays
// as imported; these run when a page is rendered.
import components from '../data/design-components.json';

/** Stylesheets of the design layer. They load after a page's own stylesheets, which they refine. */
const designStyles = ['styles/design-system/tokens', 'styles/design-system/enhance', 'styles/design-system/components'];

/** Every stylesheet a page loads, in cascade order. The homepage has its own design, without the layer. */
export function pageStyleIds(page: { path: string; styles: string[] }): string[] {
  return page.path === '/' ? page.styles : [...page.styles, ...designStyles];
}

const byId: Record<string, string[]> = components.byId;
const byClass: Record<string, string[]> = components.byClass;

/** Set to false to keep button labels exactly as authored. */
const SENTENCE_CASE_BUTTONS = true;

// Words that keep their capitalisation inside a sentence-cased label.
const KEEP: Record<string, string> = {
  AI: 'AI', IT: 'IT', ITSM: 'ITSM', SLA: 'SLA', API: 'API', HR: 'HR', MSP: 'MSP', SSO: 'SSO',
  TEAMS: 'Teams', MICROSOFT: 'Microsoft', DESK365: 'Desk365',
};

/** "START YOUR FREE TRIAL" → "Start your free trial". Only all-caps labels of two or more words. */
export function sentenceCase(label: string): string {
  const words = label.trim().split(/\s+/);
  if (words.length < 2 || label !== label.toUpperCase() || !/\p{Lu}{2}/u.test(label)) return label;
  const lead = label.match(/^\s*/)![0];
  const tail = label.match(/\s*$/)![0];
  return lead + words.map((w, i) => KEEP[w] ?? (i === 0 ? w[0] + w.slice(1).toLocaleLowerCase() : w.toLocaleLowerCase())).join(' ') + tail;
}

/** Adds the design-component classes (d-card, d-btn--filled…) found by the classifier. */
function tagComponents(html: string): string {
  return html.replace(/\bclass="([^"]*)"/g, (attr, value: string) => {
    const id = value.match(/\belementor-element-[0-9a-f]{6,8}\b/)?.[0];
    const extra = (id && byId[id]) || byClass[value];
    return extra ? `class="${value} ${extra.join(' ')}"` : attr;
  });
}

/** Applies the build-time refinements to a chunk of page or template markup. */
export function refineMarkup(html: string): string {
  html = tagComponents(html);
  if (!SENTENCE_CASE_BUTTONS) return html;
  return html
    .replace(/(<span class="elementor-button-text">)([^<]+)(<\/span>)/g, (_, open: string, text: string, close: string) => open + sentenceCase(text) + close)
    .replace(/(<a\b[^>]*class="[^"]*(?:button|btn|buy__now)[^"]*"[^>]*>)([^<]+)(<\/a>)/g, (_, open: string, text: string, close: string) => open + sentenceCase(text) + close);
}
