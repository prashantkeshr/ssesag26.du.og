/**
 * Build-time related-content index (server only — uses fs).
 * Loads every Pixabay detail-page record once, indexes by tag, and returns
 * tag-overlap neighbours so each static page ships real internal links.
 */
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

export interface RelatedItem {
  slug: string;
  type: string;
  division: 'sight' | 'hearing';
  name: string;
  thumb: string;
  views: number;
  category: string;
}

interface Rec extends RelatedItem { tags: Set<string>; creator: string }

const MAX_PER_TAG = 60;
const root = process.cwd();

function readJson(path: string): any {
  try { return JSON.parse(readFileSync(path, 'utf-8')); } catch { return null; }
}
function readDir(dir: string): any[] {
  const out: any[] = [];
  try {
    for (const f of readdirSync(dir)) {
      if (!f.endsWith('.json')) continue;
      const a = readJson(join(dir, f));
      if (Array.isArray(a)) out.push(...a);
    }
  } catch { /* absent */ }
  return out;
}

export function cleanName(title: string): string {
  return (title || '').replace(/\s+—\s+Free\b.*$/i, '').trim();
}

// Photos/vectors/illustrations are stored with _150 thumbs; _640 is a valid CDN size for the same asset
export function cardThumb(type: string, thumb: string): string {
  return ['photo', 'vector', 'illustration'].includes(type) ? thumb.replace('_150.', '_640.') : thumb;
}

let cache: { byTag: Map<string, Rec[]>; top: Map<string, Rec[]>; all: Map<string, Rec[]>; tagTotals: Map<string, number>; byCreator: Map<string, Rec[]>; pos: Map<string, number> } | null = null;

function load() {
  if (cache) return cache;
  const sources: { items: any[]; division: 'sight' | 'hearing' }[] = [
    { items: readDir(join(root, 'public', 'data', 'pb', 'chunks')),            division: 'sight' },
    { items: readDir(join(root, 'src', 'data', 'pb', 'legacy')),               division: 'sight' },
    { items: readDir(join(root, 'public', 'data', 'pb', 'videos', 'chunks')),  division: 'sight' },
    { items: readJson(join(root, 'public', 'data', 'pb', '3d', 'all.json')) ?? [], division: 'sight' },
    { items: readDir(join(root, 'public', 'data', 'pb', 'music', 'chunks')),   division: 'hearing' },
  ];

  const seen = new Set<string>();
  const byTag = new Map<string, Rec[]>();
  const top = new Map<string, Rec[]>();
  const byCreator = new Map<string, Rec[]>();

  for (const { items, division } of sources) {
    for (const it of items) {
      if (!it?.slug || !it.thumbnail || seen.has(it.slug)) continue;
      seen.add(it.slug);
      const type = it.type ?? (division === 'hearing' ? 'track' : 'photo');
      const tags: string[] = Array.isArray(it.tags) ? it.tags.slice(0, 12) : [];
      const rec: Rec = {
        slug: it.slug, type, division,
        name: cleanName(it.title) || it.slug,
        thumb: cardThumb(type, it.thumbnail),
        views: it.stats?.views ?? it.views ?? 0,
        category: it.category ?? '',
        tags: new Set(tags),
        creator: String(it.creatorName ?? it.creator_name ?? '').trim(),
      };
      if (rec.creator && !/^(unknown|pixabay contributor)$/i.test(rec.creator) && !/^p(x|vid|3d|mus)-user/i.test(rec.creator)) {
        const ck = `${division}:${rec.creator.toLowerCase()}`;
        let cl = byCreator.get(ck);
        if (!cl) byCreator.set(ck, (cl = []));
        cl.push(rec);
      }
      for (const t of tags) {
        let l = byTag.get(`${division}:${t}`);
        if (!l) byTag.set(`${division}:${t}`, (l = []));
        l.push(rec);
      }
      let tl = top.get(`${division}:${type}`);
      if (!tl) top.set(`${division}:${type}`, (tl = []));
      tl.push(rec);
    }
  }
  const byViews = (a: Rec, b: Rec) => b.views - a.views || (a.slug < b.slug ? -1 : 1);
  const all = new Map<string, Rec[]>();
  for (const [k, l] of top) { l.sort(byViews); all.set(k, [...l]); }
  const tagTotals = new Map<string, number>();
  for (const [k, l] of byTag) tagTotals.set(k, l.length);
  for (const l of byCreator.values()) l.sort(byViews);
  const pos = new Map<string, number>();
  for (const [, l] of all) l.forEach((r, i) => pos.set(r.slug, i));
  for (const l of byTag.values()) { l.sort(byViews); l.length = Math.min(l.length, MAX_PER_TAG); }
  for (const l of top.values()) { l.length = Math.min(l.length, 48); }
  cache = { byTag, top, all, tagTotals, byCreator, pos };
  return cache;
}

export function getRelatedItems(
  self: { slug: string; type: string; tags: string[] },
  division: 'sight' | 'hearing',
  n = 12,
): RelatedItem[] {
  const { byTag, top } = load();
  const mine = new Set(self.tags.slice(0, 12));
  const scored = new Map<string, { rec: Rec; score: number }>();

  for (const t of mine) {
    for (const rec of byTag.get(`${division}:${t}`) ?? []) {
      if (rec.slug === self.slug) continue;
      let shared = 0;
      for (const x of rec.tags) if (mine.has(x)) shared++;
      const score = shared * 1000 + (rec.type === self.type ? 500 : 0) + Math.log10(rec.views + 1) * 10;
      scored.set(rec.slug, { rec, score });
    }
  }

  const picked = [...scored.values()]
    .sort((a, b) => b.score - a.score || (a.rec.slug < b.rec.slug ? -1 : 1))
    .slice(0, n)
    .map(s => s.rec);

  if (picked.length < n) {
    const have = new Set(picked.map(r => r.slug));
    for (const rec of top.get(`${division}:${self.type}`) ?? []) {
      if (picked.length >= n) break;
      if (rec.slug !== self.slug && !have.has(rec.slug)) picked.push(rec);
    }
  }
  return picked.map(({ tags: _t, ...r }) => r);
}

const strip = ({ tags: _t, ...r }: Rec): RelatedItem => r;

/** Every indexed item of one type, most-viewed first (for paginated browse hubs). */
export function getAllByType(division: 'sight' | 'hearing', type: string): RelatedItem[] {
  return (load().all.get(`${division}:${type}`) ?? []).map(strip);
}

/** Top items carrying a tag (raw tag text), sight division first then hearing. */
export function getItemsForTag(tag: string, n = 36): { items: RelatedItem[]; total: number } {
  const { byTag, tagTotals } = load();
  const key = (d: string) => `${d}:${tag}`;
  const sight = byTag.get(key('sight')) ?? [];
  return { items: sight.slice(0, n).map(strip), total: tagTotals.get(key('sight')) ?? 0 };
}

export function listTypes(): { division: 'sight' | 'hearing'; type: string; count: number }[] {
  return [...load().all.entries()].map(([k, l]) => {
    const [division, type] = k.split(':');
    return { division: division as 'sight' | 'hearing', type, count: l.length };
  });
}

/** Other items by the same creator (most-viewed first). Empty for anonymous creators. */
export function getMoreFromCreator(self: { slug: string }, creatorName: string, division: 'sight' | 'hearing', n = 6): RelatedItem[] {
  if (!creatorName) return [];
  const list = load().byCreator.get(`${division}:${creatorName.trim().toLowerCase()}`) ?? [];
  return list.filter(r => r.slug !== self.slug).slice(0, n).map(strip);
}

/** Adjacent items in the same type's most-viewed ordering — gives every page a crawlable prev/next chain. */
export function getNeighbors(slug: string, division: 'sight' | 'hearing', type: string): { prev?: RelatedItem; next?: RelatedItem } {
  const { all, pos } = load();
  const list = all.get(`${division}:${type}`);
  const i = pos.get(slug);
  if (!list || i === undefined) return {};
  return { prev: list[i - 1] ? strip(list[i - 1]) : undefined, next: list[i + 1] ? strip(list[i + 1]) : undefined };
}
