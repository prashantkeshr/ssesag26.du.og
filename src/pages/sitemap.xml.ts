import type { APIRoute } from 'astro';
import { getSitemapGroups, SITE } from '@/lib/utils/sitemapBuild';

const TODAY = new Date().toISOString().split('T')[0];

export const GET: APIRoute = async () => {
  const groups = await getSitemapGroups();
  const body = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...[...groups.keys()].map(name => `  <sitemap>\n    <loc>${SITE}/sitemap-${name}.xml</loc>\n    <lastmod>${TODAY}</lastmod>\n  </sitemap>`),
    `</sitemapindex>`,
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
