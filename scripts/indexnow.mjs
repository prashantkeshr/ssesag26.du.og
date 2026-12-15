/**
 * indexnow.mjs — submit URLs to IndexNow (Bing, Yandex, Seznam, Naver) after a deploy.
 * Key file must be live at https://senses.dhurta.org/<key>.txt (public/<key>.txt).
 *
 * Run: node scripts/indexnow.mjs [maxUrls=10000] [offset=0]   (reads dist/sitemap-*.xml, core + browse first)
 *      node scripts/indexnow.mjs --live   (CI: no dist/, fetches the live core + tags sitemaps and pings those)
 */
import { readdirSync, readFileSync, existsSync } from 'fs';

const HOST = 'senses.dhurta.org';
const key = readdirSync('public').map(f => f.match(/^([0-9a-f]{32})\.txt$/)?.[1]).find(Boolean);
if (!key) { console.error('No <32-hex>.txt key file in public/'); process.exit(1); }

const live = process.argv.includes('--live');
const nums = process.argv.slice(2).filter(a => /^\d+$/.test(a)).map(Number);
const max = Math.min(nums[0] || 10000, 10000);
const offset = nums[1] || 0;

const urls = [];
if (live || !existsSync('dist')) {
  for (const name of ['sitemap-core.xml', 'sitemap-tags.xml']) {
    const r = await fetch(`https://${HOST}/${name}`);
    if (!r.ok) { console.error(`Could not fetch ${name}: HTTP ${r.status}`); continue; }
    for (const m of (await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g)) urls.push(m[1]);
  }
} else {
  const files = readdirSync('dist').filter(f => /^sitemap-.+\.xml$/.test(f))
    .sort((a, b) => (a.startsWith('sitemap-core') ? -1 : b.startsWith('sitemap-core') ? 1 : 0));
  for (const f of files) {
    for (const m of readFileSync(`dist/${f}`, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) urls.push(m[1]);
  }
}
const batch = urls.slice(offset, offset + max);
if (!batch.length) { console.error('IndexNow: no URLs to submit'); process.exit(1); }

// Right after a deploy the key file may not be served yet (HTTP 403) — retry a few times.
let res;
for (let attempt = 1; attempt <= 5; attempt++) {
  res = await fetch('https://api.indexnow.org/IndexNow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${key}.txt`, urlList: batch }),
  });
  if (res.status !== 403 && res.status !== 429) break;
  await new Promise(r => setTimeout(r, 30000));
}
console.log(`IndexNow: submitted ${batch.length} URLs (offset ${offset} of ${urls.length}) -> HTTP ${res.status} ${res.statusText}`);
if (res.status >= 400) process.exit(1);
