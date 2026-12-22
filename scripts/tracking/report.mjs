// Builds docs/REPORT.md (final completion report) from progress.json and the
// verification reports in _reference/.
//   node scripts/tracking/report.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const read = (f) => (fs.existsSync(path.join(ROOT, f)) ? JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')) : {});
const progress = read('progress.json');
const visual = read('_reference/visual-report.json');
const functional = read('_reference/functional-report.json');
const seo = read('_reference/seo-report.json');
const overrides = read('verification-overrides.json');
const WIDTHS = [1920, 1440, 1280, 1024, 768, 430, 390, 375, 320];

const pages = Object.entries(progress);
const completed = pages.filter(([, r]) => r.status === 'Completed').length;
const pct = ((completed / pages.length) * 100).toFixed(1);
const fmt = (r) => (r ? `${r.mismatch}%${r.liveHeight !== r.localHeight ? ` (Δh ${r.localHeight - r.liveHeight})` : ''}` : '—');
const allMismatch = Object.values(visual).flatMap((v) => Object.values(v.widths || {}).map((w) => w.mismatch));
const avg = allMismatch.length ? (allMismatch.reduce((a, b) => a + b, 0) / allMismatch.length).toFixed(3) : '—';
const preexisting = Object.entries(functional).filter(([, f]) => f.preexisting?.length);

const md = [
  '# Desk365 → Astro migration: completion report',
  '',
  `_Generated ${new Date().toISOString().slice(0, 10)} by \`node scripts/tracking/report.mjs\`._`,
  '',
  '## Summary',
  `- Pages in sitemap: **${pages.length}**; implemented: **${pages.length}**; Completed (all checks passed): **${completed}** (${pct}%).`,
  `- Visual comparison: ${Object.keys(visual).length} pages × ${WIDTHS.length} widths; mean pixel mismatch ${avg}%.`,
  `- Functional checks: ${Object.values(functional).filter((f) => f.pass).length}/${Object.keys(functional).length} pages pass.`,
  `- SEO/content parity: ${Object.values(seo).filter((s) => s.pass).length}/${Object.keys(seo).length} pages pass.`,
  '- Production build: `npm run build` (static, no server). Deployment: docs/DEPLOYMENT.md.',
  '',
  '## Verification results per page',
  '',
  `| Page | Status | ${WIDTHS.map((w) => w + 'px').join(' | ')} | Functional | SEO |`,
  `|---|---|${WIDTHS.map(() => '---').join('|')}|---|---|`,
  ...pages.map(([slug, r]) => {
    const v = visual[slug]?.widths || {};
    const f = functional[slug];
    const fn = f ? (f.pass ? 'Pass' : 'Fail') + (Object.keys(f.checks || {}).length ? ` (${Object.keys(f.checks).join(', ')})` : '') : 'Pending';
    return `| ${slug} | ${r.status} | ${WIDTHS.map((w) => fmt(v[w]) + (overrides[slug]?.[w] ? ' ✓*' : '')).join(' | ')} | ${fn} | ${seo[slug]?.pass ? 'Pass' : 'Fail'} |`;
  }),
  '',
  '✓* = difference reviewed manually and accepted (reason in `verification-overrides.json`).',
  '',
  '## Accepted differences (manual review)',
  ...(Object.keys(overrides).length ? Object.entries(overrides).flatMap(([slug, ws]) => Object.entries(ws).map(([w, why]) => `- **${slug} @ ${w}px:** ${why}`)) : ['- None.']),
  '',
  '## Pre-existing issues reproduced from the live site',
  ...(preexisting.length ? preexisting.map(([slug, f]) => `- **${slug}:** ${[...new Set(f.preexisting)].join('; ')}`) : ['- None recorded.']),
  '',
  '## Known limitations and unresolved dependencies',
  'See the table in docs/DECISIONS.md ("Open dependencies / known gaps"). In short:',
  '- Ad-click tracking and the partner form need their serverless endpoints deployed (`PUBLIC_AD_TRACKING_ENDPOINT`, `PUBLIC_FORM_ENDPOINT`).',
  '- The blog and other non-page WordPress content stay on WordPress behind CloudFront path behaviours.',
  '- CookieYes: enable Google Consent Mode in its dashboard (the WordPress plugin bridge was removed).',
  '',
].join('\n');
fs.writeFileSync(path.join(ROOT, 'docs/REPORT.md'), md);
console.log(`docs/REPORT.md written (${completed}/${pages.length} completed)`);
