// THE STUDIO: the art-style prototype of the city. One file for now; in the
// game it splits into sim/, map/, render/ and ui/ (see game/DESIGN.md).
import * as THREE from 'three';
import { buildStudio } from './studio.js';
import { makePress, PRESS_GLSL, INK, ANGLE, ID, profileFor } from './press.js';
import { createSound } from './sound.js';
import { newTeam } from './team.js';
import { t, lines, locale, tag, num, money, date, ready } from './i18n.js';
import * as MK from './make.js';
import { createTesaUI } from './tesa-ui.js';
import { shapeOf, drawWork } from './art.js';

// Everything is looked up inside the game's root (stage.js mounts it), so the page around it can't collide.
const ROOT = document.querySelector('.tsg') || document;
const $ = id => ROOT.querySelector('#' + id);
const stage = $('stage'), glCanvas = $('gl'), ui = $('ui'), ctx = ui.getContext('2d');
const sound = createSound(stage);
const mini = $('mini'), mctx = mini.getContext('2d');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Loading: the splash (stage.js) shows these steps. Between the heavy parts the module yields a frame, so
// the bar moves instead of the page freezing.
const progress = (p, k) => ROOT.dispatchEvent(new CustomEvent('tsg:progress', { detail: { p, k } }));
const breathe = (p, k) => { progress(p, k); return new Promise(r => { const d = () => setTimeout(r, 0); requestAnimationFrame(d); setTimeout(r, 60); }); };
progress(0.3, 'map');
let M, TURF;
try { [M, TURF] = await Promise.all([fetch(new URL('venice.json', import.meta.url)).then(r => r.json()), fetch(new URL('turf.json', import.meta.url)).then(r => r.json()), ready]); }
catch (e) { ROOT.dispatchEvent(new Event('tsg:error')); throw e; }
await breathe(0.45, 'city');

// ── The map ─────────────────────────────────────────────────────────────
const W = M.w, H = M.h, K = M.kinds;
const T = new Uint8Array(W * H);
for (let i = 0, p = 0; i < M.rle.length; i += 2) { T.fill(M.rle[i], p, p + M.rle[i + 1]); p += M.rle[i + 1]; }
// Tesa 41 stands in its own yard: houses within a cell and a half of the hall give way to paving.
{
  const o = M.tesa.outline, [a, b, c] = o, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const cx = o.slice(0, 4).reduce((s, p) => s + p[0], 0) / 4, cy = o.slice(0, 4).reduce((s, p) => s + p[1], 0) / 4;
  const hl = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.56 + 1.6, hw = Math.hypot(c[0] - b[0], c[1] - b[1]) * 0.6 + 1.5;
  for (let y = Math.floor(cy - 6); y <= cy + 6; y++) for (let x = Math.floor(cx - 6); x <= cx + 6; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = dx * Math.cos(ang) + dy * Math.sin(ang), v = -dx * Math.sin(ang) + dy * Math.cos(ang);
    const i = y * M.w + x;
    if (Math.abs(u) < hl && Math.abs(v) < hw && [M.kinds.BLOCK, M.kinds.COURT, M.kinds.LAND].includes(T[i])) T[i] = M.kinds.CAMPO;
  }
}
const kAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? K.LAGOON : T[y * W + x];
// ── Turf: which crew runs each street (game/tools/bake-turf.mjs) ─────────
// Zones on land (0: nobody's); the Biennale is a blob over the Giardini and the Arsenale, smooth at half resolution.
const TZ = new Uint8Array(W * H);
for (let i = 0, p = 0; i < TURF.rle.length; i += 2) { TZ.fill(TURF.rle[i], p, p + TURF.rle[i + 1]); p += TURF.rle[i + 1]; }
const BLOB = Uint8Array.from(atob(TURF.blob.data), c => c.charCodeAt(0));
const CREW = TURF.zones;                                      // ['none', 'cannaregio', …, 'sangiorgio', 'biennale']
const TURF_INK = { none: '#d6d1c6', cannaregio: '#19aea1', castello: '#6d66a2', sanmarco: INK.yellow, sanpolo: '#31a227', santacroce: '#aeaba3',
  dorsoduro: '#df413c', giudecca: '#f37945', sangiorgio: '#d6d1c6', biennale: INK.pink, giardini: INK.pink, arsenale: '#c2477e' };
const TURF_ANG = { cannaregio: ANGLE.teal, castello: ANGLE.blue, sanmarco: ANGLE.yellow, sanpolo: ANGLE.teal, santacroce: ANGLE.key, dorsoduro: ANGLE.red, giudecca: ANGLE.orange, biennale: ANGLE.pink };
const blobAt = (x, y) => { const bx = Math.max(0, Math.min(TURF.blob.w - 1, (x / 2) | 0)), by = Math.max(0, Math.min(TURF.blob.h - 1, (y / 2) | 0)); return BLOB[by * TURF.blob.w + bx] / 255; };
const inBiennale = (x, y) => blobAt(x, y) > 0.44;
const zoneAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : inBiennale(x, y) ? CREW.indexOf('biennale') : TZ[(y | 0) * W + (x | 0)];
// The Biennale is one pink turf (the Lanyards) run by two sub-gangs: the Giardini, the Old Guard (pavilions built and
// owned since 1907), south of the Riva; the Arsenale, the Upstarts (renting the Navy's sheds since 1980), north of it.
const VENUE_SPLIT = 255;                                      // map row between the two
const crewAt = (x, y) => { const z = CREW[zoneAt(x, y)]; return z === 'biennale' ? (y < VENUE_SPLIT ? 'arsenale' : 'giardini') : z; };
// What each crew does to a walk on its turf (proposals, from the design canvas's crews board). see: how fast
// people notice the procession; follow: how many tag along; buzz: what a pair of eyes is worth; tell: how fast word
// of mouth spreads from here; vigili: how near and how quick the vigili are; jam: suitcases stuck on bridges.
const CREW_PLAY = {
  sanmarco:   { see: 1.5, follow: 1.6, buzz: 0.8, tell: 0.7, vigili: 1.6 },   // the Umbrellas: the biggest crowd, and fined by someone
  cannaregio: { tell: 1.5, follow: 1.2 },                                    // the Spritz Club: word of mouth starts here, and it's kind
  castello:   { see: 0.9, tell: 1.3, buzz: 1.1 },                            // the Laundry Lines: our neighbours
  giardini:   { see: 0.7, buzz: 1.9, tell: 1.1 },                            // the Old Guard: members only, but critics' eyes
  arsenale:   { follow: 1.4, buzz: 1.4, tell: 1.3, jam: 1.5 },               // the Upstarts: curious crowds, long halls
  dorsoduro:  { buzz: 1.3 },                                                 // the Red Dots: collectors
  sanpolo:    { see: 1.1, tell: 1.8 },                                       // the Market: the gossip hub
  santacroce: { see: 0.8, tell: 0.6, jam: 2.5 },                             // the Arrivals: suitcases on every bridge
  giudecca:   { see: 0.6, tell: 0.8 },                                       // the Far Side: quiet
};
const play = (z, k) => CREW_PLAY[z]?.[k] ?? 1;
// How far from the Biennale (map cells of 8 m, out from the edge of either venue): the closer, the more a pair of eyes
// is worth. Inside: the venue's own gang. The Fringe (to 320 m): lanyards still on. Collateral Country (to 880 m):
// palazzi with a buzzer and an A4 sign. Beyond: No Man's Land, where you're on your own.
const BANDS = [{ id: 'fringe', to: 40, buzz: 1.15 }, { id: 'collateral', to: 110, buzz: 1 }, { id: 'wild', to: 1e9, buzz: 0.8 }];
const DV = (() => {
  const d = new Float32Array(W * H).fill(1e6);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inBiennale(x, y)) d[y * W + x] = 0;
  // Chamfer distance, two passes (3–4 weights, so /3 is cells).
  const f = (i, j, w) => { if (d[j] + w < d[i]) d[i] = d[j] + w; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x;
    if (x > 0) f(i, i - 1, 3); if (y > 0) { f(i, i - W, 3); if (x > 0) f(i, i - W - 1, 4); if (x < W - 1) f(i, i - W + 1, 4); } }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x;
    if (x < W - 1) f(i, i + 1, 3); if (y < H - 1) { f(i, i + W, 3); if (x < W - 1) f(i, i + W + 1, 4); if (x > 0) f(i, i + W - 1, 4); } }
  for (let i = 0; i < W * H; i++) d[i] /= 3;
  return d;
})();
const distBiennale = (x, y) => DV[Math.max(0, Math.min(H - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0))];
const bandAt = (x, y) => { const d = distBiennale(x, y); return d <= 0 ? null : BANDS.find(b => d <= b.to); };
const bandBuzz = (x, y) => bandAt(x, y)?.buzz ?? 1;
// Contour lines of a field (marching squares, joined into polylines), in map cells: the venues' borders and the rings.
function contours(val, w, h, level, scale = 1) {
  const seg = [], P = (x, y) => [x * scale, y * scale];
  const at = (x, y) => val(x, y);
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1);
    const k = (a > level) | (b > level) << 1 | (c > level) << 2 | (d > level) << 3;
    if (k === 0 || k === 15) continue;
    const e = (p, q, u, v) => { const t = (level - p) / (q - p); return u ? P(x + t, y + v) : P(x + v, y + t); };
    const T = e(a, b, 1, 0), R = [(x + 1) * scale, (y + (level - b) / (c - b)) * scale], B = [(x + (level - d) / (c - d)) * scale, (y + 1) * scale], L = e(a, d, 0, 0);
    const pairs = { 1: [[L, T]], 2: [[T, R]], 3: [[L, R]], 4: [[R, B]], 5: [[L, T], [R, B]], 6: [[T, B]], 7: [[L, B]], 8: [[B, L]], 9: [[B, T]], 10: [[T, R], [B, L]], 11: [[B, R]], 12: [[R, L]], 13: [[R, T]], 14: [[T, L]] }[k];
    for (const pr of pairs) seg.push(pr);
  }
  // Join the segments end to end.
  const key = p => Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100), ends = new Map();
  seg.forEach((s, i) => { for (const p of s) { const k = key(p); (ends.get(k) || ends.set(k, []).get(k)).push(i); } });
  const used = new Uint8Array(seg.length), lines = [];
  for (let i = 0; i < seg.length; i++) {
    if (used[i]) continue; used[i] = 1; const line = [...seg[i]];
    for (const dir of [1, 0]) for (;;) {
      const tip = dir ? line[line.length - 1] : line[0], next = (ends.get(key(tip)) || []).find(j => !used[j]);
      if (next == null) break; used[next] = 1;
      const [p, q] = seg[next], far = key(p) === key(tip) ? q : p;
      dir ? line.push(far) : line.unshift(far);
    }
    if (line.length > 6) lines.push(line.filter((_, k) => k % 2 === 0 || k === line.length - 1));
  }
  return lines;
}
let VENUE_LINES = null, BAND_LINES = null;   // made the first time the atlas draws
function atlasLines() {
  if (VENUE_LINES) return;
  const bw = TURF.blob.w, bh = TURF.blob.h, raw = (x, y) => BLOB[y * bw + x] / 255;
  VENUE_LINES = {
    a: contours((x, y) => y * 2 < VENUE_SPLIT ? raw(x, y) : 0, bw, bh, 0.44, 2),
    g: contours((x, y) => y * 2 >= VENUE_SPLIT ? raw(x, y) : 0, bw, bh, 0.44, 2),
  };
  // The rings at quarter resolution: smooth enough, and quick.
  const q = 4, qw = (W / q) | 0, qh = (H / q) | 0;
  BAND_LINES = BANDS.slice(0, -1).map(b => contours((x, y) => -distBiennale(x * q, y * q), qw, qh, -b.to, q));
}
const COST = new Uint8Array(16);
COST[K.MAIN] = 10; COST[K.CALLE] = 11; COST[K.CAMPO] = 10; COST[K.BRIDGE] = 16; COST[K.QUAY] = 10; COST[K.GRASS] = 13;
const walk = (x, y) => COST[kAt(x, y)] > 0;
const water = (x, y) => kAt(x, y) <= K.CANAL;
const built = k => k === K.BLOCK || k === K.LANDMARK || k === K.PAVILION;
const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = a => a[(rnd() * a.length) | 0];
// Places the map file doesn't carry, snapped to the nearest walkable cell.
const cellOf = (lon, lat) => {
  const fx = (lon - M.origin[0]) * M.metresPerDegree[0] / M.cell, fy = (M.origin[1] - lat) * M.metresPerDegree[1] / M.cell;
  const x0 = fx | 0, y0 = fy | 0;
  for (let r = 0; r < 30; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
    if (Math.max(Math.abs(dx), Math.abs(dy)) === r && walk(x0 + dx, y0 + dy)) return [x0 + dx, y0 + dy];
  return [x0, y0];
};
M.pois.zanipolo = cellOf(12.34119, 45.439219);
M.pois.vigna = cellOf(12.34750, 45.43830);
M.pois.formosa = cellOf(12.34090, 45.43735);

// ── Renderer ────────────────────────────────────────────────────────────
THREE.ColorManagement.enabled = false;
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const press = makePress(THREE, renderer), PU = press.PU;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 1, 3000);
camera.up.set(0, 0, -1);
const C = h => new THREE.Color(h);
const hemi = new THREE.HemisphereLight(0xfff8ec, 0xb08a6a, 2.5);
const sun = new THREE.DirectionalLight(0xfff0d6, 1.25); sun.position.set(-0.6, 2, -0.8);
scene.add(hemi, sun);

// Ground: one quad; the shader reads the cell kinds and paints water, stone,
// campi, shadows, the flood and the lamps.
const mapTex = new THREE.DataTexture(T, W, H, THREE.RedFormat, THREE.UnsignedByteType);
mapTex.magFilter = mapTex.minFilter = THREE.NearestFilter; mapTex.unpackAlignment = 1; mapTex.needsUpdate = true;
// Printed: paper ground, every street tinted in its crew's ink (open ground stronger than calli, a full-ink band
// along each turf's edge), canals solid blue and the lagoon a lighter blue that turns to dots as you come in. The
// Biennale is pink, a wobbly blob. Water is always blue: no turf's ink goes onto it, so boats sit on water.
const zoneTex = new THREE.DataTexture(TZ, W, H, THREE.RedFormat, THREE.UnsignedByteType);
zoneTex.magFilter = zoneTex.minFilter = THREE.NearestFilter; zoneTex.unpackAlignment = 1; zoneTex.needsUpdate = true;
const blobTex = new THREE.DataTexture(BLOB, TURF.blob.w, TURF.blob.h, THREE.RedFormat, THREE.UnsignedByteType);
blobTex.magFilter = blobTex.minFilter = THREE.LinearFilter; blobTex.unpackAlignment = 1; blobTex.needsUpdate = true;
const U = {
  uMap: { value: mapTex }, uZone: { value: zoneTex }, uBlob: { value: blobTex }, uSize: { value: new THREE.Vector2(W, H) }, uTime: { value: 0 },
  uFlood: { value: 0 }, uFloodC: { value: new THREE.Vector2(M.pois.sanMarco[0] + 0.5, M.pois.sanMarco[1] + 0.5) },
  uHeat: { value: 0 }, uDetail: { value: 0 }, uPxCell: { value: 2 },
  uTurf: { value: CREW.map(z => C(TURF_INK[z] || TURF_INK.none)) }, uTurfAng: { value: CREW.map(z => (TURF_ANG[z] || 45) * Math.PI / 180) },
  ...PU,
};
const GROUND_GLSL = `
    uniform sampler2D uMap, uZone, uBlob; uniform vec2 uSize; uniform float uTime, uFlood, uHeat, uDetail, uPxCell; uniform vec2 uFloodC;
    uniform vec3 uTurf[${CREW.length}]; uniform float uTurfAng[${CREW.length}];
    float kAt(vec2 c){ if (c.x < 0.0 || c.y < 0.0 || c.x >= uSize.x || c.y >= uSize.y) return 0.0; return floor(texture2D(uMap, (c + 0.5) / uSize).r * 255.0 + 0.5); }
    float zAt(vec2 c){ if (c.x < 0.0 || c.y < 0.0 || c.x >= uSize.x || c.y >= uSize.y) return 0.0; return floor(texture2D(uZone, (c + 0.5) / uSize).r * 255.0 + 0.5); }
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
    // The Biennale: the baked blob, wobbled by world-fixed noise (so it keeps its shape at every zoom), cut at 0.42.
    float blobAt(vec2 p){
      float v = texture2D(uBlob, p / uSize).r;
      float n = (vn(p / 22.0) - 0.5) * 1.05 + (vn(p / 8.0 + 9.0) - 0.5) * 0.26;
      return smoothstep(0.405, 0.435, v + n * min(1.0, v * 3.0));
    }`;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(W + 1600, H + 1600), new THREE.ShaderMaterial({
  uniforms: U,
  vertexShader: `varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: PRESS_GLSL + GROUND_GLSL + `
    varying vec2 vP;
    bool isWater(float k){ return k < 1.5; }
    bool isBuilt(float k){ return k == 3.0 || k == 11.0 || k == 12.0 || k == 13.0; }
    // Water coverage, interpolated between cell centres: thresholded, it turns the cells' staircases into
    // canals that bend.
    vec2 cover(vec2 p){
      vec2 q = p - 0.5, i = floor(q), t = fract(q);
      float k00 = kAt(i), k10 = kAt(i + vec2(1.0, 0.0)), k01 = kAt(i + vec2(0.0, 1.0)), k11 = kAt(i + vec2(1.0, 1.0));
      vec4 w = vec4(float(isWater(k00)), float(isWater(k10)), float(isWater(k01)), float(isWater(k11)));
      vec4 l = vec4(float(k00 < 0.5), float(k10 < 0.5), float(k01 < 0.5), float(k11 < 0.5));
      return vec2(mix(mix(w.x, w.y, t.x), mix(w.z, w.w, t.x), t.y), mix(mix(l.x, l.y, t.x), mix(l.z, l.w, t.x), t.y));
    }
    void main(){
      vec2 c = floor(vP);
      float k = kAt(c);
      vec2 cv = cover(vP);
      bool wet = cv.x > 0.46 && k != 7.0 && !isBuilt(k);
      if (!wet && isWater(k)) k = 2.0;
      float B = blobAt(vP);
      vec3 col; float id;
      if (wet) {
        // Canals nearly solid, the lagoon lighter. Always blue, the Biennale's water too.
        float lag = clamp(cv.y / max(cv.x, 0.01), 0.0, 1.0);
        col = pTint(P_PAPER, P_BLUE, mix(0.95, 0.55, lag), 0.2618, 1.0);
        // Ripples: little dashes of paper where the ink didn't take.
        vec2 rp = vec2(vP.x * 0.5 + uTime * 0.25, vP.y * 2.2), rc = floor(rp), rf = fract(rp);
        float on = step(0.88, h21(rc)) * step(0.15, rf.x) * step(rf.x, 0.85) * step(0.35, rf.y) * step(rf.y, 0.6);
        col = mix(col, P_PAPER, on * step(0.5, sin(uTime * 2.0 + h21(rc) * 6.28)) * 0.8);
        id = ${ID.water}.0;
      } else {
        float z = zAt(c);
        int zi = int(z);
        vec3 ink = uTurf[0]; float ang = 0.785;
        for (int i = 0; i < ${CREW.length}; i++) if (i == zi) { ink = uTurf[i]; ang = uTurfAng[i]; }
        bool open = k == 2.0 || k == 6.0 || k == 8.0 || k == 10.0;
        float cov = open ? 0.5 : 0.28;
        // The rim: a band of full ink inside each turf's edge, a few pixels wide whatever the zoom.
        float r = 3.0 / uPxCell;
        if (z > 0.5 && r > 0.35) {
          float d = 0.0;
          for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; if (abs(zAt(floor(vP + vec2(cos(a), sin(a)) * r)) - z) > 0.5) d = 1.0; }
          cov = mix(cov, 1.0, d);
        }
        if (z < 0.5) cov *= 0.6;
        if (k == 9.0) { ink = P_TEAL; ang = 0.785; cov = 0.7; }
        if (B > 0.5) { ink = P_PINK; ang = 1.309; cov = open || k == 9.0 ? 0.55 : 0.36; }
        col = pTint(P_PAPER, ink, cov, ang, uLandDots);
        if (k == 7.0) col = mix(col, P_PAPER, 0.35);   // bridges: pale stone
        // Shadows: the blue plate, off the houses' south-east.
        float sk = kAt(floor(vP - vec2(0.42, 0.42)));
        if (isBuilt(sk) && !isBuilt(k)) col = pShade(col, 0.4);
        if (uFlood > 0.0) {
          float fl = (1.0 - smoothstep(16.0, 26.0, distance(vP, uFloodC))) * uFlood;
          col = mix(col, P_BLUE, pDot(fl * 0.6, 0.2618, 1.0));
        }
        id = B > 0.5 ? ${ID.biennale}.0 : k == 9.0 ? ${ID.grass}.0 : z > 0.5 ? ${ID.land}.0 + z * 12.0 : ${ID.land}.0;
      }
      col = mix(col, col * vec3(1.04, 1.0, 0.9) + vec3(0.03, 0.02, 0.0), uHeat);
      vec3 night = pNight(col);
      if (!wet && !isBuilt(k)) {
        vec2 lc = floor(vP / 3.0); vec2 lp = (lc + vec2(0.2 + 0.6 * h21(lc), 0.2 + 0.6 * h21(lc + 7.3))) * 3.0;
        night = mix(night, P_YELLOW, pDot(0.8 * (1.0 - smoothstep(0.0, 1.5, distance(vP, lp))) * step(0.3, h21(lc + 3.1)), 0.0, 1.0) * uNight);
      }
      col = uNight > 0.0 ? night : col;
      gl_FragColor = vec4(col, id / 255.0);
    }`,
}));
ground.rotation.x = -Math.PI / 2; ground.position.set(W / 2, 0, H / 2);
scene.add(ground);

await breathe(0.55, 'city');
// ── Buildings: cast blocks ──────────────────────────────────────────────
// Coppi in every shade of baked clay, and the plaster of Venice: salmon, ochre, Pompeian red, rosa, cream.
// Mostly the warm Venetian range, turned up; a few Burano blues, greens and lilacs for fun.
const ROOF = ['#e2673a', '#d85a30', '#ec7a45', '#c9502c', '#f08a52', '#dd6a3e', '#e5784a', '#c75836', '#d96f45', '#f29a62'];
const WALL = ['#ff8fa3', '#ffc94a', '#f26b4f', '#ffe3b3', '#ffa25e', '#f7b6c8', '#e8574a', '#ffd98a', '#ffb48a', '#f4e1c1', '#ff7a6b', '#ffcf73',
  '#7fcbe0', '#9fd8a8', '#c9a3e6', '#5fb3c9'];
const PAV = ['#e8574a', '#3f7fd1', '#ffc94a', '#2cc7cf', '#ff8fa3', '#9fd8a8'].map(h => C(h).lerp(C('#fff8ea'), 0.3));
const landmarkHeight = name => ({
  'Campanile di San Marco': 98.6, 'Palazzo Ducale': 24, 'Basilica di San Marco': 14, 'Biblioteca Nazionale Marciana': 13,
  'Santa Maria della Salute': 18, 'Procuratie Vecchie': 16, 'Procuratie Nuove': 16, 'Procuratie Nuovissime': 16,
  'Loggetta del Sansovino': 9, 'Stazione Santa Lucia': 10, 'Fontego dei Tedeschi': 18, 'Palazzo dei Camerlenghi': 14, 'Fabbriche Nuove': 14,
}[name] || 14);
const comp = new Int32Array(W * H).fill(-1), comps = [];
for (let i = 0; i < T.length; i++) {
  if (!built(T[i]) || comp[i] >= 0) continue;
  const kind = T[i], n = comps.length, q = [i]; comp[i] = n;
  let sx = 0, sy = 0;
  for (let c = 0; c < q.length; c++) {
    const x = q[c] % W, y = (q[c] / W) | 0; sx += x; sy += y;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const j = (y + dy) * W + x + dx;
      if (x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H && T[j] === kind && comp[j] < 0) { comp[j] = n; q.push(j); }
    }
  }
  const cx = sx / q.length, cy = sy / q.length;
  let h, roof, wall, k = 0, name = null;
  if (kind === K.BLOCK) { h = (2 + Math.floor(hash(n, 1) * 4)) * 0.42; roof = C(ROOF[(hash(n, 2) * ROOF.length) | 0]); wall = C(WALL[(hash(n, 3) * WALL.length) | 0]); }
  else if (kind === K.PAVILION) { h = 0.8 + hash(n, 4) * 0.35; roof = C('#f3ecdd'); wall = PAV[n % PAV.length]; k = 1; }
  else {
    let best = 1e9;
    for (const l of M.landmarks) { const d = Math.hypot(l.at[0] - cx, l.at[1] - cy); if (d < best) { best = d; name = l.name; } }
    h = landmarkHeight(best < 8 ? name : '') / M.cell; roof = C('#eadbc0'); wall = C('#fdf3e1'); k = 2;
  }
  comps.push({ kind, h, roof, wall, k, name, cx, cy, n: q.length });
}
// Lots: the built cells cut into single houses, 2 × 2 cells (16 m) staggered like bricks, and palazzi twice as wide.
const keyAt = new Float64Array(W * H).fill(-1);
for (let i = 0; i < T.length; i++) if (comp[i] >= 0) {
  const c = comps[comp[i]], x = i % W, y = (i / W) | 0;
  if (c.kind !== K.BLOCK) { keyAt[i] = comp[i] * 1e6; continue; }
  const ly = y >> 1, lx = (x + (ly & 1)) >> 1, wide = hash((lx >> 1) * 31 + comp[i], ly) < 0.26;
  keyAt[i] = comp[i] * 1e6 + (wide ? 500 + (lx >> 1) : lx) * 1000 + ly;
}
const rects = [], seen = new Uint8Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, key = keyAt[i];
  if (key < 0 || seen[i]) continue;
  let w = 1; while (x + w < W && keyAt[i + w] === key && !seen[i + w]) w++;
  let h = 1;
  grow: while (y + h < H) { for (let d = 0; d < w; d++) { const j = (y + h) * W + x + d; if (keyAt[j] !== key || seen[j]) break grow; } h++; }
  for (let yy = 0; yy < h; yy++) for (let d = 0; d < w; d++) seen[(y + yy) * W + x + d] = 1;
  const c = comps[Math.floor(key / 1e6)], hk = (key % 2147483647) | 0;
  const floors = 3 + ((hash(hk, 9) * 2.6) | 0) + (w * h >= 6 ? 1 : 0);
  const height = c.kind === K.BLOCK ? floors * 0.42 : Math.max(0.4, c.h);
  rects.push({ x, y, w, h, key: hk, height, c });
}
const boxGeo = new THREE.BoxGeometry(1, 1, 1); boxGeo.translate(0, 0.5, 0);
// uMerge: far out, a block shares its turf's id, so the key line traces turf and water, not every house.
const bU = { uHeat: { value: 0 }, uDetail: { value: 0 }, uMerge: { value: 1 }, ...PU };
const blockMat = new THREE.ShaderMaterial({
  uniforms: bU,
  vertexShader: `
    attribute vec3 aRoof; attribute vec3 aWall; attribute vec2 aSeed; attribute float aZone;
    varying vec3 vN, vL, vS, vW, vRoof, vWall; varying vec2 vSeed; varying float vZone;
    void main(){
      vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vS = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      vL = position * vS; vN = normal; vW = w.xyz; vRoof = aRoof; vWall = aWall; vSeed = aSeed; vZone = aZone;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: PRESS_GLSL + `
    uniform float uHeat, uDetail, uMerge;
    varying vec3 vN, vL, vS, vW, vRoof, vWall; varying vec2 vSeed; varying float vZone;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      vec3 col; float glow = 0.0, id;
      float turfId = vZone > 8.5 ? ${ID.biennale}.0 : vZone > 0.5 ? ${ID.land}.0 + vZone * 12.0 : ${ID.land}.0;
      if (vN.y > 0.5) {
        // From above: the house's own ink (the cornice band round its roof), a landmark's stone roof.
        col = vSeed.y < 0.5 ? vWall : vRoof;
        id = mix(${ID.roof}.0, turfId, uMerge);
      } else {
        // Walls: the blue plate shades the sides away from the sun; windows are the key, lit gold at night.
        float s = vN.x > 0.5 ? 0.12 : vN.x < -0.5 ? 0.36 : vN.z > 0.5 ? 0.0 : 0.26;
        col = pShade(vWall, s);
        float along = abs(vN.x) > 0.5 ? vW.z : vW.x;
        float fy = fract(vW.y / 0.42), fx = fract(along * 2.0);
        float win = step(0.42, fy) * step(fy, 0.78) * step(0.32, fx) * step(fx, 0.68) * step(0.35, vW.y) * step(vW.y, vS.y - 0.1);
        float lit = step(0.5, h21(floor(vec2(along * 2.0, vW.y / 0.42)) + vSeed.x));
        float shut = step(0.6, h21(floor(vec2(along * 2.0, vW.y / 0.42)) + vSeed.x + 3.0));
        win *= step(0.5, uDetail + 0.45);
        col = mix(col, P_KEY, win * 0.9);
        glow = win * lit * (1.0 - shut);
        id = mix(abs(vN.x) > 0.5 ? ${ID.wallX}.0 : ${ID.wallZ}.0, turfId, uMerge);
      }
      col = mix(col, col * vec3(1.04, 1.0, 0.9) + vec3(0.03, 0.02, 0.0), uHeat);
      col = pNight(col);
      col = mix(col, P_YELLOW, glow * uNight * 0.95);
      gl_FragColor = vec4(col, id / 255.0);
    }`,
});
// Each house leans out over its calle (so a calle is 2–4 m between ragged walls, winding with it) and rises
// straight out of the water on a canal; on a campo, a fondamenta or a wide street it keeps to its line.
const CALLEISH = k => k === K.CALLE || k === K.COURT;
function edge(r, side) {
  let calle = 0, wet = 0, n = 0;
  const len = side < 2 ? r.w : r.h;
  for (let t = 0; t < len; t++) {
    const x = side === 0 || side === 1 ? r.x + t : side === 2 ? r.x - 1 : r.x + r.w;
    const y = side === 2 || side === 3 ? r.y + t : side === 0 ? r.y - 1 : r.y + r.h;
    const k = kAt(x, y); n++;
    if (CALLEISH(k)) calle++; else if (k <= K.CANAL) wet++;
  }
  if (calle * 2 >= n) return 0.2 + hash(r.key, 40 + side) * 0.16;
  if (wet * 2 >= n) return 0.1;
  return 0;
}
for (const r of rects) {
  const e = r.c.kind === K.BLOCK ? [0, 1, 2, 3].map(sd => edge(r, sd)) : [0, 0, 0, 0];
  r.x0 = r.x - e[2]; r.x1 = r.x + r.w + e[3]; r.z0 = r.y - e[0]; r.z1 = r.y + r.h + e[1];
}
const blocks = new THREE.InstancedMesh(boxGeo, blockMat, rects.length);
{
  const aRoof = new Float32Array(rects.length * 3), aWall = new Float32Array(rects.length * 3), aSeed = new Float32Array(rects.length * 2), aZone = new Float32Array(rects.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  rects.forEach((r, i) => {
    m.compose(p.set((r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2), q, s.set(r.x1 - r.x0, r.height, r.z1 - r.z0));
    blocks.setMatrixAt(i, m);
    // Every house wears its crew's ink; landmarks and the Giardini's pavilions are stone (paper) up top.
    const z = zoneAt(Math.floor((r.x0 + r.x1) / 2), Math.floor((r.z0 + r.z1) / 2)), ink = C(TURF_INK[CREW[z]] || TURF_INK.none);
    const roof = r.c.kind === K.BLOCK ? ink : C(INK.paper);
    const wall = r.c.kind === K.LANDMARK ? C(INK.paper) : ink;
    roof.toArray(aRoof, i * 3); wall.toArray(aWall, i * 3);
    aSeed[i * 2] = hash(r.key, 6) * 100; aSeed[i * 2 + 1] = r.c.k; aZone[i] = z;
    r.roofCol = ink; r.zone = z;
  });
  boxGeo.setAttribute('aRoof', new THREE.InstancedBufferAttribute(aRoof, 3));
  boxGeo.setAttribute('aWall', new THREE.InstancedBufferAttribute(aWall, 3));
  boxGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(aSeed, 2));
  boxGeo.setAttribute('aZone', new THREE.InstancedBufferAttribute(aZone, 1));
}
scene.add(blocks);

// Pitched roofs of coppi: a low hip roof on every house (ridge along its long side, eaves just past the walls),
// lit by the sun so each slope reads; tiles run down the slope, ridges and old patches darker.
const roofs = (() => {
  const g = new THREE.BufferGeometry();
  // Unit hip roof: footprint [-0.5, 0.5]², eaves at y = 0, ridge along x at y = 1 from -0.22 to 0.22.
  const P = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5], [-0.22, 1, 0], [0.22, 1, 0]];
  const F = [[0, 4, 5], [0, 5, 1], [3, 2, 5], [3, 5, 4], [0, 3, 4], [1, 5, 2]];
  const pos = [];
  for (const f of F) for (const v of f) pos.push(...P[v]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
})();
const roofU = { uDetail: bU.uDetail, uMerge: bU.uMerge, ...PU };
const roofMat = new THREE.ShaderMaterial({
  uniforms: roofU,
  vertexShader: `
    attribute vec3 aCol; attribute float aSeed; attribute float aZone;
    varying vec3 vN, vW, vCol; varying float vSeed, vH, vZone;
    void main(){
      vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vW = w.xyz; vCol = aCol; vSeed = aSeed; vH = position.y; vZone = aZone;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: PRESS_GLSL + `
    uniform float uDetail, uMerge;
    varying vec3 vN, vW, vCol; varying float vSeed, vH, vZone;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      vec3 n = normalize(vN);
      // Far out the roofs wear the turf's ink; come close and the coppi come through in brick orange.
      vec3 col = mix(vCol, P_ORANGE, smoothstep(0.5, 0.7, uDetail));
      float sun = dot(n, normalize(vec3(-0.45, 0.85, 0.35)));
      col = pShade(col, sun > 0.8 ? 0.0 : sun > 0.45 ? 0.22 : 0.45);
      // Coppi, close up: a channel of key every so often down the slope.
      float across = abs(n.x) > abs(n.z) ? vW.z : vW.x;
      col = mix(col, col * P_SHADE, step(0.86, fract(across * 5.0)) * uDetail * uLandDots * 0.6);
      col = pNight(col);
      float turfId = vZone > 8.5 ? ${ID.biennale}.0 : vZone > 0.5 ? ${ID.land}.0 + vZone * 12.0 : ${ID.land}.0;
      gl_FragColor = vec4(col, mix(${ID.slope}.0, turfId, uMerge) / 255.0);
    }`,
});
// The palazzi of San Marco take coppi too; the Basilica, the Salute and the Campanile keep their domes and spire.
const DOMED = M.landmarks.filter(l => /Campanile|Basilica|Salute|Loggetta/.test(l.name)).map(l => l.at);
const domed = r => DOMED.some(([x, y]) => x > r.x - 2.5 && x < r.x + r.w + 2.5 && y > r.y - 2.5 && y < r.y + r.h + 2.5);
const lots = rects.filter(r => r.c.kind === K.BLOCK || (r.c.kind === K.LANDMARK && r.height < 3.2 && !domed(r)));

{
  const mesh = new THREE.InstancedMesh(roofs, roofMat, lots.length);
  const aCol = new Float32Array(lots.length * 3), aSeed = new Float32Array(lots.length), aZone = new Float32Array(lots.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  lots.forEach((r, i) => {
    // Inset, so the house's colour shows as a band (the cornice) around its roof from above.
    const ins = r.c.kind === K.BLOCK ? 0.2 : 0.08, w = r.x1 - r.x0 - ins, d = r.z1 - r.z0 - ins, alongX = w >= d;
    r.rise = Math.min(w, d) * 0.24;
    q.setFromAxisAngle(Y, alongX ? 0 : Math.PI / 2);
    mesh.setMatrixAt(i, m.compose(p.set((r.x0 + r.x1) / 2, r.height, (r.z0 + r.z1) / 2), q, alongX ? s.set(w, r.rise, d) : s.set(d, r.rise, w)));
    r.roofCol.toArray(aCol, i * 3); aSeed[i] = hash(r.key, 7) * 50; aZone[i] = r.zone || 0;
  });
  roofs.setAttribute('aCol', new THREE.InstancedBufferAttribute(aCol, 3));
  roofs.setAttribute('aSeed', new THREE.InstancedBufferAttribute(aSeed, 1));
  roofs.setAttribute('aZone', new THREE.InstancedBufferAttribute(aZone, 1));
  scene.add(mesh);
}

const nightMats = [];
const lam = color => { const m = press.inkify(new THREE.MeshLambertMaterial({ color })); nightMats.push(m); return m; };
// Many copies of one shape, placed once.
// Close-up detail (chimneys, altane, washing…) is collected here and hidden far out, where it's below a pixel.
const DETAIL = []; let collecting = false;
function scatter(geo, mat, items) {
  const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, items.length));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  items.forEach(([x, y, z, sx, sy, sz, rot = 0, c], i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot);
    mesh.setMatrixAt(i, m.compose(p.set(x, y, z), q, s.set(sx, sy, sz)));
    if (c) mesh.setColorAt(i, col.set(c));
  });
  mesh.count = items.length;
  if (collecting) DETAIL.push(mesh);
  scene.add(mesh); return mesh;
}

await breathe(0.66, 'detail');
collecting = true;
// ── Close-up detail ─────────────────────────────────────────────────────
// Venetian chimneys (camini: a stack and a funnel), altane (wooden roof
// terraces), bridge parapets, wellheads in the campi, bricole in the water,
// washing across the calli.
{
  const stacks = [], funnels = [], altane = [], posts = [];
  // Every house has its camini: tall stacks rising past the ridge from the walls, crowned by the funnel
  // (fumaiolo) that kept sparks off the roofs. One house in six has an altana on its ridge.
  for (const r of lots) {
    const w = r.x1 - r.x0, d = r.z1 - r.z0, n = 1 + ((hash(r.key, 11) * (w * d > 5 ? 3 : 2)) | 0);
    for (let k = 0; k < n; k++) {
      const onX = hash(r.key, 17 + k) < 0.5, t = 0.18 + hash(r.key, 20 + k) * 0.64, side = hash(r.key, 30 + k) < 0.5 ? 0.12 : 0.88;
      const x = r.x0 + (onX ? t : side) * w, z = r.z0 + (onX ? side : t) * d;
      const top = r.height + r.rise + 0.25 + hash(r.key, 40 + k) * 0.25;
      stacks.push([x, (r.height + top) / 2, z, 0.09, top - r.height, 0.09]);
      funnels.push([x, top + 0.1, z, 1, 1, 1]);
    }
    if (w * d >= 3 && hash(r.key, 13) < 0.16) {
      const along = w >= d, x = (r.x0 + r.x1) / 2, z = (r.z0 + r.z1) / 2, rot = along ? 0 : Math.PI / 2, y = r.height + r.rise + 0.18;
      altane.push([x, y, z, 0.9, 0.05, 0.6, rot]);
      for (const [dx, dz] of [[-0.4, -0.26], [0.4, -0.26], [-0.4, 0.26], [0.4, 0.26]]) {
        const [rx, rz] = rot ? [dz, dx] : [dx, dz];
        posts.push([x + rx, y - 0.1, z + rz, 0.05, 0.36, 0.05]);
        posts.push([x + rx, y + 0.14, z + rz, 0.04, 0.26, 0.04]);
      }
    }
  }
  scatter(new THREE.BoxGeometry(1, 1, 1), lam('#c9a58a'), stacks);
  scatter(new THREE.CylinderGeometry(0.085, 0.035, 0.12, 8), lam('#8c5a45'), funnels);
  scatter(new THREE.BoxGeometry(1, 1, 1), lam('#8a6a4a'), altane);
  scatter(new THREE.BoxGeometry(1, 1, 1), lam('#6e5440'), posts);

  const parapets = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (kAt(x, y) !== K.BRIDGE) continue;
    if (water(x, y - 1) && water(x, y + 1)) { parapets.push([x + 0.5, 0.2, y + 0.06, 1, 0.4, 0.1]); parapets.push([x + 0.5, 0.2, y + 0.94, 1, 0.4, 0.1]); }
    else if (water(x - 1, y) && water(x + 1, y)) { parapets.push([x + 0.06, 0.2, y + 0.5, 0.1, 0.4, 1]); parapets.push([x + 0.94, 0.2, y + 0.5, 0.1, 0.4, 1]); }
  }
  scatter(new THREE.BoxGeometry(1, 1, 1), lam('#f1e9d8'), parapets);

  const wells = M.campi.filter(c => c.cells >= 8).map(c => [c.at[0], 0.2, c.at[1], 1, 1, 1]);
  scatter(new THREE.CylinderGeometry(0.32, 0.36, 0.4, 12), lam('#efe6d3'), wells);
  scatter(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 12), lam('#3d3a33'), wells.map(([x, , z]) => [x, 0.41, z, 1, 1, 1]));

  const poles = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (!water(x, y) || hash(x, y + 77) < 0.985) continue;
    if (!(walk(x + 1, y) || walk(x - 1, y) || walk(x, y + 1) || walk(x, y - 1) || kAt(x + 1, y) === K.BLOCK || kAt(x, y + 1) === K.BLOCK)) continue;
    for (let k = 0; k < 3; k++) poles.push([x + 0.3 + k * 0.18, 0.55, y + 0.5 + (k === 1 ? 0.12 : 0), 0.06, 1.1, 0.06]);
  }
  scatter(new THREE.CylinderGeometry(1, 1, 1, 6), lam('#5a4636'), poles);
  scatter(new THREE.CylinderGeometry(1, 1, 1, 6), lam('#f1e9d8'), poles.map(([x, , z]) => [x, 1.12, z, 0.065, 0.06, 0.065]));

  const washing = [], lines = [], WASH = ['#f3eee2', '#ff48b0', '#00a99d', '#ffe800', '#0078bf', '#f3eee2', '#e8312f'];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (kAt(x, y) !== K.CALLE || hash(x + 5, y) < 0.975) continue;
    const ew = kAt(x - 1, y) === K.BLOCK && kAt(x + 1, y) === K.BLOCK, ns = kAt(x, y - 1) === K.BLOCK && kAt(x, y + 1) === K.BLOCK;
    if (!ew && !ns) continue;
    const z = 0.95 + hash(x, y + 3) * 0.3;
    lines.push(ew ? [x + 0.5, z + 0.12, y + 0.5, 1.4, 0.015, 0.015] : [x + 0.5, z + 0.12, y + 0.5, 0.015, 0.015, 1.4]);
    for (let k = 0; k < 4; k++) {
      const t = -0.45 + k * 0.3, c = WASH[(hash(x + k, y) * WASH.length) | 0];
      washing.push(ew ? [x + 0.5 + t, z, y + 0.5, 0.18, 0.22, 0.02, 0, c] : [x + 0.5, z, y + 0.5 + t, 0.02, 0.22, 0.18, 0, c]);
    }
  }
  scatter(new THREE.BoxGeometry(1, 1, 1), lam('#5a544a'), lines);
  scatter(new THREE.BoxGeometry(1, 1, 1), lam('#ffffff'), washing);
}

// Landmark tops: the Campanile's spire, the domes of San Marco and the Salute.
collecting = false;
const lead = lam('#a7aca6');
const LM = Object.fromEntries(M.landmarks.map(l => [l.name, l.at]));
if (LM['Campanile di San Marco']) {
  const [x, y] = LM['Campanile di San Marco'];
  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.05, 3.2, 4), lam('#7f9b8e'));
  spire.rotation.y = Math.PI / 4; spire.position.set(x + 0.5, 98.6 / M.cell + 1.6, y + 0.5); scene.add(spire);
  const angel = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe800' }));
  angel.position.set(x + 0.5, 98.6 / M.cell + 3.35, y + 0.5); scene.add(angel);
}
const dome = (x, y, r, h) => { const d = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), lead); d.position.set(x, h, y); scene.add(d); };
if (LM['Basilica di San Marco']) { const [x, y] = LM['Basilica di San Marco']; [[0, 0], [-2.6, 0], [2.4, 0], [0, -2.4], [0, 2.4]].forEach(([dx, dy], i) => dome(x + 0.5 + dx, y + 0.5 + dy, i ? 1.05 : 1.3, 14 / M.cell)); }
if (LM['Santa Maria della Salute']) { const [x, y] = LM['Santa Maria della Salute']; dome(x + 0.5, y + 0.2, 2.6, 18 / M.cell); dome(x + 3.6, y + 1.4, 1.3, 14 / M.cell); }

// Tesa 41: the studio's HQ. An Arsenale tesa in brick, arched along its sides, with a pitched roof painted in the
// studio's nine tiles (the letters on the slope facing the camera), standing in its own yard: the flag, pallets of
// units in the nine colours, the skip, and the barge tied up at the water. A pin bobs over the door, and a ring
// pulses on the ground, to say you can go in.
const TILES = [['t', '#e8312f'], ['h', '#0078bf'], ['e', '#ffe800'], ['s', '#00a99d'], ['t', '#e8312f'], ['u', '#ff48b0'], ['d', '#ff6c2f'], ['i', '#0078bf'], ['o', '#1d1a17']];
const tesaMesh = (() => {
  const o = M.tesa.outline, [a, b, c2] = o;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.12, wid = Math.hypot(c2[0] - b[0], c2[1] - b[1]) * 1.2;
  const cx = o.slice(0, 4).reduce((s, p) => s + p[0], 0) / 4, cy = o.slice(0, 4).reduce((s, p) => s + p[1], 0) / 4;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const G = new THREE.Group(); G.position.set(cx, 0, cy); G.rotation.y = -ang; scene.add(G);
  const WALL = 1.55, RISE = 0.95, EAVE = 0.16, yR = WALL + RISE, L2 = len / 2 + EAVE, wz = wid / 2 + EAVE, yE = WALL - EAVE * RISE / (wid / 2);
  const canvasTex = (w, h, paint) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; tex.colorSpace = THREE.SRGBColorSpace;
    const draw = () => { paint(cv.getContext('2d'), w, h); tex.needsUpdate = true; };
    draw(); document.fonts?.ready.then(draw);
    return tex;
  };
  // Brick, Istrian stone at the foot and the cornice, tall arches with green-grey glazing.
  const bricks = (g, w, h, arches, door) => {
    g.fillStyle = '#c8613d'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(120,40,20,.18)'; for (let y = 6; y < h; y += 8) g.fillRect(0, y, w, 1.5);
    for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(${k % 2 ? '255,190,150' : '110,40,20'},.12)`; g.fillRect((k * 97) % w, (k * 53) % h, 14, 6); }
    g.fillStyle = '#f3ead8'; g.fillRect(0, h - 14, w, 14); g.fillRect(0, 0, w, 9);
    for (let k = 0; k < arches; k++) {
      const ax = (k + 0.5) * w / arches, aw = w / arches * 0.46, isDoor = k === door, top = isDoor ? 34 : 30, bot = h - (isDoor ? 14 : 30);
      g.fillStyle = '#f3ead8'; g.beginPath(); g.moveTo(ax - aw / 2 - 5, bot); g.lineTo(ax - aw / 2 - 5, top + aw / 2); g.arc(ax, top + aw / 2, aw / 2 + 5, Math.PI, 0); g.lineTo(ax + aw / 2 + 5, bot); g.fill();
      g.fillStyle = isDoor ? '#2f6f63' : '#3e5f66'; g.beginPath(); g.moveTo(ax - aw / 2, bot); g.lineTo(ax - aw / 2, top + aw / 2); g.arc(ax, top + aw / 2, aw / 2, Math.PI, 0); g.lineTo(ax + aw / 2, bot); g.fill();
      if (!isDoor) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(ax - 1, top + 4, 2, bot - top - 4); g.fillRect(ax - aw / 2, (top + bot) / 2 + 8, aw, 2); }
    }
  };
  const sideTex = canvasTex(1024, 160, (g, w, h) => bricks(g, w, h, 7, 2));
  const endTex = canvasTex(512, 160, (g, w, h) => bricks(g, w, h, 1, 0));
  const brick = new THREE.MeshLambertMaterial({ map: sideTex }), brickEnd = new THREE.MeshLambertMaterial({ map: endTex }), plain = lam('#c8613d');
  const walls = new THREE.Mesh(new THREE.BoxGeometry(len, WALL, wid), [brickEnd, brickEnd, plain, plain, brick, brick]);
  walls.position.y = WALL / 2; G.add(walls);
  // Gables, each with a round Istrian-stone oculus.
  const gable = new THREE.Shape([new THREE.Vector2(-wid / 2, 0), new THREE.Vector2(wid / 2, 0), new THREE.Vector2(0, RISE)]);
  for (const sx of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(gable), plain); m.position.set(sx * len / 2, WALL, 0); m.rotation.y = sx * Math.PI / 2; G.add(m);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.2, 20), lam('#f3ead8')); ring.position.set(sx * (len / 2 + 0.01), WALL + RISE * 0.42, 0); ring.rotation.y = sx * Math.PI / 2; G.add(ring);
  }
  // The roof: two slopes in the nine tiles; the near slope carries the letters.
  const roofTex = letters => canvasTex(1152, 256, (g, w, h) => {
    const tw = w / 9;
    TILES.forEach(([l, col], i) => {
      g.fillStyle = col; g.fillRect(i * tw, 0, tw, h);
      g.fillStyle = 'rgba(0,0,0,.10)'; for (let y = 10; y < h; y += 22) g.fillRect(i * tw, y, tw, 3);   // courses of tiles
      g.fillStyle = '#f3eee2'; g.fillRect(i * tw, 0, 4, h);
      if (letters) { g.font = '900 170px "Big Shoulders Stencil", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f3eee2'; g.fillText(l, i * tw + tw / 2, h / 2 + 8); }
    });
  });
  const slope = (zE, tex, flip) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-L2, yR, 0, L2, yR, 0, L2, yE, zE, -L2, yE, zE], 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(flip ? [0, 0, 1, 0, 1, 1, 0, 1] : [0, 1, 1, 1, 1, 0, 0, 0], 2));
    geo.setIndex(zE > 0 ? [0, 3, 2, 0, 2, 1] : [0, 2, 3, 0, 1, 2]); geo.computeVertexNormals();
    G.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })));
  };
  slope(wz, roofTex(true), false); slope(-wz, roofTex(false), true);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(len + EAVE * 2 + 0.06, 0.1, 0.16), lam('#f3eee2')); cap.position.y = yR + 0.02; G.add(cap);
  // The yard, in the hall's own frame: x along it, z across.
  const at = (x, z, y = 0) => new THREE.Vector3(x, y, z);
  const box = (w, h, d, col, p, rot = 0) => { const m = new THREE.Mesh(boxGeo, lam(col)); m.scale.set(w, h, d); m.position.copy(p); m.rotation.y = rot; G.add(m); return m; };
  // Pallets of units, in the colours of the studio.
  [[-len / 2 - 0.7, wid / 2 + 0.2], [-len / 2 - 0.7, -0.4], [-len / 2 + 0.6, wid / 2 + 0.8]].forEach(([x, z], k) => {
    box(0.95, 0.08, 0.7, '#b48a5a', at(x, z));
    for (let n = 0; n < 6; n++) box(0.26, 0.34, 0.26, TILES[(k * 3 + n) % 9][1], at(x - 0.32 + (n % 3) * 0.32, z - 0.15 + (n >> 1 & 1) * 0.3 * (n % 2 ? 1 : 0), 0.08 + ((n / 3) | 0) * 0.34));
  });
  box(1.1, 0.55, 0.6, '#3d6b4f', at(len / 2 - 0.6, wid / 2 + 0.55));        // the skip
  box(0.95, 0.12, 0.5, '#bdb3a3', at(len / 2 - 0.6, wid / 2 + 0.55, 0.5));  // its rubble
  // The flag: a pole at the west end, the nine tiles in a long pennant.
  box(0.06, 3.2, 0.06, '#f3ead8', at(-len / 2 - 0.4, -wid / 2 - 0.3));
  const flagTex = canvasTex(288, 64, (g, w, h) => TILES.forEach(([, col], i) => { g.fillStyle = col; g.fillRect(i * w / 9, 0, w / 9 + 1, h); }));
  const flagGeo = new THREE.PlaneGeometry(1.5, 0.36, 12, 1); flagGeo.translate(0.75, 0, 0);
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide }));
  flag.position.set(-len / 2 - 0.4, 2.95, -wid / 2 - 0.3); flag.rotation.x = -1.15; G.add(flag);   // tilted so it reads from above
  const flagBase = flagGeo.attributes.position.array.slice();
  // The barge at the water gate, loaded with plaster.
  const barge = new THREE.Group(); barge.position.set(len / 2 + 1.25, 0, 0.2); G.add(barge);
  { const hull = new THREE.Mesh(boxGeo, lam('#2b2925')); hull.scale.set(0.8, 0.22, 2.3); barge.add(hull);
    const deck = new THREE.Mesh(boxGeo, lam('#7a5b3e')); deck.scale.set(0.66, 0.03, 2.1); deck.position.y = 0.22; barge.add(deck);
    [[-0.12, -0.6], [0.14, -0.45], [-0.1, -0.1], [0.12, 0.15]].forEach(([x, z], n) => { const s = new THREE.Mesh(boxGeo, lam('#e8dfcc')); s.scale.set(0.24, 0.12, 0.3); s.position.set(x, 0.25, z); s.rotation.y = n * 0.4; barge.add(s); });
    const cab = new THREE.Mesh(boxGeo, lam('#0078bf')); cab.scale.set(0.5, 0.3, 0.36); cab.position.set(0, 0.22, 0.8); barge.add(cab); }
  // The pin over the door, and the ring on the ground.
  const pin = new THREE.Group(); scene.add(pin);
  { const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), new THREE.MeshBasicMaterial({ color: INK.pink })); head.position.y = 0.62; pin.add(head);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 16), new THREE.MeshBasicMaterial({ color: INK.pink })); tip.rotation.x = Math.PI; tip.position.y = 0.2; pin.add(tip);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), new THREE.MeshBasicMaterial({ color: '#f3eee2' })); dot.rotation.x = -Math.PI / 2; dot.position.y = 1.05; pin.add(dot); }
  const ringMat = new THREE.MeshBasicMaterial({ color: INK.pink, transparent: true, opacity: 0.5, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 40), ringMat); ring.rotation.x = -Math.PI / 2; scene.add(ring);
  const door = new THREE.Vector3(-len / 2 + (2.5 / 7) * len, 0, wid / 2 + 0.55).applyAxisAngle(new THREE.Vector3(0, 1, 0), -ang).add(G.position);
  ring.position.set(door.x, 0.04, door.z);
  function update(now) {
    const s = now / 1000;
    pin.position.set(door.x, 1.4 + Math.sin(s * 3) * 0.18, door.z + 0.3); pin.rotation.y = s * 0.8;
    const k = (s * 0.6) % 1; ring.scale.setScalar(0.6 + k * 1.2); ringMat.opacity = 0.55 * (1 - k);
    const pos = flagGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = flagBase[i * 3]; pos.array[i * 3 + 2] = Math.sin(x * 3.2 - s * 5) * 0.09 * (x / 1.5); }
    pos.needsUpdate = true;
    barge.position.y = Math.sin(s * 1.3) * 0.03;
  }
  return { G, cx, cy, len, wid, ang, yR, door, update };
})();

// Trees in the Giardini and the parks.
{
  const spots = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (kAt(x, y) === K.GRASS && hash(x, y) > 0.72) spots.push([x, y]);
  const TC = ['#5fb54a', '#6cc04f', '#4a9e44', '#86cb5a'];
  scatter(new THREE.IcosahedronGeometry(1, 0), lam('#ffffff'), spots.map(([x, y]) => { const r = 0.45 + hash(x, y + 3) * 0.4; return [x + hash(x + 1, y), 0.6 + r * 0.5, y + hash(x, y + 1), r, r * 0.8, r, hash(y, x) * 6, TC[(hash(x, y + 9) * 4) | 0]]; }));
}

// ── The arteries: the tourist runs, printed as roads of suitcase-wheel tracks ──
// The Wheelie Run (Piazzale Roma, the station, Strada Nova, Rialto, San Marco), the Museum Mile (over the
// Accademia to the Salute) and the Lanyard March (along the Riva to the Giardini). A paper casing, the road in
// its ink, two dashed tracks; the same width on screen at every zoom. Far out they sit over the houses.
const ARTERIES = [['wheelie', INK.yellow, 1], ['museum', INK.yellow, 0.8], ['lanyard', INK.pink, 0.8]];
const arteryU = { uHalf: { value: 1 }, ...PU };
const arteries = (() => {
  const pos = [], dir = [], side = [], col = [], idx = [];
  const chaikin = pts => { const o = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } o.push(pts[pts.length - 1]); return o; };
  for (const [name, ink, wide] of ARTERIES) {
    let pts = (TURF.routes[name] || []).map(([x, y]) => [x + 0.5, y + 0.5]);
    if (pts.length < 2) continue;
    pts = chaikin(chaikin(pts));
    const c = C(ink), base = pos.length / 3;
    let along = 0;
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      if (i) along += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      for (const sd of [-1, 1]) { pos.push(p[0], 0.05, p[1]); dir.push(nx, ny); side.push(sd, along, wide); col.push(c.r, c.g, c.b); }
      if (i) { const k = base + i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aDir', new THREE.Float32BufferAttribute(dir, 2));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: arteryU, side: THREE.DoubleSide,
    vertexShader: `
      attribute vec2 aDir; attribute vec3 aSide; attribute vec3 aCol; uniform float uHalf; varying vec2 vU; varying vec3 vCol;
      void main(){
        float h = uHalf * aSide.z;
        vec3 p = position + vec3(aDir.x, 0.0, aDir.y) * aSide.x * h;
        vU = vec2(aSide.x, aSide.y / h); vCol = aCol;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: PRESS_GLSL + `
      varying vec2 vU; varying vec3 vCol;
      void main(){
        float u = abs(vU.x);
        vec3 col = u > 0.8 ? P_PAPER : vCol;
        float track = step(abs(u - 0.4), 0.1) * step(0.42, fract(vU.y * 0.8));
        col = mix(col, P_KEY, track);
        gl_FragColor = vec4(pNight(col), ${ID.artery}.0 / 255.0);
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 1; scene.add(m);
  return m;
})();

// ── Flow fields (in a worker): the cheapest way from every cell to a place ──
const FIELD_KEYS = ['arsenaleGate', 'sanMarco', 'tesa41', 'viaGaribaldi', 'zanipolo', 'rialto', 'ferrovia', 'piazzaleRoma', 'accademia', 'santoStefano', 'santaMargherita', 'sanPolo', 'salute', 'giardini', 'stradaNova', 'fondamenteNove', 'zattere', 'vigna', 'formosa'];
const fields = {};
function fieldCompute(T, W, H, COST, sx, sy) {
  const D = new Uint16Array(W * H).fill(65535), N = W * H;
  const hi = new Int32Array(N), hd = new Uint16Array(N); let n = 0;
  const push = (i, d) => { let k = n++; while (k > 0) { const p = (k - 1) >> 1; if (hd[p] <= d) break; hi[k] = hi[p]; hd[k] = hd[p]; k = p; } hi[k] = i; hd[k] = d; };
  const pop = () => { const top = hi[0]; const li = hi[--n], ld = hd[n]; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= n) break; if (c + 1 < n && hd[c + 1] < hd[c]) c++; if (hd[c] >= ld) break; hi[k] = hi[c]; hd[k] = hd[c]; k = c; } hi[k] = li; hd[k] = ld; return top; };
  const s = sy * W + sx; D[s] = 0; push(s, 0);
  const DIRS = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];
  while (n) {
    const i = pop(), d = D[i], x = i % W, y = (i / W) | 0;
    for (const [dx, dy, f] of DIRS) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx, c = COST[T[j]]; if (!c) continue;
      if (dx && dy && (!COST[T[y * W + nx]] || !COST[T[ny * W + x]])) continue;
      const nd = d + ((c * f / 10) | 0); if (nd < D[j]) { D[j] = nd; push(j, nd); }
    }
  }
  return D;
}
try {
  const src = `const fieldCompute = ${fieldCompute.toString()};
    onmessage = e => { const { T, W, H, COST, jobs } = e.data; for (const [k, x, y] of jobs) { const D = fieldCompute(T, W, H, COST, x, y); postMessage({ k, D }, [D.buffer]); } };`;
  const worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
  worker.onmessage = e => { fields[e.data.k] = e.data.D; };
  worker.postMessage({ T, W, H, COST, jobs: FIELD_KEYS.map(k => [k, ...M.pois[k]]) });
} catch (e) {
  for (const k of FIELD_KEYS) fields[k] = fieldCompute(T, W, H, COST, ...M.pois[k]);
}

await breathe(0.74, 'people');
// ── People ──────────────────────────────────────────────────────────────
const MAX = 2600;
const bodyGeo = new THREE.SphereGeometry(1, 10, 6); bodyGeo.scale(0.34, 0.22, 0.26);
const headGeo = new THREE.SphereGeometry(0.16, 10, 6);
const unit = new THREE.BoxGeometry(1, 1, 1);
const dyn = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.renderOrder = 2; scene.add(m); return m; };
const bodies = dyn(bodyGeo, lam('#ffffff'), MAX);
const heads = dyn(headGeo, lam('#ffffff'), MAX);
const umbs = dyn(new THREE.ConeGeometry(0.62, 0.2, 8), lam('#ffffff'), MAX);
const props = dyn(unit, lam('#ffffff'), MAX);
const works = dyn(unit, lam('#ffffff'), 80);
const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16, depthWrite: false });
const shadowGeo = new THREE.CircleGeometry(0.36, 12); shadowGeo.rotateX(-Math.PI / 2);
const shadows = dyn(shadowGeo, shadowMat, MAX);
const pigeons = dyn(new THREE.BoxGeometry(0.14, 0.08, 0.1), lam('#8e9096'), 160);
const SHIRTS = ['#ff48b0', '#ffe800', '#00a99d', '#f3eee2', '#0078bf', '#e8312f', '#e3a7d6', '#ff6c2f', '#ffffff', '#7fb0d6', '#e88d4f', '#9cc27a'].map(C);
const HAIR = ['#3b2a20', '#1d1a17', '#7a5a3a', '#c9a46a', '#d8cfbd', '#5a3d2b'].map(C);
const UMB = ['#e8312f', '#0078bf', '#ffe800', '#00a99d', '#ff48b0', '#1d1a17', '#f3eee2'].map(C);
const FLAGS = ['#e8312f', '#ffe800', '#00a99d', '#ff48b0', '#0078bf'];

// Agents. kind: 0 tourist, 1 student, 2 vigile, 3 named (Julda, Zadik, Aram, Bibiana), 4 someone from another
// pavilion (in its colour; rivals.js), 5 a spare, waiting off the map to be one (borrow/release).
// type (tourists): 0 plain, 1 tour guide, 2 in a tour group, 3 selfie stick,
// 4 wheeled suitcase, 5 art-world insider, 6 Venetian with a shopping trolley, 7 pigeon feeder.
const A = {
  n: 0, x: new Float32Array(MAX), y: new Float32Array(MAX), ang: new Float32Array(MAX), spd: new Float32Array(MAX),
  ox: new Float32Array(MAX), oy: new Float32Array(MAX), tgt: new Array(MAX), dwell: new Float32Array(MAX), kind: new Uint8Array(MAX),
  type: new Uint8Array(MAX), pitch: new Array(MAX).fill(null), lead: new Int32Array(MAX), cool: new Float32Array(MAX), follow: new Float32Array(MAX),
  op: new Uint8Array(MAX), bub: new Array(MAX).fill(null), bt: new Float32Array(MAX), shirt: new Uint8Array(MAX), hair: new Uint8Array(MAX),
  watch: new Float32Array(MAX), phase: new Float32Array(MAX), name: new Array(MAX).fill(null),
  col: new Array(MAX).fill(null), carry: new Array(MAX).fill(null),   // a guest's colour; what a rival's walker carries
};
const TOURIST_TARGETS = [['sanMarco', 10], ['rialto', 9], ['accademia', 5], ['ferrovia', 3], ['piazzaleRoma', 2], ['santoStefano', 3], ['santaMargherita', 2], ['sanPolo', 2], ['salute', 3], ['giardini', 5], ['stradaNova', 3], ['fondamenteNove', 1], ['zattere', 2], ['viaGaribaldi', 1], ['arsenaleGate', 3], ['zanipolo', 2]];
const TW = TOURIST_TARGETS.reduce((s, t) => s + t[1], 0);
const pickTarget = (type = 0) => {
  if (type === 5 && rnd() < 0.6) return pick(['giardini', 'arsenaleGate', 'tesa41']);
  if (type === 6) return pick(['rialto', 'stradaNova', 'sanPolo', 'santaMargherita', 'zanipolo']);
  let r = rnd() * TW; for (const [k, w] of TOURIST_TARGETS) if ((r -= w) <= 0) return k; return 'sanMarco';
};
const walkCells = []; for (let i = 0; i < T.length; i++) if (COST[T[i]]) walkCells.push(i);
function spotNear(k, r = 14) {
  const [px, py] = M.pois[k];
  for (let t = 0; t < 30; t++) { const x = px + ((rnd() - 0.5) * r * 2) | 0, y = py + ((rnd() - 0.5) * r * 2) | 0; if (walk(x, y)) return [x, y]; }
  return null;
}
function spawnSpot() {
  if (rnd() < 0.55) {
    const [k] = pick(TOURIST_TARGETS), [px, py] = M.pois[k];
    for (let t = 0; t < 30; t++) { const x = px + ((rnd() - 0.5) * 50) | 0, y = py + ((rnd() - 0.5) * 50) | 0; if (walk(x, y)) return [x, y]; }
  }
  const i = pick(walkCells); return [i % W, (i / W) | 0];
}
function addAgent(kind, x, y, extra = {}) {
  const i = A.n++;
  A.kind[i] = kind; A.type[i] = extra.type || 0; A.lead[i] = extra.lead ?? -1;
  A.x[i] = x + 0.5; A.y[i] = y + 0.5; A.ang[i] = rnd() * 6.28;
  A.ox[i] = (rnd() - 0.5) * 0.6; A.oy[i] = (rnd() - 0.5) * 0.6; A.spd[i] = (A.type[i] === 6 ? 0.6 : 1.0) + rnd() * 0.5;
  A.tgt[i] = extra.tgt || pickTarget(A.type[i]); A.dwell[i] = rnd() * 4; A.op[i] = 0; A.bub[i] = null; A.bt[i] = 0; A.cool[i] = 0; A.follow[i] = 0;
  A.shirt[i] = (rnd() * SHIRTS.length) | 0; A.hair[i] = (rnd() * HAIR.length) | 0; A.watch[i] = 0; A.phase[i] = rnd() * 6.28; A.name[i] = extra.name || null;
  A.col[i] = extra.col ? C(extra.col) : null; A.carry[i] = null;
  return i;
}
const say = (i, text, secs = 3.2, tone = 'ink', sub = null) => { A.bub[i] = { text, tone, sub }; A.bt[i] = secs; voice(i); };
// The city's crowd lines (game/city/lines.json, baked by tools/bake-city.mjs). A tourist's pool mixes the old lines
// with the dictionary's behaviours; a Venetian speaks dialect, with a subtitle in the player's language.
const poolCache = new Map();
const pool = (...keys) => { const k = keys.join('|'); let p = poolCache.get(k); if (!p) { p = keys.flatMap(x => x.includes('.') ? lines(x) : LINES[x]); poolCache.set(k, p); } return p; };
const TOURIST = { 0: ['city.tourist.lost', 'city.tourist.gondola', 'city.tourist.spritz', 'city.tourist.mask', 'city.tourist.steps', 'city.tourist.san_marco', 'city.tourist.phone', 'city.tourist.influencer'] };
function venetian(who) {
  const n = lines('city.local.' + who).length; if (!n) return null;
  const k = (rnd() * n) | 0; return [t(`city.local.${who}.${k}`), t(`city.local.${who}.${k}.sub`)];
}
let vendors = 0;
const vendorN = () => vendors || (vendors = (() => { let n = 0; while (t(`city.vendor.${n}.pitch`) !== `city.vendor.${n}.pitch`) n++; return n; })());
const sayVen = (i, who, secs = 4, tone = 'ink') => { const v = venetian(who); if (v) say(i, v[0], secs, tone, v[1]); return !!v; };
// Selfies on bridges: whoever stops for one blocks it for a few seconds; everyone near slows down (our procession
// too), and the Venetians on the bridge let them know.
const jams = [];
const blockedAt = (x, y) => { for (const b of jams) if (Math.abs(b.x - x) < 3 && Math.abs(b.y - y) < 3) return b; return null; };
// A spare person for another pavilion, in its colour; and back again.
function borrow(col) { const i = S.spare?.pop(); if (i == null) return -1; A.kind[i] = 4; A.col[i] = col ? C(col) : null; A.carry[i] = null; A.bub[i] = null; A.watch[i] = 0; A.spd[i] = 1; A.hair[i] = (rnd() * HAIR.length) | 0; return i; }
function release(i) { if (i < 0 || A.kind[i] !== 4) return; A.kind[i] = 5; A.x[i] = A.y[i] = 1.5; A.bub[i] = null; A.carry[i] = null; S.spare.push(i); }
// A bubble near the middle of the view, with the camera close, sometimes comes with a voice (sound.js).
function voice(i) {
  if (view !== 'city' || cam.h > 140) return;
  const [vw, vh] = viewSize(), [sx, sy, sz] = toScreen(A.x[i], A.y[i], 0.5, vw, vh);
  if (sz >= 1 || sx < vw * 0.1 || sx > vw * 0.9 || sy < vh * 0.1 || sy > vh * 0.9) return;
  sound.chatter(sx / vw, Math.max(0, Math.min(1, (140 - cam.h) / 100)), i * 7 + 3);
}

// ── Words ───────────────────────────────────────────────────────────────
// The bubbles' lines, by group (lines.<group>.<n> in the catalogue), in the game's language.
const LINES = new Proxy({}, { get: (_, k) => lines('lines.' + String(k)) });

// ── Processions: from one person to thirty ──────────────────────────────
const P12 = ['#e8312f', '#0078bf', '#ffe800', '#00a99d', '#ff48b0', '#ff6c2f', '#1d1a17', '#f3eee2', '#e8312f', '#0078bf', '#ffe800', '#00a99d'];
// The carriers are Prof. Mazzoni's students, by first name (the studio's roster). Luisa and Lucia stay behind
// to keep the casting going, so the studio is never empty.
const CARRIERS = ['Giulio', 'Marianna', 'Riccardo', 'Alice', 'Leonardo', 'Amarildo', 'Lorenzo', 'Anna', 'Mina', 'Gabriele', 'Samuele', 'Cristian', 'Greta', 'Giuseppe', 'Marina', 'Vittoria', 'Maddalena', 'Arianna', 'Rebecca', 'Victoria', 'Elisa', 'Karina', 'Davide', 'Avigail', 'Gloria', 'Edoardo', 'Vittorio', 'Samuel', 'Alessandro', 'Sofia', 'Marco', 'Vlera', 'Letizia'];
// Walking Italian Flag (Folio 2026-121): Italian green, white and red.
const FLAG = ['#008C45', '#F1F0EB', '#CD212A'];
// The Cross (Folio 2026-117) is 12 ft of Spartan Crimson; the card asks how far to scale it up.
const CROSS_SIZES = { 12: { cross: 3, n: 8 }, 24: { cross: 6, n: 16 }, 36: { cross: 9, n: 30 } };
const PRESETS = {
  one: { get name() { return t('walk.one'); }, n: 1, works: [['#CD212A', 0.66, '#008C45']], bearer: 'Aram', walkers: ['Zadik'], plan: [['arsenaleGate', 0], ['viaGaribaldi', 10], ['tesa41', 0]], dest: 'Via Garibaldi', speed: 1.25, permit: 'approved', lines: 'wow' },
  flag: { get name() { return t('walk.flag'); }, n: 3, works: FLAG.map(c => [c, 0.62]), walkers: ['Zadik', 'Aram'], plan: [['arsenaleGate', 0], ['vigna', 0], ['zanipolo', 14], ['formosa', 6], ['tesa41', 0]], dest: 'Campo Santi Giovanni e Paolo', speed: 1.15, permit: 'approved', lines: 'flag' },
  finale: { get name() { return t('walk.finale'); }, n: 12, works: P12.map(c => [c, 0.56]), walkers: ['Zadik', 'Aram', 'Bibiana'], plan: [['arsenaleGate', 0], ['sanMarco', 20], ['viaGaribaldi', 0], ['tesa41', 0]], dest: 'Piazza San Marco', speed: 1.0, permit: 'refused', lines: 'wow', protestAt: 26 },
  cross: { get name() { return t('walk.cross'); }, ft: 36, n: 30, cross: 9, walkers: ['Zadik', 'Aram', 'Bibiana'], plan: [['arsenaleGate', 0], ['sanMarco', 22], ['tesa41', 0]], dest: 'Piazza San Marco', speed: 0.72, permit: 'refused', lines: 'cross', protestAt: 14 },
};
const sizeCross = ft => Object.assign(PRESETS.cross, { ft }, CROSS_SIZES[ft], { speed: ft === 12 ? 0.95 : ft === 24 ? 0.82 : 0.72, protestAt: ft === 12 ? 30 : ft === 24 ? 20 : 14 });
// The Biennale's other national pavilions, by their real names, in the order the game ranks them this season.
// Russia is left out of the race (a choice, not a fact about the Biennale; easy to change).
const RIVALS = ['japan', 'usa', 'britain', 'france', 'korea', 'germany', 'nordic', 'brazil', 'switzerland'];
const rival = k => PV ? t('pav.' + PV.ranked[k].id) : t('rival.' + RIVALS[k]);
const rivalsNamed = () => PV ? PV.ranked.length : RIVALS.length;

// ── The season ──────────────────────────────────────────────────────────
// One clock from 5 May to 22 November: day 0 to 201 (game/DESIGN.md, Win, lose, length). A studio day,
// 08:00 to 20:00, passes in DAY_S seconds at 1×; while a walk is out the clock drops to a game minute a second,
// so the walk plays at walking pace. The city's look follows the calendar: May and June bright, July to
// September in the heat, October and November wet, at dusk, with the tide in.
const OPEN = Date.UTC(2026, 4, 5), DAYS = 202, DAY_S = 12;
const isoOf = d => new Date(OPEN + d * 864e5).toISOString().slice(0, 10);
const bandOf = d => d <= 56 ? 'may' : d <= 148 ? 'aug' : 'nov';
const SEASONS = {
  may: { tourists: 1250, night: 0, heat: 0, flood: 0, rain: false },
  aug: { tourists: 1800, night: 0, heat: 1, flood: 0, rain: false },
  nov: { tourists: 800, night: 0.88, heat: 0, flood: 1, rain: true },
};
// The numbers the rules run on (DESIGN.md, Money and Materials; a few rounded for play).
const RULES = {
  start: 34000, wage: 72, running: 300, castRate: 0.5, pigmentPerUnit: 0.25,
  // Tony's funding by mood (≥ hi: full; ≥ lo: half; below: nothing). Money trouble: below zero for `shut` days
  // and the pavilion closes for `shutDays` (unless we're rescued); below zero for `end` more days after that and
  // it closes for good.
  stipend: { hi: 60, lo: 35, full: 650 }, runningShut: 100, shut: 3, shutDays: 7, end: 5, advance: 8000, dealer: 3000,
  order: { plaster: 20, pigment: 5, cost: 20 * 18 + 5 * 45 + 180, lead: 2 },
  permit: 60, permitDays: 3, permitValid: 7, fine: 250, demo: 500, press: 150, evening: 1200, eveningEvery: 10,
  students: [2, 34], cross: { 12: 600, 24: 1400, 36: 2600 }, crossDays: 3,
};
// What each walk takes out of the studio: units off the racks, and students free to carry them.
// A walk takes works out of the studio (make.js): one unit; the Flag itself; twelve units' worth (a Flag counts six).
// The Cross is carried by friends of the pavilion too: eight of ours lead.
const need = k => ({ one: { units: 1, students: 0 }, flag: { units: 3, students: 3, work: 'flag' }, finale: { units: 12, students: 12 }, cross: { units: 0, students: Math.min(8, PRESETS.cross.n) } })[k];
const listOf = a => { try { return new Intl.ListFormat(tag(), { type: 'conjunction' }).format(a.filter(Boolean)); } catch { return a.filter(Boolean).join(', '); } };
// Where a walk can go. Every route leaves by the Navy gate and comes home the same way; the busy places
// draw the biggest crowds, and the vigili.
const DESTS = {
  viaGaribaldi: { name: 'Via Garibaldi', show: 12 },
  giardini: { name: 'Giardini', show: 16 },
  zanipolo: { name: 'Campo Santi Giovanni e Paolo', via: ['vigna'], show: 16 },
  formosa: { name: 'Campo Santa Maria Formosa', show: 14 },
  rialto: { name: 'Rialto', busy: true, show: 18 },
  sanMarco: { name: 'Piazza San Marco', busy: true, show: 20 },
};
let season = 'may';
let preset = 'one';
let S;
let speed = reduceMotion ? 0 : 1;
let camMode = reduceMotion ? 'free' : 'follow';
let view = 'city';
const cam = { x: M.pois.tesa41[0], z: M.pois.tesa41[1], h: 40, tx: M.pois.tesa41[0], tz: M.pois.tesa41[1], th: 40 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// The odds the Comune grants a walk's permit (DESIGN.md, Walks: 2).
function permitOdds(k, dk) {
  const dow = new Date(OPEN + S.day * 864e5).getUTCDay();
  const p = 80 - 3 * PRESETS[k].n - (DESTS[dk].busy ? 15 : 0) - (dow === 0 || dow === 6 ? 10 : 0) - 5 * S.fines + (S.day - S.pressDay < 7 ? 5 : 0);
  return clamp(Math.round(p), 5, 95);
}
// The other 99 national participations' scores over the season, best first (named from pavilions.json once it
// is in, the top nine by RIVALS until then).
const FIELD = Array.from({ length: 99 }, (_, j) => 16000 * Math.pow(0.955, j));
const rivalAt = (j, d) => FIELD[j] * (0.12 + 0.88 * Math.pow(clamp(d / (DAYS - 1), 0, 1), 0.85));
function standing() {
  const d = S.day + clamp((S.clock - 480) / 720, 0, 1);
  let rank = 1, above = -1;
  for (let j = 0; j < FIELD.length; j++) if (rivalAt(j, d) > S.buzz) { rank++; above = j; }
  return { rank, above, gap: above >= 0 ? rivalAt(above, d) - S.buzz : 0 };
}

// A new season: the money, the studio's stock and people, and Venice filled for May.
function newGame() {
  const [dx, dy] = M.pois.tesa41;
  S = {
    t: 0, day: 0, clock: 8 * 60, money: RULES.start, heard: 0, followers: 0, saw: 0, visits: 0, buzz: 150, tony: 64, events: new Set(),
    students: 6, orders: [], barge: 1, make: MK.newMake(rnd), walkWorks: [],
    permit: null, approved: null, fines: 0, bannedUntil: -1, walks: 0, bestSaw: 0, walked: new Set(), unlocked: new Set(['one']),
    cross: null, press: false, pressDay: -99, eveningDay: -99, broke: 0, recent: 0, rank: 0, over: false, stolen: false,
    taxi: { state: 'none', t: 0, s: 0 }, tonyNext: 6, walk: null, members: [], loose: [], walkNames: new Set(), away: new Set(), out: new Set(),
    crowd: 0, held: 0, route: null, routeLen: 1, done: 0, team: newTeam(),
    head: { x: dx + 0.5, y: dy + 0.5, ang: 0, step: 0, state: 'idle', t: 0, trail: [[dx + 0.5, dy + 0.5, 0]] },
  };
  MK.seedWorks(S.make); S.make.lvlSeen = MK.studioLevel(S.make);
  MK.addOrder(S.make, 'unit', '#e8312f', 0);   // the line is running when we open: a red unit on table 1
  cards.length = 0; hideCard(); tesa?.closeBoard(); tesa?.closeStation();
  $('toasts').replaceChildren(); $('ticker-items').replaceChildren();
  populate('may');
  queueCard({ kicker: t('card.intro.kicker'), title: t('card.intro.title'), body: t('card.intro.body', { money: money(RULES.start) }), tone: '#e8312f', art: artUnits(['#e8312f', '#0078bf', '#ffe800', '#00a99d', '#e8312f', '#ff48b0'], { w: 40, h: 56 }), actions: [[t('card.intro.go')]] });
  queueCard({ kicker: t('card.unlocked'), title: t('card.frame.title'), tone: '#CD212A', body: t('card.frame.body'), art: artUnits(['#CD212A'], { w: 60, h: 76 }), actions: [[t('card.ok')]] });
}

// Fill the city for a season band: tourists (some already heard of us, more as the season goes on), the
// pigeon feeders, Julda at the door and the vigili on their beats. Only between walks.
function populate(band) {
  season = band; S.bandPending = false;
  const cfg = SEASONS[band];
  seed = 7 + S.day; A.n = 0;
  const pre = Math.min(0.35, 0.05 + S.heard / 30000);
  while (A.n < cfg.tourists) {
    const [x, y] = spawnSpot(), r = rnd();
    if (r < 0.025 && A.n < cfg.tourists - 16) {
      const g = addAgent(0, x, y, { type: 1 });
      A.spd[g] = 0.9; A.shirt[g] = 0;
      const n = 8 + ((rnd() * 8) | 0);
      for (let k = 0; k < n; k++) { const m = addAgent(0, x, y, { type: 2, lead: g, tgt: A.tgt[g] }); A.x[m] += (rnd() - 0.5) * 1.6; A.y[m] += (rnd() - 0.5) * 1.6; }
      continue;
    }
    const type = r < 0.08 ? 3 : r < 0.15 ? 4 : r < 0.22 ? 5 : r < 0.28 ? 6 : 0;
    // The Arrivals come in at the station and Piazzale Roma; the Lanyards stay in lanyard country; the Venetians
    // shop where they live.
    const at = (type === 4 && rnd() < 0.7 ? spotNear(rnd() < 0.55 ? 'ferrovia' : 'piazzaleRoma', 18)
      : type === 5 && rnd() < 0.5 ? spotNear(pick(['giardini', 'arsenaleGate']), 16)
      : type === 6 && rnd() < 0.5 ? spotNear(pick(['zanipolo', 'stradaNova', 'santaMargherita']), 20) : null) || [x, y];
    const a = addAgent(0, at[0], at[1], { type });
    if (type === 5) { A.shirt[a] = 99; A.hair[a] = 1; }
    if (rnd() < pre) A.op[a] = 1;
  }
  for (let k = 0; k < 14; k++) { const [px, py] = M.pois.sanMarco; addAgent(0, px - 3 + ((rnd() * 7) | 0), py - 2 + ((rnd() * 5) | 0), { type: 7, tgt: 'sanMarco' }); }
  // The Rialto's stalls: four vendors at the foot of the bridge.
  for (let k = 0; k < 4; k++) { const [px, py] = M.pois.rialto; const a = addAgent(0, px - 2 + k * 1.4, py + (k % 2 ? 1.6 : -1.6), { type: 8, tgt: 'rialto' }); A.shirt[a] = 99; A.spd[a] = 0; A.cool[a] = k * 4; }
  for (let i = 0; i < A.n; i++) if (!walk(A.x[i] | 0, A.y[i] | 0)) { const c = pick(walkCells); A.x[i] = c % W + 0.5; A.y[i] = ((c / W) | 0) + 0.5; }
  const [dx, dy] = M.pois.tesa41;
  S.julda = addAgent(3, dx, dy, { name: 'Julda', tgt: 'tesa41' });
  S.vigili = [];
  for (const k of ['sanMarco', 'rialto', 'sanMarco', 'accademia', 'stradaNova', 'sanMarco']) {
    const [x, y] = M.pois[k];
    const v = addAgent(2, x + ((rnd() - 0.5) * 8) | 0, y + ((rnd() - 0.5) * 8) | 0, { tgt: k });
    if (!walk(A.x[v] | 0, A.y[v] | 0)) { A.x[v] = x + 0.5; A.y[v] = y + 0.5; }
    S.vigili.push(v);
  }
  // Spares for the other pavilions' people (their artists, visitors, walks): kept off the map until borrowed.
  S.spare = []; for (let k = 0; k < 28; k++) S.spare.push(addAgent(5, 1, 1, { tgt: 'tesa41' }));
  R?.reset();
  S.baseN = A.n;   // a walk's people are added after this, and taken off again when it is home
  S.pigeons = Array.from({ length: 160 }, () => { const [px, py] = M.pois.sanMarco; return { x: px + (rnd() - 0.5) * 22, y: py + (rnd() - 0.5) * 9, fly: 0, vx: 0, vy: 0 }; })
    .filter(p => walk(p.x | 0, p.y | 0));
  U.uNight.value = bU.uNight.value = cfg.night; U.uHeat.value = bU.uHeat.value = cfg.heat * 0.6; U.uFlood.value = cfg.flood;
  const nightK = 1 - cfg.night * 0.72;
  hemi.intensity = 2.4 * nightK; sun.intensity = 1.1 * nightK;
  hemi.color.set(cfg.night ? '#7c88b8' : '#ffffff');
  studio?.reset(band);
}

// Why a walk can't go now, or null.
function cantGo(k) {
  const nd = need(k), free = MK.free(S.make).length, units = MK.unitsReady(S.make);
  if (S.walk) return t('card.plan.walkOut');
  if (S.day <= S.bannedUntil) return t('task.banned', { date: date(isoOf(S.bannedUntil + 1)) });
  if (k === 'cross' && (!S.cross || S.cross.ready > S.day)) return t('card.plan.crossBuilding', { date: date(isoOf(S.cross ? S.cross.ready : S.day)) });
  if (nd.work && !S.make.works.some(w => w.k === nd.work && !w.out && w.place !== 'review')) return t('tesa.walk.needWork', { work: t('tesa.k.' + nd.work) });
  if (units < nd.units) return t('card.plan.needUnits', { n: nd.units, have: units });
  if (free < nd.students) return t('card.plan.needStudents', { n: nd.students, have: free });
  return null;
}

// Out it goes: the procession is made from the studio's people, and the route is the one you planned.
function startWalk(k, dk, permitted, refused = false) {
  const why = cantGo(k);
  if (why) { toast('julda', why, 'blue'); return; }
  preset = k;
  const P = PRESETS[k], D = DESTS[dk];
  P.plan = [['arsenaleGate', 0], ...(D.via || []).map(v => [v, 0]), [dk, D.show], ['tesa41', 0]];
  P.dest = D.name; P.permit = permitted ? 'approved' : 'refused';
  if (S.approved && S.approved.k === k && S.approved.dk === dk) S.approved = null;
  for (const e of ['stumble', 'toilet', 'crowdcard', 'vigili', 'held']) S.events.delete(e);
  S.choice = null; S.placeAt = null;
  A.n = S.baseN;
  S.members = []; S.loose = [];
  const [dx, dy] = M.pois.tesa41;
  // The works go out by water with them, and the procession carries their colours.
  S.walkWorks = takeWorks(k);
  if (k === 'one' && S.walkWorks[0]) { const w = S.walkWorks[0]; P.works = [[w.cols[0], 0.66, w.cols[1]]]; }
  if (k === 'finale') P.works = S.walkWorks.flatMap(w => w.k === 'flag' ? [...w.cols, ...w.cols] : [w.cols[0]]).slice(0, 12).map(c => [c, 0.56]);
  // The carriers are the crew who are free, then friends from the class.
  const crewFree = MK.free(S.make).map(c => c.name), pool = [...crewFree, ...CARRIERS.filter(n => !S.make.crew.some(c => c.name === n))];
  let who = 0;
  const carrier = () => { const name = pool[who++ % pool.length]; return { i: addAgent(1, dx, dy, { name }), name }; };
  if (P.cross) {
    // Folio's Cross: an upright and a crossbar half its length, the bar a quarter of the way down from the head.
    const L = P.cross, step = 6, red = '#9E1316', barAt = Math.max(1, Math.round(L * 0.27)), arms = Math.max(1, Math.round(L / 4));
    for (let u = 0; u < L; u++) {
      S.loose.push({ d: u * step, lat: 0, color: red, size: [0.92, 0.42, 0.5] });
      for (const s of [-0.62, 0.62]) S.members.push({ ...carrier(), d: u * step, lat: s, carry: false });
    }
    for (const s of [-1, 1]) for (let k2 = 1; k2 <= arms; k2++) S.loose.push({ d: barAt * step, lat: s * k2 * 0.92, color: red, size: [0.5, 0.42, 0.92], bar: true });
    for (const s of [-1, 1]) S.members.push({ ...carrier(), d: barAt * step - 4, lat: s * (arms + 0.2) * 0.92, carry: false });
    while (S.members.length < P.n) { const m = S.members.length; S.members.push({ ...carrier(), d: (L + 1 + ((m % 6) >> 1)) * step, lat: (m % 2 ? 0.5 : -0.5), carry: false }); }
  } else {
    P.works.forEach(([color, size, band], m) => {
      const c = P.bearer ? { i: addAgent(3, dx, dy, { name: P.bearer }), name: P.bearer } : carrier();
      S.members.push({ ...c, d: m * 6, lat: 0, carry: true, color, size, band });
    });
  }
  (P.walkers || []).forEach((name, m) => {
    const i = addAgent(3, dx, dy, { name });
    S.members.push({ i, d: name === 'Bibiana' ? 2 : 3 + m * 4, lat: name === 'Bibiana' ? 1.3 : m % 2 ? -0.85 : 0.85, carry: false, name, back: name === 'Bibiana' });
  });
  // A guest from another pavilion who said they'd carry one of ours.
  R?.walkStart(e => addAgent(4, dx, dy, { col: e.pal[0] || '#e8312f', tgt: 'tesa41' }));
  // Who is out of the studio while the walk is on, and which works went with them.
  S.walkNames = new Set(S.members.map(m => m.name).filter(Boolean));
  for (const c of S.make.crew) if (S.walkNames.has(c.name)) { c.away = 1e9; c.job = null; }
  Object.assign(S.head, { x: dx + 0.5, y: dy + 0.5, ang: 0, step: 0, state: 'wait', t: 0, trail: [[dx + 0.5, dy + 0.5, 0]] });
  S.route = null; S.routeLen = 1; S.done = 0; S.crowd = 0;
  S.walk = { k, dk, permitted, protestAt: P.protestAt ? P.protestAt * (D.busy ? 1 : 2) : 0, press: S.press, pressK: S.pressK ?? 1, fined: false, turfs: new Set(), tony: S.tony, snap: { saw: S.saw, heard: S.heard, visits: S.visits, buzz: S.buzz } };
  S.press = false;
  toast('julda', t(permitted ? 'toast.outApproved' : refused ? 'toast.outRefused' : 'toast.outNone', { name: P.name, n: P.n, dest: P.dest }), 'blue');
  setCam('follow');
}

// A fine on the walk; the third in a row bans walks for two weeks.
function fined(eur, key) {
  const P = PRESETS[preset];
  tick(-eur, t(key, { dest: P.dest })); sound.play('whistle', { gain: 0.7 });
  S.tony -= 3; if (S.walk) S.walk.fined = true;
  if (++S.fines >= 3) { S.fines = 0; S.bannedUntil = S.day + 14; toast('julda', t('toast.banned', { date: date(isoOf(S.bannedUntil + 1)) }), 'red'); }
}

// Home: who saw it, who heard, who came, and what it did for the score and for Tony.
function endWalk() {
  const w = S.walk, P = PRESETS[w.k];
  const saw = S.saw - w.snap.saw, visits = S.visits - w.snap.visits;
  if (w.press) { S.buzz += (S.buzz - w.snap.buzz) * 0.8 * w.pressK; S.heard += Math.round(saw * 0.6 * w.pressK); }
  const heard = S.heard - w.snap.heard, gain = Math.round(S.buzz - w.snap.buzz);
  S.tony = clamp(S.tony + Math.min(8, saw / 40), 0, 100);
  const tonyD = Math.round(S.tony - w.tony);
  S.walks++; S.lastWalk = S.day; studio.react('walkHome', 2); S.walked.add(w.k); S.bestSaw = Math.max(S.bestSaw, saw); S.recent += heard;
  // The works come home walked (the review card shows them on the street now); whoever carried learned something.
  for (const x of S.walkWorks) { x.out = false; x.walked = true; }
  S.walkWorks = [];
  for (const c of S.make.crew) if (S.walkNames.has(c.name)) { c.away = 0; c.xp += 0.5; c.spirit = clamp(c.spirit + 4 + Math.min(6, saw / 80), 0, 100); }
  R?.walkEnd();
  for (let i = S.baseN; i < A.n; i++) A.bub[i] = null;
  A.n = S.baseN; S.members = []; S.loose = []; S.walkNames = new Set();
  S.walk = null; S.route = null; S.placeAt = null; S.head.state = 'idle';
  if (saw > 120 && rnd() < 0.6) { const [a, k] = pick([[640, 'donVenice'], [300, 'deposit'], [150, 'donMilan'], [85, 'catalogues']]); tick(a, t('tick.' + k), 'yellow'); }
  queueCard({
    kicker: t('card.home.kicker'), title: P.name, tone: w.fined ? '#0078bf' : '#e8312f', art: artWalk(w.k),
    body: t('card.home.body', { saw, heard, visits, score: num(gain), tony: (tonyD < 0 ? '−' : '+') + Math.abs(tonyD) }),
    actions: [[t('card.ok')]],
  });
  unlocks();
  if (S.bandPending || bandOf(S.day) !== season) populate(bandOf(S.day));
}

// What you have done opens the next thing, the way a technology arrives in Civilization.
function unlocks() {
  if (S.walks >= 1 && !S.unlocked.has('flag')) {
    S.unlocked.add('flag');
    queueCard({ kicker: t('card.unlocked'), title: t('card.green.title'), tone: '#008C45', body: t('card.green.body'), art: artUnits(FLAG, { w: 60, h: 66 }), actions: [[t('card.ok')]] });
  } else if (S.walked.has('flag') && !S.unlocked.has('finale')) {
    S.unlocked.add('finale');
    queueCard({ kicker: t('card.unlocked'), title: t('card.finale.title'), tone: '#ffe800', body: t('card.finale.body'), art: artUnits(P12, { w: 20, h: 50 }), actions: [[t('card.ok')]] });
  }
  if (S.bestSaw >= 300 && !S.events.has('crossOffer')) { S.events.add('crossOffer'); queueCard(crossCard()); }
}
function crossCard() {
  return {
    kicker: t('card.unlocked'), title: t('card.cross.title'), tone: '#9E1316', body: t('card.cross.body'), art: artCross(),
    actions: [...[12, 24, 36].map(ft => [t('card.cross.size', { ft, n: CROSS_SIZES[ft].n }), () => buildCross(ft), { sub: t('card.cross.cost', { cost: money(RULES.cross[ft]), days: RULES.crossDays }), disabled: S.money < RULES.cross[ft] }]), [t('card.cross.later')]],
  };
}
function buildCross(ft) {
  tick(-RULES.cross[ft], t('tick.cross', { ft }));
  sizeCross(ft); S.cross = { ft, ready: S.day + RULES.crossDays }; S.unlocked.add('cross');
}

// The end of a studio day: the casts cure, the barge lands, the money moves, the permits come back.
function endOfDay() {
  S.clock = 8 * 60 + Math.max(0, S.clock - 20 * 60); S.day++;
  if (S.day >= DAYS) { S.day = DAYS - 1; return theEnd(); }
  for (const o of [...S.orders]) {
    if (S.day < o.eta) continue;
    // Julda or two students must be at the gate for the slot.
    if (S.walk && MK.free(S.make).length < 2) { o.eta++; tick(-90, t('tick.missed')); toast('julda', t('toast.missed', { cost: money(90) }), 'blue'); continue; }
    MK.landBarge(S.make); S.orders.splice(S.orders.indexOf(o), 1);
    toast('julda', t('toast.barge'), 'blue'); sound.play('barge', { gain: 0.6 });
  }
  dayInTesa();
  const ST = RULES.stipend, stipend = S.tony >= ST.hi ? ST.full : S.tony >= ST.lo ? ST.full / 2 : 0;
  if (stipend) tick(stipend, t(stipend < ST.full ? 'tick.fundingHalf' : 'tick.fundingDay'), 'yellow');
  if (!S.shut && stipend < ST.full && !S.events.has('stipend' + stipend)) { S.events.add('stipend' + stipend); toast('tony', t(stipend ? 'toast.stipendHalf' : 'toast.stipendNone'), 'ink'); }
  if (stipend === ST.full) { S.events.delete('stipend' + ST.full / 2); S.events.delete('stipend0'); }
  // Closed, the students go home (no wages) and nobody comes (no box); the bills don't stop.
  if (!S.shut) tick(-S.students * RULES.wage, t('tick.wages', { n: S.students }));
  tick(-(S.shut ? RULES.runningShut : RULES.running), t('tick.running'));
  // Visitors: the word, the season, and the floor (the hall score; a full skip; Zadik or Aram out with them).
  const hall = MK.hallScore(S.make).score, mk = S.make;
  const floorK = (0.8 + hall / 250) * (mk.skip > 1000 ? 0.8 : 1) * (1 + (mk.zadik === 'floor' ? 0.15 : 0) + (mk.aram === 'floor' ? 0.1 : 0));
  const v = S.shut ? 0 : Math.round((10 + S.recent * 0.04) * (season === 'nov' ? 0.7 : season === 'aug' ? 1.2 : 1) * floorK);
  S.recent *= 0.85; S.visits += v; S.buzz += v * 1.2;
  if (S.shut) S.buzz *= 0.97;
  if (v) tick(v * 2, t('tick.box', { n: v }), 'yellow');
  if ([28, 90, 150].includes(S.day)) tick(2000, t('tick.grant'), 'yellow');
  // Tony cools a point a day, two after a week without press, three while we're closed.
  S.tony = clamp(S.tony - 1 - (S.day > 7 && S.day - S.pressDay > 7 ? 1 : 0) - (S.shut ? 1 : 0) + v / 300, 0, 100);
  if (S.permit && S.day >= S.permit.due) answerPermit();
  if (S.cross && S.cross.ready === S.day) toast('studio', t('toast.crossReady', { ft: S.cross.ft, n: PRESETS.cross.n }), 'red');
  if (funds() === false) return;
  if (bandOf(S.day) !== season) { if (S.walk) S.bandPending = true; else populate(bandOf(S.day)); }
  R?.day();
}
function answerPermit() {
  const { k, dk, odds } = S.permit, P = PRESETS[k], D = DESTS[dk];
  S.permit = null; studio.react('permit');
  if (rnd() * 100 < odds) {
    S.approved = { k, dk, until: S.day + RULES.permitValid };
    sound.play('stamp', { gain: 0.8 });
    queueCard({ kicker: t('card.permitYes.kicker'), title: t('card.permitYes.title'), tone: '#0078bf', art: artWalk(k), body: t('card.permitYes.body', { name: P.name, dest: D.name, date: date(isoOf(S.approved.until)) }), actions: [[t('card.permitYes.go'), () => startWalk(k, dk, true)], [t('card.later')]] });
  } else {
    queueCard({ kicker: t('card.permitNo.kicker'), title: t('card.permitNo.title'), tone: '#0078bf', art: artWalk(k), body: t('card.permitNo.body', { name: P.name, dest: D.name }), actions: [[t('card.permitNo.go'), () => startWalk(k, dk, false, true)], [t('card.permitNo.drop')]] });
  }
}
// 22 November: the jury.
function theEnd() {
  S.over = true; cards.length = 0;
  const { rank } = standing(), k = rank === 1 ? 'lion' : rank <= 3 ? 'mention' : 'rank';
  showCard({ kicker: t('card.end.kicker'), title: t('card.end.' + k, { rank, total: FIELD.length + 1 }), tone: rank === 1 ? '#ffe800' : '#e8312f', art: artUnits(P12, { w: 20, h: rank === 1 ? 70 : 44 }), body: t('card.end.body', { walks: S.walks, saw: S.saw, heard: S.heard, visits: S.visits }), actions: [[t('card.again'), newGame]] });
}
// Money trouble. Below zero: Julda warns; three days of it and the bank calls (a rescue card: Tony's advance,
// a fundraiser, a dealer's offer, or closing for a week); after a closure, five more days below zero and the
// Armenian Pavilion closes for good. Above zero, Julda counts the days we have left when the money is draining.
function funds() {
  if (S.shut && S.day >= S.shut.until) { S.shut = null; toast('julda', t('toast.reopen'), 'blue'); }
  if (S.money >= 0) {
    S.broke = 0;
    const burn = (S.shut ? 0 : S.students * RULES.wage) + (S.shut ? RULES.runningShut : RULES.running) - (S.tony >= RULES.stipend.hi ? RULES.stipend.full : S.tony >= RULES.stipend.lo ? RULES.stipend.full / 2 : 0);
    const left = burn > 0 ? Math.floor(S.money / burn) : Infinity;
    if (left <= 21 && !S.events.has('runway')) { S.events.add('runway'); toast('julda', t('toast.runway', { days: left, burn: money(burn) }), 'red'); }
    else if (left > 35) S.events.delete('runway');
    return true;
  }
  if (S.shut) return true;          // closed: the bank waits for the doors to open again
  S.broke++;
  if (S.broke === 1) { toast('julda', t('toast.broke'), 'red'); studio.react('money'); }
  if (S.shuts && !S.shut && S.broke >= RULES.end) { closed(); return false; }
  if (S.broke === RULES.shut && !S.shut) rescue();
  return true;
}
function rescue() {
  const fund = Math.max(500, Math.round((S.followers || 0) * 0.4 / 50) * 50);
  const shut = () => { S.shut = { until: S.day + RULES.shutDays }; S.shuts = (S.shuts || 0) + 1; S.broke = 0; toast('julda', t('toast.shut', { days: RULES.shutDays }), 'red'); };
  queueCard({
    kicker: t('card.rescue.kicker'), title: t('card.rescue.title'), tone: '#1d1a17', body: t('card.rescue.body', { money: money(S.money) }),
    actions: [
      [t('card.rescue.shut', { days: RULES.shutDays }), shut, { sub: t('card.rescue.shutSub'), disabled: !!S.shuts }],   // once: the second time is for good
      [t('card.rescue.advance', { amount: money(RULES.advance) }), () => { S.advanced = true; tick(RULES.advance, t('tick.advance'), 'yellow'); S.tony = clamp(S.tony - 15, 0, 100); S.broke = 0; }, { sub: t('card.rescue.advanceSub'), disabled: S.advanced || S.tony < 20 }],
      [t('card.rescue.fund', { amount: money(fund) }), () => { S.fundraised = true; tick(fund, t('tick.fund'), 'yellow'); S.buzz = Math.max(0, S.buzz - 60); S.broke = Math.max(0, S.broke - 2); }, { sub: t('card.rescue.fundSub'), disabled: S.fundraised }],
      [t('card.rescue.sell', { amount: money(RULES.dealer) }), () => { sellOne(); tick(RULES.dealer, t('tick.dealer'), 'yellow'); S.buzz = Math.max(0, S.buzz - 40); S.tony = clamp(S.tony + 3, 0, 100); S.broke = Math.max(0, S.broke - 2); }, { sub: t('card.rescue.sellSub'), disabled: !S.make.works.some(w => !w.out && w.place === 'store') }],
    ],
  });
}
function closed() {
  S.over = true; cards.length = 0;
  showCard({ kicker: t('card.closed.kicker', { date: date(isoOf(S.day)) }), title: t('card.closed.title'), tone: '#1d1a17', body: t('card.closed.body', { walks: S.walks, heard: S.heard }), actions: [[t('card.again'), newGame]] });
}

// ── Planning a walk: the work, the place, the permit ────────────────────
function planWalk() {
  if (S.walk || S.over) return;
  const free = MK.free(S.make).length;
  const ks = ['one', 'flag', 'finale', 'cross'].filter(k => S.unlocked.has(k) || (k === 'cross' && S.events.has('crossOffer')));
  showCard({
    kicker: t('card.plan.kicker'), title: t('card.plan.title'), body: t('card.plan.body', { units: MK.unitsReady(S.make), free }), menu: true, tone: '#e8312f',
    actions: [...ks.map(k => {
      const P = PRESETS[k], nd = need(k);
      if (k === 'cross' && !S.cross) return [t('card.plan.buildCross'), () => showCard(crossCard()), { sub: t('card.plan.buildSub') }];
      const why = cantGo(k);
      return [t('card.plan.opt', { name: P.name, n: P.n }), () => pickPlace(k), { disabled: !!why, sub: why || t('card.plan.uses', { units: nd.units, students: nd.students }) }];
    }), [t('card.cancel')]],
  });
}
function pickPlace(k) {
  const P = PRESETS[k];
  showCard({
    kicker: P.name, title: t('card.where.title'), body: t('card.where.body'), menu: true, tone: '#e8312f',
    actions: [...Object.entries(DESTS).map(([dk, D]) => [D.name, () => permitStep(k, dk), { sub: t(D.busy ? 'card.where.busy' : 'card.where.quiet', { odds: permitOdds(k, dk) }) }]), [t('card.back'), planWalk]],
  });
}
function permitStep(k, dk) {
  const P = PRESETS[k], D = DESTS[dk], odds = permitOdds(k, dk);
  const have = S.approved && S.approved.k === k && S.approved.dk === dk && S.approved.until >= S.day;
  const actions = [];
  if (have) actions.push([t('card.permit.goWith'), () => startWalk(k, dk, true)]);
  else if (!S.permit) actions.push([t('card.permit.apply', { cost: money(RULES.permit) }), () => applyPermit(k, dk, odds), { sub: t('card.permit.applySub', { odds, date: date(isoOf(S.day + RULES.permitDays)) }) }]);
  actions.push([t('card.permit.go'), () => startWalk(k, dk, false), { sub: t('card.permit.goSub') }]);
  actions.push([t('card.back'), () => pickPlace(k)]);
  showCard({
    kicker: t('card.permit.kicker'), title: t('card.permit.title', { name: P.name, dest: D.name }), menu: true, tone: '#0078bf', art: artWalk(k),
    body: t(have ? 'card.permit.bodyHave' : S.permit ? 'card.permit.bodyPending' : 'card.permit.body', { odds, cost: money(RULES.permit), date: date(isoOf(S.approved?.until ?? S.permit?.due ?? S.day)) }),
    actions,
  });
}
function applyPermit(k, dk, odds) {
  tick(-RULES.permit, t('tick.permit'));
  S.permit = { k, dk, odds, due: S.day + RULES.permitDays };
  toast('julda', t('toast.permitSent', { name: PRESETS[k].name, dest: DESTS[dk].name, date: date(isoOf(S.permit.due)) }), 'blue');
}

// ── Making the work (make.js): the line runs with the clock ─────────────
// What our standing does for the crew's spirit: from about 40 at the bottom of the race to 85 at the top.
const spiritAim = () => 40 + 45 * (1 - (standing().rank - 1) / FIELD.length) + (S.tony >= 60 ? 3 : 0);
function workshop(days) {
  const m = S.make; if (!m || S.over) return;
  MK.advance(m, S.shut ? 0 : days, { day: S.day, season, tony: S.events.has('tony'), rnd, spiritAim: spiritAim(), on: makeEvent });
  const dayF = S.day + clamp((S.clock - 480) / 720, 0, 1);
  if (m.recruit && dayF >= m.recruit.back) recruitBack();
  S.students = m.crew.length;
  const lvl = MK.studioLevel(m);
  if (lvl > (m.lvlSeen ?? 1)) {
    m.lvlSeen = lvl;
    const k = MK.ORDER.find(x => MK.CAT[x].lvl === lvl);
    queueCard({ kicker: t('card.unlocked'), title: t('tesa.lvl.up', { n: lvl }), tone: '#ff48b0', body: t('tesa.lvl.' + lvl) + ' · ' + t('tesa.lvl.' + lvl + '.sub'), art: k ? artWork(k) : null, actions: [[t('tesa.act.openQueue'), () => { setView('studio'); tesa.openOrders(); }], [t('card.ok')]] });
  }
}
function makeEvent(ev, d) {
  const m = S.make, said = key => { if (S.events.has(key)) return false; S.events.add(key); return true; };
  if (ev === 'start') toast('studio', t('tesa.toast.started', { n: d.o.table + 1, names: listOf(d.o.crew), work: t('tesa.k.' + d.o.k) }), 'ink');
  else if (ev === 'cracked') { toast('studio', t('tesa.toast.cracked', { work: t('tesa.k.' + d.o.k) }), 'red'); studio.react('crack'); }
  else if (ev === 'mold') toast('studio', t('tesa.toast.mold', { mold: t('tesa.mold.' + d.k) }), 'ink');
  else if (ev === 'review') {
    // One alert for the first work waiting; the rest join the queue quietly (a toast, the pin, the tasks panel),
    // and the review card walks through them one by one.
    const w = d.w;
    toast('studio', t('tesa.toast.review', { work: t('tesa.k.' + w.k) }), 'pink'); sound.play('stamp', { gain: 0.5 });
    if (m.reviews.length > 1 || tesa.board === 'review' || S.events.has('reviewCard')) return;
    S.events.add('reviewCard');
    const done = () => S.events.delete('reviewCard');
    queueCard({ kicker: t('tesa.rev.alert'), title: t('tesa.k.' + w.k), tone: '#ff48b0', art: artWork(w.k, w.cols), body: t('tesa.rev.alertBody', { names: listOf(w.crew) }),
      actions: [[t('tesa.act.review'), () => { done(); setView('studio'); const id = S.make.reviews[0]; if (id != null) tesa.openReview(id); }], [t('card.later'), done]] });
  } else if (ev === 'blocked' && ['room', 'mats', 'mold'].includes(d.why) && said('blk:' + d.why + ':' + (S.day >> 1))) {
    toast(d.why === 'mats' ? 'julda' : 'studio', t('tesa.toast.blocked.' + d.why, { work: t('tesa.k.' + d.o.k), mold: t('tesa.mold.' + MK.CAT[d.o.k].mold[0]) }), 'red');
  }
}
// The end of a day in the Tesa: the skip, the hall going quiet.
function dayInTesa() {
  const m = S.make;
  if (m.haul != null && S.day >= m.haul) { m.skip = 0; m.haul = null; S.events.delete('navySkip'); toast('julda', t('tesa.toast.haul'), 'blue'); }
  if (m.skip > 1200 && !S.events.has('navySkip')) { S.events.add('navySkip'); tick(-200, t('tesa.tick.navy')); toast('julda', t('tesa.toast.navySkip'), 'red'); }
  // Lose by the hall going quiet: no new work on the floor for two weeks.
  const quiet = S.day - (m.lastNew ?? 0);
  if (quiet === 7 || quiet === 11) toast('julda', t('tesa.toast.quiet', { n: quiet, left: 14 - quiet }), 'red');
  if (quiet >= 14 && !S.over) {
    S.over = true; cards.length = 0;
    showCard({ kicker: t('tesa.quiet.kicker', { date: date(isoOf(S.day)) }), title: t('tesa.quiet.title'), tone: '#1d1a17', body: t('tesa.quiet.body', { walks: S.walks, heard: S.heard }), actions: [[t('card.again'), newGame]] });
  }
}
// A walk takes works out of the studio (they keep their place and come home walked).
function takeWorks(k) {
  const avail = S.make.works.filter(w => !w.out && w.place !== 'review'), pref = (a, b) => (a.place === 'store' ? 0 : 1) - (b.place === 'store' ? 0 : 1);
  let take = [];
  if (k === 'one') take = avail.filter(w => w.k === 'unit').sort(pref).slice(0, 1);
  else if (k === 'flag') take = avail.filter(w => w.k === 'flag').sort(pref).slice(0, 1);
  else if (k === 'finale') { let n = 0; for (const w of [...avail.filter(w => w.k === 'unit').sort(pref), ...avail.filter(w => w.k === 'flag').sort(pref)]) { if (n >= 12) break; take.push(w); n += w.k === 'flag' ? 6 : 1; } }
  take.forEach(w => { w.out = true; });
  return take;
}
// A stumble on a bridge: a unit cracks (and goes in the skip), or a Flag's piece chips and the set matches less.
function breakOne() {
  const m = S.make, u = S.walkWorks.find(w => w.k === 'unit');
  if (u) { m.works.splice(m.works.indexOf(u), 1); S.walkWorks.splice(S.walkWorks.indexOf(u), 1); m.skip += 5; return; }
  const f = S.walkWorks.find(w => w.k === 'flag'); if (f) { f.q = Math.max(10, f.q - 6); f.parts.match = Math.max(5, (f.parts.match ?? 60) - 12); }
}
// The dealer buys one from storage, a unit if there is one.
function sellOne() {
  const m = S.make, st = m.works.filter(w => !w.out && w.place === 'store'), w = st.find(x => x.k === 'unit') || st[0];
  if (w) m.works.splice(m.works.indexOf(w), 1);
}
function recruitBack() {
  const m = S.make, who = m.recruit.who, add = MK.signUps(m, standing().rank, rnd);
  m.crew.push(...add); m.recruit = null;
  toast('studio', add.length ? t('tesa.toast.recruit', { who: t('who.' + who), names: listOf(add.map(c => c.name)), n: add.length }) : t('tesa.toast.recruitNone', { who: t('who.' + who) }), 'ink');
}
// The work as a picture on a card (art.js: its own colours, a key line).
const artWork = (k, cols) => g => { g.fillStyle = 'rgba(29,26,23,.06)'; g.fillRect(0, 0, 280, 96); drawWork(g, shapeOf(k, cols), 'iso', 0, 0, 280, 96, { pad: 8, line: 1.5 }); };
let boardOpen = false;
const tesa = createTesaUI({
  stage, t, money, date, isoOf, list: listOf, toast,
  get S() { return S; },
  changed: () => hud(),
  select: id => { studio.select(id); stage.dataset.station = id ? 'on' : ''; },
  pause: on => { boardOpen = on; },
  boardClosed: () => { if ($('card').hidden) nextCard(); },
  folio: slug => studio.folio(slug), folioAll: () => studio.folioAll(),
  planWalk: () => { tesa.closeBoard(); tesa.closeStation(); planWalk(); },
  orderBarge: () => { ACTS.order(); hud(); },
  bookHaul: () => { S.make.haul = S.day + 2; tick(-MK.COST.haul, t('tesa.tick.haul')); hud(); },
  buyScreen: () => { if (S.make.screen) return; tick(-MK.COST.screen, t('tesa.tick.screen')); S.make.screen = true; hud(); },
  toCity: () => setView('city'),
  callBreak: () => { const f = MK.free(S.make); f.forEach(c => { c.spirit = clamp(c.spirit + 5, 0, 100); }); tick(-3 * f.length, t('tesa.tick.break', { n: f.length })); hud(); },
  free: who => !S.walkNames?.has(who === 'zadik' ? 'Zadik' : 'Aram') && S.make.recruit?.who !== who,
  recruit: who => { S.make.recruit = { who, back: S.day + clamp((S.clock - 480) / 720, 0, 1) + 0.5 }; toast('studio', t('tesa.toast.recruitGo', { who: t('who.' + who) }), 'ink'); hud(); },
  rank: () => ({ rank: standing().rank, total: FIELD.length + 1 }),
  pavFor: w => {
    const ids = PV ? PV.ranked.map(e => e.id) : RIVALS;
    const id = w.k === 'flag' && ids.includes('italy') ? 'italy' : ids[(w.id * 7) % Math.min(ids.length, 30)];
    return { name: PV ? t('pav.' + id) : t('rival.' + id), affinity: id === 'italy' && w.k === 'flag' ? 4 : 0 };
  },
  // On the floor: the hall has something new (the quiet clock resets), the word goes round.
  placed: w => { if (w.place !== 'bay') return; S.make.lastNew = S.day; S.buzz += MK.CAT[w.k].impact * w.q / 70 * 12; S.recent += w.q * 2; hud(); },
  // Money follows quality: Tony warms to good work and cools on bad.
  reviewed: (w, recast) => {
    S.tony = clamp(S.tony + (w.q - 55) / 12, 0, 100);
    if (!recast && w.q >= 80) toast('tony', t('tesa.toast.tonySmiles', { work: t('tesa.k.' + w.k) }), 'yellow');
    else if (!recast && w.q < 40) toast('tony', t('tesa.toast.tonyCold', { work: t('tesa.k.' + w.k) }), 'ink');
    if (w.place === 'bay') tesa && S.make && (S.make.lastNew = S.day);
    hud();
  },
});

// ── The studio's tasks: the panel's buttons ─────────────────────────────
const ACTS = {
  plan: planWalk,
  queue: () => { setView('studio'); tesa.openOrders(); },
  crew: () => { setView('studio'); tesa.openCrew(); },
  order: () => {
    if (S.orders.length >= 2) return;
    tick(-MK.BARGE_COST, t('tick.order', { plaster: MK.BARGE.plaster, pigment: MK.BARGE.pigment }));
    S.orders.push({ at: S.day + clamp((S.clock - 480) / 720, 0, 1), eta: S.day + MK.BARGE.lead });
  },
  press: () => { tick(-RULES.press, t('tick.pressRelease')); S.press = true; S.pressDay = S.day; S.pressK = 1; R?.press(); studio.react('press'); },
  // The evening: with the pavilions in, a seating plan and maybe a rival party the same night (rivals.js), which
  // scale it (k) and set its buzz.
  evening: () => {
    tick(-RULES.evening, t('tick.evening')); S.eveningDay = S.day;
    const apply = (k = 1, buzz = 250) => { S.tony = clamp(S.tony + 8 * k, 0, 100); S.heard += Math.round(150 * k); S.recent += 400 * k; S.buzz += buzz * k; toast('julda', t('toast.evening'), 'yellow'); };
    if (R) R.evening(apply); else apply();
  },
};
$('tasks').addEventListener('click', e => { const b = e.target.closest('button[data-act]'); if (b && !b.disabled && S && !S.over) { ACTS[b.dataset.act]?.(); hud(); } });
stage.addEventListener('click', e => { if (e.target.closest('button') && e.target.closest('button').id !== 'sound') sound.play('click', { gain: 0.5, rate: 0.95 + Math.random() * 0.1 }); });
{
  const b = $('sound'), paintSound = () => { b.setAttribute('aria-pressed', String(sound.on)); b.dataset.on = sound.on ? 'on' : 'off'; };
  b.addEventListener('click', () => { sound.on = !sound.on; paintSound(); });
  paintSound();
}
$('panel-toggle')?.addEventListener('click', () => { const open = stage.dataset.panel !== 'open'; stage.dataset.panel = open ? 'open' : ''; $('panel-toggle').setAttribute('aria-expanded', String(open)); });

// ── The interface ───────────────────────────────────────────────────────
const light = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 160; };
const tones = { blue: '#0078bf', red: '#e8312f', yellow: '#ffe800', ink: '#1d1a17', turquoise: '#00a99d', pink: '#ff48b0' };
function toast(key, text, tone = 'ink') {
  const box = $('toasts'), who = typeof key === 'object' ? key.name : t('who.' + key), bg = typeof key === 'object' ? key.colour : tones[tone];
  const el = document.createElement('div'); el.className = 'card toast';
  el.innerHTML = `<span class="who" style="background:${bg};color:${tone === 'yellow' || (typeof key === 'object' && light(bg)) ? '#1d1a17' : '#f3eee2'}"></span><p><small></small></p>`;
  el.querySelector('.who').textContent = who[0]; el.querySelector('small').textContent = who;
  el.querySelector('p').append(text);
  box.prepend(el);
  while (box.children.length > (innerWidth < 720 ? 1 : 3)) box.lastChild.remove();
  setTimeout(() => el.remove(), 11000);
}
// The ticker: money in and out, as it happens.
function tick(eur, text, tone = 'ink') {
  const box = $('ticker-items');
  const el = document.createElement('span'); el.className = 'tick-item';
  el.innerHTML = `<b style="color:${eur > 0 ? 'var(--tick-plus)' : 'var(--tick-minus)'}"></b> <span></span>`;
  el.querySelector('b').textContent = money(eur, { sign: true }); el.querySelector('span').textContent = text;
  box.prepend(el);
  while (box.children.length > 6) box.lastChild.remove();
  const v = eur;
  if (S && !isNaN(v) && !S.quiet) S.money += v;
  void tone;
}
// Coins in the box come in batches, so the ticker stays readable.
let coins = 0, coinT = 0;
const coin = () => { coins++; };
function flushCoins(dt) { coinT += dt; if (coinT > 10 && coins) { tick(coins * 2, t('tick.coins', { n: coins }), 'yellow'); if (view === 'studio' || cam.h < 90) sound.play('coins', { gain: 0.45 }); coins = 0; coinT = 0; } }
// Cards: unlocks, plans and decisions. While one is up the clock stops; a decision with a timer takes its
// first answer when the time runs out (counted in real seconds, in frame()).
let cardTimer = 0, cardDefault = null;
const cards = [];
function queueCard(c) { cards.push(c); if ($('card').hidden) nextCard(); }
// Cards wait while a duel is on (it hands back with nextCard when it closes).
// …and while a board inside the Tesa is open (the review queue, the orders): they show when it closes.
function nextCard() { if (stage.dataset.duel || boardOpen) return; const c = cards.shift(); if (c) showCard(c); }
function showCard({ kicker, title, body, art, actions = [], timeout = 0, tone = '#e8312f', menu = false, extra = null }) {
  const el = $('card');
  sound.play('card', { gain: 0.55 });
  el.hidden = false;
  el.style.setProperty('--card-tone', tone);
  el.querySelector('.card-kicker').textContent = kicker;
  el.querySelector('.card-title').textContent = title;
  const bodyEl = el.querySelector('.card-body');
  if (Array.isArray(body)) bodyEl.replaceChildren(...body.filter(([, x]) => x).map(([lab, x]) => { const p = document.createElement('p'); if (lab) { const b = document.createElement('b'); b.textContent = lab + ' '; p.append(b); } p.append(x); return p; }));
  else bodyEl.textContent = body;
  bodyEl.hidden = !body;
  const ex = el.querySelector('.card-extra'); ex.replaceChildren(...(extra ? [extra] : [])); ex.hidden = !extra;
  el.scrollTop = 0;
  const cv = el.querySelector('canvas'), g = cv.getContext('2d');
  cv.hidden = !art;
  g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 280, 96); art?.(g);
  const row = el.querySelector('.card-actions'); row.replaceChildren();
  row.classList.toggle('menu', menu);
  actions.forEach(([label, fn, o = {}], k) => {
    const b = document.createElement('button'); b.type = 'button'; b.append(label);
    if (o.sub) { const s = document.createElement('small'); s.textContent = o.sub; b.append(s); }
    if (k === 0 && !menu) b.className = 'primary';
    b.disabled = !!o.disabled;
    b.onclick = () => { hideCard(); fn?.(); if ($('card').hidden) nextCard(); hud(); };
    row.append(b);
  });
  cardTimer = timeout; cardDefault = timeout ? actions[0]?.[1] || null : null;
  row.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
}
function hideCard() { $('card').hidden = true; cardTimer = 0; cardDefault = null; }
const artUnits = (cols, opts = {}) => g => {
  g.fillStyle = 'rgba(29,26,23,.06)'; g.fillRect(0, 0, 280, 96);
  cols.forEach((c, k) => {
    const x = 20 + k * (opts.w || 44), w = (opts.w || 44) - 8, h = opts.h || 60, y = 82 - h;
    g.fillStyle = c; g.fillRect(x, y, w, h); g.strokeStyle = '#1d1a17'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  });
};
// Three sizes of Folio's Cross side by side, a person for scale beside each: 12, 24 and 36 ft.
const artWalk = k => k === 'cross' ? artCross() : k === 'finale' ? artUnits(P12, { w: 20, h: 50 }) : k === 'flag' ? artUnits(FLAG, { w: 60, h: 66 }) : artUnits(['#CD212A'], { w: 60, h: 76 });
const artCross = () => g => {
  g.fillStyle = 'rgba(29,26,23,.06)'; g.fillRect(0, 0, 280, 96);
  [[12, 50], [24, 130], [36, 220]].forEach(([ft, cx]) => {
    const k = ft / 36 * 80, w = k * 18 / 144, top = 88 - k;
    g.fillStyle = '#9E1316'; g.fillRect(cx - w / 2, top, w, k); g.fillRect(cx - k / 4, top + k * 30 / 144, k / 2, w);
    g.fillStyle = '#1d1a17'; const p = 80 / 36 * 5.8; g.fillRect(cx + k / 4 + 5, 88 - p, 2.6, p * 0.7); g.beginPath(); g.arc(cx + k / 4 + 6.3, 88 - p - 1.2, 1.6, 0, 7); g.fill();
    g.font = '400 8px "Space Mono", "Noto Sans Armenian", monospace'; g.textAlign = 'center'; g.fillText(t('card.ft', { ft }), cx, 95); g.textAlign = 'left';
  });
};
const fmtMoney = v => money(Math.round(v));
const setText = (id, v) => { const el = $(id); if (el.textContent !== v) el.textContent = v; };
const clockOf = c => `${String(Math.floor(c / 60) % 24).padStart(2, '0')}:${String(Math.floor(c) % 60).padStart(2, '0')}`;
const setBar = (id, p, c) => { const el = $(id); if (!el) return; el.style.setProperty('--p', (clamp(p, 0, 1) * 100).toFixed(0) + '%'); el.style.setProperty('--c', c); };
const setAct = (act, disabled, label) => { const b = $('tasks').querySelector(`[data-act="${act}"]`); if (!b) return; b.disabled = disabled; if (label != null && b.textContent !== label) b.textContent = label; };
function hud() {
  setText('hud-clock', clockOf(S.clock));
  setText('hud-money', fmtMoney(S.money));
  $('hud-money').classList.toggle('neg', S.money < 0);
  setText('hud-heard', num(S.heard));
  setText('hud-followers', num(S.followers || 0));
  setText('hud-date', date(isoOf(S.day))); setText('hud-weather', t('weather.' + season));
  { const z = S.walk ? crewAt(S.head.x, S.head.y) : crewAt(cam.x, cam.z), el = $('hud-turf');
    if (el && el.dataset.z !== z) { el.dataset.z = z; el.textContent = z === 'none' || z === 'sangiorgio' ? '–' : t(`crew.${z}.name`); el.style.setProperty('--c', TURF_INK[z] || TURF_INK.none); el.classList.toggle('dark', ['castello', 'dorsoduro'].includes(z)); } }
  const { rank, above, gap } = standing();
  setText('hud-rank', t('hud.rankOf', { rank, total: FIELD.length + 1 }));
  setText('hud-rival', above < 0 ? '—' : above < rivalsNamed() ? rival(above) : t('hud.gap', { n: num(Math.ceil(gap)) }));
  if (S.rank && rank < S.rank && rank - 1 < Math.min(50, rivalsNamed()) && S.day >= (S.passedDay ?? -99) + 7 && (S.passedDay = S.day, true)) toast('julda', t('toast.passed', { passed: rival(rank - 1), next: above >= 0 ? rival(above) : '—' }), 'yellow');
  S.rank = rank;
  const tony = Math.round(clamp(S.tony, 0, 100));
  $('hud-tony').style.width = tony + '%'; setText('hud-tony-n', String(tony));
  // The tasks: what is running, and the buttons that set it.
  const h = S.head;
  if (S.walk) {
    const P = PRESETS[S.walk.k];
    const state = h.state === 'held' ? t('task.held') : h.state === 'show' ? t('task.showing', { n: S.crowd }) : h.step >= P.plan.length - 1 && h.state === 'walk' && h.step > 0 ? t('task.homeward') : t('task.onWay');
    setText('tk-walk', t('task.walk', { name: P.name }));
    setText('tk-walk-sub', t('task.walkSub', { n: P.n, permit: t(S.walk.permitted ? 'task.permitOk' : 'task.permitNo'), state }));
    setBar('tk-walk-bar', S.done / S.routeLen, '#e8312f');
  } else {
    setText('tk-walk', t('task.walks', { n: S.walks }));
    setText('tk-walk-sub', S.day <= S.bannedUntil ? t('task.banned', { date: date(isoOf(S.bannedUntil + 1)) })
      : S.permit ? t('task.permitWait', { name: PRESETS[S.permit.k].name, dest: DESTS[S.permit.dk].name, date: date(isoOf(S.permit.due)) })
      : S.approved ? t('task.permitHeld', { name: PRESETS[S.approved.k].name, dest: DESTS[S.approved.dk].name, date: date(isoOf(S.approved.until)) })
      : t('task.walkReady'));
    setBar('tk-walk-bar', S.permit ? 1 - (S.permit.due - S.day - clamp((S.clock - 480) / 720, 0, 1)) / RULES.permitDays : 0, '#0078bf');
  }
  setAct('plan', S.over); $('tasks').querySelector('[data-act="plan"]').hidden = !!S.walk;
  const mk = S.make, tables = MK.tablesBusy(mk), racks = mk.line.filter(o => o.state === 'cure').length;
  setText('tk-cast', t('tesa.task.make', { n: mk.queue.length }));
  // What the studio needs from you first: a review, then whatever is holding up the queue, then the line.
  const stuck = mk.queue.find(o => mk.why[o.id] && mk.why[o.id] !== 'table'), why = stuck && mk.why[stuck.id];
  setText('tk-cast-sub', mk.reviews.length ? t('tesa.task.review', { n: mk.reviews.length })
    : why ? t('tesa.k.' + stuck.k) + ': ' + t('tesa.why.' + why, { n: MK.CAT[stuck.k].crew, mold: t('tesa.mold.' + MK.CAT[stuck.k].mold[0]) })
    : t('tesa.task.makeSub', { tables, racks, fin: mk.line.filter(o => o.state === 'finish').length }));
  setBar('tk-cast-bar', Math.max(0, ...mk.queue.filter(o => o.state === 'cast').map(o => o.prog)), '#ff48b0');
  const o = S.orders[0], m8 = mk.mats;
  setText('tk-mat-sub', o ? t('task.matBarge', { date: date(isoOf(o.eta)), plaster: MK.BARGE.plaster, pigment: MK.BARGE.pigment })
    : t('tesa.task.mat', { plaster: Math.floor(m8.plaster), pigment: num(Math.round(m8.pigment * 4) / 4), resin: num(Math.round(m8.resin * 4) / 4) }));
  setBar('tk-mat-bar', o ? S.barge : m8.plaster / 40, o ? '#0078bf' : '#ffe800');
  setAct('order', S.orders.length >= 2 || S.over, t('act.order', { cost: money(MK.BARGE_COST) }));
  const sp = mk.crew.length ? Math.round(mk.crew.reduce((a, c) => a + c.spirit, 0) / mk.crew.length) : 0;
  setText('tk-stu', t('tesa.task.crew', { n: mk.crew.length }));
  setText('tk-stu-sub', t('tesa.task.crewSub', { free: MK.free(mk).length, lvl: MK.studioLevel(mk), spirit: sp, cost: money(S.students * RULES.wage) }));
  tesa.refresh();
  setText('tk-pr-sub', S.press ? t('task.prReady') : t('task.prSub'));
  setAct('press', S.press, t('act.press', { cost: money(RULES.press) }));
  setAct('evening', S.day - S.eveningDay < RULES.eveningEvery, t('act.evening', { cost: money(RULES.evening) }));
}

// ── Simulation ──────────────────────────────────────────────────────────
const density = new Uint8Array(W * H);
const DIRS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
// One step down a flow field; returns the distance left.
function descend(x, y, F, ox = 0, oy = 0) {
  const cx = x | 0, cy = y | 0;
  if (!walk(cx, cy)) { for (const [dx, dy] of DIRS8) if (walk(cx + dx, cy + dy)) return { gx: cx + dx + 0.5, gy: cy + dy + 0.5, left: 1e9 }; return { gx: x, gy: y, left: 1e9 }; }
  const cur = F[cy * W + cx];
  let best = cur, bx = cx, by = cy;
  for (const [dx, dy] of DIRS8) {
    const nx = cx + dx, ny = cy + dy;
    if (!walk(nx, ny) || (dx && dy && (!walk(cx + dx, cy) || !walk(cx, cy + dy)))) continue;
    const v = F[ny * W + nx]; if (v < best) { best = v; bx = nx; by = ny; }
  }
  return { gx: bx + 0.5 + ox, gy: by + 0.5 + oy, left: cur };
}
function stepToward(i, F, dt, mult = 1) {
  const { gx, gy, left } = descend(A.x[i], A.y[i], F, A.ox[i], A.oy[i]);
  if (left === 1e9) { A.x[i] = gx; A.y[i] = gy; return left; }
  moveTo(i, gx, gy, dt, mult);
  return left;
}
function moveTo(i, gx, gy, dt, mult = 1) {
  const x = A.x[i], y = A.y[i], ddx = gx - x, ddy = gy - y, d = Math.hypot(ddx, ddy);
  const crowd = density[(y | 0) * W + (x | 0)];
  const sp = A.spd[i] * mult * 1.6 * (crowd > 3 ? 3 / crowd : 1) * (kAt(x | 0, y | 0) === K.BRIDGE ? (jams.length && blockedAt(x, y) ? 0.3 : 0.7) : 1);
  if (d > 0.01) {
    const st = Math.min(d, sp * dt);
    A.x[i] += ddx / d * st; A.y[i] += ddy / d * st;
    const a = Math.atan2(ddy, ddx); let da = a - A.ang[i]; da = Math.atan2(Math.sin(da), Math.cos(da)); A.ang[i] += da * Math.min(1, dt * 8);
  }
}
// The route the walk was planned on: drawn on the map before it sets off.
function planRoute() {
  const P = PRESETS[preset];
  if (!P.plan.every(([k]) => fields[k])) return null;
  let x = M.pois.tesa41[0] + 0.5, y = M.pois.tesa41[1] + 0.5;
  const pts = [[x, y]], stops = [];
  for (const [k, show] of P.plan) {
    const F = fields[k];
    for (let n = 0; n < 3000; n++) { const { gx, gy, left } = descend(x, y, F); if (left < 14 || left === 1e9) break; x = gx; y = gy; pts.push([x, y]); }
    if (show) stops.push([x, y]);
  }
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return { pts, stops, len };
}
// Where a member of the procession stands: d steps back along the trail, lat to the side.
function trailAt(d, lat) {
  const tr = S.head.trail, i = Math.max(0, tr.length - 1 - d), [x, y, a] = tr[i];
  return [x - Math.sin(a) * lat, y + Math.cos(a) * lat, a];
}
const inHotspot = (x, y) => ['sanMarco', 'rialto', 'accademia', 'stradaNova', 'ferrovia'].some(k => Math.hypot(M.pois[k][0] - x, M.pois[k][1] - y) < 20);

function sim(dt) {
  S.t += dt;
  // Studio time runs a day in DAY_S seconds; street time, while a walk is out, a minute a second. The day
  // closes at 20:00, or when the walk is home if it is still out.
  S.clock += dt * (S.walk ? 1 : 720 / DAY_S);
  workshop(S.walk ? dt / 720 : dt / DAY_S);
  if (S.clock >= 20 * 60 && !S.walk) { endOfDay(); if (S.over) return; }
  density.fill(0);
  for (let i = 0; i < A.n; i++) density[(A.y[i] | 0) * W + (A.x[i] | 0)]++;
  const P = PRESETS[preset], h = S.head;
  const PA = S.walk?.protestAt || 0;   // the crowd that looks like a protest: twice as big away from the busy places
  if (S.walk && !S.route) { S.route = planRoute(); if (S.route) S.routeLen = S.route.len; }
  // A few points along the procession, for who sees it.
  const probes = [[h.x, h.y]];
  if (S.members.length > 2) { const last = S.members.reduce((a, m) => m.d > a.d ? m : a); probes.push(trailAt(last.d >> 1, 0), trailAt(last.d, 0)); }
  const nearProc = (x, y) => { let d = 1e9; for (const [px, py] of probes) d = Math.min(d, Math.hypot(x - px, y - py)); return d; };
  const scale = Math.sqrt(P.n);
  const hz = h.state === 'idle' ? null : crewAt(h.x, h.y);   // whose turf the walk is on
  const hb = h.state === 'idle' ? 1 : bandBuzz(h.x, h.y);    // and how far from the Biennale
  if (S.walk && hz && hz !== 'none' && !(S.walk.turfs ||= new Set()).has(hz)) {
    S.walk.turfs.add(hz); if (hz !== 'sangiorgio') toast({ name: t(`crew.${hz}.name`), colour: TURF_INK[hz] }, t(`crew.${hz}.line`));
  }

  // Tourists.
  for (let i = 0; i < A.n; i++) {
    if (A.bt[i] > 0) { A.bt[i] -= dt; if (A.bt[i] <= 0) A.bub[i] = null; }
    if (A.kind[i] !== 0) continue;
    const ty = A.type[i];
    if (A.cool[i] > 0) A.cool[i] -= dt;
    if (A.watch[i] > 0) {
      A.watch[i] -= dt; A.ang[i] = Math.atan2(h.y - A.y[i], h.x - A.x[i]);
      if (h.state === 'show' && S.crowd >= PA * 0.8 && PA && !A.bub[i] && rnd() < dt * 0.25) say(i, pick(LINES.protest), 3, 'yellow');
      if (A.watch[i] <= 0) A.tgt[i] = A.op[i] >= 2 && rnd() < 0.5 ? 'tesa41' : pickTarget(ty);
      continue;
    }
    // In a tour group: stay with the flag.
    if (ty === 2) {
      const g = A.lead[i], d = Math.hypot(A.x[g] - A.x[i], A.y[g] - A.y[i]);
      A.tgt[i] = A.tgt[g];
      if (d > 2.4 && fields[A.tgt[i]]) stepToward(i, fields[A.tgt[i]], dt, 1.15);
      else if (d > 1.2) moveTo(i, A.x[g] + A.ox[i] * 2, A.y[g] + A.oy[i] * 2, dt, 0.8);
      if (!A.bub[i] && rnd() < dt * 0.004) say(i, pick(pool('group', 'city.tourist.cruise')), 2.4);
    } else if (ty === 7) { // pigeon feeders stay put
      A.ang[i] += dt * 0.3;
      if (!A.bub[i] && rnd() < dt * 0.03) say(i, pick(pool('pigeon', 'city.tourist.pigeons')), 2.8);
    } else if (ty === 8) { // Rialto vendors: a grumble about the tourists, then the smile and the pitch
      A.ang[i] = Math.sin(S.t * 0.4 + i) * 0.6;
      if (A.cool[i] <= 0 && !A.bub[i] && density[(A.y[i] | 0) * W + (A.x[i] | 0)] + density[((A.y[i] | 0) + 1) * W + (A.x[i] | 0)] > 1 && rnd() < dt * 0.25) {
        const k = `city.vendor.${(rnd() * vendorN()) | 0}`;
        A.cool[i] = 14 + rnd() * 10; say(i, t(k + '.aside'), 3.2, 'ink', t(k + '.aside.sub')); A.pitch[i] = k;
      }
      if (A.pitch[i] && A.bt[i] > 0 && A.bt[i] < 0.15) { say(i, t(A.pitch[i] + '.pitch'), 3, 'pink'); A.pitch[i] = null; }
    } else {
      const F = fields[A.tgt[i]];
      if (!F) continue;
      if (A.dwell[i] > 0) { A.dwell[i] -= dt; continue; }
      const left = stepToward(i, F, dt, A.follow[i] > 0 ? 1.2 : 1);
      if (A.follow[i] > 0) A.follow[i] -= dt;
      // Selfie sticks stop on bridges.
      if (ty === 3 && A.cool[i] <= 0 && kAt(A.x[i] | 0, A.y[i] | 0) === K.BRIDGE) { A.dwell[i] = 5; A.cool[i] = 30; say(i, pick(pool('selfie', 'city.tourist.selfie', 'city.tourist.bridge')), 4, 'pink'); if (jams.length < 12) jams.push({ x: A.x[i], y: A.y[i], t: 5, grumbled: false }); }
      // Suitcases on the steps: the Arrivals' bridges jam, the Wheelie Run's most of all.
      if (ty === 4 && A.cool[i] <= 0 && kAt(A.x[i] | 0, A.y[i] | 0) === K.BRIDGE) {
        A.cool[i] = 25;
        if (rnd() < 0.12 * play(crewAt(A.x[i], A.y[i]), 'jam')) { A.dwell[i] = 4; if (!A.bub[i]) say(i, pick(pool('trolley', 'city.tourist.suitcase')), 3.5, 'ink'); if (jams.length < 12) jams.push({ x: A.x[i], y: A.y[i], t: 4, grumbled: false }); }
      }
      // Venetians: a grumble when someone blocks their bridge, otherwise now and then, in dialect.
      if (ty === 6 && !A.bub[i] && jams.length) { const b = blockedAt(A.x[i], A.y[i]); if (b && !b.grumbled) { b.grumbled = true; sayVen(i, pick(['porter', 'passerby', 'passerby']), 4, 'blue'); } }
      if (ty === 6 && !A.bub[i] && density[(A.y[i] | 0) * W + (A.x[i] | 0)] > 2 && rnd() < dt * 0.3) { if (rnd() < 0.6) sayVen(i, pick(['passerby', 'old_timer', 'nonna', 'waiter', 'gondolier', 'vaporetto']), 4); else say(i, pick(LINES.local), 2.4); }
      if (left < 25) {
        if (A.tgt[i] === 'tesa41') {
          S.visits++; A.op[i] = 3; say(i, pick(LINES.love), 4, 'red'); S.buzz += 3; S.tony += 0.05;
          if (rnd() < 0.3) coin();
          A.tgt[i] = pickTarget(ty); A.dwell[i] = 2;
        } else {
          A.dwell[i] = ty === 1 ? 6 + rnd() * 6 : 2 + rnd() * 8; A.tgt[i] = pickTarget(ty);
          if (!A.bub[i] && rnd() < (ty === 1 ? 0.6 : 0.1)) say(i, pick(ty === 1 ? LINES.guide : ty === 5 ? pool('insider', 'city.tourist.insider', 'city.tourist.biennale') : ty === 4 ? pool('trolley', 'city.tourist.suitcase') : rnd() < 0.5 ? LINES[season] : pool(...TOURIST[0])), 3);
        }
      }
    }
    // Seeing the procession.
    const dl = nearProc(A.x[i], A.y[i]);
    if (h.state === 'walk' && dl < 2.6 + scale * 0.5 && A.op[i] < 2 && rnd() < dt * 1.5 * play(hz, 'see')) {
      if (A.op[i] === 0) S.heard++; A.op[i] = 2; S.saw++; S.buzz += play(hz, 'buzz') * hb;
      if (ty === 6 && rnd() < 0.6) { const n = lines('city.us.local').length, k = (rnd() * n) | 0; if (n) say(i, t(`city.us.local.${k}`), 4, 'yellow', t(`city.us.local.${k}.sub`)); }
      else say(i, pick(rnd() < 0.4 ? LINES[P.lines] : rnd() < 0.5 ? LINES.wow : pool('city.us.tourist')), 3, 'yellow');
      if (rnd() < (0.08 + P.n * 0.006) * play(hz, 'follow') && ty !== 2) { A.follow[i] = 30; A.tgt[i] = P.plan[Math.min(h.step, P.plan.length - 1)][0]; }
    }
    if (h.state === 'show' && dl < 8 + scale && A.op[i] < 3 && rnd() < dt * 2 * play(hz, 'see')) {
      A.watch[i] = 8 + rnd() * 8; if (A.op[i] === 0) S.heard++; A.op[i] = Math.max(A.op[i], 2); S.saw++; S.buzz += play(hz, 'buzz') * hb;
      if (rnd() < 0.3) say(i, pick(LINES[P.lines]), 3, 'yellow');
    }
    if (!A.bub[i] && rnd() < dt * 0.003) say(i, A.op[i] === 1 ? pick(LINES.heard) : ty === 5 ? pick(pool('insider', 'city.tourist.insider')) : rnd() < 0.5 ? pick(LINES[season]) : pick(pool(...TOURIST[0])), 2.6);
  }

  // Word of mouth: excited tourists and advocates tell those they pass.
  if (((S.t * 4) | 0) !== ((S.t - dt) * 4 | 0)) {
    const B = 3, BW = Math.ceil(W / B), BH = Math.ceil(H / B), head = new Int32Array(BW * BH).fill(-1), next = new Int32Array(A.n);
    for (let i = 0; i < A.n; i++) { if (A.kind[i]) continue; const b = ((A.y[i] / B) | 0) * BW + ((A.x[i] / B) | 0); next[i] = head[b]; head[b] = i; }
    S.crowd = 0;
    for (let i = 0; i < A.n; i++) {
      if (A.kind[i]) continue;
      if (A.watch[i] > 0) S.crowd++;
      if (A.op[i] < 2) continue;
      const bx = (A.x[i] / B) | 0, by = (A.y[i] / B) | 0, tell = 0.05 * play(crewAt(A.x[i], A.y[i]), 'tell');
      for (let yy = by - 1; yy <= by + 1; yy++) for (let xx = bx - 1; xx <= bx + 1; xx++) {
        if (xx < 0 || yy < 0 || xx >= BW || yy >= BH) continue;
        for (let j = head[yy * BW + xx]; j >= 0; j = next[j]) {
          if (A.op[j] !== 0 || Math.hypot(A.x[i] - A.x[j], A.y[i] - A.y[j]) > 1.6) continue;
          if (rnd() < tell) {
            A.op[j] = 1; S.heard++; S.buzz += 0.5;
            if (!A.bub[i]) say(i, A.op[i] === 3 ? pick(LINES.love) : t('say.tell'), 2.4, A.op[i] === 3 ? 'red' : 'ink');
            say(j, pick(LINES.heard), 2.8);
            if (rnd() < 0.18 && A.type[j] !== 2) A.tgt[j] = 'tesa41';
          }
        }
      }
    }
  }

  // The procession runs the plan.
  if (h.state === 'idle') { /* nothing out: the studio's time */ }
  else if (h.state === 'wait') { h.t += dt; if (h.t > 1.5 && fields[P.plan[0][0]]) h.state = 'walk'; }
  else if (h.state === 'walk') {
    const [k, show] = P.plan[h.step], F = fields[k];
    if (F) {
      const { gx, gy, left } = descend(h.x, h.y, F);
      const crowd = density[(h.y | 0) * W + (h.x | 0)];
      const jam = kAt(h.x | 0, h.y | 0) === K.BRIDGE && jams.length ? blockedAt(h.x, h.y) : null;
      if (jam && !jam.us) { jam.us = true; const m = S.members.length ? pick(S.members).i : -1; if (m >= 0) say(m, pick(lines('studio.students.carry').length ? lines('studio.students.carry') : LINES.student), 2.6); }
      const sp = 1.6 * P.speed * (season === 'nov' ? 0.9 : 1) * (crowd > 4 ? 4 / crowd : 1) * (kAt(h.x | 0, h.y | 0) === K.BRIDGE ? (jam ? 0.4 : 0.75) : 1);
      const ddx = gx - h.x, ddy = gy - h.y, d = Math.hypot(ddx, ddy);
      if (d > 0.01) {
        const st = Math.min(d, sp * dt); h.x += ddx / d * st; h.y += ddy / d * st; S.done += st;
        const a = Math.atan2(ddy, ddx); let da = a - h.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); h.ang += da * Math.min(1, dt * 6);
        const [lx, ly] = h.trail[h.trail.length - 1];
        if (Math.hypot(h.x - lx, h.y - ly) >= 0.15) { h.trail.push([h.x, h.y, h.ang]); if (h.trail.length > 600) h.trail.shift(); }
      }
      if (left < 14) {
        if (k === 'arsenaleGate' && !S.events.has('gate')) { S.events.add('gate'); toast('julda', t('toast.gate'), 'blue'); }
        if (show) { h.state = 'show'; h.t = 0; S.placeAt = [h.x, h.y]; sound.play('ooh', { gain: 0.7 }); toast('aram', t(P.n >= 12 ? 'toast.crowdGathering' : 'toast.stopping', { dest: P.dest }), 'yellow'); }
        else if (h.step === P.plan.length - 1) { h.state = 'home'; h.t = 0; }
        else h.step++;
      }
      if (!S.events.has('stumble') && h.step === 1 && kAt(h.x | 0, h.y | 0) === K.BRIDGE && crowd > 1 && P.n > 1) {
        S.events.add('stumble'); const m = S.members[Math.min(2, S.members.length - 1)]; say(m.i, t('say.whoa'), 2.5, 'red');
        // Half the time the unit survives the stumble; otherwise it cracks and goes in the skip.
        if (!P.cross && rnd() < 0.5) { breakOne(); toast('studio', t('toast.stumble', { name: m.name || t('who.aStudent') }), 'red'); }
      }
      if (!S.events.has('toilet') && S.t > 22 && P.n > 1) { S.events.add('toilet'); const m = S.members.find(q => !q.carry && CARRIERS.includes(q.name)) || S.members[S.members.length - 1]; tick(-1.5, t('tick.toilet', { name: m.name || t('who.student') })); say(m.i, t('say.toilet'), 3); }
    }
  }
  // Without a permit, a vigile who sees the walk in a busy place, or showing anywhere, stops it.
  if (S.walk && !S.walk.permitted && !S.events.has('held') && (h.state === 'show' || (h.state === 'walk' && inHotspot(h.x, h.y)))) {
    for (const v of S.vigili) {
      if (Math.hypot(A.x[v] - h.x, A.y[v] - h.y) > 7 * play(hz, 'vigili') || rnd() > dt * 0.9 * play(hz, 'vigili')) continue;
      S.events.add('held'); h.state = 'held'; h.t = 0; S.placeAt = S.placeAt || [h.x, h.y];
      say(v, pick(LINES.vigili), 3, 'blue');
      toast('vigili', t('toast.heldPermit', { dest: P.dest }), 'ink');
      fined(RULES.fine, 'tick.finePermit');
      break;
    }
  }
  if (h.state === 'show') {
    h.t += dt;
    // A big crowd in a busy place looks like a demonstration.
    if (PA && S.crowd >= PA && !S.events.has('crowdcard')) {
      S.events.add('crowdcard');
      showCard({
        kicker: t('card.decide'), title: t('card.crowd.title'), tone: '#ffe800',
        body: t('card.crowd.body', { crowd: S.crowd, name: P.name, dest: P.dest }),
        art: g => { g.fillStyle = 'rgba(29,26,23,.06)'; g.fillRect(0, 0, 280, 96); for (let k = 0; k < 60; k++) { g.fillStyle = ['#ff48b0', '#ffe800', '#00a99d', '#0078bf', '#e8312f'][k % 5]; g.beginPath(); g.arc(140 + Math.cos(k * 2.4) * (12 + k * 0.9), 48 + Math.sin(k * 2.4) * (8 + k * 0.5), 3, 0, 7); g.fill(); } g.fillStyle = '#e8312f'; g.fillRect(132, 40, 16, 16); },
        actions: [[t('card.crowd.keep'), () => { S.choice = 'keep'; }], [t('card.crowd.split'), () => { S.choice = 'split'; h.t = 999; S.buzz -= (S.buzz - S.walk.snap.buzz) * 0.5; toast('aram', t('toast.split'), 'ink'); }]],
        timeout: 9,
      });
    }
    if (PA && S.events.has('crowdcard') && S.choice !== 'split') {
      // The vigili converge on the showing, wherever it is.
      const here = P.plan[h.step][0];
      if (!S.events.has('vigili')) { S.events.add('vigili'); for (const v of S.vigili) A.tgt[v] = here; }
      let near = 0;
      for (const v of S.vigili) {
        const d = Math.hypot(A.x[v] - h.x, A.y[v] - h.y);
        if (d < 2.2) near++;
        else if (d < 14) moveTo(v, h.x + Math.cos(v) * 1.6, h.y + Math.sin(v) * 1.6, dt, 1.2);
        else if (fields[here]) stepToward(v, fields[here], dt, 1.8);
        if (d < 6 && !A.bub[v]) say(v, pick(LINES.vigili), 3, 'blue');
      }
      if (near >= 2 && !S.events.has('held')) {
        S.events.add('held'); h.state = 'held'; h.t = 0;
        toast('vigili', t('toast.held', { dest: P.dest }), 'ink');
        fined(RULES.demo, 'tick.fine');
      }
    }
    // The showing ends on time, unless the crowd holds it there; three times the time and it breaks up anyway.
    if (h.state === 'show' && h.t > P.plan[h.step][1] && !R?.holds() && (!PA || S.choice === 'split' || S.events.has('held') || S.crowd < PA || h.t > P.plan[h.step][1] * 3)) { h.state = 'walk'; h.step++; S.placeAt = null; }
  } else if (h.state === 'held') {
    h.t += dt;
    for (const v of S.vigili) { const d = Math.hypot(A.x[v] - h.x, A.y[v] - h.y); if (d > 2) moveTo(v, h.x + Math.cos(v) * 1.8, h.y + Math.sin(v) * 1.8, dt); }
    if (h.t > 10) { h.state = 'walk'; h.step = P.plan.length - 1; S.placeAt = null; for (const v of S.vigili) A.tgt[v] = pick(['rialto', 'accademia', 'stradaNova', 'ferrovia']); }
  } else if (h.state === 'home') {
    h.t += dt; if (h.t > 1.5) endWalk();
  }
  // Members take their places along the trail; set down at a showing.
  S.members.forEach((m, k) => {
    const i = m.i;
    if ((h.state === 'show' || h.state === 'held') && S.placeAt && !P.cross) {
      const a = k / S.members.length * Math.PI * 2, r = 1.4 + S.members.length * 0.08;
      A.x[i] += (S.placeAt[0] + Math.cos(a) * r - A.x[i]) * Math.min(1, dt * 2); A.y[i] += (S.placeAt[1] + Math.sin(a) * r - A.y[i]) * Math.min(1, dt * 2);
      A.ang[i] = Math.atan2(S.placeAt[1] - A.y[i], S.placeAt[0] - A.x[i]); return;
    }
    const [x, y, a] = trailAt(m.d, m.lat); A.x[i] = x; A.y[i] = y; A.ang[i] = m.back ? a + Math.PI : a;
  });
  if (h.state === 'walk' && S.members.length && rnd() < dt * (season === 'aug' ? 0.12 : 0.05)) say(pick(S.members).i, season === 'aug' ? pick(LINES.hot) : pick(LINES.student), 2.5, season === 'aug' ? 'red' : 'ink');

  // Vigili patrol.
  for (const v of S.vigili) {
    if (S.events.has('vigili') && (h.state === 'show' || h.state === 'held')) continue;
    const F = fields[A.tgt[v]]; if (!F) continue;
    if (A.dwell[v] > 0) { A.dwell[v] -= dt; continue; }
    if (stepToward(v, F, dt, 0.6) < 30) { A.dwell[v] = 4 + rnd() * 6; A.tgt[v] = pick(['sanMarco', 'rialto', 'accademia', 'stradaNova', 'ferrovia']); }
  }
  { const j = S.julda, [tx, ty] = M.pois.tesa41; A.x[j] = tx + 0.5 + Math.sin(S.t * 0.7) * 0.4; A.y[j] = ty + 0.9; }

  // Pigeons: peck, and burst up when anyone comes close.
  for (const p of S.pigeons) {
    const d = density[(p.y | 0) * W + (p.x | 0)] + (nearProc(p.x, p.y) < 3 ? 3 : 0);
    if (p.fly <= 0 && d > 1 && rnd() < dt * 4) { p.fly = 1.6; const a = rnd() * 6.28; p.vx = Math.cos(a) * 3; p.vy = Math.sin(a) * 3; }
    if (p.fly > 0) { p.fly -= dt; const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt; if (walk(nx | 0, ny | 0)) { p.x = nx; p.y = ny; } }
    else if (rnd() < dt) { p.x += (rnd() - 0.5) * 0.2; p.y += (rnd() - 0.5) * 0.2; if (!walk(p.x | 0, p.y | 0)) { p.x = M.pois.sanMarco[0]; p.y = M.pois.sanMarco[1]; } }
  }

  // Tony Shafrazi visits every two or three weeks, between walks. His water taxi gets lost, Julda talks it in
  // from the phone (so nobody is on the desk), and how he finds the studio sets his mood and his gift.
  const tx = S.taxi; tx.t += dt;
  if (tx.state === 'none') { if (S.day >= S.tonyNext && !S.walk) { tx.state = 'lost'; tx.t = 0; } }
  else if (tx.state === 'lost') {
    if (tx.t > 2 && !S.events.has('taxi')) { S.events.add('taxi'); toast('julda', t('toast.taxi'), 'blue'); }
    if (tx.t > 8 && ((tx.t * 10) | 0) % 50 === 0) say(S.julda, pick(LINES.phone), 3, 'blue');
    if (tx.t > 16) { tx.state = 'in'; tx.t = 0; }
  } else if (tx.state === 'in') {
    tx.s = Math.min(1, tx.s + dt / 8);
    if (tx.s >= 1 && !S.events.has('tony')) {
      S.events.add('tony');
      const gift = S.tony >= 60 ? 2500 : S.tony >= 40 ? 1000 : 0, full = MK.onShow(S.make).length >= 2 || MK.hallScore(S.make).score >= 55;
      if (gift) { toast('tony', t('toast.tony'), 'yellow'); tick(gift, t('tick.gift'), 'yellow'); sound.play('coins', { gain: 0.8 }); }
      else toast('tony', t('toast.tonyCold'), 'ink');
      if (!full) toast('tony', t('toast.tonyBare'), 'ink');
      S.tony = clamp(S.tony + (full ? 5 : -4), 0, 100);
    }
    if (tx.s >= 1 && tx.t > 20 && !S.stolen && !S.events.has('theftRoll')) {
      S.events.add('theftRoll');
      if (rnd() < 0.35) { S.stolen = true; S.events.add('theft'); toast('studio', t('toast.theft'), 'red'); S.tony = clamp(S.tony - 4, 0, 100); }
    }
    if (tx.t > 40) { tx.state = 'none'; tx.t = 0; tx.s = 0; for (const e of ['taxi', 'tony', 'theftRoll']) S.events.delete(e); S.tonyNext = S.day + 14 + ((rnd() * 10) | 0); }
  }
  // What the studio view shows: racks fill with the stock; the barge comes up the canal as the order travels.
  const o = S.orders[0];
  S.barge = o ? clamp((S.day + clamp((S.clock - 480) / 720, 0, 1) - o.at) / Math.max(0.5, o.eta - o.at), 0, 0.999) : 1;
  flushCoins(dt);
  // The studio reads who is out: the walkers, and the works they took.
  const out = ['walk', 'show', 'held'].includes(S.head.state);
  S.away = out ? S.walkNames : new Set(); S.out = out ? new Set([preset]) : new Set();
  R?.sim(dt);
}

// ── Boats ───────────────────────────────────────────────────────────────
function lane(pts) {
  const seg = []; let len = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); len += l; }
  return { pts, seg, len, at(s) { s = ((s % (2 * len)) + 2 * len) % (2 * len); const back = s > len; if (back) s = 2 * len - s; let i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; } const a = pts[i], b = pts[i + 1], t = s / seg[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0]) + (back ? Math.PI : 0)]; } };
}
const LANES = { gc: lane(M.routes.grandCanal), giud: lane(M.routes.giudecca), bac: lane(M.routes.bacino) };
const boats = [];
for (let i = 0; i < 7; i++) boats.push({ type: 'vap', lane: 'gc', s: i / 7 * LANES.gc.len * 2, v: 2.2 });
for (let i = 0; i < 4; i++) boats.push({ type: 'vap', lane: 'giud', s: i / 4 * LANES.giud.len * 2, v: 2.6 });
for (let i = 0; i < 3; i++) boats.push({ type: 'vap', lane: 'bac', s: i / 3 * LANES.bac.len * 2, v: 2.6 });
for (let i = 0; i < 6; i++) boats.push({ type: 'taxi', lane: i % 2 ? 'gc' : 'bac', s: i * 47, v: 4 });
const hullGeo = new THREE.BoxGeometry(1, 1, 1); hullGeo.translate(0, 0.5, 0);
const hulls = dyn(hullGeo, lam('#ffffff'), boats.length + 1);
const cabins = dyn(hullGeo, lam('#ffffff'), boats.length + 1);
const BOAT = { vap: [[3.2, 0.3, 1.05], '#f3efe6', [2.1, 0.32, 0.8], '#3d3a33'], taxi: [[2.1, 0.26, 0.72], '#8a5a3b', [0.9, 0.26, 0.56], '#f3eee2'] };

// ── Gondolas ────────────────────────────────────────────────────────────
// A black hull rising to both ends, the silver ferro at the prow, a red seat, and the gondolier at the
// stern in a straw hat, rowing. They wander the rii (routes walked along the canal cells, passing under
// the bridges) and the Grand Canal; others lie moored under blue covers by striped paline.
const GL = 2.2, GW = 0.36;                      // drawn about 1.6× life size, like the people
const gondolaGeo = (() => {
  const N = 18, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N - 0.5, a = Math.abs(u) * 2;
    const hw = 0.5 * Math.sqrt(Math.max(0, 1 - Math.pow(a, 2.4))), top = 0.32 + 0.68 * Math.pow(a, 5), lean = u > 0 ? 0.04 * a : 0;
    pos.push(u, 0, -hw * 0.55 + lean, u, top, -hw + lean, u, top, hw + lean, u, 0, hw * 0.55 + lean);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) {
    const a = i * 4 + j, b = i * 4 + (j + 1) % 4, c = a + 4, d = b + 4;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
})();
const rioLanes = (() => {
  // Walk along canal cells (and under bridges), keeping straight where it can; smooth the turns.
  let sd = 41; const out = [], used = new Uint8Array(W * H), rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const ok = (x, y) => kAt(x, y) === K.CANAL || kAt(x, y) === K.BRIDGE;
  const cells = []; for (let i = 0; i < T.length; i++) if (T[i] === K.CANAL) cells.push(i);
  for (let tries = 0; tries < 900 && out.length < 46; tries++) {
    const i0 = cells[(rnd() * cells.length) | 0]; if (used[i0]) continue;
    let x = i0 % W, y = (i0 / W) | 0, dir = (rnd() * 4) | 0;
    const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], pts = [[x + 0.5, y + 0.5]], seen = new Set([i0]);
    for (let st = 0; st < 220; st++) {
      const order = [dir, (dir + 1) % 4, (dir + 3) % 4].sort((a, b) => (a === dir ? -0.7 : 0) + rnd() - ((b === dir ? -0.7 : 0) + rnd()));
      let moved = false;
      for (const d of order) {
        const nx = x + D[d][0], ny = y + D[d][1], j = ny * W + nx;
        if (!ok(nx, ny) || seen.has(j) || (kAt(nx, ny) === K.BRIDGE && !ok(nx + D[d][0], ny + D[d][1]))) continue;
        x = nx; y = ny; dir = d; seen.add(j); pts.push([x + 0.5, y + 0.5]); moved = true; break;
      }
      if (!moved) break;
    }
    if (pts.length < 30) continue;
    for (const j of seen) used[j] = 1;
    let p = pts;
    for (let it = 0; it < 3; it++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } q.push(p[p.length - 1]); p = q; }
    out.push(lane(p));
  }
  return out;
})();
const gondolas = [];
rioLanes.forEach((l, i) => { for (let k = 0; k < (l.len > 90 ? 2 : 1); k++) gondolas.push({ lane: l, s: hash(i, k + 3) * l.len * 2, v: 0.32 + hash(i, k + 5) * 0.2, ph: hash(i, k) * 6.28 }); });
for (let i = 0; i < 12; i++) gondolas.push({ lane: LANES.gc, s: (0.5 + i * 0.04) * LANES.gc.len * (i % 2 ? 1 : 1.6), v: 0.45, ph: i });
const gDyn = {
  hull: dyn(gondolaGeo, Object.assign(lam('#17161a'), { side: THREE.DoubleSide }), gondolas.length),
  ferro: dyn(unit, lam('#e9e6df'), gondolas.length),
  seat: dyn(unit, lam('#a8322a'), gondolas.length),
  body: dyn(unit, lam('#f4f1ea'), gondolas.length),
  stripe: dyn(unit, lam('#24345e'), gondolas.length),
  hat: dyn(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 12), lam('#e2c46e'), gondolas.length),
  band: dyn(new THREE.CylinderGeometry(0.105, 0.105, 0.06, 10), lam('#a8322a'), gondolas.length),
  oar: dyn(unit, lam('#9a7a55'), gondolas.length),
};
const gQ = new THREE.Quaternion(), gE = new THREE.Euler();
function drawGondolas(dt, time) {
  let n = 0;
  const part = (mesh, x, y, z, a, sx, sy, sz, lx = 0, lz = 0, roll = 0) => {
    // (lx, lz): offset along and across the hull.
    const c = Math.cos(a), s = Math.sin(a);
    gE.set(roll, -a, 0, 'YXZ'); gQ.setFromEuler(gE);
    mesh.setMatrixAt(n, m4.compose(p3.set(x + c * lx - s * lz, y, z + s * lx + c * lz), gQ, s3.set(sx, sy, sz)));
  };
  for (const g of gondolas) {
    g.s += g.v * dt;
    const [x, z, a] = g.lane.at(g.s);
    const under = kAt(x | 0, z | 0) === K.BRIDGE, y = under ? -1.2 : 0;     // slipping under a bridge
    const stroke = Math.sin(time * 1.6 + g.ph);
    part(gDyn.hull, x, y - 0.04, z, a, GL, 0.34, GW);
    part(gDyn.ferro, x, y + 0.22, z, a, 0.05, 0.26, 0.1, GL * 0.47);
    part(gDyn.seat, x, y + 0.08, z, a, 0.36, 0.08, 0.24, 0.05);
    part(gDyn.body, x, y + 0.27, z, a, 0.14, 0.28, 0.2, -GL * 0.37);
    part(gDyn.stripe, x, y + 0.3, z, a, 0.145, 0.05, 0.205, -GL * 0.37);
    part(gDyn.band, x, y + 0.45, z, a, 1, 1, 1, -GL * 0.37);
    part(gDyn.hat, x, y + 0.48, z, a, 1, 1, 1, -GL * 0.37);
    part(gDyn.oar, x, y + 0.2, z, a + 0.25 * stroke, 0.9, 0.035, 0.05, -GL * 0.3 + 0.1 * stroke, 0.26, 0.35);
    n++;
  }
  for (const m of Object.values(gDyn)) { m.count = n; m.instanceMatrix.needsUpdate = true; }
}
// Moored: along the fondamente, bows to the quay at the Molo of San Marco, covered in blue canvas.
{
  const moored = [], covers = [], ferri = [], paline = [];
  const near = (x, y, r) => Math.hypot(x - M.pois.sanMarco[0], y - M.pois.sanMarco[1]) < r;
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const k = kAt(x, y); if (k > K.CANAL) continue;
    const landN = walk(x, y - 1), landS = walk(x, y + 1), landW = walk(x - 1, y), landE = walk(x + 1, y);
    if ((landN ? 1 : 0) + (landS ? 1 : 0) + (landW ? 1 : 0) + (landE ? 1 : 0) !== 1) continue;
    const molo = near(x, y, 14) && k === K.LAGOON;
    if (!molo && (k !== K.CANAL || hash(x * 7, y) > 0.045)) continue;
    if (molo && hash(x, y * 3) > 0.7) continue;
    const toLand = landN ? -Math.PI / 2 : landS ? Math.PI / 2 : landW ? Math.PI : 0;
    const n = molo ? 3 : 1 + ((hash(x, y) * 2) | 0);
    for (let i = 0; i < n; i++) {
      const across = (i - (n - 1) / 2) * (molo ? 0.42 : 0.4), c = Math.cos(toLand), s = Math.sin(toLand);
      // Molo: bows to the quay. Fondamenta: alongside it, tied up in a row.
      const a = molo ? toLand + Math.PI : toLand + Math.PI / 2;
      const cx = x + 0.5 + (molo ? -c * 0.55 - s * across : c * (0.22 - i * 0.4)), cz = y + 0.5 + (molo ? -s * 0.55 + c * across : s * (0.22 - i * 0.4));
      const along = molo ? 0 : across * 2.6;
      const px = cx + Math.cos(a) * along, pz = cz + Math.sin(a) * along;
      moored.push([px, -0.04, pz, GL, 0.34, GW, -a]);
      ferri.push([px + Math.cos(a) * GL * 0.47, 0.22, pz + Math.sin(a) * GL * 0.47, 0.05, 0.26, 0.1, -a]);
      if (hash(x + i, y) < 0.55) covers.push([px, 0.1, pz, GL * 0.62, 0.06, GW * 0.8, -a]);
      if (molo || i === 0) {
        const bx = px - Math.cos(a) * GL * 0.55 + Math.sin(a) * 0.25, bz = pz - Math.sin(a) * GL * 0.55 - Math.cos(a) * 0.25, col = hash(x, y + 9) < 0.5 ? '#0078bf' : '#e8312f';
        for (let b = 0; b < 4; b++) paline.push([bx, 0.15 + b * 0.3, bz, 0.06, 0.3, 0.06, 0, b % 2 ? '#f4f1ea' : col]);
        paline.push([bx, 1.25, bz, 0.075, 0.08, 0.075, 0, '#d9b35a']);
      }
    }
  }
  const black = lam('#17161a'); black.side = THREE.DoubleSide;
  scatter(gondolaGeo, black, moored);
  scatter(new THREE.BoxGeometry(1, 1, 1), lam('#2b6cc4'), covers);
  scatter(new THREE.BoxGeometry(1, 1, 1), lam('#e9e6df'), ferri);
  scatter(new THREE.CylinderGeometry(0.5, 0.5, 1, 6), lam('#ffffff'), paline);
}
const lostAt = (() => {
  const [gx, gy] = M.routes.galeazze ? M.routes.galeazze[0] : [477, 152];
  for (let r = 6; r < 40; r++) for (let a = 0; a < 6.28; a += 0.4) {
    const x = gx + Math.cos(a) * r, y = gy - 4 + Math.sin(a) * r;
    let ok = true; for (let b = 0; b < 6.28; b += 0.5) if (!water((x + Math.cos(b) * 4) | 0, (y + Math.sin(b) * 4) | 0)) { ok = false; break; }
    if (ok) return [x, y];
  }
  return [gx, gy - 12];
})();
const tonyLane = lane([lostAt, ...(M.routes.galeazze || [])]);
function taxiPos() {
  const tx = S.taxi;
  if (tx.state === 'lost') { const a = S.t * 0.35; return [lostAt[0] + Math.cos(a) * 3.5, lostAt[1] + Math.sin(a) * 3.5, a + Math.PI / 2]; }
  return tonyLane.at(Math.min(tx.s, 0.999) * tonyLane.len);
}

// ── Camera and input ────────────────────────────────────────────────────
function viewSize() { const r = stage.getBoundingClientRect(); return [r.width, r.height]; }
let pointers = new Map(), pinch0 = 0, h0 = 0, dragged = 0;
glCanvas.addEventListener('pointerdown', e => { glCanvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); dragged = 0; if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); h0 = view === 'city' ? cam.th : studio.zoom; } });
glCanvas.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) return;
  const [px, py] = pointers.get(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0) { if (view === 'city') cam.th = clampH(h0 * pinch0 / d); else studio.setZoom(h0 * pinch0 / d); } return; }
  const dx = e.clientX - px, dy = e.clientY - py; dragged += Math.abs(dx) + Math.abs(dy);
  if (view === 'studio') { studio.pan(dx, dy, viewSize()[1]); return; }
  if (dragged > 3 && camMode !== 'free') setCam('free');
  const wpp = 2 * cam.h * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / viewSize()[1];
  cam.tx -= dx * wpp; cam.tz -= dy * wpp; cam.x = cam.tx; cam.z = cam.tz;
});
const endPointer = e => {
  pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = 0;
  // In the studio, a tap on a pin opens its station (or the work, or the review); elsewhere closes it.
  if (view === 'studio' && dragged < 4) {
    const r = stage.getBoundingClientRect(), id = studio.pick(e.clientX - r.left, e.clientY - r.top);
    if (id === 'place:panama') { const e = PV?.byId('panama'); if (e && $('card').hidden) openPavilion(e); }
    else if (id) tesa.openStation(id); else if (tesa.selected) tesa.closeStation();
    return;
  }
  // A tap on Tesa 41 goes inside.
  if (view === 'city' && dragged < 4) {
    const r = stage.getBoundingClientRect(), [vw, vh] = viewSize(), [sx, sy] = toScreen(tesaMesh.cx, tesaMesh.cy, 1.5, vw, vh);
    if (atlas.on && PV) { if ($('card').hidden) atlasTap(e.clientX - r.left, e.clientY - r.top, vw, vh); }
    else if (Math.hypot(e.clientX - r.left - sx, e.clientY - r.top - sy) < Math.max(28, 240 / cam.h * 6)) setView('studio');
    else if (PV && $('card').hidden) {
      const tx = e.clientX - r.left, ty = e.clientY - r.top;
      let best = null, bd = Math.max(22, 240 / cam.h * 4);
      for (const p of PV.all) { const [px, py, pz] = toScreen(p.at[0], p.at[1], 0.8, vw, vh); const d = Math.hypot(px - tx, py - ty); if (pz < 1 && d < bd) { bd = d; best = p; } }
      if (best) openPavilion(best);
      // Far out, a crew's tag or its streets open the crew's card.
      else if (cam.h > 150) {
        const hit = crewHits.find(({ r }) => tx > r[0] && tx < r[2] && ty > r[1] && ty < r[3]), at = hit ? null : fromScreen(tx, ty, vw, vh);
        const z = hit ? hit.z : at && crewAt(at[0], at[1]);
        if (z && CREW_SFX[z]) crewCard(z);
      }
    }
  }
};
glCanvas.addEventListener('pointerup', endPointer); glCanvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); });
glCanvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (view === 'studio') { studio.setZoom(studio.zoom * Math.exp(e.deltaY * 0.0012)); return; }
  cam.th = clampH(cam.th * Math.exp(e.deltaY * 0.0012)); if (camMode === 'island') setCam('free');
}, { passive: false });
glCanvas.addEventListener('keydown', e => {
  if (view === 'studio') { if (e.key === 'Escape') { if (tesa.selected) tesa.closeStation(); else setView('city'); } return; }
  if (e.key === 'p' || e.key === 'P') { setAtlas(!atlas.on); return; }
  if (e.key === 'Escape' && atlas.on) { setAtlas(false); return; }
  const step = cam.h * 0.08, map = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step], a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step] };
  if (map[e.key]) { e.preventDefault(); if (camMode !== 'free') setCam('free'); cam.tx += map[e.key][0]; cam.tz += map[e.key][1]; }
  if (e.key === '+' || e.key === '=') cam.th = clampH(cam.th * 0.85);
  if (e.key === '-') cam.th = clampH(cam.th * 1.18);
});
const clampH = h => Math.max(9, Math.min(560, h));
function setCam(mode) {
  if (view !== 'city') setView('city');
  camMode = mode;
  ['follow', 'free', 'island'].forEach(m => $('cam-' + m).setAttribute('aria-pressed', String(m === mode)));
  if (mode === 'island') { cam.tx = W / 2; cam.tz = H / 2 + 6; const [vw, vh] = viewSize(); const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); cam.th = clampH(Math.max(H / (2 * t), W / (2 * t * (vw / vh))) * 1.02); }
  if (mode === 'free') { cam.tx = cam.x; cam.tz = cam.z; }
}
function setView(v) {
  if (v !== 'city' && atlas.on) setAtlas(false);
  view = v;
  if (v !== 'studio') { tesa.closeStation(); if (tesa.board) tesa.closeBoard(); }
  $('view-city').setAttribute('aria-pressed', String(v === 'city')); $('view-studio').setAttribute('aria-pressed', String(v === 'studio'));
  stage.dataset.view = v;
  // The first time in: our own wall text, and what we really think of it.
  if (v === 'studio' && S && !S.over && !S.events.has('wall')) {
    S.events.add('wall');
    queueCard({ kicker: t('card.wall.kicker'), title: t('card.wall.title'), tone: '#e8312f', body: [[t('pv.said'), t('ours.said')], [t('pv.aside'), t('ours.aside')]], actions: [[t('card.ok')]] });
    queueCard({ kicker: t('tesa.intro.kicker'), title: t('tesa.intro.title'), tone: '#ff48b0', body: t('tesa.intro.body'), art: artWork('flag'), actions: [[t('tesa.act.openQueue'), () => tesa.openOrders()], [t('card.ok')]] });
  }
}
$('cam-follow').onclick = () => { if (atlas.on) setAtlas(false); setCam('follow'); };
$('cam-free').onclick = () => setCam('free');
$('cam-island').onclick = () => setCam('island');
$('view-city').onclick = () => setView('city');
$('view-studio').onclick = () => setView('studio');
ROOT.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => { speed = +b.dataset.speed; ROOT.querySelectorAll('[data-speed]').forEach(o => o.setAttribute('aria-pressed', String(o === b))); });
mini.addEventListener('click', e => { const r = mini.getBoundingClientRect(); setCam('free'); cam.tx = (e.clientX - r.left) / r.width * W; cam.tz = (e.clientY - r.top) / r.height * H; });

// ── Minimap ─────────────────────────────────────────────────────────────
const miniBase = document.createElement('canvas'); miniBase.width = W; miniBase.height = H;
{
  // The turf, flat, as on the city map: water blue, every crew's streets in its ink, the Biennale pink.
  const g = miniBase.getContext('2d'), img = g.createImageData(W, H), rgb = h => { const c = C(h); return [c.r * 255, c.g * 255, c.b * 255]; };
  const BLUE = rgb(INK.blue), LAG = rgb('#6aa8d6'), Z = CREW.map(z => rgb(TURF_INK[z] || TURF_INK.none));
  for (let i = 0; i < T.length; i++) { const x = i % W, y = (i / W) | 0, k = T[i]; img.data.set([...(k === K.LAGOON ? LAG : k === K.CANAL ? BLUE : Z[zoneAt(x, y)]), 255], i * 4); }
  g.putImageData(img, 0, 0);
}
function drawMini() {
  mctx.drawImage(miniBase, 0, 0, mini.width, mini.height);
  const sx = mini.width / W, sy = mini.height / H, [vw, vh] = viewSize(), t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  if (S.route) { mctx.strokeStyle = INK.pink; mctx.lineWidth = 2; mctx.setLineDash([3, 2]); mctx.beginPath(); S.route.pts.forEach(([x, y], k) => k ? mctx.lineTo(x * sx, y * sy) : mctx.moveTo(x * sx, y * sy)); mctx.stroke(); mctx.setLineDash([]); }
  const hh = cam.h * t, hw = hh * vw / vh;
  mctx.strokeStyle = INK.key; mctx.lineWidth = 2; mctx.strokeRect((cam.x - hw) * sx, (cam.z - hh) * sy, 2 * hw * sx, 2 * hh * sy);
  mctx.fillStyle = INK.key; mctx.fillRect(S.head.x * sx - 4, S.head.y * sy - 4, 8, 8); mctx.fillStyle = INK.pink; mctx.fillRect(S.head.x * sx - 3, S.head.y * sy - 3, 6, 6);
}

// ── Draw ────────────────────────────────────────────────────────────────
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), tmpC = new THREE.Color();
const STUDENT = C('#1d1a17'), VIGILE = C('#0078bf'), CAP = C('#f3eee2'), INSIDER = C('#1d1a17');
const NAMED = { Julda: C('#0078bf'), Zadik: C('#3d3a33'), Aram: C('#5a544a'), Bibiana: C('#1d1a17') };
const NAMED_HAIR = { Julda: C('#5a3d2b'), Zadik: C('#f1ece2'), Aram: C('#1d1a17'), Bibiana: C('#7a5a3a') };
function drawAgents(time) {
  const cfg = SEASONS[season];
  let u = 0, pr = 0;
  const prop = (x, y, z, sx, sy, sz, a, color) => { q4.setFromAxisAngle(up, -a); props.setMatrixAt(pr, m4.compose(p3.set(x, y, z), q4, s3.set(sx, sy, sz))); props.setColorAt(pr, tmpC.set(color)); pr++; };
  for (let i = 0; i < A.n; i++) {
    const k = A.kind[i], ty = A.type[i], a = A.ang[i], ca = Math.cos(a), sa = Math.sin(a);
    if (k === 5) { m4.makeScale(0, 0, 0); bodies.setMatrixAt(i, m4); heads.setMatrixAt(i, m4); shadows.setMatrixAt(i, m4); continue; }
    const moving = k === 0 ? A.dwell[i] <= 0 && A.watch[i] <= 0 : true;
    const bob = moving ? Math.sin(time * 9 + A.phase[i]) * 0.05 : 0;
    q4.setFromAxisAngle(up, -a);
    bodies.setMatrixAt(i, m4.compose(p3.set(A.x[i], 0.22, A.y[i]), q4, s3.set(1 + bob, 1, 1 - bob)));
    bodies.setColorAt(i, k === 0 ? (A.shirt[i] === 99 ? INSIDER : SHIRTS[A.shirt[i] % SHIRTS.length]) : k === 1 ? STUDENT : k === 2 ? VIGILE : k === 4 ? A.col[i] || STUDENT : NAMED[A.name[i]] || STUDENT);
    heads.setMatrixAt(i, m4.compose(p3.set(A.x[i] + ca * 0.04, 0.42, A.y[i] + sa * 0.04), q4, s3.set(1, 1, 1)));
    heads.setColorAt(i, k === 2 ? CAP : k === 3 ? NAMED_HAIR[A.name[i]] || HAIR[0] : k === 4 ? HAIR[A.hair[i] % HAIR.length] : A.type[i] === 6 ? C('#d8d4cc') : HAIR[A.hair[i]]);
    shadows.setMatrixAt(i, m4.compose(p3.set(A.x[i] + 0.12, 0.02, A.y[i] + 0.12), q4.identity(), s3.set(1, 1, 1)));
    if (cfg.rain && k === 0 && (i % 3) !== 0 && ty !== 1) {
      umbs.setMatrixAt(u, m4.compose(p3.set(A.x[i], 0.78, A.y[i]), q4.setFromAxisAngle(up, -a), s3.set(1, 1, 1))); umbs.setColorAt(u, UMB[A.shirt[i] % UMB.length]); u++;
    }
    // What they carry: a guide's flag on a pole, a selfie stick, a suitcase, a shopping trolley.
    if (ty === 1) { prop(A.x[i] + ca * 0.2, 0.95, A.y[i] + sa * 0.2, 0.04, 1.3, 0.04, a, '#5a544a'); prop(A.x[i] + ca * 0.2 + 0.18, 1.5, A.y[i] + sa * 0.2, 0.36, 0.24, 0.03, 0, FLAGS[i % FLAGS.length]); }
    else if (ty === 3) { prop(A.x[i] + ca * 0.45, 0.62, A.y[i] + sa * 0.45, 0.6, 0.03, 0.03, a, '#5a544a'); prop(A.x[i] + ca * 0.76, 0.66, A.y[i] + sa * 0.76, 0.06, 0.14, 0.1, a, '#1d1a17'); }
    else if (ty === 4) prop(A.x[i] - ca * 0.42, 0.16, A.y[i] - sa * 0.42, 0.26, 0.3, 0.34, a, ['#0078bf', '#e8312f', '#1d1a17', '#ffe800'][i % 4]);
    else if (ty === 6) prop(A.x[i] + ca * 0.42, 0.18, A.y[i] + sa * 0.42, 0.26, 0.34, 0.26, a, '#3d5a4a');
    else if (k === 2) prop(A.x[i], 0.5, A.y[i], 0.34, 0.04, 0.34, a, '#f3eee2');
    else if (A.carry[i]) prop(A.x[i] + ca * 0.1, 0.78, A.y[i] + sa * 0.1, 0.5, 0.44, 0.5, a, A.carry[i]);   // a rival's work, on its walk
    else if (A.name[i] === 'Bibiana') prop(A.x[i] + ca * 0.3, 0.55, A.y[i] + sa * 0.3, 0.22, 0.14, 0.14, a, '#1d1a17');
  }
  bodies.count = heads.count = shadows.count = A.n; umbs.count = u;
  // The works: on frames on the carriers' backs, set down at a showing, or the Cross's beam.
  const P = PRESETS[preset];
  let w = 0;
  if (P.cross) {
    for (const L of S.loose) {
      const [x, y, a] = trailAt(L.d, L.lat);
      q4.setFromAxisAngle(up, -a);
      const raised = S.head.state === 'show' || S.head.state === 'held';
      works.setMatrixAt(w, m4.compose(p3.set(x, raised ? 0.3 : 0.78, y), q4, s3.set(...L.size))); works.setColorAt(w, tmpC.set(L.color)); w++;
    }
  } else {
    S.members.forEach((m, k) => {
      if (!m.carry) return;
      const i = m.i, a = A.ang[i];
      if (S.placeAt && (S.head.state === 'show' || S.head.state === 'held')) {
        const cols = Math.ceil(Math.sqrt(P.n)), gx = k % cols, gy = (k / cols) | 0;
        const x = S.placeAt[0] + (gx - (cols - 1) / 2) * 0.95, y = S.placeAt[1] + (gy - (cols - 1) / 2) * 0.95;
        works.setMatrixAt(w, m4.compose(p3.set(x, m.size * 0.7, y), q4.identity(), s3.set(m.size * 0.9, m.size * 1.4, m.size * 0.9)));
      } else {
        q4.setFromAxisAngle(up, -a);
        works.setMatrixAt(w, m4.compose(p3.set(A.x[i] - Math.cos(a) * 0.34, 0.7, A.y[i] - Math.sin(a) * 0.34), q4, s3.set(m.size * 0.7, m.size * 1.2, m.size * 1.1)));
        prop(A.x[i] - Math.cos(a) * 0.2, 0.45, A.y[i] - Math.sin(a) * 0.2, 0.06, 0.5, m.size * 1.1, a, '#1d1a17'); // the frame
        if (m.band) prop(A.x[i] - Math.cos(a) * 0.34, 0.7 - m.size * 0.55, A.y[i] - Math.sin(a) * 0.34, m.size * 0.72, m.size * 0.14, m.size * 1.12, a, m.band); // Carrying's green foot
      }
      works.setColorAt(w, tmpC.set(m.color)); w++;
    });
  }
  works.count = w; props.count = pr;
  let pg = 0;
  for (const p of S.pigeons) { pigeons.setMatrixAt(pg, m4.compose(p3.set(p.x, p.fly > 0 ? 0.6 + Math.sin(p.fly * 3) * 0.3 : 0.05, p.y), q4.setFromAxisAngle(up, p.vx), s3.set(1, 1, 1))); pg++; }
  pigeons.count = pg;
  [bodies, heads, umbs, works, props, shadows, pigeons].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
}
function drawBoats(dt) {
  let i = 0;
  const put = (x, y, a, type) => {
    const [hs, hc, cs, cc] = BOAT[type];
    q4.setFromAxisAngle(up, -a);
    hulls.setMatrixAt(i, m4.compose(p3.set(x, 0, y), q4, s3.set(...hs))); hulls.setColorAt(i, tmpC.set(hc));
    const off = type === 'gon' ? -0.8 : -0.25;
    cabins.setMatrixAt(i, m4.compose(p3.set(x + Math.cos(a) * off, hs[1], y + Math.sin(a) * off), q4, s3.set(...cs))); cabins.setColorAt(i, tmpC.set(cc));
    i++;
  };
  for (const b of boats) { b.s += b.v * dt; const [x, y, a] = LANES[b.lane].at(b.s); put(x, y, a, b.type); }
  if (S.taxi.state !== 'none') { const [x, y, a] = taxiPos(); put(x, y, a, 'taxi'); }
  hulls.count = cabins.count = i;
  hulls.instanceMatrix.needsUpdate = cabins.instanceMatrix.needsUpdate = true;
  hulls.instanceColor.needsUpdate = cabins.instanceColor.needsUpdate = true;
}

// Overlay: the planned route, bubbles, place names, rain.
const v3 = new THREE.Vector3();
function toScreen(x, y, z, vw, vh, cam3 = camera) { v3.set(x, z, y).project(cam3); return [(v3.x + 1) / 2 * vw, (1 - v3.y) / 2 * vh, v3.z]; }
// The overlay is printed too: speech in Shantell on paper with a key outline and a shadow in the speaker's ink
// (speech is the only round shape); place names in stencil on paper tabs; ours on the pink one.
const F_SPEAK = '600 14px "Shantell Sans", "Noto Sans Armenian", sans-serif', F_SUB = '500 11.5px "Shantell Sans", "Noto Sans Armenian", sans-serif';
const F_LABEL = n => `900 ${n}px "Big Shoulders Stencil", "Noto Sans Armenian", sans-serif`;
const TONE = { ink: INK.key, blue: INK.blue, red: INK.red, pink: INK.pink, yellow: INK.yellow, teal: INK.teal };
function speech(bx, by, w, h, x, y, tone) {
  const sh = TONE[tone] || INK.key;
  ctx.lineJoin = 'round';
  // the printed shadow, then the paper, then the key; the tail points down at the speaker
  const shape = (ox, oy) => { ctx.beginPath(); ctx.roundRect(bx + ox, by + oy, w, h, 11); ctx.moveTo(x - 7 + ox, by + h + oy - 1); ctx.lineTo(x + ox, y - 5 + oy); ctx.lineTo(x + 5 + ox, by + h + oy - 1); };
  shape(3, 3); ctx.fillStyle = sh; ctx.fill();
  shape(0, 0); ctx.fillStyle = INK.paper; ctx.fill(); ctx.strokeStyle = INK.key; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = INK.paper; ctx.fillRect(x - 5.5, by + h - 2.5, 9.5, 3.5);   // open the tail into the bubble
}
function bubble(x, y, text, tone, sub) {
  ctx.font = F_SPEAK;
  const isMark = text === 'Ա';
  // A Venetian's line: the dialect, and the subtitle under it, smaller.
  if (sub) {
    const w1 = ctx.measureText(text).width; ctx.font = F_SUB; const w2 = ctx.measureText(sub).width;
    const w = Math.min(300, Math.max(w1, w2) + 20), h = 42, bx = Math.round(x - 12), by = Math.round(y - h - 16);
    speech(bx, by, w, h, x, y, tone);
    ctx.font = F_SPEAK; ctx.fillStyle = INK.key; ctx.fillText(text, bx + 10, by + 17, w - 16);
    ctx.font = F_SUB; ctx.fillStyle = '#4d473e'; ctx.fillText(sub, bx + 10, by + 33, w - 16);
    ctx.font = F_SPEAK;
    return;
  }
  // A long line (a pavilion's) wraps onto up to three lines.
  const rows = [];
  if (!isMark && ctx.measureText(text).width > 212) { let cur = ''; for (const word of text.split(' ')) { const tr = cur ? cur + ' ' + word : word; if (ctx.measureText(tr).width > 212 && cur) { rows.push(cur); cur = word; } else cur = tr; } rows.push(cur); }
  if (rows.length > 1) {
    const lines3 = rows.slice(0, 3), w = Math.max(...lines3.map(r => ctx.measureText(r).width)) + 20, h = 9 + 17 * lines3.length;
    const bx = Math.round(x - 12), by = Math.round(y - h - 16);
    speech(bx, by, w, h, x, y, tone);
    ctx.fillStyle = INK.key; lines3.forEach((r, k) => ctx.fillText(r, bx + 10, by + 18 + k * 17));
    return;
  }
  const w = isMark ? 28 : Math.min(240, ctx.measureText(text).width + 20 + (tone === 'yellow' ? 12 : 0)), h = 26;
  const bx = Math.round(x - 12), by = Math.round(y - h - 16);
  speech(bx, by, w, h, x, y, tone);
  if (tone === 'yellow') { ctx.fillStyle = INK.yellow; ctx.fillRect(bx + 7, by + 8, 9, 9); ctx.strokeStyle = INK.key; ctx.lineWidth = 1.5; ctx.strokeRect(bx + 7, by + 8, 9, 9); ctx.fillStyle = INK.key; ctx.fillText(text, bx + 21, by + 18, w - 26); return; }
  ctx.fillStyle = INK.key; ctx.fillText(text, bx + 10, by + 18, w - 16);
}
// A tab: stencil capitals (Armenian keeps its case, condensed) on paper or ink, a key outline, a printed shadow.
function tab(x, y, text, { size = 13, fill = INK.paper, ink = INK.key, shadow = null, align = 'center' } = {}) {
  const hy = locale() === 'hy', s = hy ? text : text.toUpperCase();
  ctx.font = F_LABEL(size); if (hy) ctx.fontStretch = 'condensed';
  const w = ctx.measureText(s).width + size * 0.7, h = size + 6, bx = Math.round(align === 'center' ? x - w / 2 : x), by = Math.round(y - h + 3);
  if (shadow) { ctx.fillStyle = shadow; ctx.fillRect(bx + 3, by + 3, w, h); }
  ctx.fillStyle = fill; ctx.fillRect(bx, by, w, h); ctx.strokeStyle = INK.key; ctx.lineWidth = 2; ctx.strokeRect(bx, by, w, h);
  ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.fillText(s, bx + size * 0.35, by + h - 4.5);
  if (hy) ctx.fontStretch = 'normal';
  return [bx, by, bx + w, by + h];
}
function label(x, y, text, big) {
  return big ? tab(x, y, text, { size: 16, fill: INK.pink, shadow: INK.key }) : tab(x, y, text, { size: 12 });
}
// The crews' tags, far out: the turf in stencil on a key tab, the crew's name shouted on its own ink.
// Where a tag sits, where the baked anchor is under something: Castello clear of the Tesa, the Lanyards out on
// the water off the Giardini.
// The Biennale's two sub-gangs each have a tag: the Old Guard out on the water off the Giardini, the Upstarts
// on the Arsenale's basin.
const CREW_AT = { castello: [372, 196], giardini: [520, 336], arsenale: [470, 232] };
const CREW_TILT = { cannaregio: -3, santacroce: 2, sanpolo: -2, sanmarco: 3, dorsoduro: -3, giudecca: 2, castello: -4, giardini: 3, arsenale: -2 };
const crewHits = [];                                 // where the tags were printed this frame, for taps
function crewTags(vw, vh) {
  // Smaller the further out; a tag that would land on one already printed slides down (or up) out of its way.
  const k = Math.max(0.78, Math.min(1, vw / 1100) * Math.min(1, 300 / cam.h)), drawn = [];
  crewHits.length = 0;
  const { biennale, ...anchors } = TURF.anchors;
  for (const [z, at] of Object.entries({ ...anchors, ...CREW_AT })) {
    let [sx, sy, sz] = toScreen(at[0], at[1], 0, vw, vh);
    if (sz >= 1 || sx < -120 || sx > vw + 120 || sy < -40 || sy > vh + 40) continue;
    const ink = TURF_INK[z], dark = ['castello', 'dorsoduro'].includes(z), hy = locale() === 'hy';
    const name = t(`crew.${z}.name`), turf = t(`crew.${z}.turf`);
    ctx.font = hy ? '900 22px "Noto Sans Armenian", sans-serif' : '400 22px "Rubik Dirt", sans-serif'; if (hy) ctx.fontStretch = 'condensed';
    const nm = hy ? name : name.toUpperCase(), w = ctx.measureText(nm).width + 18;
    if (hy) ctx.fontStretch = 'normal';
    const box = dy => [sx - w * k / 2, sy + dy - 18 * k, sx + w * k / 2, sy + dy + 36 * k];
    const hit = r => drawn.some(d => r[0] < d[2] && r[2] > d[0] && r[1] < d[3] && r[3] > d[1]);
    const dy = [0, 52 * k, -52 * k, 104 * k].find(o => !hit(box(o)));
    if (dy === undefined) continue;
    sy += dy; drawn.push(box(0).map((v, i) => i % 2 ? v + dy : v)); crewHits.push({ z, r: drawn[drawn.length - 1] });
    ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.rotate((CREW_TILT[z] || 0) * Math.PI / 180); ctx.scale(k, k);
    ctx.fillStyle = INK.key; ctx.fillRect(-w / 2 + 4, 4, w, 30);
    ctx.fillStyle = ink; ctx.fillRect(-w / 2, 0, w, 30); ctx.strokeStyle = INK.key; ctx.lineWidth = 2.5; ctx.strokeRect(-w / 2, 0, w, 30);
    ctx.font = hy ? '900 22px "Noto Sans Armenian", sans-serif' : '400 22px "Rubik Dirt", sans-serif'; if (hy) ctx.fontStretch = 'condensed';
    ctx.fillStyle = dark ? INK.paper : INK.key; ctx.textAlign = 'center'; ctx.fillText(nm, 0, 23); ctx.textAlign = 'left';
    if (hy) ctx.fontStretch = 'normal';
    tab(-w / 2, 0, turf, { size: 11, fill: INK.key, ink: INK.paper, align: 'left' });
    ctx.restore();
  }
}
// A turf's card: who runs it, a little history, what it does to a walk (▲ the help, ▼ the trouble), and its sting.
// The stings are stand-ins from the game's own sounds until each crew has its own.
const CREW_SFX = { sanmarco: 'pigeons', cannaregio: 'bell', castello: 'click', dorsoduro: 'coins', sanpolo: 'whistle', santacroce: 'suitcase',
  giudecca: 'vaporetto', giardini: 'ooh', arsenale: 'stamp', fringe: 'shutter', collateral: 'click', wild: 'vaporetto' };
const BAND_INK = { fringe: '#ffb3d9', collateral: '#e8dccb', wild: '#d6d1c6' };
const crewArt = (name, turf, ink, dark) => g => {
  g.fillStyle = 'rgba(29,26,23,.06)'; g.fillRect(0, 0, 280, 96);
  const hy = locale() === 'hy';
  g.font = hy ? '900 24px "Noto Sans Armenian", sans-serif' : '400 26px "Rubik Dirt", sans-serif';
  const nm = hy ? name : name.toUpperCase(), w = Math.min(250, g.measureText(nm).width + 22);
  g.save(); g.translate(140, 52); g.rotate(-0.04);
  g.fillStyle = INK.key; g.fillRect(-w / 2 + 5, -14, w, 36);
  g.fillStyle = ink; g.fillRect(-w / 2, -19, w, 36); g.strokeStyle = INK.key; g.lineWidth = 2.5; g.strokeRect(-w / 2, -19, w, 36);
  g.fillStyle = dark ? INK.paper : INK.key; g.textAlign = 'center'; g.fillText(nm, 0, 9, w - 12);
  g.font = '700 11px "Space Mono", monospace'; const tw = g.measureText(turf.toUpperCase()).width + 12;
  g.fillStyle = INK.key; g.fillRect(-w / 2, -35, tw, 17); g.fillStyle = INK.paper; g.textAlign = 'left'; g.fillText(turf.toUpperCase(), -w / 2 + 6, -22);
  g.restore();
};
function crewCard(z) {
  const band = BANDS.some(b => b.id === z), ink = band ? BAND_INK[z] : TURF_INK[z] || TURF_INK.none, dark = ['castello', 'dorsoduro', 'arsenale'].includes(z);
  const pre = band ? 'band.' : 'crew.', name = t(pre + z + '.name'), turf = band ? t('band.kicker') : t('crew.' + z + '.turf');
  const venue = z === 'giardini' ? 'g' : z === 'arsenale' ? 'a' : null;
  queueCard({
    kicker: band ? t('band.kicker') : t('crew.card.kicker', { turf }), title: t('pv.quote', { line: t(pre + z + '.line') }), tone: band ? INK.key : ink,
    art: crewArt(name, turf, ink, dark && !band),
    body: [[null, t(pre + z + '.story')], [t('crew.card.up'), t(pre + z + '.up')], [t('crew.card.down'), t(pre + z + '.down')]],
    actions: [[t('crew.card.ok'), null], ...(venue && atlas.on ? [[t('crew.card.show'), () => $('atlas-tabs').querySelector(`[data-venue="${venue}"]`)?.click()]] : [])],
  });
  setTimeout(() => sound.play(CREW_SFX[z] || 'card', { gain: 0.6, dur: 2.5 }), 160);
}
// Where a tap on the stage lands on the ground (the water level), in map cells.
const ray = new THREE.Raycaster(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitV = new THREE.Vector3();
function fromScreen(sx, sy, vw, vh) {
  ray.setFromCamera(new THREE.Vector2(sx / vw * 2 - 1, 1 - sy / vh * 2), camera);
  return ray.ray.intersectPlane(groundPlane, hitV) ? [hitV.x, hitV.z] : null;
}
const PLACES = [['Piazza San Marco', 'sanMarco'], ['Rialto', 'rialto'], ['Ferrovia', 'ferrovia'], ['Piazzale Roma', 'piazzaleRoma'], ['Accademia', 'accademia'], ['Giardini', 'giardini'], ['Arsenale', 'arsenaleGate', 8, -16], ['Salute', 'salute'], ['Strada Nova', 'stradaNova'], ['Zanipolo', 'zanipolo']];
function overlay(time) {
  const [vw, vh] = viewSize();
  ctx.setTransform(ui.width / vw, 0, 0, ui.height / vh, 0, 0);
  ctx.clearRect(0, 0, vw, vh);
  const cfg = SEASONS[season];
  // The route as planned, with its stops.
  if (S.route && cam.h < 320) {
    const pts = S.route.pts;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [w, c] of [[7, INK.key], [4.5, INK.paper], [3, INK.pink]]) {
      ctx.lineWidth = w; ctx.strokeStyle = c; ctx.setLineDash(w > 4 ? [] : [8, 5]); ctx.lineDashOffset = -time * 8;
      ctx.beginPath(); pts.forEach(([x, y], k) => { const [sx, sy] = toScreen(x, y, 0.05, vw, vh); k ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }); ctx.stroke();
    }
    ctx.setLineDash([]);
    S.route.stops.forEach(([x, y], k) => { const [sx, sy] = toScreen(x, y, 0.05, vw, vh); ctx.fillStyle = INK.key; ctx.fillRect(sx - 7, sy - 27, 20, 20); ctx.fillStyle = INK.pink; ctx.fillRect(sx - 10, sy - 30, 20, 20); ctx.strokeStyle = INK.key; ctx.lineWidth = 2; ctx.strokeRect(sx - 10, sy - 30, 20, 20); ctx.beginPath(); ctx.moveTo(sx - 5, sy - 10); ctx.lineTo(sx + 5, sy - 10); ctx.lineTo(sx, sy - 3); ctx.fillStyle = INK.key; ctx.fill(); ctx.font = F_LABEL(15); ctx.textAlign = 'center'; ctx.fillText(String(k + 1), sx, sy - 14); ctx.textAlign = 'left'; });
  }
  if (cfg.rain) {
    ctx.strokeStyle = 'rgba(220,230,240,.35)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 180; i++) { const x = (hash(i, 1) * vw + time * 40 * (1 + hash(i, 3))) % vw, y = (hash(i, 2) * vh + time * 520 * (0.7 + hash(i, 4))) % vh; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12); }
    ctx.stroke();
  }
  if (atlas.on && PV) drawAtlas(vw, vh);
  else if (cam.h > 120 && cam.h <= 150) { for (const [n, k, dx = 0, dy = 0] of PLACES) { const [x, y] = M.pois[k]; const [sx, sy] = toScreen(x + dx, y + dy, 0, vw, vh); label(sx, sy, n); } }
  else if (cam.h < 120 && PV) {
    // Pavilion names, nearest the middle first; one that would cover another is left out.
    const drawn = [], list = [];
    for (const e of PV.all) { const [sx, sy, sz] = toScreen(e.at[0], e.at[1], 2, vw, vh); if (sz < 1 && sx > -40 && sx < vw + 40 && sy > -20 && sy < vh + 20) list.push([Math.hypot(sx - vw / 2, sy - vh / 2), sx, sy, e]); }
    ctx.font = F_LABEL(12);
    for (const [, sx, sy, e] of list.sort((a, b) => a[0] - b[0])) {
      const name = t('pav.' + e.id), w = ctx.measureText(name.toUpperCase()).width / 2 + 7, r = [sx - w, sy - 26, sx + w, sy - 6];
      if (drawn.some(d => r[0] < d[2] && r[2] > d[0] && r[1] < d[3] && r[3] > d[1])) continue;
      drawn.push(r); label(sx, sy - 10, name);
    }
  }
  // Zoomed out, each pavilion is a small pin in its first colour.
  if (cam.h >= 120 && PV && !atlas.on) for (const e of PV.all) {
    const [sx, sy, sz] = toScreen(e.at[0], e.at[1], 0, vw, vh);
    if (sz >= 1 || sx < -6 || sx > vw + 6 || sy < -6 || sy > vh + 6) continue;
    ctx.fillStyle = INK.key; ctx.strokeStyle = INK.paper; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(sx, sy - 10); ctx.lineTo(sx + 5, sy - 5); ctx.lineTo(sx, sy); ctx.lineTo(sx - 5, sy - 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (cam.h > 150 && !atlas.on) crewTags(vw, vh);   // over the pins: far out, the crews are the map
  if (cam.h < 70) {
    ctx.font = F_LABEL(12); ctx.textAlign = 'center'; ctx.lineWidth = 3;
    const tags = [];
    // Zadik, Aram and Bibiana first; a tag that would cover one already drawn is skipped.
    for (const m of [...S.members].sort((a, b) => CARRIERS.includes(a.name) - CARRIERS.includes(b.name))) {
      if (!m.name) continue;
      const i = m.i, [sx, sy, sz] = toScreen(A.x[i], A.y[i], 0, vw, vh), t = m.name.toUpperCase();
      if (sz >= 1) continue;
      const w = ctx.measureText(t).width / 2 + 3, r = [sx - w, sy + 7, sx + w, sy + 19];
      if (tags.some(d => r[0] < d[2] && r[2] > d[0] && r[1] < d[3] && r[3] > d[1])) continue;
      tags.push(r);
      ctx.strokeStyle = INK.paper; ctx.lineJoin = 'round'; ctx.strokeText(t, sx, sy + 16); ctx.fillStyle = CARRIERS.includes(m.name) ? '#4d473e' : INK.key; ctx.fillText(t, sx, sy + 16);
    }
    ctx.textAlign = 'left';
  }
  { const [hx, hy, hz] = toScreen(tesaMesh.cx, tesaMesh.cy, 0.5, vw, vh); home(hx, hy, hz, vw, vh, time);
    const [sx, sy] = toScreen(tesaMesh.cx, tesaMesh.cy - tesaMesh.wid / 2 - 1.4, tesaMesh.yR, vw, vh); if (cam.h < 75) label(sx, sy - 16, t('map.us'), true); if (cam.h < 120) label(sx, sy, t('map.inside')); }
  if (S.taxi.state === 'lost' && S.taxi.t > 8) { const [x, y] = taxiPos(); const [sx, sy] = toScreen(x, y, 0.6, vw, vh); bubble(sx, sy, t('say.gate'), 'blue'); }
  if (cam.h < 240) {
    const list = [];
    for (let i = 0; i < A.n; i++) if (A.bub[i]) { const [sx, sy, sz] = toScreen(A.x[i], A.y[i], 0.5, vw, vh); if (sz < 1 && sx > 0 && sx < vw && sy > 30 && sy < vh) list.push([Math.hypot(sx - vw / 2, sy - vh / 2), sx, sy, A.bub[i]]); }
    // Nearest the centre first; a bubble that would cover one already drawn waits its turn.
    const drawn = [];
    ctx.font = F_SPEAK;
    for (const [, x, y, b] of list.sort((a, b) => a[0] - b[0])) {
      if (drawn.length >= (cam.h < 90 ? 28 : 16)) break;
      const w = Math.min(250, ctx.measureText(b.text).width + 30), r = [x - 10, y - (b.sub ? 56 : 40), x - 10 + w, y - 14];
      if (drawn.some(d => r[0] < d[2] + 4 && r[2] > d[0] - 4 && r[1] < d[3] + 4 && r[3] > d[1] - 4)) continue;
      drawn.push(r); bubble(x, y, b.text, b.tone, b.sub);
    }
  }
  // What the pavilions are saying, over the pavilions, on top of everyone else's.
  for (const b of pvSaid) { const [sx, sy, sz] = toScreen(b.e.at[0], b.e.at[1], 2.2, vw, vh); if (sz < 1 && sx > 0 && sx < vw && sy > 40 && sy < vh) bubble(sx, sy - 14, b.text, 'blue'); }
}

await breathe(0.82, 'studio');
// ── The studio, inside ──────────────────────────────────────────────────
// The studio prints like the city, closer: every material its own id (spread out, so neighbours differ), so the
// key line runs round every object, and the background an id of its own.
let studioIds = 0; const studioId = () => 8 + ((studioIds++ * 37) % 232);
const studio = buildStudio({ THREE, lam: c => new THREE.MeshLambertMaterial({ color: c }), PU, ink: sc => press.inkScene(sc, studioId), toast, tick, coin, bubble, label, tab, ctx, rnd, pick, t, lines });

// ── The other pavilions ─────────────────────────────────────────────────
// Every national participation of the 2026 Biennale, from game/data/pavilions.json; the code (pavilions.js) and
// the index load once the game is running and the browser has a moment, and each pavilion's words only when it
// speaks (pavilions.js). Tap one for its card. When a walk passes close, its team comes out for a crit: a line
// about the walk, and the player picks a comeback (keep walking, theory, or real praise); each pavilion has one
// that lands. Between walks they gossip, about each other and about us.
let PV = null, R = null;                            // R: the rivalry (rivals.js), loaded with the pavilions
const pvSaid = [];                                  // lines over pavilions on the map: { e, text, t }
function pvSay(e, text, secs = 5) { pvSaid.push({ e, text, t: secs }); if (pvSaid.length > 3) pvSaid.shift(); }
function loadPavilions() {
  if (loadPavilions.started) return; loadPavilions.started = true;
  Promise.all([import('./pavilions.js'), import('./rivals.js'), fetch(new URL('pavilions.json', import.meta.url)).then(r => r.json())])
    .then(([mod, rv, index]) => {
      PV = mod.createPavilions({ THREE, scene, index, locale });
      PV.ranked = index.filter(e => e.r != null).sort((a, b) => a.r - b.r);
      R = rv.createRivals({
        get S() { return S; }, get PV() { return PV; }, get preset() { return preset; }, A, M, PRESETS, CARRIERS, VENUE, fields, stage, sound,
        t, lines, num, money, pick, rnd, clamp, toast, tick, showCard, queueCard, say, standing, borrow, release, stepToward, moveTo,
        walkable: walk, cardHidden: () => $('card').hidden, nextCard, react: (ev, d) => studio.react(ev, d),
        rankOf: e => e.r == null ? null : e.r + 1 + (e.r + 1 >= standing().rank ? 1 : 0), locale, newTeam,
      });
    })
    .catch(() => {});
}
(window.requestIdleCallback || (f => setTimeout(f, 1500)))(loadPavilions, { timeout: 5000 });
const VENUE = { g: 'giardini', a: 'arsenale', c: 'city', o: 'outside' };
function openPavilion(e) {
  if (R) { R.card(e); return; }
  PV.load(e.id).then(w => {
    if (!$('card').hidden) return;
    showCard({
      kicker: t('pv.kicker.' + VENUE[e.v]), title: t('pav.' + e.id), tone: e.pal[0], art: PV.art(e),
      body: [['', w.title ? `«${w.title}»` + (w.who ? ' · ' + w.who : '') : w.who], ['', w.what], [t('pv.said'), w.said], [t('pv.aside'), !e.q ? w.aside : null], [t('pv.press'), w.press], [t('pv.onUs'), w['gossip.0'] && !e.q ? t('pv.quote', { line: w['gossip.0'] }) : null]],
      actions: [[t('card.ok')]],
    });
  });
}
// ── The pavilion map ────────────────────────────────────────────────────
// A mode that shows the whole Biennale: the city washed pale, every pavilion a numbered pin in its colour
// (its place in the race), the Giardini and the Arsenale drawn round, and beside the map the race as a list.
// Tap a row or a pin to fly there and open its card; tap a venue to go in close.
const atlas = { on: false, venue: 'all', hot: null, back: null, num: new Map(), zones: [], refreshT: 0 };
const ZONE = { g: 'giardini', a: 'arsenale', c: 'city' };
const inVenue = e => atlas.venue === 'all' || e.v === atlas.venue;
function atlasRoom() {
  // The part of the stage the panels leave free (below the date, beside the list, or above it on phones),
  // and how far its middle is from the stage's, in pixels.
  const [vw, vh] = viewSize(), r = $('atlas').getBoundingClientRect(), s = stage.getBoundingClientRect(), hud = $('sp-0').getBoundingClientRect();
  const y0 = hud.bottom - s.top + 34, sheet = r.width > vw * 0.6;
  const x0 = 28, x1 = sheet ? vw - 28 : r.left - s.left - 28, y1 = sheet ? r.top - s.top - 8 : vh - 12;
  return { w: x1 - x0, h: y1 - y0, dx: vw / 2 - (x0 + x1) / 2, dy: vh / 2 - (y0 + y1) / 2 };
}
function atlasFit(list) {
  if (!list.length) return;
  const xs = list.map(e => e.at[0]), ys = list.map(e => e.at[1]);
  const pad = Math.max(8, (Math.max(...xs) - Math.min(...xs)) * 0.05);
  const bw = Math.max(...xs) - Math.min(...xs) + pad * 2, bh = Math.max(...ys) - Math.min(...ys) + pad * 2 + 10;
  const [, vh] = viewSize(), room = atlasRoom(), tn = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const th = Math.max(9, Math.min(2600, Math.max(bh * vh / (2 * tn * room.h), bw * vh / (2 * tn * room.w)))), wpp = 2 * th * tn / vh;
  if (camMode !== 'free') setCam('free');
  cam.th = th; cam.tx = (Math.min(...xs) + Math.max(...xs)) / 2 + room.dx * wpp; cam.tz = (Math.min(...ys) + Math.max(...ys)) / 2 + 5 + room.dy * wpp;
}
function atlasNumbers() {
  const { rank } = standing();
  atlas.num.clear(); atlas.rank = rank;
  PV.ranked.forEach((e, k) => atlas.num.set(e.id, k + 1 + (k + 1 >= rank ? 1 : 0)));
}
function atlasList() {
  atlasNumbers();
  const ol = $('atlas-list'), rows = [], mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const ranked = [...PV.index].filter(inVenue).sort((a, b) => (atlas.num.get(a.id) ?? 999) - (atlas.num.get(b.id) ?? 999));
  let us = atlas.venue === 'all' || atlas.venue === 'a';
  for (const e of ranked) {
    const n = atlas.num.get(e.id);
    if (us && n > atlas.rank) { rows.push(usRow()); us = false; }
    const li = mk('li'), b = mk('button');
    b.type = 'button'; b.dataset.id = e.id; b.style.setProperty('--c', e.pal[0] || '#e8312f');
    b.append(mk('span', 'n num', n ?? '—'), mk('i'), mk('b', null, t('pav.' + e.id)));
    if (R?.met(e.id)) b.classList.add('met');
    if (atlas.venue === 'all' || e.v === 'o') b.append(mk('small', null, t(e.v === 'o' ? 'atlas.off' : 'atlas.' + ZONE[e.v])));
    li.append(b); rows.push(li);
  }
  if (us) rows.push(usRow());
  ol.replaceChildren(...rows);
  $('atlas-count').textContent = t('atlas.title', { n: PV.index.length });
  $('atlas-album').textContent = t('rv.album', { n: R?.metCount() || 0, total: PV.index.length });
  function usRow() { const li = mk('li', 'us'); li.append(mk('span', 'n num', atlas.rank), mk('i'), mk('b', null, t('atlas.us'))); return li; }
}
function setAtlas(on) {
  if (on && !PV) { loadPavilions(); const wait = setInterval(() => { if (PV) { clearInterval(wait); setAtlas(true); } }, 100); return; }
  if (on === atlas.on) return;
  atlas.on = on; stage.dataset.atlas = on ? 'on' : '';
  $('atlas').hidden = !on; $('atlas-toggle').setAttribute('aria-pressed', String(on));
  if (on) {
    if (view !== 'city') setView('city');
    atlas.back = { mode: camMode, x: cam.tx, z: cam.tz, h: cam.th };
    atlasList(); atlasFit(PV.all.filter(inVenue));
  } else if (atlas.back) {
    atlas.hot = null;
    setCam(atlas.back.mode); if (atlas.back.mode === 'free') { cam.tx = atlas.back.x; cam.tz = atlas.back.z; cam.th = atlas.back.h; }
  }
}
function atlasGo(e) {
  atlas.hot = e.id;
  if (!e.at) { openPavilion(e); return; }
  const [, vh] = viewSize(), room = atlasRoom(), th = 34, wpp = 2 * th * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / vh;
  if (camMode !== 'free') setCam('free');
  cam.tx = e.at[0] + room.dx * wpp; cam.tz = e.at[1] + room.dy * wpp; cam.th = th;
  setTimeout(() => openPavilion(e), reduceMotion ? 0 : 650);
}
$('atlas-toggle').onclick = () => setAtlas(!atlas.on);
$('atlas-close').onclick = () => setAtlas(false);
$('atlas-tabs').addEventListener('click', ev => {
  const b = ev.target.closest('[data-venue]'); if (!b) return;
  atlas.venue = b.dataset.venue;
  $('atlas-tabs').querySelectorAll('[data-venue]').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
  atlasList(); atlasFit(PV.all.filter(inVenue)); $('atlas-list').scrollTop = 0;
});
$('atlas-list').addEventListener('click', ev => { const b = ev.target.closest('[data-id]'); if (b) atlasGo(PV.byId(b.dataset.id)); });
$('atlas-list').addEventListener('pointerover', ev => { const b = ev.target.closest('[data-id]'); atlas.hot = b ? b.dataset.id : null; });
$('atlas-list').addEventListener('pointerleave', () => { atlas.hot = null; });
// The rings' names, and what an old map would say lives out there: [id, x, y, tilt, here-be?]. Map cells.
const ATLAS_NOTES = [['fringe', 452, 262, -6], ['collateral', 398, 302, 4], ['wild', 92, 118, -5],
  ['tourists', 318, 236, 3, 1], ['suitcases', 112, 192, -4, 1], ['collectors', 214, 268, 2, 1], ['nobody', 160, 352, -3, 1], ['lanyards', 598, 304, 5, 1]];
// The map, in this mode: drawn over the 3D city by overlay().
function drawAtlas(vw, vh) {
  if ((atlas.refreshT -= 1 / 60) < 0) { atlas.refreshT = 3; const { rank } = standing(); if (rank !== atlas.rank) atlasList(); }
  ctx.fillStyle = 'rgba(245,240,228,.62)'; ctx.fillRect(0, 0, vw, vh);
  atlasLines();
  const path = line => { ctx.beginPath(); line.forEach(([x, y], k) => { const [sx, sy] = toScreen(x, y, 0, vw, vh); k ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }); };
  // The rings out from the Biennale: the Fringe, Collateral Country, and past the last one No Man's Land.
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  BAND_LINES.forEach((lines, k) => {
    for (const line of lines) {
      path(line); ctx.strokeStyle = INK.paper; ctx.lineWidth = 6; ctx.setLineDash([]); ctx.stroke();
      ctx.strokeStyle = k ? INK.key : INK.pink; ctx.lineWidth = k ? 2 : 2.4; ctx.setLineDash(k ? [2, 6] : [10, 6]); ctx.stroke();
    }
  });
  ctx.setLineDash([]);
  // Where the rings are, and the old-map notes on what lives out there.
  if (cam.h > 120) for (const [id, x, y, rot, here] of ATLAS_NOTES) {
    if (here && vw < 700) continue;                 // phones: the rings' names only
    const [sx, sy, sz] = toScreen(x, y, 0, vw, vh); if (sz >= 1 || sx < -100 || sx > vw + 100 || sy < -30 || sy > vh + 30) continue;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot * Math.PI / 180);
    if (here) { ctx.font = 'italic 700 13px "Space Mono", monospace'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = INK.paper; const s = t('atlas.here.' + id); ctx.strokeText(s, 0, 0); ctx.fillStyle = INK.key; ctx.fillText(s, 0, 0); }
    else tab(0, 0, t('band.' + id + '.name'), { size: 13, fill: id === 'fringe' ? INK.pink : INK.key, ink: id === 'fringe' ? INK.key : INK.paper, align: 'center' });
    ctx.restore();
  }
  // The two venues, by their own borders: the Giardini (the Old Guard) and the Arsenale (the Upstarts).
  atlas.zones = [];
  for (const v of ['g', 'a']) {
    const ps = PV.all.filter(e => e.v === v); if (!ps.length) continue;
    const dim = atlas.venue !== 'all' && atlas.venue !== v, z = v === 'g' ? 'giardini' : 'arsenale';
    ctx.globalAlpha = dim ? 0.35 : 1;
    let top = [0, 1e9];
    for (const line of VENUE_LINES[v]) {
      path(line); ctx.closePath();
      ctx.fillStyle = v === 'g' ? 'rgba(255,72,176,.16)' : 'rgba(194,71,126,.16)'; ctx.fill();
      ctx.strokeStyle = INK.key; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = TURF_INK[z]; ctx.lineWidth = 2.2; ctx.stroke();
      for (const [x, y] of line) { const [sx, sy] = toScreen(x, y, 0, vw, vh); if (sy < top[1]) top = [sx, sy]; }
    }
    tab(top[0], top[1] - 4, vw < 700 ? t('crew.' + z + '.name') : t('atlas.zone', { venue: t('atlas.' + ZONE[v]), n: ps.length }) + ' · ' + t('crew.' + z + '.name'), { size: vw < 700 ? 12 : 14, fill: INK.key, ink: INK.paper, align: 'center' });
    ctx.globalAlpha = 1;
    atlas.zones.push({ v, z, ps });
  }
  // Pins, the race's leaders on top; names where they fit.
  const list = PV.all.map(e => { const [sx, sy, sz] = toScreen(e.at[0], e.at[1], 0, vw, vh); return { e, sx, sy, ok: sz < 1 && sx > -20 && sx < vw + 20 && sy > -20 && sy < vh + 20, n: atlas.num.get(e.id) ?? 999 }; }).filter(p => p.ok);
  list.sort((a, b) => b.n - a.n);
  const big = cam.h < 230, R = big ? 9 : 6;
  for (const p of list) {
    const live = inVenue(p.e), hot = atlas.hot === p.e.id, r = hot ? R + 4 : R;
    ctx.globalAlpha = live ? 1 : 0.22;
    ctx.fillStyle = p.e.pal[0] || '#e8312f'; ctx.strokeStyle = hot || light(p.e.pal[0] || '#e8312f') ? '#1d1a17' : '#f3eee2'; ctx.lineWidth = hot ? 2.5 : 1.5;
    ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, 7); ctx.fill(); ctx.stroke();
    if (big && live && p.n < 999) {
      ctx.font = `700 ${hot ? 12 : 10}px "Space Mono", monospace`; ctx.textAlign = 'center';
      ctx.fillStyle = light(p.e.pal[0] || '#e8312f') ? '#1d1a17' : '#f3eee2'; ctx.fillText(String(p.n), p.sx, p.sy + (hot ? 4 : 3.5)); ctx.textAlign = 'left';
    }
  }
  ctx.globalAlpha = 1;
  const drawn = [];
  for (const p of [...list].sort((a, b) => (b.e.id === atlas.hot) - (a.e.id === atlas.hot) || a.n - b.n)) {
    if (!inVenue(p.e)) continue;
    const name = t('pav.' + p.e.id); ctx.font = F_LABEL(12);
    const w = ctx.measureText(name.toUpperCase()).width / 2 + 7, y = p.sy - R - 6, rr = [p.sx - w, y - 11, p.sx + w, y + 3];
    if (p.e.id !== atlas.hot && (drawn.some(d => rr[0] < d[2] && rr[2] > d[0] && rr[1] < d[3] && rr[3] > d[1]) || list.some(q => q !== p && Math.abs(q.sx - p.sx) < w && q.sy > rr[1] - R && q.sy - R < rr[3]))) continue;
    drawn.push(rr); label(p.sx, y, name);
  }
  // Tesa 41: us.
  const [tx, ty, tz] = toScreen(tesaMesh.cx, tesaMesh.cy, 0, vw, vh);
  if (tz < 1) { ctx.fillStyle = INK.key; ctx.fillRect(tx - 9, ty + 7, 24, 24); ctx.fillStyle = INK.pink; ctx.strokeStyle = INK.key; ctx.lineWidth = 2.5; ctx.fillRect(tx - 12, ty + 4, 24, 24); ctx.strokeRect(tx - 12, ty + 4, 24, 24); ctx.fillStyle = INK.key; ctx.font = '900 16px "Noto Sans Armenian", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Ա', tx, ty + 21); ctx.textAlign = 'left'; }
}
// A tap in this mode: a pin opens it; elsewhere in a venue, goes in close.
function atlasTap(x, y, vw, vh) {
  let best = null, bd = 16;
  for (const e of PV.all) { if (!inVenue(e)) continue; const [px, py, pz] = toScreen(e.at[0], e.at[1], 0, vw, vh); const d = Math.hypot(px - x, py - y); if (pz < 1 && d < bd) { bd = d; best = e; } }
  if (best) { atlasGo(best); return true; }
  // Elsewhere: a venue opens its gang's card (and its list); out in the rings, the ring's card.
  const at = fromScreen(x, y, vw, vh); if (!at) return false;
  const c = crewAt(at[0], at[1]);
  if (c === 'giardini' || c === 'arsenale') { crewCard(c); $('atlas-tabs').querySelector(`[data-venue="${c[0]}"]`)?.click(); return true; }
  const b = bandAt(at[0], at[1]); if (b) { crewCard(b.id); return true; }
  return false;
}
glCanvas.addEventListener('pointermove', e => {
  if (!atlas.on || pointers.size || e.pointerType !== 'mouse') return;
  const r = stage.getBoundingClientRect(), [vw, vh] = viewSize(), x = e.clientX - r.left, y = e.clientY - r.top;
  let best = null, bd = 16;
  for (const p of PV.all) { if (!inVenue(p)) continue; const [px, py, pz] = toScreen(p.at[0], p.at[1], 0, vw, vh); const d = Math.hypot(px - x, py - y); if (pz < 1 && d < bd) { bd = d; best = p; } }
  atlas.hot = best?.id || null; glCanvas.style.cursor = best ? 'pointer' : '';
});
// Crits: at most two a walk, and not one straight after another.
const CRIT = ['deadpan', 'theory', 'generous'];
function critCheck() {
  const w = S.walk, h = S.head;
  if (!PV || !w || h.state !== 'walk' || (w.crits ||= 0) >= 2 || S.t < (w.critAt || 0)) return;
  const e = PV.nearest(h.x, h.y, 5, p => p.q || (w.met ||= new Set()).has(p.id));
  if (!e) return;
  w.met.add(e.id); w.critAt = S.t + 25;
  PV.load(e.id).then(words => {
    if (!words.crit || S.walk !== w) return;
    w.crits++;
    pvSay(e, words.crit, 6);
    queueCard({
      kicker: t('crit.kicker', { name: t('pav.' + e.id) }), title: t('pv.quote', { line: words.crit }), tone: e.pal[0], art: PV.art(e),
      body: t('crit.body'), timeout: 10,
      actions: CRIT.map(st => [t('crit.' + st), () => critAnswer(e, words, st), { sub: pick(lines('crit.say.' + st)) }]),
    });
  });
}
function critAnswer(e, words, st) {
  const won = st === e.weak, name = t('pav.' + e.id);
  R?.crit(e, won);
  const aram = S.members.find(m => m.name === 'Aram');
  if (aram && st !== 'deadpan') say(aram.i, pick(lines('crit.say.' + st)), 3.5, 'red');
  if (won) { studio.react('review'); S.buzz += 60; S.heard += 40; S.recent += 120; pvSay(e, words.win, 5); toast({ name, colour: e.pal[0] }, t('crit.won', { line: words.win }), 'ink'); }
  else if (st === 'generous') { S.buzz += 15; pvSay(e, words.lose, 5); }
  else { studio.react('badReview'); S.buzz = Math.max(0, S.buzz - 25); S.tony = clamp(S.tony - 1, 0, 100); pvSay(e, words.lose, 5); toast({ name, colour: e.pal[0] }, t('crit.lost', { line: words.lose }), 'ink'); }
}
// Gossip: now and then a pavilion says something, nearer ones more often.
let gossipT = 25;
function gossip(dt) {
  if (!PV || (gossipT -= dt) > 0) return;
  gossipT = 40 + rnd() * 50;
  const chatty = PV.index.filter(p => !p.q);
  const near = PV.all.filter(p => !p.q && Math.hypot(p.at[0] - cam.x, p.at[1] - cam.z) < cam.h * 0.6);
  const e = near.length && rnd() < 0.6 ? pick(near) : pick(chatty);
  if (!e) return;
  PV.load(e.id).then(w => {
    const said = [0, 1, 2].map(k => w['gossip.' + k]).filter(Boolean);
    if (!said.length) return;
    const line = pick(said);
    if (e.at && near.includes(e)) pvSay(e, line, 6);
    toast({ name: t('pav.' + e.id), colour: e.pal[0] }, line, 'ink');
  });
}


// ── Before Play: the city drifts behind the splash ──────────────────────
// The first frames compile the shaders (the city's and the studio's) behind the opaque splash; then the
// splash says ready and the camera drifts slowly over the island until the visitor presses Play.
let held = true, attractT = 0, warm = 3;
function attract(dt, now) {
  if (!reduceMotion) attractT += dt;
  const [vw, vh] = viewSize(), tn = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const fit = Math.max(H / (2 * tn), W / (2 * tn * (vw / vh))), a = attractT * 0.05;
  cam.x = W * (0.5 + 0.14 * Math.sin(a)); cam.z = H * (0.52 + 0.08 * Math.sin(a * 1.6)); cam.h = clampH(fit * 0.5);
  camera.position.set(cam.x, cam.h, cam.z); camera.lookAt(cam.x, 0, cam.z);
  U.uTime.value = attractT; U.uDetail.value = bU.uDetail.value = Math.max(0, Math.min(1, (60 - cam.h) / 30));
  tesaMesh.update(now); drawAgents(attractT); drawBoats(dt); drawGondolas(dt, attractT);
  if (warm === 3) { renderer.compile(scene, camera); press.begin(); studio.draw(renderer, 0, [vw, vh]); press.end(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ui.width, ui.height); }
  pressCity(); press.begin(); renderer.render(scene, camera); press.end();
  if (warm > 0 && --warm === 0) ROOT.dispatchEvent(new Event('tsg:ready'));
}
ROOT.addEventListener('tsg:play', () => {
  if (!held) return;
  held = false; last = performance.now(); hud();
  if (camMode === 'free') { cam.tx = cam.x; cam.tz = cam.z; }   // otherwise follow mode flies down to the pavilion
  if (reduceMotion) { cam.x = cam.tx; cam.z = cam.tz; cam.h = cam.th; }
});

// ── The way home ────────────────────────────────────────────────────────
// Rings pulse gently out of the Armenian Pavilion, more as the camera pulls back; off screen, a pill at the
// edge of the view points to it and flies back on a tap.
const pin = $('home-pin'), pinArrow = $('home-pin-arrow');
let pinShown = false, pinW = 0, pinH = 0;
function home(sx, sy, sz, vw, vh, tm) {
  const on = sz < 1 && sx > 0 && sx < vw && sy > 0 && sy < vh;
  const far = Math.max(0, Math.min(1, (cam.h - 30) / 150));
  if (on && far > 0.02) {
    const per = 2.8, now = performance.now() / 1000;
    for (let k = 0; k < 2; k++) {
      const ph = ((now + k * per / 2) % per) / per, r = 8 + ph * (22 + 46 * far);
      const a = (1 - ph) * (0.35 + 0.55 * far);
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.lineWidth = 4 + 3 * far; ctx.strokeStyle = INK.key; ctx.globalAlpha = a; ctx.stroke();
      ctx.lineWidth = 2 + 1.5 * far; ctx.strokeStyle = INK.pink; ctx.stroke(); ctx.globalAlpha = 1;
    }
    // a pink diamond, key outline, like the pins but ours
    const d = 6 + 3 * far;
    ctx.beginPath(); ctx.moveTo(sx, sy - d); ctx.lineTo(sx + d, sy); ctx.lineTo(sx, sy + d); ctx.lineTo(sx - d, sy); ctx.closePath();
    ctx.fillStyle = INK.pink; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK.key; ctx.stroke();
    if (far > 0.3) tab(sx, sy - 18, t('map.us'), { size: 16, fill: INK.pink, shadow: INK.key });   // far out, our name on the pink tab
  }
  const show = !on && view === 'city' && !atlas.on;
  if (show !== pinShown) { pin.hidden = !show; pinShown = show; if (show) { pinW = pin.offsetWidth; pinH = pin.offsetHeight; } }
  if (!show) return;
  // From the middle of the clear part of the view (the HUD takes the corners), towards the pavilion.
  const wide = vw > 720, xl = wide ? 340 : 12, xr = vw - pinW - (wide ? 250 : 12), yt = wide ? 56 : 236, yb = vh - pinH - (wide ? 24 : 120);
  const cx = (xl + xr) / 2, cy = (yt + yb) / 2;
  let dx = sx - (cx + pinW / 2), dy = sy - (cy + pinH / 2); if (sz >= 1) { dx = -dx; dy = -dy; }
  const k = Math.min(dx ? (dx > 0 ? xr - cx : cx - xl) / Math.abs(dx) : Infinity, dy ? (dy > 0 ? yb - cy : cy - yt) / Math.abs(dy) : Infinity);
  pin.style.transform = `translate(${Math.round(cx + dx * k)}px, ${Math.round(cy + dy * k)}px)`;
  pinArrow.style.transform = `rotate(${(Math.atan2(dy, dx) + Math.PI / 2).toFixed(3)}rad)`;
}
pin.onclick = () => { if (atlas.on) setAtlas(false); setCam('free'); cam.tx = tesaMesh.cx; cam.tz = tesaMesh.cy; cam.th = Math.min(cam.th, 70); glCanvas.focus({ preventScroll: true }); };

// ── The press: which distance we print at ────────────────────────────────
function pressCity() {
  const prof = profileFor(cam.h), far = prof === 'city' || prof === 'district';
  press.setProfile(prof);
  bU.uMerge.value = far ? 1 : 0;
  const pxCell = viewSize()[1] / (2 * cam.h * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  U.uPxCell.value = pxCell;
  arteryU.uHalf.value = Math.max(0.35, (far ? 5 : 4) / pxCell);
  arteries.material.depthTest = !far; arteries.material.depthWrite = !far;
  for (const m of DETAIL) m.visible = !far;
}
// ── Loop ────────────────────────────────────────────────────────────────
function resize() {
  const [w, h] = viewSize();
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  press.resize(w, h, Math.min(devicePixelRatio, 2));
  studio.resize(w, h);
  const dpr = Math.min(devicePixelRatio, 2); ui.width = Math.round(w * dpr); ui.height = Math.round(h * dpr);
  if (camMode === 'island' && view === 'city') setCam('island');
}
new ResizeObserver(resize).observe(stage);
let visible = true, last = performance.now(), hudT = 0, miniT = 0, time = 0, raf = 0;
const wake = () => { if (visible && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(stage);
document.addEventListener('visibilitychange', wake);

// What the camera hears: how many people and how much water there is around the middle of the view.
let sndT = 0;
const heard = { crowd: 0, water: 0 };
function listen() {
  const r = Math.max(10, cam.h * 0.45), r2 = r * r;
  let n = 0;
  for (let i = 0; i < A.n; i++) { const dx = A.x[i] - cam.x, dy = A.y[i] - cam.z; if (dx * dx + dy * dy < r2) n++; }
  let w = 0;
  for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (water(Math.round(cam.x + a * r / 3), Math.round(cam.z + b * r / 3))) w++;
  heard.crowd = Math.min(1, n / (r * 1.2)); heard.water = w / 49;
}
function frame(now) {
  raf = 0;
  if (!visible || document.hidden) return;
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (held) { attract(dt, now); raf = requestAnimationFrame(frame); return; }
  // A card on screen stops the clock; a decision's timer runs in real seconds.
  const carded = !$('card').hidden || stage.dataset.duel === 'on' || boardOpen;
  R?.frame(dt, carded);
  if (carded && cardTimer > 0) { cardTimer -= dt; if (cardTimer <= 0) { const f = cardDefault; hideCard(); f?.(); if ($('card').hidden) nextCard(); } }
  const sdt = carded || S.over ? 0 : dt * speed; time += sdt;
  if (sdt > 0) { const n = Math.ceil(sdt / 0.05); for (let i = 0; i < n && !S.over; i++) { sim(sdt / n); studio.sim(sdt / n, S); } }
  if (view === 'city') {
    if (camMode === 'follow') {
      const h = S.head, showing = h.state === 'show' || h.state === 'held'; cam.tx = h.x; cam.tz = h.y + (showing ? 1 : 4);
      cam.th = showing ? 26 + Math.sqrt(PRESETS[preset].n) * 2 : 32 + Math.sqrt(PRESETS[preset].n) * 3;
    }
    const k = 1 - Math.pow(0.0015, dt);
    cam.x += (cam.tx - cam.x) * k; cam.z += (cam.tz - cam.z) * k; cam.h += (cam.th - cam.h) * k;
    camera.position.set(cam.x, cam.h, cam.z); camera.lookAt(cam.x, 0, cam.z);
    U.uTime.value = time;
    U.uDetail.value = bU.uDetail.value = Math.max(0, Math.min(1, (60 - cam.h) / 30));
    tesaMesh.update(now);
    drawAgents(time); drawBoats(sdt); drawGondolas(sdt, time);
    pressCity(); press.begin(); renderer.render(scene, camera); press.end();
    overlay(time);
    if ((miniT += dt) > 0.1) { miniT = 0; drawMini(); }
  } else {
    press.setProfile('room'); press.begin(); studio.draw(renderer, time, viewSize()); press.end();
  }
  if ((hudT += dt) > 0.25) { hudT = 0; hud(); }
  if ((sndT += dt) > 0.5) { sndT = 0; listen(); if (sdt > 0) critCheck(); }
  for (let k = pvSaid.length - 1; k >= 0; k--) if ((pvSaid[k].t -= dt) <= 0) pvSaid.splice(k, 1);
  for (let k = jams.length - 1; k >= 0; k--) if ((jams[k].t -= dt) <= 0) jams.splice(k, 1);
  if (sdt > 0 && !S.walk) gossip(dt);
  sound.update(dt, { view, zoom: Math.max(0, Math.min(1, (160 - cam.h) / 130)), ...heard, rain: !!SEASONS[season].rain, carded, showing: S.head?.state === 'show' });
  raf = requestAnimationFrame(frame);
}

newGame();
setView('city');
// ?debug: the state, for tests and balancing.
if (new URLSearchParams(location.search).has('debug')) window.tsgDebug = { get S() { return S; }, press, tesa: () => tesa, MK, workshop, get A() { return A; }, jams, say, venetian, setView, studio, rialto: M.pois.rialto, get PV() { return PV; }, get R() { return R; }, cam, setCam, sound, openPavilion, crewCard, get crewHits() { return crewHits; }, standing, endOfDay, startWalk, get speed() { return speed; }, set speed(v) { speed = v; } };
// ?dev: the dev server's state channel (npm run game, npm run game:state <preset>; see game/dev/README.md).
// The page boots into the state last pushed and takes new ones live; a change to a file reloads it.
const isReady = new Promise(ok => ROOT.addEventListener('tsg:ready', ok, { once: true }));
if (new URLSearchParams(location.search).has('dev')) import('./dev.js').then(m => m.attach({ apply: devApply })).catch(() => {});
async function devApply(st) {
  const want = st.lang || 'en';
  if (want !== locale()) { const u = new URL(location.href); u.searchParams.set('lang', want); location.replace(u); return; }
  await isReady;
  if (st.skip !== false) { ROOT.dispatchEvent(new Event('tsg:skip')); try { localStorage.setItem('tsg:howto', '1'); } catch {} }
  cards.length = 0; hideCard();
  for (const k of ['day', 'money', 'tony', 'buzz', 'followers', 'heard']) if (st[k] != null) S[k] = st[k];
  if (st.team) for (const [who, sk] of Object.entries(st.team)) Object.assign(S.team[who] ||= {}, sk);
  if (st.speed != null) speed = st.speed;
  if (st.view) setView(st.view);
  // tesa: { orders: [[kind, colour], …], days, show: [bay, …] }: run the workshop that long, put the first finished
  // works on those bays, and leave the rest waiting for review.
  if (st.tesa) {
    const m = S.make;
    for (const [k, c] of st.tesa.orders || []) MK.addOrder(m, k, c, S.day);
    for (let i = 0; i < (st.tesa.days || 0) * 100; i++) workshop(0.01);
    for (const b of st.tesa.show || []) { const w = m.works.find(x => x.place === 'review'); if (w) { w.reviewed = true; MK.place(m, w, 'bay', b); m.lastNew = S.day; } }
    cards.length = 0; hideCard();
  }
  // cam: "island", "follow", or {x, z, h} in map cells (h: the camera's height; 9 close up, 560 the lagoon)
  if (st.cam === 'island' || st.cam === 'follow') setCam(st.cam);
  else if (st.cam) { setCam('free'); const c = typeof st.cam.at === 'string' ? M.pois[st.cam.at] : [st.cam.x ?? cam.x, st.cam.z ?? cam.z]; cam.x = cam.tx = c[0]; cam.z = cam.tz = c[1]; if (st.cam.h) cam.h = cam.th = clampH(st.cam.h); }
  hud();
  while (!R) await new Promise(ok => setTimeout(ok, 50));
  await R.endTalk?.();
  if (st.talk) { const { id, ...opts } = st.talk; R.duel(id, opts); }
  else if (st.duel) R.duel(st.duel);
}
if (camMode === 'free') { cam.x = cam.tx = M.pois.sanMarco[0]; cam.z = cam.tz = M.pois.sanMarco[1]; cam.h = cam.th = 90; setCam('free'); }
if (reduceMotion) { ROOT.querySelectorAll('[data-speed]').forEach(o => o.setAttribute('aria-pressed', String(o.dataset.speed === '0'))); toast('studio', t('toast.reduced'), 'ink'); }
press.inkScene(scene);
await breathe(0.92, 'warm');
resize();
raf = requestAnimationFrame(frame);
