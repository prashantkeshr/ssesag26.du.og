/**
 * Adds NEW media from the offline datasets to public/data/pb/more/.
 * New items have no static page; they open in the shared viewer (/view/?id=…).
 * Append-only: earlier batches are never removed, so their addresses keep working.
 *
 *   node scripts/import-new.mjs --dry                 report what would be added
 *   node scripts/import-new.mjs                       weekly batch (default quotas)
 *   node scripts/import-new.mjs --images 20000 --videos 5000 --music 10000
 */
import { createReadStream, readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'fs';
import { createInterface } from 'readline';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'public', 'data', 'pb');
const OUT  = join(DATA, 'more');
const SRC  = process.env.SENSES_DATASETS ?? 'S:/Projects/scaps';

const args = process.argv.slice(2);
const DRY  = args.includes('--dry');
const num  = (name, def) => { const i = args.indexOf(name); return i >= 0 ? Number(args[i + 1]) : def; };
const QUOTA = { img: num('--images', 2000), vid: num('--videos', 500), mus: num('--music', 1000), '3d': num('--models', 5000) };

const CHUNK = 60, SHARDS = 64, TAG_COUNT = 2000, TAG_ITEMS = 30;

const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cap  = s => s.charAt(0).toUpperCase() + s.slice(1);
const titleFrom = (name, label) => {
  const w = String(name || '').replace(/,\s*/g, ' ').trim().split(/\s+/).slice(0, 5).join(' ');
  return `${cap(w || 'Untitled')} — ${label}`.slice(0, 70);
};
const splitTags = t => (Array.isArray(t) ? t : String(t || '').split(','))
  .map(x => String(x).trim().toLowerCase()).filter(Boolean).slice(0, 8);

// ── Record builders: compact shape, expanded in src/lib/utils/viewerData.ts ──
function image(r) {
  if (!r.isGRated || r.isAiGenerated || !r.previewURL?.includes('_150.')) return null;
  const k = r.type === 'photo' ? 'photo' : r.type === 'illustration' ? 'illustration' : 'vector';
  return {
    i: `px-${r.id}`, k, t: titleFrom(r.name || r.tags, k === 'photo' ? 'Free Photo' : k === 'vector' ? 'Free Vector' : 'Free Illustration'),
    g: splitTags(r.tags), u: r.user || 'Unknown', th: r.previewURL,
    p: r.previewURL.replace('_150.', '_640.'), f: r.previewURL.replace('_150.', '_1280.'),
    w: r.webformatWidth || 640, h: r.webformatHeight || 480, v: r.views || 0, l: r.likes || 0, rank: r.views || 0,
  };
}
function video(r) {
  if (!r.isGRated || r.isAiGenerated) return null;
  const q = r.videos || {};
  const stream = q.medium?.url || q.small?.url || q.tiny?.url;
  if (!stream) return null;
  const poster = q.medium?.thumbnail || q.small?.thumbnail || q.large?.thumbnail || '';
  return {
    i: `pvid-${r.id}`, k: 'video', t: titleFrom(r.name || r.tags, r.type === 'animation' ? 'Free Animation' : 'Free Stock Video'),
    g: splitTags(r.tags), u: r.user || 'Unknown', th: poster, p: stream, f: (q.large?.url && q.large.width > 0 ? q.large.url : stream),
    w: q.medium?.width || 1280, h: q.medium?.height || 720, d: r.duration || 0, v: r.views || 0, l: r.likes || 0, rank: r.views || 0,
  };
}
function music(r) {
  const id = String(r.source_page_url || '').match(/-(\d+)\/?$/)?.[1];
  if (!id || !r.direct_audio_stream_url) return null;
  return {
    i: `pmus-${id}`, k: 'track', t: r.track_name || 'Untitled Track', g: splitTags(r.tags), u: r.artist_name || 'Unknown Artist',
    th: r.album_cover_thumbnail_url || '', p: r.direct_audio_stream_url, f: r.download_url || r.direct_audio_stream_url,
    d: r.duration_seconds || 0, v: r.views_count || 0, l: r.likes_count || 0, rank: r.likes_count || 0,
  };
}
function model(r) {
  if (!r.page_url || !r.cdn_preview_png) return null;
  return {
    i: `p3d-${r.asset_id}`, k: 'model', t: `${r.model_name || r.title || 'Untitled'} — Free 3D Model`, g: splitTags(r.tags),
    u: r.author?.name || 'Unknown', th: r.cdn_preview_png, p: '', f: '', s: r.page_url || '', // the harvested .glb address is a guess; link the source page
    w: 1, h: 1, v: 0, l: 0, rank: Number(r.asset_id) || 0,
  };
}

const SOURCES = [
  ['img', 'pixabay_dataset_master/general.jsonl',            image],
  ['vid', 'pixabay_videos_dataset/videos.jsonl',             video],
  ['mus', 'pixabay_audio_dataset/extracted_music.jsonl',     music],
  ['3d',  'pixabay_3d_harvest/pixabay_3d_dataset.jsonl',     model],
];

// ── Everything already on the site (static pages or an earlier batch) ──
const have = new Set();
const ID = /"(?:id|i)":"((?:px|pvid|pmus|p3d)-\d+)"/g;
function scan(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const f = join(dir, e.name);
    if (e.isDirectory()) scan(f);
    else if (e.name.endsWith('.json')) for (const m of readFileSync(f, 'utf8').matchAll(ID)) have.add(m[1]);
  }
}
scan(DATA);
scan(join(ROOT, 'src', 'data', 'pb'));
const indexDir = join(OUT, 'index');
if (existsSync(indexDir)) for (const f of readdirSync(indexDir)) Object.keys(JSON.parse(readFileSync(join(indexDir, f), 'utf8'))).forEach(k => have.add(k));

// ── Select the batch ──
const batch = [];
const report = {};
for (const [kind, file, build] of SOURCES) {
  const path = join(SRC, file);
  if (!existsSync(path)) { console.error(`Dataset not found: ${path}`); process.exit(1); }
  const found = new Map();
  for await (const line of createInterface({ input: createReadStream(path, 'utf8'), crlfDelay: Infinity })) {
    let r; try { r = JSON.parse(line); } catch { continue; } // tolerate a half-written last line
    const rec = build(r);
    if (rec && !have.has(rec.i)) found.set(rec.i, rec);
  }
  const take = [...found.values()].sort((a, b) => b.rank - a.rank).slice(0, QUOTA[kind]);
  report[kind] = { available: found.size, adding: take.length };
  batch.push(...take);
}
console.log(JSON.stringify({ total: batch.length, ...report }));
if (DRY || !batch.length) process.exit(0);

// ── Write: new list chunks only; the highest chunk number is the newest ──
const read = (f, def) => existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : def;
mkdirSync(indexDir, { recursive: true });
mkdirSync(join(OUT, 'tags'), { recursive: true });
const meta = read(join(OUT, 'meta.json'), { total: 0, chunks: {}, counts: {}, batches: [] });
const shards = Array.from({ length: SHARDS }, (_, n) => read(join(indexDir, `${n}.json`), {}));
const byType = {};
for (const r of batch) (byType[r.k] ??= []).push(r);
for (const [type, items] of Object.entries(byType)) {
  items.sort((a, b) => a.rank - b.rank); // weakest first, so the best land in the highest chunk
  const dir = join(OUT, 'list', type);
  mkdirSync(dir, { recursive: true });
  let n = meta.chunks[type] ?? 0;
  for (let i = 0; i < items.length; i += CHUNK, n++) {
    const part = items.slice(i, i + CHUNK).reverse().map(({ rank, ...r }) => r);
    writeFileSync(join(dir, `${n}.json`), JSON.stringify(part));
    for (const r of part) shards[Number(r.i.split('-')[1]) % SHARDS][r.i] = `${type}/${n}`;
  }
  meta.chunks[type] = n;
  meta.counts[type] = (meta.counts[type] ?? 0) + items.length;
}
shards.forEach((s, n) => writeFileSync(join(indexDir, `${n}.json`), JSON.stringify(s)));

// ── Tag files for search ──
const tagMap = new Map();
for (const { rank, ...r } of [...batch].sort((a, b) => b.rank - a.rank))
  for (const t of new Set(r.g.map(slug).filter(Boolean))) (tagMap.get(t) ?? tagMap.set(t, []).get(t)).push(r);
const existing = new Set(readdirSync(join(OUT, 'tags')).map(f => f.slice(0, -5)));
const top = [...tagMap].sort((a, b) => b[1].length - a[1].length);
let created = existing.size;
for (const [t, items] of top) {
  if (!existing.has(t)) { if (created >= TAG_COUNT) continue; created++; }
  const f = join(OUT, 'tags', `${t}.json`);
  const merged = [...items, ...read(f, [])].slice(0, TAG_ITEMS);
  writeFileSync(f, JSON.stringify(merged));
}

meta.total += batch.length;
meta.batches.push({ date: new Date().toISOString().slice(0, 10), added: batch.length });
writeFileSync(join(OUT, 'meta.json'), JSON.stringify(meta));
console.log(`Added ${batch.length} items. Site now has ${meta.total} viewer items.`);
