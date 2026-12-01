import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const REPO = new URL('../../../../', import.meta.url).pathname;
const { chromium } = createRequire(REPO + 'package.json')('playwright-core');
const R = new URL('./', import.meta.url).pathname, RISO = REPO + 'game/dev/riso/';
const V = JSON.parse(readFileSync(REPO + 'game/data/venice.json', 'utf8'));
const T = JSON.parse(readFileSync(R + 'turf.json', 'utf8'));
const blob = Array.from(new Float32Array(readFileSync(R + 'blob.bin').buffer.slice(0)));
const jobs = JSON.parse(process.argv[2]); mkdirSync(R + 'out', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage(); await p.setContent('<body></body>');
for (const f of [RISO + 'lab.js', RISO + 'recipes.js', RISO + 'worn.js', R + 'turf.js']) await p.addScriptTag({ content: readFileSync(f, 'utf8') });
for (const j of jobs) {
  const url = await p.evaluate(({ V, T, blob, j }) => Turf.draw(V, T, Float32Array.from(blob), j.crop, j.sc, j.opt).toDataURL('image/png'), { V, T, blob, j });
  writeFileSync(R + 'out/' + j.name + '.png', Buffer.from(url.split(',')[1], 'base64')); console.log(j.name);
}
await b.close();
