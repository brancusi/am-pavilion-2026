// THE STUDIO: the battle of wits. Zadik and another pavilion's artist argue outside their pavilion, in front
// of a paper-cutout scene of their work (scenes/<id>.svg), and a crowd of twelve visitors decides who won.
// Its own chunk, loaded by rivals.js when a duel starts. The rules are in duel-rules.js (shared with the
// balance simulator); the shape of each duel in duels/<id>.json; the words in the pavilion's catalogue.
//
// The crowd is the gauge: every visitor leans our way, theirs, or neither, and shows it (their colour, and a
// thought bubble when a line lands). Tourists, influencers, critics, students, a collector, a curator: each
// reply plays to some of them, so reading the crowd is the game. Their regard (cold … warm) is the other
// meter: the sharp line wins the crowd and costs the friendship. Take too long and the crowd drifts off.
import { crowdOf, apply, drift, count, variantOf, verdict } from './duel-rules.js';

const TACTICS = ['flatter', 'deadpan', 'ask', 'quip', 'counter', 'elevate', 'backhand', 'deflect', 'namedrop', 'confess', 'press'];
const STAMP = typeof __TSG_I18N__ !== 'undefined' ? '?v=' + __TSG_I18N__ : '';
const RESTLESS = 7;   // seconds before the first visitor wanders off, and between the next ones
const SKIN = ['#f1c9a5', '#c99a76', '#8a5a3c', '#e9c6a2', '#b07c56', '#f3d2b3'];

export function createDuel(G) {
  const { t } = G;
  const q = line => t('pv.quote', { line });
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = el('section', 'duel'); box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'duel-who');
  box.innerHTML = `<div class="duel-card">
    <div class="duel-scene"><div class="duel-art"></div><div class="duel-crowd"></div><div class="duel-figs"><span class="duel-fig us"><i></i><b></b></span><span class="duel-fig them"><i></i><b></b></span></div></div>
    <header class="duel-head"><div><small class="duel-kicker"></small><b id="duel-who" class="duel-who"></b></div><ol class="duel-beats"></ol></header>
    <div class="duel-meters">
      <div class="duel-m rapport"><span class="l"></span><i><b></b></i><span class="r"></span></div>
      <div class="duel-m room"><span class="l"></span><i><b class="us"></b><b class="open"></b><b class="them"></b></i><span class="r"></span></div>
    </div>
    <div class="duel-talk" aria-live="polite"><p class="duel-they"></p><p class="duel-tell"></p><p class="duel-us"></p><p class="duel-react"></p></div>
    <div class="duel-hand"></div>
  </div>`;
  G.stage.append(box);
  const $ = c => box.querySelector('.duel-' + c);
  const cache = new Map();
  const get = (path, as) => cache.get(path) || cache.set(path, fetch(new URL(path + STAMP, import.meta.url)).then(r => r.ok ? r[as]() : null).catch(() => null)).get(path);
  let D = null;   // the duel on now

  function start(e, where, done) {
    if (D) return;
    const fail = () => { D = null; delete G.stage.dataset.duel; done(null); G.focus?.(); };
    const ours = G.standing().rank, theirs = G.rankOf(e) || ours;
    D = { e, where, done, k: 0, w: null, shape: null, state: null, timers: [], restless: null, log: [] };
    const d = D;
    Promise.all([G.PV.load(e.id), get(`duels/${e.id}.json`, 'json'), get(`scenes/${e.id}.svg`, 'text')]).catch(() => [{}, null, '']).then(([w, shape, svg]) => {
      if (D !== d) return;
      if (!shape || !w?.['duel.0.even.they']) { fail(); return; }
      d.w = w; d.shape = shape;
      d.state = { crowd: crowdOf(shape.crowd, theirs - ours), r: G.rel(e.id) };
      $('art').innerHTML = svg || '';
      $('kicker').textContent = w['duel.where'] || t('duel.kicker');
      $('who').textContent = t('pav.' + e.id);
      box.style.setProperty('--them', e.pal[0] || '#2d5287');
      box.querySelector('.duel-fig.us b').textContent = 'Zadik';
      box.querySelector('.duel-fig.them b').textContent = t('pav.' + e.id);
      $('beats').innerHTML = shape.stages.map(() => '<li></li>').join('');
      const m = box.querySelectorAll('.duel-m');
      m[0].querySelector('.l').textContent = t('duel.cold'); m[0].querySelector('.r').textContent = t('duel.warm');
      m[0].setAttribute('aria-label', t('duel.rapport')); m[1].setAttribute('aria-label', t('duel.room'));
      crowdEls();
      meters(true);
      box.hidden = false; G.stage.dataset.duel = 'on';
      beat();
    });
  }
  // Pauses for drama shrink under reduced motion; the crowd's patience (fixed) doesn't.
  const later = (f, s, fixed) => { const d = D; D.timers.push(setTimeout(() => { if (D === d) f(); }, (reduce && !fixed ? Math.min(s, 0.2) : s) * 1000)); };
  const clearTimers = () => { for (const id of D.timers) clearTimeout(id); D.timers = []; clearInterval(D.restless); D.restless = null; };

  // ── The crowd ──
  // Two loose rows between Zadik and them; each visitor's kind shows in a prop, their leaning in their colour.
  function crowdEls() {
    const c = $('crowd'); c.replaceChildren();
    const n = D.state.crowd.length;
    D.state.crowd.forEach((v, i) => {
      const s = el('span', 'vis');
      const back = i % 2, x = 17 + (66 * (i + 0.5)) / n + (back ? 1.5 : -1.5);
      s.style.left = x + '%'; s.style.bottom = (back ? 9 : 3) + '%'; s.style.zIndex = back ? 1 : 2;
      s.style.setProperty('--skin', SKIN[(i * 5 + D.e.id.length) % SKIN.length]);
      if (back) s.classList.add('back');
      s.dataset.type = v.type; s.title = t('duel.vis.' + v.type);
      s.append(el('i'), el('em', 'bub'));
      c.append(s);
    });
    paintCrowd();
  }
  function paintCrowd() {
    const vs = $('crowd').children;
    D.state.crowd.forEach((v, i) => { const s = vs[i]; s.dataset.lean = v.gone ? 'gone' : v.lean > 0 ? 'ours' : v.lean < 0 ? 'theirs' : 'open'; });
  }
  function bubble(i, glyph, tone) {
    const s = $('crowd').children[i]; if (!s) return;
    const b = s.querySelector('.bub'); b.textContent = glyph; b.dataset.tone = tone;
    s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop');
  }

  function meters(now) {
    const m = box.querySelectorAll('.duel-m');
    const r = D.state.r, c = count(D.state.crowd), n = D.state.crowd.length;
    const rb = m[0].querySelector('b');
    rb.style.left = r < 0 ? `${50 + r * 10}%` : '50%'; rb.style.width = `${Math.abs(r) * 10}%`;
    m[0].dataset.v = r > 0 ? 'warm' : r < 0 ? 'cold' : '';
    m[1].querySelector('.us').style.width = `${c.ours / n * 100}%`;
    m[1].querySelector('.open').style.width = `${c.open / n * 100}%`;
    m[1].querySelector('.them').style.width = `${c.theirs / n * 100}%`;
    m[1].querySelector('.l').textContent = `Zadik ${c.ours}`;
    m[1].querySelector('.r').textContent = `${c.theirs} ${t('pav.' + D.e.id)}`;
    m[1].title = t('duel.crowdOf', { ours: c.ours, open: c.open, theirs: c.theirs, gone: c.gone });
    box.classList.toggle('now', !!now);
  }
  const say = (who, on) => box.querySelector('.duel-fig.' + who).classList.toggle('speaking', on);

  // ── An exchange ──
  function beat() {
    const d = D, i = d.k, st = d.shape.stages[i], w = d.w;
    const v = i === 0 ? 'even' : variantOf(d.state.crowd), node = st.v[v] || st.v.even, vk = st.v[v] ? v : 'even';
    d.node = { node, key: `duel.${i}.${vk}` };
    clearTimers();
    box.querySelectorAll('.duel-beats li').forEach((li, j) => { li.dataset.s = j < i ? 'done' : j === i ? 'now' : ''; });
    $('they').textContent = q(w[d.node.key + '.they']);
    for (const c of ['tell', 'us', 'react']) { $(c).textContent = ''; $(c).hidden = true; $(c).dataset.kind = ''; }
    $('hand').replaceChildren(); say('them', true); say('us', false);
    const len = (w[d.node.key + '.they'] || '').length;
    later(() => {
      say('them', false);
      // Rattled, they give themselves away; on the first exchange, a word on how this works.
      const tell = node.tell && w[d.node.key + '.tell'];
      if (tell) { $('tell').textContent = tell; $('tell').hidden = false; }
      else if (i === 0) { $('tell').textContent = t('duel.hint'); $('tell').hidden = false; $('tell').dataset.kind = 'hint'; }
      // Replies, shuffled: the player reads, not remembers. A press (when they're rattled) goes last.
      const order = node.r.map((r, j) => j).filter(j => node.r[j][0] !== 'press').sort(() => Math.random() - 0.5);
      order.push(...node.r.map((r, j) => j).filter(j => node.r[j][0] === 'press'));
      for (const j of order) $('hand').append(reply(j, node.r[j]));
      $('hand').querySelector('button')?.focus({ preventScroll: true });
      // Hesitate, and the crowd drifts off: one visitor at a time.
      let seed = i * 3;
      d.restless = setInterval(() => {
        if (D !== d) return;
        const k = drift(d.state.crowd, seed++); if (k < 0) return;
        bubble(k, '…', 'gone'); later(() => { paintCrowd(); meters(); }, 0.9, true);
        if ($('tell').dataset.kind !== 'restless' && !tell) { $('tell').textContent = t('duel.restless'); $('tell').hidden = false; $('tell').dataset.kind = 'restless'; }
      }, RESTLESS * 1000);
    }, 0.9 + len * 0.012);
  }

  function reply(j, rep) {
    const [tac, plays] = rep, w = D.w, b = el('button', 'duel-r');
    b.type = 'button';
    const key = `${D.node.key}.r${j}`;
    const tag = t('duel.tac.' + (TACTICS.includes(tac) ? tac : 'deadpan')), aud = plays.map(p => t('duel.aud.' + p)).join(', ');
    b.append(el('small', null, tag + (aud ? ' · ' + aud : '')), el('span', null, w[key + '.text'] || ''));
    if (tac === 'press') b.classList.add('press');
    b.onclick = () => answer(key, rep, j);
    return b;
  }

  function answer(key, rep, j) {
    const d = D, w = d.w;
    clearTimers();
    $('hand').replaceChildren();
    $('tell').hidden = true;
    $('us').textContent = w[key + '.text']; $('us').hidden = false; say('us', true);
    d.log.push(rep[0]);
    later(() => {
      const { won, lost } = apply(d.state, rep, d.k * 3 + j);
      say('us', false); say('them', true);
      won.forEach((k, n) => later(() => { bubble(k, '♥', 'ours'); }, 0.12 * n, true));
      lost.forEach(k => bubble(k, '♥', 'theirs'));
      later(() => { paintCrowd(); meters(); }, 0.35, true);
      $('react').textContent = q(w[key + '.react']); $('react').hidden = false;
      $('react').dataset.fx = won.length >= 3 ? 'room' : rep[2] >= 1 ? 'warm' : rep[2] <= -1 ? 'cold' : '';
      G.sound?.play(won.length >= 3 ? 'ooh' : 'card', { gain: won.length >= 3 ? 0.45 : 0.35 });
      later(() => {
        say('them', false);
        const last = d.k + 1 >= d.shape.stages.length;
        const go = el('button', 'duel-go', t(last ? 'duel.end' : 'duel.next'));
        go.type = 'button';
        go.onclick = () => { d.k++; if (!last) beat(); else end(); };
        $('hand').append(go); go.focus({ preventScroll: true });
      }, 0.8);
    }, 0.9);
  }

  // How it ended: two halves, the room (the crowd) and their regard (rapport).
  function end() {
    const d = D, w = d.w;
    clearTimers();
    const res = verdict(d.state);
    res.intro = res.intro ? w['duel.intro'] : null;
    box.querySelectorAll('.duel-beats li').forEach(li => { li.dataset.s = 'done'; });
    $('they').textContent = t('duel.title.' + res.kind);
    $('tell').hidden = true; $('us').hidden = true;
    $('react').textContent = w['duel.end.' + res.kind] || (res.kind === 'lost' && w.sniff ? q(w.sniff) : w['duel.end.draw'] || '');
    $('react').hidden = false; $('react').dataset.fx = '';
    // The ones we won cheer; the rest go back to the queue.
    d.state.crowd.forEach((v, i) => { if (!v.gone && v.lean > 0) later(() => bubble(i, '★', 'ours'), 0.08 * i, true); });
    $('hand').replaceChildren();
    const fx = d.done(res) || [];
    if (fx.length) { const ul = el('ul', 'duel-fx'); for (const f of fx) ul.append(el('li', null, f)); $('hand').append(ul); }
    const ok = el('button', 'duel-go', t('duel.leave')); ok.type = 'button'; ok.onclick = close;
    $('hand').append(ok); ok.focus({ preventScroll: true });
  }

  function close() {
    if (!D) return;
    clearTimers(); D = null;
    box.hidden = true; delete G.stage.dataset.duel; $('art').replaceChildren(); $('crowd').replaceChildren();
    G.focus?.();
  }

  box.addEventListener('keydown', ev => {
    if (!D) return;
    if (ev.key === 'Escape') { ev.preventDefault(); close(); return; }   // walking away mid-duel leaves no mark
    if (/^[1-5]$/.test(ev.key)) { const b = [...$('hand').querySelectorAll('button.duel-r')][+ev.key - 1]; if (b) { ev.preventDefault(); b.click(); } }
  });

  return { start, open: () => !!D, close };
}
