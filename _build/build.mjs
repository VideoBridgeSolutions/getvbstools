// Build getvbstools.com from content/site.json: `node _build/build.mjs` (run by the GitHub Action on every publish).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage, pageList } from '../assets/render.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = JSON.parse(readFileSync(join(ROOT, 'content/site.json'), 'utf8'));
const base = process.env.VBS_BASE;            // '/getvbstools/' for a github.io copy, unset for getvbstools.com
for (const [path, id, root] of pageList(site)) {
  const out = join(ROOT, path);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, renderPage(site, id, { root: id === '404' && base ? base : root }));
}
if (!base && site.settings.domain) writeFileSync(join(ROOT, 'CNAME'), site.settings.domain + '\n');
console.log('built', pageList(site).map((p) => p[0]).join(', '));
