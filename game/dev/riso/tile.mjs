import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(new URL('../../../package.json', import.meta.url))('playwright-core');
const R = new URL('./', import.meta.url).pathname;
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage(); await p.setContent('<body></body>');
for (const f of ['lab.js', 'worn.js']) await p.addScriptTag({ content: readFileSync(R + f, 'utf8') });
const url = await p.evaluate(() => { const w = 1200, h = 900, m = Worn.wearMask(w, h, 21, 1.15), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { d.data[i * 4 + 3] = Math.round(255 * (1 - m[i])); } x.putImageData(d, 0, 0); return c.toDataURL('image/png'); });
writeFileSync(R + 'up2/wear.png', Buffer.from(url.split(',')[1], 'base64')); await b.close();
