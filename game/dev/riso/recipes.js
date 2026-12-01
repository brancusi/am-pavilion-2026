// Recipes: each returns { name: canvas }. INK is the drum set (riso standard-ish inks).
window.INK = { paper: '#f3eee2', pink: '#ff48b0', blue: '#0078bf', yellow: '#ffe800', teal: '#00a99d', orange: '#ff6c2f', black: '#1d1a17', red: '#e8312f' };
window.Recipes = {
  // ── Venice from the game's 8 m grid ──
  decode(V) {
    const g = new Uint8Array(V.w * V.h); let i = 0;
    for (let k = 0; k < V.rle.length; k += 2) { g.fill(V.rle[k], i, i + V.rle[k + 1]); i += V.rle[k + 1]; }
    return g;
  },
  // Scale the grid (crop in cells) to pixels: returns per-pixel kind
  raster(V, g, crop, s) {
    const [cx, cy, cw, ch] = crop, w = cw * s, h = ch * s, o = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[y * w + x] = g[(cy + ((y / s) | 0)) * V.w + cx + ((x / s) | 0)];
    return { k: o, w, h };
  },
  mapPop(V) {
    const L = Lab, K = V.kinds, g = this.decode(V), { k, w, h } = this.raster(V, g, [0, 40, 660, 330], 2);
    const is = set => { const a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = set.includes(k[i]) ? 1 : 0; return a; };
    const water = is([K.LAGOON, K.CANAL]), block = is([K.BLOCK, K.LANDMARK, K.COURT]), campo = is([K.CAMPO, K.GRASS]), ours = is([K.TESA, K.PAVILION]);
    // hand-cut fills: softened then cut again, so the colour never quite follows the line
    const cut = (a, r, t) => L.thresh(L.blur(a, w, h, r), t, 0.08);
    const land = 1;
    const coast = L.thresh(L.blur(water, w, h, 1), 0.5, 0.05).map((v, i, A) => Math.min(1, (Math.abs(v - (A[i + 1] || 0)) + Math.abs(v - (A[i + w] || 0)) + Math.abs(v - (A[i + 2] || 0)) + Math.abs(v - (A[i + 2 * w] || 0))) * 1.2));
    return { 'map-pop': L.compose(w, h, INK.yellow, [
      { a: cut(water, 2, 0.5), ink: INK.pink, mode: 'opaque' },
      { a: L.mottle(L.grain(cut(block, 2, 0.32), 0.12, 3), w, h, 0.25, 2), ink: INK.blue, mode: 'opaque', dx: 2, dy: 1 },
      { a: cut(campo, 2, 0.35), ink: INK.paper, mode: 'opaque' },
      { a: cut(ours, 3, 0.25), ink: INK.orange, mode: 'opaque' },
      { a: L.grain(coast, 0.2, 5), ink: INK.black, dx: 5, dy: 4 },
    ]) };
  },
  mapRiso(V) {
    const L = Lab, K = V.kinds, g = this.decode(V), { k, w, h } = this.raster(V, g, [330, 140, 236, 160], 6);
    const is = set => { const a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = set.includes(k[i]) ? 1 : 0; return a; };
    const water = is([K.LAGOON, K.CANAL]), block = is([K.BLOCK, K.LANDMARK, K.COURT, K.PAVILION]), campo = is([K.CAMPO]), grass = is([K.GRASS]), ours = is([K.TESA]), mil = is([K.QUAY, K.BRIDGE]);
    const blue = L.halftone(L.blur(water, w, h, 3).map(v => v * 0.42), w, h, 7, 15);
    const blueGrass = L.halftone(grass.map(v => v * 0.35), w, h, 7, 15);
    const pinkBlocks = L.mottle(L.grain(L.thresh(L.blur(block, w, h, 1), 0.5, 0.1), 0.18, 7), w, h, 0.25, 4);
    const pinkCampo = L.halftone(L.blur(campo, w, h, 2).map(v => v * 0.3), w, h, 6, 75);
    return { 'map-riso': L.compose(w, h, INK.paper, [
      { a: L.grain(blue.map((v, i) => Math.max(v, blueGrass[i])), 0.15, 2), ink: INK.blue, dx: 3, dy: -2 },
      { a: pinkBlocks.map((v, i) => Math.max(v * 0.92, pinkCampo[i] * 0.9)), ink: INK.pink },
      { a: L.grain(L.blur(ours, w, h, 1), 0.1, 9), ink: INK.blue, dx: 3, dy: -2 },
    ]) };
  },
  // ── A photograph or render through three drums (halftone) ──
  riso3(img, name, w, h, crop, { cell = 5, inks = ['blue', 'pink', 'yellow'], gamma = 1 } = {}) {
    const L = Lab, d = L.pixels(img, w, h, crop);
    const raw = L.map(d, (r, g, b) => 1 - L.lum(r, g, b)), sorted = Float32Array.from(raw).sort(), lo = sorted[(sorted.length * 0.04) | 0], hi = sorted[(sorted.length * 0.97) | 0];
    const dark = raw.map(v => Math.pow(Math.max(0, Math.min(1, (v - lo) / (hi - lo))), gamma));
    const light = dark.map(v => 1 - v);
    const red = L.map(d, (r, g, b) => Math.max(0, Math.min(1, (r - Math.max(g, b)) / 120)));
    const warm = L.map(d, (r, g, b) => Math.max(0, Math.min(1, ((r + g) / 2 - b) / 140 + (r < 90 && g > 120 && b > 120 ? 0 : 0))));
    const cool = L.map(d, (r, g, b) => Math.max(0, Math.min(1, (Math.max(g, b) - r) / 110)));
    const a1 = L.halftone(dark.map((v, i) => Math.max(0, v * 0.95 - red[i] * 0.25 + cool[i] * 0.6)), w, h, cell, 15);
    const a2 = L.halftone(red.map((v, i) => Math.min(1, v * 1.3 + dark[i] * 0.3) * (1 - Math.pow(light[i], 6))), w, h, cell, 75);
    const a3 = L.halftone(warm.map((v, i) => v * 0.8 * (1 - Math.pow(light[i], 4))), w, h, cell, 0);
    return { [name]: L.compose(w, h, INK.paper, [
      { a: L.grain(a3, 0.2, 1), ink: INK[inks[2]], dx: -2, dy: 1 },
      { a: L.grain(a2, 0.2, 2), ink: INK[inks[1]] },
      { a: L.grain(a1, 0.2, 3), ink: INK[inks[0]], dx: 3, dy: -2 },
    ]) };
  },
  // ── Silkscreen, the Factory way: flat colour cut by hand, then the black screen on top, off register ──
  screen(img, name, w, h, crop, way, { key = 0.3, keyBlur = 1, off = [6, 4], cutBlur = 3 } = {}) {
    const L = Lab, d = L.pixels(img, w, h, crop);
    const cls = f => L.thresh(L.blur(L.map(d, f), w, h, cutBlur), 0.5, 0.12);
    const red = cls((r, g, b) => r > 120 && r > g * 1.8 && r > b * 1.6 ? 1 : 0);
    const green = cls((r, g, b) => g > r * 1.25 && g > b * 1.05 && g > 70 ? 1 : 0);
    const white = cls((r, g, b) => r > 185 && g > 185 && b > 175 && Math.max(r, g, b) - Math.min(r, g, b) < 40 ? 1 : 0);
    const teal = cls((r, g, b) => b > r * 1.25 && g > r * 1.15 && g > 110 ? 1 : 0);
    const skin = cls((r, g, b) => r > 140 && g > 90 && b > 60 && r > g * 1.15 && r < g * 1.7 && b < g ? 1 : 0);
    const k = L.thresh(L.blur(L.map(d, (r, g, b) => 1 - L.lum(r, g, b)), w, h, keyBlur), 1 - key, 0.1);
    const layers = [];
    if (way.skin) layers.push({ a: skin, ink: INK[way.skin], mode: 'opaque' });
    layers.push({ a: white, ink: INK[way.white || 'paper'], mode: 'opaque' }, { a: red, ink: INK[way.red], mode: 'opaque' }, { a: green, ink: INK[way.green], mode: 'opaque' }, { a: teal, ink: INK[way.teal || way.green], mode: 'opaque' });
    layers.push({ a: L.mottle(L.grain(k, 0.08, 4), w, h, 0.1, 6), ink: INK.black, dx: off[0], dy: off[1] });
    return { [name]: L.compose(w, h, INK[way.bg], layers) };
  },
  // The studio render as a screenprint: classes by colour, black key from the shadows
  studioPop(img, name, w, h, crop, way) {
    const L = Lab, d = L.pixels(img, w, h, crop), B = 3;
    const cls = f => L.thresh(L.blur(L.map(d, f), w, h, B), 0.5, 0.15);
    const water = cls((r, g, b) => g > 150 && b > 150 && r < 90 ? 1 : 0);
    const brick = cls((r, g, b) => r > 90 && r > g * 1.35 && r > b * 1.5 && L.lum(r, g, b) < 0.6 ? 1 : 0);
    const floor = cls((r, g, b) => L.lum(r, g, b) > 0.82 ? 1 : 0);
    const grey = cls((r, g, b) => Math.max(r, g, b) - Math.min(r, g, b) < 22 && L.lum(r, g, b) > 0.35 && L.lum(r, g, b) < 0.8 ? 1 : 0);
    const k = L.thresh(L.blur(L.map(d, (r, g, b) => 1 - L.lum(r, g, b)), w, h, 1), 0.62, 0.1);
    return { [name]: L.compose(w, h, INK[way.bg], [
      { a: floor, ink: INK[way.floor], mode: 'opaque' },
      { a: grey, ink: INK[way.grey], mode: 'opaque' },
      { a: brick, ink: INK[way.brick], mode: 'opaque' },
      { a: water, ink: INK[way.water], mode: 'opaque' },
      { a: L.mottle(L.grain(k, 0.2, 8), w, h, 0.3, 3), ink: INK.black, dx: 5, dy: 3 },
    ]) };
  },
};
