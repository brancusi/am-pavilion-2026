// THE STUDIO: collectors. Nobody shares a collector. Part of the rivals chunk; it reaches the game through G
// and the rivals' helpers (h).
//
// 1. Red alerts. On the days the money comes to Venice (the opening, the week after Basel, the rentrée, the
//    Paris fair, the last week) a collector is in town for three days, and every pavilion wants them. Take them
//    to lunch at the studio, send Tony (if he's in the mood), or hope they find us. The odds: our place in the
//    race, Tony's mood, the followers, and whether we already won them over (a duel's crowd). Miss, and a
//    rival above us, or one we fell out with, gets them, and says so.
// 2. Leads. A collector we won in a duel's crowd calls a few days later.
// 3. The offer. A price that follows our rank; Tony takes half ("the gallery's share"). Sell; hold out ("not
//    for sale" is the best press there is, and they come back higher, or don't); or ask for double.
// The collectors are archetypes, never real people: their names and tastes are in the catalogue (col.<k>.*).
export const ARCHETYPES = ['hedge', 'heiress', 'founder', 'museum', 'dentist', 'adviser'];
const ALERT_DAYS = [3, 44, 130, 168, 196];     // 8 May (the vernissage), 18 June, 12 September, 20 October, 16 November
const LUNCH = 180;

export function createCollectors(G, h) {
  const { t, rnd, pick, clamp } = G;
  const S = () => G.S, st = h.st;
  const cs = () => (st().col ||= { alert: null, offers: [], bought: 0, lost: 0, seen: [] });
  const who = k => t('col.' + k + '.name');
  const price = () => { const rank = G.standing().rank; return Math.round((1500 + Math.max(0, 100 - rank) * 30 + Math.min(1500, S().buzz / 40)) / 500) * 500; };   // tuned with tools/sim-economy.mjs
  // The rival who gets them: one we've fallen out with if any, else the pavilion just above us.
  function thief() {
    const pv = G.PV, cold = Object.entries(st().p).filter(([, r]) => r.r <= -1).map(([id]) => pv.byId(id)).filter(e => e && !e.q);
    if (cold.length && rnd() < 0.6) return pick(cold);
    const ranked = pv.ranked || [], rank = G.standing().rank;
    return ranked[Math.max(0, rank - 2 - ((rnd() * 3) | 0))] || ranked[0];
  }
  // Odds that a collector comes our way (0–1).
  function odds(how, k) {
    const rank = G.standing().rank, S0 = S();
    let p = 0.12 + Math.max(0, 60 - rank) / 120 + Math.min(0.15, (S0.followers || 0) / 40000);
    if (how === 'lunch') p += 0.15;
    if (how === 'tony') p += 0.1 + (S0.tony - 50) / 100;
    if ((st().leads || []).length) p += 0.15;                       // someone from a duel's crowd vouches for us
    if (cs().seen.includes(k)) p += 0.1;                             // they've met us before
    return clamp(p, 0.05, 0.9);
  }

  function alert() {
    const c = cs(), S0 = S();
    const k = ARCHETYPES[(ALERT_DAYS.indexOf(S0.day) + ARCHETYPES.length) % ARCHETYPES.length];
    const a = c.alert = { k, until: S0.day + 3, how: null };
    G.sound.play('ooh', { gain: 0.4 });
    G.queueCard({
      kicker: t('col.alert.kicker'), title: t('col.alert.title', { who: who(k) }), tone: '#e8312f',
      body: t('col.alert.body', { taste: t('col.' + k + '.taste') }),
      actions: [
        [t('col.alert.lunch', { cost: G.money(LUNCH) }), () => { if (c.alert !== a) return; G.tick(-LUNCH, t('tick.lunch')); a.how = 'lunch'; }, { sub: t('col.alert.lunchSub'), disabled: S0.money < LUNCH }],
        [t('col.alert.tony'), () => { a.how = 'tony'; }, { sub: t('col.alert.tonySub'), disabled: S0.tony < 50 }],
        [t('col.alert.wait'), () => { a.how = 'wait'; }, { sub: t('col.alert.waitSub') }],
      ],
    });
  }
  function resolve() {
    const c = cs(), a = c.alert; c.alert = null;
    const p = odds(a.how || 'wait', a.k) + ((S().lastWalk ?? -99) >= a.until - 3 ? 0.1 : 0);   // a walk while they're in town helps
    if (!c.seen.includes(a.k)) c.seen.push(a.k);
    if (rnd() < p) { offer(a.k, 'alert'); return; }
    c.lost++;
    if (a.how === 'tony') S().tony = clamp(S().tony - 5, 0, 100);
    const e = thief();
    if (e) G.toast(h.who(e), t('col.lost', { who: who(a.k), pav: h.nm(e) }), 'ink');
  }
  function offer(k, from, mul = 1) {
    const c = cs(), S0 = S(), p = Math.round(price() * mul / 500) * 500, cut = p / 2;
    G.react?.('collector');
    G.queueCard({
      kicker: t('col.offer.kicker'), title: t('col.offer.title', { who: who(k) }), tone: '#ffe800',
      body: t(from === 'lead' ? 'col.offer.bodyLead' : from === 'back' ? 'col.offer.bodyBack' : 'col.offer.body', { price: G.money(p), cut: G.money(cut) }),
      actions: [
        [t('col.offer.sell', { amount: G.money(cut) }), () => {
          G.tick(cut, t('tick.sale', { who: who(k) }), 'yellow'); c.bought++;
          if (S0.units > 0) S0.units--; else S0.owed = (S0.owed || 0) + 1;
          S0.tony = clamp(S0.tony + 6, 0, 100);
        }, { sub: t('col.offer.sellSub') }],
        [t('col.offer.hold'), () => {
          S0.buzz += 50; S0.heard += 40;
          if (rnd() < 0.55) c.offers.push({ k, day: S0.day + 4 + ((rnd() * 6) | 0), mul: mul * 1.3, from: 'back' });
        }, { sub: t('col.offer.holdSub') }],
        [t('col.offer.double'), () => {
          if (rnd() < 0.4) { G.tick(cut * 2, t('tick.sale', { who: who(k) }), 'yellow'); c.bought++; S0.tony = clamp(S0.tony + 10, 0, 100); if (S0.units > 0) S0.units--; else S0.owed = (S0.owed || 0) + 1; G.toast('tony', t('col.doubled'), 'yellow'); }
          else { c.lost++; G.toast('tony', t('col.walked', { who: who(k) }), 'ink'); }
        }, { sub: t('col.offer.doubleSub') }],
      ],
    });
  }

  // Every morning: a red alert to raise or settle, leads to follow up, offers to make.
  function day() {
    const c = cs(), S0 = S();
    if (c.alert && S0.day >= c.alert.until) resolve();
    if (ALERT_DAYS.includes(S0.day) && !c.alert) alert();
    for (const l of (st().leads || []).filter(l => !l.called && S0.day >= l.day + 2)) {
      l.called = true;
      if (rnd() < 0.7) { const k = pick(ARCHETYPES); c.seen.push(k); offer(k, 'lead'); }
    }
    for (const o of c.offers.filter(o => S0.day >= o.day)) { c.offers.splice(c.offers.indexOf(o), 1); offer(o.k, o.from, o.mul); }
  }
  return { day, get state() { return cs(); }, alert, offer };
}
