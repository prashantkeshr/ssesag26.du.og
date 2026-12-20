import { useEffect, useRef } from 'react';
import { ADS, adsActive } from '@/config/ads';

declare global { interface Window { adsbygoogle?: unknown[] } }

let scriptRequested = false;
function ensureScript() {
  if (scriptRequested || typeof document === 'undefined') return;
  scriptRequested = true;
  const s = document.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS.client}`;
  document.head.appendChild(s);
}

/**
 * Native in-feed ad card. Same shell as a MediaCard so it sits naturally in the grid,
 * with a small visible "Ad" tag (required by ad policies). Renders nothing unless ads are active.
 */
export function AdCard() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!adsActive()) return;
    const el = ref.current;
    if (!el) return;
    // Load the network script and request the ad only when the card is near the viewport.
    const io = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      ensureScript();
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* blocked */ }
    }, { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!adsActive()) return null;

  return (
    <div
      ref={ref}
      className="relative rounded-xl overflow-hidden bg-senses-surface border border-senses-border mb-4 break-inside-avoid"
      style={{ minHeight: 280 }}
      data-ad-card
    >
      <span className="absolute top-2 left-2 z-10 px-1.5 py-0.5 rounded bg-black/55 text-white/80 text-[9px] uppercase tracking-wider">
        {ADS.label}
      </span>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', minHeight: 280 }}
        data-ad-client={ADS.client}
        data-ad-slot={ADS.feedSlot}
        data-ad-format="fluid"
        {...(ADS.feedLayoutKey ? { 'data-ad-layout-key': ADS.feedLayoutKey } : {})}
      />
    </div>
  );
}
