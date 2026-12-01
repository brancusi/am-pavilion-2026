// WORN SCREEN: one press for every scale of the game.
// Shapes: {pts, ink:{ink:tint}, key:px}  |  {pts, clean:'#hex', key}  (a work: its own colour, never worn)
//         {pts, line:px, lineInk:'blue', open:true}  (a drawn line on one plate)
window.Worn = (() => {
  const INK = { paper: '#f3eee2', pink: '#ff48b0', blue: '#0078bf', yellow: '#ffe800', teal: '#00a99d', orange: '#ff6c2f', black: '#1d1a17', red: '#e8312f' };
  const PLATES = ['yellow', 'teal', 'orange', 'pink', 'red', 'blue', 'black', 'paper'];
  const ANG = { yellow: 0, teal: 45, orange: 75, pink: 75, red: 45, blue: 15, black: 45 };
  // The closer you get, the more of the print you see.
  const PROFILES = {
    city:   { cell: 0, key: [1, 1], reg: 1, wear: .35, grain: .08, mottle: .10, keyW: 1 },
    street: { cell: 4, key: [2, 1], reg: 1.5, wear: .55, grain: .12, mottle: .14, keyW: 1 },
    room:   { cell: 6, key: [3, 2], reg: 2, wear: .7, grain: .14, mottle: .16, keyW: 1 },
    face:   { cell: 9, key: [6, 4], reg: 4, wear: 1, grain: .16, mottle: .2, keyW: 1 },
  };
  const REG = { blue: [1, -.7], pink: [-.6, .6], yellow: [-.4, .3], teal: [.6, .5], orange: [.5, -.4], red: [-.5, -.5] };

  function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  // A worn screen: squeegee streaks (long, horizontal), blocked mesh specks, a tired corner.
  function wearMask(w, h, seed = 7, amt = 1) {
    const L = Lab, r = rng(seed), n = new Float32Array(w * h);
    for (let i = 0; i < n.length; i++) n[i] = r();
    // streaks: blur mostly along x
    const t = new Float32Array(w * h), R = 30, P = new Float64Array(w + 1);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) P[x + 1] = P[x] + n[y * w + x];
      for (let x = 0; x < w; x++) { const a = Math.max(0, x - R), b = Math.min(w, x + R + 1); t[y * w + x] = (P[b] - P[a]) / (b - a); }
    }
    const streak = L.blur(t, w, h, 2);
    // normalise streaks
    let lo = 1, hi = 0; for (const v of streak) { if (v < lo) lo = v; if (v > hi) hi = v; }
    const sv = streak.map(v => (v - lo) / (hi - lo || 1));
    const blobs = L.blur(n, w, h, 6); let blo = 1, bhi = 0; for (const v of blobs) { if (v < blo) blo = v; if (v > bhi) bhi = v; }
    const r2 = rng(seed + 3);
    return sv.map((v, i) => {
      const b = (blobs[i] - blo) / (bhi - blo || 1);
      const streakHole = v > .86 ? Math.min(1, (v - .86) * 9) * .85 : 0;
      const blobHole = b > .8 ? Math.min(1, (b - .8) * 6) * .7 : 0;
      const speck = r2() < .006 ? 1 : 0;
      return Math.min(1, (streakHole + blobHole + speck) * amt);
    });
  }

  function print(shapes, w, h, opts = {}) {
    const pr = { ...PROFILES[opts.profile || 'room'], ...opts }, L = Lab;
    const cv = {}, cx = {};
    const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; return [c, x]; };
    for (const n of PLATES.concat(['key'])) { [cv[n], cx[n]] = mk(); cx[n].fillStyle = '#000'; cx[n].fillRect(0, 0, w, h); }
    const [spotC, spot] = mk();
    for (const s of shapes) {
      const p = new Path2D(); s.pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (!s.open) p.closePath();
      if (s.line) {      // a line on one plate, overprinting
        const c = s.lineInk === 'black' ? cx.key : cx[s.lineInk]; c.strokeStyle = '#fff'; c.globalAlpha = s.tint ?? 1; c.lineWidth = s.line; c.setLineDash(s.dash || []); c.stroke(p); c.setLineDash([]); c.globalAlpha = 1; continue;
      }
      if (s.clean) { spot.globalCompositeOperation = 'source-over'; spot.fillStyle = s.clean; spot.fill(p); }
      else { spot.globalCompositeOperation = 'destination-out'; spot.fillStyle = '#000'; spot.fill(p); spot.globalCompositeOperation = 'source-over'; }
      for (const n of PLATES) { const v = s.clean ? 0 : (s.ink[n] || 0), g = Math.round(v * 255); cx[n].fillStyle = `rgb(${g},${g},${g})`; cx[n].fill(p); }
      cx.key.fillStyle = '#000'; cx.key.fill(p);
      if (s.key) { cx.key.strokeStyle = '#fff'; cx.key.lineWidth = s.key * pr.keyW; cx.key.stroke(p); }
    }
    const read = n => { const d = cx[n].getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4] / 255; return a; };
    const wear = wearMask(w, h, opts.seed || 7, pr.wear);
    let seed = 11;
    const layers = [{ a: read('paper'), ink: INK.paper, mode: 'opaque' }];
    // works: their own colours, crisp, opaque, never worn
    const sd = spot.getImageData(0, 0, w, h).data;
    const inks = [];
    for (const n of PLATES) {
      if (n === 'paper') continue;
      const a = read(n); if (!a.some(v => v > 0)) continue;
      let plate;
      if (pr.cell) { const ht = L.halftone(a.map(v => v > .96 ? 0 : v), w, h, pr.cell, ANG[n]); plate = a.map((v, i) => v > .96 ? 1 : ht[i]); }
      else plate = a.map(v => v > .96 ? 1 : v * .92);          // flat tint at city scale: readable, no dots
      plate = L.mottle(L.grain(plate, pr.grain, seed++), w, h, pr.mottle, seed++).map((v, i) => v * (1 - wear[i]));
      const o = REG[n] || [0, 0];
      inks.push({ a: plate, ink: INK[n], dx: Math.round(o[0] * pr.reg), dy: Math.round(o[1] * pr.reg) });
    }
    layers.push(...inks);
    const key = read('key').map((v, i) => v * (1 - wear[i] * .6));
    layers.push({ a: L.grain(key, .08, 99), ink: INK.black, dx: pr.key[0], dy: pr.key[1] });
    const c = L.compose(w, h, INK[opts.bg || 'paper'], layers);
    // lay the works on top where nothing covered them, then their key
    const x = c.getContext('2d'), d = x.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < w * h; i++) { const a = sd[i * 4 + 3] / 255; if (!a) continue; for (let k = 0; k < 3; k++) p[i * 4 + k] = p[i * 4 + k] * (1 - a) + sd[i * 4 + k] * a; }
    x.putImageData(d, 0, 0);
    if (opts.workKey !== false) {   // a crisp key over the works only, in register
      const kd = cx.key.getImageData(0, 0, w, h).data, d2 = x.getImageData(0, 0, w, h), q = d2.data;
      for (let i = 0; i < w * h; i++) { if (!sd[i * 4 + 3] || !kd[i * 4]) continue; const v = kd[i * 4] / 255; for (let k = 0; k < 3; k++) q[i * 4 + k] = q[i * 4 + k] * (1 - v) + [29, 26, 23][k] * v; }
      x.putImageData(d2, 0, 0);
    }
    { const g = c.getContext('2d'), gd = g.getImageData(0, 0, w, h), q = gd.data, r = rng(41); for (let i = 0; i < w * h; i++) { const f = 1 - .07 * r(); q[i * 4] *= f; q[i * 4 + 1] *= f; q[i * 4 + 2] *= f; } g.putImageData(gd, 0, 0); }   // paper tooth over everything
    return c;
  }

  // Any picture (an avatar's SVG, a render) through the same drums: each pixel goes to the nearest ink recipe.
  const mix = rec => { const c = [243, 238, 226]; for (const [n, v] of Object.entries(rec)) { const I = Lab.hex(INK[n]); for (let k = 0; k < 3; k++) c[k] *= (1 - v + v * I[k] / 255); } return c; };
  function separate(img, w, h, recipes, opts = {}) {
    const pr = { ...PROFILES[opts.profile || 'face'], ...opts }, L = Lab;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, R = recipes.map(r => ({ r, c: r.rgb ? Lab.hex(r.rgb) : mix(r.ink) }));
    const plates = {}; for (const n of PLATES) plates[n] = new Float32Array(w * h);
    const key = new Float32Array(w * h), alpha = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const al = d[i * 4 + 3] / 255; alpha[i] = al; if (al < .05) continue;
      let best = 0, bd = 1e9; for (let j = 0; j < R.length; j++) { const q = R[j].c, dr = d[i * 4] - q[0], dg = d[i * 4 + 1] - q[1], db = d[i * 4 + 2] - q[2], dd = dr * dr * .3 + dg * dg * .59 + db * db * .11; if (dd < bd) { bd = dd; best = j; } }
      const rec = R[best].r;
      if (rec.key) { key[i] = al; continue; }
      for (const [n, v] of Object.entries(rec.ink)) plates[n][i] = v * al;
      plates.paper[i] = al;
    }
    const wear = wearMask(w, h, opts.seed || 5, pr.wear); let seed = 3;
    const layers = [{ a: plates.paper, ink: INK.paper, mode: 'opaque' }];
    for (const n of PLATES) {
      if (n === 'paper') continue; const a = plates[n]; if (!a.some(v => v > 0)) continue;
      let plate;
      if (pr.cell) { const ht = L.halftone(a.map(v => v > .96 ? 0 : v), w, h, pr.cell, ANG[n]); plate = a.map((v, i) => v > .96 ? 1 : ht[i]); }
      else plate = a.map(v => v > .96 ? 1 : v * .92);
      plate = L.mottle(L.grain(plate, pr.grain, seed++), w, h, pr.mottle, seed++).map((v, i) => v * (1 - wear[i]));
      const o = REG[n] || [0, 0];
      layers.push({ a: plate, ink: INK[n], dx: Math.round(o[0] * pr.reg), dy: Math.round(o[1] * pr.reg) });
    }
    layers.push({ a: L.grain(key.map((v, i) => v * (1 - wear[i] * .5)), .06, 9), ink: INK.black, dx: pr.key[0], dy: pr.key[1] });
    const out = L.compose(w, h, INK[opts.bg || 'paper'], layers);
    if (opts.transparent) {      // keep the figure's silhouette (plus the key's offset) on a transparent ground
      const o = out.getContext('2d'), od = o.getImageData(0, 0, w, h), p = od.data, sh = Lab.shift(alpha, w, h, pr.key[0], pr.key[1]), sk = Lab.shift(key, w, h, pr.key[0], pr.key[1]);
      for (let i = 0; i < w * h; i++) p[i * 4 + 3] = Math.round(255 * Math.min(1, Math.max(alpha[i], sh[i] * sk[i] > 0 ? 1 : sh[i] * 0, sk[i])));
      o.putImageData(od, 0, 0);
    }
    return out;
  }
  return { INK, PROFILES, print, separate, wearMask, mix };
})();
