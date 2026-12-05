/**
 * slash-links.mjs — post-build step.
 * GitHub Pages 301-redirects /path to /path/ for directory pages. Rewriting internal
 * href="/path" and href="/path?x" to the trailing-slash form removes that extra hop
 * for crawlers (and keeps links identical to canonical URLs).
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'fs';
import { join } from 'path';

const DIST = 'dist';
const HREF = /(\bhref=")(\/[^"#?]*)([?#][^"]*)?"/g;

function fix(path) {
  if (path === '/' || path.endsWith('/') || path.startsWith('//')) return path;
  const last = path.split('/').pop();
  if (/\.[a-z0-9]{2,5}$/i.test(last)) return path;
  return path + '/';
}

let files = 0, links = 0;
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!name.endsWith('.html')) continue;
    const src = readFileSync(p, 'utf8');
    const out = src.replace(HREF, (m, a, path, rest = '') => {
      const f = fix(path);
      if (f !== path) links++;
      return `${a}${f}${rest}"`;
    });
    if (out !== src) { writeFileSync(p, out); files++; }
  }
})(DIST);
console.log(`[slash-links] rewrote ${links} links in ${files} files`);
