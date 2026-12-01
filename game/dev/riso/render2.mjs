import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire(new URL('../../../package.json', import.meta.url))('playwright-core');
const R = new URL('./', import.meta.url).pathname;
const jobs = JSON.parse(process.argv[2]);
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage();
await p.setContent('<body></body>');
for (const f of ['lab.js', 'scene.js', 'worn.js', 'scene2.js']) await p.addScriptTag({ content: readFileSync(R + f, 'utf8') });
const af = R + 'out/anchors2.json', out = existsSync(af) ? JSON.parse(readFileSync(af, 'utf8')) : {};
for (const j of jobs) {
  const res = await p.evaluate((j) => {
    const s = Scene.make(j.view);
    for (const part of j.parts) { const [ns, fn] = part.split('.'); window[ns][fn](s); }
    let bb = [1e9, 1e9, -1e9, -1e9];
    for (const sh of s.shapes) for (const [x, y] of sh.pts) { bb[0] = Math.min(bb[0], x); bb[1] = Math.min(bb[1], y); bb[2] = Math.max(bb[2], x); bb[3] = Math.max(bb[3], y); }
    if (j.probe) return { bb, anchors: s.anchors };
    const c = Worn.print(s.shapes, j.w, j.h, j.opts || {});
    return { url: c.toDataURL('image/png'), anchors: s.anchors, bb };
  }, j);
  if (res.url) writeFileSync(R + 'out/' + j.name + '.png', Buffer.from(res.url.split(',')[1], 'base64'));
  out[j.name] = { bb: res.bb, anchors: res.anchors };
  console.log(j.name, res.bb.map(Math.round));
}
writeFileSync(af, JSON.stringify(out, null, 1));
await b.close();
