// The stylesheets pages link to: shared chunks, page remainders and stylesheets placed in
// markup (see src/lib/styles.ts).
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { pageStyleIds } from '../../lib/design';
import { linkedStylesheets, pageStyles } from '../../lib/styles';

export const getStaticPaths = (async () => {
  const bundles = new Map<string, string>();
  for (const { data } of await getCollection('pages')) {
    for (const { hash, css } of pageStyles(pageStyleIds(data))) bundles.set(hash, css);
  }
  for (const { hash, css } of linkedStylesheets()) bundles.set(hash, css);
  return [...bundles].map(([bundle, css]) => ({ params: { bundle }, props: { css } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => new Response(props.css, { headers: { 'content-type': 'text/css; charset=utf-8' } });
