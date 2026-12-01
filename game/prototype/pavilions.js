// THE STUDIO: the other national pavilions. This module is its own chunk: the city imports it once the game
// is running and the browser is idle, so the first load carries none of it. What it needs to draw the map
// (where each pavilion is, its colours, what kind of work it shows) is the small index pavilions.json; the
// words for one pavilion (its card, its gossip, its crit) are fetched only when that pavilion is tapped, gets
// close to a walk, or has something to say: pavilions/<locale>/<id>.json, a slice of
// resources/i18n/<locale>/game-pavilions.json (cut by game/tools/build.mjs, or by serve.mjs in development).
//
// On the map each pavilion is a little toy on a plinth in its colours, saying what is inside (a screen for
// video, a ring of speakers for sound, a vase for ceramics…), with a pennant. All of them are one merged mesh:
// one draw call for the whole Biennale.
const STAMP = typeof __TSG_I18N__ !== 'undefined' ? '?v=' + __TSG_I18N__ : '';

// ── The toys ────────────────────────────────────────────────────────────
// Each motif is a few primitives, in the pavilion's palette (a, b, c), on a plinth one cell across.
// Parts: [shape, w, h, d, x, y, z, colourIndex, rotY]. Shapes: box, cyl, ball, cone. Units are map cells.
const P = {
  video: [['box', 0.9, 0.62, 0.12, 0, 0.18, 0, 3], ['box', 0.78, 0.5, 0.02, 0, 0.24, 0.07, 1], ['box', 0.08, 0.18, 0.08, 0, 0, 0, 3]],
  sound: [0, 1, 2, 3, 4, 5].map(k => ['box', 0.16, 0.34, 0.16, Math.cos(k * 1.047) * 0.38, 0, Math.sin(k * 1.047) * 0.38, k % 2 ? 3 : 0, -k * 1.047]),
  textile: [['box', 0.06, 0.9, 0.06, -0.4, 0, 0, 3], ['box', 0.06, 0.9, 0.06, 0.4, 0, 0, 3], ['box', 0.86, 0.06, 0.06, 0, 0.86, 0, 3], ['box', 0.76, 0.66, 0.03, 0, 0.18, 0, 0], ['box', 0.76, 0.12, 0.035, 0, 0.42, 0, 1]],
  sculpture: [['box', 0.5, 0.36, 0.5, 0, 0, 0, 0, 0.2], ['ball', 0.34, 0.34, 0.34, 0.04, 0.52, 0, 1], ['cone', 0.24, 0.36, 0.24, -0.06, 0.82, 0, 2]],
  painting: [['box', 0.05, 0.86, 0.05, -0.18, 0, 0.12, 3], ['box', 0.05, 0.86, 0.05, 0.18, 0, 0.12, 3], ['box', 0.05, 0.86, 0.05, 0, 0, -0.2, 3, 0], ['box', 0.66, 0.5, 0.04, 0, 0.36, 0.1, 0], ['box', 0.36, 0.24, 0.045, -0.08, 0.46, 0.1, 1]],
  installation: [['box', 0.4, 0.4, 0.4, -0.22, 0, -0.1, 0, 0.3], ['box', 0.3, 0.6, 0.3, 0.2, 0, 0.12, 1, -0.2], ['box', 0.24, 0.24, 0.24, -0.12, 0.4, -0.1, 2, 0.6]],
  architecture: [['box', 0.18, 0.7, 0.3, -0.34, 0, 0, 0], ['box', 0.18, 0.7, 0.3, 0.34, 0, 0, 0], ['box', 0.86, 0.2, 0.34, 0, 0.7, 0, 1], ['cone', 0.7, 0.3, 0.34, 0, 0.9, 0, 2]],
  water: [['cyl', 0.9, 0.08, 0.9, 0, 0, 0, 3], ['cyl', 0.74, 0.1, 0.74, 0, 0.01, 0, 'water'], ['ball', 0.12, 0.12, 0.12, 0.12, 0.1, 0.08, 1]],
  plants: [['cyl', 0.34, 0.26, 0.34, -0.2, 0, 0, 0], ['ball', 0.44, 0.5, 0.44, -0.2, 0.3, 0, 'leaf'], ['cyl', 0.24, 0.2, 0.24, 0.26, 0, 0.12, 1], ['ball', 0.32, 0.38, 0.32, 0.26, 0.2, 0.12, 'leaf2']],
  light: [['box', 0.07, 0.9, 0.07, -0.3, 0, 0, 'glow'], ['box', 0.07, 0.9, 0.07, 0, 0, 0, 'glow2'], ['box', 0.07, 0.9, 0.07, 0.3, 0, 0, 'glow'], ['box', 0.8, 0.06, 0.2, 0, 0, 0, 3]],
  performance: [['cyl', 0.86, 0.12, 0.86, 0, 0, 0, 0], ['box', 0.12, 0.42, 0.12, 0, 0.12, 0, 1], ['ball', 0.14, 0.14, 0.14, 0, 0.58, 0, 'skin'], ['cone', 0.34, 0.5, 0.34, 0, 0.92, 0, 'glow']],
  ceramics: [['cyl', 0.3, 0.42, 0.3, -0.22, 0, 0, 0], ['ball', 0.32, 0.26, 0.32, -0.22, 0.34, 0, 0], ['cyl', 0.22, 0.6, 0.22, 0.2, 0, 0.08, 1], ['cyl', 0.16, 0.24, 0.16, 0.04, 0, -0.26, 2]],
  text: [['box', 0.06, 0.6, 0.06, 0, 0, 0, 3], ['box', 0.9, 0.42, 0.05, 0, 0.5, 0, 'paper'], ['box', 0.7, 0.05, 0.055, 0, 0.78, 0, 3], ['box', 0.5, 0.05, 0.055, -0.1, 0.66, 0, 3], ['box', 0.6, 0.05, 0.055, -0.05, 0.56, 0, 0]],
  archive: [['box', 0.6, 0.18, 0.44, 0, 0, 0, 'paper'], ['box', 0.56, 0.18, 0.4, 0.04, 0.18, 0, 1, 0.1], ['box', 0.52, 0.18, 0.4, -0.03, 0.36, 0, 'paper', -0.12], ['box', 0.46, 0.16, 0.36, 0.02, 0.54, 0, 0, 0.2]],
  digital: [['box', 0.6, 0.6, 0.6, 0, 0, 0, 3, 0.5], ['box', 0.62, 0.08, 0.62, 0, 0.3, 0, 'glow', 0.5], ['box', 0.3, 0.3, 0.3, 0, 0.6, 0, 1, 0.5]],
  mirror: [['cyl', 0.82, 0.06, 0.82, 0, 0, 0, 3], ['ball', 0.62, 0.62, 0.62, 0, 0.32, 0, 'chrome']],
  animals: [['box', 0.5, 0.26, 0.24, 0, 0.22, 0, 0], ['box', 0.2, 0.2, 0.18, 0.3, 0.38, 0, 0], ['box', 0.06, 0.22, 0.06, -0.18, 0, -0.08, 3], ['box', 0.06, 0.22, 0.06, 0.18, 0, -0.08, 3], ['box', 0.06, 0.22, 0.06, -0.18, 0, 0.08, 3], ['box', 0.06, 0.22, 0.06, 0.18, 0, 0.08, 3]],
  food: [['cyl', 0.86, 0.06, 0.86, 0, 0.36, 0, 'paper'], ['box', 0.06, 0.36, 0.06, 0, 0, 0, 3], ['ball', 0.2, 0.18, 0.2, -0.18, 0.42, 0.1, 0], ['ball', 0.22, 0.2, 0.22, 0.16, 0.42, -0.08, 1], ['ball', 0.18, 0.16, 0.18, 0.02, 0.42, 0.22, 2]],
  boat: [['box', 0.9, 0.18, 0.34, 0, 0.04, 0, 0], ['cone', 0.34, 0.3, 0.18, 0.52, 0.04, 0, 0, -Math.PI / 2], ['box', 0.04, 0.7, 0.04, 0, 0.2, 0, 3], ['box', 0.03, 0.5, 0.4, 0.06, 0.34, 0, 'paper']],
  smoke: [['cyl', 0.3, 0.3, 0.3, 0, 0, 0, 3], ['ball', 0.34, 0.3, 0.34, 0, 0.42, 0, 'smoke'], ['ball', 0.42, 0.36, 0.42, 0.12, 0.66, 0.06, 'smoke'], ['ball', 0.32, 0.3, 0.32, -0.08, 0.92, -0.04, 'smoke']],
  photography: [['box', 0.6, 0.38, 0.3, 0, 0.3, 0, 3], ['cyl', 0.24, 0.16, 0.24, 0, 0.36, 0.2, 1, 0], ['box', 0.04, 0.32, 0.04, -0.16, 0, 0, 3], ['box', 0.04, 0.32, 0.04, 0.16, 0, 0, 3], ['box', 0.12, 0.08, 0.08, 0.18, 0.68, 0, 'glow']],
  drawing: [['box', 0.8, 0.04, 0.6, 0, 0.3, 0, 'paper', 0.2], ['box', 0.06, 0.3, 0.06, -0.3, 0, -0.2, 3], ['box', 0.06, 0.3, 0.06, 0.3, 0, 0.2, 3], ['box', 0.5, 0.04, 0.04, -0.02, 0.34, 0.04, 0, 0.7], ['box', 0.36, 0.04, 0.04, 0.05, 0.34, -0.12, 1, -0.3]],
  inflatable: [['ball', 0.86, 0.8, 0.86, 0, 0.06, 0, 0], ['ball', 0.42, 0.4, 0.42, 0.24, 0.6, 0.12, 1], ['cyl', 0.04, 0.2, 0.04, 0, 0, 0, 3]],
  ruins: [['cyl', 0.2, 0.7, 0.2, -0.28, 0, 0, 'stone'], ['cyl', 0.2, 0.36, 0.2, 0.08, 0, 0.12, 'stone'], ['cyl', 0.2, 0.2, 0.2, 0.3, 0, -0.2, 'stone', 1.2], ['box', 0.5, 0.12, 0.2, -0.1, 0.7, 0, 0, 0.25]],
  furniture: [['box', 0.56, 0.06, 0.56, 0, 0.4, 0, 0], ['box', 0.06, 0.4, 0.06, -0.24, 0, -0.24, 3], ['box', 0.06, 0.4, 0.06, 0.24, 0, -0.24, 3], ['box', 0.06, 0.4, 0.06, -0.24, 0, 0.24, 3], ['box', 0.06, 0.4, 0.06, 0.24, 0, 0.24, 3], ['box', 0.56, 0.5, 0.06, 0, 0.46, -0.25, 1]],
  glass: [['cyl', 0.2, 0.5, 0.2, -0.22, 0, 0, 'glass'], ['ball', 0.34, 0.3, 0.34, 0.16, 0, 0.1, 'glass2'], ['cone', 0.2, 0.46, 0.2, 0.08, 0, -0.24, 'glass']],
  sand: [['cone', 0.9, 0.36, 0.9, 0, 0, 0, 'sand'], ['box', 0.05, 0.5, 0.05, 0.2, 0.1, 0.1, 3], ['box', 0.26, 0.16, 0.02, 0.32, 0.46, 0.1, 0]],
  ice: [['box', 0.4, 0.4, 0.4, -0.16, 0, 0, 'ice', 0.4], ['box', 0.3, 0.3, 0.3, 0.24, 0, 0.14, 'ice', -0.3], ['box', 0.26, 0.26, 0.26, 0, 0.4, 0, 'ice', 0.9]],
};
const ALIAS = { metal: 'sculpture', wood: 'installation', stone: 'ruins', paper: 'archive', ceramic: 'ceramics' };
const FIXED = { water: '#2cc7cf', leaf: '#5fae4b', leaf2: '#78c255', glow: '#ffe28a', glow2: '#f3eee2', skin: '#d9a77c', paper: '#f6f0e2', chrome: '#dfe6ea', smoke: '#e9e6e1', stone: '#e8dcc4', glass: '#9fd8e0', glass2: '#c6e8ec', sand: '#e7cc94', ice: '#d6eef5' };
const motifOf = m => P[m] ? m : P[ALIAS[m]] ? ALIAS[m] : null;
export const propOf = e => (e.m || []).map(motifOf).find(Boolean) || 'installation';

// Merged geometry: positions, normals and colours of every part of every toy, in one buffer.
function merge(THREE, parts) {
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  for (const g of parts) {
    const c = g.attributes.position.count;
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3);
    o += c; g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeBoundingSphere();
  return out;
}

export function createPavilions({ THREE, scene, index, locale }) {
  const all = index.filter(e => e.at);
  const S = 1.9;    // a toy is about two cells across (16 m): big enough to read from the walk's height
  const base = {
    box: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12).translate(0, 0.5, 0),
    ball: new THREE.SphereGeometry(0.5, 12, 8).translate(0, 0.5, 0),
    cone: new THREE.ConeGeometry(0.5, 1, 12).translate(0, 0.5, 0),
  };
  const tmp = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const piece = (shape, w, h, d, x, y, z, colour, rot, at, turn) => {
    const g = base[shape].toNonIndexed();
    e3.set(0, (rot || 0) + turn, 0); q.setFromEuler(e3);
    v.set(x, y, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn).multiplyScalar(S).add(at);
    m4.compose(v, q, sc.set(w * S, h * S, d * S)); g.applyMatrix4(m4);
    tmp.set(colour); const n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { c[i * 3] = tmp.r; c[i * 3 + 1] = tmp.g; c[i * 3 + 2] = tmp.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return g;
  };
  const parts = [];
  for (const e of all) {
    const pal = e.pal?.length ? e.pal : ['#e8312f', '#0078bf', '#ffe800'];
    const C = k => typeof k === 'string' ? FIXED[k] : k === 3 ? '#3a352e' : pal[k % pal.length];
    const at = new THREE.Vector3(e.at[0], 0, e.at[1]), turn = ((e.at[0] * 13 + e.at[1] * 7) % 6) * 0.5;
    parts.push(piece('box', 1.25, 0.14, 1.25, 0, 0, 0, '#f3eee2', 0, at, turn));                  // the plinth
    parts.push(piece('box', 1.1, 0.03, 1.1, 0, 0.14, 0, pal[0], 0, at, turn));                     // its top, in the first colour
    for (const p of P[propOf(e)]) parts.push(piece(p[0], p[1], p[2], p[3], p[4], p[5] + 0.17, p[6], C(p[7]), p[8], at, turn));
    // The pennant: a pole and a flag in the pavilion's colours.
    parts.push(piece('box', 0.03, 1.5, 0.03, 0.56, 0, 0.56, '#3a352e', 0, at, turn));
    pal.slice(0, 3).forEach((c, k) => parts.push(piece('box', 0.4, 0.09, 0.02, 0.77, 1.38 - k * 0.09, 0.56, c, 0, at, turn)));
  }
  const mesh = new THREE.Mesh(merge(THREE, parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
  scene.add(mesh);

  // Words, one pavilion at a time; kept for the session (and dropped when the language changes).
  const words = new Map();
  let wordsLocale = locale();
  function load(id) {
    if (wordsLocale !== locale()) { words.clear(); wordsLocale = locale(); }
    if (!words.has(id)) words.set(id, fetch(new URL(`pavilions/${locale()}/${id}.json${STAMP}`, import.meta.url)).then(r => r.ok ? r.json() : {}).catch(() => ({})));
    return words.get(id);
  }

  return {
    all, index,
    byId: id => index.find(e => e.id === id),
    load,
    // The pavilion nearest (x, y) in map cells, within r.
    nearest(x, y, r, skip) {
      let best = null, bd = r * r;
      for (const e of all) { if (skip?.(e)) continue; const dx = e.at[0] - x, dy = e.at[1] - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = e; } }
      return best;
    },
    // The card's picture: the pavilion's toy, big, on a ground of its colours.
    art: e => g => drawArt(g, e),
  };
}

// A flat, toy-like portrait of the pavilion for its card: three bands of its palette and its prop drawn in
// silhouette from the side, with the plinth and pennant.
function drawArt(g, e) {
  const pal = e.pal?.length ? e.pal : ['#e8312f', '#0078bf', '#ffe800'];
  g.fillStyle = 'rgba(27,26,23,.06)'; g.fillRect(0, 0, 280, 96);
  pal.slice(0, 3).forEach((c, k) => { g.fillStyle = c; g.globalAlpha = 0.22; g.fillRect(k * 94, 0, 94, 96); });
  g.globalAlpha = 1;
  const k = 64, cx = 140, floor = 84;
  g.fillStyle = '#f3eee2'; g.fillRect(cx - k * 0.66, floor - 9, k * 1.32, 9);
  g.fillStyle = pal[0]; g.fillRect(cx - k * 0.6, floor - 11, k * 1.2, 2);
  const C = c => typeof c === 'string' ? FIXED[c] : c === 3 ? '#3a352e' : pal[c % pal.length];
  const parts = [...P[propOf(e)]].sort((a, b) => a[6] - b[6]);
  for (const [shape, w, h, , x, y, , c] of parts) {
    const px = cx + x * k, top = floor - 11 - (y + h) * k, W = w * k, H = h * k;
    g.fillStyle = C(c); g.strokeStyle = '#1d1a17'; g.lineWidth = 1;
    g.beginPath();
    if (shape === 'ball') g.ellipse(px, top + H / 2, W / 2, H / 2, 0, 0, 7);
    else if (shape === 'cone') { g.moveTo(px - W / 2, top + H); g.lineTo(px, top); g.lineTo(px + W / 2, top + H); g.closePath(); }
    else g.rect(px - W / 2, top, W, H);
    g.fill(); g.stroke();
  }
  g.fillStyle = '#3a352e'; g.fillRect(cx + k * 0.62, floor - 11 - 1.5 * k * 0.7, 2, 1.5 * k * 0.7);
  pal.slice(0, 3).forEach((c, i) => { g.fillStyle = c; g.fillRect(cx + k * 0.62 + 2, floor - 11 - 1.5 * k * 0.7 + i * 6, 22, 6); });
}
