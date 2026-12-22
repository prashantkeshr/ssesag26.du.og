/** Build-time sitemap groups. Each group becomes one sitemap file listed in the sitemap index. */
import { guides } from '@/data/guides';
import { provider } from '@/lib/providers';
import topTagsRaw from '@data/pb/top-tags.json';
import { slugifyTag } from '@/lib/utils/formatters';
import { getAllByType, listTypes } from '@/lib/utils/relatedIndex';
import { BROWSE_TYPES, BROWSE_PAGE_SIZE } from '@/lib/utils/browse';

export const SITE = 'https://senses.dhurta.org';
const TODAY = new Date().toISOString().split('T')[0];
/** Date detail/browse/tag page content last changed. Bump only when templates or data change, never per build. */
export const CONTENT_UPDATED = '2026-12-05';
const PB_LICENSE = 'https://pixabay.com/service/license-summary/';
const CHUNK = 5000;

export function escXml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

interface UrlOpts { priority?: string; freq?: string; lastmod?: string; image?: { loc: string; title: string } }

function url(path: string, opts: UrlOpts = {}): string {
  const { priority, freq, lastmod = CONTENT_UPDATED, image } = opts;
  const p = path === '/' || path.endsWith('/') ? path : path + '/';
  let x = `  <url>\n    <loc>${SITE}${p}</loc>`;
  if (lastmod) x += `\n    <lastmod>${lastmod}</lastmod>`;
  if (freq) x += `\n    <changefreq>${freq}</changefreq>`;
  if (priority) x += `\n    <priority>${priority}</priority>`;
  if (image) {
    x += `\n    <image:image>\n      <image:loc>${escXml(image.loc)}</image:loc>\n      <image:title>${escXml(image.title)}</image:title>\n      <image:license>${PB_LICENSE}</image:license>\n    </image:image>`;
  }
  return x + `\n  </url>`;
}

export const URLSET_OPEN =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`;

let groups: Map<string, string[]> | null = null;

export async function getSitemapGroups(): Promise<Map<string, string[]>> {
  if (groups) return groups;
  const g = new Map<string, string[]>();

  const [allMedia, allCreators, allCollections] = await Promise.all([
    provider.getMedia({}), provider.getCreators(500), provider.getCollections(),
  ]);

  const seen = new Set<string>();
  const key = (d: string, t: string, s: string) => `/${d}/${t}/${s}`;

  // ── core ───────────────────────────────────────────────────────────
  const core: string[] = [
    url('/', { priority: '1.0', freq: 'daily' }),
    url('/sight', { priority: '0.9', freq: 'daily' }),
    url('/hearing', { priority: '0.9', freq: 'daily' }),
    url('/explore', { priority: '0.8', freq: 'daily' }),
    url('/discover', { priority: '0.8', freq: 'daily' }),
    url('/gallery', { priority: '0.8', freq: 'daily' }),
    url('/collections', { priority: '0.7', freq: 'weekly' }),
    url('/trending', { priority: '0.7', freq: 'daily' }),
    url('/editorial', { priority: '0.7', freq: 'weekly' }),
    url('/search', { priority: '0.5', freq: 'weekly' }),
    url('/browse', { priority: '0.8', freq: 'weekly' }),
    url('/about', { priority: '0.7', freq: 'monthly' }),
    url('/faq', { priority: '0.7', freq: 'monthly' }),
    url('/creators', { priority: '0.7', freq: 'weekly' }),
    url('/licensing', { priority: '0.6', freq: 'monthly' }),
    url('/sources', { priority: '0.5', freq: 'monthly' }),
    url('/new', { priority: '0.7', freq: 'weekly' }),
    url('/guides', { priority: '0.7', freq: 'monthly' }),
    ...guides.map(g => url(`/guides/${g.slug}`, { priority: '0.7', freq: 'monthly' })),
    url('/privacy', { priority: '0.5', freq: 'monthly' }),
    url('/terms', { priority: '0.5', freq: 'monthly' }),
    url('/royalty-free-images', { priority: '0.9', freq: 'weekly' }),
    url('/free-photos', { priority: '0.9', freq: 'weekly' }),
    url('/free-illustrations', { priority: '0.9', freq: 'weekly' }),
    url('/free-vectors', { priority: '0.9', freq: 'weekly' }),
    ...['photos', 'videos', 'illustrations', 'wallpapers', '3d-models'].map(s => url(`/sight/${s}`, { priority: '0.8' })),
    ...['music', 'sounds', 'ambient', 'lo-fi'].map(s => url(`/hearing/${s}`, { priority: '0.8' })),
  ];

  // browse hubs
  for (const t of BROWSE_TYPES) {
    const pages = Math.ceil(getAllByType(t.division, t.type).length / BROWSE_PAGE_SIZE);
    for (let p = 1; p <= pages; p++) core.push(url(p === 1 ? `/browse/${t.type}` : `/browse/${t.type}/${p}`, { priority: p <= 3 ? '0.7' : '0.5' }));
  }

  // curated detail pages
  for (const m of allMedia) {
    const k = key(m.division, m.type, m.slug);
    if (seen.has(k)) continue;
    seen.add(k);
    const thumb = (m as any).data?.thumbnailUrl ?? (m as any).thumbnail ?? '';
    const lastmod = m.createdAt ? new Date(m.createdAt).toISOString().split('T')[0] : CONTENT_UPDATED;
    core.push(url(k, { priority: '0.8', freq: 'monthly', lastmod, image: m.division === 'sight' && thumb ? { loc: thumb, title: m.title } : undefined }));
  }
  allCreators.forEach(c => core.push(url(`/creator/${c.id}`, { priority: '0.6' })));
  allCollections.forEach(c => core.push(url(`/collections/${c.slug}`, { priority: '0.6', freq: 'monthly' })));
  [...new Set(allMedia.flatMap(m => m.moods))].forEach(m => core.push(url(`/mood/${encodeURIComponent(m)}`, { priority: '0.6', freq: 'weekly' })));
  [...new Set(allMedia.flatMap(m => m.styles))].forEach(s => core.push(url(`/style/${encodeURIComponent(s)}`, { priority: '0.6', freq: 'weekly' })));
  g.set('core', core);

  // ── tags ───────────────────────────────────────────────────────────
  const tagSlugs = new Set<string>();
  allMedia.flatMap(m => m.tags).forEach(t => { const s = slugifyTag(t); if (s) tagSlugs.add(s); });
  topTagsRaw.forEach(({ slug }: { slug: string }) => tagSlugs.add(slug));
  g.set('tags', [...tagSlugs].map(s => url(`/tag/${s}`, { priority: '0.6' })));

  // ── catalogue detail pages, most-viewed first, split per type ──────
  for (const { division, type } of listTypes()) {
    const entries: string[] = [];
    for (const it of getAllByType(division, type)) {
      const k = key(it.division, it.type, it.slug);
      if (seen.has(k)) continue;
      seen.add(k);
      entries.push(url(k, { image: division === 'sight' ? { loc: it.thumb, title: it.name } : undefined }));
    }
    for (let i = 0, n = 1; i < entries.length; i += CHUNK, n++) g.set(`${type}-${n}`, entries.slice(i, i + CHUNK));
  }

  groups = g;
  return g;
}
