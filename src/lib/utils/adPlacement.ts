import { ADS, adsActive } from '@/config/ads';

export interface AdItem { __ad: true; key: string }
export type WithAds<T> = T | AdItem;

export const isAd = (x: unknown): x is AdItem => !!x && (x as AdItem).__ad === true;

// Small deterministic PRNG so ad positions are random-looking but stable between renders.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/**
 * Insert native ad slots at pseudo-random gaps (ADS.everyMin..everyMax items apart).
 * Positions depend only on `seed` and the index, so loading more items never moves ads
 * that are already on screen. Returns the list unchanged while ads are inactive.
 */
export function withAds<T>(items: T[], seed: string): WithAds<T>[] {
  if (!adsActive() || items.length < ADS.everyMin) return items;
  const rand = rng(hash(seed));
  const out: WithAds<T>[] = [];
  let next = ADS.everyMin + Math.floor(rand() * (ADS.everyMax - ADS.everyMin + 1));
  let ads = 0;
  items.forEach((it, i) => {
    out.push(it);
    if (i + 1 === next && ads < ADS.maxPerGrid) {
      out.push({ __ad: true, key: `ad-${seed}-${ads}` });
      ads++;
      next += ADS.everyMin + Math.floor(rand() * (ADS.everyMax - ADS.everyMin + 1));
    }
  });
  return out;
}
