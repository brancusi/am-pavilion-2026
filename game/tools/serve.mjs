// Run THE STUDIO's prototype in a browser, straight from the repo:
//
//   npm run game            # → http://localhost:5080
//
// Serves game/prototype/ (the bible page, proto.js, studio.js) with the data files from game/data/
// (venice.json, tesa41.glb) and the sound (game/audio/*.mp3, at audio/) beside them, the way the artifact publishes them. The page is written as an
// artifact body (no <head>), so it is wrapped in a document here. The game's words come from the site's
// catalogues: /i18n/<locale>.json is resources/i18n/<locale>/game.json (?lang=it or ?lang=hy on the page).
// The pavilions' words are cut per pavilion at /pavilions/<locale>/<id>.json. No build step, no caching.
//
// Development: http://localhost:5080/play is the game alone, full window, as the website shows it. With ?dev
// (on /play or the bible page) the page listens to this server: it boots into the last state pushed with
// `npm run game:state <name|json>` (presets in game/dev/states/), takes new states live, and reloads itself
// when a file under game/ (or the game's catalogues) changes, landing back in the same state.
import { createServer } from 'node:http';
import { watch } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.env.PORT || 5080);
const DIRS = [join(root, 'prototype'), join(root, 'data')];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const HEAD = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n';

async function find(path) {
  if (/^talks\/[a-z0-9-]+\.json$/.test(path)) return join(root, 'pavilions', path);
  if (/^avatars\/[a-z0-9-]+\.svg$/.test(path)) return join(root, path);
  if (/^__dev\/states\/[a-z0-9-]+\.json$/.test(path)) return join(root, 'dev', path.slice(6));
  const cat = path.match(/^i18n\/(en|it|hy)\.json$/);
  if (cat) return join(root, '..', 'resources/i18n', cat[1], 'game.json');
  if (/^audio\/[a-z0-9-]+\.mp3$/.test(path)) return join(root, path);
  if (/^scenes\/[a-z0-9-]+\.svg$/.test(path)) return join(root, path);
  if (/^fonts\/[a-z0-9-]+\.(woff2|js)$/.test(path)) { const f = join(root, path); try { if ((await stat(f)).isFile()) return f; } catch {} return null; }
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

// ── The dev channel: one current state, pushed by the CLI; every ?dev page hears it ──
let current = null;
const clients = new Set();
const send = (ev, data) => { for (const c of clients) c.write(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`); };
let soon = 0;
for (const d of ['prototype', 'pavilions/talks', 'avatars', 'scenes', 'dev/states']) {
  try { watch(join(root, d), { recursive: true }, () => { clearTimeout(soon); soon = setTimeout(() => send('reload', {}), 120); }); } catch {}
}
for (const l of ['en', 'it', 'hy']) try { watch(join(root, '..', 'resources/i18n', l, 'game.json'), () => { clearTimeout(soon); soon = setTimeout(() => send('reload', {}), 120); }); } catch {}
const readBody = req => new Promise(ok => { let b = ''; req.on('data', c => b += c); req.on('end', () => ok(b)); });
const PLAY = `<title>THE STUDIO (dev)</title>
<style>html, body { margin: 0; height: 100%; background: #1b1a17; } #game { position: fixed; inset: 0; }</style>
<script type="importmap">{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js", "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/", "intl-messageformat": "https://cdn.jsdelivr.net/npm/intl-messageformat@12.1.4/+esm" } }</script>
</head><body><div id="game"></div>
<script type="module">import { mount } from './stage.js'; mount(document.getElementById('game'), { host: 'site', locale: new URLSearchParams(location.search).get('lang') || 'en' });</script>
</body>`;

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/__dev/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    res.write(': hello\n\n'); clients.add(res); req.on('close', () => clients.delete(res)); return;
  }
  if (path === '/__dev/state') {
    if (req.method === 'POST') { current = JSON.parse((await readBody(req)) || 'null'); send('state', current); res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ ok: true, pages: clients.size })); return; }
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(current)); return;
  }
  if (path === '/play') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(HEAD + PLAY + '\n</html>\n'); return; }
  const pv = path.match(/^\/pavilions\/(en|it|hy)\/([a-z0-9-]+)\.json$/);
  if (pv) { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(await pavilion(pv[1], pv[2]).catch(() => ({})))); return; }
  const file = await find(path === '/' ? 'index.html' : path.slice(1));
  if (!file) { res.writeHead(404).end('not found'); return; }
  let body; try { body = await readFile(file); } catch { res.writeHead(404).end('not found'); return; }   // a missing file is a 404, never a crash
  if (file.endsWith('index.html')) body = Buffer.from(HEAD + body.toString() + '\n</html>\n');
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(body);
}).listen(port, () => console.log(`THE STUDIO: http://localhost:${port}`));
