/**
 * build-creator-index.mjs
 * Aggregates Pixabay creator data from all 4 media type chunk directories.
 * Run: node scripts/build-creator-index.mjs
 *
 * Outputs:
 *   src/data/pb/creators-index.json        — top 500 creators (for SSG)
 *   public/data/pb/creators/{id}.json      — individual creator pages
 */

import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT  = join(__dir, '..');

const CHUNK_DIRS = {
  images: join(ROOT, 'public', 'data', 'pb', 'images', 'chunks'),
  videos: join(ROOT, 'public', 'data', 'pb', 'videos', 'chunks'),
  music:  join(ROOT, 'public', 'data', 'pb', 'music',  'chunks'),
  models: join(ROOT, 'public', 'data', 'pb', '3d',     'chunks'),
};

const CREATORS_OUT  = join(ROOT, 'public', 'data', 'pb', 'creators');
const SRC_INDEX_OUT = join(ROOT, 'src', 'data', 'pb', 'creators-index.json');

mkdirSync(CREATORS_OUT, { recursive: true });

function extractUserId(creatorId) {
  // pb-user-123, pvid-user-123, pmus-user-123, p3d-user-123 → '123'
  const m = creatorId?.match(/\d+$/);
  return m ? m[0] : creatorId;
}

function slugify(t) {
  return (t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/, '');
}

function readChunkDir(dirPath) {
  try {
    return readdirSync(dirPath)
      .filter(f => f.endsWith('.json'))
      .flatMap(f => {
        try { return JSON.parse(readFileSync(join(dirPath, f), 'utf-8')); }
        catch { return []; }
      });
  } catch { return []; }
}

console.log('Reading all media chunks…');
const t0 = Date.now();

const creatorMap = new Map(); // userId → creator record

function mergeItem(item, division, typeLabel) {
  const userId = extractUserId(item.creator ?? item.creatorId ?? '');
  if (!userId || userId === 'Unknown') return;

  const name   = item.creatorName || item.attribution || 'Unknown';
  const avatar = item.creatorAvatar || '';

  if (!creatorMap.has(userId)) {
    creatorMap.set(userId, {
      userId,
      id:          `pb-creator-${userId}`,
      username:    slugify(name),
      displayName: name,
      avatar:      avatar,
      stats: { images: 0, videos: 0, music: 0, models: 0, totalViews: 0, totalDownloads: 0, totalLikes: 0 },
      topTags:     new Map(),
      recentMedia: [],
    });
  }

  const c = creatorMap.get(userId);
  if (!c.avatar && avatar) c.avatar = avatar;
  if (c.displayName === 'Unknown' && name !== 'Unknown') c.displayName = name;

  c.stats[typeLabel] = (c.stats[typeLabel] || 0) + 1;
  c.stats.totalViews     += item.stats?.views     || 0;
  c.stats.totalDownloads += item.stats?.downloads || 0;
  c.stats.totalLikes     += item.stats?.likes     || 0;

  for (const tag of (item.tags || []).slice(0, 5)) {
    c.topTags.set(tag, (c.topTags.get(tag) || 0) + 1);
  }

  if (c.recentMedia.length < 12) {
    c.recentMedia.push({
      id:        item.id,
      slug:      item.slug,
      type:      item.type,
      division,
      title:     item.title,
      thumbnail: item.thumbnail || item.data?.thumbnail || item.data?.coverUrl || '',
      views:     item.stats?.views || 0,
      tags:      (item.tags || []).slice(0, 4),
    });
  }
}

for (const item of readChunkDir(CHUNK_DIRS.images)) mergeItem(item, 'sight',   'images');
for (const item of readChunkDir(CHUNK_DIRS.videos)) mergeItem(item, 'sight',   'videos');
for (const item of readChunkDir(CHUNK_DIRS.music))  mergeItem(item, 'hearing', 'music');
for (const item of readChunkDir(CHUNK_DIRS.models)) mergeItem(item, 'sight',   'models');

console.log(`Aggregated ${creatorMap.size.toLocaleString()} unique creators in ${((Date.now()-t0)/1000).toFixed(1)}s`);

// Sort by total views, take top 500 for SSG
const sorted = [...creatorMap.values()]
  .filter(c => c.displayName !== 'Unknown' && c.stats.totalViews > 0)
  .sort((a, b) => b.stats.totalViews - a.stats.totalViews);

function finalise(c) {
  const topTags = [...c.topTags.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([tag]) => tag);
  const totalMedia = c.stats.images + c.stats.videos + c.stats.music + c.stats.models;
  return {
    id:          c.id,
    userId:      c.userId,
    username:    c.username || slugify(c.displayName),
    displayName: c.displayName,
    avatar:      c.avatar,
    bio:         `${c.displayName} shares free ${topTags.slice(0,3).join(', ')} content on Senses. Royalty-free — no attribution required.`,
    location:    '',
    website:     '',
    specialties: topTags.slice(0, 6),
    joinedAt:    '',
    verified:    c.stats.totalViews > 1_000_000,
    featured:    c.stats.totalViews > 5_000_000,
    source:      'pixabay',
    stats: {
      mediaCount:     totalMedia,
      images:         c.stats.images,
      videos:         c.stats.videos,
      music:          c.stats.music,
      models:         c.stats.models,
      totalViews:     c.stats.totalViews,
      totalDownloads: c.stats.totalDownloads,
      totalLikes:     c.stats.totalLikes,
      followers:      Math.floor(c.stats.totalViews / 50),
    },
    topTags,
    recentMedia: c.recentMedia,
  };
}

// Write individual creator files (all creators with > 0 views)
let written = 0;
for (const c of sorted) {
  const data = finalise(c);
  writeFileSync(join(CREATORS_OUT, `${c.id}.json`), JSON.stringify(data));
  written++;
}
console.log(`→ ${written} creator files in public/data/pb/creators/`);

// Write top-500 SSG index
const top500 = sorted.slice(0, 500).map(c => {
  const f = finalise(c);
  return {
    id:          f.id,
    userId:      f.userId,
    username:    f.username,
    displayName: f.displayName,
    avatar:      f.avatar,
    verified:    f.verified,
    featured:    f.featured,
    specialties: f.specialties,
    stats:       f.stats,
  };
});
writeFileSync(SRC_INDEX_OUT, JSON.stringify(top500));
console.log(`→ creators-index.json (${top500.length} creators)`);
console.log(`Done in ${((Date.now()-t0)/1000).toFixed(1)}s`);
