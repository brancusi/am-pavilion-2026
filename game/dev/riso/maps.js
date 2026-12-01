// Venice at city and district scale through the Worn press.
window.Maps = (() => {
  const I = Worn.INK;
  function plates(V, crop, sc) {
    const g = Recipes.decode(V), { k, w, h } = Recipes.raster(V, g, crop, sc), K = V.kinds;
    const is = set => { const a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = set.includes(k[i]) ? 1 : 0; return a; };
    return { w, h, K, lagoon: is([K.LAGOON]), canal: is([K.CANAL]), block: is([K.BLOCK, K.LANDMARK]), campo: is([K.CAMPO]), grass: is([K.GRASS]), tesa: is([K.TESA]), pav: is([K.PAVILION]), court: is([K.COURT]), water: is([K.LAGOON, K.CANAL]) };
  }
  function edge(a, w, h, r) { const b = Lab.blur(a, w, h, r); return b.map(v => v > .12 && v < .88 ? 1 : 0); }
  function draw(V, crop, sc, prof, routes) {
    const L = Lab, p = plates(V, crop, sc), { w, h } = p, wear = Worn.wearMask(w, h, 3, prof.wear);
    const soft = (a, r) => L.thresh(L.blur(a, w, h, r), .5, .1);
    const tint = (a, v) => prof.cell ? (() => { const ht = L.halftone(a.map(x => x * v), w, h, prof.cell, 15); return ht; })() : a.map(x => x * v);
    const worn = (a, s) => L.mottle(L.grain(a, .1, s), w, h, .12, s + 1).map((v, i) => v * (1 - wear[i]));
    const blocks = soft(p.block, prof.cell ? 2 : 1), blockT = blocks.map(v => v * (prof.cell ? .8 : .6));
    const layers = [
      { a: worn(tint(p.lagoon, .62).map((v, i) => Math.max(v, p.canal[i])), 2), ink: I.blue, dx: prof.reg, dy: -prof.reg },
      { a: worn(blockT, 4), ink: I.orange },
      { a: worn(soft(p.campo, 1).map(v => v * .85), 6), ink: I.yellow, dx: -prof.reg, dy: prof.reg },
      { a: worn(soft(p.grass, 1).map(v => v * .8), 8), ink: I.teal },
      { a: worn(soft(p.pav, 1), 10), ink: I.pink },
      { a: worn(soft(p.tesa, 1), 12), ink: I.pink },
      { a: L.grain(edge(p.water, w, h, prof.edge), .1, 13).map((v, i) => v * (1 - wear[i] * .5)), ink: I.black, dx: prof.key[0], dy: prof.key[1] },
    ];
    const c = L.compose(w, h, I.paper, layers), x = c.getContext('2d');
    for (const r of routes || []) {
      const pts = r.pts.map(([gx, gy]) => [(gx - crop[0]) * sc, (gy - crop[1]) * sc]);
      x.lineJoin = 'round'; x.lineCap = 'round';
      x.strokeStyle = I.paper; x.lineWidth = r.w + 6; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke();
      x.strokeStyle = I.pink; x.lineWidth = r.w; x.setLineDash(r.dash || []); x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); x.setLineDash([]);
    }
    return c;
  }
  return { draw };
})();
