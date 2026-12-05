// The Tesa view: loads the game (npm run game must be running) inside the Tesa, hides the interface, aims the camera
// and saves stills or a frame sequence (for the design canvas, posters and films).
//
//   node game/dev/tesa-view/shoot.mjs <out-dir> '<json job>'
//   job: { shots: [{ name, dir: [x,y,z], at: [gx,y,gz], zoom, t, w, h, dpr, solo, labels }], frames: { name, shot, fps, secs, to, move } }
// solo: one boat alone on open water (vap, navy, barge, topo, taxi, sandolo), for the lineup.
// dir is the view direction in the studio's Folio frame (x along the hall from the doors to the far wall, z to the
// island wall; the game's own is [-1.25, 1.3, -0.7], from over the canal);
// at is the point looked at, in game metres. Frames land in <out-dir>/<name>/0000.png …
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const { chromium } = createRequire(new URL('../../../package.json', import.meta.url))('playwright-core');
const [out, jobJson] = process.argv.slice(2);
const job = JSON.parse(jobJson);
mkdirSync(out, { recursive: true });

const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
async function page(w, h, dpr) {
  const p = await b.newPage({ viewport: { width: w, height: h + 50 }, deviceScaleFactor: dpr });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await p.addInitScript(() => { try { localStorage.setItem('tsg:howto', '1'); } catch {} });
  await p.goto('http://localhost:5080/play?debug&dev', { waitUntil: 'load' });
  await p.waitForFunction(() => window.tsgDebug?.studio?.dev, null, { timeout: 60000 });
  await p.waitForTimeout(4000);
  await p.evaluate(async () => {
    const D = tsgDebug, st = D.studio, d = st.dev, THREE = await import('three');
    D.setView('studio');
    for (let k = 0; k < 6; k++) { document.querySelector('.tsg .unlock:not([hidden]) .card-actions button:last-child')?.click(); await new Promise(r => setTimeout(r, 200)); }
    const css = document.createElement('style');
    css.textContent = '.tsg *:not(canvas):not(.stage):not(.tsg){visibility:hidden !important} .tsg canvas{visibility:visible !important} .tsg #mini{visibility:hidden !important} .tsg #ui{visibility:var(--ui, hidden) !important}';
    document.head.append(css);
    // The world, the cut and the lamps are the studio's own now (studio.js, tesa-world.js); time is held by d.t.
    window.__world = d.world;
    Object.defineProperty(window, '__tvT', { set(v) { d.t = v; }, get() { return d.t; }, configurable: true });
  });
  return { p, errs };
}
async function aim(p, s) {
  await p.evaluate(async s => {
    const THREE = await import('three'), d = tsgDebug.studio.dev;
    if (s.solo) window.__world.solo(s.solo, s.speed ?? 0.5);
    window.__tvT = s.t || 0;
    const at = new THREE.Vector3(s.at[0] - 13.5, s.at[1], 8.5 - s.at[2]);
    d.aim(new THREE.Vector3(...s.dir), at, s.zoom);
    document.documentElement.style.setProperty('--ui', s.labels ? 'visible' : 'hidden');
    tsgDebug.speed = 0;
  }, s);
  await p.waitForTimeout(900);
}

for (const s of job.shots || []) {
  const { p, errs } = await page(s.w || 1440, s.h || 900, s.dpr || 1);
  await aim(p, s);
  await p.screenshot({ path: join(out, s.name + '.png'), clip: { x: 0, y: 0, width: s.w || 1440, height: s.h || 900 } });
  // Where named points land on screen (CSS px): [id, gx, y, gz] or [id, 'boat:<name>', y].
  if (s.marks) console.log(JSON.stringify(await p.evaluate(async ({ marks, w, h }) => {
    const THREE = await import('three'), d = tsgDebug.studio.dev, v = new THREE.Vector3(), o = {};
    for (const [id, a, b, c] of marks) {
      if (typeof a === 'string') { window.__world.boats[a.slice(5)].g.getWorldPosition(v); v.y += b; } else v.set(a - 13.5, b, 8.5 - c);
      v.project(d.cam); o[id] = [Math.round((v.x + 1) / 2 * w), Math.round((1 - v.y) / 2 * h)];
    }
    return o;
  }, { marks: s.marks, w: s.w || 1440, h: s.h || 900 })));
  console.log(s.name, errs.join(' | ') || 'ok');
  await p.close();
}
if (job.frames) {
  const f = job.frames, s = f.shot, n = Math.round(f.fps * f.secs), dir = join(out, f.name);
  mkdirSync(dir, { recursive: true });
  const { p, errs } = await page(s.w || 1440, s.h || 900, 1);
  await aim(p, s);
  // A camera move (frames.to, over frames.move seconds, eased) from the shot to another, then a hold.
  const mix = (a, b, k) => a.map((v, j) => v + (b[j] - v) * k);
  for (let i = 0; i < n; i++) {
    if (f.to) {
      const u = Math.min(1, i / (f.fps * f.move)), k = u * u * (3 - 2 * u);
      await p.evaluate(async c => { const THREE = await import('three'); tsgDebug.studio.dev.aim(new THREE.Vector3(...c.dir), new THREE.Vector3(c.at[0] - 13.5, c.at[1], 8.5 - c.at[2]), c.zoom); },
        { dir: mix(s.dir, f.to.dir, k), at: mix(s.at, f.to.at, k), zoom: s.zoom + (f.to.zoom - s.zoom) * k });
    }
    await p.evaluate(t => { window.__tvT = t; return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, (s.t || 0) + i / f.fps);
    await p.screenshot({ path: join(dir, String(i).padStart(4, '0') + '.png'), clip: { x: 0, y: 0, width: s.w || 1440, height: s.h || 900 } });
    if (i % 60 === 0) console.log('frame', i, '/', n);
  }
  console.log(f.name, errs.join(' | ') || 'ok');
}
await b.close();
