// Venice as turf: each sestiere printed in its gang's ink, organic borders, the Biennale as a pink blob,
// the tourist arteries as suitcase-wheel tracks on a yellow heat. Runs in a page after lab/recipes/worn.
window.Turf = (() => {
  const I = Worn.INK, L = Lab;
  // Each zone: [ink, amount] plates (overprints make the third colours).
  const LOOK = {
    cannaregio: [['teal', .9]],
    castello: [['blue', .55], ['pink', .55]],          // violet
    sanmarco: [['yellow', 1]],
    sanpolo: [['yellow', .75], ['teal', .8]],          // market green
    santacroce: [['black', .32]],                      // concrete grey: buses, cars, the car park
    dorsoduro: [['red', .9]],
    giudecca: [['orange', .85]],
    sangiorgio: [['black', .18]],
    none: [['black', .18]],
  };
  function draw(V, T, blob, crop, sc, opt = {}) {
    const g = Recipes.decode(V), K = V.kinds, [cx, cy, cw, ch] = crop, w = cw * sc, h = ch * sc, n = w * h;
    const zg = Uint8Array.from(atob(T.zone), c => c.charCodeAt(0));
    const kind = new Uint8Array(n), zone = new Uint8Array(n), bl = new Float32Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (cy + ((y / sc) | 0)) * V.w + cx + ((x / sc) | 0); kind[y * w + x] = g[s]; zone[y * w + x] = zg[s]; bl[y * w + x] = blob[s]; }
    const water = Float32Array.from(kind, k => k === K.LAGOON || k === K.CANAL ? 1 : 0);
    const canal = Float32Array.from(kind, k => k === K.CANAL ? 1 : 0);
    const block = Float32Array.from(kind, k => k === K.BLOCK || k === K.LANDMARK || k === K.PAVILION || k === K.TESA ? 1 : 0);
    const open = Float32Array.from(kind, k => k === K.CAMPO || k === K.GRASS ? 1 : 0);
    const wear = Worn.wearMask(w, h, 5, .35);
    const worn = (a, s) => L.mottle(L.grain(a, .08, s), w, h, .1, s + 1).map((v, i) => v * (1 - wear[i] * .8));
    // Biennale blob, softened into an organic shape.
    const noise = (cell, seed) => { let r = seed * 7919; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; const gw = Math.ceil(V.w / cell) + 2, gh = Math.ceil(V.h / cell) + 2, G = Float32Array.from({ length: gw * gh }, rnd);
      return Float32Array.from({ length: n }, (_, i) => { const X = (cx + (i % w) / sc) / cell, Y = (cy + ((i / w) | 0) / sc) / cell, x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
        return G[y0 * gw + x0] * (1 - sx) * (1 - sy) + G[y0 * gw + x0 + 1] * sx * (1 - sy) + G[(y0 + 1) * gw + x0] * (1 - sx) * sy + G[(y0 + 1) * gw + x0 + 1] * sx * sy; }); };
    const N1 = noise(22, opt.seed || 3), N2 = noise(8, 9);
    const base = L.blur(L.blur(bl, w, h, 7 * sc), w, h, 5 * sc);
    const B = L.thresh(L.blur(base.map((v, i) => v + ((N1[i] - .5) * 1.05 + (N2[i] - .5) * .26) * Math.min(1, v * 3)), w, h, 2 * sc), .42, .05);
    const layers = [];
    { const wa = water.map((v, i) => v * (canal[i] ? .95 : .55) * (1 - B[i] * .88)); const lag = opt.waterDot ? wa.map((v, i) => canal[i] ? v : 0) : wa;
      layers.push({ a: worn(lag, 2), ink: I.blue, dx: 1, dy: -1 });
      if (opt.waterDot) layers.push({ a: L.halftone(wa.map((v, i) => canal[i] ? 0 : v), w, h, opt.waterDot, 15), ink: I.blue, dx: 1, dy: -1 }); }
    T.zones.forEach((z, zi) => {
      const m = Float32Array.from(zone, v => v === zi ? 1 : 0);
      if (!m.some(v => v)) return;
      const inB = z === 'castello' ? B : null;
      for (const [ink, amt] of LOOK[z] || LOOK.none) {
        const a = m.map((v, i) => { if (!v) return 0; const out = inB ? 1 - inB[i] : 1; return out * amt * (block[i] ? 1 : open[i] ? .5 : .28); });
        layers.push({ a: worn(a, zi * 7 + ink.length), ink: I[ink] });
      }
    });
    // The Biennale: pink land, pink dots on the water round it.
    const land = water.map(v => 1 - v);
    layers.push({ a: worn(B.map((v, i) => v * land[i] * (block[i] ? 1 : open[i] ? .55 : .35)), 41), ink: I.pink });
    layers.push({ a: L.halftone(B.map((v, i) => v * water[i] * .5), w, h, opt.dot || 9, 75), ink: I.pink });
    // Turf rims: a bright band inside each zone's softened outline, and the key line round it.
    const rimR = Math.max(2, Math.round(sc * 1.3)), keyA = new Float32Array(n);
    T.zones.forEach((z, zi) => {
      if (z === 'none') return;
      const m = Float32Array.from(zone, v => v === zi ? 1 : 0); if (!m.some(v => v)) return;
      let s = L.thresh(L.blur(m, w, h, 3 * sc), .5, .08);
      if (z === 'castello') s = s.map((v, i) => v * (1 - B[i]));
      const e = L.blur(s, w, h, rimR);
      const band = s.map((v, i) => v > .5 && e[i] < .93 ? 1 : 0);
      for (const [ink] of LOOK[z]) layers.push({ a: worn(band, zi + 60), ink: I[ink] });
      const k = L.blur(s, w, h, 1); for (let i = 0; i < n; i++) if (k[i] > .25 && k[i] < .75) keyA[i] = 1;
    });
    { const e = L.blur(B, w, h, rimR + 1); const band = B.map((v, i) => v > .5 && e[i] < .9 ? 1 : 0); layers.push({ a: worn(band, 77), ink: I.pink });
      const k = L.blur(B, w, h, 1); for (let i = 0; i < n; i++) if (k[i] > .2 && k[i] < .8) keyA[i] = 1; }
    layers.push({ a: L.grain(keyA, .15, 90).map((v, i) => v * (1 - wear[i] * .5)), ink: I.black, dx: 2, dy: 2 });
    const c = L.compose(w, h, I.paper, layers), x = c.getContext('2d');
    const P = ([gx, gy]) => [(gx - cx + .5) * sc, (gy - cy + .5) * sc];
    const smooth = (pts, it = 3) => { let p = pts; for (let k = 0; k < it; k++) { const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [c2, d] = p[i + 1]; o.push([a * .75 + c2 * .25, b * .75 + d * .25], [a * .25 + c2 * .75, b * .25 + d * .75]); } o.push(p.at(-1)); p = o; } return p; };
    const stroke = (pts, col, lw, dash = [], comp = 'multiply') => { x.save(); x.globalCompositeOperation = comp; x.strokeStyle = col; x.lineWidth = lw; x.lineJoin = 'round'; x.lineCap = 'round'; x.setLineDash(dash); x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); x.restore(); };
    const offset = (pts, d) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * d, p[1] + dx / l * d]; });
    // Vaporetto line 1 down the Grand Canal.
    stroke(smooth(V.routes.grandCanal.map(P), 2), I.paper, Math.max(2, sc * .8), [sc * 3, sc * 3], 'source-over');
    // Rail and road from the mainland.
    if (opt.rail) { const r = opt.rail.map(P); stroke(r, I.black, sc * 1.4); stroke(r, I.black, sc * 3.2, [sc * .6, sc * 2.4]); }
    // Arteries: heat, then two wheel tracks.
    for (const a of opt.arteries || []) {
      const pts = smooth(T.routes[a.id].map(P), 3);
      stroke(pts, I.paper, (a.heatW + 1.6) * sc, [], 'source-over');
      stroke(pts, a.heat, a.heatW * sc, [], 'source-over');
      for (const s of [-1, 1]) stroke(offset(pts, s * a.gap * sc), a.track, Math.max(1.5, sc * .55), [sc * 1.6, sc * 1.1], 'source-over');
    }
    return c;
  }
  return { draw, LOOK };
})();
