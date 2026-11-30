// THE STUDIO: the battle of wits. A conversation with another pavilion's artist, in front of a paper-cutout
// scene of their work (game/scenes/<id>.svg). Its own chunk, loaded by rivals.js when a duel starts.
//
// Two meters pull against each other: Rapport (do they like us, −5…5) and the Room (who the crowd is with,
// 0…100). Each exchange, they say something with a move hidden in it; we answer with one of three or four
// replies, each a tactic (a compliment, deadpan, a counter, a backhanded compliment…). What lands depends on
// who they are, so their card is the homework. The sharpest reply (quick) is only on offer for a few seconds.
// When they are losing the room a tell gives them away, and a reply to press the point appears.
// The shape (tactics and their effects) comes from pavilions.json (e.d); the words from the pavilion's file.
const TACTICS = ['flatter', 'deadpan', 'ask', 'quip', 'counter', 'elevate', 'backhand', 'deflect', 'namedrop', 'confess', 'press'];
const STAMP = typeof __TSG_I18N__ !== 'undefined' ? '?v=' + __TSG_I18N__ : '';

export function createDuel(G) {
  const { t } = G;
  const q = line => t('pv.quote', { line });
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = el('section', 'duel'); box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'duel-who');
  box.innerHTML = `<div class="duel-card">
    <div class="duel-scene"><div class="duel-art"></div><div class="duel-figs"><span class="duel-fig us"><i></i><b></b></span><span class="duel-fig them"><i></i><b></b></span></div></div>
    <header class="duel-head"><div><small class="duel-kicker"></small><b id="duel-who" class="duel-who"></b></div><ol class="duel-beats"></ol></header>
    <div class="duel-meters">
      <div class="duel-m rapport"><span class="l"></span><i><b></b></i><span class="r"></span></div>
      <div class="duel-m room"><span class="l"></span><i><b></b></i><span class="r"></span></div>
    </div>
    <div class="duel-talk" aria-live="polite"><p class="duel-they"></p><p class="duel-tell"></p><p class="duel-us"></p><p class="duel-react"></p></div>
    <div class="duel-hand"></div>
  </div>`;
  G.stage.append(box);
  const $ = c => box.querySelector('.duel-' + c);
  const scenes = new Map();
  const scene = id => scenes.get(id) || scenes.set(id, fetch(new URL(`scenes/${id}.svg${STAMP}`, import.meta.url)).then(r => r.ok ? r.text() : '').catch(() => '')).get(id);
  let D = null;   // the duel on now

  function start(e, where, done) {
    if (D) return;
    const fail = () => { D = null; delete G.stage.dataset.duel; done(null); G.focus?.(); };
    const rel = G.rel(e.id), ours = G.standing().rank, theirs = G.rankOf(e) || ours;
    D = { e, where, done, k: 0, r: rel, c: Math.round(Math.max(30, Math.min(70, 50 + (theirs - ours) / 2))), w: null, timers: [], log: [] };
    const d = D;
    Promise.all([G.PV.load(e.id), scene(e.id)]).catch(() => [{}, '']).then(([w, svg]) => {
      if (D !== d) return;
      if (!w['duel.0.they']) { fail(); return; }
      d.w = w;
      $('art').innerHTML = svg || '';
      $('kicker').textContent = w['duel.where'] || t('duel.kicker');
      $('who').textContent = t('pav.' + e.id);
      box.style.setProperty('--them', e.pal[0] || '#2d5287');
      box.querySelector('.duel-fig.us b').textContent = 'Zadik';
      box.querySelector('.duel-fig.them b').textContent = t('pav.' + e.id);
      $('beats').innerHTML = e.d.map(() => '<li></li>').join('');
      const m = box.querySelectorAll('.duel-m');
      m[0].querySelector('.l').textContent = t('duel.cold'); m[0].querySelector('.r').textContent = t('duel.warm');
      m[0].setAttribute('aria-label', t('duel.rapport'));
      m[1].querySelector('.l').textContent = 'Zadik'; m[1].querySelector('.r').textContent = t('pav.' + e.id);
      m[1].setAttribute('aria-label', t('duel.room'));
      meters(true);
      box.hidden = false; G.stage.dataset.duel = 'on';
      beat();
    });
  }
  // Pauses for drama shrink under reduced motion; a window to answer in (fixed) never does.
  const later = (f, s, fixed) => { const d = D; D.timers.push(setTimeout(() => { if (D === d) f(); }, (reduce && !fixed ? Math.min(s, 0.2) : s) * 1000)); };
  const clearTimers = () => { for (const id of D.timers) clearTimeout(id); D.timers = []; };

  function meters(now) {
    const m = box.querySelectorAll('.duel-m b');
    const r = Math.max(-5, Math.min(5, D.r)), c = Math.max(0, Math.min(100, D.c));
    m[0].style.left = r < 0 ? `${50 + r * 10}%` : '50%'; m[0].style.width = `${Math.abs(r) * 10}%`;
    m[0].parentElement.parentElement.dataset.v = r > 0 ? 'warm' : r < 0 ? 'cold' : '';
    m[1].style.width = `${c}%`;
    box.classList.toggle('now', !!now);
  }
  const say = (who, on) => box.querySelector('.duel-fig.' + who).classList.toggle('speaking', on);

  function beat() {
    const d = D, b = d.e.d[d.k], w = d.w, i = d.k;
    clearTimers();
    box.querySelectorAll('.duel-beats li').forEach((li, j) => { li.dataset.s = j < i ? 'done' : j === i ? 'now' : ''; });
    $('they').textContent = q(w[`duel.${i}.they`]);
    for (const c of ['tell', 'us', 'react']) { $(c).textContent = ''; $(c).hidden = true; }
    $('hand').replaceChildren(); say('them', true); say('us', false);
    const [, hasTell, replies, press] = b;
    // Replies, shuffled: the player reads, not remembers.
    const order = replies.map((r, j) => j).sort(() => Math.random() - 0.5);
    const len = (w[`duel.${i}.they`] || '').length;
    later(() => {
      say('them', false);
      for (const j of order) $('hand').append(reply(i, j, replies[j]));
      const quick = $('hand').querySelector('[data-quick]');
      if (quick) {
        const win = 3.5 + len * 0.02;
        quick.style.setProperty('--fuse', win + 's'); quick.classList.add('burning');
        later(() => { quick.disabled = true; quick.classList.add('gone'); }, win, true);
      }
      // Losing the room, they give themselves away: a tell, and a chance to press the point.
      if (hasTell && press && d.c >= 60) later(() => {
        $('tell').textContent = w[`duel.${i}.tell`]; $('tell').hidden = false;
        const p = reply(i, 'press', ['press', press[0], press[1], 0]);
        p.classList.add('press'); $('hand').append(p);
      }, 1.2);
      ($('hand').querySelector('button:not(:disabled)'))?.focus({ preventScroll: true });
    }, 0.9 + len * 0.012);
  }

  function reply(i, j, [tac, fr, fc, quick]) {
    const w = D.w, b = el('button', 'duel-r');
    b.type = 'button';
    const key = j === 'press' ? `duel.${i}.press` : `duel.${i}.r${j}`;
    b.append(el('small', null, quick ? t('duel.quick') : t('duel.tac.' + (TACTICS.includes(tac) ? tac : 'deadpan'))), el('span', null, w[key + '.text'] || ''));
    if (quick) { b.dataset.quick = '1'; b.append(el('i', 'fuse')); }
    b.onclick = () => answer(key, fr, fc, tac);
    return b;
  }

  function answer(key, fr, fc, tac) {
    const d = D, w = d.w;
    clearTimers();
    $('hand').querySelectorAll('button').forEach(b => { b.disabled = true; });
    $('hand').replaceChildren();
    $('tell').hidden = true;
    $('us').textContent = w[key + '.text']; $('us').hidden = false; say('us', true);
    d.log.push(tac);
    later(() => {
      say('us', false); say('them', true);
      d.r = Math.max(-5, Math.min(5, d.r + fr)); d.c = Math.max(0, Math.min(100, d.c + fc)); meters();
      $('react').textContent = q(w[key + '.react']); $('react').hidden = false;
      $('react').dataset.fx = (fc >= 10 ? 'room' : '') + (fr >= 2 ? ' warm' : fr <= -2 ? ' cold' : '');
      G.sound?.play(fc >= 10 ? 'ooh' : 'card', { gain: fc >= 10 ? 0.45 : 0.4 });
      later(() => {
        say('them', false);
        const go = el('button', 'duel-go', t(d.k + 1 < d.e.d.length ? 'duel.next' : 'duel.end'));
        go.type = 'button';
        go.onclick = () => { d.k++; if (d.k < d.e.d.length) beat(); else end(); };
        $('hand').append(go); go.focus({ preventScroll: true });
      }, 0.8);
    }, 0.9);
  }

  // How it ended: won the room, won them over, both, neither, or a rival for life.
  function end() {
    const d = D, w = d.w, r = d.r, c = d.c;
    clearTimers();
    // Two results, not one: the room (who the crowd went home with) and their regard (how they'll treat us).
    const room = c >= 60 ? 'won' : c <= 40 ? 'lost' : 'even', regard = r >= 2 ? 'warm' : r <= -3 ? 'cold' : 'even';
    const kind = room === 'won' ? (regard === 'warm' ? 'both' : 'room') : regard === 'warm' ? 'friends' : regard === 'cold' ? 'cold' : room === 'lost' ? 'lost' : 'draw';
    const result = { kind, room, regard, r, c, intro: r >= 3 ? w['duel.intro'] : null };
    box.querySelectorAll('.duel-beats li').forEach(li => { li.dataset.s = 'done'; });
    $('they').textContent = t('duel.title.' + kind);
    $('tell').hidden = true; $('us').hidden = true;
    $('react').textContent = w['duel.end.' + kind] || (kind === 'lost' && w.sniff ? q(w.sniff) : w['duel.end.draw'] || ''); $('react').hidden = false; $('react').dataset.fx = '';
    $('hand').replaceChildren();
    const fx = d.done(result) || [];
    if (fx.length) { const ul = el('ul', 'duel-fx'); for (const f of fx) ul.append(el('li', null, f)); $('hand').append(ul); }
    const ok = el('button', 'duel-go', t('duel.leave')); ok.type = 'button'; ok.onclick = close;
    $('hand').append(ok); ok.focus({ preventScroll: true });
  }

  function close() {
    if (!D) return;
    clearTimers(); D = null;
    box.hidden = true; delete G.stage.dataset.duel; $('art').replaceChildren();
    G.focus?.();
  }

  box.addEventListener('keydown', ev => {
    if (!D) return;
    if (ev.key === 'Escape') { ev.preventDefault(); close(); return; }   // walking away mid-duel leaves no mark
    if (/^[1-5]$/.test(ev.key)) { const b = [...$('hand').querySelectorAll('button.duel-r:not(:disabled)')][+ev.key - 1]; if (b) { ev.preventDefault(); b.click(); } }
  });

  return { start, open: () => !!D, close };
}
