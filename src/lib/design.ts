// Build-time markup refinements for the design layer. The page HTML in src/content/pages stays
// as imported; these run when a page is rendered.
import components from '../data/design-components.json';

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

// Page markup replaced by server-rendered components (PageLayout renders each component in
// place of its match). `dropHints` removes <head> preloads for what was replaced.
export type EmbedKey = 'hero-demo' | 'loop-full' | 'loop-compact' | 'loop-chips';
const EMBEDS: Record<string, { key: EmbedKey; pattern: RegExp; dropHints?: RegExp }[]> = {
  home: [
    // Hero: the dashboard screenshot becomes the interactive HeroDemo.
    { key: 'hero-demo', pattern: /<!-- Preload the hero image -->\s*<img\b[^>]*home-page-hero[^>]*>/, dropHints: /home-page-hero/ },
    // "Unify the service loop with AI": the flattened illustration becomes the animated ServiceLoop
    // (desktop/tablet diagram, and the phone layout's ring and feature list).
    { key: 'loop-full', pattern: /<img\b[^>]*Frame-21802-1-scaled-1\.png[^>]*>/ },
    { key: 'loop-compact', pattern: /<img\b[^>]*Group-20840\.png[^>]*>/ },
    { key: 'loop-chips', pattern: /<img\b[^>]*Frame-21596\.png[^>]*>/ },
  ],
};

export type BodyPart = { html: string } | { embed: EmbedKey };

/** Page markup split around its embed points, in document order. */
export function splitEmbeds(slug: string, html: string): BodyPart[] {
  const parts: BodyPart[] = [];
  const found = (EMBEDS[slug] ?? [])
    .map((e) => ({ e, m: html.match(e.pattern) }))
    .filter((x): x is { e: (typeof EMBEDS)[string][number]; m: RegExpMatchArray } => !!x.m && x.m.index !== undefined)
    .sort((a, b) => a.m.index! - b.m.index!);
  let at = 0;
  for (const { e, m } of found) {
    parts.push({ html: html.slice(at, m.index) }, { embed: e.key });
    at = m.index! + m[0].length;
  }
  parts.push({ html: html.slice(at) });
  return parts;
}

/** Head hints minus the preloads of content an embed replaced. */
export function embedHints(slug: string, hints: string[]): string[] {
  const drops = (EMBEDS[slug] ?? []).map((e) => e.dropHints).filter((d): d is RegExp => !!d);
  return hints.filter((h) => !drops.some((d) => d.test(h)));
}
