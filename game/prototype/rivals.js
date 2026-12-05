// THE STUDIO: the rivalry. The other pavilions are not only cards on the map: they are rivals in a long,
// polite, passive-aggressive game of one-upmanship. Never openly hostile; always a compliment that might be
// an insult. This module is its own chunk, loaded with pavilions.js once the browser is idle, and it reaches
// the game only through the interface proto.js hands it (G). Its words are the pavilions' own (fetched one
// pavilion at a time by pavilions.js) and the game's catalogue (rv.*).
//
// 1. The spec card. Every pavilion has four stats (spectacle, theory, craft, charm, from the dossiers), a
//    school, a weakness (which of our answers lands), a record against us, and a standing with us, from
//    Nemesis to Admirer. Its weakness is hidden until a crit or a debate gives it away, or a student reads
//    its wall text. Meeting them fills the album (the pavilion map counts it).
// 2. The Debate. When a walk stops in a campo, an artist from a nearby pavilion wanders over, a crowd forms a
//    ring and Zadik and they trade three rounds. They make a claim; we answer from a hand of stances (theory,
//    deadpan, praise, and the ones the season teaches: a spritz, their own wall text, a unit, the vaporetto).
//    Each stance lands on some kinds of work and slides off others; the crowd leans one way or the other.
//    Winning wins the crowd but piques them; losing gracefully, or praising them, makes friends.
// 3. Studio visits. Now and then an artist drops in on Tesa 41: give them the tour (a debate in front of the
//    students), a tote bag (a thank-you note follows), make them carry a unit on the next walk, or have Julda
//    say we're out.
// 4. The escalator. Once we're in the race, they answer back: a counter press release on the day of ours, a
//    party on the night of ours, and walks of their own, carrying their work through the calli. If our walks
//    meet, someone has to step aside.
// 5. Opening-night dinner. The evening event is a seating plan: four pavilions, Zadik and Aram, a round table.
//    Next to a host they feel honoured; two who talk shop make friends; two who can't stand each other make
//    sparks, and the press loves sparks.
const STATS = ['spectacle', 'theory', 'craft', 'charm'];
const REL = ['nemesis', 'rival', 'polite', 'frenemy', 'admirer'];      // standing −2 … 2
const BASE = ['theory', 'deadpan', 'generous'];
const ORDER = ['theory', 'deadpan', 'generous', 'spritz', 'wall', 'unit', 'vaporetto'];
// How hard each stance lands on a pavilion with stats s = [spectacle, theory, craft, charm] (1–5).
const POWER = {
  theory: s => 14 + 5 * ((s[2] + s[3]) / 2 - 3) - 6 * (s[1] - 3),     // out-talks the makers and the charmers
  deadpan: s => 14 + 7 * (s[0] - 3) - 3 * (s[3] - 3),                  // deflates the spectacular
  generous: s => 14 + 6 * (s[1] - 3) - 4 * (s[0] - 3),                 // melts the conceptual
  spritz: s => 18 + 3 * (s[3] - 3),                                    // works on everyone, a bit
  wall: s => 12 + 5 * (s[1] - 3) + 4 * (s[0] - 3),                     // their own wall text, read back to them
  unit: s => 12 + 8 * (s[2] - 3),                                      // hand a maker a unit: they can't resist
  vaporetto: () => 6,                                                  // blame the vaporetto: their point lands softer
};
const ROUND_W = [1, 1.2, 1.4], TOUCHE = 22, WIN = 12;
const COST = { wall: 30, tote: 12, counter: 150, louder: 200 };
const NEXT = 'panama';   // next door, in Tesa 42
const PLACE = { sanMarco: 'Piazza San Marco', rialto: 'Rialto', zanipolo: 'Campo Santi Giovanni e Paolo', formosa: 'Campo Santa Maria Formosa', viaGaribaldi: 'Via Garibaldi', giardini: 'Giardini', accademia: 'Accademia', stradaNova: 'Strada Nova', santoStefano: 'Campo Santo Stefano' };

import { createCollectors } from './collectors.js';

export function createRivals(G) {
  const { t, lines, pick, rnd, clamp, A } = G;
  const S = () => G.S, PV = () => G.PV;
  const st = () => (G.S.rv ||= { p: {}, hand: [...BASE], wall: [], notes: [], invites: [], visitNext: 4, walkNext: 0, guest: null, debate: null, walks: [], extras: [], debates: 0 });
  const rec = id => st().p[id] ||= { r: 0, w: 0, l: 0, met: false, weak: false };
  const ZERO = Object.freeze({ r: 0, w: 0, l: 0, met: false, weak: false });
  const peek = id => st().p[id] || ZERO;            // reading doesn't make a record
  const nm = e => t('pav.' + e.id), col = e => e.pal?.[0] || '#e8312f', who = e => ({ name: nm(e), colour: col(e) });
  const statsOf = e => e.s || [3, 3, 3, 3];
  const q = line => t('pv.quote', { line });
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const free = () => G.cardHidden();

  function meet(e) { const r = rec(e.id); r.met = true; return r; }
  const collectors = createCollectors(G, { st, who, nm });
  // Standing with us moves one step at a time; a change of name is news.
  function shift(e, d) {
    const r = meet(e), was = r.r;
    r.r = clamp(r.r + d, -2, 2);
    if (r.r !== was) G.toast(who(e), t('rv.relNow', { rel: t('rv.rel.' + REL[r.r + 2]) }), 'ink');
  }
  function unlock(s) {
    const h = st().hand; if (h.includes(s)) return;
    h.push(s); h.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    G.toast('aram', t('rv.unlock.' + s), 'red');
  }
  const ranked = () => PV().ranked;
  // Pavilions near us in the race, the ones we'd notice.
  function nearInRace(k = 12) {
    const r = G.standing().rank, list = ranked().filter(e => !e.q);
    return list.filter((e, j) => Math.abs(j + 1 - r) <= k);
  }
  function pickRival(filter = () => true) {
    const pool = PV().index.filter(e => !e.q && filter(e));
    const foes = pool.filter(e => peek(e.id).r <= -1);
    if (foes.length && rnd() < 0.7) return pick(foes);
    const near = nearInRace().filter(filter);
    return near.length ? pick(near) : pool.length ? pick(pool) : null;
  }

  // ── 1. The spec card ──────────────────────────────────────────────────
  function statsEl(e, mini) {
    const dl = el('dl', 'spec-stats' + (mini ? ' mini' : ''));
    statsOf(e).forEach((v, k) => {
      const dd = el('dd', null, '●'.repeat(v) + '○'.repeat(5 - v)); dd.setAttribute('aria-label', `${v}/5`);
      dl.append(el('dt', null, t('rv.stat.' + STATS[k])), dd);
    });
    return dl;
  }
  function relEl(e) {
    const r = peek(e.id), box = el('div', 'rel');
    box.style.setProperty('--x', (r.r + 2) / 4 * 100 + '%');
    const bar = el('i'); bar.append(el('b'));
    box.append(el('span', null, t('rv.rel.nemesis')), bar, el('span', null, t('rv.rel.admirer')));
    const out = el('div', 'rel-wrap'); out.append(el('p', 'rel-now', t('rv.standing', { rel: t('rv.rel.' + REL[r.r + 2]) })), box);
    return out;
  }
  function card(e) {
    PV().load(e.id).then(w => {
      if (!free()) return;
      const r = peek(e.id), quiet = !!e.q, rk = G.rankOf(e);
      const spec = el('div', 'spec');
      if (w.school) { const p = el('p', 'spec-school'); p.append(el('b', null, t('rv.school') + ' '), w.school); spec.append(p); }
      spec.append(statsEl(e));
      const facts = el('dl', 'spec-facts');
      const fact = (k, v) => { if (v) facts.append(el('dt', null, t(k)), el('dd', null, v)); };
      if (!quiet) fact('rv.weakTo', r.weak ? t('rv.st.' + e.weak) : t('rv.unknown'));
      if (!quiet && e.eye && PV().byId(e.eye)) fact('rv.eye', t('pav.' + e.eye));
      if (r.w + r.l) fact('rv.record', t('rv.recordOf', { w: r.w, l: r.l }));
      if (e.id === NEXT) fact('rv.nextDoor', t('rv.nextDoorV'));
      if (facts.children.length) spec.append(facts);
      spec.append(relEl(e));
      const S0 = S(), actions = [[t('card.ok')]];
      if (!quiet && !r.weak && !st().wall.includes(e.id)) actions.push([t('rv.read', { cost: G.money(COST.wall) }), () => readWall(e), { disabled: S0.money < COST.wall }]);
      if (!st().invites.includes(e.id)) actions.push([t('rv.invite'), () => invite(e)]);
      if (e.d && peek(e.id).duel !== S0.day) actions.unshift([t(quiet ? 'rv.talkQuiet' : 'rv.talk'), () => duel(e)]);
      G.showCard({
        kicker: t('pv.kicker.' + G.VENUE[e.v]) + (rk ? ' · #' + rk : ''), title: nm(e), tone: col(e), art: PV().art(e),
        body: [['', w.title ? `«${w.title}»` + (w.who ? ' · ' + w.who : '') : w.who], ['', w.what], [t('pv.said'), w.said], [t('pv.aside'), !quiet ? w.aside : null], [t('pv.press'), w.press], [t('rv.move'), !quiet && w.crit ? q(w.crit) : null]],
        extra: spec, actions,
      });
    });
  }
  // A student goes to read their wall text (and reports back in the evening).
  function readWall(e) {
    const s = st(), who2 = pick(G.CARRIERS);
    G.tick(-COST.wall, t('rv.tickWall', { name: nm(e) }));
    s.wall.push(e.id + ':' + who2);
    G.toast('studio', t('rv.wallGone', { name: nm(e), student: who2 }), 'ink');
  }
  function invite(e) {
    const s = st(); s.invites.push(e.id); s.visitNext = Math.min(s.visitNext, S().day + 1);
    G.toast('julda', t('rv.invited', { name: nm(e) }), 'blue');
  }
  // A crit on the way: we've met; if our comeback landed, now we know their weakness.
  function crit(e, won) { const r = meet(e); if (won) r.weak = true; }

  // ── The battle of wits (duel.js, its own chunk) ───────────────────────
  // A conversation in front of their work. What it leaves behind: the room (buzz and a win or a loss on the
  // record), their regard (standing), their weakness (once you've talked, you know what lands), and, if they
  // like us enough, an introduction.
  let duels = null;
  const duelsIn = () => duels ||= import('./duel.js').then(m => m.createDuel({
    t, stage: G.stage, sound: G.sound, get PV() { return PV(); }, standing: G.standing, rankOf: G.rankOf,
    rel: id => peek(id).r, focus: () => { G.stage.querySelector('#gl')?.focus({ preventScroll: true }); G.nextCard(); },
  }));
  // Talking shop (talk.js, its own chunk): the comic-strip format, for the pavilions that have a script in
  // talks/<id>.json. The rest still have the battle of wits (duel.js). Both hand back the same result.
  let talks = null;
  const talksIn = () => talks ||= import('./talk.js').then(m => m.createTalk({
    t, stage: G.stage, sound: G.sound, lang: G.locale, team: () => (S().team ||= G.newTeam()),
    rel: id => peek(id).r, focus: () => { G.stage.querySelector('#gl')?.focus({ preventScroll: true }); G.nextCard(); },
  }));
  const scripted = new Map();
  const hasTalk = id => scripted.get(id) || scripted.set(id, fetch(new URL(`talks/${id}.json`, import.meta.url), { method: 'HEAD' }).then(r => r.ok).catch(() => false)).get(id);
  function duel(e, opts = {}) {
    G.stage.dataset.duel = 'on';      // the clock stops and cards wait from the click, not from the download
    const fail = () => { delete G.stage.dataset.duel; G.nextCard(); };
    hasTalk(e.id).then(yes => yes
      ? talksIn().catch(fail).then(T => T && T.start(e, after(e), opts))
      : duelsIn().catch(fail).then(D => D && D.start(e, 'pavilion', after(e))));
  }
  const endTalk = () => talks?.then(T => T.close());
  const after = e => res => {
      if (!res) return [];
      // A quiet visit: no contest, nobody won; they remember that you came and listened.
      if (res.quiet) {
        const r = meet(e); r.duel = S().day;
        if ((r.r ?? 0) < 1) shift(e, 1);
        return [t('talk.quiet.fx'), t('duel.fx.rel', { rel: t('rv.rel.' + REL[r.r + 2]) })];
      }
      const S0 = S(), r = meet(e), fx = [], by = res.byType, pav = nm(e);
      r.duel = S0.day; r.weak = true;
      const won = res.room === 'won', lost = res.room === 'lost';
      if (won) r.w++; else if (lost) r.l++;
      // The room: buzz, and everyone we won tells someone.
      let buzz = won ? 80 + 12 * (res.ours - res.theirs) : lost ? -30 : 20;
      S0.heard += res.ours * 8; S0.recent += res.ours * 20;
      // The influencers we won post it; the tourists we won post it too, to fewer people.
      const followers = (by.influencer || 0) * 350 + (by.tourist || 0) * 40;
      if (followers) { S0.followers = (S0.followers || 0) + followers; buzz += Math.round(followers / 50); fx.push(t('duel.fx.followers', { n: G.num(followers) })); }
      // Whoever had the camera posts the lines that landed (talk shop: Aram films everything).
      if (res.clips) { const f = res.clips * 180; S0.followers = (S0.followers || 0) + f; buzz += Math.round(f / 60); fx.push(t('duel.fx.clips', { name: res.filmer, n: res.clips, f: G.num(f) })); }
      S0.buzz = Math.max(0, S0.buzz + buzz);
      fx.unshift(t(buzz >= 0 ? 'duel.fx.buzz' : 'duel.fx.buzzDown', { n: Math.abs(buzz) }));
      // A critic we won writes it up (nobody paid for it); a collector we won asks for a card.
      if (by.critic && won) {
        fx.push(t('duel.fx.critic'));
        G.react?.('review', 2); G.queueCard({ kicker: t('duel.press.kicker'), title: t('duel.press.title'), body: t('duel.press.body', { pav }), tone: '#1d1a17', actions: [[t('card.ok'), () => { S().heard += 150; S().buzz += 60; }]] });
      }
      if (by.collector) { (st().leads ||= []).push({ id: e.id, day: S0.day }); fx.push(t('duel.fx.collector')); }
      // Their regard: one step on the standing scale either way; warm enough, an introduction.
      const step = res.regard === 'warm' ? 1 : res.regard === 'cold' ? -1 : 0;
      if (step) { shift(e, step); fx.push(t('duel.fx.rel', { rel: t('rv.rel.' + REL[r.r + 2]) })); }
      if (res.intro) { (st().intros ||= []).push({ id: e.id, who: res.intro, day: S0.day }); fx.push(t('duel.fx.intro', { who: res.intro })); }
      return fx;
  };

  // ── 2. The Debate ─────────────────────────────────────────────────────
  const panel = el('section', 'debate'); panel.hidden = true; panel.setAttribute('aria-live', 'polite');
  panel.innerHTML = '<header><div><small class="debate-kicker"></small><b class="debate-who"></b></div><ol class="debate-rounds"><li></li><li></li><li></li></ol></header><div class="debate-stats"></div><p class="debate-claim"></p><div class="debate-meter"><span class="us"></span><i><b></b></i><span class="them"></span></div><p class="debate-react"></p><div class="debate-hand"></div><i class="debate-timer"></i>';
  G.stage.append(panel);
  const P$ = c => panel.querySelector('.debate-' + c);
  P$('hand').addEventListener('click', ev => { const b = ev.target.closest('button[data-st]'); const d = st().debate; if (b && !b.disabled && d) { if (b.dataset.st === 'ok') close(d); else answer(d, b.dataset.st); } });

  function zadik() { const m = S().members.find(m => m.name === 'Zadik'); return m ? m.i : -1; }
  function startDebate(e, where, agent = -1) {
    const S0 = S(), s = st();
    const ours = G.standing().rank, theirs = G.rankOf(e) || ours;
    const d = { e, where, k: 0, c: Math.round(clamp((theirs - ours) / 4, -10, 10)), used: new Set(), t: 0, phase: 'load', words: null, agent, ring: [], marks: [] };
    s.debate = d;
    rec(e.id).last = S0.day;
    PV().load(e.id).then(w => {
      if (st().debate !== d) return;
      if (!w['claims.0']) { s.debate = null; if (d.agent >= 0 && where === 'campo') G.release(d.agent); return; }
      d.words = w; d.phase = 'arrive'; d.t = 0;
      if (where === 'campo') gather(d);
      G.toast(who(e), t(where === 'campo' ? 'rv.debate.arrive' : 'rv.tour.arrive', { name: nm(e) }), 'ink');
    });
  }
  // Their artist wanders over; the crowd makes a ring.
  function gather(d) {
    const S0 = S(), at = S0.placeAt || [S0.head.x, S0.head.y];
    const z = zadik(), zp = z >= 0 ? [A.x[z], A.y[z]] : at;
    let stand = [2 * at[0] - zp[0], 2 * at[1] - zp[1]];
    if (dist(stand, zp) < 2 || !G.walkable(stand[0] | 0, stand[1] | 0)) stand = [zp[0] + 2.2, zp[1] + 0.6];
    if (!G.walkable(stand[0] | 0, stand[1] | 0)) stand = [at[0], at[1] + 1.5];
    d.stand = stand; d.mid = [(stand[0] + zp[0]) / 2, (stand[1] + zp[1]) / 2];
    if (d.agent < 0) {
      let from = stand;
      for (let k = 0; k < 16; k++) { const a = rnd() * 6.28, p = [stand[0] + Math.cos(a) * 9, stand[1] + Math.sin(a) * 9]; if (G.walkable(p[0] | 0, p[1] | 0)) { from = p; break; } }
      d.agent = G.borrow(col(d.e));
      if (d.agent >= 0) { A.x[d.agent] = from[0]; A.y[d.agent] = from[1]; }
    }
    // Up to 40 passers-by stop and make a ring round the two of them.
    const cand = [];
    for (let i = 0; i < A.n; i++) if (A.kind[i] === 0 && A.type[i] !== 7 && dist([A.x[i], A.y[i]], d.mid) < 16) cand.push(i);
    cand.sort((a, b) => dist([A.x[a], A.y[a]], d.mid) - dist([A.x[b], A.y[b]], d.mid));
    cand.slice(0, 40).forEach((i, k) => {
      for (let tries = 0; tries < 6; tries++) {
        const a = k * 2.399 + tries * 0.4, r = 3.4 + (k % 3) * 0.9, p = [d.mid[0] + Math.cos(a) * r, d.mid[1] + Math.sin(a) * r];
        if (G.walkable(p[0] | 0, p[1] | 0)) { d.ring.push([i, p]); A.watch[i] = Math.max(A.watch[i], 4); break; }
      }
    });
  }
  function round(d) {
    d.phase = 'claim'; d.t = 0; d.limit = 30;
    const claim = d.words['claims.' + d.k];
    if (d.agent >= 0 && d.where === 'campo') G.say(d.agent, claim, 12, 'blue');
    render(d);
  }
  function answer(d, s) {
    if (d.phase !== 'claim') return;
    const S0 = S(), sts = statsOf(d.e), r = rec(d.e.id);
    d.used.add(s); d.phase = 'answer'; d.t = 0;
    let ours = POWER[s](sts), push = 12 + 4 * d.k + 2 * (sts[0] - 3);
    if (s === 'vaporetto') push *= 0.3;
    const hit = s === d.e.weak;
    if (hit) ours += TOUCHE;
    const delta = Math.round(ours * ROUND_W[d.k] - push + (rnd() - 0.5) * 12);
    d.c = clamp(d.c + delta, -60, 60); d.marks.push(delta);
    if (hit && !r.weak) { r.weak = true; d.revealed = true; }
    if (s === 'spritz') G.tick(-8, t('rv.tickSpritz'));
    const z = zadik(), say = pick(lines(BASE.includes(s) ? 'crit.say.' + s : 'rv.say.' + s));
    if (z >= 0 && d.where === 'campo') G.say(z, say, 5, 'red');
    d.said = say;
    d.react = hit ? t('rv.react.touche', { weak: t('rv.st.' + s) }) : pick(lines(delta >= 18 ? 'rv.react.good' : delta >= 4 ? 'rv.react.meh' : 'rv.react.bad'));
    G.sound.play(delta >= 4 ? 'ooh' : 'card', { gain: 0.5 });
    render(d);
    void S0;
  }
  function finish(d, broken) {
    const S0 = S(), e = d.e, r = meet(e), s = st();
    d.phase = 'end'; d.t = 0; s.debates++;
    const won = !broken && d.c >= WIN, lost = !broken && d.c <= -WIN, kind = broken ? 'broken' : won ? 'won' : lost ? 'lost' : 'draw';
    const praised = d.used.has('generous'), studio = d.where === 'studio';
    d.final = won ? d.words.concede : lost ? d.words.sniff : null;
    if (won) { r.w++; S0.buzz += (studio ? 60 : 100) + d.c * 2; S0.heard += studio ? 20 : 60; S0.recent += studio ? 60 : 200; }
    else if (lost) { r.l++; S0.buzz = Math.max(0, S0.buzz - 30); }
    else if (!broken) S0.buzz += 30;
    if (d.final && d.agent >= 0 && d.where === 'campo') G.say(d.agent, d.final, 7, 'blue');
    d.react = t('rv.end.' + kind, { name: nm(e) });
    // Winning piques them, unless we praised them on the way; losing gracefully, or praising, makes friends.
    if (!broken) shift(e, won ? (praised ? 0 : -1) : lost ? 1 : praised ? 1 : 0);
    if (d.final) G.toast(who(e), t(won ? 'rv.won' : 'rv.lost', { line: d.final }), 'ink');
    // The crowd that watched us win tells people.
    if (won) for (const [i] of d.ring) if (rnd() < 0.4) { A.op[i] = 3; A.tgt[i] = 'tesa41'; }
    if (s.debates === 1) unlock('spritz');
    if (lost) unlock('vaporetto');
    render(d);
  }
  function close(d) {
    const s = st(); if (s.debate !== d) return;
    if (d.phase !== 'end') finish(d, true);
    s.debate = null; panel.hidden = true; G.stage.dataset.debate = '';
    for (const [i] of d.ring) A.watch[i] = Math.min(A.watch[i], 2);
    if (d.agent >= 0) s.extras.push({ i: d.agent, t: 6, away: d.where === 'campo' });
  }
  function render(d) {
    panel.hidden = false; G.stage.dataset.debate = 'on';
    panel.style.setProperty('--c', col(d.e));
    const studio = d.where === 'studio';
    P$('kicker').textContent = t(studio ? 'rv.tour.kicker' : 'rv.debate.kicker');
    P$('who').textContent = nm(d.e);
    P$('stats').replaceChildren(statsEl(d.e, true));
    [...P$('rounds').children].forEach((li, k) => { li.className = k < d.marks.length ? (d.marks[k] >= 4 ? 'won' : 'lost') : k === d.k && d.phase !== 'end' ? 'now' : ''; });
    P$('claim').textContent = d.phase === 'end' ? (d.final ? q(d.final) : '') : q(d.words['claims.' + d.k]);
    P$('claim').hidden = d.phase === 'end' && !d.final;
    const m = P$('meter'); m.style.setProperty('--x', (d.c + 60) / 120 * 100 + '%');
    m.querySelector('.us').textContent = t('rv.debate.us'); m.querySelector('.them').textContent = nm(d.e);
    P$('react').textContent = d.phase === 'claim' ? (d.k ? d.react : t(studio ? 'rv.tour.hint' : 'rv.debate.hint')) : d.phase === 'answer' ? `${d.said} ${d.react}` : d.react;
    const hand = P$('hand'), r = peek(d.e.id);
    if (d.phase === 'end') {
      const b = el('button', 'primary', t('card.ok')); b.type = 'button'; b.dataset.st = 'ok'; hand.replaceChildren(b);
    } else {
      hand.replaceChildren(...st().hand.map(s => {
        const b = el('button'); b.type = 'button'; b.dataset.st = s;
        b.append(el('b', null, t('rv.st.' + s) + (r.weak && d.e.weak === s ? ' ★' : '')), el('small', null, t('rv.st.' + s + '.sub')));
        b.disabled = d.used.has(s) || d.phase !== 'claim';
        return b;
      }));
    }
    const tm = P$('timer'); tm.style.animation = 'none'; void tm.offsetWidth;
    tm.style.animation = d.phase === 'claim' ? `debate-timer ${d.limit}s linear forwards` : 'none';
    if (d.phase === 'claim') hand.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
  }
  // Real-time pacing of the panel (a card on screen holds it).
  function frame(dt, carded) {
    const d = st().debate; if (!d || carded) return;
    d.t += dt;
    if (d.phase === 'arrive' && d.t > (d.where === 'campo' ? 3 : 0.6)) round(d);
    else if (d.phase === 'claim' && d.t > d.limit) answer(d, ['deadpan', ...st().hand].find(s => !d.used.has(s)));
    else if (d.phase === 'answer' && d.t > 3.2) { if (++d.k < 3) round(d); else finish(d); }
    else if (d.phase === 'end' && d.t > 12) close(d);
  }
  const holds = () => { const d = st().debate; return !!d && d.where === 'campo' && d.phase !== 'end'; };
  function debater(at) {
    const S0 = S(), day = S0.day, fresh = e => !e.q && (peek(e.id).last ?? -99) < day - 6;
    const near = PV().all.filter(e => fresh(e) && dist(e.at, at) < 45).sort((a, b) => dist(a.at, at) - dist(b.at, at));
    if (near.length) return near[0];
    return pickRival(fresh);
  }

  // ── 3. Studio visits ──────────────────────────────────────────────────
  function visitor(e) {
    const s = st(), [dx, dy] = G.M.pois.tesa41, i = G.borrow(col(e));
    if (i < 0) return -1;
    A.x[i] = dx + 1.8; A.y[i] = dy + 1.4; A.ang[i] = -Math.PI / 2;
    s.extras.push({ i, t: 45 });
    return i;
  }
  function visit() {
    const s = st(), pv = PV();
    let e = null;
    while (s.invites.length && !e) e = pv.byId(s.invites.shift());
    if (!e) {
      const pool = pv.index.filter(x => (peek(x.id).seen ?? -99) < S().day - 20), r = G.standing().rank;
      const wt = x => (peek(x.id).met ? 2 : 1) * (x.r != null && Math.abs(x.r + 1 - r) < 15 ? 2 : 1) * (x.q ? 0.3 : 1) * (x.id === 'russia' ? 0 : 1);
      let sum = pool.reduce((a, x) => a + wt(x), 0), k = rnd() * sum;
      for (const x of pool) if ((k -= wt(x)) <= 0) { e = x; break; }
    }
    if (!e) return;
    rec(e.id).seen = S().day;
    pv.load(e.id).then(w => {
      if (!w.visit) return;
      const i = visitor(e);
      if (i >= 0) G.say(i, w.visit, 10, 'blue');
      G.toast('julda', t('rv.visit.door', { name: nm(e) }), 'blue');
      const g = s.guest, quiet = !!e.q, have = S().units;
      G.queueCard({
        kicker: (G.react?.('rival', 1), t('rv.visit.kicker')), title: q(w.visit), tone: col(e), art: pv.art(e), menu: true,
        body: t(quiet ? 'rv.visit.bodyQuiet' : 'rv.visit.body', { name: nm(e) }), extra: relEl(e),
        actions: [
          [t('rv.visit.tour'), () => quiet ? kindTour(e, w) : startDebate(e, 'studio', i), { sub: t(quiet ? 'rv.visit.tourQuietSub' : 'rv.visit.tourSub') }],
          [t('rv.visit.tote', { cost: G.money(COST.tote) }), () => tote(e), { sub: t('rv.visit.toteSub') }],
          ...(quiet ? [] : [[t('rv.visit.carry'), () => { s.guest = e.id; meet(e); G.toast('julda', t('rv.visit.carryYes', { name: nm(e) }), 'blue'); }, { sub: g ? t('rv.visit.carryTaken', { name: t('pav.' + g) }) : t('rv.visit.carrySub'), disabled: !!g || have < 1 }]]),
          [t('rv.visit.out'), () => { shift(e, -1); G.toast('julda', t('rv.visit.outSaid', { name: nm(e) }), 'blue'); }, { sub: t('rv.visit.outSub') }],
        ],
      });
    });
  }
  function kindTour(e, w) { shift(e, 1); S().buzz += 20; if (w.thanks) G.toast(who(e), q(w.thanks), 'ink'); }
  function tote(e) {
    const s = st(); G.tick(-COST.tote, t('rv.tickTote', { name: nm(e) })); shift(e, 1);
    s.notes.push({ id: e.id, day: S().day + 1 });
  }

  // ── Next door ─────────────────────────────────────────────────────────
  // Panama's pavilion is in Tesa 42, through our north wall: the only other pavilion inside the Navy's walls. One walk
  // brings visitors to both doors, so while we're on good terms some of theirs come on to us (day()). Now and then
  // something comes up between the two halls, and how we answer moves the standing: their twenty-metre hammock down
  // at one end, our plaster dust on their indigo, the Navy shutting the Celestia gate early, a sign at that gate.
  const NB_COST = { curtain: 80, sign: 120, ownSign: 150 };
  const NB = {
    hammock: [['yes', 1, () => { S().buzz += 15; }], ['ladder', 0, null], ['no', -1, null]],
    dust: [['curtain', 1, () => G.tick(-NB_COST.curtain, t('rv.nb.tick.curtain')), NB_COST.curtain], ['sweep', 1, () => { S().buzz += 5; }], ['shrug', -1, null]],
    gate: [['together', 1, () => { const n = 10 + ((rnd() * 10) | 0); S().visits += n; S().buzz += n; }], ['ours', -1, () => { S().buzz += 10; }]],
    sign: [['split', 1, () => { G.tick(-NB_COST.sign, t('rv.nb.tick.sign')); st().sign = { until: S().day + 10, own: false }; }, NB_COST.sign],
      ['own', -1, () => { G.tick(-NB_COST.ownSign, t('rv.nb.tick.sign')); st().sign = { until: S().day + 10, own: true }; S().buzz += 40; }, NB_COST.ownSign], ['no', 0, null]],
  };
  function neighbour() {
    const e = PV().byId(NEXT); if (!e) return;
    const s = st(), keys = Object.keys(NB), k = keys[(s.nbI = (s.nbI ?? ((rnd() * keys.length) | 0)) + 1) % keys.length];
    meet(e);
    G.queueCard({
      kicker: t('rv.nb.kicker'), title: t(`rv.nb.${k}.title`), tone: col(e), art: PV().art(e), menu: true,
      body: t(`rv.nb.${k}.body`), extra: relEl(e),
      actions: NB[k].map(([o, d, fx, cost]) => [t(`rv.nb.${k}.${o}`, cost ? { cost: G.money(cost) } : {}),
        () => { fx?.(); if (d) shift(e, d); G.toast('julda', t(`rv.nb.${k}.${o}Said`), 'blue'); },
        { sub: t(`rv.nb.${k}.${o}Sub`), disabled: !!cost && S().money < cost }]),
    });
  }

  // ── 4. The escalator ──────────────────────────────────────────────────
  const escalating = () => { const S0 = S(); return S0.walks >= 3 || G.standing().rank <= 50; };
  function press() {
    const S0 = S(); S0.pressK = 1;
    if (S0.day < 5 || rnd() > 0.35 + 0.12 * Object.values(st().p).filter(r => r.r <= -1).length) return;
    const above = G.standing().above, e0 = above >= 0 && above < ranked().length ? ranked()[above] : null;
    const e = e0 && !e0.q && rnd() < 0.5 ? e0 : pickRival();
    if (!e) return;
    PV().load(e.id).then(w => {
      if (!w.counter) return;
      meet(e);
      const r = rec(e.id);
      G.queueCard({
        kicker: t('rv.counter.kicker', { name: nm(e) }), title: w.counter, tone: col(e), art: PV().art(e), menu: true,
        body: t('rv.counter.body', { name: nm(e) }),
        actions: [
          [t('rv.counter.rise'), () => { S0.pressK = 0.6; }, { sub: t('rv.counter.riseSub') }],
          [t('rv.counter.counter', { cost: G.money(COST.counter) }), () => { G.tick(-COST.counter, t('rv.tickCounter')); S0.pressK = 1.25; S0.buzz += 40; shift(e, -1); }, { sub: t('rv.counter.counterSub'), disabled: S0.money < COST.counter }],
          [t('rv.counter.joint'), () => { S0.pressK = 1.1; shift(e, 1); }, { sub: r.r >= 1 ? t('rv.counter.jointSub') : t('rv.needFrenemy'), disabled: r.r < 1 }],
        ],
      });
    });
  }
  // Their own walks: four or five of them, carrying their work in their colours.
  function spawnWalk(destKey) {
    const S0 = S(), pv = PV();
    const e = pickRival(x => !!x.at && !st().walks.some(w => w.e === x));
    if (!e) return;
    const dests = Object.keys(PLACE).filter(k => G.fields[k] && G.M.pois[k] && dist(G.M.pois[k], e.at) > 40);
    const dest = destKey && G.fields[destKey] ? destKey : dests.length ? pick(dests) : null;
    if (!dest) return;
    const ids = [];
    for (let k = 0; k < 5; k++) { const i = G.borrow(e.pal[k % e.pal.length] || col(e)); if (i < 0) break; A.x[i] = e.at[0] + (rnd() - 0.5); A.y[i] = e.at[1] + (rnd() - 0.5); A.spd[i] = 0.85; ids.push(i); if (k) A.carry[i] = e.pal[(k + 1) % e.pal.length] || col(e); }
    if (ids.length < 3) { ids.forEach(G.release); return; }
    const rw = { e, ids, dest, state: 'walk', t: 0, sayT: 4, trail: [[A.x[ids[0]], A.y[ids[0]], 0]], line: null };
    st().walks.push(rw); meet(e);
    pv.load(e.id).then(w => { rw.line = w.walk || null; G.toast(who(e), t('rv.walk.out', { dest: PLACE[dest] || dest }) + (w.walk ? ' ' + q(w.walk) : ''), 'ink'); });
    void S0;
  }
  function walkSim(rw, dt) {
    rw.t += dt;
    const L = rw.ids[0];
    if (rw.state === 'walk') {
      const F = G.fields[rw.dest]; if (!F) return;
      const left = G.stepToward(L, F, dt, 0.85), last = rw.trail[rw.trail.length - 1];
      if (Math.hypot(A.x[L] - last[0], A.y[L] - last[1]) > 0.15) { rw.trail.push([A.x[L], A.y[L], A.ang[L]]); if (rw.trail.length > 200) rw.trail.shift(); }
      rw.ids.forEach((i, k) => { if (!k) return; const p = rw.trail[Math.max(0, rw.trail.length - 1 - k * 5)]; A.x[i] = p[0] + Math.cos(k) * 0.25; A.y[i] = p[1] + Math.sin(k) * 0.25; A.ang[i] = p[2]; });
      if (rw.line && rw.t > rw.sayT) { G.say(L, rw.line, 5, 'blue'); rw.sayT = rw.t + 16; }
      if (left < 14) { rw.state = 'show'; rw.t = 0; rw.at = [A.x[L], A.y[L]]; }
    } else if (rw.state === 'show') {
      rw.ids.forEach((i, k) => { const a = k / rw.ids.length * 6.28, p = [rw.at[0] + Math.cos(a) * 1.3, rw.at[1] + Math.sin(a) * 1.3]; G.moveTo(i, p[0], p[1], dt, 0.8); });
      if (rw.t > 22) endRivalWalk(rw);
    }
  }
  function endRivalWalk(rw, quietly) {
    const s = st(); s.walks = s.walks.filter(w => w !== rw);
    rw.ids.forEach(G.release);
    if (quietly) return;
    const r = peek(rw.e.id), n = 60 + ((rnd() * 240) | 0);
    if (r.r >= 1) { S().buzz += 15; G.toast(who(rw.e), t('rv.walk.doneNice', { dest: PLACE[rw.dest] || rw.dest, n }), 'ink'); }
    else { S().buzz = Math.max(0, S().buzz - 30); G.toast(who(rw.e), t('rv.walk.done', { dest: PLACE[rw.dest] || rw.dest, n }), 'ink'); }
  }
  // Our walk meets theirs: who steps aside?
  function standoff(rw) {
    const e = rw.e, r = peek(e.id), S0 = S();
    PV().load(e.id).then(w => {
      if (!S0.walk || !st().walks.includes(rw)) return;
      G.queueCard({
        kicker: t('rv.stand.kicker'), title: w.standoff ? q(w.standoff) : nm(e), tone: col(e), art: PV().art(e), menu: true, timeout: 12,
        body: t('rv.stand.body', { name: nm(e) }),
        actions: [
          [t('rv.stand.aside'), () => { shift(e, 1); S0.buzz += 10; G.toast('aram', t('rv.stand.asideSaid', { name: nm(e) }), 'ink'); }, { sub: t('rv.stand.asideSub') }],
          [t('rv.stand.hold'), () => {
            const P = G.PRESETS[G.preset], ours = P.n * 4 + S0.crowd + rnd() * 12, theirs = 20 + statsOf(e)[0] * 6 + rnd() * 12;
            if (ours >= theirs) { S0.buzz += 80; shift(e, -1); G.toast(who(e), t('rv.stand.holdWon', { name: nm(e) }), 'ink'); endRivalWalk(rw, true); }
            else { S0.buzz = Math.max(0, S0.buzz - 20); G.toast(who(e), t('rv.stand.holdLost', { name: nm(e) }), 'ink'); }
          }, { sub: t('rv.stand.holdSub') }],
          [t('rv.stand.merge'), () => merge(rw), { sub: r.r >= 1 ? t('rv.stand.mergeSub') : t('rv.needFrenemy'), disabled: r.r < 1 }],
        ],
      });
    });
  }
  function merge(rw) {
    const S0 = S(), back = S0.members.reduce((a, m) => Math.max(a, m.d), 0);
    rw.state = 'merged';
    rw.ids.forEach((i, k) => S0.members.push({ i, d: back + 6 + k * 3, lat: k % 2 ? 0.6 : -0.6, carry: false, name: k ? null : nm(rw.e) }));
    S0.buzz += 120; shift(rw.e, 1);
    G.toast(who(rw.e), t('rv.stand.merged', { name: nm(rw.e) }), 'ink');
  }

  // ── 5. Opening-night dinner ───────────────────────────────────────────
  function evening(apply) {
    const S0 = S(), foes = Object.values(st().p).filter(r => r.r <= -1).length;
    const e = S0.day > 10 && rnd() < 0.3 + 0.1 * foes ? pickRival() : null;
    if (!e) return dinner(1, apply);
    const r = rec(e.id);
    meet(e);
    G.queueCard({
      kicker: t('rv.clash.kicker'), title: t('rv.clash.title', { name: nm(e) }), tone: col(e), art: PV().art(e), menu: true,
      body: t('rv.clash.body', { name: nm(e) }),
      actions: [
        [t('rv.clash.louder', { cost: G.money(COST.louder) }), () => { G.tick(-COST.louder, t('rv.tickLouder')); shift(e, -1); dinner(1, apply); }, { sub: t('rv.clash.louderSub'), disabled: S0.money < COST.louder }],
        [t('rv.clash.theirs'), () => { shift(e, 1); dinner(0.6, apply); }, { sub: t('rv.clash.theirsSub') }],
        [t('rv.clash.merge'), () => { shift(e, 1); dinner(1.5, apply); }, { sub: r.r >= 1 ? t('rv.clash.mergeSub') : t('rv.needFrenemy'), disabled: r.r < 1 }],
      ],
    });
  }
  const DOM = s => s.indexOf(Math.max(...s));
  function pairKind(a, b) {
    if (a.host && b.host) return 'huddle';
    if (a.host || b.host) return 'honour';
    if (a.e.eye === b.e.id || b.e.eye === a.e.id) return 'spark';
    const da = DOM(statsOf(a.e)), db = DOM(statsOf(b.e));
    if (da === db) return 'shop';
    const pair = [da, db].sort().join('');
    return pair === '01' || pair === '12' ? 'spark' : 'polite';
  }
  const PAIR = { spark: 70, shop: 20, honour: 25, polite: 10, huddle: -30 };
  function dinner(k, apply) {
    const pv = PV(), met = pv.index.filter(e => peek(e.id).met && e.id !== 'russia');
    const pool = [...met].sort(() => rnd() - 0.5).slice(0, 4);
    for (const e of nearInRace(20).sort(() => rnd() - 0.5)) { if (pool.length >= 4) break; if (!pool.includes(e)) pool.push(e); }
    if (pool.length < 4) { apply(k); return; }
    Promise.all(pool.map(e => pv.load(e.id))).then(ws => {
      const guests = [{ host: 'zadik' }, ...pool.map((e, j) => ({ e, w: ws[j] })), { host: 'aram' }];
      // Seated as they arrived: Zadik and Aram side by side, which is the first thing to fix.
      const seats = [guests[0], guests[5], guests[1], guests[2], guests[3], guests[4]];
      let sel = -1;
      const box = el('div', 'seating'), board = el('div', 'seat-board'), sum = el('p', 'seat-sum'), list = el('ul', 'seat-pairs');
      board.append(el('div', 'seat-table'));
      box.append(el('p', 'seat-hint', t('rv.dinner.hint')), board, sum, list);
      const label = g => g.host ? t('who.' + g.host) : nm(g.e), gc = g => g.host ? '#e8312f' : col(g.e);
      const pairs = () => seats.map((g, j) => ({ a: g, b: seats[(j + 1) % 6], kind: pairKind(g, seats[(j + 1) % 6]) }));
      function draw() {
        board.querySelectorAll('.seat').forEach(n => n.remove());
        seats.forEach((g, j) => {
          const b = el('button', 'seat'); b.type = 'button'; b.dataset.j = j;
          const a = -Math.PI / 2 + j / 6 * Math.PI * 2;
          b.style.left = 50 + Math.cos(a) * 38 + '%'; b.style.top = 50 + Math.sin(a) * 36 + '%'; b.style.setProperty('--c', gc(g));
          b.setAttribute('aria-pressed', String(sel === j));
          b.append(el('i'), el('span', null, label(g)));
          board.append(b);
        });
        const ps = pairs(), n = kk => ps.filter(p => p.kind === kk).length;
        sum.textContent = t('rv.dinner.sum', { spark: n('spark'), honour: n('honour'), shop: n('shop') });
        list.replaceChildren(...ps.filter(p => p.kind !== 'polite').map(p => el('li', p.kind, t('rv.pair.' + p.kind, { a: label(p.a), b: label(p.b) }))));
      }
      board.addEventListener('click', ev => {
        const b = ev.target.closest('.seat'); if (!b) return;
        const j = +b.dataset.j;
        if (sel < 0) sel = j; else { if (sel !== j) [seats[sel], seats[j]] = [seats[j], seats[sel]]; sel = -1; }
        draw();
      });
      draw();
      G.showCard({
        kicker: t('rv.dinner.kicker'), title: t('rv.dinner.title'), tone: '#e8312f', extra: box, body: t('rv.dinner.body'),
        actions: [[t('rv.dinner.serve'), () => serve(pairs(), k, apply)]],
      });
    });
  }
  function serve(ps, k, apply) {
    const honoured = new Set(), out = [];
    let buzz = 150;
    for (const p of ps) {
      buzz += PAIR[p.kind];
      if (p.kind === 'honour') { const g = p.a.host ? p.b : p.a; if (!honoured.has(g.e)) { honoured.add(g.e); shift(g.e, 1); } }
      if (p.kind === 'shop') { shift(p.a.e, 1); shift(p.b.e, 1); }
      if (p.kind === 'spark') { shift(p.a.e, -1); shift(p.b.e, -1); }
      if (p.kind !== 'polite') out.push(p);
    }
    apply(k, buzz);
    const toasts = ps.filter(p => !p.a.host && p.a.w?.toast).map(p => p.a).slice(0, 3);
    toasts.forEach((g, j) => setTimeout(() => G.toast(who(g.e), q(g.w.toast), 'ink'), 900 + j * 2200));
    const label = g => g.host ? t('who.' + g.host) : nm(g.e);
    G.queueCard({
      kicker: t('rv.dinner.kicker'), title: t('rv.dinner.after', { n: G.num(Math.round(buzz * k)) }), tone: '#e8312f',
      body: out.length ? out.map(p => ['', t('rv.after.' + p.kind, { a: label(p.a), b: label(p.b) })]) : t('rv.after.none'),
      actions: [[t('card.ok')]],
    });
  }

  // ── The game's hooks ──────────────────────────────────────────────────
  function sim(dt) {
    const S0 = S(), s = st(); if (!PV()) return;
    const h = S0.head, w = S0.walk, d = s.debate;
    // A debate at a showing.
    if (w && h.state === 'show' && !d && !w.debated && h.t > 2 && S0.placeAt && free()) {
      w.debated = true;
      if (S0.walks < 2 || rnd() < 0.7) { const e = debater(S0.placeAt); if (e) startDebate(e, 'campo'); }
    }
    if (d && d.where === 'campo') {
      if (!S0.walk || (h.state !== 'show' && d.phase !== 'end')) { if (S0.walk) G.toast('aram', t('rv.debate.brokenUp'), 'ink'); close(d); }
      else {
        if (d.agent >= 0 && d.stand) { G.moveTo(d.agent, d.stand[0], d.stand[1], dt, 1.1); const z = zadik(); if (z >= 0 && dist([A.x[d.agent], A.y[d.agent]], d.stand) < 0.5) A.ang[d.agent] = Math.atan2(A.y[z] - A.y[d.agent], A.x[z] - A.x[d.agent]); }
        for (const [i, p] of d.ring) { A.watch[i] = Math.max(A.watch[i], 3); G.moveTo(i, p[0], p[1], dt, 1); if (d.mid) A.ang[i] = Math.atan2(d.mid[1] - A.y[i], d.mid[0] - A.x[i]); }
      }
    }
    // The ones who are leaving: a visitor at the door, an artist after a debate.
    for (const x of [...s.extras]) {
      x.t -= dt;
      if (x.away && A.kind[x.i] === 4) A.x[x.i] += dt * 1.2;
      if (x.t <= 0) { G.release(x.i); s.extras.splice(s.extras.indexOf(x), 1); }
    }
    // The guest carrying one of our units says so, now and then.
    if (w && s.guestAgent >= 0 && s.guestLine && rnd() < dt * 0.05 && !A.bub[s.guestAgent]) G.say(s.guestAgent, s.guestLine, 4, 'blue');
    // Studio visits, between walks, in working hours.
    if (!w && !d && S0.day >= s.visitNext && S0.clock > 600 && S0.clock < 1020 && S0.taxi.state === 'none' && free()) { s.visitNext = S0.day + 6 + ((rnd() * 5) | 0); visit(); }
    // Next door, about once a week, in working hours (not the same day as a visit).
    else if (!w && !d && S0.day >= (s.nbNext ??= 3) && S0.clock > 660 && S0.clock < 990 && free()) { s.nbNext = S0.day + 6 + ((rnd() * 4) | 0); neighbour(); }
    // Their walks.
    if (escalating() && !s.walks.length && S0.day >= s.walkNext && free()) { s.walkNext = S0.day + 4 + ((rnd() * 5) | 0); spawnWalk(w && rnd() < 0.6 ? w.dk : null); }
    for (const rw of [...s.walks]) if (rw.state !== 'merged') walkSim(rw, dt);
    if (w && !d && free()) for (const rw of s.walks) {
      if (rw.faced || rw.state === 'merged') continue;
      const L = rw.ids[0];
      if (Math.hypot(A.x[L] - h.x, A.y[L] - h.y) < 6 && (h.state === 'walk' || h.state === 'show')) { rw.faced = true; standoff(rw); break; }
    }
  }
  // The guest who said they'd carry: on the walk, in their colour, with a unit of ours.
  function walkStart(add) {
    const s = st(), S0 = S(); s.guestAgent = -1;
    if (!s.guest) return;
    const e = PV().byId(s.guest); if (!e) { s.guest = null; return; }
    const [dx, dy] = G.M.pois.tesa41, i = add(e);
    const carry = !G.PRESETS[G.preset].cross;
    S0.members.push({ i, d: 9, lat: 0.85, carry, color: G.pick(['#e8312f', '#0078bf', '#ffe800', '#00a99d', '#ff48b0']), size: 0.56, name: nm(e) });
    s.guestAgent = i; s.guestOf = e.id; s.guestLine = null;
    PV().load(e.id).then(w => { s.guestLine = w.carry || null; if (w.carry) G.say(i, w.carry, 5, 'blue'); });
    void dx; void dy;
  }
  function walkEnd() {
    const s = st(), S0 = S();
    for (const rw of [...s.walks]) if (rw.state === 'merged') endRivalWalk(rw, true);
    if (s.guestOf) {
      const e = PV().byId(s.guestOf);
      if (e) { S0.heard += 80; S0.buzz += 60; shift(e, 1); G.toast(who(e), t('rv.carried', { name: nm(e) }), 'ink'); }
      s.guest = null; s.guestOf = null; s.guestAgent = -1;
      unlock('unit');
    }
    if (S0.walks >= 3) unlock('unit');
  }
  // The end of a studio day: wall texts read, thank-you notes, what friends and enemies did.
  function day() {
    const S0 = S(), s = st(), pv = PV(); if (!pv) return;
    collectors.day();
    for (const x of s.wall.splice(0)) {
      const [id, student] = x.split(':'), e = pv.byId(id); if (!e) continue;
      meet(e).weak = true;
      G.toast({ name: student, colour: '#1d1a17' }, t('rv.wallBack', { name: nm(e), weak: t('rv.st.' + e.weak) }), 'ink');
      unlock('wall');
    }
    for (const n of s.notes.filter(n => n.day <= S0.day)) {
      s.notes.splice(s.notes.indexOf(n), 1);
      const e = pv.byId(n.id); if (e) pv.load(e.id).then(w => { if (w.thanks) G.toast(who(e), t('rv.note', { line: w.thanks }), 'ink'); });
    }
    const said = [];
    // Next door: the walk brings visitors to both doors; while we're on good terms some of Panama's come on to us
    // (more with the shared sign up at the Celestia gate); fall out badly and their invigilator walks them back out.
    const nb = pv.byId(NEXT);
    if (nb) {
      const r = peek(NEXT).r, sign = s.sign && s.sign.until >= S0.day ? s.sign : null;
      if (sign?.own) S0.visits += 6;
      if (r >= 0) { const n = 3 + 3 * r + ((rnd() * 4) | 0) + (sign && !sign.own ? 4 : 0); S0.visits += n; if (rnd() < 0.2) said.push([nb, t('rv.nb.shared', { n })]); }
      else if (r <= -2 && rnd() < 0.2) { S0.recent *= 0.9; said.push([nb, t('rv.nb.cold')]); }
    }
    for (const [id, r] of Object.entries(s.p)) {
      const e = pv.byId(id); if (!e || e.q || id === NEXT) continue;
      if (r.r >= 2 && rnd() < 0.25) { const n = 15 + ((rnd() * 20) | 0); S0.visits += n; S0.buzz += n; said.push([e, t('rv.sends', { n })]); }
      else if (r.r === 1 && rnd() < 0.1) { const n = 5 + ((rnd() * 8) | 0); S0.visits += n; S0.buzz += n; said.push([e, t('rv.sendsFew', { n })]); }
      else if (r.r <= -2 && rnd() < 0.15) { S0.recent *= 0.85; said.push([e, t('rv.poach')]); }
    }
    if (said.length) { const [e, text] = pick(said); G.toast(who(e), text, 'ink'); }
  }
  // populate() rebuilt the people: everyone we had borrowed is gone.
  function reset() {
    const s = G.S?.rv; if (!s) return;
    if (s.debate) { s.debate = null; panel.hidden = true; G.stage.dataset.debate = ''; }
    s.walks = []; s.extras = []; s.guestAgent = -1;
  }

  return {
    card, crit, sim, frame, holds, walkStart, walkEnd, day, press, evening, reset,
    met: id => !!G.S?.rv?.p[id]?.met,
    metCount: () => Object.values(G.S?.rv?.p || {}).filter(r => r.met).length,
    rel: id => G.S?.rv?.p[id]?.r ?? 0,
    debate: (id, where = 'campo') => { const e = PV().byId(id); if (e) startDebate(e, where); },
    duel: (id, opts) => { const e = PV().byId(id); if (e) duel(e, opts); },
    endTalk,
    collectors,
    visit, spawnWalk, neighbour, get state() { return st(); },
  };
}
