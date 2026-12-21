// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.desk365.io',
  // WordPress served every page with a trailing slash; keep identical URLs. Slash-less
  // URLs are 301-redirected in production by deploy/cloudfront-viewer-request.js; the
  // local dev/preview servers answer them with a 404.
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
  // Page markup is carried over verbatim from the original site; whitespace inside
  // inline-block layouts is significant, so HTML is not compressed.
  compressHTML: false,
  devToolbar: { enabled: false },
});
