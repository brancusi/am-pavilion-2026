// Bake the Tesa's real surroundings (the "inside the pavilion" view's outside world) from OpenStreetMap:
//
//   node game/tools/bake-tesa-site.mjs        →  game/data/tesa-site.json
//
// Everything lands in the studio's game metres (gx, gz), the frame of studio.js's group G: gx along the hall from
// its glazed doors (east, on the Canale delle Galeazze) to the far wall (west), gz from the island wall (north, the
// party wall with Tesa 42, Panama's pavilion) to the south wall. The frame is taken from OSM's outline of the double
// shed (way 138801044, Tesa 41 south and Tesa 42 north): its origin is the east end of the party wall, its gx axis
// runs along that wall to the west end. The hall itself is Folio's measured model (27 × 17 m), so OSM's shed is
// drawn only where the model isn't.
//
// Reads (git-ignored, see README.md): .cache/game-osm-arsenale.json (buildings, water, streets),
// .cache/game-osm-tesa-extra.json (walls, gates, the military area), .cache/game-osm-islands.json (the island), and
// the site's own walking route resources/data/biennale_data.geojson (the /visit map: from the Arsenale's lions,
// round by Campo della Celestia, in at the Navy's Celestia gate and down the quay to the doors).
// Map data © OpenStreetMap contributors, ODbL.
import { readFileSync, writeFileSync } from 'node:fs';
import * as martinez from 'martinez-polygon-clipping';   // already in node_modules (a dependency of a dependency)
const root = new URL('../../', import.meta.url);
const read = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));

// ── The frame ──
const O = [12.3506259, 45.4368868];            // the party wall's east end (Tesa 41 | Tesa 42, at the quay)
const Wend = [12.3502186, 45.4369967];         // its west end
const KX = 111320 * Math.cos(45.4369 * Math.PI / 180), KY = 111140;
const m = p => [(p[0] - O[0]) * KX, (p[1] - O[1]) * KY];
const wv = m(Wend), wl = Math.hypot(...wv), U = [wv[0] / wl, wv[1] / wl], V = [-U[1], U[0]];   // V: toward the south wall
const R1 = x => Math.round(x * 10) / 10;
const G = p => { const q = m(p); return [R1(q[0] * U[0] + q[1] * U[1]), R1(q[0] * V[0] + q[1] * V[1])]; };
const ll = e => (e.geometry || []).map(g => [g.lon, g.lat]);

// The window the world covers: east to the far bank and beyond, north to the lagoon past the Navy's wall, west to
// Campo della Celestia and the church.
const WIN = { gx: [-150, 185], gz: [-265, 80] };
const inWinPt = ([x, z]) => x >= WIN.gx[0] && x <= WIN.gx[1] && z >= WIN.gz[0] && z <= WIN.gz[1];
const rect = [[WIN.gx[0], WIN.gz[0]], [WIN.gx[1], WIN.gz[0]], [WIN.gx[1], WIN.gz[1]], [WIN.gx[0], WIN.gz[1]], [WIN.gx[0], WIN.gz[0]]];
const near = ring => ring.some(([x, z]) => x > WIN.gx[0] - 40 && x < WIN.gx[1] + 40 && z > WIN.gz[0] - 40 && z < WIN.gz[1] + 40);
const closed = r => (r.length && (r[0][0] !== r.at(-1)[0] || r[0][1] !== r.at(-1)[1]) ? [...r, r[0]] : r);
const area = r => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return a / 2; };

const ars = read('.cache/game-osm-arsenale.json').elements;
const extra = read('.cache/game-osm-tesa-extra.json').elements;
const isl = read('.cache/game-osm-islands.json').elements;

// Join a multipolygon's outer ways into rings.
function rings(members, role) {
  const segs = members.filter(x => x.role === role && x.geometry).map(x => x.geometry.map(g => [g.lon, g.lat]));
  const out = [];
  while (segs.length) {
    let r = segs.shift();
    for (let grew = true; grew && (r[0][0] !== r.at(-1)[0] || r[0][1] !== r.at(-1)[1]);) {
      grew = false;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i], end = r.at(-1);
        if (s[0][0] === end[0] && s[0][1] === end[1]) { r = r.concat(s.slice(1)); segs.splice(i, 1); grew = true; break; }
        if (s.at(-1)[0] === end[0] && s.at(-1)[1] === end[1]) { r = r.concat(s.slice(0, -1).reverse()); segs.splice(i, 1); grew = true; break; }
      }
    }
    out.push(r);
  }
  return out;
}

// ── Land: the island inside the window, less every canal, dock and basin ──
const venezia = isl.find(e => e.type === 'relation' && e.tags?.name === 'Venezia');
const island = rings(venezia.members, 'outer').map(r => closed(r.map(G))).filter(near);
let land = martinez.intersection([rect], island.map(r => [r]));
const waters = [];
for (const e of ars) {
  if (e.tags?.natural !== 'water' || e.tags.water === 'lagoon') continue;   // the lagoon is whatever isn't island
  if (e.type === 'way') { const r = closed(ll(e).map(G)); if (r.length > 3 && near(r)) waters.push({ name: e.tags.name || null, ring: r }); }
  if (e.type === 'relation' && e.members) for (const r0 of rings(e.members, 'outer')) { const r = closed(r0.map(G)); if (r.length > 3 && near(r)) waters.push({ name: e.tags.name || null, ring: r }); }
}
for (const w of waters) land = martinez.diff(land, [[w.ring]]);
const round = poly => poly.map(r => r.map(([x, z]) => [R1(x), R1(z)]));
land = land.map(round).filter(p => Math.abs(area(p[0])) > 4);

// ── Buildings ──
// Heights: the tese and the sheds of the Navy's yard are tall single storeys; the Celestia's houses three or four
// floors; the church taller. OSM's levels and heights win when they're there.
const TESA = 138801044;
const buildings = [];
for (const e of ars) {
  if (e.type !== 'way' || !e.tags?.building || e.id === TESA) continue;
  const r = closed(ll(e).map(G)); if (r.length < 4) continue;
  const inside = martinez.intersection([[r]], [rect]); if (!inside?.length) continue;
  const a = Math.abs(area(r)), t = e.tags;
  const levels = +t['building:levels'] || 0;
  let h = t.height ? +t.height : levels ? levels * 3.2 + 1 : t.building === 'industrial' ? 11 : t.building === 'church' ? 15 : t.building === 'hut' ? 3.2 : a > 900 ? 10.5 : a > 250 ? 9 : 7.5;
  const kind = t.building === 'church' || t.amenity === 'place_of_worship' ? 'church' : t.building === 'industrial' || a > 900 ? 'shed' : t.building === 'ruins' ? 'ruin' : 'house';
  if (kind === 'ruin') h = 2.4;
  buildings.push({ id: e.id, kind, h: R1(h), name: t.name || null, ring: r });
}
// Tesa 41 behind Folio's hall (OSM's shed is 34 m long; the model 27) and Tesa 42, Panama's pavilion, north of the
// party wall: both from OSM's outline of the double shed.
const tesa = ars.find(e => e.id === TESA), tr = ll(tesa).map(G);
const xs = tr.map(p => p[0]), zs = tr.map(p => p[1]);
const shed = { gx: [R1(Math.min(...xs)), R1(Math.max(...xs))], gz: [R1(Math.min(...zs)), R1(Math.max(...zs))] };

// ── Walls (the Navy's perimeter, garden walls), the gates ──
// Only the runs on land: OSM draws some walls along the water's edge, and they would stand in the canal.
const inRing = ([x, z], r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const onLand = p => land.some(poly => inRing(p, poly[0]) && !poly.slice(1).some(h => inRing(p, h)));
const walls = [];
for (const e of extra) {
  if (e.type !== 'way' || !/wall|fence/.test(e.tags?.barrier || '')) continue;
  let run = [];
  const line = ll(e).map(G), flush = () => { if (run.length > 1) walls.push({ kind: e.tags.barrier, line: run }); run = []; };
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (onLand(mid) && inWinPt(mid)) { if (!run.length) run.push(a); run.push(b); } else flush();
  }
  flush();
}
const gate = extra.find(e => e.id === 4811053478);   // the Navy's Celestia gate, Castello 2737/b

// ── Bridges (the Fondamenta's over the canal's mouth, the Celestia's over its rio) ──
const bridges = ars.filter(e => e.type === 'way' && e.tags?.bridge === 'yes' && e.tags.highway).map(e => ({ steps: e.tags.highway === 'steps', line: ll(e).map(G) })).filter(b => b.line.some(inWinPt));

// ── The walk in: the site's route, from where it enters the window to the doors ──
const route = read('resources/data/biennale_data.geojson').features.find(f => f.geometry.type === 'LineString').geometry.coordinates.map(G);
const first = route.findIndex(inWinPt);
const path = route.slice(Math.max(0, first - 1));
// The route's last point is the doors' middle on the old site outline; the walk ends on the quay in front of the
// model's doors (gx 0, gz 8.5).
path[path.length - 1] = [-3, 8.5];

// ── Places to name (labels when zoomed out) ──
const centre = r => { const n = r.length - 1; return [R1(r.slice(0, n).reduce((a, p) => a + p[0], 0) / n), R1(r.slice(0, n).reduce((a, p) => a + p[1], 0) / n)]; };
const byName = (name, src = ars) => src.find(e => e.tags?.name === name);
const places = {
  campo: centre(closed(ll(byName('Campo della Celestia')).map(G))),
  church: centre(closed(ll(byName('Chiesa di Cristo Re alla Celestia')).map(G))),
  gate: G([gate.lon, gate.lat]),
  canal: [-30, -90],
  galeazze: centre(closed(ll(byName('Galeazze')).map(G))),
  mouth: G([12.35175, 45.43855]),   // where the canal meets the north lagoon, under the Fondamenta's bridge
  stop: centre(closed(ll(extra.find(e => e.id === 138803116)).map(G))),   // the Celestia vaporetto stop
};
const out = { note: 'Baked by game/tools/bake-tesa-site.mjs from OpenStreetMap (© OpenStreetMap contributors, ODbL). Game metres: gx from the doors (east) to the far wall (west), gz from the island wall (north) to the south wall.', win: WIN, shed, land, waters: waters.map(w => ({ name: w.name, ring: w.ring.map(([x, z]) => [R1(x), R1(z)]) })), buildings, walls, bridges, path, places };
writeFileSync(new URL('game/data/tesa-site.json', root), JSON.stringify(out));
console.log(`tesa-site.json: ${land.length} land, ${waters.length} water, ${buildings.length} buildings, ${walls.length} walls, ${bridges.length} bridges, ${path.length}-point walk; shed ${JSON.stringify(shed)}; places ${JSON.stringify(places)}`);
