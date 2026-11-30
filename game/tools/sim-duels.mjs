// The duels' balance check: plays every written duel (game/pavilions/duels/*.json, version 2) thousands of
// times with different players, using the game's own rules (prototype/duel-rules.js), and says what happens.
//
//   npm run game:sim            all duels
//   npm run game:sim -- austria one
//   npm run game:sim -- austria --all-langs     (also checks it and hy are there)
//
// Players: random; clumsy (always the reply that wins the fewest); crowd (always the reply that wins most visitors now); warm (always the kindest); reader
// (plays to whoever is undecided, kindly when it costs nothing); and one per tactic (always that tactic when
// offered). Warns when a branch is hardly ever reached, when one tactic always wins the room, or when the room
// is too easy or too hard to win at random. Exit code 1 on a warning, so it can gate a bake.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crowdOf, apply, variantOf, verdict, count } from '../prototype/duel-rules.js';
import { shapeOf } from './duel-shape.mjs';

const dir = fileURLToPath(new URL('../pavilions/duels/', import.meta.url));
const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
const N = 4000;
let warned = 0;
const warn = m => { warned++; console.log('  ! ' + m); };

let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const clone = s => ({ crowd: s.crowd.map(v => ({ ...v })), r: s.r });
const gainOf = (s, rep) => { const c = clone(s), before = count(c.crowd); apply(c, rep); const a = count(c.crowd); return (a.ours - a.theirs) - (before.ours - before.theirs); };

const PLAYERS = {
  random: (s, rs) => Math.floor(rnd() * rs.length),
  crowd: (s, rs) => best(rs, rep => gainOf(s, rep) * 10 - rep[2]),
  clumsy: (s, rs) => best(rs, rep => -gainOf(s, rep) * 10 + rep[2]),
  warm: (s, rs) => best(rs, rep => rep[2] * 10 + gainOf(s, rep)),
  reader: (s, rs) => {
    const open = {}; for (const v of s.crowd) if (!v.gone && v.lean <= 0) open[v.type] = (open[v.type] || 0) + 1;
    return best(rs, rep => rep[1].reduce((a, t) => a + (open[t] || 0), 0) + gainOf(s, rep) * 2 + rep[2] * (s.r < 3 ? 1.5 : 0.3));
  },
};
function best(rs, score) { let bi = 0, bv = -Infinity; rs.forEach((r, i) => { const v = score(r) + rnd() * 0.01; if (v > bv) { bv = v; bi = i; } }); return bi; }

function play(shape, pick, gap) {
  const s = { crowd: crowdOf(shape.crowd, gap), r: 0 }, path = [];
  shape.stages.forEach((st, k) => {
    const v = k === 0 ? 'even' : variantOf(s.crowd), node = st.v[v] || st.v.even;
    path.push(`${k}.${v}`);
    const i = pick(s, node.r);
    apply(s, node.r[i], k * 3 + i);
  });
  return { ...verdict(s), path };
}

// The writing itself: the shape the game expects, lengths that fit the buttons, typography.
const TACS = new Set(['flatter', 'deadpan', 'ask', 'quip', 'counter', 'elevate', 'backhand', 'deflect', 'namedrop', 'confess', 'press']);
const KINDS = new Set(['tourist', 'influencer', 'critic', 'student', 'collector', 'curator']);
const MAX = { they: 170, text: 110, react: 130, tell: 90, end: 170, where: 70, intro: 60 };
const LANGS = process.argv.includes('--all-langs') ? ['en', 'it', 'hy'] : ['en'];
function check(d, langs) {
  const out = [], txt = (o, what, max) => {
    for (const l of langs) {
      const v = o?.[l];
      if (!v) { out.push(`${what}: no ${l}`); continue; }
      if (l === 'en' && v.length > max) out.push(`${what}: ${v.length} chars (max ${max})`);
      if (/["'{}]/.test(v)) out.push(`${what}: straight quote or brace`);
    }
  };
  if (!Array.isArray(d.crowd) || d.crowd.length !== 12 || d.crowd.some(t => !KINDS.has(t))) out.push('crowd: twelve of tourist, influencer, critic, student, collector, curator');
  const present = new Set(d.crowd || []);
  txt(d.where, 'where', MAX.where); txt(d.intro, 'intro', MAX.intro);
  for (const k of ['both', 'friends', 'room', 'cold', 'lost', 'draw']) txt(d.end?.[k], 'end.' + k, MAX.end);
  if (d.stages?.length !== 6) out.push('stages: six');
  (d.stages || []).forEach((st, i) => ['even', 'ahead', 'behind'].forEach(v => {
    const n = st[v], at = `stage ${i} ${v}`;
    if (!n) { if (i > 0 || v === 'even') out.push(`${at}: missing`); return; }
    txt(n.they, at + ' they', MAX.they);
    if (v === 'ahead') txt(n.tell, at + ' tell', MAX.tell); else if (n.tell) out.push(`${at}: a tell only in ahead`);
    const want = v === 'ahead' ? 4 : 3;
    if (n.replies?.length !== want) out.push(`${at}: ${want} replies`);
    if (v === 'ahead' && n.replies?.[3]?.tac !== 'press') out.push(`${at}: the 4th reply is a press`);
    (n.replies || []).forEach((r, j) => {
      const rt = `${at} r${j}`;
      if (!TACS.has(r.tac)) out.push(`${rt}: tac ${r.tac}`);
      if (!Array.isArray(r.plays) || !r.plays.length || r.plays.length > 2 || r.plays.some(t => !present.has(t))) out.push(`${rt}: plays 1–2 kinds that are in the crowd`);
      if (!Number.isInteger(r.rapport) || r.rapport < -2 || r.rapport > 2) out.push(`${rt}: rapport −2…2`);
      txt(r.text, rt + ' text', MAX.text); txt(r.react, rt + ' react', MAX.react);
    });
  }));
  return out;
}

const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  if (d.version !== 2 || (only.length && !only.includes(d.id))) continue;
  for (const m of check(d, LANGS)) warn(m);
  const shape = shapeOf(d);
  console.log(`\n${d.id}  (${shape.crowd.length} visitors: ${Object.entries(shape.crowd.reduce((a, t) => (a[t] = (a[t] || 0) + 1, a), {})).map(([t, n]) => n + ' ' + t).join(', ')})`);
  const tacs = [...new Set(shape.stages.flatMap(s => Object.values(s.v).flatMap(n => n.r.map(r => r[0]))))];
  const players = { ...PLAYERS, ...Object.fromEntries(tacs.map(tc => [tc, (s, rs) => { const i = rs.findIndex(r => r[0] === tc); return i >= 0 ? i : Math.floor(rnd() * rs.length); }])) };
  const reach = {};
  console.log('  player        room won  lost  |  warm  cold  |  both  room  friends  cold  lost  draw  | lead  rapport');
  const rows = {};
  for (const [name, pick] of Object.entries(players)) {
    const tally = { won: 0, lost: 0, warm: 0, cold: 0, both: 0, room: 0, friends: 0, cold_: 0, lostK: 0, draw: 0, lead: 0, r: 0 };
    for (let n = 0; n < N; n++) {
      const gap = [-25, 0, 0, 25][n % 4];
      const o = play(shape, pick, gap);
      if (name === 'random') for (const p of o.path) reach[p] = (reach[p] || 0) + 1;
      if (o.room === 'won') tally.won++; if (o.room === 'lost') tally.lost++;
      if (o.regard === 'warm') tally.warm++; if (o.regard === 'cold') tally.cold++;
      tally[o.kind === 'cold' ? 'cold_' : o.kind === 'lost' ? 'lostK' : o.kind]++;
      tally.lead += o.ours - o.theirs; tally.r += o.r;
    }
    const pc = k => String(Math.round(tally[k] / N * 100)).padStart(4) + '%';
    rows[name] = tally;
    console.log(`  ${name.padEnd(12)} ${pc('won')} ${pc('lost')}  | ${pc('warm')} ${pc('cold')}  | ${pc('both')} ${pc('room')} ${pc('friends')}   ${pc('cold_')} ${pc('lostK')} ${pc('draw')}  | ${(tally.lead / N).toFixed(1).padStart(4)}  ${(tally.r / N).toFixed(1).padStart(5)}`);
  }
  // Every branch should come up now and then for a random player.
  shape.stages.forEach((st, k) => Object.keys(st.v).forEach(v => { const p = (reach[`${k}.${v}`] || 0) / N; if (p < 0.02) warn(`stage ${k} “${v}” is reached by ${(p * 100).toFixed(1)}% of random players`); }));
  const R = rows.random.won / N;
  if (R < 0.12 || R > 0.55) warn(`a random player wins the room ${Math.round(R * 100)}% of the time (aim for 12–55%)`);
  for (const tc of tacs) if (rows[tc].won / N > 0.85) warn(`always “${tc}” wins the room ${Math.round(rows[tc].won / N * 100)}% of the time`);
  if (rows.reader.both / N < 0.2) warn(`reading the crowd wins the room and them only ${Math.round(rows.reader.both / N * 100)}% of the time (aim for 20%+)`);
  if (rows.clumsy.lost / N < 0.2) warn(`a clumsy player loses the room only ${Math.round(rows.clumsy.lost / N * 100)}% of the time: losing should be possible`);
  if (rows.crowd.warm / N > 0.5) warn(`playing only for the crowd still keeps them warm ${Math.round(rows.crowd.warm / N * 100)}% of the time: the sharp replies cost too little`);
}
console.log(warned ? `\n${warned} warning(s).` : '\nBalanced.');
process.exit(warned ? 1 : 0);
