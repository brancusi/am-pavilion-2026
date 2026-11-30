// Run THE STUDIO's prototype in a browser, straight from the repo:
//
//   npm run game            # → http://localhost:5080
//
// Serves game/prototype/ (the bible page, proto.js, studio.js) with the data files from game/data/
// (venice.json, tesa41.glb) and the sound (game/audio/*.mp3, at audio/) beside them, the way the artifact publishes them. The page is written as an
// artifact body (no <head>), so it is wrapped in a document here. The game's words come from the site's
// catalogues: /i18n/<locale>.json is resources/i18n/<locale>/game.json (?lang=it or ?lang=hy on the page).
// The pavilions' words are cut per pavilion at /pavilions/<locale>/<id>.json. No build step, no caching.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.env.PORT || 5080);
const DIRS = [join(root, 'prototype'), join(root, 'data')];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const HEAD = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n';

async function find(path) {
  const cat = path.match(/^i18n\/(en|it|hy)\.json$/);
  if (cat) return join(root, '..', 'resources/i18n', cat[1], 'game.json');
  if (/^audio\/[a-z0-9-]+\.mp3$/.test(path)) return join(root, path);
  if (/^scenes\/[a-z0-9-]+\.svg$/.test(path)) return join(root, path);
  for (const d of DIRS) {
    const f = normalize(join(d, path));
    if (!f.startsWith(d)) return null;
    try { if ((await stat(f)).isFile()) return f; } catch {}
  }
  return null;
}

// One pavilion's words: its slice of resources/i18n/<locale>/game-pavilions.json (as build.mjs writes them).
async function pavilion(l, id) {
  const all = JSON.parse(await readFile(join(root, '..', 'resources/i18n', l, 'game-pavilions.json'), 'utf8'));
  const out = {}; for (const [k, v] of Object.entries(all)) if (k.startsWith(id + '.')) out[k.slice(id.length + 1)] = v;
  return out;
}

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const pv = path.match(/^\/pavilions\/(en|it|hy)\/([a-z0-9-]+)\.json$/);
  if (pv) { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(await pavilion(pv[1], pv[2]).catch(() => ({})))); return; }
  const file = await find(path === '/' ? 'index.html' : path.slice(1));
  if (!file) { res.writeHead(404).end('not found'); return; }
  let body = await readFile(file);
  if (file.endsWith('index.html')) body = Buffer.from(HEAD + body.toString() + '\n</html>\n');
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(body);
}).listen(port, () => console.log(`THE STUDIO: http://localhost:${port}`));
