/** New arrivals: items imported by scripts/import-new.mjs. They have no static page; they open in /view/?id=… */
import type { Media } from '@/types/index';

const BASE = '/data/pb/more';
const SHARDS = 64;
export const NEW_TYPES = ['photo', 'illustration', 'vector', 'video', 'track', 'model'] as const;

interface Compact {
  i: string; k: string; t: string; g: string[]; u: string; th: string; p: string; f: string;
  w?: number; h?: number; d?: number; v: number; l: number; s?: string;
}

const cache = new Map<string, Promise<any>>();
function getJson<T>(url: string, fallback: T): Promise<T> {
  if (!cache.has(url)) {
    cache.set(url, fetch(url).then(r => (r.ok ? r.json() : fallback)).catch(() => fallback));
  }
  return cache.get(url)!;
}

export function expand(c: Compact): Media {
  const w = c.w || 1, h = c.h || 1;
  const desc = `Free ${c.k} — ${c.g.slice(0, 4).join(', ')}.`;
  const data =
    c.k === 'video' ? { streamUrl: c.p, fullUrl: c.f, thumbnail: c.th, width: w, height: h, duration: c.d ?? 0, format: 'mp4' } :
    c.k === 'track' ? { streamUrl: c.p, downloadUrl: c.f, artworkUrl: c.th, duration: c.d ?? 0, format: 'MP3', waveformData: [] } :
    c.k === 'model' ? { sourceUrl: c.s, previewUrl: c.th, format: 'glb' } :
    { thumbnailUrl: c.th, previewUrl: c.p, fullUrl: c.f, width: w, height: h, aspectRatio: `${w}:${h}`, format: 'jpg', altText: c.t, colors: [] };
  return {
    id: c.i, slug: c.i, type: c.k as Media['type'], division: c.k === 'track' ? 'hearing' : 'sight',
    title: c.t, description: desc, creator: '', creatorName: c.u, thumbnail: c.th, category: 'general',
    tags: c.g, moods: [], styles: [], colors: [],
    orientation: w > h * 1.1 ? 'landscape' : h > w * 1.1 ? 'portrait' : 'square',
    license: 'pixabay', attribution: c.u, source: 'pixabay', featured: false, trending: false, editorsPick: false,
    stats: { views: c.v, downloads: 0, likes: c.l, saves: 0 },
    createdAt: '', updatedAt: '', seo: { title: c.t, description: desc, keywords: c.g }, data,
    viewer: true,
  } as unknown as Media;
}

export async function newMeta() {
  return getJson<{ total: number; chunks: Record<string, number>; counts: Record<string, number> }>(
    `${BASE}/meta.json`, { total: 0, chunks: {}, counts: {} });
}

/** Page 0 is the newest chunk of that type. Returns [] past the end. */
export async function newPage(type: string, page: number): Promise<Media[]> {
  const n = ((await newMeta()).chunks[type] ?? 0) - 1 - page;
  if (n < 0) return [];
  return (await getJson<Compact[]>(`${BASE}/list/${type}/${n}.json`, [])).map(expand);
}

export async function newById(id: string): Promise<Media | null> {
  const num = Number(id.split('-')[1]);
  if (!Number.isFinite(num)) return null;
  const where = (await getJson<Record<string, string>>(`${BASE}/index/${num % SHARDS}.json`, {}))[id];
  if (!where) return null;
  const hit = (await getJson<Compact[]>(`${BASE}/list/${where}.json`, [])).find(c => c.i === id);
  return hit ? expand(hit) : null;
}

export async function newByTag(tag: string): Promise<Media[]> {
  return (await getJson<Compact[]>(`${BASE}/tags/${encodeURIComponent(tag)}.json`, [])).map(expand);
}
