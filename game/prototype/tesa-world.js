// The Tesa's world outside the hall (studio.js builds it; game/dev/tesa-view shoots stills of it): the quay, the Rio delle
// Galeazze along the hall's water end, the Arsenale's north water gate between its two towers, the lagoon beyond,
// and the boats that come and go: the barge at the pontoon, the topo taking works out, Tony's taxi coming in, the
// Navy launch at the gate, a sandolo, the vaporetto out on the lagoon.
//
// Everything is in game metres inside the studio's group G (gx from the doors end, gz from the island wall; the hall
// is 27 × 17, its water end at gx 27). As on the map (OpenStreetMap): the doors west, the water door east on the
// canal, the windows north, the island wall south. The canal runs along gz. The world is drawn with its own z
// counting toward the gate (gate at −20, lagoon beyond) and mirrored about the pontoon line into the hall's frame,
// so the gate stands north of the windows (hall gz 2 × 12.6 + 20 = 45.2) and the pontoon stays at the water door.
// The barge and Tony's taxi follow the game (update's second argument); the other boats keep a loop of their own.
// Printed like the rest: stock Lambert materials the press inks, and the water's own shader (PRESS_GLSL) with the
// wakes drawn in paper behind each moving boat.
import { PRESS_GLSL, ID } from './press.js';
import { shapeOf, workMesh } from './art.js';

export const CANAL = { x0: 29.4, x1: 43.0, gate: -20, pontoon: 12.6 };   // the banks (gx), the gate line (world z) and the pontoon (gz)
export const LOOP = 24;                                     // seconds: every boat's trip fits a whole number of loops

export function buildWorld({ THREE, G, lam, PU, quayPeople = true }) {
  const root = new THREE.Group(); G.add(root);
  root.scale.z = -1; root.position.z = 2 * CANAL.pontoon;   // world z → hall gz = 25.2 − z: the gate to the north
  const mats = [];   // every ink of the world, for dusk (night())
  const mat = c => { const m = typeof c === 'string' ? lam(c) : c; mats.push(m); return m; };
  const box = (w, h, d, c, x, y, z, parent = root, ry = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); o.position.set(x, y + h / 2, z); o.rotation.y = ry; parent.add(o); return o;
  };
  const cyl = (r0, r1, h, c, x, y, z, parent = root, seg = 8) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat(c)); o.position.set(x, y + h / 2, z); parent.add(o); return o;
  };
  const { x0, x1, gate } = CANAL;
  const body = new THREE.CylinderGeometry(0.2, 0.25, 0.62, 10); body.translate(0, 0.31, 0);
  const head = new THREE.SphereGeometry(0.17, 12, 8);
  const PAPER = '#f3eee2', STONE = '#ece6d8', BRICK = '#c8613f', BRICK2 = '#b4533a', KEY = '#1d1a17', TIMBER = '#7a5a3a';

  // ── The ground: two quays either side of the canal, up to the Arsenale wall; water under everything ──
  const flat = (gx0, gx1, gz0, gz1, c, y = -0.02) => {
    const g = new THREE.PlaneGeometry(gx1 - gx0, gz1 - gz0); g.rotateX(-Math.PI / 2);
    const o = new THREE.Mesh(g, mat(c)); o.position.set((gx0 + gx1) / 2, y, (gz0 + gz1) / 2); root.add(o); return o;
  };
  flat(-80, x0, gate + 2, 160, PAPER);              // the hall's side
  flat(x1, 140, gate + 2, 160, PAPER);              // the far quay
  // Istrian stone along the edges (the canal face shows on the far side of each bank as the camera looks up it).
  box(0.5, 0.42, 160 - gate - 2, STONE, x0 - 0.25, -0.4, (gate + 2 + 160) / 2);
  box(0.5, 0.42, 160 - gate - 2, STONE, x1 + 0.25, -0.4, (gate + 2 + 160) / 2);
  // The quay by the water door: a pontoon a step down, a gangway, two bollards.
  box(2.2, 0.18, 7.0, TIMBER, x0 + 1.15, -0.28, 12.6);
  box(1.2, 0.08, 1.4, '#8a6a4a', x0 - 0.2, -0.12, 12.6);
  for (const z of [9.6, 15.6]) cyl(0.16, 0.2, 0.5, KEY, x0 - 0.6, 0, z);

  // ── The water: canal deep, lagoon lighter, ripples, and a wake behind every boat that moves ──
  const NB = 6;
  const WU = { uDim: { value: 0 }, uTime: { value: 0 }, uBoat: { value: Array.from({ length: NB }, () => new THREE.Vector4(0, -999, 0, 0)) }, uSize: { value: Array.from({ length: NB }, () => new THREE.Vector2(1, 1)) } };
  const waterGeo = new THREE.PlaneGeometry(400, 520, 1, 1); waterGeo.rotateX(-Math.PI / 2); waterGeo.translate(30, -0.35, -100);
  const water = new THREE.Mesh(waterGeo, new THREE.ShaderMaterial({
    uniforms: { ...PU, ...WU },
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: PRESS_GLSL + `
      varying vec2 vP; uniform float uTime, uDim; uniform vec4 uBoat[${NB}]; uniform vec2 uSize[${NB}];
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        // The canal nearly solid, the lagoon past the gate lighter (dots).
        float lag = smoothstep(${(gate - 1).toFixed(1)}, ${(gate - 8).toFixed(1)}, vP.y);
        vec3 col = pTint(P_PAPER, P_BLUE, mix(0.92, 0.5, lag), 0.2618, 1.0);
        // Shade under the far bank's stone (the quay wall's shadow on the water).
        float sh = (1.0 - lag) * (1.0 - smoothstep(${x0.toFixed(1)}, ${(x0 + 1.6).toFixed(1)}, vP.x));
        col = pShade(col, sh * 0.5);
        // Ripples: little dashes of paper, drifting.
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

  // ── The Arsenale wall along the gate line, crenellated, and the two towers of the north water gate ──
  const merlons = (gx0, gx1, z, h, c, d = 0.7) => { for (let x = gx0 + 0.4; x < gx1 - 0.3; x += 1.5) box(0.8, 0.9, d, c, x, h, z); };
  const wall = (gx0, gx1, h = 7) => { box(gx1 - gx0, h, 0.7, BRICK2, (gx0 + gx1) / 2, 0, gate - 0.35); merlons(gx0, gx1, gate - 0.35, h, BRICK2); };
  wall(-80, x0 - 4.2); wall(x1 + 4.2, 140);
  const tower = (cx) => {
    const t = new THREE.Group(); t.position.set(cx, 0, gate - 1.5); root.add(t);
    box(5.6, 15, 5.6, BRICK, 0, 0, 0, t);
    box(5.9, 0.35, 5.9, STONE, 0, 4.2, 0, t); box(5.9, 0.35, 5.9, STONE, 0, 11.2, 0, t);   // string courses
    box(6.2, 0.5, 6.2, STONE, 0, 15, 0, t);                                                 // the corbel table
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {                                  // merlons all round
      const k = -2.4 + i * 1.6; box(0.9, 1.2, 0.5, BRICK, k, 15.5, s * 2.85, t); box(0.5, 1.2, 0.9, BRICK, s * 2.85, 15.5, k, t);
    }
    for (const y of [6.2, 8.8, 12.6]) box(0.5, 1.4, 0.12, KEY, 0, y, 2.85, t);              // slit windows to the canal side
    for (const y of [6.2, 12.6]) box(0.12, 1.4, 0.5, KEY, cx < 36 ? 2.85 : -2.85, y, 0, t);
    return t;
  };
  tower(x0 - 1.6); tower(x1 + 1.6);
  // The walkway between the towers, and the gate's two stone piers at water level.
  box(x1 - x0 + 2, 0.5, 1.6, TIMBER, (x0 + x1) / 2, 8.6, gate - 1.5);
  box(x1 - x0 + 2, 0.9, 0.12, KEY, (x0 + x1) / 2, 9.1, gate - 0.75);
  box(x1 - x0 + 2, 0.9, 0.12, KEY, (x0 + x1) / 2, 9.1, gate - 2.25);
  // Bricole: three piles bound together, marking the channel up to the gate and out across the lagoon.
  const bricola = (x, z) => { for (const [dx, dz] of [[0, 0], [0.32, 0.12], [0.12, 0.32]]) cyl(0.14, 0.16, 3.4, TIMBER, x + dx, -0.4, z + dz, root, 6); box(0.55, 0.12, 0.55, KEY, x + 0.15, 2.6, z + 0.15); };
  for (const z of [-14, 26, 44]) bricola(x1 - 0.9, z);
  for (const z of [-44, -62, -80, -98]) { bricola(x0 + 1.2, z); bricola(x1 - 1.2, z); }

  // ── The neighbours: the next tese along, roofs on (coppi in orange), gable ends to the quay ──
  // Printed lighter than our hall (one plate, paler inks), so the Tesa stays the picture and these are the setting.
  const shed = (gx0, gx1, gz0, gz1, h = 7.6, rise = 3.4) => {
    const w = gx1 - gx0, d = gz1 - gz0;
    box(w, h, d, '#e3a58a', (gx0 + gx1) / 2, 0, (gz0 + gz1) / 2);
    const tri = new THREE.Shape(); tri.moveTo(-d / 2 - 0.4, 0); tri.lineTo(d / 2 + 0.4, 0); tri.lineTo(0, rise); tri.lineTo(-d / 2 - 0.4, 0);
    const g = new THREE.ExtrudeGeometry(tri, { depth: w + 0.8, bevelEnabled: false }); g.rotateY(Math.PI / 2);
    const roof = new THREE.Mesh(g, mat('#f2b994')); roof.position.set(gx0 - 0.4, h, (gz0 + gz1) / 2); root.add(roof);
    for (let x = gx0 + 2; x < gx1 - 1; x += 4.5) box(1.1, 2.6, 0.12, '#7fb0d6', x, 3.2, gz1 + 0.02);   // windows on the calle
    return roof;
  };
  shed(-4, 20, -17, -4); shed(-34, -9, -17, -4); shed(-34, -9, 0, 17);
  // On the quay: two students carrying plaster from the barge to the water door (in the game its own students do it);
  // a pallet; a handcart.
  if (quayPeople) for (const [x, z, shirt] of [[x0 - 1.4, 11.2, '#00a99d'], [x0 - 0.9, 14.2, '#e3a7d6']]) {
    const g = new THREE.Group(); root.add(g); g.position.set(x, 0, z);
    g.add(new THREE.Mesh(body, mat(shirt))); const h = new THREE.Mesh(head, mat(KEY)); h.position.y = 0.8; g.add(h); g.scale.setScalar(1.7);
    box(0.36, 0.14, 0.26, '#ece4d4', 0, 0.62, 0.18, g);
  }
  for (let i = 0; i < 6; i++) box(0.7, 0.26, 0.5, '#ece4d4', x0 - 1.6 + (i % 2) * 0.75, (i >> 1) * 0.27, 8.4, root);
  box(1.6, 0.12, 1.2, TIMBER, x0 - 1.3, 0, 8.4);

  // ── The old crane on the far quay, by the gate: a red trussed jib over a black pedestal ──
  { const c = new THREE.Group(); c.position.set(x1 + 3.2, 0, gate + 6); c.rotation.y = 0.5; root.add(c);
    box(2.4, 0.5, 2.4, KEY, 0, 0, 0, c);
    for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) box(0.16, 7.5, 0.16, '#e8312f', dx, 0.5, dz, c);
    for (let y = 1.5; y < 8; y += 1.5) { box(1.16, 0.1, 0.1, '#e8312f', 0, y, -0.5, c); box(1.16, 0.1, 0.1, '#e8312f', 0, y, 0.5, c); box(0.1, 0.1, 1.16, '#e8312f', -0.5, y, 0, c); box(0.1, 0.1, 1.16, '#e8312f', 0.5, y, 0, c); }
    box(1.6, 1.1, 2.2, KEY, 0, 8.0, 0.6, c);                                  // the cab and counterweight
    const jib = new THREE.Group(); jib.position.set(0, 8.6, 0); jib.rotation.x = 0.36; c.add(jib);
    for (const dx of [-0.32, 0.32]) box(0.14, 0.14, 11, '#e8312f', dx, 0, -5.2, jib);
    for (let z = -0.6; z > -10.5; z -= 1.1) box(0.78, 0.1, 0.1, '#e8312f', 0, 0, z, jib);
    box(0.04, 4.2, 0.04, KEY, 0, -4.4, -10.4, c).position.set(0, 8.6 + 11 * Math.sin(0.36) - 4.4, -10.4 * Math.cos(0.36));
  }

  // ── People, for the boats (the studio's people are tokens at 1.7×; these match) ──
  const person = (parent, x, y, z, shirt, hair = KEY) => {
    const g = new THREE.Group(); g.add(new THREE.Mesh(body, mat(shirt)));
    const h = new THREE.Mesh(head, mat(hair)); h.position.y = 0.8; g.add(h);
    g.scale.setScalar(1.7); g.position.set(x, y, z); parent.add(g); return g;
  };

  // ── The boats. Each: a hull drawn from its outline (square stern, pointed bow toward +z), deck and cabins ──
  function hull(len, beam, h, c, bow = 0.3, sheer = 0) {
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
  // The Navy launch, grey, holding at the gate.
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
  // The vaporetto, crossing the lagoon beyond the gate.
  const vap = boat(23, 4.6, g => {
    g.add(hull(23, 4.6, 1.2, KEY, 0.16));
    box(4.2, 0.4, 21, PAPER, 0, 0.9, -0.6, g);
    box(3.8, 1.8, 15, PAPER, 0, 1.3, -1.2, g); box(3.84, 0.55, 14.6, '#0078bf', 0, 2.1, -1.2, g);
    box(4.0, 0.14, 15.4, '#ffe800', 0, 3.1, -1.2, g);
    box(2.0, 1.1, 2.2, PAPER, 0, 3.24, 4.4, g);
  });

  // ── Where they are at time t (a loop of LOOP seconds) ──
  const lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
  const inLane = x0 + 3.6, outLane = x1 - 3.6, pontoon = x0 + 3.9;
  function at(b, x, z, head, speed) { b.x = x; b.z = z; b.head = head; b.speed = speed; }
  let held = false;   // a posed boat (solo) stays where it was put
  // g: what the game says. barge: how far an order has come (1, or none given: tied up at the pontoon). taxi: the
  // city's S.taxi ({ state: none | lost | in, s: 0–1 on the way in }); with none, a water taxi passes once a loop.
  function update(t, g = {}) {
    const k = ((t % LOOP) + LOOP) % LOOP / LOOP;
    if (!held) {
      const tx = g.taxi;
      if (tx?.state === 'lost') {
        // Lost out on the lagoon, going round while Julda talks the driver in.
        const a = t * 0.3;
        at(taxi, (x0 + x1) / 2 + Math.cos(a) * 9, gate - 30 + Math.sin(a) * 6, a + Math.PI, 0.7);
      } else if (tx?.state === 'in') {
        // In through the gate and tied up past the barge, bow to the gate.
        const s = Math.min(1, tx.s || 0), e = ease(s), moor = 24.5;
        at(taxi, lerp(inLane, x0 + 1.5, ease(Math.max(0, s - 0.8) / 0.2)), lerp(gate - 30, moor, e), s < 0.85 ? 0 : Math.PI * ease((s - 0.85) / 0.15), s < 1 ? 1 - e * 0.7 : 0);
      } else at(taxi, inLane, lerp(-130, 150, k), 0, 1);   // a water taxi, passing (it's quick)
      // The topo, out: from below the hall up through the gate to the lagoon, once a loop.
      at(topo, outLane, lerp(150, -160, (k + 0.38) % 1), Math.PI, 0.75);
      // The barge: up the canal while an order travels, then at the pontoon, bow to the gate, only bobbing.
      const b = g.barge ?? 1;
      if (b < 1) at(barge, lerp(inLane, pontoon, ease(Math.max(0, b - 0.85) / 0.15)), lerp(gate - 60, 12.6, ease(b)), 0, 0.5 * (1 - b));
      else at(barge, pontoon, 12.6, Math.PI, 0);
      // The Navy launch, holding just outside the gate, nosing about.
      at(navy, (x0 + x1) / 2 + Math.sin(k * Math.PI * 2) * 2.2, gate - 13 + Math.cos(k * Math.PI * 2) * 1.5, Math.PI + Math.sin(k * Math.PI * 2) * 0.35, 0.25);
      // The sandolo: up the canal and back, by the far quay, rowing.
      const s = ease(k < 0.5 ? k * 2 : 2 - k * 2);
      at(sandolo, outLane + 1.2, lerp(30, 2, s), k < 0.5 ? Math.PI : 0, 0.3);
      // The vaporetto, across the lagoon, twice a loop.
      at(vap, lerp(-150, 230, (k * 2) % 1), gate - 46, Math.PI / 2, 0.6);
    }
    boats.forEach((b, i) => {
      const bob = Math.sin(t * 1.6 + b.bob);
      b.g.position.set(b.x, Math.sin(t * 2.1 + b.bob) * 0.04, b.z);
      b.g.rotation.set(bob * 0.012, b.head, Math.sin(t * 1.3 + b.bob) * 0.02 * (1 + b.speed));
      if (i < WU.uBoat.value.length) { WU.uBoat.value[i].set(b.x, b.z, b.head, b.speed); WU.uSize.value[i].set(b.len, b.beam); }
    });
    const stroke = Math.sin(t * 2.6);
    oars.forEach(o => { o.rotation.y = stroke * 0.35; o.rotation.x = Math.max(0, -stroke) * 0.12; });
    WU.uTime.value = t;
  }
  // One boat alone on open water, under way, for the lineup board.
  const ALL = { vap, navy, barge, topo, taxi, sandolo };
  function solo(name, speed = 0.5, z0 = -260) {
    held = true;
    for (const [n, b] of Object.entries(ALL)) at(b, n === name ? -10 : -400, n === name ? z0 : -400, 0, n === name ? speed : 0);
  }
  // Dusk (the studio's November evenings): the world dims with the hall.
  function night(on) { WU.uDim.value = on ? 1 : 0; for (const m of mats) { m.userData.base ||= m.color.clone(); m.color.copy(m.userData.base).multiplyScalar(on ? 0.55 : 1); } }
  update(0);
  return { root, water, boats: ALL, cargo, update, solo, night };
}
