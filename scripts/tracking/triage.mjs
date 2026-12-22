// Turns verification reports into tracker results.
//   node scripts/tracking/triage.mjs            print per-page verdicts
//   node scripts/tracking/triage.mjs --apply    also write desktop/tablet/mobile/functionality to progress.json
// Visual: a width passes when pixel mismatch < 1% and page heights differ by <= 4px.
// Pages that fail are listed for manual review (crop-compare.mjs / diff-regions.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '../..');
const read = (f) => (fs.existsSync(path.join(ROOT, f)) ? JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')) : {});
const visual = read('_reference/visual-report.json');
const functional = read('_reference/functional-report.json');
const overrides = read('verification-overrides.json'); // manual review outcomes, see below
const DEVICES = { desktop: [1920, 1440, 1280], tablet: [1024, 768], mobile: [430, 390, 375, 320] };
const MAX_MISMATCH = 1.0;
const MAX_HEIGHT_DIFF = 4;
// Visual results from before the current method (fresh load per width, carousel fix) don't count.
const VISUAL_SINCE = '2026-12-21T20:36:00Z';

const rows = [];
const slugs = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'progress.json'), 'utf8')));
for (const slug of slugs) {
  const row = { slug, issues: [] };
  const v = visual[slug]?.checkedAt >= VISUAL_SINCE ? visual[slug] : null;
  for (const [device, widths] of Object.entries(DEVICES)) {
    if (!v) {
      row[device] = 'Pending';
      continue;
    }
    const bad = widths.filter((w) => {
      const r = v.widths?.[w];
      return !r || r.mismatch >= MAX_MISMATCH || Math.abs(r.liveHeight - r.localHeight) > MAX_HEIGHT_DIFF;
    });
    // Manual review can accept a width whose remaining difference is not a replica defect
    // (e.g. content still changing on the live site); the reason is kept in the overrides file.
    const accepted = bad.filter((w) => overrides[slug]?.[w]);
    row[device] = bad.length === accepted.length ? 'Pass' : 'Fail';
    if (bad.length > accepted.length) row.issues.push(`${device} visual diff at ${bad.filter((w) => !accepted.includes(w)).join('/')}px`);
  }
  const f = functional[slug];
  row.functionality = f ? (f.pass ? 'Pass' : 'Fail') : 'Pending';
  if (f && !f.pass) row.issues.push('functional: ' + [...Object.entries(f.checks).filter(([, c]) => !(typeof c === 'object' ? c.pass : c)).map(([k]) => k), ...f.errors].slice(0, 3).join('; '));
  rows.push(row);
}

for (const r of rows) console.log(`${r.desktop === 'Pass' && r.tablet === 'Pass' && r.mobile === 'Pass' && r.functionality === 'Pass' ? 'OK  ' : 'TODO'} ${r.slug}  D:${r.desktop} T:${r.tablet} M:${r.mobile} F:${r.functionality}  ${r.issues.join(' | ')}`);
const done = rows.filter((r) => [r.desktop, r.tablet, r.mobile, r.functionality].every((x) => x === 'Pass')).length;
const pending = rows.filter((r) => [r.desktop, r.tablet, r.mobile].includes('Pending')).length;
console.log(`\n${done}/${rows.length} pages pass every check; ${pending} awaiting the visual check against live`);

if (process.argv.includes('--apply')) {
  for (const r of rows) {
    const checks = [r.desktop, r.tablet, r.mobile, r.functionality];
    const status = checks.every((x) => x === 'Pass') ? 'Completed' : 'Under Review';
    execFileSync('node', [path.join(ROOT, 'scripts/tracking/tracker.mjs'), 'set', r.slug, `desktop=${r.desktop}`, `tablet=${r.tablet}`, `mobile=${r.mobile}`, `functionality=${r.functionality}`, `issues=${r.issues.join('; ').replace(/\|/g, '/')}`, `status=${status}`]);
  }
  console.log(execFileSync('node', [path.join(ROOT, 'scripts/tracking/tracker.mjs')]).toString().trim());
}
