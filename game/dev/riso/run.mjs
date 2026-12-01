import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(new URL('../../../package.json', import.meta.url))('playwright-core');
const R = new URL('./', import.meta.url).pathname;
const only = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage();
await p.setContent('<body></body>');
await p.addScriptTag({ content: readFileSync(R + 'lab.js', 'utf8') });
await p.addScriptTag({ content: readFileSync(R + 'recipes.js', 'utf8') });
const img = (f, t) => `data:image/${t};base64,` + readFileSync(R + 'src/' + f).toString('base64');
const V = JSON.parse(readFileSync(new URL('../../data/venice.json', import.meta.url), 'utf8'));
const jobs = {
  'map-pop': ['mapPop', 'V'], 'map-riso': ['mapRiso', 'V'],
  'studio-riso': ['riso3', img('studio.png', 'png'), 'studio-riso', 1300, 960, [160, 10, 1300, 960], { cell: 5 }],
  'studio-pop': ['studioPop', img('studio.png', 'png'), 'studio-pop', 1300, 960, [160, 10, 1300, 960], { bg: 'pink', floor: 'yellow', grey: 'paper', brick: 'orange', water: 'blue' }],
  'studio-pop2': ['studioPop', img('studio.png', 'png'), 'studio-pop2', 1300, 960, [160, 10, 1300, 960], { bg: 'blue', floor: 'paper', grey: 'yellow', brick: 'pink', water: 'teal' }],
  'walk-piazza': ['screen', img('66737a8274.webp', 'webp'), 'walk-piazza', 1280, 478, [0, 0, 1600, 597], { bg: 'teal', red: 'pink', green: 'yellow', white: 'paper', teal: 'orange' }, { key: 0.36, off: [4, 3], cutBlur: 2 }],
  'walk-a': ['screen', img('ad67b4fede.webp', 'webp'), 'walk-a', 900, 560, null, { bg: 'pink', red: 'yellow', green: 'blue', white: 'paper', teal: 'orange' }],
  'walk-b': ['screen', img('ad67b4fede.webp', 'webp'), 'walk-b', 900, 560, null, { bg: 'yellow', red: 'pink', green: 'teal', white: 'paper', teal: 'blue' }],
  'walk-c': ['screen', img('ad67b4fede.webp', 'webp'), 'walk-c', 900, 560, null, { bg: 'teal', red: 'orange', green: 'pink', white: 'yellow', teal: 'paper' }],
  'walk-d': ['screen', img('ad67b4fede.webp', 'webp'), 'walk-d', 900, 560, null, { bg: 'orange', red: 'blue', green: 'yellow', white: 'paper', teal: 'pink' }],
  'walk-line': ['riso3', img('74f8c15580.webp', 'webp'), 'walk-line', 1200, 800, null, { cell: 6, inks: ['blue', 'pink', 'yellow'] }],
  'walk-wall': ['riso3', img('df29e54a02.webp', 'webp'), 'walk-wall', 1400, 700, null, { cell: 5, inks: ['blue', 'pink', 'yellow'] }],
  'walk-basilica': ['screen', img('d0726896ef.webp', 'webp'), 'walk-basilica', 1000, 600, null, { bg: 'yellow', red: 'pink', green: 'blue', white: 'paper', teal: 'teal' }, { key: 0.5, off: [5, 4] }],
};
for (const [name, [fn, ...args]] of Object.entries(jobs)) {
  if (only.length && !only.includes(name)) continue;
  const url = await p.evaluate(async ({ fn, args, V }) => {
    const a = await Promise.all(args.map(x => x === 'V' ? V : typeof x === 'string' && x.startsWith('data:') ? Lab.load(x) : x));
    const out = Recipes[fn](...a); return Object.values(out)[0].toDataURL('image/png');
  }, { fn, args, V: fn.startsWith('map') ? V : null });
  writeFileSync(R + 'out/' + name + '.png', Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', name);
}
await b.close();
