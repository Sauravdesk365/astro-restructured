// Shared locations for verification output.
// Screenshots are large, so they live outside the project (Documents may be synced to
// iCloud); override with VISUAL_DIR. The small JSON report stays in the repo.
import os from 'node:os';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../..');
export const VISUAL_DIR = process.env.VISUAL_DIR || path.join(os.homedir(), 'Library/Caches/desk365-astro/visual');
export const VISUAL_REPORT = path.join(ROOT, '_reference/visual-report.json');
