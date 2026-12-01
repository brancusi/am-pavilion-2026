// Making the work (game/DESIGN.md, "Making the work"; the boards on the design canvas, page "The Tesa").
//
// The workshop as a model, no drawing: orders on the board, two casting tables, the curing racks, finishing,
// review, and a place for every finished work (a bay on the floor, a storage slot, or out on a walk). The crew
// are Prof. Mazzoni's students, each with a level and a spirit. Quality is craft × spirit.
//
// Time is in studio days: advance(S, days) runs the line. Numbers (crews, days, costs, scores) are first
// guesses to show the mechanics, as on the boards, not tuned values.

// The catalogue: what the studio can make. size S M L XL; lvl: the crew level it needs; crew: students at the
// table; pieces: casts in the work; rack: curing slots; mold: which mold it uses and how many casts it takes;
// cast, cure, finish: days; intr: intricacy; impact: what it does for a walk or the floor. cols: fixed colours
// (a multiple's set); without, you pick one colour for the order.
export const CAT = {
  unit:   { size: 'S', lvl: 1, crew: 2, pieces: 1, rack: 1, mold: ['unit', 1], mat: { plaster: 1, pigment: 0.25, resin: 0.1 }, cast: 0.5, cure: 1, finish: 0.5, intr: 1, impact: 1 },
  slab:   { size: 'M', lvl: 2, crew: 3, pieces: 1, rack: 2, mold: ['slab', 1], mat: { plaster: 4, pigment: 1, resin: 0.4 }, cast: 0.5, cure: 2, finish: 0.5, intr: 1, impact: 3 },
  flag:   { size: 'M', lvl: 2, crew: 3, pieces: 6, rack: 6, mold: ['unit', 6], mat: { plaster: 6, pigment: 1.5, resin: 0.6 }, cast: 1.5, cure: 1, finish: 0.5, intr: 2, impact: 6, cols: ['#008C45', '#F1F0EB', '#CD212A'] },
  seven:  { size: 'S', lvl: 3, crew: 2, pieces: 7, rack: 2, mold: ['seven', 1], mat: { plaster: 1, pigment: 0.5, resin: 0.1 }, cast: 1, cure: 1, finish: 1, intr: 3, impact: 4, cols: ['#c74f53', '#e1c334', '#3f7a3a', '#4b9db8', '#c93340', '#d77735', '#282e6f'] },
  column: { size: 'L', lvl: 3, crew: 4, pieces: 1, rack: 3, mold: ['column', 1], mat: { plaster: 10, pigment: 2, resin: 1 }, cast: 0.5, cure: 4, finish: 0.5, intr: 2, impact: 8 },
  whos:   { size: 'L', lvl: 3, crew: 5, pieces: 3, rack: 3, mold: ['panel', 3], mat: { plaster: 9, pigment: 3, resin: 0.9 }, cast: 1.5, cure: 2, finish: 1.5, intr: 2, impact: 9, cols: ['#d2312b', '#f2c81f', '#1f4fa8'] },
  bigRed: { size: 'XL', lvl: 4, crew: 6, pieces: 1, rack: 6, mold: ['wall', 1], mat: { plaster: 20, pigment: 4, resin: 2 }, cast: 2, cure: 4, finish: 2, intr: 3, impact: 20, cols: ['#c7311f', '#171410', '#1f2f8f', '#e0b81c', '#7aabc7'] },
};
export const ORDER = ['unit', 'slab', 'flag', 'seven', 'column', 'whos', 'bigRed'];
// A single-colour work is poured in one of the studio's nine tiles' inks (the set: t h e s t u d i o).
export const COLOURS = ['#e8312f', '#0078bf', '#ffe800', '#00a99d', '#ff48b0', '#ff6c2f', '#1d1a17', '#F1F0EB', '#008C45'];
// Molds: how many casts one lasts, and the plywood and foam it takes to build.
export const MOLDS = { unit: { lasts: 12, wood: 1, foam: 0.5 }, slab: { lasts: 6, wood: 2, foam: 1 }, seven: { lasts: 4, wood: 1, foam: 0.5 }, column: { lasts: 3, wood: 4, foam: 3 }, panel: { lasts: 6, wood: 3, foam: 2 }, wall: { lasts: 2, wood: 6, foam: 4 } };
export const PRICE = { plaster: 18, pigment: 45, resin: 60, wood: 35, foam: 22 };
// A barge: about what the old plaster-and-pigment order was, with the resin and a little mold stock (€999).
export const BARGE = { plaster: 20, pigment: 5, resin: 2, wood: 2, foam: 2, run: 180, lead: 2 };
export const BARGE_COST = Object.keys(PRICE).reduce((a, k) => a + BARGE[k] * PRICE[k], BARGE.run);
export const SPACE = { tables: 2, waiting: 3, racks: 18, storage: 8, crewMax: 34 };
export const COST = { haul: 140, screen: 200, mold: 0 };
// The floor: five taped bays (game metres, from the doors end: x along the hall, z from the island wall), each
// with the sizes it takes. Bay 0 is in line with the doors (first sight); 3 and 4 are far from Julda's desk.
export const BAYS = [
  { x: 6.2, z: 5.2, w: 3.4, d: 2.6, fits: 'SMLX', sight: 1, desk: 0.6 },
  { x: 12.2, z: 5.0, w: 3.4, d: 2.6, fits: 'SMLX', sight: 0.4, desk: 0.3 },
  { x: 5.6, z: 12.6, w: 2.4, d: 1.8, fits: 'SML', sight: 0.2, desk: 1 },
  { x: 12.5, z: 12.9, w: 2.4, d: 1.8, fits: 'SML', sight: 0.1, desk: 0.2 },
  { x: 22.1, z: 5.6, w: 2.2, d: 1.8, fits: 'SM', sight: 0, desk: 0 },
];
const SIZE_SLOTS = { S: 1, M: 1, L: 2, XL: 3 };
export const slotsOf = k => SIZE_SLOTS[CAT[k].size];
export const fitsBay = (k, b) => BAYS[b].fits.includes(CAT[k].size === 'XL' ? 'X' : CAT[k].size);

// The crew at the start: first names only, a level (1–5, from experience) and a spirit (0–100).
const START_CREW = [['Marianna', 5.0, 72], ['Giulio', 4.2, 70], ['Alice', 2.4, 66], ['Leonardo', 1.8, 64], ['Riccardo', 1.2, 68], ['Luisa', 0.4, 44]];
// What the class can send when we visit: names from the studio's roster, in order.
export const ROSTER = ['Lucia', 'Amarildo', 'Lorenzo', 'Anna', 'Mina', 'Gabriele', 'Samuele', 'Cristian', 'Greta', 'Giuseppe', 'Marina', 'Vittoria', 'Maddalena', 'Arianna', 'Rebecca', 'Victoria', 'Elisa', 'Karina', 'Davide', 'Avigail', 'Gloria', 'Edoardo', 'Vittorio', 'Samuel', 'Alessandro', 'Sofia', 'Marco', 'Vlera', 'Letizia'];
// Every student wants something: the curious want the idea, the tired want encouragement, the restless want
// to be out on a walk. Inspire reads them (proto.js); read them right and spirit jumps.
const WANTS = ['curious', 'tired', 'restless'];
// Experience needed for each level (1–5), rising, so the unlocks spread across the season: a student at the
// table most days reaches level 2 in about two weeks, 3 in six, 4 in three months.
export const XP_AT = [0, 9, 30, 65, 105];
export const levelOf = xp => { for (let i = XP_AT.length - 2; i >= 0; i--) if (xp >= XP_AT[i]) return Math.min(5, i + 1 + (xp - XP_AT[i]) / (XP_AT[i + 1] - XP_AT[i])); return 1; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function newMake(rnd) {
  return {
    queue: [],                 // orders not yet cast: the two tables and up to three waiting
    line: [],                  // orders past the tables: cure, finish, review
    works: [],                 // finished works and where they are
    crew: START_CREW.map(([name, xp, spirit], i) => ({ name, xp, spirit, want: WANTS[(i + 1) % 3], job: null, last: [], away: 0 })),
    mats: { plaster: 24, pigment: 6, resin: 4, wood: 6, foam: 4 },
    molds: { unit: 9, slab: 6, seven: 0, column: 0, panel: 0, wall: 0 },
    moldJob: null,             // { k, left (days), crew }
    zadik: 'tables', aram: 'tables',
    recruit: null,             // { who, back (day), n }
    screen: false, skip: 620, haul: null,
    reviews: [],               // ids of works waiting for review, oldest first
    lastNew: 0, nextId: 1, why: {},
    // The pieces already made: the Flag and Carrying, wrapped in storage, ready to walk.
    _seed: rnd,
  };
}
// The works made before the season (Folio's game pieces): the Flag's six units and Carrying, in storage.
export function seedWorks(m) {
  m.works.push(work(m, 'flag', null, { q: 74, parts: { craft: 80, finish: 76, match: 62, spirit: 70 }, crew: ['Marianna', 'Giulio', 'Alice'], name: 'flag', made: -6, place: 'store' }));
  m.works.push(work(m, 'unit', ['#CD212A', '#008C45'], { q: 78, parts: { craft: 84, finish: 80, match: null, spirit: 72 }, crew: ['Marianna', 'Riccardo'], name: 'carrying', made: -9, place: 'store' }));
}
function work(m, k, cols, extra) {
  return { id: m.nextId++, k, cols: cols || CAT[k].cols || [COLOURS[0]], place: 'store', bay: -1, walked: false, out: false, ...extra };
}

// ── Reading the state ──────────────────────────────────────────────────
export const free = m => m.crew.filter(s => !s.job && !s.away);
export const crewLevel = m => m.crew.length ? m.crew.reduce((a, s) => a + levelOf(s.xp), 0) / m.crew.length : 1;
// The crew level at the table for a work: the average of who is there (the best `crew` free students unless
// named), Zadik and Aram counting as level 4 while they're at the tables.
export function teamLevel(m, k, names) {
  const d = CAT[k], best = names ? m.crew.filter(s => names.includes(s.name)) : [...m.crew].sort((a, b) => b.xp - a.xp).slice(0, d.crew);
  const masters = (m.zadik === 'tables' ? 1 : 0) + (m.aram === 'tables' ? 1 : 0);
  const sum = best.reduce((a, s) => a + levelOf(s.xp), 0) + masters * 4;
  return sum / Math.max(1, best.length + masters);
}
// The studio's level, which unlocks the catalogue: the best six students' average (a full crew for the biggest work).
export const studioLevel = m => { const top = [...m.crew].sort((a, b) => b.xp - a.xp).slice(0, 6); return Math.floor(top.reduce((a, s) => a + levelOf(s.xp), 0) / Math.max(1, top.length) + 1e-6); };
export const studioLevelExact = m => { const top = [...m.crew].sort((a, b) => b.xp - a.xp).slice(0, 6); return top.reduce((a, s) => a + levelOf(s.xp), 0) / Math.max(1, top.length); };
export const unlocked = (m, k) => studioLevel(m) >= CAT[k].lvl;
export const onShow = m => m.works.filter(w => w.place === 'bay');
export const inStore = m => m.works.filter(w => w.place === 'store');
export const storeUsed = m => inStore(m).reduce((a, w) => a + slotsOf(w.k), 0);
export const storeFree = m => SPACE.storage - storeUsed(m);
export const bayFree = m => BAYS.map((_, i) => i).filter(i => !m.works.some(w => w.place === 'bay' && w.bay === i));
export const racksUsed = m => m.line.filter(o => o.state === 'cure').reduce((a, o) => a + CAT[o.k].rack, 0);
export const tablesBusy = m => m.queue.filter(o => o.state === 'cast').length;
// Somewhere for it to go when it's done: a free bay it fits, or room in storage.
export const roomFor = (m, k, pending = 0) => bayFree(m).some(b => fitsBay(k, b)) || storeFree(m) - pending >= slotsOf(k);
export function hasMats(m, k) { const d = CAT[k]; return Object.entries(d.mat).every(([x, n]) => m.mats[x] + 1e-6 >= n); }
export function hasMold(m, k) { const [mk, n] = CAT[k].mold; return m.molds[mk] >= n; }
// Units ready to walk: every unit in the studio, a Flag counting its six.
export const unitsReady = m => m.works.filter(w => !w.out && w.place !== 'review').reduce((a, w) => a + (w.k === 'unit' ? 1 : w.k === 'flag' ? 6 : 0), 0);

// What an order would come out like: the four parts and the score. quality = craft × spirit, as a 0–100 score.
// craft: the crew's level against the work's; finish: time in finishing and whether the racks were rushed;
// match: how alike a multiple's pieces are; spirit: whether the crew believes in it.
export function forecast(m, k, { names, spirit, rushed = false, nerves = 0, heat = 0, noise = 0, finisher = 2 } = {}) {
  const d = CAT[k];
  const lvl = teamLevel(m, k, names);
  const r = clamp(lvl / d.lvl, 0, 1.25);
  const craft = clamp(Math.round(80 * Math.pow(r, 1.5) - (d.intr - 1) * 4 + noise * 6), 5, 100);
  const sp = clamp(Math.round((spirit ?? avgSpirit(m, names, d.crew)) - nerves - heat), 0, 100);
  const finish = clamp(Math.round(70 + (finisher - 1) * 6 - (rushed ? 24 : 0) + noise * 5), 5, 100);
  const match = d.pieces > 1 ? clamp(Math.round(48 + 11 * lvl - (d.intr - 1) * 3 + noise * 9), 5, 100) : null;
  const base = 0.55 * craft + 0.25 * finish + 0.2 * (match ?? finish);
  const q = clamp(Math.round(base * (0.55 + 0.5 * sp / 100)), 0, 100);
  return { q, parts: { craft, finish, match, spirit: sp }, lvl };
}
function avgSpirit(m, names, n) {
  const who = names ? m.crew.filter(s => names.includes(s.name)) : [...m.crew].sort((a, b) => b.xp - a.xp).slice(0, n);
  return who.length ? who.reduce((a, s) => a + s.spirit, 0) / who.length : 50;
}
export const qWord = q => q >= 80 ? 'smiles' : q >= 60 ? 'good' : q >= 40 ? 'finished' : 'subpar';

// ── Acting ─────────────────────────────────────────────────────────────
export function addOrder(m, k, col, day) {
  if (m.queue.length >= SPACE.tables + SPACE.waiting || !unlocked(m, k)) return null;
  const o = { id: m.nextId++, k, cols: CAT[k].cols || [col || COLOURS[0]], state: 'wait', prog: 0, crew: [], at: day };
  m.queue.push(o); return o;
}
export function dropOrder(m, id) {
  const i = m.queue.findIndex(o => o.id === id); if (i < 0) return;
  const o = m.queue[i];
  if (o.state === 'cast') return;   // a pour can't be taken back
  m.queue.splice(i, 1);
}
export function buildMold(m, k) {
  const M = MOLDS[k], f = free(m);
  if (m.moldJob || f.length < 2 || m.mats.wood < M.wood || m.mats.foam < M.foam) return false;
  m.mats.wood -= M.wood; m.mats.foam -= M.foam;
  const crew = f.slice(0, 2); crew.forEach(s => { s.job = 'mold'; });
  m.moldJob = { k, left: 1, crew: crew.map(s => s.name) };
  return true;
}
export function landBarge(m) { for (const k of Object.keys(PRICE)) m.mats[k] += BARGE[k]; }
// Put a reviewed work somewhere: a bay (seen), storage (waits, wrapped). Walks take works from either.
export function place(m, w, where, bay = -1) {
  if (where === 'bay') {
    if (bay < 0) bay = bayFree(m).find(b => fitsBay(w.k, b)) ?? -1;
    if (bay < 0 || !fitsBay(w.k, bay)) return false;
    const there = m.works.find(x => x.place === 'bay' && x.bay === bay && x !== w);
    if (there) { if (w.place === 'bay') { there.bay = w.bay; } else if (storeFree(m) >= slotsOf(there.k)) { there.place = 'store'; there.bay = -1; } else return false; }
    w.place = 'bay'; w.bay = bay;
  } else if (where === 'store') {
    if (w.place !== 'store' && storeFree(m) < slotsOf(w.k)) return false;
    w.place = 'store'; w.bay = -1;
  }
  m.reviews = m.reviews.filter(id => id !== w.id);
  return true;
}
// Break a work up: it goes in the skip and frees its place (the outlet when the floor and storage are full).
export function scrap(m, w) {
  m.works.splice(m.works.indexOf(w), 1); m.reviews = m.reviews.filter(id => id !== w.id);
  m.skip += [40, 120, 300, 700][['S', 'M', 'L', 'XL'].indexOf(CAT[w.k].size)];
}
export function recast(m, w, day) {
  m.works.splice(m.works.indexOf(w), 1); m.reviews = m.reviews.filter(id => id !== w.id);
  return addOrder(m, w.k, w.cols[0], day) || null;
}

// The floor's score (the Layout board): breathing room, first sight from the doors, the visitors' loop, small
// works near Julda's desk, and the workshop out of sight.
export function hallScore(m) {
  const show = onShow(m), parts = [];
  if (!show.length) return { score: 0, parts };
  let breathe = 0;
  for (const w of show) {
    const b = BAYS[w.bay], near = show.filter(x => x !== w && Math.hypot(BAYS[x.bay].x - b.x, BAYS[x.bay].z - b.z) < 7.2).length;
    breathe += near ? -2 * near * (['L', 'XL'].includes(CAT[w.k].size) ? 1.5 : 1) : 2;
  }
  parts.push(['breathe', Math.round(breathe)]);
  const first = show.find(w => w.bay === 0);
  parts.push(['sight', first ? Math.round(2 + first.q / 14 + (CAT[first.k].size === 'XL' || CAT[first.k].size === 'L' ? 2 : 0)) : -2]);
  // A big work in a narrow bay blocks the loop past the others.
  const blocks = show.filter(w => BAYS[w.bay].fits.length < 4 && CAT[w.k].size === 'L').length;
  parts.push(['route', blocks ? -3 * blocks : 4]);
  const far = show.filter(w => CAT[w.k].size === 'S' && BAYS[w.bay].desk < 0.5).length;
  if (far) parts.push(['far', -5 * far]);
  if (!m.screen) parts.push(['sawdust', -3]);
  const avg = show.reduce((a, w) => a + w.q, 0) / show.length;
  const score = clamp(Math.round(40 + avg * 0.35 + show.length * 2 + parts.reduce((a, [, v]) => a + v, 0)), 0, 100);
  return { score, parts, avg: Math.round(avg) };
}

// ── The line ───────────────────────────────────────────────────────────
// Run the workshop for `days` (fractions of a studio day). ctx: { day, season, tony (in the studio), rnd,
// on(event, data) } — events: start, cast, cracked, review, short, blocked, mold.
export function advance(m, days, ctx) {
  if (days <= 0) return;
  const { rnd, on } = ctx;
  // Mold bench.
  if (m.moldJob) {
    m.moldJob.left -= days;
    if (m.moldJob.left <= 0) {
      const { k, crew } = m.moldJob; m.molds[k] += MOLDS[k].lasts; m.moldJob = null;
      for (const s of m.crew) if (crew.includes(s.name)) { s.job = null; s.xp += 0.2; }
      on('mold', { k });
    }
  }
  // Start what can start: a free table, its crew free, its materials, its mold, a place for it at the end.
  const pending = m.line.reduce((a, o) => a + slotsOf(o.k), 0) + m.queue.filter(o => o.state === 'cast').reduce((a, o) => a + slotsOf(o.k), 0);
  m.why = {};
  for (const o of m.queue) {
    if (o.state !== 'wait') continue;
    const d = CAT[o.k];
    const why = tablesBusy(m) >= SPACE.tables ? 'table' : free(m).length < d.crew ? 'crew' : !hasMats(m, o.k) ? 'mats' : !hasMold(m, o.k) ? 'mold'
      : racksUsed(m) + d.rack > SPACE.racks ? 'racks' : !roomFor(m, o.k, pending) ? 'room' : null;
    if (why) { m.why[o.id] = why; if (why !== 'table') on('blocked', { o, why }); continue; }
    // The crew: the most experienced free students, so the big works get the best hands.
    const crew = free(m).sort((a, b) => b.xp - a.xp).slice(0, d.crew);
    crew.forEach(s => { s.job = 'cast'; });
    o.crew = crew.map(s => s.name); o.state = 'cast'; o.prog = 0;
    o.table = [0, 1].find(i => !m.queue.some(x => x.state === 'cast' && x.table === i)) ?? 0;
    for (const [x, n] of Object.entries(d.mat)) m.mats[x] -= n;
    m.molds[d.mold[0]] -= d.mold[1];
    on('start', { o });
  }
  // Pouring at the tables.
  for (const o of [...m.queue]) {
    if (o.state !== 'cast') continue;
    o.prog += days / CAT[o.k].cast;
    if (o.prog < 1) continue;
    // Out of the mold: the casting is judged now (who poured it, in what spirit), and goes to the racks.
    const nerves = ctx.tony ? 12 : 0, heat = ctx.season === 'aug' ? 5 : 0;
    const f = forecast(m, o.k, { names: o.crew, nerves, heat, noise: (rnd() - 0.5) * 2 });
    Object.assign(o, { state: 'cure', prog: 0, f });
    m.queue.splice(m.queue.indexOf(o), 1); m.line.push(o);
    for (const s of m.crew) if (o.crew.includes(s.name)) {
      s.job = null; s.xp += 0.9 * (CAT[o.k].lvl >= 2 ? 1.2 : 1);
      // The same order three times running wears on them.
      s.last = [...s.last.slice(-2), o.k]; if (s.last.length === 3 && s.last.every(k => k === o.k)) s.spirit = clamp(s.spirit - 6, 0, 100);
    }
    m.skip += [5, 20, 50, 120][['S', 'M', 'L', 'XL'].indexOf(CAT[o.k].size)];
    on('cast', { o });
  }
  // Curing and finishing.
  for (const o of [...m.line]) {
    const d = CAT[o.k];
    if (o.state === 'cure') {
      const cure = (d.cure + (ctx.season === 'nov' ? 1 : 0)) * (o.rushed ? 0.5 : 1);
      o.prog += days / cure;
      if (o.prog >= 1) { o.state = 'finish'; o.prog = 0; o.finisher = null; }
    } else if (o.state === 'finish') {
      if (!o.finisher) { const s = free(m).sort((a, b) => a.xp - b.xp)[0]; if (!s) continue; s.job = 'finish'; o.finisher = s.name; }
      o.prog += days / d.finish;
      if (o.prog < 1) continue;
      const fin = m.crew.find(s => s.name === o.finisher);
      if (fin) { fin.job = null; fin.xp += 0.4; }
      m.line.splice(m.line.indexOf(o), 1);
      const lvlF = fin ? levelOf(fin.xp) : 2, f = o.f;
      f.parts.finish = clamp(Math.round(f.parts.finish + (lvlF - 2) * 5), 5, 100);
      const base = 0.55 * f.parts.craft + 0.25 * f.parts.finish + 0.2 * (f.parts.match ?? f.parts.finish);
      let q = clamp(Math.round(base * (0.55 + 0.5 * f.parts.spirit / 100)), 0, 100);
      // Rushed racks crack, sometimes; below 25 the cast fails and the materials are lost.
      const cracked = q < 25 || (o.rushed && rnd() < 0.3);
      if (cracked) {
        for (const s of m.crew) if (o.crew.includes(s.name)) s.xp += 0.25;   // a crack still teaches a little
        on('cracked', { o, q });
        continue;
      }
      const w = work(m, o.k, o.cols, { q, parts: f.parts, crew: o.crew, made: ctx.day, place: 'review', recast: !!o.recast });
      m.works.push(w); m.reviews.push(w.id);
      on('review', { w });
    }
  }
  // Spirit drifts toward what our standing gives them; a hot August afternoon wears it down.
  for (const s of m.crew) {
    s.spirit = clamp(s.spirit + (ctx.spiritAim - s.spirit) * 0.08 * days - (ctx.season === 'aug' ? 1.5 * days : 0), 0, 100);
    if (s.away && ctx.day >= s.away) s.away = 0;
  }
}

// The class visit: who signs up follows our standing (a strong week brings level 2s).
export function signUps(m, rank, rnd) {
  const n = 1 + (rank <= 60 ? 1 : 0) + (rank <= 25 ? 1 : 0) + (rnd() < 0.3 ? 1 : 0);
  const names = ROSTER.filter(x => !m.crew.some(s => s.name === x)).slice(0, Math.min(n, SPACE.crewMax - m.crew.length));
  return names.map((name, i) => ({ name, xp: (rank <= 30 ? XP_AT[1] : 0) + rnd() * 3, spirit: 62 + rnd() * 20, want: WANTS[(m.crew.length + i) % 3], job: null, last: [], away: 0 }));
}
