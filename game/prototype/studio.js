// Tesa 41, inside: the studio in iso. Its own scene and an orthographic camera,
// drawn instead of the city when you go in. It reads the city's state (the
// barge, Tony's taxi, the theft, who is out on a walk) so both views tell the
// same story.
//
// The hall, the islands and the works are Folio's own model (tesa41.glb, baked by
// game/tools/bake-studio.py): the artist's measured model of Tesa 41 in flat, bright
// colour (no photo textures; the brick is drawn by a shader), and every work where the artist placed it in the
// studio scene (2026-11-02 studio_setup v10), at its real size and colour. The
// scene is in Folio's frame: metres, x along the hall (entrance −x, far end +x),
// the island wall +z, the windows −z. The window side and the far end are cut
// low, like a dollhouse; the roof is off.
//
// What the game adds (the workshop, people, paths, the walked works) is laid out
// in "game" coordinates: gx = x + 13.5 from the doors end, gz = 8.5 − z from the
// island wall. They live in group G, which maps them into Folio's frame.
export function buildStudio({ THREE, lam, toast, tick, coin, bubble, label, ctx, rnd, pick, t, lines }) {
  const sc = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-10, 10, 6, -6, -200, 400);
  const target = new THREE.Vector3(0, 0, 0), v3 = new THREE.Vector3();
  const DIR = new THREE.Vector3(1, 1.05, -1).normalize();   // from the window side and the far end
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
  const folio = { works: {}, titles: [], ready: false };
  const front = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.9)];           // cut the near walls at 0.9 m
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
        if (src.name.startsWith('brick')) brickify(m);
        if (o.name.endsWith('|front')) m.clippingPlanes = front;
        if (hall) hallMats.push(m);
        o.material = m;
      });
      for (const n of root.children) {
        if (n.name === 'roof') n.visible = false;
        if (!n.name.startsWith('work|')) continue;
        const slug = n.name.slice(5); folio.works[slug] = n;
        const b = new THREE.Box3().setFromObject(n), c = b.getCenter(new THREE.Vector3());
        folio.titles.push([n.userData.title || slug, c.x, b.max.y + 0.3, c.z, slug === 'cross' ? 'cross' : null]);
      }
      sc.add(root); folio.ready = true; applySeason();
    })
    .catch(e => console.warn('tesa41.glb', e));
    // Outside: the fondamenta by the doors, the canal at the water gate.
  const water = add(new THREE.PlaneGeometry(20, D + 60), lam('#1fbfc6'), L + 10.2, -0.3, D / 2 + 18); water.rotation.x = -Math.PI / 2;
  const fond = add(new THREE.PlaneGeometry(12, D + 24), lam('#f6e6c4'), -6.2, -0.02, D / 2); fond.rotation.x = -Math.PI / 2;
  box(0.8, 0.12, 4, lam('#f1e9d8'), L + 0.6, -0.12, 14);
  for (const z of [11.6, 16.4]) add(new THREE.CylinderGeometry(0.12, 0.12, 2, 6), lam('#5a4636'), L + 1.4, 0.6, z);

  // ── The works the game adds (not in Folio's studio scene; the walks take them out) ──
  const IN = 0.0254, rad = THREE.MathUtils.degToRad;
  // Walking Italian Flag (2026-121): six EPS units, about 1.1 × 1.45 m and 29 cm thick, leaning under the windows
  // of the doors end until a walk takes them: green, white, red, green, white, red.
  const flagUnits = ['#008C45', '#F1F0EB', '#CD212A', '#008C45', '#F1F0EB', '#CD212A'].map((c, i) => {
    const o = box(0.29, 1.455, 1.0, lam(c), 0.42, 0, 1.0 + i * 1.08); o.rotation.z = 0.1; return o;
  });
  // Carrying's unit: a tall red block stepped at the shoulders, a band of green at its foot. On island 4.
  const carryUnit = work(5.6, 1.0);
  part(carryUnit, 1.02, 0.12, 0.29, '#008C45', 0, 0.02, 0); part(carryUnit, 1.02, 1.1, 0.29, '#CD212A', 0, 0.14, 0); part(carryUnit, 0.82, 0.21, 0.29, '#CD212A', 0, 1.24, 0);
  // Jasper Johns – The Seven (2026-067), on a plinth by island 4: seven 5 × 9 in panels in a slotted base engraved with the name.
  const seven = (() => {
    const g = work(3.7, 1.7);
    part(g, 0.36, 1.0, 0.36, '#fbf9f4', 0, 0, 0);
    part(g, 35 * IN, 3 * IN, 3 * IN, '#ccc9ca', 0, 1.0, 0);
    const panels = ['#c74f53', '#e1c334', '#3f7a3a', '#4b9db8', '#c93340', '#d77735', '#282e6f'].map((c, i) => part(g, 5 * IN, 9 * IN, 1 * IN, c, (i - 3) * 5 * IN, 1.0 + 1 * IN, 0));
    return { g, panels };
  })();
  // ── The workshop, along the window side toward the far end ────────────
  const ply = lam('#d9b98c'), steel = lam('#8a8f94');
  box(0.8, 0.75, 2.2, ply, 2.2, 0, 11.6); box(0.3, 0.3, 0.3, lam('#bf3b2f'), 2.2, 0.75, 10.8); box(0.35, 0.04, 0.5, lam('#3d3a33'), 2.2, 0.75, 11.9); // Julda's desk, the coin box
  box(1.8, 0.75, 0.9, ply, 4.5, 0, 14.6);                                                     // break table
  for (const dx of [-0.6, 0.6]) for (const dz of [-0.7, 0.7]) box(0.4, 0.45, 0.4, lam('#5a544a'), 4.5 + dx, 0, 14.6 + dz);
  add(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 8), steel, 4.5, 0.87, 14.6);
  box(2.2, 1, 1.2, lam('#3d5a4a'), 17.2, 0, 15.9);                                             // the skip
  const debris = box(2.0, 0.2, 1.0, lam('#d8cfbd'), 17.2, 0.3, 15.9);
  box(2.8, 0.85, 0.9, ply, 20.3, 0, 16.1);                                                     // mold bench, molds, a saw
  for (let i = 0; i < 3; i++) box(0.7, 0.32, 0.6, lam('#c9a46a'), 19.3 + i * 0.85, 0.85, 16.1);
  box(0.5, 0.45, 0.5, steel, 21.4, 0.85, 16.1);
  for (const x of [18.4, 20.9]) { box(2.2, 0.8, 1.2, steel, x, 0, 12.6); add(new THREE.CylinderGeometry(0.2, 0.16, 0.36, 10), lam('#fffcf5'), x + 0.75, 0.98, 12.3); } // casting tables
  const tableUnits = [18.0, 20.5].map(x => box(0.5, 0.72, 0.15, lam('#f3ecdc'), x, 0.8, 12.6));
  for (let s = 0; s < 3; s++) box(3.2, 0.05, 0.7, steel, 23.4, 0.45 + s * 0.6, 16.25);         // curing racks
  for (const x of [21.85, 24.95]) for (const z of [15.95, 16.55]) box(0.06, 1.8, 0.06, steel, x, 0, z);
  const P8 = ['#CD212A', '#008C45', '#F1F0EB', '#c74f53', '#e1c334', '#4b9db8', '#282e6f', '#9E1316'];
  const rack = [];
  for (let s = 0; s < 3; s++) for (let k = 0; k < 6; k++) rack.push(box(0.3, 0.42, 0.12, lam(P8[(s * 6 + k) % 8]), 22.1 + k * 0.52, 0.5 + s * 0.6, 16.25));
  // Materials, past island 2: plaster bags, pigment tins, foam, plywood, resin pails.
  for (let i = 0; i < 16; i++) box(0.7, 0.24, 0.45, lam('#ece4d4'), 23.8 + (i % 4) * 0.75, ((i / 8) | 0) * 0.25, 0.6 + (((i / 4) | 0) % 2) * 0.5);
  ['#CD212A', '#2d5287', '#eac54f', '#4aaab0', '#ec8e9a', '#008C45', '#1b1a17'].forEach((c, i) => add(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 10), lam(c), 23.8 + i * 0.4, 0.13, 2.0));
  for (let i = 0; i < 5; i++) box(1.8, 0.1, 1, lam('#f1e3a6'), 25.6, i * 0.1, 3.2);
  for (let i = 0; i < 4; i++) box(0.06, 1.8, 1.2, ply, 26.8 - i * 0.08, 0, 1.6);
  for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.22, 0.22, 0.45, 12), lam('#2d5287'), 24.0 + i * 0.5, 0.22, 3.4);
  // Work lamps: off by day, warm pools at night.
  const lamps = [[13.5, 3.8], [19.6, 13.8], [23.4, 15.2], [2.6, 11.6], [4.5, 14.2], [9.2, 9.2], [18.2, 8.6], [24.8, 3]].map(([x, z]) => {
    const l = new THREE.PointLight(0xffc77a, 0, 11, 1); l.position.set(x, 3.6, z); G.add(l);
    add(new THREE.CylinderGeometry(0.01, 0.01, 2.2, 4), '#3d3a33', x, 5.0, z);
    const shade = add(new THREE.ConeGeometry(0.4, 0.34, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#5a544a', side: THREE.DoubleSide }), x, 3.75, z);
    return { l, shade };
  });
  // The barge and Tony's taxi tie up at the water gate.
  const barge = new THREE.Group();
  { const hull = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 6), lam('#3d3a33')); barge.add(hull);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 5.6), lam('#8a6a4a')); deck.position.y = 0.38; barge.add(deck);
    for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.7), lam('#ece4d4')); b.position.set(-0.4 + ((i / 5) | 0) * 0.6, 0.53, -2 + (i % 5) * 0.8); barge.add(b); }
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 1), lam('#fffcf5')); cab.position.set(0, 0.8, 2.3); barge.add(cab); }
  barge.position.set(L + 2.1, -0.05, 54); G.add(barge);
  const bargeCargo = barge.children.slice(2, 12);
  const taxi = new THREE.Group();
  { const hull = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 4.2), lam('#8a5a3b')); taxi.add(hull); const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 1.6), lam('#fffcf5')); cab.position.set(0, 0.5, 0.4); taxi.add(cab); }
  taxi.position.set(L + 4.6, 0, 49); G.add(taxi);

  // ── People ────────────────────────────────────────────────────────────
  // Tokens at 1.7× life, like the city's people, so they read in the big hall.
  const PS = 1.7;
  const bodyGeo = new THREE.CylinderGeometry(0.2, 0.25, 0.62, 10); bodyGeo.translate(0, 0.31, 0);
  const headGeo = new THREE.SphereGeometry(0.17, 12, 8);
  const shadowGeo = new THREE.CircleGeometry(0.3, 14); shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.18, depthWrite: false });
  const ringGeo = new THREE.RingGeometry(0.42, 0.55, 24); ringGeo.rotateX(-Math.PI / 2);
  const people = [];
  const SHIRTS = ['#ec8e9a', '#eac54f', '#4aaab0', '#f5f0e4', '#2d5287', '#bf3b2f', '#e3a7d6', '#7fb0d6', '#e88d4f', '#9cc27a'];
  function person(kind, color, hair, x, z, extra = {}) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, lam(color)); g.add(body);
    const head = new THREE.Mesh(headGeo, lam(hair)); head.position.y = 0.8; g.add(head);
    const sh = new THREE.Mesh(shadowGeo, shadowMat); sh.position.y = 0.01; g.add(sh);
    if (kind === 'student') { const apron = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.06), lam('#f3ecdc')); apron.position.set(0, 0.36, 0.22); g.add(apron); }
    if (extra.ring) { const r = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#eac54f' })); r.position.y = 0.02; g.add(r); }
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
    aram: { top: '#1b1a17', legs: '#7a5a3a', shoes: '#1b1a17', skin: '#e2bf9f', hair: '#cdb98f', cap: true, camera: true, tall: 1.1, thin: 0.88 },
    julda: { top: '#2d5287', legs: '#1f1d1b', shoes: '#f6f2ea', skin: '#d9ab86', hair: '#4a3122', tee: '#f6f2ea', lanyard: true, pony: true, phone: true, thin: 0.92 },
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
    if (c.lanyard) { bx(0.025, 0.2, 0.02, '#bf3b2f', 0, 0.48, 0.2, g); bx(0.07, 0.09, 0.02, '#f6f2ea', 0, 0.36, 0.21, g); }
    const hair = new THREE.Mesh(headGeo, lam(c.hair)); g.add(hair);
    if (c.mane) { hair.scale.set(1.2, 0.95, 1.15); hair.position.set(0, 0.86, -0.03); const beard = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.16, 8), lam(c.hair)); beard.rotation.x = Math.PI; beard.position.set(0, 0.7, 0.07); g.add(beard); }
    else if (c.swept) { hair.scale.set(0.95, 0.9, 1.05); hair.position.set(0, 0.88, -0.04); }
    else { hair.scale.set(0.95, 0.85, 0.95); hair.position.set(0, 0.86, -0.03); }
    if (c.pony) { const pony = new THREE.Mesh(headGeo, lam(c.hair)); pony.scale.setScalar(0.38); pony.position.set(0, 0.9, -0.17); g.add(pony); }
    if (c.cap) { hair.scale.set(0.9, 0.6, 0.9); hair.position.set(0, 0.8, -0.02); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), lam('#1b1a17')); cap.position.y = 0.84; g.add(cap); bx(0.2, 0.02, 0.14, '#1b1a17', 0, 0.85, 0.16, g); bx(0.06, 0.06, 0.01, '#d4a83a', 0, 0.92, 0.145, g); }
    if (c.glasses) bx(0.17, 0.045, 0.02, '#3a3632', 0, 0.82, 0.145, g);
    // Arms on shoulder pivots, for the poses (pose()).
    p.arms = [-1, 1].map(side => {
      const piv = new THREE.Group(); piv.position.set(side * 0.235 * (c.wide || c.thin || 1), 0.58, 0); g.add(piv);
      const arm = bx(0.07, 0.3, 0.07, c.top, 0, -0.15, 0, piv); bx(0.06, 0.06, 0.06, c.skin, 0, -0.32, 0, piv);
      return piv;
    });
    if (c.camera) { const cam = new THREE.Group(); bx(0.07, 0.07, 0.11, '#2a2826', 0, 0, 0, cam); bx(0.035, 0.035, 0.1, '#8a857c', 0, 0.06, 0.02, cam); cam.position.set(0, -0.34, 0.05); p.arms[1].add(cam); }
    if (c.phone) { p.phone = bx(0.03, 0.07, 0.015, '#1b1a17', 0, -0.36, 0.04, p.arms[1]); p.phone.visible = false; }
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
  const AISLE = 8.8, FAR = 22.6;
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
    finish: [[[23.0, 15.4], 1.5, null, 'unit'], [[6.8, 2.8], 3, 'studio.do.sand'], [[6.8, 2.8], 2, null], [[23.0, 15.6], 0.5]],
    trash: [[[19.6, 11.7], 2, null, 'debris'], [[17.2, 15.0], 1.5, 'studio.do.skip'], [[15.5, 9.4], 6, null]],
  };
  const CARRY = { bag: ['#ece4d4', [0.6, 0.22, 0.4]], ply: ['#d9b98c', [0.08, 0.9, 0.7]], unit: [null, [0.3, 0.42, 0.12]], debris: ['#bdb3a3', [0.45, 0.25, 0.45]] };
  const STUDENTS = ['Riccardo', 'Alice', 'Marianna', 'Giulio', 'Leonardo', 'Luisa', 'Lucia'];
  let students = [], visitors = [], julda, zadik, aram, tony = null, thief = null, state = { time: 0 }, lastS = null;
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
    ['mold', 'cast', 'cast2', 'finish', 'trash', 'cast', 'finish'].forEach((job, k) => {
      const p = person('student', '#1b1a17', ['#3b2a20', '#1b1a17', '#7a5a3a', '#c9a46a', '#5a3d2b'][k % 5], 10 + k * 1.6, AISLE, { name: STUDENTS[k] });
      p.job = job; p.step = (k * 2) % JOBS[job].length; p.energy = 0.5 + rnd() * 0.5; students.push(p);
    });
    julda = person('julda', '#2d5287', '#5a3d2b', 1.4, 11.6, { name: 'Julda', mode: 'desk' });
    zadik = person('zadik', '#3d3a33', '#f1ece2', 18.4, 11.2, { name: 'Zadik', speed: 1.2, stop: 0 });
    aram = person('aram', '#5a544a', '#1b1a17', 19.1, 11.4, { name: 'Aram', speed: 1.4 });
    const night = season === 'nov';
    hemi.intensity = night ? 1.25 : 2.2; sun.intensity = night ? 0.35 : 1.2;
    hemi.color.set(night ? '#b9b2d8' : '#ffffff');
    water.material.color.set(night ? '#1f3d4c' : '#1fbfc6');
    fond.material.color.set(night ? '#5b5866' : '#f5f0e4');
    lamps.forEach(({ l, shade }) => { l.intensity = night ? 9 : 0; shade.material.color.set(night ? '#ffd27a' : '#5a544a'); });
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
    for (const p of [zadik, aram, ...students]) p.g.visible = !away.has(p.name);
    flagUnits.forEach((u, i) => { u.visible = !(out.has('flag') && i < 3); });
    carryUnit.visible = !out.has('one'); if (folio.works.cross) folio.works.cross.visible = !out.has('cross');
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
          if (carry) { const [c, size] = CARRY[carry]; setCarry(p, c || pick(P8), size); } else setCarry(p, null);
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
    // Visitors come in through the doors; more of them while the word spreads and Tony is in.
    state.visitT -= dt * (1 + Math.min(3, (S.visits || 0) / 20) + (tony ? 1 : 0));
    if (state.visitT <= 0 && visitors.length < 18) {
      state.visitT = 4 + rnd() * 4;
      const v = person('visitor', pick(SHIRTS), pick(['#3b2a20', '#1b1a17', '#7a5a3a', '#c9a46a', '#d8cfbd']), -3, 8.5 + (rnd() - 0.5) * 0.8);
      v.speed = 1.2; v.stops = [...Array.from({ length: 2 + ((rnd() * 3) | 0) }, () => pick(LOOKS)), [2.9, 10.4], [0.4, 8.5], [-4, 8.5]];
      v.path = [[0.6, 8.6]]; v.state = 'walk'; visitors.push(v);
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
    if (lost && julda.mode !== 'phone') { julda.mode = 'phone'; go(julda, 26.4, 14); }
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
      tony = person('tony', '#f1ece2', '#d8d4cc', L - 0.4, 13.6, { name: 'Tony', ring: true, speed: 1.1 });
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
      thief = person('visitor', '#5a544a', '#1b1a17', 3.0, 8.6); go(thief, 3.7, 2.4); thief.state = 'take';
      react('theft', 6);
    }
    if (thief) {
      if (thief.state === 'take' && step(thief, dt)) { seven.panels[3].visible = false; setCarry(thief, '#4b9db8', [0.13, 0.23, 0.03]); say(thief, t('say.souvenir'), 3, 'red'); thief.state = 'run'; thief.path = [[3.7, AISLE], [0.4, 8.5], [-5, 8.5]]; thief.speed = 3.2; }
      if (thief.state === 'run' && step(thief, dt)) { remove(thief); thief = null; }
    }
    // The barge comes up the canal as the order travels; two students unload it, bag by bag.
    const b = S.barge ?? 1;
    if (b < 1) state.bargeIn = false;   // an order on its way: it is unloaded when it lands
    barge.position.z += ((b < 1 ? 14 + (1 - b) * 30 : 14) - barge.position.z) * Math.min(1, dt * 2);
    if (b >= 1 && !state.bargeIn) { state.bargeIn = true; state.unloaded = 0; bargeCargo.forEach(c => { c.visible = true; }); react('barge'); }
    if (state.bargeIn && state.unloaded < 10) {
      for (const p of students.slice(0, 2)) {
        if (!p.g.visible) continue;
        if (p.unload == null) { p.unload = 'to'; p.state = 'unload'; setCarry(p, null); go(p, 26.4, 14); }
        if (step(p, dt)) {
          if (p.unload === 'to') { setCarry(p, '#ece4d4', [0.6, 0.22, 0.4]); bargeCargo[Math.min(9, state.unloaded)].visible = false; state.unloaded++; p.unload = 'back'; go(p, 23.8 + rnd() * 2.5, 1.7); }
          else { setCarry(p, null); if (state.unloaded < 10) { p.unload = 'to'; go(p, 26.4, 14); } else { p.unload = null; p.state = 'idle'; } }
        }
      }
    }
    for (const p of students.slice(0, 2)) if (p.state === 'unload' && state.unloaded >= 10 && p.unload !== 'back') { p.unload = null; p.state = 'idle'; setCarry(p, null); }
    // Tony's taxi at the gate while he is in.
    taxi.position.z += ((S.taxi?.state === 'in' ? 9 + (1 - S.taxi.s) * 30 : 49) - taxi.position.z) * Math.min(1, dt * 2);
    // Curing racks fill as the cast cycles; the skip fills until somebody pays to haul it.
    const filled = Math.floor((S.cast ?? 0.4) * rack.length);
    rack.forEach((m, i) => { m.visible = i < 6 + filled; });
    tableUnits.forEach((m, i) => { m.visible = ((state.time / 7 + i * 0.5) % 1) > 0.5; });
    debris.scale.y = Math.max(0.05, Math.min(1, state.skip)) * 3.5; debris.position.y = 0.3 + debris.scale.y * 0.1;
    if (state.skip >= 1 && !state.said.has('skip')) { state.said.add('skip'); tick(-220, t('tick.skip')); toast('julda', t('toast.skip'), 'blue'); setTimeout(() => { state.skip = 0.15; state.said.delete('skip'); }, 20000); }
  }

  // ── Draw ──────────────────────────────────────────────────────────────
  const toScreen = (x, y, z, vw, vh) => { W(x, y, z).project(cam); return [(v3.x + 1) / 2 * vw, (1 - v3.y) / 2 * vh]; };
  const toScreenF = (x, y, z, vw, vh) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * vw, (1 - v3.y) / 2 * vh]; };
  const ZONES = [['desk', 2.2, 1.2, 12.9], ['molds', 20.3, 1.6, 16.6], ['casting', 19.6, 1.3, 13.4], ['curing', 23.4, 2.2, 16.6], ['materials', 25.2, 1.2, 1.2], ['skip', 17.2, 1.4, 16.6], ['break', 4.5, 1.3, 15.4], ['waterGate', 27.6, 0.5, 14], ['doors', -1.4, 0.2, 8.5]];
  const TITLES = [['Walking Italian Flag', 0.6, 1.9, 4.0, 'flag'], ['Carrying', 5.6, 1.7, 1.3, 'one']];   // game frame; Folio's works title themselves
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
    if (!fitted && vw > 0) fit(vw / vh);
    placeCamera();
    renderer.setClearColor(state.season === 'nov' ? '#141820' : '#f3e6cc');
    renderer.localClippingEnabled = true;
    renderer.render(sc, cam);
    renderer.setClearColor('#000000', 0);
    const ui = ctx.canvas;
    ctx.setTransform(ui.width / vw, 0, 0, ui.height / vh, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    const out = lastS?.out || new Set();
    for (const [n, x, y, z] of ZONES) { const [sx, sy] = toScreen(x, y, z, vw, vh); label(sx, sy, t('studio.zone.' + n)); }
    // Work titles, in the website's italic, once you zoom in a little.
    if (zoom < fitZoom * 0.85) for (const [n, x, y, z, key, folioFrame] of [...TITLES, ...folio.titles.map(t => [...t, true])]) {
      if (key && out.has(key)) continue;
      const [sx, sy] = (folioFrame ? toScreenF : toScreen)(x, y, z, vw, vh);
      ctx.font = 'italic 400 14px Newsreader, Georgia, serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,252,245,.92)'; ctx.strokeText(n, sx, sy); ctx.fillStyle = '#1b1a17'; ctx.fillText(n, sx, sy); ctx.textAlign = 'left';
    }
    { const [sx, sy] = toScreen(3.7, 1.5, 1.7, vw, vh); label(sx, sy - 4, state.theft ? t('studio.sevenShort') : 'The Seven'); }
    for (const p of people) if (p.bub?.text && p.g.visible) { const [sx, sy] = toScreen(p.x, 1.75 + (p.carry ? 0.5 : 0), p.z, vw, vh); bubble(sx, sy, p.bub.text, p.bub.tone); }
    ctx.font = '500 10px "IBM Plex Mono", "Noto Sans Armenian", monospace'; ctx.textAlign = 'center'; ctx.lineWidth = 3;
    for (const p of people) {
      if (!p.name || !p.g.visible || (p.kind === 'student' && zoom > fitZoom * 0.85)) continue;
      const [sx, sy] = toScreen(p.x, 0, p.z, vw, vh), tag = p.name.toUpperCase();
      ctx.strokeStyle = 'rgba(255,252,245,.9)'; ctx.strokeText(tag, sx, sy + 14); ctx.fillStyle = p.kind === 'student' ? '#5a544a' : '#1b1a17'; ctx.fillText(tag, sx, sy + 14);
    }
    ctx.textAlign = 'left';
  }
  // Fit the whole hall: project its corners into the view and size the camera around them.
  let fitZoom = 13;
  function placeCamera() {
    cam.left = -zoom * aspect; cam.right = zoom * aspect; cam.top = zoom; cam.bottom = -zoom;
    cam.position.copy(target).addScaledVector(DIR, 80); cam.lookAt(target); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function fit(a) {
    aspect = a; target.set(0, 0, 0); zoom = 1; placeCamera();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const x of [-15, 15.5]) for (const y of [0, HW]) for (const z of [-9, 9.2]) { v3.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); x0 = Math.min(x0, v3.x); x1 = Math.max(x1, v3.x); y0 = Math.min(y0, v3.y); y1 = Math.max(y1, v3.y); }
    const r = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), u = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    target.addScaledVector(r, (x0 + x1) / 2).addScaledVector(u, (y0 + y1) / 2);
    zoom = fitZoom = Math.max((y1 - y0) / 2, (x1 - x0) / 2 / aspect) * 1.03;
    fitted = true;
  }
  function resize(w, h) { if (h > 0 && (Math.abs(w / h - aspect) > 0.01 || !fitted)) fit(w / h); }
  const right = new THREE.Vector3(), upG = new THREE.Vector3();
  return {
    reset, sim, draw, resize, react,
    look(name, z = 3) { const q = people.find(x => x.name === name); if (q) { target.copy(W(q.x, 0.8, q.z)); zoom = z; } },
    get zoom() { return zoom; },
    setZoom(z) { zoom = Math.max(3.5, Math.min(fitZoom * 1.6, z)); },
    pan(dx, dy, vh) {
      const wpp = 2 * zoom / vh;
      right.setFromMatrixColumn(cam.matrixWorld, 0); upG.setFromMatrixColumn(cam.matrixWorld, 1); upG.y = 0; upG.normalize();
      target.addScaledVector(right, -dx * wpp).addScaledVector(upG, dy * wpp / DIR.y);
      target.x = Math.max(-18, Math.min(19, target.x)); target.z = Math.max(-13, Math.min(13, target.z));
    },
  };
}
