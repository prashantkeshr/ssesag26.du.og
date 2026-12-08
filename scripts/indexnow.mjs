/**
 * indexnow.mjs — submit URLs to IndexNow (Bing, Yandex, Seznam, Naver) after a deploy.
 * Key file must be live at https://senses.dhurta.org/<key>.txt (public/<key>.txt).
 *
 * Run: node scripts/indexnow.mjs [maxUrls=10000]   (reads dist/sitemap-*.xml, core + browse first)
 */
import { readdirSync, readFileSync } from 'fs';

const HOST = 'senses.dhurta.org';
const key = readdirSync('public').map(f => f.match(/^([0-9a-f]{32})\.txt$/)?.[1]).find(Boolean);
if (!key) { console.error('No <32-hex>.txt key file in public/'); process.exit(1); }

const max = Math.min(Number(process.argv[2]) || 10000, 10000);
const files = readdirSync('dist').filter(f => /^sitemap-.+\.xml$/.test(f))
  .sort((a, b) => (a.startsWith('sitemap-core') ? -1 : b.startsWith('sitemap-core') ? 1 : 0));

const urls = [];
for (const f of files) {
  for (const m of readFileSync(`dist/${f}`, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    if (urls.length < max) urls.push(m[1]);
  }
}

const res = await fetch('https://api.indexnow.org/IndexNow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${key}.txt`, urlList: urls }),
});
console.log(`IndexNow: submitted ${urls.length} URLs -> HTTP ${res.status} ${res.statusText}`);
