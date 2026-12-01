// THE STUDIO's press: the Worn Screen, for a live 3D scene.
//
// Everything is printed: flat inks, a black key line pulled off register, halftone dots for shade, a worn screen
// over the top. Only the art comes out clean (a material with userData.clean: its own colours, key in register). (The direction is on the design canvas; DESIGN.md has the summary.)
//
// How it runs:
//  · Every material writes flat ink, and does its own dots in screen space (gl_FragCoord), so dot size never
//    changes with zoom: the texture stays on the glass. The city's shaders use PRESS_GLSL directly; Lambert and
//    Basic materials are patched by inkify().
//  · Alpha carries a surface id, not a colour. The scene renders into an offscreen target; one pass then draws
//    the key line wherever the id changes (so dots are never outlined, only real edges: blocks, water, turf,
//    people), pulled down-right off register, and lays grain and a worn screen over everything.
//  · The camera's distance picks one of four settings (city, district, street, close): closer, more print.
export const INK = {
  paper: '#f3eee2', pink: '#ff48b0', blue: '#0078bf', yellow: '#ffe800',
  teal: '#00a99d', orange: '#ff6c2f', key: '#1d1a17', red: '#e8312f',
};
// The screen angle of each drum, in degrees, so overprinted dots never moiré.
export const ANGLE = { yellow: 0, teal: 45, orange: 75, pink: 75, red: 45, blue: 15, key: 45, paper: 0 };
// Surface ids (0–255 in alpha). The key line runs where neighbouring ids differ.
export const ID = { water: 20, land: 40, zone: z => 40 + z * 12, biennale: 160, grass: 172, artery: 184, roof: 196, wallX: 208, wallZ: 220, slope: 232, thing: 255 };

// Closer, more print. cell: halftone cell in CSS px (0: flat tints, no dots). land: dots on land too, not only water.
// key: how far the key plate is off register (px); keyW: the key line's weight (px). wear, grain: 0–1.
// faces: each face direction of a stock material gets its own id, so the key line runs along box edges too (rooms).
export const PROFILES = {
  city:     { cell: 0,   land: 0, key: 1, keyW: 1, wear: 0.35, grain: 0.05 },
  district: { cell: 4,   land: 0, key: 1.5, keyW: 1, wear: 0.45, grain: 0.07 },
  street:   { cell: 4,   land: 1, key: 2, keyW: 1.5, wear: 0.55, grain: 0.08 },
  close:    { cell: 5,   land: 1, key: 2, keyW: 2, wear: 0.65, grain: 0.09 },
  room:     { cell: 5,   land: 1, key: 2.5, keyW: 2, wear: 0.7, grain: 0.1, faces: 1 },
};
export const profileFor = h => h > 150 ? 'city' : h > 70 ? 'district' : h > 30 ? 'street' : 'close';

const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const vec3 = h => `vec3(${hex(h).map(v => v.toFixed(4)).join(', ')})`;

// Shared by every printed material: the halftone and the shade.
export const PRESS_GLSL = `
uniform float uCell, uDpr, uLandDots, uNight, uFaces;
const vec3 P_PAPER = ${vec3(INK.paper)}; const vec3 P_KEY = ${vec3(INK.key)}; const vec3 P_BLUE = ${vec3(INK.blue)};
const vec3 P_PINK = ${vec3(INK.pink)}; const vec3 P_YELLOW = ${vec3(INK.yellow)}; const vec3 P_ORANGE = ${vec3(INK.orange)};
const vec3 P_TEAL = ${vec3(INK.teal)}; const vec3 P_RED = ${vec3(INK.red)};
// Shade is a second plate: blue, overprinted. Night is the blue plate everywhere.
const vec3 P_SHADE = vec3(0.42, 0.66, 0.86); const vec3 P_NIGHT = vec3(0.16, 0.22, 0.42);
// How much of the cell this ink covers here: a round dot on a rotated screen; flat coverage when dots are off.
float pDot(float cov, float ang, float on){
  cov = clamp(cov, 0.0, 1.0);
  if (on < 0.5 || uCell < 0.5) return cov;
  float c = uCell * uDpr, s = sin(ang), k = cos(ang);
  vec2 p = gl_FragCoord.xy / c; p = vec2(k * p.x - s * p.y, s * p.x + k * p.y);
  float d = length(fract(p) - 0.5), r = sqrt(cov / 3.14159), aa = 0.7 / c;
  return 1.0 - smoothstep(r - aa, r + aa, d);
}
vec3 pTint(vec3 base, vec3 ink, float cov, float ang, float on){ return mix(base, ink, pDot(cov, ang, on)); }
// Shade: the blue plate over the ink, as dots up close (flat tints far out).
vec3 pShade(vec3 col, float s){ return mix(col, col * P_SHADE, pDot(s, 0.785, uLandDots)); }
vec3 pNight(vec3 col){ return mix(col, col * P_NIGHT, uNight); }
`;

// Uniforms every printed material shares; the press updates them.
export function pressUniforms() {
  return { uCell: { value: 0 }, uDpr: { value: 1 }, uLandDots: { value: 0 }, uNight: { value: 0 }, uFaces: { value: 0 } };
}

// Make a stock Lambert or Basic material print: flat ink from its colour (and map, and instance colour), three
// steps of shade as blue dots (Lambert only), night as the blue plate, and its surface id in alpha. Transparent
// materials keep their blend but leave alpha (the ids) alone. A material's own onBeforeCompile (the studio's
// bricks) runs first.
export function inkify(THREE, m, PU, id = ID.thing) {
  if (!m || m.isShaderMaterial || m.userData.inked) return m;
  m.userData.inked = true;
  const lit = m.isMeshLambertMaterial, clean = !!m.userData.clean;
  if (m.transparent) {
    m.blending = THREE.CustomBlending;
    m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
    m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;
  }
  const prev = m.onBeforeCompile, own = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ? String(prev).length : 0;
  m.onBeforeCompile = (sh, r) => {
    if (own) prev.call(m, sh, r);
    Object.assign(sh.uniforms, PU, { uPid: { value: id / 255 } });
    // The art is never printed: its own colour, the faces told apart by a step of light, no dots, no night,
    // and an id of its own (1–7) so the press draws its key line crisp and in register.
    if (clean) {
      sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 nn = normalize(normal), an = abs(nn);
        float face = an.x > an.y && an.x > an.z ? (nn.x > 0.0 ? 1.0 : 2.0) : an.y > an.z ? (nn.y > 0.0 ? 3.0 : 4.0) : (nn.z > 0.0 ? 5.0 : 6.0);
        float lightK = an.y > an.x && an.y > an.z ? 1.0 : an.x > an.z ? 0.8 : 0.9;
        gl_FragColor = vec4(diffuseColor.rgb * lightK, face / 255.0);`);
      return;
    }
    sh.fragmentShader = PRESS_GLSL + 'uniform float uPid;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 inkC = diffuseColor.rgb;
      ${lit ? `float l = dot(normalize(normal), normalize(vec3(-0.45, 0.55, 0.7)));
      inkC = pShade(inkC, l > 0.62 ? 0.0 : l > 0.2 ? 0.28 : 0.5);` : ''}
      inkC = pNight(inkC);
      float pid = uPid;
      ${lit ? `if (uFaces > 0.5) { vec3 nn = normalize(normal), an = abs(nn);
        float face = an.x > an.y && an.x > an.z ? (nn.x > 0.0 ? 1.0 : 2.0) : an.y > an.z ? (nn.y > 0.0 ? 3.0 : 4.0) : (nn.z > 0.0 ? 5.0 : 6.0);
        pid = (mod(floor(uPid * 255.0 + 0.5) + face * 41.0, 240.0) + 8.0) / 255.0; }` : ''}
      gl_FragColor = vec4(inkC, ${m.transparent ? 'diffuseColor.a' : 'pid'});`);
  };
  m.customProgramCacheKey = () => clean ? 'clean' : 'inked-' + (lit ? 'l' : 'b') + (m.transparent ? 't' : 'o') + id + (own ? 'p' + own : '');
  m.needsUpdate = true;
  return m;
}

// The press: render a scene into the offscreen target, then print it to the screen.
export function makePress(THREE, renderer) {
  const PU = pressUniforms();
  const rt = new THREE.WebGLRenderTarget(2, 2, { samples: 4, type: THREE.UnsignedByteType, depthBuffer: true });
  const post = new THREE.ShaderMaterial({
    uniforms: { tCol: { value: rt.texture }, uRes: { value: new THREE.Vector2(2, 2) }, uDpr: PU.uDpr, uKey: { value: 1 }, uKeyW: { value: 1 }, uWear: { value: 0.35 }, uGrain: { value: 0.05 }, uThings: { value: 0 } },
    depthTest: false, depthWrite: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D tCol; uniform vec2 uRes; uniform float uDpr, uKey, uKeyW, uWear, uGrain, uThings;
      const vec3 PAPER = ${vec3(INK.paper)}; const vec3 KEY = ${vec3(INK.key)};
      float idAt(vec2 px){ return texture2D(tCol, px / uRes).a; }
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main(){
        vec2 px = gl_FragCoord.xy;
        vec3 col = texture2D(tCol, px / uRes).rgb;
        // The art (ids 1–7): left as it is, with a crisp key line in register.
        float aHere = idAt(px);
        if (aHere > 0.002 && aHere < 0.03) {
          float ek = 0.0, wk = max(1.0, 1.5 * uDpr);
          for (int i = 1; i <= 3; i++) { float d = float(i); if (d > wk + 0.5) break;
            ek = max(ek, max(step(0.0025, abs(idAt(px + vec2(d, 0.0)) - aHere)), step(0.0025, abs(idAt(px + vec2(0.0, -d)) - aHere))));
            ek = max(ek, max(step(0.0025, abs(idAt(px - vec2(d, 0.0)) - aHere)), step(0.0025, abs(idAt(px - vec2(0.0, -d)) - aHere)))); }
          gl_FragColor = vec4(mix(col, KEY, ek), 1.0); return;
        }
        // The key plate, pulled down-right: the line drawn here belongs to an edge up-left of here.
        vec2 q = px + vec2(-uKey, uKey) * uDpr;
        // Far out, small things (people, chimneys, boats: id 255) get no key, or the map turns to pepper.
        float a0 = idAt(q), e = 0.0, w = max(1.0, uKeyW * uDpr);
        bool t0 = a0 > 0.99;
        for (int i = 1; i <= 4; i++) {
          float d = float(i); if (d > w + 0.5) break;
          float a1 = idAt(q + vec2(d, 0.0)), a2 = idAt(q + vec2(0.0, -d));
          float k1 = step(0.0098, abs(a1 - a0)), k2 = step(0.0098, abs(a2 - a0));
          if (uThings < 0.5) { if (t0 || a1 > 0.99) k1 = 0.0; if (t0 || a2 > 0.99) k2 = 0.0; }
          e = max(e, max(k1, k2));
        }
        col = mix(col, KEY, e * 0.94);
        // The worn screen, fixed to the glass: long squeegee streaks, blocked blobs of mesh, the odd speck.
        vec2 s = px / uDpr;
        float streak = smoothstep(0.80, 0.93, vn(vec2(s.x / 260.0, s.y / 2.6)) * 0.75 + vn(vec2(s.x / 90.0, s.y / 1.4)) * 0.25);
        float blob = smoothstep(0.86, 0.97, vn(s / 30.0 + 17.0) * 0.55 + vn(s / 7.0 + 3.0) * 0.3 + vn(vec2(s.x / 60.0, s.y / 4.0)) * 0.15);
        float speck = step(0.9993, h21(floor(s / 1.5)));
        col = mix(col, PAPER, clamp(streak * 0.8 + blob * 0.7 + speck, 0.0, 1.0) * uWear * 0.75);
        col += (h21(floor(s)) - 0.5) * uGrain * 0.5;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); quad.frustumCulled = false;
  const pscene = new THREE.Scene(); pscene.add(quad);
  const pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let profile = 'city';
  function setProfile(name) {
    if (name === profile && PU.uCell.value === PROFILES[name].cell) return;
    profile = name; const p = PROFILES[name];
    PU.uCell.value = p.cell; PU.uLandDots.value = p.land;
    post.uniforms.uKey.value = p.key; post.uniforms.uKeyW.value = p.keyW;
    post.uniforms.uWear.value = p.wear; post.uniforms.uGrain.value = p.grain; post.uniforms.uThings.value = p.land; PU.uFaces.value = p.faces || 0;
  }
  setProfile('city');
  return {
    PU, ID,
    get profile() { return profile; },
    setProfile,
    resize(w, h, dpr) {
      const W = Math.max(2, Math.round(w * dpr)), H = Math.max(2, Math.round(h * dpr));
      rt.setSize(W, H); post.uniforms.uRes.value.set(W, H); PU.uDpr.value = dpr;
    },
    // Render with the press: begin(), draw the scene(s) as usual, end().
    begin() { renderer.setRenderTarget(rt); renderer.setClearAlpha(1); renderer.clear(); },
    end() { renderer.setRenderTarget(null); renderer.render(pscene, pcam); },
    inkify: (m, id) => inkify(THREE, m, PU, id),
    // Every stock material in a scene, inked once.
    // Every stock material in a scene, inked once. ids: a function giving each new material its id (default: thing).
    inkScene(scene, ids) { scene.traverse(o => { const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const m of ms) if (!m.userData.inked) inkify(THREE, m, PU, ids ? ids() : ID.thing); }); },
  };
}
