// A paper-cutout scene (game/scenes/<id>.svg) at four moments of its loop, side by side, with the duel's
// crowd zone and the two speakers' corners outlined, as one PNG: what a scene artist checks before handing in.
//
//   node game/tools/preview-scene.mjs austria [out.png] [t1,t2,t3,t4 seconds]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const [id, out = `/tmp/scene-${id}.png`, at = '0,1,2.5,5'] = process.argv.slice(2);
if (!id) { console.error('usage: node game/tools/preview-scene.mjs <id> [out.png] [t1,t2,t3,t4]'); process.exit(1); }
const svg = fs.readFileSync(fileURLToPath(new URL(`../scenes/${id}.svg`, import.meta.url)), 'utf8');
const times = at.split(',').map(Number);
const b = await chromium.launch({ channel: 'chrome' });
const shots = [];
for (const t of times) {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.setContent(`<body style="margin:0"><div style="position:relative;width:640px;height:360px">${svg}
    <div style="position:absolute;left:15%;right:15%;bottom:0;height:22%;outline:1px dashed rgba(255,0,0,.6)"></div>
    <div style="position:absolute;left:0;width:12%;bottom:0;height:30%;outline:1px dashed rgba(0,0,255,.6)"></div>
    <div style="position:absolute;right:0;width:12%;bottom:0;height:30%;outline:1px dashed rgba(0,0,255,.6)"></div></div></body>`);
  await p.evaluate(s => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = s * 1000; } }, t);
  shots.push((await p.screenshot()).toString('base64'));
  if (errs.length) console.log(`t=${t}s errors:`, errs.join('; '));
  await p.close();
}
const p = await b.newPage({ viewport: { width: 1300, height: 740 } });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#fff">${shots.map((s, i) => `<figure style="margin:0;position:relative"><img src="data:image/png;base64,${s}" style="width:640px;display:block"><figcaption style="position:absolute;top:4px;left:6px;font:12px monospace;background:#fff8">t=${times[i]}s</figcaption></figure>`).join('')}</body>`);
await p.screenshot({ path: out, fullPage: true });
await b.close();
console.log(`${out}  (${(svg.length / 1024).toFixed(1)} KB; dashed: red = the crowd stands here, blue = the two speakers)`);
