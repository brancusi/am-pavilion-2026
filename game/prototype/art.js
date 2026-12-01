// The works, drawn. THE WORK IS NEVER PRINTED (the Artwork board): its own colours exact, no dots, no wear, no
// misregister, a crisp key line in register. The world around it is printed. One description per work (boxes
// in metres: x along, y up, z toward the viewer, the floor at 0) gives the same drawing everywhere: the model in
// the hall (studio.js), the views on the review card, the chip on the floor plan.
import { CAT } from './make.js';

export function shapeOf(k, cols = CAT[k]?.cols || ['#e8312f']) {
  const c = i => cols[i % cols.length], B = [];
  const box = (x, y, z, w, h, d, col, rx = 0) => B.push({ x, y, z, w, h, d, c: col, rx });
  if (k === 'unit') {
    if (cols.length > 1) { box(0, 0, 0, 0.62, 0.1, 0.3, c(1)); box(0, 0.1, 0, 0.62, 0.72, 0.3, c(0)); box(0, 0.82, 0, 0.5, 0.16, 0.3, c(0)); }
    else box(0, 0, 0, 0.5, 0.9, 0.4, c(0));
  } else if (k === 'slab') { box(0, 0, 0, 1.3, 0.08, 0.42, c(0)); box(0, 0.08, 0, 1.2, 0.8, 0.14, c(0)); }
  else if (k === 'flag') { for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) box((i - 1) * 0.75, 0, (r - 0.5) * 0.9, 0.62, 1.2, 0.29, c(i)); }
  else if (k === 'seven') {
    box(0, 0, 0, 0.36, 1.0, 0.36, '#fbf9f4'); box(0, 1.0, 0, 0.89, 0.076, 0.076, '#ccc9ca');
    for (let i = 0; i < 7; i++) box((i - 3) * 0.127, 1.076, 0, 0.12, 0.229, 0.025, c(i));
  } else if (k === 'column') box(0, 0, 0, 0.6, 2.4, 0.6, c(0));
  else if (k === 'whos') {
    for (let i = 0; i < 3; i++) { box((i - 1) * 1.02, 0, -0.2, 0.9, 1.8, 0.08, c(i)); box((i - 1) * 1.02 + 0.25, 0, 0.2, 0.08, 1.95, 0.08, '#c9a46a', -0.39); }
  } else if (k === 'bigRed') {
    for (const x of [-1.2, 1.2]) box(x, 0, 0, 0.28, 0.15, 0.7, c(1));
    box(0, 0.15, 0, 3.1, 1.4, 0.78, c(0));
    [c(2), c(0), c(3), c(4)].forEach((col, i) => box(0.9, 1.55 + i * 0.3, 0, 0.42, 0.3, 0.42, col));
  }
  return B;
}
// Footprint (w, d) and height, for placing and fitting.
export function sizeOf(B) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, h = 0;
  for (const b of B) { x0 = Math.min(x0, b.x - b.w / 2); x1 = Math.max(x1, b.x + b.w / 2); z0 = Math.min(z0, b.z - b.d / 2 - b.h * Math.abs(Math.sin(b.rx))); z1 = Math.max(z1, b.z + b.d / 2); h = Math.max(h, b.y + b.h); }
  return { w: x1 - x0, d: z1 - z0, h };
}

// ── In the hall (three.js) ──────────────────────────────────────────────
// A clean material: flagged so the press leaves it unprinted (press.js, inkify).
export function workMesh(THREE, B, cache = new Map()) {
  const g = new THREE.Group();
  for (const b of B) {
    let m = cache.get(b.c);
    if (!m) { m = new THREE.MeshLambertMaterial({ color: b.c }); m.userData.clean = true; cache.set(b.c, m); }
    const o = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), m);
    o.geometry.translate(0, b.h / 2, 0);
    o.position.set(b.x, b.y, b.z); o.rotation.x = b.rx;
    g.add(o);
  }
  return g;
}

// ── On paper (2D canvas) ────────────────────────────────────────────────
const VIEWS = {
  iso: { yaw: -0.62, pitch: 0.52 }, front: { yaw: 0, pitch: 0.0001 }, side: { yaw: Math.PI / 2, pitch: 0.0001 },
  top: { yaw: 0, pitch: Math.PI / 2 - 0.0001 }, street: { yaw: -0.5, pitch: 0.28 },
};
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = v => Math.round(Math.min(255, v * k)).toString(16).padStart(2, '0'); return '#' + f(n >> 16 & 255) + f(n >> 8 & 255) + f(n & 255); };
// Every face of every box, projected, back to front: the colour exact on the face that looks at you most, a
// little darker on the others so the form reads, and the key line in register.
function faces(B, view) {
  const { yaw, pitch } = VIEWS[view], cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const P = (x, y, z) => { const X = x * cy + z * sy, Z = -x * sy + z * cy; return [X, -(y * cp - Z * sp), y * sp + Z * cp]; };
  const out = [];
  for (const b of B) {
    const cr = Math.cos(b.rx), sr = Math.sin(b.rx);
    const V = [];
    for (const [dx, dy, dz] of [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]]) {
      const lx = dx * b.w / 2, ly = dy * b.h, lz = dz * b.d / 2;
      const ry = ly * cr - lz * sr, rz = ly * sr + lz * cr;
      V.push(P(b.x + lx, b.y + ry, b.z + rz));
    }
    const F = [[[0, 1, 2, 3], 0.62], [[4, 5, 6, 7], 1], [[3, 2, 6, 7], 0.9], [[0, 1, 5, 4], 0.9], [[1, 2, 6, 5], 0.78], [[0, 3, 7, 4], 0.78]];
    for (const [ix, k] of F) {
      const pts = ix.map(i => V[i]);
      const area = pts.reduce((a, p, i) => { const q = pts[(i + 1) % 4]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
      out.push({ pts, z: pts.reduce((a, p) => a + p[2], 0) / 4, c: b.c, k, area: Math.abs(area) });
    }
  }
  // Back to front (the far faces are covered by the near ones); faces seen edge-on are left out.
  const big = Math.max(...out.map(f => f.area));
  return out.filter(f => f.area > big * 0.004).sort((a, b) => a.z - b.z);
}
export function drawWork(g, B, view, x, y, w, h, { pad = 10, line = 2 } = {}) {
  const F = faces(B, view);
  if (!F.length) return;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const f of F) for (const [px, py] of f.pts) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
  const s = Math.min((w - pad * 2) / Math.max(0.01, x1 - x0), (h - pad * 2) / Math.max(0.01, y1 - y0));
  const ox = x + w / 2 - (x0 + x1) / 2 * s, oy = y + h - pad - y1 * s;
  g.lineJoin = 'round'; g.lineWidth = line; g.strokeStyle = '#1d1a17';
  // The faces that look most at you keep the colour exact; the brightest becomes 1.
  const kMax = Math.max(...F.map(f => f.k));
  for (const f of F) {
    g.beginPath(); f.pts.forEach(([px, py], i) => (i ? g.lineTo : g.moveTo).call(g, ox + px * s, oy + py * s)); g.closePath();
    g.fillStyle = f.k === kMax ? f.c : shade(f.c, 0.82 + 0.18 * f.k); g.fill(); g.stroke();
  }
  return s;
}
// The street behind a walked work: printed (pink pavement in dots, blue sky plate, a key-line portico).
export function drawStreet(g, x, y, w, h) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = '#f3eee2'; g.fillRect(x, y, w, h);
  g.fillStyle = '#0078bf'; g.fillRect(x, y, w, h * 0.55);
  g.fillStyle = '#ff48b0';
  for (let yy = y + h * 0.6; yy < y + h; yy += 7) for (let xx = x + ((yy / 7) % 2) * 3.5; xx < x + w; xx += 7) { g.beginPath(); g.arc(xx, yy, 2.1, 0, 7); g.fill(); }
  g.strokeStyle = '#1d1a17'; g.lineWidth = 3; g.fillStyle = '#f3eee2';
  for (let i = 0; i < 5; i++) { const cx = x + w * (0.1 + i * 0.2); g.fillRect(cx - 14, y + h * 0.18, 28, h * 0.42); g.strokeRect(cx - 14, y + h * 0.18, 28, h * 0.42); }
  g.fillRect(x, y + h * 0.12, w, 14); g.strokeRect(x - 2, y + h * 0.12, w + 4, 14);
  g.restore();
}
// The 12 px chip: the work from above, in its colours.
export function chip(g, B, x, y, s = 12) { drawWork(g, B, 'top', x, y, s, s, { pad: 0.5, line: 1 }); }
