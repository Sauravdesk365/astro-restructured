// Which builds may be indexed, shared by every page layout.
import type { CollectionEntry } from 'astro:content';

type Seo = CollectionEntry<'pages'>['data']['seo'];

/** Shareable preview builds (PREVIEW=1) must not be indexed or send analytics. */
export const preview = process.env.PREVIEW === '1';

// Every build is "noindex, nofollow" until the site goes live: build with INDEXABLE=1 to
// keep the original Rank Math robots tags (index, follow) for the production cut-over.
const noindex = preview || process.env.INDEXABLE !== '1';

/** The page's SEO data, with the robots tag this build should carry. */
export function pageSeo(seo: Seo): Seo {
  if (!noindex) return seo;
  return { ...seo, metas: [{ name: 'robots', content: 'noindex, nofollow' }, ...seo.metas.filter((m) => m.name !== 'robots')] };
}
