/**
 * restore-legacy-pages.mjs
 * Detail pages that Google already crawled can vanish when a transform re-run changes the
 * top-N set. This recovers those records from git history and writes them to
 * src/data/pb/legacy/{photo,video}-{n}.json (build-time only, not deployed) (not touched by transform scripts).
 *
 * Run: node scripts/restore-legacy-pages.mjs <commit> [<commit>...]   (oldest → newest)
 */
import { execSync } from 'child_process';
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs';

const commits = process.argv.slice(2);
if (!commits.length) { console.error('usage: node scripts/restore-legacy-pages.mjs <commit>...'); process.exit(1); }

const sh = c => execSync(c, { encoding: 'utf8', maxBuffer: 2e9, stdio: ['ignore', 'pipe', 'ignore'] });
const SETS = {
  photo: 'public/data/pb/chunks',
  video: 'public/data/pb/videos/chunks',
};
const OUT = 'src/data/pb/legacy';
const PER_FILE = 1500;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

for (const [kind, dir] of Object.entries(SETS)) {
  const hist = new Map();
  for (const c of commits) {
    let files = [];
    try { files = sh(`git ls-tree --name-only ${c} ${dir}/`).split('\n').filter(f => f.endsWith('.json')); } catch {}
    for (const f of files) {
      try { for (const it of JSON.parse(sh(`git show ${c}:${f}`))) hist.set(it.slug, it); } catch {}
    }
    if (kind === 'photo') {
      let tagFiles = [];
      try { tagFiles = sh(`git ls-tree --name-only ${c} public/data/pb/tags/`).split('\n').filter(f => f.endsWith('.json')); } catch {}
      for (const f of tagFiles) {
        try { for (const it of JSON.parse(sh(`git show ${c}:${f}`)).items ?? []) if (it.slug && !hist.has(it.slug)) hist.set(it.slug, it); } catch {}
      }
    }
  }
  const now = new Set();
  for (const f of readdirSync(dir)) {
    if (f.endsWith('.json')) for (const it of JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'))) now.add(it.slug);
  }
  if (kind === 'photo') {
    for (const f of readdirSync('public/data/pb/tags')) {
      if (f.endsWith('.json')) for (const it of JSON.parse(readFileSync(`public/data/pb/tags/${f}`, 'utf8')).items ?? []) now.add(it.slug);
    }
  }
  const lost = [...hist.values()].filter(it => !now.has(it.slug));
  for (let i = 0, n = 0; i < lost.length; i += PER_FILE, n++) {
    writeFileSync(`${OUT}/${kind}-${n}.json`, JSON.stringify(lost.slice(i, i + PER_FILE)));
  }
  console.log(kind, 'restored', lost.length);
}
