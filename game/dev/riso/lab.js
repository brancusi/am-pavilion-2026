// Riso / silkscreen lab: runs in a page (playwright), works on ImageData. Everything returns canvases.
window.Lab = (() => {
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function pixels(img, w, h, crop) {
    const c = canvas(w, h), x = c.getContext('2d');
    if (crop) x.drawImage(img, crop[0], crop[1], crop[2], crop[3], 0, 0, w, h); else x.drawImage(img, 0, 0, w, h);
    return x.getImageData(0, 0, w, h);
  }
  // Float maps (0..1), w*h
  function map(d, f) { const n = d.width * d.height, o = new Float32Array(n), p = d.data; for (let i = 0; i < n; i++) o[i] = f(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]); return o; }
  const lum = (r, g, b) => (0.3 * r + 0.59 * g + 0.11 * b) / 255;
  function blur(a, w, h, r) {
    if (r <= 0) return a;
    const t = new Float32Array(a.length), o = new Float32Array(a.length), k = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[y * w + x] = s / k; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / k; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
    return o;
  }
  const thresh = (a, t, soft = 0.04) => a.map(v => Math.max(0, Math.min(1, (v - t) / soft + 0.5)));
  // Halftone: coverage a (0..1 ink amount) → dot mask, cell px, angle deg.
  function halftone(a, w, h, cell, angle, gain = 1) {
    const o = new Float32Array(a.length), c = Math.cos(angle * Math.PI / 180), s = Math.sin(angle * Math.PI / 180);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x * c + y * s, v = -x * s + y * c;
      const cu = (Math.floor(u / cell) + 0.5) * cell, cv = (Math.floor(v / cell) + 0.5) * cell;
      const sx = Math.round(cu * c - cv * s), sy = Math.round(cu * s + cv * c);
      const amt = Math.min(1, a[Math.min(h - 1, Math.max(0, sy)) * w + Math.min(w - 1, Math.max(0, sx))] * gain);
      const r = cell * 0.72 * Math.sqrt(amt), du = u - cu, dv = v - cv, d = Math.sqrt(du * du + dv * dv);
      o[y * w + x] = Math.max(0, Math.min(1, r - d + 0.5));
    }
    return o;
  }
  // Riso ink texture: uneven density, flecks of paper.
  function grain(a, amt = 0.25, seed = 1) {
    let s = seed * 9301 + 49297; const rnd = () => (s = (s * 233280 + 49297) % 2147483647) / 2147483647;
    const n = new Float32Array(a.length); for (let i = 0; i < a.length; i++) n[i] = rnd();
    return a.map((v, i) => v * (1 - amt * n[i]) * (n[i] < 0.015 ? 0.2 : 1));
  }
  function mottle(a, w, h, amt = 0.18, seed = 2) {   // large soft unevenness, like a drum running low
    let s = seed * 7919; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const g = 24, gw = Math.ceil(w / g) + 1, gh = Math.ceil(h / g) + 1, grid = new Float32Array(gw * gh).map(() => rnd());
    return a.map((v, i) => { const x = i % w, y = (i / w) | 0, gx = x / g, gy = y / g, x0 = gx | 0, y0 = gy | 0, fx = gx - x0, fy = gy - y0;
      const q = grid[y0 * gw + x0] * (1 - fx) * (1 - fy) + grid[y0 * gw + x0 + 1] * fx * (1 - fy) + grid[(y0 + 1) * gw + x0] * (1 - fx) * fy + grid[(y0 + 1) * gw + x0 + 1] * fx * fy;
      return v * (1 - amt * q); });
  }
  function shift(a, w, h, dx, dy) { const o = new Float32Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const sx = x - dx, sy = y - dy; if (sx >= 0 && sy >= 0 && sx < w && sy < h) o[y * w + x] = a[sy * w + sx]; } return o; }
  // Compose: paper, then layers {a, ink, dx, dy, mode:'multiply'|'opaque'}
  function compose(w, h, paper, layers) {
    const c = canvas(w, h), x = c.getContext('2d'), d = x.createImageData(w, h), p = d.data, P = hex(paper);
    for (let i = 0; i < w * h; i++) { p[i * 4] = P[0]; p[i * 4 + 1] = P[1]; p[i * 4 + 2] = P[2]; p[i * 4 + 3] = 255; }
    for (const L of layers) {
      const a = L.dx || L.dy ? shift(L.a, w, h, L.dx | 0, L.dy | 0) : L.a, I = hex(L.ink);
      for (let i = 0; i < w * h; i++) { const v = a[i]; if (!v) continue;
        for (let k = 0; k < 3; k++) p[i * 4 + k] = L.mode === 'opaque' ? p[i * 4 + k] * (1 - v) + I[k] * v : p[i * 4 + k] * (1 - v + v * I[k] / 255); }
    }
    x.putImageData(d, 0, 0); return c;
  }
  return { hex, load, canvas, pixels, map, lum, blur, thresh, halftone, grain, mottle, shift, compose };
})();
