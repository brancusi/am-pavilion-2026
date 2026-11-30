// Bakes the game's map of Venice: a grid of 8 m cells, simplified and
// stylized, but with the real silhouette so anyone who knows Venice
// recognizes it at once.
//
// Real (from OpenStreetMap): the islands' outlines, the Grand Canal and the
// big canals and basins, every rio as a line, every bridge, the main named
// walks (rive, fondamente, salizade, strade, rii terà), the campi, and the
// buildings of a few places people know by shape (San Marco, Rialto, the
// Salute, the station, the Arsenale, the Giardini and its pavilions).
// Stylized: everything else. The land left between the walks is cut into
// blocks by straight calli (a BSP), GTA-style, instead of the thousands of
// real alleys.
//
//   node game/tools/bake-map.mjs            → game/data/venice.json
//
// Input: the Overpass extracts in .cache/game-osm-*.json and the walks'
// network in .cache/walks-osm.json (see game/tools/README.md for the
// queries).

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const CACHE = new URL('../../.cache/', import.meta.url);
const OUT = new URL('../data/', import.meta.url);
const load = f => JSON.parse(readFileSync(new URL(f, CACHE), 'utf8')).elements;

// ── Grid ────────────────────────────────────────────────────────────────
export const CELL = 8; // metres
const LON0 = 12.3030, LAT0 = 45.4500, LON1 = 12.3705, LAT1 = 45.4215;
const KX = 111320 * Math.cos(45.435 * Math.PI / 180), KY = 110574;
const W = Math.ceil((LON1 - LON0) * KX / CELL), H = Math.ceil((LAT0 - LAT1) * KY / CELL);
const P = (lon, lat) => [(lon - LON0) * KX / CELL, (LAT0 - lat) * KY / CELL];
const pg = g => g.map(p => P(p.lon, p.lat));

// Cell kinds. Water first, then the ground people walk on, then what they can't.
export const K = {
  LAGOON: 0, CANAL: 1, LAND: 2, BLOCK: 3, CALLE: 4, MAIN: 5, CAMPO: 6, BRIDGE: 7,
  QUAY: 8, GRASS: 9, COURT: 10, TESA: 11, PAVILION: 12, LANDMARK: 13,
};
const T = new Uint8Array(W * H); // all lagoon
const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? -1 : T[y * W + x];
const set = (x, y, k) => { if (x >= 0 && y >= 0 && x < W && y < H) T[y * W + x] = k; };

// Seeded random, so the map bakes the same every time.
let seed = 41;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

// ── Geometry helpers ────────────────────────────────────────────────────
// Join a multipolygon's member ways into closed rings.
function rings(members, role = 'outer') {
  const segs = members.filter(m => m.type === 'way' && m.role === role && m.geometry).map(m => pg(m.geometry));
  const out = [];
  const same = (a, b) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
  while (segs.length) {
    let ring = segs.shift();
    let grown = true;
    while (!same(ring[0], ring[ring.length - 1]) && grown) {
      grown = false;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i], end = ring[ring.length - 1];
        if (same(s[0], end)) ring = ring.concat(s.slice(1));
        else if (same(s[s.length - 1], end)) ring = ring.concat(s.slice(0, -1).reverse());
        else continue;
        segs.splice(i, 1); grown = true; break;
      }
    }
    // An outline cut by the extract's edge can't close; filling it would
    // smear stripes across the lagoon, so leave it out.
    if (same(ring[0], ring[ring.length - 1])) out.push(ring);
  }
  return out;
}

// Each cell whose centre is inside the polygon (even-odd over all rings).
function fill(polyRings, fn) {
  let y0 = Infinity, y1 = -Infinity;
  for (const r of polyRings) for (const p of r) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(H - 1, Math.ceil(y1)); y++) {
    const cy = y + 0.5, xs = [];
    for (const r of polyRings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [ax, ay] = r[i], [bx, by] = r[j];
      if ((ay > cy) !== (by > cy)) xs.push(ax + (cy - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2)
      for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x <= Math.min(W - 1, Math.floor(xs[i + 1] - 0.5)); x++) fn(x, y);
  }
}

// Each cell whose centre is within r of the polyline.
function stroke(line, r, fn) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, ay] = line[i], [bx, by] = line[i + 1];
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++)
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const px = x + 0.5, py = y + 0.5;
        const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2));
        const qx = ax + t * dx - px, qy = ay + t * dy - py;
        if (qx * qx + qy * qy <= r * r) fn(x, y);
      }
  }
}

const isWater = k => k === K.LAGOON || k === K.CANAL;
const isLand = k => k >= K.LAND;
const closed = g => g.length > 3 && g[0].lat === g[g.length - 1].lat && g[0].lon === g[g.length - 1].lon;
const inBox = (g, s, w, n, e) => g.some(p => p.lat >= s && p.lat <= n && p.lon >= w && p.lon <= e);

// ── Sources ─────────────────────────────────────────────────────────────
const islands = load('game-osm-islands.json');
const city = load('game-osm-city.json');
const marks = load('game-osm-landmarks.json');
const arsenale = load('game-osm-arsenale.json');
const walks = load('walks-osm.json');

// 1 · Land: the islands of the historic centre and their neighbours.
for (const rel of islands) fill(rings(rel.members), (x, y) => set(x, y, K.LAND));
for (const e of city) {
  const t = e.tags || {};
  if (e.type === 'way' && /island|islet/.test(t.place || '') && t.name !== 'Murano' && closed(e.geometry))
    fill([pg(e.geometry)], (x, y) => set(x, y, K.LAND));
}

// 2 · Water cut into the land: the Grand Canal, the basins and the big
// canals as polygons; every rio as a line two cells wide, so the network
// reads at a glance (real rii are narrower; the cells are 8 m).
const carve = (x, y) => { if (isLand(at(x, y))) set(x, y, K.CANAL); };
for (const e of city) {
  const t = e.tags || {};
  if (t.natural !== 'water' || e.type !== 'way' || !closed(e.geometry)) continue;
  fill([pg(e.geometry)], carve);
}
for (const e of city) {
  const t = e.tags || {};
  if (t.waterway === 'canal' && e.type === 'way') stroke(pg(e.geometry), 0.8, carve);
}

// 3 · Places people know by shape keep their real buildings.
const ZONES = {
  // [south, west, north, east]
  sanMarco: [45.4318, 12.3355, 45.4362, 12.3420],
  rialto: [45.4365, 12.3340, 45.4392, 12.3375],
  salute: [45.4295, 12.3340, 45.4322, 12.3385],
  station: [45.4405, 12.3195, 45.4420, 12.3235],
  giardini: [45.4268, 12.3528, 45.4305, 12.3612],
};
// The Arsenale inside its walls (drawn by hand: OSM has no outline for it).
// Navy ground, except the Biennale's strip along the south (the Corderie,
// the Artiglierie) and Tesa 41 itself.
const military = [[12.3484, 45.4337], [12.3484, 45.4346], [12.3480, 45.4372], [12.3478, 45.4390], [12.3500, 45.4396],
  [12.3540, 45.4398], [12.3580, 45.4392], [12.3605, 45.4372], [12.3600, 45.4338], [12.3540, 45.4333]].map(([lon, lat]) => P(lon, lat));
const biennaleArsenale = [[12.3484, 45.4336], [12.3600, 45.4336], [12.3600, 45.4346], [12.3484, 45.4347]].map(([lon, lat]) => P(lon, lat));
for (const e of arsenale) {
  const t = e.tags || {};
  if (t.water && e.type === 'way' && closed(e.geometry)) fill([pg(e.geometry)], (x, y) => { if (isLand(at(x, y))) set(x, y, K.CANAL); });
}
const inside = (ring, x, y) => {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j];
    if ((ay > y) !== (by > y) && x < ax + (y - ay) / (by - ay) * (bx - ax)) c = !c;
  }
  return c;
};
const zoneOf = (x, y) => {
  if (inside(military, x + 0.5, y + 0.5)) return 'arsenale';
  for (const [name, [s, w, n, e]] of Object.entries(ZONES)) {
    const [x0, y1] = P(w, s), [x1, y0] = P(e, n);
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return name;
  }
  return null;
};
const Z = new Array(W * H).fill(null);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isLand(at(x, y))) {
  const z = zoneOf(x, y);
  if (z) { Z[y * W + x] = z; set(x, y, z === 'giardini' ? K.GRASS : K.QUAY); }
}
// Parks in the Giardini stay grass; their open ground elsewhere is paved.
for (const e of [...city, ...marks]) {
  const t = e.tags || {};
  if (t.leisure === 'park' && e.type === 'way' && closed(e.geometry))
    fill([pg(e.geometry)], (x, y) => { if (isLand(at(x, y))) set(x, y, K.GRASS); });
}

const pavilions = [], landmarks = [];
const LANDMARK = /Basilica di San Marco|Campanile di San Marco|Palazzo Ducale|Procuratie|Biblioteca Nazionale Marciana|Santa Maria della Salute|Stazione Santa Lucia|Fontego dei Tedeschi|Palazzo dei Camerlenghi|Fabbriche Nuove|Loggetta/;
const centroid = r => r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);
for (const e of [...marks, ...arsenale.filter(e => e.geometry && inside(military, ...centroid(pg(e.geometry))))]) {
  const t = e.tags || {};
  if (!t.building || e.type !== 'way' || !closed(e.geometry)) continue;
  const r = pg(e.geometry), [cx, cy] = centroid(r);
  const z = Z[Math.floor(cy) * W + Math.floor(cx)];
  if (!z) continue;
  const name = t.name || null;
  const kind = /^Padiglione/.test(name || '') ? K.PAVILION : LANDMARK.test(name || '') ? K.LANDMARK : K.BLOCK;
  fill([r], (x, y) => { if (isLand(at(x, y))) set(x, y, kind); });
  if (kind === K.PAVILION) pavilions.push({ name: name.replace(/^Padiglione /, ''), at: [+cx.toFixed(1), +cy.toFixed(1)] });
  if (kind === K.LANDMARK) landmarks.push({ name, at: [+cx.toFixed(1), +cy.toFixed(1)], height: +(t.height || 0) });
}

// Tesa 41, the Armenian Pavilion's studio (the site's own outline).
const site = JSON.parse(readFileSync(new URL('../../resources/data/biennale_data.geojson', import.meta.url), 'utf8'));
const tesa = site.features.find(f => f.geometry.type === 'Polygon').geometry.coordinates[0].map(([lon, lat]) => P(lon, lat));
fill([tesa], (x, y) => set(x, y, K.TESA));
const door = site.features.find(f => f.properties.label === 'Armenian Pavilion').geometry.coordinates;

// 4 · The walks: main named ways wide, bridges over the water.
const WIDE = /^(Riva|Fondamenta? Nove|Fondamente Nove|Zattere|Strada Nova|Strada Nuova|Via |Lista di Spagna|Piazza|Piazzetta)/i;
const MAINW = /^(Fondamenta|Fondamente|Rio Ter|Salizz?ada|Ruga|Lista|Calle Larga|Mer[cz]eria|Marzaria)/i;
for (const e of walks) {
  const t = e.tags || {}, g = e.geometry;
  if (!g) continue;
  const line = pg(g);
  if (t.bridge && t.bridge !== 'no') {
    let len = 0; for (let i = 1; i < line.length; i++) len += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    if (len > 25) continue; // the causeway to the mainland, not a Venetian bridge
    stroke(line, 0.7, (x, y) => { const k = at(x, y); if (isWater(k) || k === K.LAND || k === K.BLOCK) set(x, y, K.BRIDGE); });
    continue;
  }
  const name = t.name || '';
  const r = WIDE.test(name) ? 1.3 : MAINW.test(name) ? 0.75 : 0;
  if (!r) continue;
  stroke(line, r, (x, y) => { const k = at(x, y); if (k === K.LAND || k === K.QUAY) set(x, y, K.MAIN); });
}

// 5 · Campi, real names, real places.
const campi = [];
for (const e of city) {
  const t = e.tags || {};
  if (e.type !== 'way' || !closed(e.geometry)) continue;
  if (t.place === 'square' || (t.highway === 'pedestrian' && t.area === 'yes')) {
    const r = pg(e.geometry);
    let n = 0;
    fill([r], (x, y) => { const k = at(x, y); if (k === K.LAND || k === K.MAIN || k === K.QUAY) { set(x, y, K.CAMPO); n++; } });
    if (n >= 4 && t.name) { const [cx, cy] = centroid(r); campi.push({ name: t.name, at: [+cx.toFixed(1), +cy.toFixed(1)], cells: n }); }
  }
}

// 6 · Everything else: cut the leftover land into blocks with straight calli.
function bsp(x0, y0, x1, y1, depth) {
  const w = x1 - x0, h = y1 - y0;
  const max = 9 + Math.floor(rnd() * 7);
  if (w <= max && h <= max) return;
  const vertical = w > h ? true : h > w ? false : rnd() < 0.5;
  if (vertical) {
    const cx = x0 + Math.floor(w * (0.35 + rnd() * 0.3));
    for (let y = y0; y < y1; y++) if (at(cx, y) === K.LAND) set(cx, y, K.CALLE);
    bsp(x0, y0, cx, y1, depth + 1); bsp(cx + 1, y0, x1, y1, depth + 1);
  } else {
    const cy = y0 + Math.floor(h * (0.35 + rnd() * 0.3));
    for (let x = x0; x < x1; x++) if (at(x, cy) === K.LAND) set(x, cy, K.CALLE);
    bsp(x0, y0, x1, cy, depth + 1); bsp(x0, cy + 1, x1, y1, depth + 1);
  }
}
bsp(0, 0, W, H, 0);

// Leftover land becomes building blocks; big blocks get an inner courtyard.
for (let i = 0; i < T.length; i++) if (T[i] === K.LAND) T[i] = K.BLOCK;
const walkable = k => k === K.CALLE || k === K.MAIN || k === K.CAMPO || k === K.BRIDGE || k === K.QUAY || k === K.GRASS;
{
  const seen = new Uint8Array(W * H);
  for (let i = 0; i < T.length; i++) {
    if (T[i] !== K.BLOCK || seen[i]) continue;
    const cells = [i]; seen[i] = 1;
    for (let c = 0; c < cells.length; c++) {
      const x = cells[c] % W, y = (cells[c] / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (y + dy) * W + x + dx;
        if (at(x + dx, y + dy) === K.BLOCK && !seen[j]) { seen[j] = 1; cells.push(j); }
      }
    }
    if (cells.length < 60 || rnd() < 0.4) continue;
    // A courtyard: cells at least 3 from the block's edge, if there are some.
    for (const j of cells) {
      const x = j % W, y = (j / W) | 0;
      let deep = true;
      for (let dy = -3; dy <= 3 && deep; dy++) for (let dx = -3; dx <= 3; dx++) if (at(x + dx, y + dy) !== K.BLOCK && at(x + dx, y + dy) !== K.COURT) { deep = false; break; }
      if (deep) T[j] = K.COURT;
    }
  }
}

// 7 · One network: join walkable pieces cut off from the rest to the
// nearest walk through the blocks (short passages, sotoporteghi).
function components() {
  const id = new Int32Array(W * H).fill(-1), sizes = [];
  for (let i = 0; i < T.length; i++) {
    if (!walkable(T[i]) || id[i] >= 0) continue;
    const n = sizes.length, q = [i]; id[i] = n;
    for (let c = 0; c < q.length; c++) {
      const x = q[c] % W, y = (q[c] / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (y + dy) * W + x + dx;
        if (walkable(at(x + dx, y + dy)) && id[j] < 0) { id[j] = n; q.push(j); }
      }
    }
    sizes.push(q.length);
  }
  return { id, sizes };
}
for (let pass = 0; pass < 3; pass++) {
  const { id, sizes } = components();
  const main = sizes.indexOf(Math.max(...sizes));
  const done = new Set([main]);
  for (let i = 0; i < T.length; i++) {
    const c = id[i];
    if (c < 0 || done.has(c)) continue;
    done.add(c);
    // BFS from this piece through blocks (not water) to the main network.
    const prev = new Map([[i, -1]]), q = [];
    for (let j = 0; j < T.length; j++) if (id[j] === c) { prev.set(j, -1); q.push(j); }
    let hit = -1;
    for (let k = 0; k < q.length && hit < 0 && k < 40000; k++) {
      const x = q[k] % W, y = (q[k] / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (y + dy) * W + x + dx, t = at(x + dx, y + dy);
        if (t < 0 || prev.has(j)) continue;
        if (id[j] === main) { prev.set(j, q[k]); hit = j; break; }
        if (t === K.BLOCK || t === K.COURT) { prev.set(j, q[k]); q.push(j); }
      }
    }
    if (hit >= 0) for (let j = prev.get(hit); j >= 0 && id[j] !== c; j = prev.get(j)) T[j] = K.CALLE;
  }
}

// 8 · Places the game sends people to, snapped to the nearest walkable cell.
const POIS = {
  sanMarco: [12.3387, 45.4340], rialto: [12.33589, 45.43800], ferrovia: [12.3212, 45.4409],
  piazzaleRoma: [12.3177, 45.4381], accademia: [12.3284, 45.4314], santoStefano: [12.3310, 45.4338],
  santaMargherita: [12.3245, 45.4340], sanPolo: [12.3290, 45.4377], salute: [12.3345, 45.4309],
  giardini: [12.3570, 45.4288], arsenaleGate: [12.3489, 45.4350], stradaNova: [12.3325, 45.4410],
  fondamenteNove: [12.3450, 45.4421], zattere: [12.3270, 45.4296], viaGaribaldi: [12.3515, 45.4328],
  tesa41: door,
};
const snap = ([lon, lat]) => {
  const [fx, fy] = P(lon, lat), x0 = Math.floor(fx), y0 = Math.floor(fy);
  for (let r = 0; r < 30; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
    if (Math.max(Math.abs(dx), Math.abs(dy)) === r && walkable(at(x0 + dx, y0 + dy))) return [x0 + dx, y0 + dy];
  return [x0, y0];
};
const pois = Object.fromEntries(Object.entries(POIS).map(([k, v]) => [k, snap(v)]));

// 9 · Boat lanes: the Grand Canal, the Giudecca canal and the Bacino, from
// their OSM centrelines; the Galeazze for the Arsenale's water gate.
const routes = {};
{
  const main = city.filter(e => e.tags?.waterway === 'canal' && e.tags.name === 'Canal Grande').map(e => pg(e.geometry)).sort((a, b) => b.length - a.length)[0];
  routes.grandCanal = main.map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]);
  const giud = city.filter(e => e.tags?.waterway === 'canal' && e.tags.name === 'Canale della Giudecca').map(e => pg(e.geometry)).sort((a, b) => a[0][0] - b[0][0]);
  routes.giudecca = giud.flat().map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]);
  const bac = city.filter(e => e.tags?.waterway === 'canal' && e.tags.name === 'Bacino San Marco').map(e => pg(e.geometry)).sort((a, b) => a[0][0] - b[0][0]);
  routes.bacino = bac.flat().map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]);
  const gal = arsenale.concat(city).find(e => e.tags?.name === 'Canale delle Galeazze' && e.tags?.waterway === 'canal');
  if (gal) routes.galeazze = pg(gal.geometry).map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]);
}

// ── Out ────────────────────────────────────────────────────────────────
// Run-length encoded rows of cell kinds: [kind, count, kind, count, …].
const rle = [];
for (let i = 0; i < T.length;) {
  let n = 1;
  while (i + n < T.length && T[i + n] === T[i] && n < 65535) n++;
  rle.push(T[i], n); i += n;
}
const [dx, dy] = P(door[0], door[1]);
const out = {
  about: 'The game map of Venice: 8 m cells, row by row from the north-west. Baked by game/tools/bake-map.mjs from OpenStreetMap (© OpenStreetMap contributors, ODbL).',
  cell: CELL, w: W, h: H, origin: [LON0, LAT0], metresPerDegree: [+KX.toFixed(1), KY], kinds: K,
  pois, routes,
  tesa: { door: [+dx.toFixed(1), +dy.toFixed(1)], outline: tesa.map(p => p.map(v => +v.toFixed(1))) },
  military: military.map(p => p.map(v => +v.toFixed(1))),
  biennaleArsenale: biennaleArsenale.map(p => p.map(v => +v.toFixed(1))),
  pavilions, landmarks, campi,
  rle,
};
mkdirSync(OUT, { recursive: true });
writeFileSync(new URL('venice.json', OUT), JSON.stringify(out));
const counts = Object.fromEntries(Object.entries(K).map(([n, k]) => [n, T.filter(v => v === k).length]));
console.log(`venice.json: ${W}×${H} cells, ${rle.length / 2} runs, ${pavilions.length} pavilions, ${landmarks.length} landmarks, ${campi.length} campi`);
console.log(counts);
