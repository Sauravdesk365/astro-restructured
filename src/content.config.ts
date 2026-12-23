import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// One entry per sitemap page:
//   src/content/pages/data/<slug>.json  SEO metadata and page configuration (this collection)
//   src/content/pages/html/<slug>.html  the page's main markup (see src/lib/partials.ts)
const pages = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/pages/data' }),
  schema: z.object({
    slug: z.string(),
    path: z.string(),
    url: z.url(),
    bodyClass: z.string(),
    seo: z.object({
      lang: z.string(),
      dir: z.string(),
      title: z.string(),
      canonical: z.string().nullable(),
      metas: z.array(z.record(z.string(), z.string().optional())),
      alternates: z.array(z.object({ hreflang: z.string(), href: z.string() })),
      prev: z.string().nullable(),
      next: z.string().nullable(),
    }),
    schema: z.array(z.string()),
    hints: z.array(z.string()),
    // Stylesheets in cascade order, as style ids (see src/lib/styles.ts).
    styles: z.array(z.string()),
    headScripts: z.array(z.string()),
    header: z.boolean(),
    footer: z.boolean(),
    current: z.array(z.object({ key: z.string().nullable(), href: z.string().nullable(), classes: z.array(z.string()) })),
    // Partials used by the page (src/content/partials), e.g. `sections/customer-logos`.
    sections: z.array(z.string()),
    popups: z.array(z.string()),
    mainTag: z.string().nullable(),
  }),
});

export const collections = { pages };
