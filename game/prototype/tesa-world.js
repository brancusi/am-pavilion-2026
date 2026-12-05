// The Tesa's world outside the hall (studio.js builds it; game/dev/tesa-view shoots stills of it), as it really is
// (OpenStreetMap, baked by game/tools/bake-tesa-site.mjs into tesa-site.json):
//
// Tesa 41 stands in the Navy's part of the Arsenale (the Arsenale Militare), its glazed doors on the quay of the
// Canale delle Galeazze. Next door, through the north wall, is Tesa 42: Panama's pavilion, the only other one inside
// the military zone. Visitors come from the Biennale up through Castello to Campo della Celestia, in at the Navy's
// Celestia gate beside the church, east between the yard's sheds, across the open ground and down the quay, past
// Panama's doors to ours. Boats come in from the north lagoon through the canal's mouth, under the Fondamenta's
// bridge, and tie up at the landing in front of the doors: the barge with plaster, the topo taking works out, Tony's
// taxi; the Navy's launch keeps an eye on the mouth; a sandolo crosses the basin; the vaporetto runs along the
// Fondamente Nove outside.
//
// Everything is in game metres inside the studio's group G: gx along the hall from the doors (east, gx 0) to the far
// wall (west, gx 27), so the canal is at negative gx; gz from the island wall (north, gz 0: the party wall with Tesa 42)
// to the south wall (gz 17), so north is negative gz. The site arrives by fetch (like the hall's model); the boats,
// the water and the quay at the doors are there from the start.
// The barge and Tony's taxi follow the game (update's second argument); the other boats and the walkers keep loops
// of their own. Printed like the rest: stock Lambert materials the press inks, and the water's own shader
// (PRESS_GLSL) with the wakes drawn in paper behind each moving boat.
import { PRESS_GLSL, ID } from './press.js';
import { shapeOf, workMesh } from './art.js';

// The canal in front of the doors: its west bank (the quay's edge), the landing at the doors, the boats' two lanes
// (in, out), the mouth on the north lagoon and the vaporetto's line out there.
export const CANAL = { bank: -10, landing: 8.5, lanes: [-25, -42], mouth: -206, lagoon: -238 };
// Tesa 42, Panama's pavilion: its footprint (OSM's outline of the double shed, north of the party wall) and its doors.
export const PANAMA = { gx: [-0.5, 34.4], gz: [-18.6, 0], door: [-0.5, -9.3] };
export const LOOP = 24;                                     // seconds: every boat's trip fits a whole number of loops

export function buildWorld({ THREE, G, lam, PU, quayPeople = true }) {
  const root = new THREE.Group(); G.add(root);
  const mats = [];   // every ink of the world, for dusk (night())
  const mat = c => { const m = typeof c === 'string' ? lam(c) : c; mats.push(m); return m; };
  const box = (w, h, d, c, x, y, z, parent = root, ry = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); o.position.set(x, y + h / 2, z); o.rotation.y = ry; parent.add(o); return o;
  };
  const cyl = (r0, r1, h, c, x, y, z, parent = root, seg = 8) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat(c)); o.position.set(x, y + h / 2, z); parent.add(o); return o;
  };
  const { bank, landing, mouth, lagoon } = CANAL, [inLane, outLane] = CANAL.lanes;
  const body = new THREE.CylinderGeometry(0.2, 0.25, 0.62, 10); body.translate(0, 0.31, 0);
  const head = new THREE.SphereGeometry(0.17, 12, 8);
  const PAPER = '#f3eee2', STONE = '#ece6d8', BRICK = '#c8613f', BRICK2 = '#b4533a', KEY = '#1d1a17', TIMBER = '#7a5a3a';
  const INDIGO = '#1b2a6b', INDIGO2 = '#3c5aa6';

  // ── The water under everything: the canal and the Arsenale's basins nearly solid, the lagoon past the mouth
  // lighter, ripples, and a wake behind every boat that moves ──
  const NB = 6;
  const WU = { uDim: { value: 0 }, uTime: { value: 0 }, uBoat: { value: Array.from({ length: NB }, () => new THREE.Vector4(0, -999, 0, 0)) }, uSize: { value: Array.from({ length: NB }, () => new THREE.Vector2(1, 1)) } };
  const waterGeo = new THREE.PlaneGeometry(900, 900, 1, 1); waterGeo.rotateX(-Math.PI / 2); waterGeo.translate(17, -0.35, -92);
  const water = new THREE.Mesh(waterGeo, new THREE.ShaderMaterial({
    uniforms: { ...PU, ...WU },
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: PRESS_GLSL + `
      varying vec2 vP; uniform float uTime, uDim; uniform vec4 uBoat[${NB}]; uniform vec2 uSize[${NB}];
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        // Inside the walls nearly solid, the lagoon past the canal's mouth lighter (dots).
        float lag = smoothstep(${(mouth + 2).toFixed(1)}, ${(mouth - 8).toFixed(1)}, vP.y);
        vec3 col = pTint(P_PAPER, P_BLUE, mix(0.92, 0.5, lag), 0.2618, 1.0);
        // Ripples: little dashes of paper, drifting along the canal.
        vec2 rp = vec2(vP.x * 1.1, vP.y * 0.32 - uTime * 0.6), rc = floor(rp), rf = fract(rp);
        float on = step(0.9, h21(rc)) * step(0.2, rf.x) * step(rf.x, 0.55) * step(0.3, rf.y) * step(rf.y, 0.75);
        float paper = on * step(0.4, sin(uTime * 1.7 + h21(rc) * 6.28)) * 0.85;
        // Wakes: a V of paper behind each boat (the Kelvin angle, ~19°), churned water at the stern, a bow wave.
        for (int i = 0; i < ${NB}; i++) {
          vec4 b = uBoat[i]; if (b.w <= 0.0) continue;
          vec2 f = vec2(sin(b.z), cos(b.z)), r = vec2(f.y, -f.x), d = vP - b.xy;
          float along = dot(d, f), across = dot(d, r), L = uSize[i].x, B = uSize[i].y;
          float a = -along - L * 0.5;                                   // behind the stern
          if (a > 0.0) {
            float reach = 34.0 * b.w, fade = 1.0 - smoothstep(reach * 0.4, reach, a);
            float arm = abs(abs(across) - (B * 0.45 + a * 0.36));
            float w = 0.22 + a * 0.035;
            float v = (1.0 - smoothstep(w * 0.6, w, arm)) * fade;
            // Little chevrons along the arms, so the wake reads as moving water, not a drawn line.
            v *= 0.55 + 0.45 * step(0.35, fract(a * 0.45 - uTime * 2.4 * b.w));
            float churn = (1.0 - smoothstep(0.0, 7.0 * b.w + 2.0, a)) * (1.0 - smoothstep(B * 0.35, B * 0.35 + a * 0.12 + 0.3, abs(across)));
            churn *= step(0.45, h21(floor(vP * 3.0 + uTime * 3.0)));
            paper = max(paper, max(v, churn));
          }
          // The bow wave and the hull's rim of foam.
          float e = length(vec2(across / (B * 0.62 + 0.25), (along - L * 0.1) / (L * 0.56 + 0.3)));
          paper = max(paper, (1.0 - smoothstep(0.03, 0.09, abs(e - 1.0))) * (0.4 + 0.6 * b.w) * step(-L * 0.1, along));
        }
        col = pNight(mix(col, P_PAPER, paper * 0.92)) * (1.0 - 0.5 * uDim);
        gl_FragColor = vec4(col, ${ID.water}.0 / 255.0);
      }`,
  }));
  water.userData.inked = true; root.add(water);

  // ── The quay at the doors (there from the start, so the hall never floats): paving from the hall to the canal's
  // edge, a pontoon a step down, bollards, a pallet of plaster and a handcart ──
  box(10.2, 0.3, 46, STONE, bank / 2 + 0.1, -0.29, -1);   // its top just above the land (no flicker)
  box(2.2, 0.18, 7.0, TIMBER, bank - 1.1, -0.28, landing);
  box(1.2, 0.08, 1.4, '#8a6a4a', bank + 0.2, -0.12, landing);
  for (const z of [landing - 3, landing + 3]) cyl(0.16, 0.2, 0.5, KEY, bank + 0.5, 0, z);
  for (let i = 0; i < 6; i++) box(0.7, 0.26, 0.5, '#ece4d4', -3.2 + (i % 2) * 0.75, (i >> 1) * 0.27, 16.2, root);
  box(1.6, 0.12, 1.2, TIMBER, -2.9, 0, 16.2);
  // Two students carrying plaster in from the barge (in the game the studio's own students do it).
  const person = (parent, x, y, z, shirt, hair = KEY) => {
    const g = new THREE.Group(); g.add(new THREE.Mesh(body, mat(shirt)));
    const h = new THREE.Mesh(head, mat(hair)); h.position.y = 0.8; g.add(h);
    g.scale.setScalar(1.7); g.position.set(x, y, z); parent.add(g); return g;
  };
  if (quayPeople) for (const [x, z, shirt] of [[bank + 1.4, landing - 1.2, '#00a99d'], [bank + 4.0, landing + 0.6, '#e3a7d6']]) {
    const g = person(root, x, 0, z, shirt); box(0.36, 0.14, 0.26, '#ece4d4', 0, 0.62, 0.18, g);
  }

  // ── The site (tesa-site.json): land, the yard's sheds and the Celestia's houses, walls, bridges, Panama's
  // Tesa 42, the walk in and the people on it ──
  const site = { places: [], walk: null, walkers: [], ready: false };
  // A footprint ring [gx, gz] as a THREE.Shape lying in the ground plane (shape y is −gz: rotateX(−90°) brings it back).
  const shapeOf2 = (ring, holes = []) => {
    const s = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
    for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
    return s;
  };
  const flat = (shape, c, y) => { const g = new THREE.ShapeGeometry(shape); g.rotateX(-Math.PI / 2); const o = new THREE.Mesh(g, mat(c)); o.position.y = y; root.add(o); return o; };
  const prism = (ring, h, c, y = 0) => {
    const g = new THREE.ExtrudeGeometry(shapeOf2(ring), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
    const o = new THREE.Mesh(g, mat(c)); o.position.y = y; root.add(o); return o;
  };
  // A pitched roof over a rectangle (centre, half-length along its axis, half-width, the axis's angle), ridge on
  // the long axis; gable ends.
  const gable = (cx, cz, hl, hw, ang, h, rise, c) => {
    const tri = new THREE.Shape(); tri.moveTo(-hw - 0.3, 0); tri.lineTo(hw + 0.3, 0); tri.lineTo(0, rise); tri.lineTo(-hw - 0.3, 0);
    const g = new THREE.ExtrudeGeometry(tri, { depth: 2 * hl + 0.4, bevelEnabled: false }); g.translate(0, 0, -hl - 0.2); g.rotateY(Math.PI / 2);
    const o = new THREE.Mesh(g, mat(c)); o.position.set(cx, h, cz); o.rotation.y = -ang; root.add(o); return o;
  };
  // The smallest rectangle round a ring (rotating calipers over its edges): centre, half sizes, angle.
  function obb(ring) {
    let best = null;
    for (let i = 0; i < ring.length - 1; i++) {
      const [x0, z0] = ring[i], [x1, z1] = ring[i + 1], a = Math.atan2(z1 - z0, x1 - x0), c = Math.cos(a), s = Math.sin(a);
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (const [x, z] of ring) { const u = x * c + z * s, v = -x * s + z * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
      const ar = (u1 - u0) * (v1 - v0);
      if (!best || ar < best.ar) best = { ar, a, c, s, u: (u0 + u1) / 2, v: (v0 + v1) / 2, hu: (u1 - u0) / 2, hv: (v1 - v0) / 2 };
    }
    const { a, c, s, u, v, hu, hv, ar } = best, cx = u * c - v * s, cz = u * s + v * c;
    return hu >= hv ? { cx, cz, hl: hu, hw: hv, ang: a, ar } : { cx, cz, hl: hv, hw: hu, ang: a + Math.PI / 2, ar };
  }
  const area = r => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(a) / 2; };
  const hash = n => { let x = n % 2147483647; x = (x * 16807) % 2147483647; return x / 2147483647; };
  // The sightline into the hall: we look in from over the canal, so anything standing south of the hall, between
  // the camera and the casting tables, is cut at a metre like the hall's own near walls (its inside faces pink).
  const SIGHT = { gx: [-6, 46], gz: [17.4, 46] };
  const inSight = ring => ring.some(([x, z]) => x > SIGHT.gx[0] && x < SIGHT.gx[1] && z > SIGHT.gz[0] && z < SIGHT.gz[1]);
  const cutMat = c => {
    const m = mat(c); m.side = THREE.DoubleSide;
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCW;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      // World (Folio) x, z back to game metres: gx = x + 13.5, gz = 8.5 − z.
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCW;')
        .replace('#include <opaque_fragment>', `{
          float gx = vCW.x + 13.5, gz = 8.5 - vCW.z;
          bool inS = gx > ${SIGHT.gx[0].toFixed(1)} && gx < ${SIGHT.gx[1].toFixed(1)} && gz > ${SIGHT.gz[0].toFixed(1)} && gz < ${SIGHT.gz[1].toFixed(1)};
          if (inS && (vCW.y > 1.0 || (!gl_FrontFacing && vCW.y < 0.05))) discard;   // above the cut, and the underside
          if (inS && !gl_FrontFacing) diffuseColor.rgb = vec3(1.0, 0.282, 0.69);
        }
        #include <opaque_fragment>`);
    };
    return m;
  };
  // Venetian facades for the houses (candy, Burano-ish but softer), brick for the Navy's sheds, stone for the church.
  const FACADES = ['#f2b994', '#e9a27a', '#f4d58d', '#e8b4a8', '#d9c7a7', '#efc7a0', '#e5a98e'];
  function building(b) {
    const col = b.kind === 'shed' ? (hash(b.id) < 0.5 ? '#d98a6a' : '#cf7b5c') : b.kind === 'church' ? '#e7d3c0' : b.kind === 'ruin' ? '#cfc6b6' : FACADES[(hash(b.id) * FACADES.length) | 0];
    const cut = inSight(b.ring);
    prism(b.ring, b.h, cut ? cutMat(col) : col);
    if (b.kind === 'ruin' || cut) return;
    const o = obb(b.ring), roof = b.kind === 'shed' ? '#b85f42' : '#e07a4f';
    if (area(b.ring) / o.ar > 0.8) gable(o.cx, o.cz, o.hl, o.hw, o.ang, b.h, Math.min(o.hw * 0.62, b.kind === 'shed' ? 5 : 3.4), roof);
    else flat(shapeOf2(b.ring), roof, b.h + 0.03);
  }
  // Tesa 42: Panama's hall through our north wall, brick like ours, the roof on; its glazed end on the quay open and
  // lit indigo, Panama's banner by the doors, the twenty-metre indigo hammock glimpsed through them.
  function panama(shed) {
    const [x0, x1] = PANAMA.gx, [z0, z1] = PANAMA.gz, cz = (z0 + z1) / 2, len = x1 - x0, wid = z1 - z0;
    box(len, 8.2, wid - 0.2, BRICK, (x0 + x1) / 2, 0, cz - 0.1);
    gable((x0 + x1) / 2, cz, len / 2, wid / 2, 0, 8.2, 4.2, '#b85f42');
    box(0.12, 6.6, 13.6, INDIGO, x0 - 0.06, 0.3, cz);                      // the glazed end, indigo-lit from inside
    for (let k = -3; k <= 3; k++) box(0.16, 6.6, 0.14, PAPER, x0 - 0.1, 0.3, cz + k * 2.25);   // its mullions
    box(0.16, 0.16, 13.6, PAPER, x0 - 0.1, 3.4, cz);
    box(0.14, 2.9, 3.0, '#0e1433', x0 - 0.12, 0, PANAMA.door[1]);         // the doors, open
    // The hammock's sag across the open doors, and its cords up into the dark.
    const sag = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.16, 6, 18, Math.PI), mat(INDIGO2)); sag.rotation.set(Math.PI, Math.PI / 2, 0); sag.position.set(x0 - 0.2, 2.4, PANAMA.door[1]); root.add(sag);
    // The banner on the facade beside the doors: indigo with a pale band (Panama's colours, no words).
    box(0.1, 4.2, 1.5, INDIGO2, x0 - 0.22, 2.2, PANAMA.door[1] - 4.2); box(0.12, 0.5, 1.5, '#d8c9a8', x0 - 0.24, 3.4, PANAMA.door[1] - 4.2);
    // The rest of our own shed behind Folio's hall (OSM's shed runs 34 m; the model's hall 27).
    box(shed.gx[1] - 27.3, 7.4, 17.6, BRICK2, (27.3 + shed.gx[1]) / 2, 0, 8.8);
    flat(shapeOf2([[27.3, 0], [shed.gx[1], 0], [shed.gx[1], 17.6], [27.3, 17.6], [27.3, 0]]), '#b85f42', 7.43);
    // Their invigilator at the door, and a bench on the shared quay between the two doors.
    person(root, x0 - 1.2, 0, PANAMA.door[1] + 2.1, INDIGO2);
    box(0.6, 0.45, 2.6, TIMBER, -1.1, 0, -3.4);
    // A two-armed post where the walk meets the quay: pink to us (south), indigo to them.
    cyl(0.08, 0.08, 2.6, KEY, -6.4, 0, -21.5);
    box(0.08, 0.36, 1.6, '#ff48b0', -6.4, 2.1, -20.7); box(1.6, 0.36, 0.08, INDIGO2, -5.6, 1.6, -21.5);
  }
  // The walk: pink dashes every 3 m on the ground, from the Biennale's side of Castello to our doors.
  function walk(path) {
    const segs = [], dash = mat('#ff48b0'), dg = new THREE.BoxGeometry(1.1, 0.05, 0.32);
    let total = 0;
    for (let i = 0; i < path.length - 1; i++) { const [x0, z0] = path[i], [x1, z1] = path[i + 1], l = Math.hypot(x1 - x0, z1 - z0); segs.push({ x0, z0, x1, z1, l, s: total }); total += l; }
    for (let s = 1.5; s < total - 1; s += 3) {
      const g = segs.find(q => s <= q.s + q.l) || segs.at(-1), k = (s - g.s) / g.l;
      const o = new THREE.Mesh(dg, dash); o.position.set(g.x0 + (g.x1 - g.x0) * k, 0.03, g.z0 + (g.z1 - g.z0) * k); o.rotation.y = -Math.atan2(g.z1 - g.z0, g.x1 - g.x0); root.add(o);
    }
    const at = s => { const g = segs.find(q => s <= q.s + q.l) || segs.at(-1), k = Math.min(1, (s - g.s) / g.l); return [g.x0 + (g.x1 - g.x0) * k, g.z0 + (g.z1 - g.z0) * k, Math.atan2(g.x1 - g.x0, g.z1 - g.z0)]; };
    // Where the walk comes down the quay past Panama's doors: walkers for Panama turn in there.
    const turn = segs.at(-1).s + Math.max(0, Math.min(segs.at(-1).l, (PANAMA.door[1] - segs.at(-1).z0) / (segs.at(-1).z1 - segs.at(-1).z0) * segs.at(-1).l));
    return { total, at, turn };
  }
  const SHIRTS = ['#0078bf', '#ffe800', '#e8312f', '#00a99d', '#f3eee2', '#ff6c2f', '#6d66a2', '#1d1a17'];
  fetch(new URL('tesa-site.json', import.meta.url)).then(r => r.json()).then(S => {
    for (const p of S.land) flat(shapeOf2(p[0], p.slice(1)), PAPER, -0.02);
    for (const b of S.buildings) building(b);
    // Walls: the Navy's perimeter (long runs, crenellated) and garden walls; fences dark and thin.
    for (const w of S.walls) {
      const fence = w.kind === 'fence', h = fence ? 1.8 : 4.2;
      let len = 0; for (let i = 0; i < w.line.length - 1; i++) len += Math.hypot(w.line[i + 1][0] - w.line[i][0], w.line[i + 1][1] - w.line[i][1]);
      for (let i = 0; i < w.line.length - 1; i++) {
        const [x0, z0] = w.line[i], [x1, z1] = w.line[i + 1], l = Math.hypot(x1 - x0, z1 - z0); if (l < 0.2) continue;
        const ry = -Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
        box(l + 0.4, h, fence ? 0.12 : 0.6, fence ? KEY : BRICK2, cx, 0, cz, root, ry);
        if (!fence && len > 60) for (let k = 1; k < l - 0.5; k += 2.2) { const q = k / l; box(0.8, 0.7, 0.62, BRICK2, x0 + (x1 - x0) * q, h, z0 + (z1 - z0) * q, root, ry); }
      }
    }
    // Bridges: a deck on the walk's line, a step up to a hump, Istrian stone.
    for (const b of S.bridges) for (let i = 0; i < b.line.length - 1; i++) {
      const [x0, z0] = b.line[i], [x1, z1] = b.line[i + 1], l = Math.hypot(x1 - x0, z1 - z0);
      box(l + 1, 0.35, 3, STONE, (x0 + x1) / 2, b.steps ? 0.5 : 0.15, (z0 + z1) / 2, root, -Math.atan2(z1 - z0, x1 - x0));
    }
    panama(S.shed);
    site.walk = walk(S.path);
    // Walkers on the walk: a loop each, staggered; some turn in at Panama's, the rest come on to us.
    for (let i = 0; i < 16; i++) {
      const g = person(root, 0, 0, -999, SHIRTS[i % SHIRTS.length], ['#3b2a20', '#1d1a17', '#7a5a3a', '#c9a46a', '#d8cfbd'][i % 5]);
      site.walkers.push({ g, k: i / 16, panama: i % 5 === 1 || i % 5 === 3, speed: 1.1 + (i % 4) * 0.12 });
    }
    const P = S.places;
    // Places to name, [key, gx, height, gz]: Panama's always; the rest once you've zoomed out to see them.
    site.places = [['panama', -1, 9.5, PANAMA.door[1]], ['campo', P.campo[0], 3, P.campo[1]], ['gate', P.gate[0], 5, P.gate[1]], ['galeazze', P.galeazze[0], 15, P.galeazze[1]],
      ['canal', -32, 1, -60], ['mouth', P.mouth[0], 4, P.mouth[1]], ['biennale', S.path[1][0], 2, Math.min(S.path[1][1], S.win.gz[1] - 6)]];
    night(dim);
    site.ready = true;
  }).catch(e => console.warn('tesa-site.json', e));

  // ── The boats. Each: a hull drawn from its outline (square stern, pointed bow toward +z), deck and cabins ──
  function hull(len, beam, h, c, bow = 0.3) {
    const s = new THREE.Shape(), hl = len / 2, hb = beam / 2, b0 = hl - len * bow;
    s.moveTo(-hb * 0.86, -hl); s.lineTo(hb * 0.86, -hl); s.quadraticCurveTo(hb, -hl, hb, -hl + 0.4);
    s.lineTo(hb, b0); s.quadraticCurveTo(hb, hl - len * bow * 0.25, 0, hl); s.quadraticCurveTo(-hb, hl - len * bow * 0.25, -hb, b0);
    s.lineTo(-hb, -hl + 0.4); s.quadraticCurveTo(-hb, -hl, -hb * 0.86, -hl);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 });
    g.rotateX(-Math.PI / 2); g.rotateY(Math.PI);              // the outline's y is the boat's +z (bow forward); a turn, not a mirror, so the faces stay outward
    const m = new THREE.Mesh(g, mat(c)); m.position.y = -0.3; return m;
  }
  const boats = [];
  function boat(len, beam, parts) { const g = new THREE.Group(); root.add(g); parts(g); const b = { g, len, beam, x: 0, z: -999, head: 0, speed: 0, bob: Math.random() * 6 }; boats.push(b); return b; }

  // The barge: long and low, plaster bags under a tarp's edge, the wheelhouse at the stern.
  const cargo = [];   // the bags on deck, unloaded one by one
  const barge = boat(13, 3.2, g => {
    g.add(hull(13, 3.2, 0.9, '#3d3a33', 0.18));
    box(3.24, 0.12, 12.4, '#ff6c2f', 0, 0.5, -0.1, g);
    box(2.9, 0.06, 9.4, '#8a6a4a', 0, 0.6, 0.4, g);
    for (let i = 0; i < 24; i++) cargo.push(box(0.7, 0.26, 0.5, '#ece4d4', -0.8 + (i % 3) * 0.8, 0.66 + ((i / 12) | 0) * 0.27, -2.6 + (((i / 3) | 0) % 4) * 1.6 + 1.2, g));
    box(1.9, 1.5, 1.8, PAPER, 0, 0.6, -5.2, g); box(2.0, 0.12, 1.9, KEY, 0, 2.1, -5.2, g);
    box(1.9, 0.4, 0.06, '#0078bf', 0, 1.4, -4.28, g);
    person(g, 0.6, 0.6, -3.7, '#ff6c2f');
  });
  // The topo: the Studio's works going out, wrapped and standing (the art itself is never printed).
  const topo = boat(10, 2.7, g => {
    g.add(hull(10, 2.7, 0.8, '#00a99d', 0.28));
    box(2.4, 0.06, 7.2, '#8a6a4a', 0, 0.5, -0.4, g);
    box(1.6, 1.2, 1.3, PAPER, 0, 0.5, -3.7, g); box(1.7, 0.1, 1.4, KEY, 0, 1.7, -3.7, g);
    ['#008C45', '#F1F0EB', '#CD212A'].forEach((c, i) => { const w = workMesh(THREE, shapeOf('unit', [c])); w.position.set(-0.75 + i * 0.75, 0.56, 0.6); w.scale.setScalar(0.9); g.add(w); });
    person(g, 0.5, 0.5, -2.6, '#ff48b0'); person(g, -0.6, 0.5, 2.2, '#ffe800');
  });
  // Tony's water taxi: varnished wood, the cream cabin, coming in fast.
  const taxi = boat(9.2, 2.3, g => {
    g.add(hull(9.2, 2.3, 0.75, '#8a5a3b', 0.36));
    box(2.0, 0.05, 8.0, '#c9894f', 0, 0.45, -0.3, g);
    box(1.6, 0.85, 3.6, PAPER, 0, 0.5, -0.2, g); box(1.62, 0.28, 3.4, '#0078bf', 0, 0.86, -0.2, g);
    box(1.7, 0.1, 3.8, '#c9894f', 0, 1.35, -0.2, g);
    person(g, 0, 0.45, -3.1, '#1d1a17', '#cdb98f');
  });
  // The Navy's launch, grey, keeping an eye on the canal's mouth.
  const navy = boat(11, 3, g => {
    g.add(hull(11, 3, 1.0, '#8a8f94', 0.3));
    box(2.6, 0.05, 9.2, '#6f7479', 0, 0.7, -0.4, g);
    box(2.0, 1.6, 3.2, PAPER, 0, 0.7, -1.2, g); box(2.1, 0.12, 3.3, KEY, 0, 2.3, -1.2, g);
    cyl(0.05, 0.05, 2.2, KEY, 0, 2.4, -2.2, g, 4);
    ['#008C45', PAPER, '#CD212A'].forEach((c, i) => box(0.04, 0.4, 0.3, c, 0, 4.0, -2.35 - i * 0.3, g));
    person(g, 0.6, 0.7, 1.6, '#0078bf', PAPER);
  });
  // A sandolo: two students rowing standing up, alla veneta.
  const oars = [];
  const sandolo = boat(7, 1.4, g => {
    g.add(hull(7, 1.4, 0.45, '#1d1a17', 0.4));
    box(1.1, 0.04, 5.2, '#c9a46a', 0, 0.12, 0, g);
    for (const [z, shirt] of [[-2.2, '#ff48b0'], [1.6, '#ffe800']]) {
      person(g, 0.1, 0.15, z, shirt);
      const o = new THREE.Group(); o.position.set(0.75, 1.3, z + 0.3); g.add(o);
      const blade = box(0.1, 0.08, 3.6, TIMBER, 0, 0, -1.4, o); blade.rotation.x = 0.42; oars.push(o);
    }
  });
  // The vaporetto, along the Fondamente Nove outside the walls.
  const vap = boat(23, 4.6, g => {
    g.add(hull(23, 4.6, 1.2, KEY, 0.16));
    box(4.2, 0.4, 21, PAPER, 0, 0.9, -0.6, g);
    box(3.8, 1.8, 15, PAPER, 0, 1.3, -1.2, g); box(3.84, 0.55, 14.6, '#0078bf', 0, 2.1, -1.2, g);
    box(4.0, 0.14, 15.4, '#ffe800', 0, 3.1, -1.2, g);
    box(2.0, 1.1, 2.2, PAPER, 0, 3.24, 4.4, g);
  });

  // ── Where they are at time t (a loop of LOOP seconds). Heading 0 is toward +gz (south, toward the doors),
  // π toward the mouth ──
  const lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
  const moor = bank - 1.9, far = lagoon - 22;
  function at(b, x, z, head, speed) { b.x = x; b.z = z; b.head = head; b.speed = speed; }
  let held = false;   // a posed boat (solo) stays where it was put
  // g: what the game says. barge: how far an order has come (1, or none given: tied up at the landing). taxi: the
  // city's S.taxi ({ state: none | lost | in, s: 0–1 on the way in }); with none, a water taxi passes once a loop.
  function update(t, g = {}) {
    const k = ((t % LOOP) + LOOP) % LOOP / LOOP;
    if (!held) {
      const tx = g.taxi;
      if (tx?.state === 'lost') {
        // Lost out on the lagoon, going round while Julda talks the driver in.
        const a = t * 0.3;
        at(taxi, inLane + Math.cos(a) * 14, lagoon - 8 + Math.sin(a) * 7, a + Math.PI, 0.7);
      } else if (tx?.state === 'in') {
        // In through the mouth, down the canal, and tied up at the landing north of the barge, bow to the mouth.
        const s = Math.min(1, tx.s || 0), e = ease(s);
        at(taxi, lerp(inLane, moor, ease(Math.max(0, s - 0.8) / 0.2)), lerp(far, landing - 11, e), s < 0.85 ? 0 : Math.PI * ease((s - 0.85) / 0.15), s < 1 ? 1 - e * 0.7 : 0);
      } else at(taxi, inLane, lerp(far, 70, k), 0, 1);   // a water taxi, passing down to the Darsena (it's quick)
      // The topo, out: from the Darsena past the landing, up the canal and out through the mouth, once a loop.
      at(topo, outLane, lerp(70, far, (k + 0.38) % 1), Math.PI, 0.75);
      // The barge: down the canal while an order travels, then at the landing, bow to the mouth, only bobbing.
      const b = g.barge ?? 1;
      if (b < 1) at(barge, lerp(inLane, moor, ease(Math.max(0, b - 0.85) / 0.15)), lerp(far, landing, ease(b)), 0, 0.5 * (1 - b));
      else at(barge, moor, landing, Math.PI, 0);
      // The Navy's launch, just inside the mouth, nosing about.
      at(navy, -24 + Math.sin(k * Math.PI * 2) * 3, mouth + 14 + Math.cos(k * Math.PI * 2) * 2, Math.PI + Math.sin(k * Math.PI * 2) * 0.35, 0.25);
      // The sandolo: across the basin and back, by the far bank, rowing.
      const s = ease(k < 0.5 ? k * 2 : 2 - k * 2);
      at(sandolo, -60, lerp(-50, 6, s), k < 0.5 ? 0 : Math.PI, 0.3);
      // The vaporetto, along the Fondamente Nove, twice a loop.
      at(vap, lerp(230, -170, (k * 2) % 1), lagoon, -Math.PI / 2, 0.6);
    }
    boats.forEach((b, i) => {
      const bob = Math.sin(t * 1.6 + b.bob);
      b.g.position.set(b.x, Math.sin(t * 2.1 + b.bob) * 0.04, b.z);
      b.g.rotation.set(bob * 0.012, b.head, Math.sin(t * 1.3 + b.bob) * 0.02 * (1 + b.speed));
      if (i < WU.uBoat.value.length) { WU.uBoat.value[i].set(b.x, b.z, b.head, b.speed); WU.uSize.value[i].set(b.len, b.beam); }
    });
    const stroke = Math.sin(t * 2.6);
    oars.forEach(o => { o.rotation.y = stroke * 0.35; o.rotation.x = Math.max(0, -stroke) * 0.12; });
    // The walkers: along the walk at their own pace; Panama's turn in at Tesa 42, ours come on to the doors.
    const w = site.walk;
    if (w) for (const p of site.walkers) {
      const loop = w.total / p.speed + 20, s = (((t / loop + p.k) % 1) + 1) % 1 * loop * p.speed;
      const end = p.panama ? w.turn : w.total;
      if (s > end + (p.panama ? 3.5 : 0)) { p.g.visible = false; continue; }
      p.g.visible = true;
      if (s <= end) { const [x, z, a] = w.at(s); p.g.position.set(x + (p.panama ? 0.5 : -0.5), Math.abs(Math.sin(t * 7 + p.k * 9)) * 0.06, z); p.g.rotation.y = a; }
      else { const q = (s - end) / 3.5; p.g.position.set(lerp(-3, PANAMA.door[0] + 0.2, q), 0, PANAMA.door[1]); p.g.rotation.y = Math.PI / 2; }
    }
    WU.uTime.value = t;
  }
  // One boat alone on open water, under way, for the lineup board.
  const ALL = { vap, navy, barge, topo, taxi, sandolo };
  function solo(name, speed = 0.5, z0 = -260) {
    held = true;
    for (const [n, b] of Object.entries(ALL)) at(b, n === name ? -10 : -400, n === name ? z0 : -400, 0, n === name ? speed : 0);
  }
  // Dusk (the studio's November evenings): the world dims with the hall.
  let dim = false;
  function night(on) { dim = on; WU.uDim.value = on ? 1 : 0; for (const m of mats) { m.userData.base ||= m.color.clone(); m.color.copy(m.userData.base).multiplyScalar(on ? 0.55 : 1); } }
  update(0);
  return { root, water, boats: ALL, cargo, update, solo, night, get places() { return site.places; } };
}
