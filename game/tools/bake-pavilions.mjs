// Bake THE STUDIO's other pavilions from the research and the writing:
//
//   npm run game:pavilions
//
// In:  game/pavilions/dossiers.json   the research: one dossier per national participation (sources, press,
//                                     the look of the work, coordinates), gathered for the 2026 Biennale
//      game/pavilions/press.json      a sweep of the critics' round-ups and the awards (ranks the race)
//      game/pavilions/copy.<l>.json    the game's words per pavilion (card, crit, gossip) in en, it, hy
//      game/pavilions/rivalry.<l>.json the rivalry (rivals.js): stats, school, debate claims, visits, toasts…
// Out: game/data/pavilions.json        the index the map needs: id, venue, where, colours, motifs, which
//                                     comeback wins its crit, quiet (no crit, no gossip), rank in the race
//      resources/i18n/<l>/game-pavilions.json   the words, keyed <id>.<field> (cut per pavilion at build)
//      resources/i18n/<l>/game.json    pav.<id>: each pavilion's name (shown on the map and in the race)
//
// A pavilion's toy stands on the nearest open ground (calle, campo, fondamenta) to its address, not on a roof
// or in a canal; pavilions sharing one address are fanned out around it.
import fs from 'node:fs';
import path from 'node:path';
import { shapeOf, textsOf } from './duel-shape.mjs';

const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const rd = f => JSON.parse(fs.readFileSync(path.join(repo, f), 'utf8'));
const M = rd('game/data/venice.json');
if (!fs.existsSync(path.join(repo, 'game/pavilions/dossiers.json'))) {
  console.error('game/pavilions/dossiers.json is missing: it is kept out of the repo. Copy it from Dropbox\n' +
    'the_studio/research_notes/Biennale 2026 pavilion dossiers (game)/ and run this again.');
  process.exit(1);
}
const dossiers = rd('game/pavilions/dossiers.json');
const LOCALES = ['en', 'it', 'hy'];
const copy = Object.fromEntries(LOCALES.map(l => [l, Object.fromEntries(rd(`game/pavilions/copy.${l}.json`).map(c => [c.id, c]))]));
const rdOpt = f => fs.existsSync(path.join(repo, f)) ? rd(f) : [];
// Duels (the battle of wits, version 2): one file per pavilion, its words in every language beside the shape.
// The shape goes to game/data/duels/<id>.json (fetched when a duel opens); the words into the catalogue.
const duelDir = path.join(repo, 'game/pavilions/duels');
const duels = Object.fromEntries((fs.existsSync(duelDir) ? fs.readdirSync(duelDir) : []).filter(f => f.endsWith('.json')).map(f => rd('game/pavilions/duels/' + f)).filter(d => d.version === 2).map(d => [d.id, d]));
// A duel goes into the game only once it is written in all three languages; the rest wait (and are listed).
// Quiet pavilions have no duel, but may have a quiet talk (game/pavilions/talks/<id>.json, kind "quiet").
const talkDir = path.join(repo, 'game/pavilions/talks');
const quietTalks = new Set((fs.existsSync(talkDir) ? fs.readdirSync(talkDir) : []).filter(f => f.endsWith('.json')).map(f => rd('game/pavilions/talks/' + f)).filter(t => t.kind === 'quiet').map(t => t.id));
const waiting = Object.keys(duels).filter(id => !textsOf(duels[id]).every(([, o]) => o && o.en && o.it && o.hy));
for (const id of waiting) delete duels[id];
if (waiting.length) console.log(`duels waiting for it/hy: ${waiting.join(' ')}`);
const rivalry = Object.fromEntries(LOCALES.map(l => [l, Object.fromEntries(rdOpt(`game/pavilions/rivalry.${l}.json`).map(c => [c.id, c]))]));
// Who keeps an eye on whom: the first other pavilion a pavilion's gossip names.
const names = Object.values(copy.en).map(c => [c.id, c.name]).filter(([, n]) => n).sort((a, b) => b[1].length - a[1].length);
const eyeOf = id => { for (const g of (copy.en[id]?.gossip || []).slice(1)) for (const [o, n] of names) if (o !== id && o !== PLAYER && new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(g)) return o; return undefined; };
const PLAYER = 'armenia', OUT_OF_RACE = new Set(['russia']);
// Panama's hammock is in Tesa 42, the hall next door to ours: its toy stands across the yard from Tesa 41's door.
const NEXT_DOOR = { panama: [5, -2] };

// The map: cells of 8 m, x east from origin[0] (lon), y south from origin[1] (lat).
const T = new Uint8Array(M.w * M.h);
for (let i = 0, p = 0; i < M.rle.length; i += 2) { T.fill(M.rle[i], p, p + M.rle[i + 1]); p += M.rle[i + 1]; }
const K = M.kinds, OPEN = new Set([K.CALLE, K.MAIN, K.CAMPO, K.QUAY, K.GRASS, K.COURT, K.LAND, K.BRIDGE]);
const toCell = (lon, lat) => [(lon - M.origin[0]) * M.metresPerDegree[0] / M.cell, (M.origin[1] - lat) * M.metresPerDegree[1] / M.cell];
const onMap = ([x, y]) => x >= 2 && y >= 2 && x < M.w - 2 && y < M.h - 2;
function ground([x, y], taken) {
  for (let r = 0; r <= 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const cx = Math.round(x) + dx, cy = Math.round(y) + dy;
    if (!OPEN.has(T[cy * M.w + cx])) continue;
    if (taken.some(([tx, ty]) => Math.hypot(tx - cx - 0.5, ty - cy - 0.5) < 2.4)) continue;
    return [cx + 0.5, cy + 0.5];
  }
  return null;
}

// The race: who the critics and the public liked, roughly. game/pavilions/press.json is a sweep of the 2026 best-of,
// worst-of and review round-ups (ARTnews, Artnet, The Art Newspaper, Frieze, the Guardian, the NYT, Hyperallergic,
// ArtReview, Artribune, Artsy, Artforum…): a best list counts 3, a review mention 1, a worst list −2. The public's
// Visitors' Lion counts 20 (there were no Golden Lions in 2026: the jury resigned). Then each dossier's press tones.
const press = rd('game/pavilions/press.json');
const ALIAS = { 'south korea': 'korea', 'czech republic': 'czech-and-slovak-republics', slovakia: 'czech-and-slovak-republics', norway: 'nordic-countries', sweden: 'nordic-countries', 'democratic republic of the congo': 'congo-democratic-republic', 'the bahamas': 'bahamas' };
const idOf = n => ALIAS[n.toLowerCase()] || n.toLowerCase().replace(/[^a-z]+/g, '-');
const critics = {};
for (const c of press.critics || []) for (const n of c.pavilions || []) critics[idOf(n)] = (critics[idOf(n)] || 0) + ({ best: 3, worst: -2 }[c.type] ?? 1);
for (const a of press.awards || []) if (a.winner && /national participation/i.test(a.award)) critics[idOf(a.winner)] = (critics[idOf(a.winner)] || 0) + 20;
const TONE = { rave: 3, warm: 2, mixed: 1, cool: 0, pan: -1 };
const acclaim = d => (critics[d.id] || 0) * 2 + (d.press || []).reduce((s, p) => s + (TONE[p.tone] ?? 0), 0) + (d.buzz ? 1 : 0);

const index = [], taken = [];
const venue = { giardini: 'g', arsenale: 'a', city: 'c', outside: 'o' };
// Giardini pavilions sit where OpenStreetMap has their building.
const osm = Object.fromEntries(M.pavilions.map(p => [p.name.toLowerCase(), p.at]));
for (const d of [...dossiers].sort((a, b) => (a.coordConfidence === 'venue') - (b.coordConfidence === 'venue'))) {
  if (d.id === PLAYER) continue;
  let at = null;
  const named = d.countryIt && Object.entries(osm).find(([n]) => d.countryIt.toLowerCase().startsWith(n) || n.startsWith(d.countryIt.toLowerCase()));
  if (NEXT_DOOR[d.id]) at = [M.tesa.door[0] + NEXT_DOOR[d.id][0], M.tesa.door[1] + NEXT_DOOR[d.id][1]];
  else if (d.venue === 'giardini' && named) at = named[1];
  else if (d.lat && d.lon) at = toCell(d.lon, d.lat);
  if (at && onMap(at)) at = ground(at, taken); else at = null;
  if (at) taken.push(at);
  const c = copy.en[d.id] || {};
  index.push({
    id: d.id, v: at ? venue[d.venue] || 'c' : 'o', at: at && at.map(n => +n.toFixed(1)),
    pal: (d.visual?.palette || []).filter(h => /^#[0-9a-f]{6}$/i.test(h)).slice(0, 3),
    m: (d.visual?.motifs || []).slice(0, 4),
    weak: c.weak || 'generous', q: !!c.quiet || undefined,
    s: (r => r ? ['spectacle', 'theory', 'craft', 'charm'].map(k => Math.max(c.quiet ? 3 : 1, Math.min(5, Math.round(r[k] || 3)))) : undefined)(rivalry.en[d.id]?.stats),   // the quiet ones are never scored low
    eye: c.quiet ? undefined : eyeOf(d.id),
    d: (duels[d.id] && !c.quiet) || (c.quiet && quietTalks.has(d.id)) ? 1 : undefined,   // has a duel (its shape: data/duels/<id>.json), or a quiet talk
    score: OUT_OF_RACE.has(d.id) ? null : acclaim(d),
  });
}
index.filter(e => e.score != null).sort((a, b) => b.score - a.score).forEach((e, k) => { e.r = k; });
for (const e of index) delete e.score;
fs.writeFileSync(path.join(repo, 'game/data/pavilions.json'), JSON.stringify(index));
fs.rmSync(path.join(repo, 'game/data/duels'), { recursive: true, force: true }); fs.mkdirSync(path.join(repo, 'game/data/duels'));
for (const e of index) if (e.d && duels[e.id]) fs.writeFileSync(path.join(repo, `game/data/duels/${e.id}.json`), JSON.stringify(shapeOf(duels[e.id])));

// The words.
const FIELDS = ['who', 'title', 'what', 'said', 'aside', 'press', 'crit', 'win', 'lose', 'ours'];
const RIVAL_FIELDS = ['school', 'concede', 'sniff', 'visit', 'thanks', 'counter', 'toast', 'carry', 'walk', 'standoff'], QUIET_OK = new Set(['school', 'visit', 'thanks', 'toast']);
for (const l of LOCALES) {
  const out = {};
  for (const e of index) {
    const c = copy[l][e.id]; if (!c) continue;
    for (const f of FIELDS) if (c[f] && !(e.q && ['crit', 'win', 'lose', 'aside'].includes(f))) out[`${e.id}.${f}`] = c[f];
    (c.gossip || []).slice(0, e.q ? 1 : 3).forEach((g, k) => { out[`${e.id}.gossip.${k}`] = g; });
    const r = rivalry[l][e.id] || {};
    for (const f of RIVAL_FIELDS) if (r[f] && !(e.q && !QUIET_OK.has(f))) out[`${e.id}.${f}`] = r[f];
    if (!e.q) (r.claims || []).slice(0, 3).forEach((g, k) => { out[`${e.id}.claims.${k}`] = g; });
    if (e.d && duels[e.id]) for (const [k, o] of textsOf(duels[e.id])) { const v = o && (o[l] || o.en); if (v) out[`${e.id}.duel.${k}`] = v; }
  }
  fs.writeFileSync(path.join(repo, `resources/i18n/${l}/game-pavilions.json`), JSON.stringify(out, null, 2) + '\n');
  // Names, in game.json (the old OpenStreetMap-keyed pav.* names give way to these).
  const gf = path.join(repo, `resources/i18n/${l}/game.json`), g = JSON.parse(fs.readFileSync(gf, 'utf8'));
  for (const k of Object.keys(g)) if (k.startsWith('pav.')) delete g[k];
  const ours = JSON.parse(fs.readFileSync(path.join(repo, 'game/pavilions/ours.json'), 'utf8'));   // our own wall text
  for (const f of ['said', 'aside']) g['ours.' + f] = ours[f][l] || ours[f].en;
  for (const e of index) { const n = copy[l][e.id]?.name || (l === 'en' ? dossiers.find(d => d.id === e.id).country : null); if (n) g['pav.' + e.id] = n; }
  fs.writeFileSync(gf, JSON.stringify(g, null, 2) + '\n');
}
const by = v => index.filter(e => e.v === v).length;
console.log(`pavilions.json: ${index.length} pavilions (Giardini ${by('g')}, Arsenale ${by('a')}, city ${by('c')}, off the map ${by('o')}), ${(fs.statSync(path.join(repo, 'game/data/pavilions.json')).size / 1024).toFixed(1)} KB`);
