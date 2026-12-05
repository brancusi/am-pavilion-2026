// Tesa 41, inside: the studio in iso. Its own scene and an orthographic camera,
// drawn instead of the city when you go in. It reads the city's state (the
// barge, Tony's taxi, the theft, who is out on a walk) so both views tell the
// same story.
//
// The hall, the islands and the works are Folio's own model (tesa41.glb, baked by
// game/tools/bake-studio.py): the artist's measured model of Tesa 41 in flat, bright
// colour (no photo textures; the brick is drawn by a shader), and every work where the artist placed it in the
// studio scene (2026-11-02 studio_setup v10), at its real size and colour. The scene is in Folio's frame: metres,
// x along the hall (the glazed doors −x, the far wall +x), the island wall +z, the south wall −z. On the map
// (OpenStreetMap): the doors east, on the quay of the Canale delle Galeazze; the far wall west; the island wall
// north, the party wall with Tesa 42 (Panama's pavilion). We look in from over the water: the doors end and the
// south wall are cut low, like a dollhouse; the roof is off.
//
// What the game adds (the workshop, people, paths, the walked works) is laid out
// in "game" coordinates: gx = x + 13.5 from the doors end, gz = 8.5 − z from the
// island wall. They live in group G, which maps them into Folio's frame.
import { shapeOf, sizeOf, workMesh } from './art.js';
import { CAT, BAYS } from './make.js';
import { buildWorld, CANAL, PANAMA } from './tesa-world.js';

export function buildStudio({ THREE, lam, PU, ink = () => {}, toast, tick, coin, bubble, label, tab, ctx, rnd, pick, t, lines }) {
  const sc = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-10, 10, 6, -6, -700, 900);
  const target = new THREE.Vector3(0, 0, 0), v3 = new THREE.Vector3();
  const ISO = new THREE.Vector3(-1.25, 1.3, -0.7).normalize();   // from over the canal (east) and a little south: the doors, the quay, Panama's hall beyond our north wall
  const TOP = new THREE.Vector3(0.0001, 1, 0.0002).normalize(); // the plan: straight down
  const DIR = ISO.clone();
  let zoom = 13, aspect = 16 / 9, fitted = false;
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8c8072, 2.2);
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.2); sun.position.set(-4, 10, 6);
  sc.add(hemi, sun);
  const G = new THREE.Group(); G.position.set(-13.5, 0, 8.5); G.scale.set(1, 1, -1); sc.add(G);
  const W = (x, y, z) => v3.set(x - 13.5, y, 8.5 - z);                       // game → Folio frame
  const mat = c => (typeof c === 'string' ? lam(c) : c);
  const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, mat(m)); o.position.set(x, y, z); o.rotation.y = ry; G.add(o); return o; };
  // A box by its footprint centre and its base height.
  const box = (w, h, d, c, x, y, z, ry = 0) => add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, ry);
  // A work in its own frame (x along, z toward the viewer, floor at 0), placed and turned as one.
  const work = (x, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g); return g; };
  const part = (g, w, h, d, c, x, y, z, rx = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); o.position.set(x, y + h / 2, z); o.rotation.x = rx; g.add(o); return o; };


  // ── The hall, the islands and the works: Folio's model ───────────────────
  const L = 27, D = 17, HW = 7.5;
  const folio = { works: {}, titles: [], info: {}, ready: false };
  const CUT = 0.9;                                                               // the near walls are cut at 0.9 m
  const end = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 13.55);               // nothing past the far wall
  // The cut: the doors end (x < −12.95) and the south wall (z < −7.3) stop at CUT, by position, whichever mesh they
  // are in. Seen through the cut, a wall's inside faces print pink, so the slice reads as solid, like a section.
  const cutaway = m => {
    const prev = m.onBeforeCompile, own = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile');
    m.onBeforeCompile = (sh, r) => {
      if (own) prev.call(m, sh, r);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vCW;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vCW;')
        .replace('#include <opaque_fragment>', `{
          bool nearWall = vCW.x < -12.95 || vCW.z < -7.3;
          if (nearWall && vCW.y > ${CUT.toFixed(2)}) discard;
          if (nearWall && !gl_FrontFacing) diffuseColor.rgb = vec3(1.0, 0.282, 0.69);
        }
        #include <opaque_fragment>`);
    };
  };
  const hallMats = [];
  // Brick courses, drawn rather than photographed: 25 × 50 cm bricks (game-sized), staggered, each a little
  // warmer or cooler, with pale mortar; a band of plaster damp at the foot of the wall.
  const brickify = m => {
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vBW; varying vec3 vBN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBW = (modelMatrix * vec4(transformed, 1.0)).xyz; vBN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vBW; varying vec3 vBN;\nfloat bh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }')
        .replace('#include <color_fragment>', `#include <color_fragment>
          {
            float along = abs(vBN.x) > abs(vBN.z) ? vBW.z : vBW.x;
            vec2 b = vec2(along / 0.5, vBW.y / 0.25); b.x += mod(floor(b.y), 2.0) * 0.5;
            vec2 f = fract(b), id = floor(b);
            float mortar = 1.0 - step(0.06, f.x) * step(0.1, f.y);
            float t = bh(id);
            vec3 c = diffuseColor.rgb * (0.9 + 0.18 * t) + vec3(0.04, 0.0, -0.02) * step(0.8, t);
            if (abs(vBN.y) < 0.5) diffuseColor.rgb = mix(c, vec3(0.96, 0.9, 0.8), mortar * 0.8);
            diffuseColor.rgb *= 1.0 - 0.12 * (1.0 - smoothstep(0.0, 0.6, vBW.y));
          }`);
    };
  };
  import('three/addons/loaders/GLTFLoader.js')
    // The .glb; where a host won't serve that type (the artifact), the same model as glTF JSON.
    .then(({ GLTFLoader }) => { const l = new GLTFLoader(), at = f => new URL(f, import.meta.url).href; return l.loadAsync(at('tesa41.glb')).catch(() => l.loadAsync(at('tesa41.json'))); })
    .then(gltf => {
      const root = gltf.scene;
      root.traverse(o => {
        if (!o.isMesh) return;
        o.geometry.computeVertexNormals();
        const src = o.material, hall = o.name.startsWith('hall') || o.name.startsWith('islands');
        const m = new THREE.MeshLambertMaterial({ color: src.color, side: hall ? THREE.DoubleSide : THREE.FrontSide });
        // The building's fittings print in the inks; the works (Folio's) keep their own colours.
        const fit = /^(Doors|EXITSIGN|Exitsign)/.test(src.name) ? '#00a99d' : /^(Rust|Material\.0)/.test(src.name) ? '#ffe800' : src.name === 'Windowframe' ? '#f3eee2' : null;
        if (fit) m.color.set(fit);
        if (src.name.startsWith('brick')) brickify(m);
        // The near walls (the doors end, the south wall) are cut low and the cut printed pink (cutaway above).
        // Nothing of the hall runs past the far wall.
        if (hall && !/^hall\|CONCRETE/.test(o.name)) { m.clippingPlanes = [end]; cutaway(m); }
        if (hall) hallMats.push(m);
        o.material = m;
      });
      for (const n of root.children) {
        if (n.name === 'roof') n.visible = false;
        if (!n.name.startsWith('work|')) continue;
        const slug = n.name.slice(5); folio.works[slug] = n;
        const b = new THREE.Box3().setFromObject(n), c = b.getCenter(new THREE.Vector3());
        folio.titles.push([n.userData.title || slug, c.x, b.max.y + 0.3, c.z, slug === 'cross' ? 'cross' : null, slug]);
        // In game metres too (the floor plan, the panel): x from the doors, z from the island wall.
        folio.info[slug] = { slug, title: n.userData.title || slug, x0: b.min.x + 13.5, x1: b.max.x + 13.5, z0: 8.5 - b.max.z, z1: 8.5 - b.min.z,
          w: (b.max.x - b.min.x).toFixed(1), d: (b.max.z - b.min.z).toFixed(1), h: (b.max.y - b.min.y).toFixed(1), top: [c.x, b.max.y + 0.2, c.z] };
      }
      sc.add(root); folio.ready = true; applySeason();
    })
    .catch(e => console.warn('tesa41.glb', e));
  // Outside (tesa-world.js, from OpenStreetMap): the quay and the Canale delle Galeazze in front of the doors, Panama's
  // Tesa 42 next door, the Navy's yard and walls, the walk in from Campo della Celestia, the canal's mouth on the
  // lagoon, and the boats. The barge and Tony's taxi follow the game; the rest keep their loop.
  const world = buildWorld({ THREE, G, lam, PU, quayPeople: false });
  const bargeCargo = world.cargo;

  // ── The works the game adds (not in Folio's studio scene; the walks take them out) ──
  const IN = 0.0254, rad = THREE.MathUtils.degToRad;
  // The works the studio makes (make.js) are drawn from their descriptions (art.js), clean, where they are:
  // on a bay, wrapped in storage, at the tables, on the racks, at the finishing bench. See works() below.
  // Jasper Johns – The Seven (2026-067), on a plinth by island 4: seven 5 × 9 in panels in a slotted base engraved with the name.
  const seven = (() => {
    const g = work(3.7, 1.7);
    part(g, 0.36, 1.0, 0.36, '#fbf9f4', 0, 0, 0);
    part(g, 35 * IN, 3 * IN, 3 * IN, '#ccc9ca', 0, 1.0, 0);
    const panels = ['#c74f53', '#e1c334', '#3f7a3a', '#4b9db8', '#c93340', '#d77735', '#282e6f'].map((c, i) => part(g, 5 * IN, 9 * IN, 1 * IN, c, (i - 3) * 5 * IN, 1.0 + 1 * IN, 0));
    return { g, panels };
  })();
  const SEVEN_INFO = { slug: 'seven', title: 'The Seven', x0: 3.25, x1: 4.15, z0: 1.5, z1: 1.9, w: '0.9', d: '0.1', h: '1.3' };
  // ── The workshop, along the window side toward the far end ────────────
  const ply = lam('#d9b98c'), steel = lam('#8a8f94');
  const cleanMat = c => { const m = new THREE.MeshLambertMaterial({ color: c }); m.userData.clean = true; return m; };
  box(0.8, 0.75, 2.2, ply, 2.2, 0, 11.6); box(0.3, 0.3, 0.3, lam('#e8312f'), 2.2, 0.75, 10.8); box(0.35, 0.04, 0.5, lam('#3d3a33'), 2.2, 0.75, 11.9); // Julda's desk, the coin box
  box(1.8, 0.75, 0.9, ply, 4.5, 0, 14.6);                                                     // break table
  for (const dx of [-0.6, 0.6]) for (const dz of [-0.7, 0.7]) box(0.4, 0.45, 0.4, lam('#5a544a'), 4.5 + dx, 0, 14.6 + dz);
  add(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 8), steel, 4.5, 0.87, 14.6);
  box(2.2, 1, 1.2, lam('#3d5a4a'), 17.2, 0, 15.9);                                             // the skip
  const debris = box(2.0, 0.2, 1.0, lam('#d8cfbd'), 17.2, 0.3, 15.9);
  box(2.8, 0.85, 0.9, ply, 20.3, 0, 16.1);                                                     // mold bench, molds, a saw
  for (let i = 0; i < 3; i++) box(0.7, 0.32, 0.6, lam('#c9a46a'), 19.3 + i * 0.85, 0.85, 16.1);
  box(0.5, 0.45, 0.5, steel, 21.4, 0.85, 16.1);
  for (const x of [18.4, 20.9]) { box(2.2, 0.8, 1.2, steel, x, 0, 12.6); add(new THREE.CylinderGeometry(0.2, 0.16, 0.36, 10), lam('#f3eee2'), x + 0.75, 0.98, 12.3); } // casting tables
  const tableUnits = [18.0, 20.5].map(x => box(0.6, 0.72, 0.3, cleanMat('#f3ecdc'), x, 0.8, 12.6));
  for (let s = 0; s < 3; s++) box(3.2, 0.05, 0.7, steel, 23.4, 0.45 + s * 0.6, 16.25);         // curing racks
  for (const x of [21.85, 24.95]) for (const z of [15.95, 16.55]) box(0.06, 1.8, 0.06, steel, x, 0, z);
  const P8 = ['#CD212A', '#008C45', '#F1F0EB', '#c74f53', '#e1c334', '#4b9db8', '#282e6f', '#9E1316'];
  // The racks' 18 slots: each shows a curing cast in its colour (the pigment is in the mix), or nothing.
  const rack = [];
  for (let s = 0; s < 3; s++) for (let k = 0; k < 6; k++) { const o = box(0.3, 0.42, 0.12, cleanMat('#f3ecdc'), 22.1 + k * 0.52, 0.5 + s * 0.6, 16.25); o.visible = false; rack.push(o); }
  // The gallery's five bays: yellow tape on the floor (make.js BAYS).
  const tape = lam('#ffe800');
  for (const b of BAYS) for (const [w, d, x, z] of [[b.w, 0.08, b.x, b.z - b.d / 2], [b.w, 0.08, b.x, b.z + b.d / 2], [0.08, b.d, b.x - b.w / 2, b.z], [0.08, b.d, b.x + b.w / 2, b.z]]) box(w, 0.012, d, tape, x, 0.005, z);
  // The finishing bench (sanding, sealing, straps), by the skip; the order board on the island wall.
  box(2.2, 0.85, 0.9, ply, 13.4, 0, 15.6); box(0.5, 0.2, 0.3, steel, 14.2, 0.85, 15.7);
  const finWork = new THREE.Group(); finWork.position.set(13.1, 0.85, 15.6); G.add(finWork);
  box(1.8, 1.2, 0.06, lam('#1d1a17'), 10.6, 0.9, 16.9);
  [['#ffe800', -0.55], ['#ff48b0', 0], ['#00a99d', 0.55]].forEach(([c, dx]) => box(0.36, 0.26, 0.02, lam(c), 10.6 + dx, 1.5, 16.85));
  // A screen between the gallery and the workshop, once bought (the hall score's sawdust).
  const screen = box(0.1, 2.2, 4.6, lam('#f3eee2'), 15.6, 0, 13.6); screen.visible = false;
  // Works waiting for review stand by the bench.
  const REVIEW_AT = [[12.0, 14.2], [10.4, 14.2], [12.0, 12.9]];
  // Materials, past island 2: plaster bags, pigment tins, foam, plywood, resin pails.
  for (let i = 0; i < 16; i++) box(0.7, 0.24, 0.45, lam('#ece4d4'), 23.8 + (i % 4) * 0.75, ((i / 8) | 0) * 0.25, 0.6 + (((i / 4) | 0) % 2) * 0.5);
  ['#CD212A', '#0078bf', '#ffe800', '#00a99d', '#ff48b0', '#008C45', '#1d1a17'].forEach((c, i) => add(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 10), lam(c), 23.8 + i * 0.4, 0.13, 2.0));
  for (let i = 0; i < 5; i++) box(1.8, 0.1, 1, lam('#f1e3a6'), 25.6, i * 0.1, 3.2);
  for (let i = 0; i < 4; i++) box(0.06, 1.8, 1.2, ply, 26.8 - i * 0.08, 0, 1.6);
  for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.22, 0.22, 0.45, 12), lam('#0078bf'), 24.0 + i * 0.5, 0.22, 3.4);
  // Work lamps: off (and out of sight) by day, warm pools at night. No cords: the roof they hang from isn't drawn.
  const lamps = [[13.5, 3.8], [19.6, 13.8], [23.4, 15.2], [2.6, 11.6], [4.5, 14.2], [9.2, 9.2], [18.2, 8.6], [24.8, 3]].map(([x, z]) => {
    const l = new THREE.PointLight(0xffc77a, 0, 11, 1); l.position.set(x, 3.6, z); G.add(l);
    const shade = add(new THREE.ConeGeometry(0.4, 0.34, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#5a544a', side: THREE.DoubleSide }), x, 3.75, z);
    return { l, shade };
  });
  // ── People ────────────────────────────────────────────────────────────
  // Tokens at 1.7× life, like the city's people, so they read in the big hall.
  const PS = 1.7;
  const bodyGeo = new THREE.CylinderGeometry(0.2, 0.25, 0.62, 10); bodyGeo.translate(0, 0.31, 0);
  const headGeo = new THREE.SphereGeometry(0.17, 12, 8);
  const shadowGeo = new THREE.CircleGeometry(0.3, 14); shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.18, depthWrite: false });
  const ringGeo = new THREE.RingGeometry(0.42, 0.55, 24); ringGeo.rotateX(-Math.PI / 2);
  const people = [];
  const SHIRTS = ['#ff48b0', '#ffe800', '#00a99d', '#f3eee2', '#0078bf', '#e8312f', '#e3a7d6', '#7fb0d6', '#e88d4f', '#9cc27a'];
  function person(kind, color, hair, x, z, extra = {}) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, lam(color)); g.add(body);
    const head = new THREE.Mesh(headGeo, lam(hair)); head.position.y = 0.8; g.add(head);
    const sh = new THREE.Mesh(shadowGeo, shadowMat); sh.position.y = 0.01; g.add(sh);
    if (kind === 'student') { const apron = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.06), lam('#f3ecdc')); apron.position.set(0, 0.36, 0.22); g.add(apron); }
    if (extra.ring) { const r = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#ffe800' })); r.position.y = 0.02; g.add(r); }
    g.scale.setScalar(PS); g.position.set(x, 0, z); G.add(g);
    const p = { kind, g, body, head, x, z, path: [], speed: 1.9 + rnd() * 0.4, state: 'idle', t: 0, bub: null, bt: 0, phase: rnd() * 6, carry: null, ...extra };
    if (CAST[kind]) dress(p, CAST[kind]);
    people.push(p); return p;
  }
  // The cast, from the press photos (Dropbox research_notes/characters (game)/CHARACTERS.md): one silhouette
  // feature and one colour that read at fit zoom, a few details for close up. Zadik: the cream mane and beard,
  // ochre trousers, red sneakers. Aram: tallest, a black cap with a gold square, the camera. Julda: the navy
  // blazer, red lanyard, phone. Tony: cream all over, glasses and a navy tie, the gold ring at his feet.
  const CAST = {
    zadik: { top: '#1f1d1b', legs: '#b8893a', shoes: '#c8352b', skin: '#b5835f', hair: '#efe9dc', mane: true, beard: true },
    aram: { top: '#1d1a17', legs: '#7a5a3a', shoes: '#1d1a17', skin: '#e2bf9f', hair: '#cdb98f', cap: true, camera: true, tall: 1.1, thin: 0.88 },
    julda: { top: '#0078bf', legs: '#1f1d1b', shoes: '#f6f2ea', skin: '#d9ab86', hair: '#4a3122', tee: '#f6f2ea', lanyard: true, pony: true, phone: true, thin: 0.92 },
    tony: { top: '#e9dfc8', legs: '#e4dcc6', shoes: '#5a3d2b', skin: '#e3c0a2', hair: '#ecebe6', tee: '#9fcfd8', tie: '#1d2233', glasses: true, swept: true, wide: 1.12 },
  };
  const bx = (w, h, d, c, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); parent.add(m); return m; };
  function dress(p, c) {
    const { g, body, head } = p;
    body.material = lam(c.top); body.scale.set(c.wide || c.thin || 1, 1, c.wide || c.thin || 1);
    // Trousers and shoes: the lower third of the body in the trouser colour, two shoes in front.
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.25, 0.24, 10), lam(c.legs)); legs.position.y = 0.12; legs.scale.copy(body.scale); g.add(legs);
    for (const sx of [-0.09, 0.09]) bx(0.1, 0.05, 0.16, c.shoes, sx, 0.025, 0.1, g);
    head.material = lam(c.skin); head.scale.setScalar(0.9);
    if (c.tee) bx(0.12, 0.2, 0.04, c.tee, 0, 0.5, 0.2 * (c.wide || 1), g);
    if (c.tie) bx(0.035, 0.18, 0.02, c.tie, 0, 0.47, 0.225 * (c.wide || 1), g);
    if (c.lanyard) { bx(0.025, 0.2, 0.02, '#e8312f', 0, 0.48, 0.2, g); bx(0.07, 0.09, 0.02, '#f6f2ea', 0, 0.36, 0.21, g); }
    const hair = new THREE.Mesh(headGeo, lam(c.hair)); g.add(hair);
    if (c.mane) { hair.scale.set(1.2, 0.95, 1.15); hair.position.set(0, 0.86, -0.03); const beard = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.16, 8), lam(c.hair)); beard.rotation.x = Math.PI; beard.position.set(0, 0.7, 0.07); g.add(beard); }
    else if (c.swept) { hair.scale.set(0.95, 0.9, 1.05); hair.position.set(0, 0.88, -0.04); }
    else { hair.scale.set(0.95, 0.85, 0.95); hair.position.set(0, 0.86, -0.03); }
    if (c.pony) { const pony = new THREE.Mesh(headGeo, lam(c.hair)); pony.scale.setScalar(0.38); pony.position.set(0, 0.9, -0.17); g.add(pony); }
    if (c.cap) { hair.scale.set(0.9, 0.6, 0.9); hair.position.set(0, 0.8, -0.02); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), lam('#1d1a17')); cap.position.y = 0.84; g.add(cap); bx(0.2, 0.02, 0.14, '#1d1a17', 0, 0.85, 0.16, g); bx(0.06, 0.06, 0.01, '#d4a83a', 0, 0.92, 0.145, g); }
    if (c.glasses) bx(0.17, 0.045, 0.02, '#3a3632', 0, 0.82, 0.145, g);
    // Arms on shoulder pivots, for the poses (pose()).
    p.arms = [-1, 1].map(side => {
      const piv = new THREE.Group(); piv.position.set(side * 0.235 * (c.wide || c.thin || 1), 0.58, 0); g.add(piv);
      const arm = bx(0.07, 0.3, 0.07, c.top, 0, -0.15, 0, piv); bx(0.06, 0.06, 0.06, c.skin, 0, -0.32, 0, piv);
      return piv;
    });
    if (c.camera) { const cam = new THREE.Group(); bx(0.07, 0.07, 0.11, '#2a2826', 0, 0, 0, cam); bx(0.035, 0.035, 0.1, '#8a857c', 0, 0.06, 0.02, cam); cam.position.set(0, -0.34, 0.05); p.arms[1].add(cam); }
    if (c.phone) { p.phone = bx(0.03, 0.07, 0.015, '#1d1a17', 0, -0.36, 0.04, p.arms[1]); p.phone.visible = false; }
    if (c.tall) g.scale.set(PS, PS * c.tall, PS);
    p.pose = { name: 'rest', t: 0, k: 0 };
  }
  // A gesture, held for a few seconds: thumbs, point, phone, film, wide (arms open), chin, rest.
  const POSES = { rest: [[0, 0], [0, 0]], thumbs: [[-1.2, 0], [-1.2, 0]], point: [[0, 0], [-1.5, 0]], phone: [[0, 0], [-2.7, 0.35]], film: [[0, 0], [-1.35, 0]], wide: [[0, 0.9], [0, -0.9]], chin: [[0, 0], [-2.2, 0.4]] };
  const pose = (p, name, secs = 3) => { if (p?.arms) p.pose = { name, t: secs }; };
  const remove = p => { G.remove(p.g); const i = people.indexOf(p); if (i >= 0) people.splice(i, 1); };
  // What someone carries, in metres, in their arms.
  const setCarry = (p, color, size = [0.6, 0.6, 0.6]) => {
    if (p.carry) { p.g.remove(p.carry); p.carry = null; }
    if (!color) return;
    p.carry = new THREE.Mesh(new THREE.BoxGeometry(size[0] / PS, size[1] / PS, size[2] / PS), lam(color));
    p.carry.position.set(0, 0.45 + size[1] / PS / 2, 0.3); p.g.add(p.carry);
  };
  // Walk along the aisle down the middle of the hall, so nobody goes through a work. Past island 2 the far end is
  // reached up the x = 22.6 line.
  const AISLE = 8.8, FAR = 22.6, QUAY = [CANAL.bank + 0.5, CANAL.landing];   // out through the doors to the landing
  const go = (p, x, z) => {
    const pts = [], cx = Math.min(x, FAR);
    if (p.x > FAR + 0.1) pts.push([FAR, p.z]);
    pts.push([Math.min(p.x, FAR), AISLE], [cx, AISLE], [cx, z]);
    if (x > FAR) pts.push([x, z]);
    p.path = pts.filter((q, i) => { const prev = i ? pts[i - 1] : [p.x, p.z]; return Math.hypot(q[0] - prev[0], q[1] - prev[1]) > 0.05; });
  };
  const say = (p, text, secs = 3, tone = 'ink') => { p.bub = { text, tone }; p.bt = secs; };

  // The students (first names from the studio's roster), each with a job: a loop of [where, how long, what to say
  // (a catalogue key), what to pick up].
  const JOBS = {
    mold: [[[20.3, 15.2], 6, 'studio.do.clamp'], [[21.3, 15.2], 4, 'studio.do.saw'], [[26.0, 2.6], 1, null, 'ply'], [[19.6, 15.2], 3]],
    cast: [[[24.4, 1.6], 1, null, 'bag'], [[18.4, 11.7], 7, 'studio.do.mix'], [[18.4, 11.7], 3, 'studio.do.pour'], [[22.4, 15.4], 1.5, null, 'unit'], [[22.4, 15.6], 0.5]],
    cast2: [[[25.2, 1.6], 1, null, 'bag'], [[20.9, 11.7], 7, 'studio.do.crimson'], [[20.9, 11.7], 3, null], [[24.0, 15.4], 1.5, null, 'unit'], [[24.0, 15.6], 0.5]],
    finish: [[[23.0, 15.4], 1.5, null, 'unit'], [[13.0, 14.9], 3, 'studio.do.sand'], [[13.8, 14.9], 2, null], [[23.0, 15.6], 0.5]],
    trash: [[[19.6, 11.7], 2, null, 'debris'], [[17.2, 15.0], 1.5, 'studio.do.skip'], [[15.5, 9.4], 6, null]],
    idle: [[[9.4, 9.6], 5, null], [[4.2, 13.6], 6, null], [[14.2, 9.6], 4, null], [[1.6, 6.0], 3, null]],
  };
  const CARRY = { bag: ['#ece4d4', [0.6, 0.22, 0.4]], ply: ['#d9b98c', [0.08, 0.9, 0.7]], unit: [null, [0.3, 0.42, 0.12]], debris: ['#bdb3a3', [0.45, 0.25, 0.45]] };
  // Students wear the inks (aprons over them), so they read against the floor; the cast keep their own clothes.
  const STUDENT_TOPS = ['#0078bf', '#00a99d', '#ff6c2f', '#e8312f', '#ff48b0', '#6d66a2'];
  const HAIRS = ['#3b2a20', '#1d1a17', '#7a5a3a', '#c9a46a', '#5a3d2b'];
  const nameHash = n => [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  let students = [], visitors = [], julda, zadik, aram, tony = null, thief = null, state = { time: 0 }, lastS = null;
  let shown = {}, finShown = null;   // the works' models in the hall, by work id; the one at the finishing bench
  // What people say, by who they are (studio.<who>.<n> in the catalogue).
  const LINES = who => lines('studio.' + who);
  // The cast talk at most one bubble every 4 s, so the hall doesn't turn into a comic strip; reactions to an
  // event go to the front. Lines are studio.<who>.<situation>.<n>; banter alternates two speakers.
  const castSay = (p, key, { secs = 3, tone = 'ink', as = null, force = false } = {}) => {
    if (!p || !p.g.visible || (!force && state.castT > 0)) return false;
    const pool = lines('studio.' + key); if (!pool.length) return false;
    say(p, pick(pool), secs, tone); state.castT = 4; if (as) pose(p, as, secs); return true;
  };
  const TONE = { zadik: 'red', julda: 'blue', tony: 'yellow' };
  const who = name => ({ zadik, aram, julda, tony })[name];
  const BANTER = { zadikAram: ['zadik', 'aram'], aramJulda: ['aram', 'julda'], juldaAram: ['julda', 'aram'], juldaZadik: ['julda', 'zadik'], zadikTony: ['zadik', 'tony'], tonyJulda: ['tony', 'julda'] };
  function banter() {
    const ok = Object.entries(BANTER).filter(([k, [a, b]]) => who(a)?.g.visible && who(b)?.g.visible && lines('studio.banter.' + k).length >= 2);
    if (!ok.length) return;
    const [k, [a, b]] = pick(ok), pool = lines('studio.banter.' + k), i = 2 * ((rnd() * Math.floor(pool.length / 2)) | 0);
    const A = who(a), B = who(b);
    // Close enough to talk: the second walks over unless they're at the desk or on a tour.
    if (B !== julda && B !== tony && Math.hypot(A.x - B.x, A.z - B.z) > 3) go(B, A.x + 0.9, A.z + 0.4);
    say(A, pool[i], 3.2, TONE[a] || 'ink'); pose(A, a === 'tony' ? 'wide' : 'point', 2);
    state.queue.push({ at: state.time + 1.6, p: B, text: pool[i + 1], tone: TONE[b] || 'ink', as: b === 'zadik' ? 'chin' : 'rest' });
    state.castT = 6;
  }
  // Events from the game (proto.js, rivals.js): who reacts, in order, with which lines and gestures.
  const REACT = {
    press: [['aram', 'aram.press', 'phone'], ['tony', 'tony.press', 'thumbs']],
    review: [['aram', 'aram.review', 'wide'], ['zadik', 'zadik.review', 'chin'], ['julda', 'julda.review'], ['student', 'students.review', 'thumbs']],
    badReview: [['aram', 'aram.badReview', 'chin'], ['zadik', 'zadik.badReview'], ['tony', 'tony.unhappy', 'wide']],
    rival: [['zadik', 'zadik.rival'], ['aram', 'aram.rival', 'wide'], ['julda', 'julda.rival'], ['student', 'students.rival']],
    collector: [['julda', 'julda.collector', 'phone'], ['aram', 'aram.collector'], ['zadik', 'zadik.collector']],
    money: [['aram', 'aram.money', 'phone'], ['julda', 'julda.money'], ['zadik', 'zadik.money']],
    theft: [['julda', 'julda.theft', 'point'], ['aram', 'aram.theft', 'film']],
    barge: [['julda', 'julda.water', 'point'], ['student', 'students.unload']],
    permit: [['julda', 'julda.permit', 'wide']],
    walkHome: [['zadik', 'zadik.walkHome', 'thumbs'], ['student', 'students.walkHome']],
    crack: [['zadik', 'zadik.crack', 'chin']],
    tony: [['tony', 'tony.arrive', 'wide'], ['student', 'students.tony'], ['julda', 'julda.desk']],
  };
  function react(ev, delay = 0) {
    const steps = REACT[ev]; if (!steps || !state.queue) return;
    let at = state.time + 0.3 + delay;
    for (const [w, key, as] of steps) {
      const p = w === 'student' ? pick(students.filter(q => q.g.visible)) : who(w);
      const pool = lines('studio.' + key);
      if (!p || !pool.length) continue;
      state.queue.push({ at, p, text: pick(pool), tone: TONE[w] || 'ink', as: as || 'rest' }); at += 1.8;
    }
    state.castT = at - state.time + 2;
  }
  const ZADIK_STOPS = [[18.4, 11.4], [20.3, 15.0], [13.5, 3.6], [10.2, 10.1], [18.6, 9.3], [5.0, 3.1], [21.5, 3.3]];
  const LOOKS = [[13.5, 3.4], [3.9, 3.0], [5.6, 2.8], [18.4, 9.3], [9.0, 8.1], [10.2, 10.1], [15.2, 10.2], [22.9, 9.2], [22.9, 7.4], [21.5, 3.3], [3.8, 13.0], [2.8, 3.1]];

  function reset(season) {
    for (const p of [...people]) remove(p);
    students = []; visitors = []; tony = null; thief = null;
    state = { season, visitT: 2, coffee: 0, skip: 0.35, unloaded: 10, bargeIn: true, theft: false, said: new Set(), time: 0, castT: 3, queue: [], banterT: 18, phoneT: 30 };
    seven.panels.forEach(m => { m.visible = true; });
    for (const w of Object.values(shown)) G.remove(w.g);
    shown = {}; finShown = null; finWork.clear();
    julda = person('julda', '#0078bf', '#5a3d2b', 1.4, 11.6, { name: 'Julda', mode: 'desk' });
    zadik = person('zadik', '#3d3a33', '#f1ece2', 18.4, 11.2, { name: 'Zadik', speed: 1.2, stop: 0 });
    aram = person('aram', '#5a544a', '#1d1a17', 19.1, 11.4, { name: 'Aram', speed: 1.4 });
    const night = season === 'nov';
    hemi.intensity = night ? 1.25 : 2.2; sun.intensity = night ? 0.35 : 1.2;
    hemi.color.set(night ? '#b9b2d8' : '#ffffff');
    lamps.forEach(({ l, shade }) => { l.intensity = night ? 9 : 0; shade.visible = night; shade.material.color.set('#ffd27a'); });
    world.night(night);
    applySeason();
  }
  // The photographed walls go dusky at night (lit by the lamps, not the sky).
  function applySeason() { const night = state.season === 'nov'; for (const m of hallMats) { m.userData.base ||= m.color.clone(); m.color.copy(m.userData.base).multiplyScalar(night ? 0.55 : 1); } }

  function step(p, dt) {
    if (!p.path.length) return true;
    const [tx, tz] = p.path[0], dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
    const s = Math.min(d, p.speed * (tony && p.kind === 'student' ? 0.85 : 1) * dt);
    if (d > 0.01) { p.x += dx / d * s; p.z += dz / d * s; p.g.rotation.y = Math.atan2(dx, dz); }
    if (d < 0.05) p.path.shift();
    return !p.path.length;
  }

  function sim(dt, S) {
    lastS = S; state.time += dt;
    for (const p of people) if (p.bt > 0) { p.bt -= dt; if (p.bt <= 0) p.bub = null; }
    for (const p of people) if (p.pose && p.pose.t > 0) { p.pose.t -= dt; if (p.pose.t <= 0) p.pose.name = 'rest'; }
    state.castT -= dt;
    for (const q of state.queue.filter(q => q.at <= state.time)) { state.queue.splice(state.queue.indexOf(q), 1); if (q.p.g.visible && people.includes(q.p)) { say(q.p, q.text, 3.2, q.tone); pose(q.p, q.as, 2.6); } }
    if ((state.banterT -= dt) <= 0) { state.banterT = 26 + rnd() * 24; if (!state.queue.length) banter(); }
    // Whoever is out on a walk is not in the studio, and neither are the works they carry.
    const away = S.away || new Set(), out = S.out || new Set();
    syncCrew(S);
    for (const p of [zadik, aram, ...students]) p.g.visible = !away.has(p.name);
    if (zadik.g.visible && S.make?.recruit?.who === 'zadik') zadik.g.visible = false;
    if (aram.g.visible && S.make?.recruit?.who === 'aram') aram.g.visible = false;
    if (folio.works.cross) folio.works.cross.visible = !out.has('cross');
    if (S.make) works(S.make);
    // Students run their jobs; with Tony in, they slip more.
    for (const p of students) {
      if (!p.g.visible || p.state === 'unload') continue;
      if (p.state === 'break') { if (step(p, dt)) { p.t -= dt; if (p.chat != null && (p.chat -= dt) <= 0) { p.chat = null; castSay(p, 'students.break', { secs: 2.6 }); } if (p.t <= 0) { p.state = 'idle'; p.energy = 1; } } continue; }
      const job = JOBS[p.job], [at, dur, line, carry] = job[p.step % job.length];
      if (p.state === 'idle') { go(p, at[0], at[1]); p.state = 'walk'; }
      if (p.state === 'walk' && step(p, dt)) { p.state = 'work'; p.t = dur; if (line && rnd() < 0.7) say(p, t(line), Math.min(3, dur)); else if (dur > 4 && rnd() < 0.25) castSay(p, 'students.cast', { secs: 2.6 }); }
      if (p.state === 'work') {
        p.t -= dt;
        if (p.t <= 0) {
          if (carry) { const [c, size] = CARRY[carry]; setCarry(p, c || p.tint || pick(P8), size); } else setCarry(p, null);
          if (p.step % job.length === job.length - 1 && p.job === 'trash') state.skip = Math.min(1.2, state.skip + 0.08);
          p.step++; p.state = 'idle'; p.energy -= 0.06;
          if (tony && p.carry && rnd() < 0.12) { say(p, pick(LINES('nervous')), 2.6, 'yellow'); if (rnd() < 0.3) { setCarry(p, null); say(p, t('say.cracked'), 2.6, 'red'); react('crack'); state.skip += 0.05; } }
          if (p.energy < 0.2) { p.state = 'break'; p.t = 8; go(p, 3.9 + rnd() * 1.2, 13.8 + (rnd() < 0.5 ? 0 : 1.6)); say(p, t('say.coffee'), 2.4); setCarry(p, null); p.chat = 2 + rnd() * 3; if (++state.coffee % 2) tick(-3, t('tick.coffee', { name: p.name })); }
        }
      }
      if (!p.bub && rnd() < dt * 0.02) say(p, pick(LINES('student')), 2.4);
    }
    // Zadik works through the studio, with Aram beside him.
    if (zadik.g.visible && step(zadik, dt)) {
      zadik.t = (zadik.t || 0) - dt;
      if (zadik.t <= 0) { zadik.stop = (zadik.stop + 1) % ZADIK_STOPS.length; const [x, z] = ZADIK_STOPS[zadik.stop]; go(zadik, x, z); zadik.t = 6 + rnd() * 5; }
      else if (!zadik.bub && rnd() < dt * 0.25) {
        const atTables = zadik.stop <= 1, key = atTables && rnd() < 0.6 ? 'zadik.cast' : S.money < 0 && rnd() < 0.3 ? 'zadik.money' : rnd() < 0.5 ? 'zadik.idle' : null;
        if (key) castSay(zadik, key, { tone: 'red', as: atTables ? 'point' : 'chin' }); else if (state.castT <= 0) { say(zadik, pick(LINES('zadik')), 3, 'red'); state.castT = 4; }
      }
    }
    if (aram.g.visible) {
      const [tx, tz] = zadik.g.visible ? [zadik.x + 0.8, zadik.z + 0.5] : [6.6, 3.2];
      if (!aram.path.length && Math.hypot(tx - aram.x, tz - aram.z) > 0.5) go(aram, tx, tz);
      step(aram, dt);
      if (!aram.bub && !aram.path.length && rnd() < dt * 0.12) {
        const key = S.money < 5000 && rnd() < 0.5 ? 'aram.money' : rnd() < 0.35 ? 'aram.film' : rnd() < 0.5 ? 'aram.idle' : null;
        if (key) castSay(aram, key, { as: key === 'aram.film' ? 'film' : key === 'aram.money' ? 'phone' : 'rest' }); else if (state.castT <= 0) { say(aram, pick(LINES('aram')), 3); state.castT = 4; }
      }
    }
    // Visitors come down the quay from the walk in (past Panama's doors) and in at ours; more of them while the word
    // spreads and Tony is in. They leave the way they came.
    state.visitT -= dt * (1 + Math.min(3, (S.visits || 0) / 20) + (tony ? 1 : 0));
    if (state.visitT <= 0 && visitors.length < 18) {
      state.visitT = 4 + rnd() * 4;
      const lane = -3.4 + (rnd() - 0.5) * 1.2;
      const v = person('visitor', pick(SHIRTS), pick(['#3b2a20', '#1d1a17', '#7a5a3a', '#c9a46a', '#d8cfbd']), lane, -24);
      v.speed = 1.2; v.stops = [...Array.from({ length: 2 + ((rnd() * 3) | 0) }, () => pick(LOOKS)), [2.9, 10.4], [0.4, 8.5], [lane, 8.5], [lane, -26]];
      v.path = [[lane, 8.5 + (rnd() - 0.5) * 0.8], [0.6, 8.6]]; v.state = 'walk'; visitors.push(v);
    }
    for (let k = visitors.length - 1; k >= 0; k--) {
      const v = visitors[k];
      if (v.state === 'next') {
        const s = v.stops.shift();
        if (!s) { remove(v); visitors.splice(k, 1); continue; }
        if (s[0] < 1) v.path = [[s[0], s[1]]]; else go(v, s[0] + (rnd() - 0.5) * 0.8, s[1] + (rnd() - 0.5) * 0.5);
        v.state = 'walk'; v.atDesk = s[0] === 2.9;
      }
      if (v.state === 'walk' && step(v, dt)) {
        v.state = 'look'; v.t = v.atDesk ? 1.5 : 3 + rnd() * 4;
        if (v.atDesk && rnd() < 0.5) { coin(); say(v, pick(LINES('desk')), 2.4); if (rnd() < 0.35) state.queue.push({ at: state.time + 1.3, p: julda, text: pick(lines('studio.julda.desk').length ? lines('studio.julda.desk') : LINES('desk')), tone: 'blue', as: 'rest' }); }
        else if (!v.atDesk && v.x > 1 && rnd() < 0.55) say(v, pick(LINES('visitor')), 3);
      }
      if (v.state === 'look') { v.t -= dt; if (v.t <= 0) v.state = 'next'; }
    }
    // Julda: on the desk, unless she's on the phone to a lost taxi.
    const lost = S.taxi?.state === 'lost' && S.taxi.t > 8;
    if (lost && julda.mode !== 'phone') { julda.mode = 'phone'; go(julda, 0.9, 13.6); }   // at the doors, looking out over the canal
    if (!lost && julda.mode === 'phone') { julda.mode = 'desk'; go(julda, 1.4, 11.6); }
    step(julda, dt);
    if (julda.mode === 'phone' && !julda.path.length && !julda.bub) { say(julda, pick(lines('lines.phone')), 2.8, 'blue'); pose(julda, 'phone', 2.8); }
    if (julda.mode === 'desk' && !julda.path.length && (state.phoneT -= dt) <= 0) {
      state.phoneT = 30 + rnd() * 30;
      castSay(julda, S.permit && rnd() < 0.5 ? 'julda.permit' : S.money < 0 && rnd() < 0.5 ? 'julda.money' : 'julda.phone', { tone: 'blue', as: 'phone', secs: 3.2 });
    }
    // Tony arrives by taxi at the water gate, and walks the hall.
    const tonyHere = S.events?.has('tony') && S.taxi?.state === 'in' && S.taxi.s >= 1;
    if (tonyHere && !tony) {
      tony = person('tony', '#f1ece2', '#d8d4cc', CANAL.bank + 0.6, CANAL.landing - 11, { name: 'Tony', ring: true, speed: 1.1 });   // off his taxi at the landing
      tony.tour = [[22.6, 9.2], [18.6, 9.4], [13.5, 3.8], [9.8, 10.2], [5.0, 3.3], [2.6, 10.2], [18.4, 11.4]];
      tony.called = false; react('tony');
    }
    if (tony) {
      if (step(tony, dt) && tony.tour.length) {
        const [x, z] = tony.tour.shift(); go(tony, x, z);
        const mood = S.tony >= 60 ? 'tony.happy' : S.tony < 35 ? 'tony.unhappy' : null;
        if (!tony.called && tony.tour.length === 3) { tony.called = true; castSay(tony, 'tony.call', { tone: 'yellow', as: 'phone', force: true }); }
        else if (!tony.bub && !(mood && rnd() < 0.6 && castSay(tony, mood, { tone: 'yellow', as: mood === 'tony.happy' ? 'thumbs' : 'wide', force: true }))) { say(tony, pick(LINES('tony')), 3, 'yellow'); pose(tony, 'wide', 2); }
      }
      for (const p of students) if (p.g.visible && !p.bub && Math.hypot(p.x - tony.x, p.z - tony.z) < 4 && rnd() < dt * 0.4) { const pool = rnd() < 0.5 && lines('studio.students.tony').length ? lines('studio.students.tony') : LINES('nervous'); say(p, pick(pool), 2.4, 'yellow'); }
      if (!tonyHere) { remove(tony); tony = null; }
    }
    // The theft: a panel goes out of The Seven while Julda is away from the desk.
    if (S.events?.has('theft') && !state.theft) {
      state.theft = true;
      thief = person('visitor', '#5a544a', '#1d1a17', 3.0, 8.6); go(thief, 3.7, 2.4); thief.state = 'take';
      react('theft', 6);
    }
    if (thief) {
      if (thief.state === 'take' && step(thief, dt)) { seven.panels[3].visible = false; setCarry(thief, '#4b9db8', [0.13, 0.23, 0.03]); say(thief, t('say.souvenir'), 3, 'red'); thief.state = 'run'; thief.path = [[3.7, AISLE], [0.4, 8.5], [-5, 8.5], [-5, -30]]; thief.speed = 3.2; }
      if (thief.state === 'run' && step(thief, dt)) { remove(thief); thief = null; }
    }
    // The barge comes up the canal as the order travels; two students unload it, bag by bag.
    const b = S.barge ?? 1;
    if (b < 1) state.bargeIn = false;   // an order on its way: it is unloaded when it lands
    if (b >= 1 && !state.bargeIn) { state.bargeIn = true; state.unloaded = 0; react('barge'); }
    // The deck empties as the bags come off (ten trips; the world's barge carries 24 bags).
    { const left = Math.round(bargeCargo.length * (10 - Math.min(10, state.unloaded)) / 10); bargeCargo.forEach((c, i) => { c.visible = i < left; }); }
    if (state.bargeIn && state.unloaded < 10) {
      for (const p of students.slice(0, 2)) {
        if (!p.g.visible) continue;
        if (p.unload == null) { p.unload = 'to'; p.state = 'unload'; setCarry(p, null); go(p, QUAY[0], QUAY[1]); }
        if (step(p, dt)) {
          if (p.unload === 'to') { setCarry(p, '#ece4d4', [0.6, 0.22, 0.4]); state.unloaded++; p.unload = 'back'; go(p, 23.8 + rnd() * 2.5, 1.7); }
          else { setCarry(p, null); if (state.unloaded < 10) { p.unload = 'to'; go(p, QUAY[0], QUAY[1]); } else { p.unload = null; p.state = 'idle'; } }
        }
      }
    }
    for (const p of students.slice(0, 2)) if (p.state === 'unload' && state.unloaded >= 10 && p.unload !== 'back') { p.unload = null; p.state = 'idle'; setCarry(p, null); }
    // The skip shows the debris the casts have left (make.js counts it; a haul empties it).
    const skipK = (S.make?.skip ?? 400) / 1000;
    debris.scale.y = Math.max(0.05, Math.min(1.2, skipK)) * 3.5; debris.position.y = 0.3 + debris.scale.y * 0.1;
    screen.visible = !!S.make?.screen;
  }

  // The crew in the hall: one person per student who is in today, each doing what the line has them doing.
  function syncCrew(S) {
    const m = S.make; if (!m) return;
    const want = m.crew.filter(c => !c.away).slice(0, 18);
    for (const p of [...students]) if (!want.some(c => c.name === p.name)) { remove(p); students.splice(students.indexOf(p), 1); }
    want.forEach((c, i) => {
      let p = students.find(q => q.name === c.name);
      if (!p) {
        const hsh = nameHash(c.name);
        p = person('student', STUDENT_TOPS[hsh % STUDENT_TOPS.length], HAIRS[(hsh >> 3) % HAIRS.length], 0.8, 8.5 + (i % 3) * 0.3, { name: c.name });
        p.step = 0; p.energy = 0.6 + rnd() * 0.4; p.job = null; students.push(p);
      }
      const o = c.job === 'cast' ? m.queue.find(x => x.state === 'cast' && x.crew.includes(c.name)) : c.job === 'finish' ? m.line.find(x => x.finisher === c.name) : null;
      const job = c.job === 'cast' ? (o?.table ? 'cast2' : 'cast') : c.job === 'finish' ? 'finish' : c.job === 'mold' ? 'mold' : i % 3 === 2 ? 'trash' : 'idle';
      p.tint = o?.cols?.[0] || null;
      if (p.job !== job) { p.job = job; p.step = 0; if (p.state !== 'break' && p.state !== 'unload') { p.state = 'idle'; setCarry(p, null); } }
    });
  }

  // The works: each made work's model where it is. On a bay, the whole work, clean, in its colours; in storage,
  // wrapped (paper, a band of its colours); waiting for review, by the bench. The line: the casts on the tables
  // (paler while wet), on the racks, the one being finished.
  const cleanCache = new Map();
  const STORE_X = 0.95, STORE_Z0 = 1.0, STORE_P = 0.8;
  function parcel(w, slots) {
    const g = new THREE.Group(), sz = sizeOf(shapeOf(w.k, w.cols)), hgt = Math.min(1.5, Math.max(0.6, sz.h * 0.8)), d = slots * STORE_P - 0.12;
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.9, hgt, d), lam('#e9e0cc')); paper.position.y = hgt / 2; g.add(paper);
    w.cols.slice(0, 4).forEach((c, i, a) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, d / a.length), cleanCache.get(c) || cleanCache.set(c, cleanMat(c)).get(c)); b.position.set(0, hgt * 0.55, -d / 2 + d / a.length * (i + 0.5)); g.add(b); });
    return g;
  }
  function works(m) {
    let slot = 0, rev = 0;
    const seen = new Set();
    for (const w of m.works) {
      seen.add(w.id);
      const slots = { S: 1, M: 1, L: 2, XL: 3 }[CAT[w.k].size];
      const key = [w.place, w.bay, w.out, w.place === 'store' ? slot : 0, w.place === 'review' ? rev : 0, w.cols.join()].join('|');
      let r = shown[w.id];
      if (!r || r.key !== key) {
        if (r) G.remove(r.g);
        let g;
        if (w.place === 'store') {
          g = parcel(w, slots); g.position.set(STORE_X, 0, STORE_Z0 + (slot + (slots - 1) / 2) * STORE_P);
        } else {
          const B = shapeOf(w.k, w.cols), sz = sizeOf(B);
          g = workMesh(THREE, B, cleanCache);
          if (w.place === 'bay') { const b = BAYS[w.bay], k = Math.min(1, (b.w - 0.3) / sz.w, (b.d - 0.3) / sz.d); g.scale.setScalar(k); g.position.set(b.x, 0, b.z); }
          else { const [x, z] = REVIEW_AT[rev % REVIEW_AT.length]; const k = Math.min(1, 1.4 / sz.w); g.scale.setScalar(k); g.position.set(x, 0, z); }
        }
        G.add(g); r = shown[w.id] = { g, key, w };
      }
      r.g.visible = !w.out;
      if (w.place === 'store') slot += slots;
      if (w.place === 'review') rev++;
    }
    for (const id of Object.keys(shown)) if (!seen.has(+id)) { G.remove(shown[id].g); delete shown[id]; }
    // The two tables: the cast in its mold, the colour coming through as it sets.
    tableUnits.forEach((u, i) => {
      const o = m.queue.find(x => x.state === 'cast' && x.table === i);
      u.visible = !!o;
      if (o) u.material.color.set('#f3ecdc').lerp(new THREE.Color(o.cols[0]), 0.35 + 0.6 * Math.min(1, o.prog));
    });
    // The racks: every curing cast in a slot, paler while it is still wet.
    let k = 0;
    for (const o of m.line) if (o.state === 'cure') for (let j = 0; j < CAT[o.k].rack && k < rack.length; j++, k++) {
      rack[k].visible = true; rack[k].material.color.set('#f6f1e6').lerp(new THREE.Color(o.cols[j % o.cols.length]), 0.35 + 0.65 * o.prog);
    }
    for (; k < rack.length; k++) rack[k].visible = false;
    // The bench: the work being finished, small.
    const fin = m.line.find(o => o.state === 'finish' && o.finisher);
    if ((fin?.id ?? null) !== finShown) {
      finShown = fin?.id ?? null; finWork.clear();
      if (fin) { const B = shapeOf(fin.k, fin.cols), sz = sizeOf(B), g = workMesh(THREE, B, cleanCache); g.scale.setScalar(Math.min(0.5, 1.0 / Math.max(sz.w, sz.h))); finWork.add(g); }
    }
  }

  // ── Draw ──────────────────────────────────────────────────────────────
  const toScreen = (x, y, z, vw, vh) => { W(x, y, z).project(cam); return [(v3.x + 1) / 2 * vw, (1 - v3.y) / 2 * vh]; };
  const toScreenF = (x, y, z, vw, vh) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * vw, (1 - v3.y) / 2 * vh]; };
  // The stations you can tap (the canvas's TesaHall board), where their pins stand, in game metres.
  const STATIONS = [['board', 10.6, 4.0, 16.8], ['materials', 25.2, 1.5, 1.4], ['molds', 20.3, 1.5, 16.3], ['casting', 19.6, 1.5, 12.6], ['curing', 23.4, 2.4, 16.3],
    ['finishing', 13.4, 1.4, 15.6], ['storage', 0.95, 2.0, 3.6], ['skip', 17.2, 1.5, 15.9], ['waterDoor', -1.6, 0.9, 4.2], ['break', 4.5, 1.3, 14.6], ['desk', 2.2, 1.5, 11.4], ['bays', 9.2, 0.2, 4.2]];
  let pins = [], selected = null;
  function draw(renderer, time, [vw, vh]) {
    for (const p of people) {
      p.g.position.set(p.x, p.path.length ? Math.abs(Math.sin(time * 9 + p.phase)) * 0.08 : 0, p.z);
      p.body.rotation.x = p.state === 'work' && p.kind === 'student' ? Math.sin(time * 6 + p.phase) * 0.12 : 0;
      if (p.arms) {
        const want = POSES[p.pose.name] || POSES.rest, swing = p.path.length && p.pose.name === 'rest' ? Math.sin(time * 9 + p.phase) * 0.35 : 0;
        p.arms.forEach((a, i) => { const [rx, rz] = want[i]; a.rotation.x += ((i ? -swing : swing) + rx - a.rotation.x) * 0.2; a.rotation.z += (rz - a.rotation.z) * 0.2; });
        if (p.phone) p.phone.visible = p.pose.name === 'phone';
      }
    }
    world.update(dev.t ?? time, { barge: lastS?.barge, taxi: lastS?.taxi });
    if (!fitted && vw > 0) fit(vw / vh);
    placeCamera();
    ink(sc);   // anything new (a visitor, a unit) printed before it's drawn
    renderer.setClearColor(state.season === 'nov' ? '#16203a' : '#f3eee2', 1);   // id 255: no studio material uses it
    renderer.localClippingEnabled = true;
    renderer.render(sc, cam);
    renderer.setClearColor('#000000', 0);
    const ui = ctx.canvas;
    ctx.setTransform(ui.width / vw, 0, 0, ui.height / vh, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    const out = lastS?.out || new Set(), m = lastS?.make;
    // Pins: the stations (key black), the works on show (paper), the one picked (pink), works ready for review
    // (pink, loud). The works' pins show once you zoom in a little, or always on the bays.
    pins = [];
    const close = zoom < fitZoom * 0.85, small = vw < 600;
    const pin = (id, sx, sy, text, kind) => {
      const on = id === selected;
      const st = on ? { fill: '#ff48b0', ink: '#1d1a17', shadow: '#1d1a17' } : kind === 'station' ? { fill: '#1d1a17', ink: '#f3eee2' } : kind === 'review' ? { fill: '#ff48b0', ink: '#1d1a17', shadow: '#1d1a17' } : { fill: '#f3eee2', ink: '#1d1a17' };
      const r = tab(sx, sy, text, { size: small ? 11 : kind === 'review' ? 14 : 12, ...st });
      pins.push([id, ...r]);
    };
    if (close) for (const [n, x, y, z, key, slug] of folio.titles) { if (key && out.has(key)) continue; const [sx, sy] = toScreenF(x, y, z, vw, vh); pin('folio:' + slug, sx, sy, n, 'work'); }
    { const [sx, sy] = toScreen(3.7, 1.5, 1.7, vw, vh); if (close || selected === 'folio:seven') pin('folio:seven', sx, sy - 4, state.theft ? t('studio.sevenShort') : 'The Seven', 'work'); }
    // The places outside (tesa-world.js): Panama's next door always, in its indigo (a tap opens its card); the walk's
    // landmarks once you've zoomed out far enough to see them.
    for (const [k, x, y, z] of world.places) {
      if (k !== 'panama' && zoom < fitZoom * 1.6) continue;
      const [sx, sy] = toScreen(x, y, z, vw, vh);
      if (sx < -80 || sx > vw + 80 || sy < -20 || sy > vh + 20) continue;
      if (k === 'panama') { const r = tab(sx, sy, t('tesa.place.panama'), { size: small ? 11 : 12, fill: '#1b2a6b', ink: '#f3eee2' }); pins.push(['place:panama', ...r]); }
      else tab(sx, sy, t('tesa.place.' + k), { size: small ? 10 : 11, fill: '#f3eee2', ink: '#1d1a17' });
    }
    // Zoomed far out over the site, the hall's own pins would only crowd it: they come back as you come in.
    const far = zoom > fitZoom * 1.6;
    if (!far) for (const [id, x, y, z] of STATIONS) { const [sx, sy] = toScreen(x, y, z, vw, vh); pin(id, sx, sy, t('tesa.st.' + id + '.name'), 'station'); }
    let revPinned = false;
    if (m && !far) for (const r of Object.values(shown)) {
      const w = r.w; if (w.out || w.place === 'store' || (w.place === 'review' && revPinned)) continue;
      if (w.place === 'review') revPinned = true;
      const sz = sizeOf(shapeOf(w.k, w.cols)), [sx, sy] = toScreen(r.g.position.x, sz.h * r.g.scale.x + 0.3, r.g.position.z, vw, vh);
      if (w.place === 'review') pin('review', sx, sy - 6, t('tesa.pin.review'), 'review');
      else pin('work:' + w.id, sx, sy, w.name ? t('tesa.name.' + w.name) : t('tesa.k.' + w.k), 'work');
    }
    if (!far) for (const p of people) if (p.bub?.text && p.g.visible) { const [sx, sy] = toScreen(p.x, 1.75 + (p.carry ? 0.5 : 0), p.z, vw, vh); bubble(sx, sy, p.bub.text, p.bub.tone); }
    ctx.font = '900 12px "Big Shoulders Stencil", "Noto Sans Armenian", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    for (const p of people) {
      if (far || !p.name || !p.g.visible || (p.kind === 'student' && zoom > fitZoom * 0.85)) continue;
      const [sx, sy] = toScreen(p.x, 0, p.z, vw, vh), tag = p.name.toUpperCase();
      ctx.strokeStyle = '#f3eee2'; ctx.strokeText(tag, sx, sy + 14); ctx.fillStyle = p.kind === 'student' ? '#4d473e' : '#1d1a17'; ctx.fillText(tag, sx, sy + 14);
    }
    ctx.textAlign = 'left';
  }
  // Fit the view: in iso, the hall, the quay and the landing in front of the doors, and Panama's Tesa 42 beyond the
  // north wall (Folio frame: the hall is x −13.5…13.5, z −8.5…8.5; the landing at x −24; Tesa 42 to z 27); on
  // phones the hall and the landing; in plan, the hall alone.
  let fitZoom = 13;
  const FIT_ISO = { x: [-28, 14], y: [0, 9], z: [-9.5, 27] }, FIT_TALL = { x: [-25, 14], y: [0, HW], z: [-9.5, 18] };
  const FIT_PLAN = { x: [-15, 15.5], y: [0, HW], z: [-9, 9.2] };
  function placeCamera() {
    cam.left = -zoom * aspect; cam.right = zoom * aspect; cam.top = zoom; cam.bottom = -zoom;
    cam.up.set(0, 1, 0); if (DIR.y > 0.99) cam.up.set(0, 0, -1);
    cam.position.copy(target).addScaledVector(DIR, 80); cam.lookAt(target); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function fit(a) {
    aspect = a; target.set(0, 0, 0); zoom = 1; placeCamera();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const F = DIR.y > 0.99 ? FIT_PLAN : a < 1 ? FIT_TALL : FIT_ISO;
    for (const x of F.x) for (const y of F.y) for (const z of F.z) { v3.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); x0 = Math.min(x0, v3.x); x1 = Math.max(x1, v3.x); y0 = Math.min(y0, v3.y); y1 = Math.max(y1, v3.y); }
    const r = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), u = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    target.addScaledVector(r, (x0 + x1) / 2).addScaledVector(u, (y0 + y1) / 2);
    zoom = fitZoom = Math.max((y1 - y0) / 2, (x1 - x0) / 2 / aspect) * (F === FIT_PLAN ? 1.03 : F === FIT_ISO ? 0.98 : 1.0);
    // On wide screens the side panel covers the left quarter: move the picture right of it.
    if (F === FIT_ISO) target.addScaledVector(r, -0.09 * 2 * zoom * aspect);
    fitted = true;
  }
  function resize(w, h) { if (h > 0 && (Math.abs(w / h - aspect) > 0.01 || !fitted)) fit(w / h); }
  const right = new THREE.Vector3(), upG = new THREE.Vector3();
  const dev = { sc, cam, G, world, lamps, end, hallMats, t: null,
    aim(dir, tgt, z) { DIR.copy(dir).normalize(); target.copy(tgt); zoom = z; fitted = true; },
    get fitZoom() { return fitZoom; } };
  return {
    // For dev tools (the Tesa view workup, game/dev/tesa-view): the scene, the group in game metres, and an aim.
    dev,
    // Which pin is under a tap (last drawn wins), and the one picked.
    pick(x, y) { for (let i = pins.length - 1; i >= 0; i--) { const [id, x0, y0, x1, y1] = pins[i]; if (x >= x0 - 6 && x <= x1 + 6 && y >= y0 - 6 && y <= y1 + 6) return id; } return null; },
    select(id) { selected = id; },
    // Folio's works (and the Seven), for the panel and the floor plan.
    folio(slug) { return slug === 'seven' ? SEVEN_INFO : folio.info[slug] || null; },
    folioAll() { return [...Object.values(folio.info), SEVEN_INFO]; },
    // The plan: the hall from straight above (laying out the floor), or back to the iso view.
    plan(on) { DIR.copy(on ? TOP : ISO); fitted = false; },
    get planned() { return DIR.y > 0.99; },
    reset, sim, draw, resize, react,
    look(name, z = 3) { const q = people.find(x => x.name === name); if (q) { target.copy(W(q.x, 0.8, q.z)); zoom = z; } },
    get zoom() { return zoom; },
    setZoom(z) { zoom = Math.max(3.5, Math.min(Math.max(fitZoom * 2.2, 150), z)); },   // out far enough to see the whole walk in, the canal's mouth and the lagoon
    pan(dx, dy, vh) {
      const wpp = 2 * zoom / vh;
      right.setFromMatrixColumn(cam.matrixWorld, 0); upG.setFromMatrixColumn(cam.matrixWorld, 1); upG.y = 0; upG.normalize();
      target.addScaledVector(right, -dx * wpp).addScaledVector(upG, dy * wpp / DIR.y);
      target.x = Math.max(-120, Math.min(150, target.x)); target.z = Math.max(-60, Math.min(250, target.z));   // as far as the site goes: the far bank, the Celestia, the lagoon (north, +z)
    },
  };
}
