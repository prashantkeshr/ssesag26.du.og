import { useEffect, useState } from 'react';
import type { Media } from '@/types/index';
import { MediaCard } from './MediaCard';
import { AdCard } from '@/components/ads/AdCard';
import { withAds, isAd } from '@/lib/utils/adPlacement';
import { newMeta, newPage, NEW_TYPES } from '@/lib/utils/viewerData';

const LABELS: Record<string, string> = {
  photo: 'Photos', illustration: 'Illustrations', vector: 'Vectors', video: 'Videos', track: 'Music', model: '3D models',
};

export function NewArrivals() {
  const [type, setType]     = useState<string>('photo');
  const [pages, setPages]   = useState(2);
  const [items, setItems]   = useState<Media[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const t = new URLSearchParams(location.search).get('type');
    if (t && (NEW_TYPES as readonly string[]).includes(t)) setType(t);
    newMeta().then(m => setCounts(m.counts));
  }, []);

  useEffect(() => {
    let off = false;
    Promise.all(Array.from({ length: pages }, (_, p) => newPage(type, p))).then(r => { if (!off) setItems(r.flat()); });
    return () => { off = true; };
  }, [type, pages]);

  const pick = (t: string) => {
    if (t === type) return;
    setItems([]); setPages(2); setType(t);
    history.replaceState(null, '', `?type=${t}`);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-6">
        {NEW_TYPES.map(t => (
          <button key={t} onClick={() => pick(t)}
            className={`px-3.5 py-2 rounded-lg text-xs border transition-colors ${type === t
              ? 'bg-senses-surface-3 border-senses-border-2 text-senses-text'
              : 'border-senses-border text-senses-text-3 hover:text-senses-text'}`}>
            {LABELS[t]}{counts[t] ? ` · ${counts[t].toLocaleString()}` : ''}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {withAds(items, `new:${type}`).map(item =>
          isAd(item) ? <AdCard key={item.key} /> : <MediaCard key={item.id} media={item} layout="grid" />
        )}
      </div>

      {items.length > 0 && items.length < (counts[type] ?? 0) && (
        <div className="mt-10 flex justify-center">
          <button onClick={() => setPages(p => p + 1)}
            className="px-8 py-3 rounded-xl bg-senses-surface border border-senses-border text-senses-text-2 text-sm hover:text-senses-text">
            Load More
          </button>
        </div>
      )}
    </div>
  );
}
