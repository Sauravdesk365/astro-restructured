// Slugs of every page in src/content/pages (one folder per page, grouped by site section).
import fs from 'node:fs';
import path from 'node:path';

const PAGES = path.resolve(import.meta.dirname, '../../src/content/pages');

export function pageSlugs() {
  return fs
    .readdirSync(PAGES, { recursive: true })
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(PAGES, f), 'utf8')).slug)
    .sort();
}
