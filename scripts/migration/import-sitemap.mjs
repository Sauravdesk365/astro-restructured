// Extracts lastmod and image entries from the original Rank Math page sitemap into
// src/data/page-sitemap.json (rendered by src/pages/page-sitemap.xml.ts).
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

const ROOT = path.resolve(import.meta.dirname, '../..');
const $ = cheerio.load(fs.readFileSync(path.join(ROOT, '_reference/page-sitemap.xml'), 'utf8'), { xmlMode: true });
const entries = $('url')
  .map((_, el) => ({
    loc: $(el).children('loc').text(),
    lastmod: $(el).children('lastmod').text(),
    images: $(el).find('image\\:loc').map((_, i) => $(i).text()).get(),
  }))
  .get();
fs.writeFileSync(path.join(ROOT, 'src/data/page-sitemap.json'), JSON.stringify(entries, null, 1) + '\n');
console.log(`${entries.length} sitemap entries`);
