import type { Media } from '@/types/index';
import { pixabayProvider }      from '@/lib/providers/pixabayProvider';
import { pixabayVideoProvider } from '@/lib/providers/pixabayVideoProvider';
import { pixabayMusicProvider } from '@/lib/providers/pixabayMusicProvider';
import { newById } from '@/lib/utils/viewerData';

let models: Promise<Map<string, Media>> | null = null;

function loadModels(): Promise<Map<string, Media>> {
  if (!models) {
    models = fetch('/data/pb/3d/all.json')
      .then(r => (r.ok ? r.json() : []))
      .then((arr: any[]) => new Map(arr.map(m => [m.id, withDefaults(m)])))
      .catch(() => new Map());
  }
  return models;
}

function withDefaults(m: any): Media {
  return {
    moods: [], tags: [], license: 'pixabay',
    stats: { views: 0, downloads: 0, likes: 0, comments: 0 },
    ...m,
  } as Media;
}

async function resolveOne(id: string): Promise<Media | null> {
  const fresh = await newById(id);
  if (fresh) return fresh;
  try {
    if (id.startsWith('pvid-')) return await pixabayVideoProvider.getMediaById(id);
    if (id.startsWith('pmus-')) return await pixabayMusicProvider.getMediaById(id);
    if (id.startsWith('p3d-'))  return (await loadModels()).get(id) ?? null;
    return (await pixabayProvider.getMediaById?.(id)) ?? null;
  } catch {
    return null;
  }
}

/**
 * Look up media (photos, videos, music tracks, 3D models) by id for items that are
 * not part of the statically bundled curated set. Unknown ids are skipped.
 */
export async function resolveMediaByIds(ids: string[], known: Media[] = []): Promise<Media[]> {
  const have = new Set(known.map(m => m.id));
  const missing = [...new Set(ids)].filter(id => !have.has(id));
  const found = await Promise.all(missing.map(resolveOne));
  return found.filter(Boolean) as Media[];
}
