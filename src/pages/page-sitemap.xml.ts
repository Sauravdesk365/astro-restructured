// Page sitemap in Rank Math's format (same URLs, lastmod values and image entries).
import type { APIRoute } from 'astro';
import entries from '../data/page-sitemap.json';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = () => {
  const urls = entries
    .map(
      (e) =>
        `\t<url>\n\t\t<loc>${esc(e.loc)}</loc>\n\t\t<lastmod>${e.lastmod}</lastmod>\n` +
        e.images.map((i) => `\t\t<image:image>\n\t\t\t<image:loc>${esc(i)}</image:loc>\n\t\t</image:image>\n`).join('') +
        `\t</url>\n`,
    )
    .join('');
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?><?xml-stylesheet type="text/xsl" href="//www.desk365.io/main-sitemap.xsl"?>\n` +
    `<urlset xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd http://www.google.com/schemas/sitemap-image/1.1 http://www.google.com/schemas/sitemap-image/1.1/sitemap-image.xsd" xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls +
    `</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=UTF-8' } });
};
