import { useEffect, useState } from 'react';
import { Turntable } from './Turntable';
import type { Media } from '@/types/index';
import { MediaCard } from './MediaCard';
import { MediaActions } from './MediaActions';
import { newById, newByTag } from '@/lib/utils/viewerData';

function Stage({ media }: { media: Media }) {
  const d = media.data as any;
  const kind = media.type as string;

  if (kind === 'video') {
    return <video src={d.streamUrl} poster={media.thumbnail} controls playsInline className="w-full max-h-[70vh] bg-black rounded-xl" />;
  }
  if (kind === 'track') {
    return (
      <div className="flex flex-col items-center gap-5 p-8 rounded-xl bg-senses-surface border border-senses-border">
        {media.thumbnail && <img src={media.thumbnail} alt="" className="w-48 h-48 rounded-xl object-cover" />}
        <audio src={d.streamUrl} controls preload="none" className="w-full max-w-lg" />
      </div>
    );
  }
  if (kind === 'model') return <Turntable preview={media.thumbnail} alt={media.title} />;
  return <img src={d.previewUrl} alt={media.title} className="mx-auto max-h-[75vh] max-w-full rounded-xl" />;
}

export function ViewerPage() {
  const [media, setMedia]     = useState<Media | null | undefined>(undefined);
  const [related, setRelated] = useState<Media[]>([]);

  useEffect(() => {
    const id = new URLSearchParams(location.search).get('id') ?? '';
    newById(id).then(async m => {
      setMedia(m);
      if (!m) return;
      document.title = `${m.title} — Senses`;
      const tag = m.tags[0]?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (tag) setRelated((await newByTag(tag)).filter(r => r.id !== m.id).slice(0, 9));
    });
  }, []);

  if (media === undefined) return <p className="py-32 text-center text-senses-text-3 text-sm">Loading…</p>;
  if (media === null) {
    return (
      <p className="py-32 text-center text-senses-text-3 text-sm">
        This item was not found. <a href="/new/" className="underline">See new arrivals</a>
      </p>
    );
  }

  return (
    <div>
      <Stage media={media} />
      <h1 className="text-senses-text text-2xl font-light mt-6 mb-1">{media.title}</h1>
      <p className="text-senses-text-3 text-sm mb-4">
        By {(media as any).creatorName} · Free to use · <a href="/sources/" className="underline underline-offset-2">Source</a>
      </p>
      <MediaActions media={media} />
      <ul className="flex flex-wrap gap-2 mt-5 list-none p-0">
        {media.tags.map(t => (
          <li key={t}><a href={`/search/?q=${encodeURIComponent(t)}`} className="inline-block px-3 py-1.5 rounded-lg border border-senses-border text-senses-text-3 text-xs hover:text-senses-text">{t}</a></li>
        ))}
      </ul>
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-senses-text text-sm font-medium mb-4">More like this</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {related.map(r => <MediaCard key={r.id} media={r} layout="grid" />)}
          </div>
        </section>
      )}
    </div>
  );
}
