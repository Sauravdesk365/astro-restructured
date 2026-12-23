// The stylesheet bundles pages link to: shared chunks and page remainders (see src/lib/styles.ts).
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { pageStyles } from '../../lib/styles';

export const getStaticPaths = (async () => {
  const bundles = new Map<string, string>();
  for (const { data } of await getCollection('pages')) {
    for (const { hash, css } of pageStyles(data.styles)) bundles.set(hash, css);
  }
  return [...bundles].map(([bundle, css]) => ({ params: { bundle }, props: { css } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => new Response(props.css, { headers: { 'content-type': 'text/css; charset=utf-8' } });
