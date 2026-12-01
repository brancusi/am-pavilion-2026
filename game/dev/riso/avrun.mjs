import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(new URL('../../../package.json', import.meta.url))('playwright-core');
const R = new URL('./', import.meta.url).pathname;
const A = new URL('../../avatars/', import.meta.url).pathname;
const REC = [
  ...['#1b1a17', '#2c2825', '#2a2724', '#3d3b38'].map(rgb => ({ rgb, key: 1 })),
  ...['#fffcf5', '#f7f4ec', '#f6f4ef', '#eeebe4', '#e4e0d6', '#e2ded4'].map(rgb => ({ rgb, ink: {} })),
  ...['#d9d6cf', '#cfc9bb', '#c9c4ba'].map(rgb => ({ rgb, ink: { black: .14 } })),
  ...['#f0cfb0', '#e8c2a0', '#f0c8a4', '#ebbe99', '#e7b893'].map(rgb => ({ rgb, ink: { pink: .26, yellow: .32 } })),
  ...['#c99c78', '#c49473'].map(rgb => ({ rgb, ink: { orange: .5, pink: .15 } })),
  ...['#9a6646', '#93603f'].map(rgb => ({ rgb, ink: { orange: 1, black: .36 } })),
  { rgb: '#6e452d', ink: { orange: 1, black: .62 } },
  ...['#6d7680', '#9aa3ad', '#a8a49b', '#9a9894'].map(rgb => ({ rgb, ink: { black: .42 } })),
  { rgb: '#2f4a5e', ink: { blue: 1, black: .45 } }, { rgb: '#9fd3e6', ink: { blue: .45 } },
  ...['#d8b46a', '#d7b26b', '#e0b440', '#d6a12a'].map(rgb => ({ rgb, ink: { yellow: 1, orange: .3 } })),
  ...['#b58f45', '#b48d4c', '#c39a4e', '#a9853d', '#9c7114'].map(rgb => ({ rgb, ink: { yellow: 1, orange: .55, black: .15 } })),
  { rgb: '#c63a2e', ink: { red: 1 } }, { rgb: '#f5d000', ink: { yellow: 1 } },
];
const jobs = JSON.parse(process.argv[2]);
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage(); await p.setContent('<body></body>');
for (const f of ['lab.js', 'worn.js']) await p.addScriptTag({ content: readFileSync(R + f, 'utf8') });
for (const j of jobs) {
  const svg = 'data:image/svg+xml;base64,' + readFileSync(A + j.who + '.svg').toString('base64');
  const url = await p.evaluate(async ({ svg, j, REC }) => { const img = await Lab.load(svg); return Worn.separate(img, j.w, j.h, REC, j.opts).toDataURL('image/png'); }, { svg, j, REC });
  writeFileSync(R + 'out/' + j.name + '.png', Buffer.from(url.split(',')[1], 'base64')); console.log(j.name);
}
await b.close();
