import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(new URL('../../../package.json', import.meta.url))('playwright-core');
const R = new URL('./', import.meta.url).pathname;
const V = JSON.parse(readFileSync(new URL('../../data/venice.json', import.meta.url), 'utf8'));
const G = JSON.parse(readFileSync(R + 'geo.json', 'utf8'));
const toGrid = ([x, y]) => [x / 2, y / 2 + 40];
const flag = G.routes.w01.pop.match(/-?[0-9.]+ -?[0-9.]+/g).map(s => s.split(' ').map(Number)).map(toGrid);
const jobs = JSON.parse(process.argv[2]);
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage(); await p.setContent('<body></body>');
for (const f of ['lab.js', 'recipes.js', 'worn.js', 'maps.js']) await p.addScriptTag({ content: readFileSync(R + f, 'utf8') });
for (const j of jobs) {
  const url = await p.evaluate(({ V, j, flag }) => Maps.draw(V, j.crop, j.sc, j.prof, [{ pts: flag, w: j.rw, dash: j.dash }]).toDataURL('image/png'), { V, j, flag });
  writeFileSync(R + 'out/' + j.name + '.png', Buffer.from(url.split(',')[1], 'base64')); console.log(j.name);
}
const pt = (crop, sc, g) => [(g[0] - crop[0]) * sc, (g[1] - crop[1]) * sc];
const pins = {}; for (const j of jobs) { pins[j.name] = {}; for (const [k, v] of Object.entries(G.pop)) pins[j.name][k] = pt(j.crop, j.sc, toGrid(v)).map(Math.round); pins[j.name].flagStart = pt(j.crop, j.sc, flag[0]).map(Math.round); pins[j.name].flagEnd = pt(j.crop, j.sc, flag.at(-1)).map(Math.round); }
writeFileSync(R + 'out/pins.json', JSON.stringify(pins)); await b.close();
