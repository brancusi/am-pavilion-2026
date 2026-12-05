// Inside the Tesa: the station panel (tap a station), and the boards it opens: work orders, the crew, the floor,
// and the review card (the canvas, page "The Tesa": TesaHall, Orders, Students, Layout, Review).
// The model is make.js; proto.js owns the clock and the money and passes in what this needs.
import * as MK from './make.js';
import { shapeOf, sizeOf, drawWork, drawStreet, chip } from './art.js';

const h = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat(3)) if (k != null && k !== false) e.append(k.nodeType ? k : String(k));
  return e;
};
const pct = v => Math.round(MK.clamp(v, 0, 100)) + '%';
const bar = (v, ink, max = 100) => h('span', { class: 'tb-bar', style: `--p:${(MK.clamp(v / max, 0, 1) * 100).toFixed(0)}%;--c:${ink}` });
const art = (B, view, w, hgt, opts) => { const c = h('canvas', { width: w * 2, height: hgt * 2, style: `width:${w}px;height:${hgt}px`, 'aria-hidden': 'true' }); const g = c.getContext('2d'); g.scale(2, 2); drawWork(g, B, view, 0, 0, w, hgt, opts); return c; };
const chipEl = (w, s = 28) => { const c = h('canvas', { width: s * 2, height: s * 2, class: 'tb-chip', style: `width:${s}px;height:${s}px`, 'aria-hidden': 'true' }); const g = c.getContext('2d'); g.scale(2, 2); chip(g, shapeOf(w.k, w.cols), 0, 0, s); return c; };

export function createTesaUI(api) {
  const { stage, t, money, date, isoOf, list } = api;
  const S = () => api.S, M = () => api.S.make;
  const kname = (k, w) => w?.name ? t('tesa.name.' + w.name) : t('tesa.k.' + k);
  const names = a => list(a);
  const daysOf = x => Math.max(1, Math.ceil(x - 1e-6));

  // ── The station panel ────────────────────────────────────────────────
  const panel = h('aside', { class: 'station', id: 'station', hidden: true, 'aria-labelledby': 'st-name' });
  stage.append(panel);
  let sel = null, sig = '';
  const STATIONS = ['board', 'materials', 'molds', 'casting', 'curing', 'finishing', 'storage', 'skip', 'waterDoor', 'break', 'desk', 'bays'];

  function station(id) {
    const m = M(), s = S();
    const act = (label, fn, o = {}) => ({ label, fn, ...o });
    if (id.startsWith('work:')) {
      const w = m.works.find(x => x.id === +id.slice(5)); if (!w) return null;
      const d = MK.CAT[w.k];
      return { kicker: t('tesa.kicker.work'), name: kname(w.k, w), status: t(w.place === 'bay' ? 'tesa.work.onBay' : 'tesa.work.stored', { q: w.q, bay: w.bay + 1 }),
        does: t('tesa.work.made', { what: t('tesa.rev.pieces', { n: d.pieces }), names: names(w.crew), date: date(isoOf(Math.max(0, w.made))) }), learn: t('tesa.k.' + w.k + '.learn'), art: w,
        acts: [act(t('tesa.act.move'), () => openFloor(w.id)), act(t('tesa.act.store'), () => { MK.place(m, w, 'store'); api.changed(); }, { disabled: w.place !== 'bay' || MK.storeFree(m) < MK.slotsOf(w.k) }), act(t('tesa.act.walk'), api.planWalk), act(t(armed === w.id ? 'tesa.act.scrapSure' : 'tesa.act.scrap'), () => scrapIt(w))] };
    }
    if (id.startsWith('folio:')) {
      const f = api.folio(id.slice(6)); if (!f) return null;
      return { kicker: t('tesa.kicker.work'), name: f.title, status: t('tesa.folio.status', { w: f.w, d: f.d, h: f.h }), does: t('tesa.folio.' + f.slug + '.does', { title: f.title }), learn: t('tesa.folio.' + f.slug + '.learn'), acts: [] };
    }
    if (id === 'review') { const w = m.works.find(x => x.id === m.reviews[0]); if (w) openReview(w.id); return null; }
    const st = (key, vars) => t('tesa.' + key, vars);
    const base = { kicker: t('tesa.kicker.station'), name: t('tesa.st.' + id + '.name'), does: t('tesa.st.' + id + '.does'), learn: t('tesa.st.' + id + '.learn'), acts: [] };
    const next = m.queue.find(o => o.state === 'wait');
    switch (id) {
      case 'board': return { ...base, status: m.queue.length ? st('board.status', { n: m.queue.length, next: next ? kname(next.k) : '—' }) : st('board.empty'),
        acts: [act(t('tesa.act.openQueue'), openOrders), act(t('tesa.act.newOrder'), openOrders)] };
      case 'materials': {
        const o = s.orders[0];
        return { ...base, status: st('mat.status', { ...Object.fromEntries(Object.entries(m.mats).map(([k, v]) => [k, Math.floor(v * 10) / 10])) }) + (o ? ' · ' + st('mat.barge', { date: date(isoOf(o.eta)) }) : ''),
          acts: [act(t('tesa.act.barge', { cost: money(MK.BARGE_COST) }), api.orderBarge, { disabled: s.orders.length >= 2 || s.over })] };
      }
      case 'molds': return { ...base, status: m.moldJob ? st('molds.building', { mold: t('tesa.mold.' + m.moldJob.k), names: names(m.moldJob.crew) }) : st('molds.status', Object.fromEntries(Object.entries(m.molds).map(([k, v]) => [k, v]))),
        acts: Object.entries(MK.MOLDS).filter(([k]) => m.molds[k] < 3).map(([k, mm]) => act(t('tesa.act.mold', { mold: t('tesa.mold.' + k), wood: mm.wood, foam: mm.foam }), () => { if (!MK.buildMold(m, k)) api.toast('studio', t('tesa.toast.moldNo'), 'red'); api.changed(); }, { disabled: !!m.moldJob || MK.free(m).length < 2 || m.mats.wood < mm.wood || m.mats.foam < mm.foam })) };
      case 'casting': {
        const tables = [0, 1].map(i => { const o = m.queue.find(x => x.state === 'cast' && x.table === i); return o ? st('cast.table', { n: i + 1, work: kname(o.k), names: names(o.crew), pct: pct(o.prog * 100) }) : st('cast.free', { n: i + 1 }); });
        return { ...base, status: tables.join(' · '),
          acts: [act(t('tesa.act.openQueue'), openOrders), act(t('tesa.act.crew'), openCrew),
            act(t(m.zadik === 'tables' ? 'tesa.act.zadikTables' : 'tesa.act.zadikFloor'), () => { m.zadik = m.zadik === 'tables' ? 'floor' : 'tables'; api.changed(); }),
            act(t(m.aram === 'tables' ? 'tesa.act.aramTables' : 'tesa.act.aramFloor'), () => { m.aram = m.aram === 'tables' ? 'floor' : 'tables'; api.changed(); })] };
      }
      case 'curing': {
        const cur = m.line.filter(o => o.state === 'cure'), soon = cur.reduce((a, o) => !a || (1 - o.prog) * MK.CAT[o.k].cure < (1 - a.prog) * MK.CAT[a.k].cure ? o : a, null);
        const rushable = cur.find(o => !o.rushed);
        return { ...base, status: st('cure.status', { used: MK.racksUsed(m), max: MK.SPACE.racks }) + (soon ? ' · ' + st('cure.next', { work: kname(soon.k), days: daysOf((1 - soon.prog) * MK.CAT[soon.k].cure) }) : ''),
          acts: [act(t('tesa.act.rush'), () => { rushable.rushed = true; api.changed(); }, { disabled: !rushable })] };
      }
      case 'finishing': {
        const f = m.line.find(o => o.state === 'finish' && o.finisher);
        return { ...base, status: f ? st('fin.status', { name: f.finisher, work: kname(f.k) }) : st('fin.none'), acts: [act(t('tesa.act.crew'), openCrew)] };
      }
      case 'storage': {
        const items = MK.inStore(m);
        return { ...base, status: st('store.status', { used: MK.storeUsed(m), max: MK.SPACE.storage }) + (items.length ? ' · ' + names(items.map(w => kname(w.k, w))) : ''),
          acts: [act(t('tesa.act.floor'), () => openFloor()), act(t('tesa.act.plan'), api.planWalk)] };
      }
      case 'skip': return { ...base, status: st('skip.status', { kg: Math.round(m.skip) }) + (m.haul != null ? ' · ' + st('skip.booked', { date: date(isoOf(m.haul)) }) : ''),
        acts: [act(t('tesa.act.haul', { cost: money(MK.COST.haul) }), api.bookHaul, { disabled: m.haul != null })] };
      case 'waterDoor': {
        const o = s.orders[0], bits = [];
        bits.push(o ? st('water.barge', { date: date(isoOf(o.eta)) }) : st('water.quiet'));
        if (s.taxi?.state === 'in') bits.push(st('water.tony'));
        return { ...base, status: bits.join(' · '), acts: [act(t('tesa.act.canal'), api.toCity)] };
      }
      case 'break': return { ...base, status: st('break.status', { n: MK.free(m).length }), acts: [act(t('tesa.act.break'), api.callBreak, { disabled: !MK.free(m).length })] };
      case 'desk': return { ...base, status: s.taxi?.state === 'lost' ? st('desk.phone') : st('desk.status', { n: s.visits }), acts: [act(t('tesa.act.plan'), api.planWalk)] };
      case 'bays': { const hs = MK.hallScore(m); return { ...base, status: st('bays.status', { n: MK.onShow(m).length, score: hs.score }), acts: [act(t('tesa.act.floor'), () => openFloor())] }; }
    }
    return null;
  }
  function renderStation() {
    if (!sel) return;
    const c = station(sel);
    if (!c) { closeStation(); return; }
    const s2 = JSON.stringify([c.name, c.status, c.acts.map(a => [a.label, !!a.disabled])]);
    if (s2 === sig && !panel.hidden) return;
    sig = s2;
    panel.replaceChildren(...[
      h('header', null, h('p', { class: 'st-kicker' }, c.kicker), h('h3', { class: 'st-name', id: 'st-name' }, c.name),
        h('button', { type: 'button', class: 'st-close', 'aria-label': t('tesa.act.close'), onclick: closeStation }, '×')),
      c.art ? h('div', { class: 'st-art' }, art(shapeOf(c.art.k, c.art.cols), 'iso', 300, 120)) : null,
      h('p', { class: 'st-status' }, c.status),
      h('h4', null, t('tesa.h.does')), h('p', { class: 'st-does' }, c.does),
      h('h4', null, t('tesa.h.learn')), h('p', { class: 'st-learn' }, c.learn),
      c.acts.length ? h('div', { class: 'st-acts' }, c.acts.map((a, i) => h('button', { type: 'button', class: i === 0 ? 'primary' : null, disabled: !!a.disabled || null, onclick: () => { a.fn(); sig = ''; renderStation(); } }, a.label))) : null,
    ].filter(Boolean));
    panel.hidden = false;
  }
  function openStation(id) { sel = id; sig = ''; api.select(id); renderStation(); if (!panel.hidden) panel.querySelector('button')?.focus({ preventScroll: true }); }
  function closeStation() { sel = null; panel.hidden = true; api.select(null); }

  // ── Boards: one modal, the content swapped ───────────────────────────
  const board = h('div', { class: 'tboard', id: 'tboard', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tb-title', hidden: true });
  stage.append(board);
  let open = null, bsig = '';
  const shell = (title, kids, { wide = false, tone = '#ff48b0', chips = [] } = {}) => {
    board.dataset.wide = wide ? '1' : '';
    board.style.setProperty('--tone', tone);
    board.replaceChildren(h('div', { class: 'tb-in' },
      h('header', { class: 'tb-head' }, h('h2', { id: 'tb-title' }, title), h('div', { class: 'tb-chips' }, chips.map(([txt, bg]) => h('span', { style: bg ? `background:${bg}` : null }, txt))),
        h('button', { type: 'button', class: 'tb-close', 'aria-label': t('tesa.act.close'), onclick: closeBoard }, '×')),
      h('div', { class: 'tb-body' }, kids)));
    board.hidden = false; api.pause(true);
    if (sel) closeStation();
  };
  function closeBoard() { board.hidden = true; open = null; api.pause(false); api.changed(); api.boardClosed?.(); }
  board.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closeBoard(); } });

  // Work orders: the catalogue, the queue, the line after the tables, and the forecast.
  let colourOf = {}, fcFor = null;
  function openOrders() { open = 'orders'; bsig = ''; renderOrders(true); }
  function renderOrders(force) {
    const m = M(), s = S();
    const lvl = MK.studioLevel(m), full = m.queue.length >= MK.SPACE.tables + MK.SPACE.waiting;
    const sig2 = JSON.stringify([m.queue.map(o => [o.id, o.state, Math.round(o.prog * 20), m.why[o.id]]), m.line.map(o => [o.id, o.state, Math.round(o.prog * 10), o.finisher]), m.reviews, lvl, colourOf, fcFor, MK.free(m).length, Math.floor(m.mats.plaster)]);
    if (!force && sig2 === bsig) return; bsig = sig2;
    const scroll = board.querySelector('.tb-body')?.scrollTop || 0;
    const cat = h('section', { class: 'tb-col' }, h('h3', null, t('tesa.orders.cat')),
      MK.ORDER.map(k => {
        const d = MK.CAT[k], locked = lvl < d.lvl, col = colourOf[k] ?? 0, cols = d.cols || [MK.COLOURS[col]];
        const spec = t('tesa.orders.spec', { crew: d.crew, plaster: d.mat.plaster, days: d.cast + d.cure + d.finish }) + ' · ' + t('tesa.k.' + k + '.note');
        return h('div', { class: 'tb-row' + (locked ? ' locked' : '') },
          h('span', { class: 'tb-size' }, art(shapeOf(k, cols), 'iso', 54, 46, { pad: 3, line: 1.5 }), h('b', null, d.size)),
          h('div', null, h('b', { class: 'tb-name' }, t('tesa.k.' + k)), h('small', null, locked ? spec + ' · ' + t('tesa.orders.lockedSpec', { n: d.lvl }) : spec)),
          d.cols ? h('span') : h('button', { type: 'button', class: 'tb-swatch', style: `--c:${MK.COLOURS[col]}`, 'aria-label': t('tesa.orders.colour'), disabled: locked || null, onclick: () => { colourOf[k] = (col + 1) % MK.COLOURS.length; renderOrders(true); } }),
          h('button', { type: 'button', class: locked ? null : 'primary', disabled: locked || full || null, onclick: () => { const o = MK.addOrder(m, k, MK.COLOURS[col], s.day); if (o) { fcFor = o.id; api.changed(); } renderOrders(true); } },
            locked ? t('tesa.orders.locked', { n: d.lvl }) : full ? t('tesa.orders.full') : t('tesa.orders.add')));
      }),
      h('div', { class: 'tb-row locked' }, h('span', { class: 'tb-size' }, h('b', null, '5')), h('div', null, h('b', { class: 'tb-name' }, t('tesa.k.commission')), h('small', null, t('tesa.k.commission.spec'))), h('span'), h('button', { type: 'button', disabled: true }, t('tesa.orders.locked', { n: 5 }))));
    const lanes = [];
    for (let i = 0; i < MK.SPACE.tables + MK.SPACE.waiting; i++) {
      const o = i < 2 ? m.queue.find(x => x.state === 'cast' && x.table === i) : m.queue.filter(x => x.state === 'wait')[i - 2];
      const lane = i < 2 ? t('tesa.orders.table', { n: i + 1 }) : t('tesa.orders.waiting', { n: i - 1 });
      if (!o) { lanes.push(h('div', { class: 'tb-lane empty' }, h('small', null, lane), h('span', null, t(i < 2 ? 'tesa.orders.freeTable' : 'tesa.orders.empty')))); continue; }
      const f = MK.forecast(m, o.k, o.state === 'cast' ? { names: o.crew } : {});
      const why = m.why[o.id];
      const note = o.state === 'cast' ? t('tesa.orders.casting', { names: names(o.crew), pct: pct(o.prog * 100) }) : (why ? t('tesa.why.' + why, { n: MK.CAT[o.k].crew, mold: t('tesa.mold.' + MK.CAT[o.k].mold[0]) }) : t('tesa.orders.ready')) + ' · ' + t('tesa.orders.fc', { q: f.q });
      lanes.push(h('div', { class: 'tb-lane' + (o.state === 'cast' ? ' on' : '') + (fcFor === o.id ? ' sel' : ''), onclick: () => { fcFor = o.id; renderOrders(true); } },
        h('small', null, lane), h('div', null, h('b', null, kname(o.k)), h('span', null, note)),
        o.state === 'cast' ? h('i', { class: 'tb-swatch', style: `--c:${o.cols[0]}` }) : h('button', { type: 'button', class: 'tb-x', 'aria-label': t('tesa.orders.drop'), onclick: e => { e.stopPropagation(); MK.dropOrder(m, o.id); api.changed(); renderOrders(true); } }, '×')));
    }
    const line = m.line.map(o => {
      const d = MK.CAT[o.k];
      const txt = o.state === 'cure' ? t('tesa.orders.curing', { work: kname(o.k), days: daysOf((1 - o.prog) * d.cure) }) : o.finisher ? t('tesa.orders.finishing', { work: kname(o.k), name: o.finisher }) : t('tesa.orders.finWait', { work: kname(o.k) });
      return h('li', null, h('i', { class: 'tb-swatch', style: `--c:${o.cols[0]}` }), txt);
    });
    for (const id of m.reviews) { const w = m.works.find(x => x.id === id); if (w) line.push(h('li', { class: 'rev' }, h('i', { class: 'tb-swatch', style: `--c:${w.cols[0]}` }), t('tesa.orders.review', { work: kname(w.k, w) }), h('button', { type: 'button', class: 'primary', onclick: () => openReview(w.id) }, t('tesa.act.review')))); }
    const queue = h('section', { class: 'tb-col' }, h('h3', null, t('tesa.orders.queue')), lanes,
      h('p', { class: 'tb-note' }, t('tesa.orders.note')),
      h('h3', null, t('tesa.orders.line')), line.length ? h('ul', { class: 'tb-line' }, line) : h('p', { class: 'tb-note' }, t('tesa.orders.lineEmpty')));
    // The forecast: the order picked (or the first waiting), and what drives it.
    const fo = m.queue.find(o => o.id === fcFor) || m.queue.find(o => o.state === 'wait') || m.queue[0];
    const fk = fo?.k || 'unit', f = MK.forecast(m, fk, fo?.state === 'cast' ? { names: fo.crew } : {}), word = MK.qWord(f.q);
    const used = m.queue.filter(o => o.state === 'cast').reduce((a, o) => a + MK.CAT[o.k].crew, 0);
    const rk = api.rank();
    const fc = h('section', { class: 'tb-col' }, h('h3', null, t('tesa.fc.title')),
      h('div', { class: 'tb-fc' }, h('small', null, t('tesa.fc.of', { work: kname(fk) })), h('div', null, h('b', { style: `color:${f.q >= 60 ? '#ffe800' : f.q >= 40 ? '#ff6c2f' : '#ff48b0'}` }, f.q), h('span', null, t('tesa.q.' + word)))),
      [['craft', f.parts.craft, '#0078bf', { lvl: f.lvl.toFixed(1) }], ['spirit', f.parts.spirit, '#ff48b0', {}], ['standing', Math.round(100 - rk.rank), '#00a99d', { rank: rk.rank, total: rk.total }], ['crowd', used / Math.max(1, m.crew.length) * 100, used > m.crew.length * 0.8 ? '#e8312f' : '#ff6c2f', { used, n: m.crew.length }]]
        .map(([k, v, ink, vars]) => h('div', { class: 'tb-drv' }, h('p', null, h('b', null, t('tesa.fc.' + k, vars)), h('span', null, k === 'crowd' ? t('tesa.fc.crowdVal', vars) : Math.round(v))), bar(v, ink), h('small', null, t('tesa.fc.' + k + 'Why')))),
      h('p', { class: 'tb-tony' }, t('tesa.fc.tony')));
    shell(t('tesa.orders.title'), h('div', { class: 'tb-grid3' }, cat, queue, fc), { wide: true, tone: '#0078bf',
      chips: [[t('tesa.orders.free', { free: MK.free(m).length, n: m.crew.length }), '#1d1a17'], [t('tesa.orders.plaster', { n: Math.floor(m.mats.plaster) }), m.mats.plaster < 6 ? '#e8312f' : '#ffe800'], [t('tesa.orders.level', { n: lvl }), '#00a99d']] });
    board.querySelector('.tb-chips span').style.color = '#f3eee2';
    board.querySelector('.tb-body').scrollTop = scroll;
  }

  // The crew: who they are, how good, how keen; recruit; inspire.
  function openCrew() { open = 'crew'; bsig = ''; renderCrew(true); }
  function renderCrew(force) {
    const m = M(), s = S();
    const sig2 = JSON.stringify([m.crew.map(c => [c.name, Math.round(c.xp * 10), Math.round(c.spirit), c.job, c.away]), m.recruit, m.zadik, m.aram, s.walkNames?.size]);
    if (!force && sig2 === bsig) return; bsig = sig2;
    const where = c => s.walkNames?.has(c.name) ? t('tesa.crew.now.walk') : c.away ? t('tesa.crew.now.away') : c.job === 'cast' ? t('tesa.crew.now.cast', { n: (m.queue.find(o => o.state === 'cast' && o.crew.includes(c.name))?.table ?? 0) + 1 }) : c.job ? t('tesa.crew.now.' + c.job) : t('tesa.crew.now.free');
    const low = [...m.crew].sort((a, b) => a.spirit - b.spirit)[0];
    const rows = m.crew.map(c => {
      const L = MK.levelOf(c.xp);
      return h('tr', null, h('th', { scope: 'row' }, c.name), h('td', { class: 'num' }, Math.floor(L)),
        h('td', null, bar((L % 1) * 100, '#0078bf')), h('td', null, bar(c.spirit, c.spirit < 45 ? '#e8312f' : '#ff48b0')),
        h('td', { class: 'now' }, where(c)),
        h('td', null, h('button', { type: 'button', disabled: !!c.away || s.walkNames?.has(c.name) || null, onclick: () => inspire(c) }, t('tesa.crew.inspire'))));
    });
    const away = m.recruit;
    const ladder = [1, 2, 3, 4, 5].map(n => h('li', { class: MK.studioLevel(m) >= n ? 'on' : null }, h('b', null, n), h('span', null, h('strong', null, t('tesa.lvl.' + n)), ' ', t('tesa.lvl.' + n + '.sub'))));
    shell(t('tesa.crew.title'), h('div', { class: 'tb-grid2' },
      h('section', null, h('p', { class: 'tb-kick' }, t('tesa.crew.class'), ' · ', t('tesa.crew.count', { n: m.crew.length })),
        h('table', { class: 'tb-crew' }, h('thead', null, h('tr', null, ['name', 'level', 'xp', 'spirit', 'now', ''].map(k => h('th', { scope: 'col' }, k ? t('tesa.crew.col.' + k) : '')))), h('tbody', null, rows)),
        low && low.spirit < 50 ? h('p', { class: 'tb-warn' }, t('tesa.crew.low', { name: low.name })) : null),
      h('section', null,
        h('div', { class: 'tb-box' }, h('h3', null, t('tesa.crew.recruit')), h('p', null, away ? t('tesa.crew.recruitAway', { who: t('who.' + away.who), date: date(isoOf(Math.ceil(away.back))) }) : t('tesa.crew.recruitSub')),
          h('div', { class: 'st-acts' }, ['zadik', 'aram'].map(who => h('button', { type: 'button', class: who === 'aram' ? 'primary' : null, disabled: !!away || !api.free(who) || m.crew.length >= MK.SPACE.crewMax || null, onclick: () => { api.recruit(who); renderCrew(true); } }, t('tesa.crew.send', { who: t('who.' + who) }))))),
        h('p', { class: 'tb-note' }, t('tesa.crew.exp')),
        h('h3', null, t('tesa.lvl.title')), h('ol', { class: 'tb-ladder' }, ladder), h('p', { class: 'tb-note' }, t('tesa.lvl.note')))),
    { wide: true, tone: '#ff48b0' });
  }

  // Inspire: three rounds in the comic strip. The student says what's wrong; you pick how to put it.
  // Read them right (the curious want the idea, the tired encouragement, the restless the walk) and spirit jumps.
  const APPROACH = { explain: 'curious', encourage: 'tired', show: 'restless' };
  function inspire(c) {
    open = 'inspire';
    const m = M(), start = Math.round(c.spirit);
    let round = 0, delta = 0, said = [];
    const step = (picked) => {
      if (picked) {
        const right = APPROACH[picked] === c.want;
        delta += right ? 9 : -4;
        said.push([t('tesa.insp.us.' + picked), true], [t('tesa.insp.' + (right ? 'right' : 'wrong') + '.' + round % 3), false]);
        if (picked === 'show') { c.away = S().day + 1; }
        round++;
      }
      if (round >= 3) {
        c.spirit = MK.clamp(c.spirit + delta, 0, 100);
        api.changed();
        return shell(t('tesa.insp.title'), h('div', { class: 'tb-strip' },
          said.map(([txt, us]) => h('p', { class: 'tb-bub' + (us ? ' us' : '') }, h('b', null, us ? t('who.zadik') : c.name), txt)),
          h('p', { class: 'tb-result' }, t('tesa.insp.done', { name: c.name, from: start, to: Math.round(c.spirit) })),
          h('div', { class: 'st-acts' }, h('button', { type: 'button', class: 'primary', onclick: openCrew }, t('tesa.insp.back')))), { tone: '#ffe800' });
      }
      const line = t(`tesa.insp.say.${c.want}.${round}`, { name: c.name });
      shell(t('tesa.insp.title'), h('div', { class: 'tb-strip' },
        said.map(([txt, us]) => h('p', { class: 'tb-bub' + (us ? ' us' : '') }, h('b', null, us ? t('who.zadik') : c.name), txt)),
        h('p', { class: 'tb-bub' }, h('b', null, c.name), line),
        h('p', { class: 'tb-kick' }, t('tesa.insp.round', { n: round + 1 }), ' · ', t('tesa.insp.how')),
        h('div', { class: 'tb-hand' }, ['explain', 'encourage', 'show'].map(k => h('button', { type: 'button', disabled: (k === 'explain' && !api.free('zadik')) || (k === 'show' && round > 0 && said.some(([x]) => x === t('tesa.insp.us.show'))) || null, onclick: () => step(k) },
          h('b', null, t('tesa.insp.' + k)), h('small', null, k === 'explain' && !api.free('zadik') ? t('tesa.insp.noZadik') : t('tesa.insp.' + k + 'Sub')))))), { tone: '#ffe800' });
    };
    step(null);
  }

  // The floor: the hall from above, the five bays, the works waiting for a place. Tap a work, then a bay (or
  // drag it). The hall score and its parts beside.
  let pickW = null;
  function openFloor(focus) { open = 'floor'; pickW = focus ?? null; renderFloor(); }
  let PW = 540, PH = 340, SC = PW / 27;   // plan px per metre
  function renderFloor() {
    const m = M();
    PW = Math.max(300, Math.min(540, (stage.clientWidth || 600) - (stage.clientWidth < 980 ? 40 : 640))); PH = Math.round(PW * 17 / 27); SC = PW / 27;
    const tray = m.works.filter(w => (w.place === 'store' || w.place === 'review') && !w.out);
    const plan = h('div', { class: 'tb-plan', style: `width:${PW}px;height:${PH}px` });
    const cv = h('canvas', { width: PW * 2, height: PH * 2, style: `width:${PW}px;height:${PH}px`, 'aria-hidden': 'true' });
    plan.append(cv);
    const g = cv.getContext('2d'); g.scale(2, 2);
    const X = gx => gx * SC, Y = gz => PH - gz * (PH / 17);   // the island wall at the bottom, the south wall at the top, the doors and the canal at the left
    g.fillStyle = '#efe6d2'; g.fillRect(0, 0, PW, PH);
    // Workshop (hatched), storage, the desk, the doors (on the canal: the water door too).
    g.save(); g.beginPath(); g.rect(X(15.6), Y(17), X(27) - X(15.6), Y(11.2) - Y(17)); g.clip();
    g.strokeStyle = 'rgba(29,26,23,.25)'; g.lineWidth = 1; for (let i = -40; i < 80; i++) { g.beginPath(); g.moveTo(X(15.6) + i * 8, Y(17)); g.lineTo(X(15.6) + i * 8 - 120, Y(11.2)); g.stroke(); }
    g.restore();
    if (m.screen) { g.fillStyle = '#1d1a17'; g.fillRect(X(15.5), Y(16), 4, Y(11) - Y(16)); }
    else { g.setLineDash([6, 5]); g.strokeStyle = '#1d1a17'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(15.6), Y(17)); g.lineTo(X(15.6), Y(11.2)); g.stroke(); g.setLineDash([]); }
    g.fillStyle = '#00a99d'; g.fillRect(X(0.3), Y(7.2), X(1.6) - X(0.3), Y(0.8) - Y(7.2));
    // Folio's works, where the artist put them: grey, the opening show.
    g.fillStyle = 'rgba(29,26,23,.16)';
    for (const f of api.folioAll()) g.fillRect(X(f.x0), Y(f.z1), (f.x1 - f.x0) * SC, (f.z1 - f.z0) * (PH / 17));
    // The visitors' loop.
    g.strokeStyle = '#0078bf'; g.lineWidth = 5; g.setLineDash([2, 12]); g.lineCap = 'round';
    g.beginPath(); g.moveTo(X(0), Y(8.5)); g.lineTo(X(9), Y(8.8)); g.lineTo(X(14.5), Y(9)); g.lineTo(X(14.5), Y(3.6)); g.lineTo(X(3.5), Y(3.6)); g.lineTo(X(3.5), Y(10.2)); g.lineTo(X(0), Y(8.5)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#1d1a17'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, PW - 3, PH - 3);
    const tag = (x, y, txt, bg, fg = '#1d1a17') => plan.append(h('span', { class: 'tb-zl', style: `left:${x}px;top:${y}px;background:${bg};color:${fg}` }, txt));
    tag(X(17), Y(16.6), t('tesa.plan.workshop'), '#1d1a17', '#f3eee2');
    tag(X(0.2), Y(7.6) - 4, t('tesa.plan.storage'), '#00a99d');
    tag(X(1.2), Y(12.6), t('tesa.plan.desk'), '#0078bf', '#f3eee2');
    tag(4, Y(8.5) - 10, t('tesa.plan.doors'), '#f3eee2');
    tag(4, Y(4.2) - 10, t('tesa.plan.water'), '#0078bf', '#f3eee2');
    // The bays: drop targets.
    MK.BAYS.forEach((b, i) => {
      const w = m.works.find(x => x.place === 'bay' && x.bay === i), fits = pickW != null && (() => { const pw = m.works.find(x => x.id === pickW); return pw && MK.fitsBay(pw.k, i); })();
      const el = h('button', { type: 'button', class: 'tb-bay' + (w ? ' full' : '') + (fits ? ' fits' : '') + (pickW != null && !fits ? ' no' : ''), 'data-bay': i,
        style: `left:${X(b.x - b.w / 2)}px;top:${Y(b.z + b.d / 2)}px;width:${b.w * SC}px;height:${b.d * (PH / 17)}px`,
        'aria-label': t('tesa.floor.bay', { n: i + 1 }) + (w ? ' · ' + kname(w.k, w) : ''), onclick: () => dropOn(i) },
        h('small', null, t('tesa.floor.bay', { n: i + 1 })), w ? chipEl(w, Math.min(b.w * SC, b.d * PH / 17) - 12) : null);
      if (w) el.addEventListener('pointerdown', e => drag(e, w));
      plan.append(el);
    });
    const trayEl = h('div', { class: 'tb-tray' }, h('h3', null, t('tesa.floor.tray')), tray.length ? tray.map(w => {
      const b = h('button', { type: 'button', class: 'tb-tw' + (pickW === w.id ? ' sel' : ''), 'aria-pressed': String(pickW === w.id), onclick: () => { pickW = pickW === w.id ? null : w.id; renderFloor(); } },
        chipEl(w, 34), h('span', null, h('b', null, kname(w.k, w)), h('small', null, t(w.place === 'review' ? 'tesa.floor.inReview' : 'tesa.floor.inStore', { q: w.q, size: MK.CAT[w.k].size }))));
      b.addEventListener('pointerdown', e => drag(e, w));
      return b;
    }) : h('p', { class: 'tb-note' }, t('tesa.floor.trayEmpty')),
    pickW != null ? h('div', { class: 'st-acts' }, h('button', { type: 'button', onclick: () => { const w = m.works.find(x => x.id === pickW); if (w && MK.place(m, w, 'store')) { pickW = null; api.changed(); } else api.toast('studio', t('tesa.toast.storeFull'), 'red'); renderFloor(); } }, t('tesa.floor.store')),
      h('button', { type: 'button', onclick: () => { const w = m.works.find(x => x.id === pickW); if (w && scrapIt(w)) pickW = null; renderFloor(); } }, t(armed === pickW ? 'tesa.act.scrapSure' : 'tesa.act.scrap'))) : null);
    const hs = MK.hallScore(m);
    const score = h('div', { class: 'tb-score' }, h('h3', null, t('tesa.floor.score'), ' ', h('b', null, hs.score)),
      hs.parts.map(([k, v]) => h('p', { class: 'tb-part' }, h('b', { class: v >= 0 ? 'up' : 'down' }, (v >= 0 ? '+' : '−') + Math.abs(v)), h('span', null, t('tesa.floor.p.' + k)))),
      m.screen ? h('p', { class: 'tb-note' }, t('tesa.floor.screenUp')) : h('div', { class: 'st-acts' }, h('button', { type: 'button', onclick: () => { api.buyScreen(); renderFloor(); } }, t('tesa.floor.screen', { cost: money(MK.COST.screen) }))),
      h('p', { class: 'tb-dark' }, t('tesa.floor.note')));
    shell(t('tesa.floor.title'), h('div', { class: 'tb-floor' }, h('div', null, h('p', { class: 'tb-kick' }, t('tesa.floor.sub'), ' · ', t('tesa.floor.hint')), plan), h('div', null, trayEl, score)), { wide: true, tone: '#00a99d' });
  }
  function dropOn(i) {
    const m = M();
    if (pickW == null) { const w = m.works.find(x => x.place === 'bay' && x.bay === i); if (w) { pickW = w.id; renderFloor(); } return; }
    const w = m.works.find(x => x.id === pickW);
    if (w && !MK.fitsBay(w.k, i)) { api.toast('studio', t('tesa.floor.noFit'), 'red'); return; }
    if (w && MK.place(m, w, 'bay', i)) { pickW = null; api.placed(w); }
    renderFloor();
  }
  function drag(e, w) {
    if (e.button) return;
    const sx = e.clientX, sy = e.clientY; let ghost = null, moved = false;
    const mv = ev => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      if (!moved) { moved = true; pickW = w.id; ghost = chipEl(w, 40); ghost.className = 'tb-ghost'; document.body.append(ghost); }
      ghost.style.left = ev.clientX - 20 + 'px'; ghost.style.top = ev.clientY - 20 + 'px';
    };
    const up = ev => {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
      if (!moved) return;
      ghost.remove();
      const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.tb-bay');
      if (el) dropOn(+el.dataset.bay); else renderFloor();
      ev.preventDefault();
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  }

  // The review card: the work drawn from every side in its own colours, its quality and parts, who will like
  // it, Tony's verdict, and where it goes.
  let revView = 'iso';
  function openReview(id) { open = 'review'; revView = 'iso'; renderReview(id); }
  let revId = null;
  function renderReview(id) {
    revId = id;
    const m = M(), s = S(), w = m.works.find(x => x.id === id); if (!w) { closeBoard(); return; }
    const d = MK.CAT[w.k], B = shapeOf(w.k, w.cols), sz = sizeOf(B), word = MK.qWord(w.q);
    const views = ['iso', 'front', 'side', 'top', ...(w.walked ? ['street'] : [])];
    const big = h('canvas', { width: 1040, height: 560, class: 'tb-view', role: 'img', 'aria-label': kname(w.k, w) + ' · ' + t('tesa.view.' + revView) });
    { const g = big.getContext('2d'); g.scale(2, 2); g.fillStyle = '#f3eee2'; g.fillRect(0, 0, 520, 280); if (revView === 'street') drawStreet(g, 0, 0, 520, 280);
      drawWork(g, B, revView, revView === 'street' ? 120 : 30, revView === 'street' ? 40 : 20, revView === 'street' ? 280 : 460, revView === 'street' ? 220 : 240, { pad: 16, line: 2.5 }); }
    const parts = ['craft', 'finish', 'match', 'spirit'].filter(k => w.parts[k] != null);
    const weakest = parts.reduce((a, k) => w.parts[k] < w.parts[a] ? k : a, parts[0]);
    const pav = api.pavFor(w);
    const likes = [['visitors', Math.round(w.q / 18 + d.impact / 3)], ['jury', Math.round((w.q - 50) / 10 + (w.walked ? 2 : 0) + (d.lvl - 1))], ['pav', Math.round((w.q - 40) / 12 + (pav.affinity || 0))]];
    const bayFree = MK.bayFree(m).filter(b => MK.fitsBay(w.k, b));
    const isNew = w.place === 'review';
    const act = (label, fn, o = {}) => h('button', { type: 'button', class: o.primary ? 'primary' : null, disabled: o.disabled || null, onclick: fn }, label);
    shell(isNew ? t('tesa.rev.title') : kname(w.k, w), h('div', { class: 'tb-rev' },
      h('div', null,
        h('p', { class: 'tb-kick' }, isNew ? t('tesa.rev.kicker', { date: date(isoOf(Math.max(0, w.made))) }) : t('tesa.kicker.work')),
        h('h3', { class: 'tb-wname' }, kname(w.k, w)),
        h('p', { class: 'tb-sub' }, t('tesa.rev.sub', { pieces: t('tesa.rev.pieces', { n: d.pieces }), names: names(w.crew), days: d.cast + d.cure + d.finish })),
        h('figure', { class: 'tb-fig' }, big, h('figcaption', null, t('tesa.cap.' + revView, { w: sz.w.toFixed(1), d: sz.d.toFixed(1) }))),
        h('div', { class: 'tb-tabs', role: 'group' }, views.map(v => h('button', { type: 'button', 'aria-pressed': String(v === revView), onclick: () => { revView = v; renderReview(id); } }, t('tesa.view.' + v))))),
      h('div', null,
        h('div', { class: 'tb-q' }, h('b', null, w.q), h('span', null, h('small', null, t('tesa.rev.quality')), h('strong', null, t('tesa.q.' + word)))),
        h('div', { class: 'tb-parts' }, parts.map(k => h('div', null, h('p', null, h('b', null, t('tesa.part.' + k)), h('span', null, w.parts[k])), bar(w.parts[k], { craft: '#0078bf', finish: '#00a99d', match: '#ff6c2f', spirit: '#ff48b0' }[k])))),
        h('p', { class: 'tb-note' }, t('tesa.why.' + weakest)),
        h('h4', null, t('tesa.rev.like')),
        h('ul', { class: 'tb-likes' }, likes.map(([k, v]) => h('li', null, h('b', null, k === 'pav' ? pav.name : t('tesa.like.' + k)), h('span', { class: v >= 0 ? 'up' : 'down' }, (v >= 0 ? '+' : '−') + Math.abs(v)), h('small', null, t('tesa.like.' + k + (v >= 0 ? 'Up' : 'Down')))))),
        h('h4', null, t('tesa.rev.tony')),
        h('p', { class: 'tb-tony' }, t('tesa.rev.quote', { line: t('tesa.tony.' + word + '.' + (w.id % 2)) })),
        h('div', { class: 'st-acts tb-acts' },
          act(bayFree.length ? t('tesa.rev.show', { n: bayFree[0] + 1 }) : t('tesa.rev.showFull'), () => { if (isNew && w.place === 'review') { /* goes on the floor */ } if (MK.place(m, w, 'bay', bayFree[0])) { finishReview(w); nextReview(w, () => openFloor(w.id)); } }, { primary: true, disabled: !bayFree.length || w.place === 'bay' }),
          act(t('tesa.rev.walk'), () => { if (w.place === 'review' && !MK.place(m, w, 'store')) return; finishReview(w); closeBoard(); api.planWalk(); }, { disabled: w.place === 'review' && MK.storeFree(m) < MK.slotsOf(w.k) }),
          act(MK.storeFree(m) >= MK.slotsOf(w.k) || w.place === 'store' ? t('tesa.rev.store') : t('tesa.rev.storeFull'), () => { if (MK.place(m, w, 'store')) { finishReview(w); nextReview(w, closeBoard); } }, { disabled: w.place === 'store' || MK.storeFree(m) < MK.slotsOf(w.k) }),
          isNew ? act(t('tesa.rev.recast'), () => { MK.recast(m, w, s.day); finishReview(w, true); nextReview(w, openOrders); }, { disabled: m.queue.length >= MK.SPACE.tables + MK.SPACE.waiting }) : null),
        isNew ? h('p', { class: 'tb-xp' }, t('tesa.rev.xp', { names: names(w.crew) })) : null)),
    { wide: true, tone: w.q >= 60 ? '#ffe800' : w.q >= 40 ? '#ff6c2f' : '#e8312f',
      chips: isNew && m.reviews.length > 1 ? [[t('tesa.rev.queue', { n: m.reviews.length - 1 }), '#ff48b0']] : [] });
  }
  // Reviews are a queue: finishing one opens the next that is waiting, and only the last goes where it was going.
  function nextReview(w, otherwise) {
    const id = M().reviews.find(x => x !== w.id);
    if (id != null) openReview(id); else otherwise();
  }
  // Break it up: the first tap arms the button (it can't be undone), the second breaks it. The crew who made a
  // good one mind.
  let armed = null;
  function scrapIt(w) {
    if (armed !== w.id) { armed = w.id; return false; }
    armed = null;
    const m = M();
    if (w.q >= 60) for (const c of m.crew) if (w.crew.includes(c.name)) c.spirit = MK.clamp(c.spirit - 4, 0, 100);
    MK.scrap(m, w); api.toast('studio', t('tesa.toast.scrapped', { work: kname(w.k, w) }), 'ink');
    if (sel) closeStation();
    api.changed();
    return true;
  }
  function finishReview(w, recast = false) {
    if (w.reviewed) return; w.reviewed = true;
    // The crew gains experience from the review, recast or not.
    for (const c of M().crew) if (w.crew.includes(c.name)) c.xp += recast ? 0.3 : 1;
    api.reviewed(w, recast);
  }

  function refresh() {
    if (sel) renderStation();
    if (open === 'orders') renderOrders(); else if (open === 'crew') renderCrew();
    else if (open === 'review') {
      // The queue grows while you look: keep the count in the header right, without redrawing the card.
      const n = M().reviews.length - 1, chips = board.querySelector('.tb-chips');
      if (chips && revId != null && M().reviews.includes(revId)) chips.replaceChildren(...(n > 0 ? [h('span', { style: 'background:#ff48b0' }, t('tesa.rev.queue', { n }))] : []));
    }
  }
  return { openStation, closeStation, openOrders, openCrew, openFloor, openReview, closeBoard, refresh, get board() { return open; }, get selected() { return sel; } };
}
