import type { APIRoute } from 'astro';
import { getSitemapGroups, URLSET_OPEN } from '@/lib/utils/sitemapBuild';

export async function getStaticPaths() {
  const groups = await getSitemapGroups();
  return [...groups.keys()].map(name => ({ params: { name } }));
}

export const GET: APIRoute = async ({ params }) => {
  const groups = await getSitemapGroups();
  const entries = groups.get(params.name as string) ?? [];
  return new Response([URLSET_OPEN, ...entries, `</urlset>`].join('\n'), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
