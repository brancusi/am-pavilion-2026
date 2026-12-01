// Bake Venice's turf for THE STUDIO: which crew runs each street, the Biennale's blob, the tourist arteries.
//
//   node game/tools/bake-turf.mjs        → game/data/turf.json
//
// OpenStreetMap has no outlines for the sestieri, so the turf is grown from seed points over walkable land
// (the Grand Canal is a wall: its bridges don't carry turf across), then specks are dropped. The Biennale is a
// blob round the Giardini and Arsenale pavilions and the Arsenale walls, blurred here and wobbled with noise in the
// ground shader. The arteries are cheapest walks along the streets between their waypoints. Approximate by design:
// the borders are close to the real ones, not exact; Giudecca is its own turf (officially part of Dorsoduro).
import { readFileSync, writeFileSync } from 'node:fs';
const DATA = new URL('../data/', import.meta.url);
const V = JSON.parse(readFileSync(new URL('venice.json', DATA), 'utf8'));
const P = JSON.parse(readFileSync(new URL('pavilions.json', DATA), 'utf8'));
const W = V.w, H = V.h, K = V.kinds;
const g = new Uint8Array(W * H); { let i = 0; for (let k = 0; k < V.rle.length; k += 2) { g.fill(V.rle[k], i, i + V.rle[k + 1]); i += V.rle[k + 1]; } }
const water = k => k === K.LAGOON || k === K.CANAL;
const walk = k => [K.LAND, K.CALLE, K.MAIN, K.CAMPO, K.BRIDGE, K.QUAY, K.COURT].includes(k);

// Bridges within reach of the Grand Canal are walls for the turf.
const gc = V.routes.grandCanal, near = new Uint8Array(W * H);
for (let s = 0; s < gc.length - 1; s++) { const [x0, y0] = gc[s], [x1, y1] = gc[s + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
  for (let t = 0; t <= n; t++) { const x = x0 + (x1 - x0) * t / n, y = y0 + (y1 - y0) * t / n;
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) { const X = Math.round(x + dx), Y = Math.round(y + dy); if (X >= 0 && Y >= 0 && X < W && Y < H && dx * dx + dy * dy <= 81) near[Y * W + X] = 1; } } }

export const ZONES = ['none', 'cannaregio', 'castello', 'sanmarco', 'sanpolo', 'santacroce', 'dorsoduro', 'giudecca', 'sangiorgio', 'biennale'];
const Z = Object.fromEntries(ZONES.map((z, i) => [z, i]));
const seeds = {
  cannaregio: [[177, 118], [200, 90], [254, 45], [288, 55], [300, 118], [330, 120], [360, 112], [385, 118], [225, 70]],
  castello: [[391, 212], [436, 163], [410, 150], [395, 180], [473, 240], [500, 250], [560, 270], [500, 190], [420, 200]],
  sanmarco: [[348, 221], [303, 223], [274, 222], [330, 180], [322, 200], [290, 240], [340, 195]],
  sanpolo: [[264, 172], [306, 142], [295, 173], [228, 170], [220, 183], [280, 150]],
  santacroce: [[144, 164], [191, 155], [222, 138], [240, 140], [100, 150], [60, 160]],
  dorsoduro: [[210, 220], [215, 234], [248, 256], [233, 282], [307, 265], [162, 247], [122, 260], [280, 270], [190, 200]],
  giudecca: [[228, 357], [108, 320], [160, 335], [190, 345], [270, 350]],
};
const land = i => !water(g[i]);
const zone = new Uint8Array(W * H), dist = new Float32Array(W * H).fill(1e9);
// Dijkstra-ish multi-source BFS (unit steps), turf can't cross water or Grand Canal bridges.
let q = []; const snap = ([x, y]) => { let best = -1, bd = 1e9; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = x + dx, Y = y + dy, i = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && land(i) && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = i; } } return best; };
for (const [z, pts] of Object.entries(seeds)) for (const p of pts) { const i = snap(p); if (i >= 0) { zone[i] = Z[z]; dist[i] = 0; q.push(i); } }
for (let h = 0; h < q.length; h++) { const i = q[h], x = i % W, y = (i / W) | 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X;
    if (!land(j) || zone[j]) continue; if (g[j] === K.BRIDGE && near[j]) continue; zone[j] = zone[i]; dist[j] = dist[i] + 1; q.push(j); } }
// Bridges left out take their neighbour's turf.
for (let i = 0; i < W * H; i++) if (land(i) && !zone[i]) { const x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const j = (y + dy) * W + x + dx; if (zone[j]) { zone[i] = zone[j]; break; } } }

// Drop specks: zone pieces smaller than 40 cells go back to none.
{ const seen = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) { if (!zone[i] || seen[i]) continue; const comp = [i]; seen[i] = 1;
  for (let h = 0; h < comp.length; h++) { const c = comp[h], x = c % W, y = (c / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, j = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && !seen[j] && zone[j] === zone[i]) { seen[j] = 1; comp.push(j); } } }
  if (comp.length < 40) for (const c of comp) zone[c] = 0; } }
// The Biennale: an organic blob round the Giardini pavilions and the Arsenale.
const bl = new Float32Array(W * H);
const disc = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = Math.round(x + dx), Y = Math.round(y + dy); if (X >= 0 && Y >= 0 && X < W && Y < H && dx * dx + dy * dy <= r * r) bl[Y * W + X] = 1; } };
for (const p of P) if ((p.v === 'g' || p.v === 'a') && p.at) disc(p.at[0], p.at[1], 11);
const poly = V.military; const inPoly = (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
for (let y = 130; y < 245; y++) for (let x = 425; x < 575; x++) if (inPoly(x, y)) bl[y * W + x] = 1;
for (let y = 270; y < 320; y++) for (let x = 500; x < 570; x++) if (g[y * W + x] === K.GRASS || g[y * W + x] === K.PAVILION) disc(x, y, 3);
// Soften it twice (box blurs of 7 and 5 cells); the shader adds the wobble and cuts it at 0.42.
const box = (a, r) => { const t = new Float32Array(W * H), o = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x < W + r; x++) { if (x + r < W && x + r >= 0) s += a[y * W + x + r]; if (x - r - 1 >= 0 && x - r - 1 < W) s -= a[y * W + x - r - 1]; if (x >= 0 && x < W) t[y * W + x] = s / (2 * r + 1); } }
  for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y < H + r; y++) { if (y + r < H && y + r >= 0) s += t[(y + r) * W + x]; if (y - r - 1 >= 0 && y - r - 1 < H) s -= t[(y - r - 1) * W + x]; if (y >= 0 && y < H) o[y * W + x] = s / (2 * r + 1); } }
  return o; };
const soft = box(box(bl, 7), 5);

// Arteries: cheapest walks between waypoints, main streets cheaper.
function path(a, b) {
  const s = snap2(a), t = snap2(b), D = new Float64Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1); D[s] = 0;
  const heap = [[0, s]]; const push = e => { heap.push(e); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  while (heap.length) { const [d, i] = pop(); if (i === t) break; if (d > D[i]) continue; const x = i % W, y = (i / W) | 0;
    for (const [dx, dy, c] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X, k = g[j];
      if (!walk(k) && k !== K.GRASS) continue; const w = c * (k === K.MAIN || k === K.QUAY || k === K.BRIDGE || k === K.CAMPO ? 1 : 1.25); if (d + w < D[j]) { D[j] = d + w; from[j] = i; push([d + w, j]); } } }
  const out = []; for (let i = t; i >= 0; i = from[i]) out.push([i % W, (i / W) | 0]); return out.reverse();
}
function snap2([x, y]) { let best = -1, bd = 1e9; for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) { const X = x + dx, Y = y + dy, i = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && walk(g[i]) && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = i; } } return best; }
const line = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); return Array.from({ length: n + 1 }, (_, t) => [Math.round(a[0] + (b[0] - a[0]) * t / n), Math.round(a[1] + (b[1] - a[1]) * t / n)]); };
// A waypoint written {jump:[x,y]} is reached in a straight line (a bridge the grid lacks).
const via = pts => { let o = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i].jump || pts[i], b = pts[i + 1].jump || pts[i + 1]; o = o.concat((pts[i + 1].jump ? line(a, b) : path(a, b)).slice(i ? 1 : 0)); } return o; };
const simplify = (pts, n = 3) => pts.filter((_, i) => i % n === 0 || i === pts.length - 1);
const poi = V.pois;
const routes = {
  wheelie: simplify(via([poi.piazzaleRoma, poi.ferrovia, poi.stradaNova, poi.rialto, poi.sanMarco])),
  museum: simplify(via([poi.sanMarco, poi.santoStefano, { jump: [262, 236] }, { jump: [254, 246] }, poi.accademia, poi.salute])),
  lanyard: simplify(via([poi.sanMarco, [394, 222], [430, 226], poi.viaGaribaldi, [500, 262], poi.giardini])),
  };
// Where each crew's tag sits on the map (cells), chosen by hand to sit in open ground and clear of the Tesa.
const anchors = { cannaregio: [250, 84], santacroce: [196, 158], sanpolo: [262, 170], sanmarco: [318, 212], castello: [404, 172],
  dorsoduro: [186, 244], giudecca: [222, 336], biennale: [532, 284] };
const b64 = a => Buffer.from(a).toString('base64');
// The zones run-length coded like venice.json's rle; the blob is smooth, so half resolution is plenty.
const rle = []; for (let i = 0; i < zone.length;) { let n = 1; while (i + n < zone.length && zone[i + n] === zone[i]) n++; rle.push(zone[i], n); i += n; }
const bw = W >> 1, bh = H >> 1, half = new Uint8Array(bw * bh);
for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) half[y * bw + x] = Math.round(Math.min(1, (soft[2 * y * W + 2 * x] + soft[2 * y * W + 2 * x + 1] + soft[(2 * y + 1) * W + 2 * x] + soft[(2 * y + 1) * W + 2 * x + 1]) / 4) * 255);
writeFileSync(new URL('turf.json', DATA), JSON.stringify({ w: W, h: H, zones: ZONES, anchors, rle, blob: { w: bw, h: bh, data: b64(half) }, routes }));
const count = {}; for (const z of zone) count[ZONES[z]] = (count[ZONES[z]] || 0) + 1; console.log(count, Object.fromEntries(Object.entries(routes).map(([k, v]) => [k, v.length])));
