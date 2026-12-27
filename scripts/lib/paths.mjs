// Shared locations for verification output.
// Screenshots are large, so they live outside the project (Documents may be synced to
// iCloud); override with VISUAL_DIR. The small JSON report stays in the repo.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../..');
export const VISUAL_DIR = process.env.VISUAL_DIR || path.join(os.homedir(), 'Library/Caches/desk365-astro-enhanced/visual');
export const VISUAL_REPORT = path.join(ROOT, '_reference/visual-report.json');

// Files referenced by pages but missing on the live site too (recorded by the asset
// fetcher under their live /wp-content/uploads/ paths). Local checks see them under
// /images/, so both forms are returned.
export function missingOnLive() {
  const live = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, '_reference/missing-assets.json'), 'utf8')));
  return new Set(live.flatMap((p) => [p, p.replace(/^\/wp-content\/uploads\//, '/images/')]));
}
