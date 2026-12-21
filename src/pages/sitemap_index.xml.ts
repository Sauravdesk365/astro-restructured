// Sitemap index. post-sitemap.xml and author-sitemap.xml belong to the blog, which stays
// on WordPress (served through CloudFront path behaviours; see docs/DEPLOYMENT.md).
import type { APIRoute } from 'astro';
import entries from '../data/page-sitemap.json';

const OTHER_SITEMAPS = ['post-sitemap.xml', 'author-sitemap.xml'];

export const GET: APIRoute = () => {
  const pagesLastmod = entries.map((e) => e.lastmod).sort().at(-1);
  const item = (loc: string, lastmod?: string) => `\t<sitemap>\n\t\t<loc>https://www.desk365.io/${loc}</loc>\n${lastmod ? `\t\t<lastmod>${lastmod}</lastmod>\n` : ''}\t</sitemap>\n`;
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?><?xml-stylesheet type="text/xsl" href="//www.desk365.io/main-sitemap.xsl"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    item(OTHER_SITEMAPS[0]) +
    item('page-sitemap.xml', pagesLastmod) +
    item(OTHER_SITEMAPS[1]) +
    `</sitemapindex>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=UTF-8' } });
};
