// THE STUDIO: the city's crowd lines (game/city/lines.json) into the catalogues, game.json in each language.
//   city.tourist.<behaviour>.<n>            what tourists say, in the player's language
//   city.local.<who>.<n>                    a Venetian's line, in dialect (the same in every language)
//   city.local.<who>.<n>.sub                its subtitle, in the player's language (standard Italian in it)
//   city.vendor.<n>.aside / .aside.sub      a Rialto vendor's grumble (dialect + subtitle)
//   city.vendor.<n>.pitch                   then the smile and the sales pitch
//   city.us.tourist.<n>, city.us.local.<n>(.sub)   what they say when our work goes past
// npm run game:city
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const L = JSON.parse(fs.readFileSync(path.join(repo, 'game/city/lines.json'), 'utf8'));
const clean = s => s.replace(/'/g, '’').replace(/"/g, '”');
for (const l of ['en', 'it', 'hy']) {
  const f = path.join(repo, `resources/i18n/${l}/game.json`), g = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k of Object.keys(g)) if (k.startsWith('city.')) delete g[k];
  for (const [b, arr] of Object.entries(L.tourist)) arr.forEach((o, n) => { g[`city.tourist.${b}.${n}`] = clean(o[l]); });
  for (const [w, arr] of Object.entries(L.local)) arr.forEach((o, n) => { g[`city.local.${w}.${n}`] = clean(o.ven); g[`city.local.${w}.${n}.sub`] = clean(o[l]); });
  L.vendor.forEach((o, n) => { g[`city.vendor.${n}.aside`] = clean(o.aside.ven); g[`city.vendor.${n}.aside.sub`] = clean(o.aside[l]); g[`city.vendor.${n}.pitch`] = clean(o.pitch[l]); });
  L.about_us.tourist.forEach((o, n) => { g[`city.us.tourist.${n}`] = clean(o[l]); });
  L.about_us.local.forEach((o, n) => { g[`city.us.local.${n}`] = clean(o.ven); g[`city.us.local.${n}.sub`] = clean(o[l]); });
  fs.writeFileSync(f, JSON.stringify(g, null, 2) + '\n');
  console.log(l, Object.keys(g).filter(k => k.startsWith('city.')).length);
}
