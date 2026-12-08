import type { APIRoute } from 'astro';
import { getSitemapGroups, SITE, CONTENT_UPDATED } from '@/lib/utils/sitemapBuild';


export const GET: APIRoute = async () => {
  const groups = await getSitemapGroups();
  const body = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...[...groups.keys()].map(name => `  <sitemap>\n    <loc>${SITE}/sitemap-${name}.xml</loc>\n    <lastmod>${CONTENT_UPDATED}</lastmod>\n  </sitemap>`),
    `</sitemapindex>`,
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
