// THE STUDIO: the money, played out. A day-by-day model of the studio's cash under different ways of
// playing (the same numbers as RULES in prototype/proto.js; walks, sales and duels simplified), to check
// that an idle studio closes, a careless one scrapes by or closes, and a well-run one survives with little
// to spare.  npm run game:sim:money [-- --runs 2000]
const RULES = { start: 34000, wage: 72, running: 300, stipend: { hi: 60, lo: 35, full: 650 }, runningShut: 100, shut: 3, shutDays: 7, end: 5,
  advance: 8000, dealer: 3000, order: 765, permit: 60, press: 150, evening: 1200, fine: 250, lunch: 180 };
const ALERTS = [1, 44, 130, 168, 196], DAYS = 202;
const argv = process.argv.slice(2), N = +(argv[argv.indexOf('--runs') + 1] || 0) || 2000;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// How each kind of player spends a season: how often they walk, send press, throw an evening, duel; how many
// students; whether they sell, hold out, or ask for double; what they do when the bank calls.
const PLAYERS = {
  idle:      { walk: 0,    press: 0,  evening: 0,  duel: 0,   students: 6,  sell: 'sell', rescue: 'shut' },
  casual:    { walk: 0.2,  press: 21, evening: 0,  duel: 0.1, students: 6,  sell: 'sell', rescue: 'advance' },
  steady:    { walk: 0.3, press: 10, evening: 30, duel: 0.2, students: 8,  sell: 'sell', rescue: 'advance' },
  hustler:   { walk: 0.45, press: 7,  evening: 10, duel: 0.3, students: 14, sell: 'double', rescue: 'fund', adapt: true },
  bigspend:  { walk: 0.45, press: 7,  evening: 10, duel: 0.2, students: 24, sell: 'hold', rescue: 'advance' },
};

function season(P) {
  const S = { money: RULES.start, tony: 64, buzz: 150, recent: 0, pressDay: -99, eveningDay: -99, broke: 0, shut: null, shuts: 0,
    students: P.students, units: 6, leads: [], offers: [], sold: 0, closedDays: 0, minMoney: RULES.start, advanced: false, funded: false, followers: 0 };
  const rankOf = () => clamp(Math.round(100 - Math.log(1 + S.buzz / 150) * 22), 1, 100);
  const price = () => Math.round((1500 + Math.max(0, 100 - rankOf()) * 30 + Math.min(1500, S.buzz / 40)) / 500) * 500;
  const offer = (mul = 1) => {
    const cut = Math.round(price() * mul / 500) * 250;
    if (P.sell === 'sell') { S.money += cut; S.sold++; S.tony += 6; }
    else if (P.sell === 'double') { if (rnd() < 0.4) { S.money += cut * 2; S.sold++; S.tony += 10; } }
    else { S.buzz += 50; if (rnd() < 0.55) S.offers.push({ day: S.day + 7, mul: mul * 1.3 }); }
  };
  for (S.day = 0; S.day < DAYS; S.day++) {
    const open = !S.shut;
    // A player who listens to Julda: when the money will last three weeks or less, let students go (down to four)
    // and skip the evenings until it recovers.
    const burn = S.students * RULES.wage + RULES.running - (S.tony >= RULES.stipend.hi ? RULES.stipend.full : S.tony >= RULES.stipend.lo ? RULES.stipend.full / 2 : 0);
    const tight = P.adapt && burn > 0 && S.money / burn <= 21;
    if (tight && S.students > 4) S.students -= 2;
    else if (P.adapt && !tight && S.money > 15000 && S.students < P.students) S.students += 2;
    // The day's play.
    if (open && P.walk && rnd() < P.walk && S.units > 0) {
      const saw = 120 + rnd() * 260 + S.buzz / 40; S.units--; S.money -= RULES.permit;
      S.buzz += saw * 0.6; S.recent += saw; S.tony += Math.min(8, saw / 40); S.followers += saw * 0.4;
      if (rnd() < 0.12) { S.money -= RULES.fine; S.tony -= 3; }
      if (rnd() < P.duel) { const won = rnd() < 0.45; if (won) { S.buzz += 80; S.followers += 600; if (rnd() < 0.35) S.leads.push(S.day); } }
    }
    if (open && P.press && S.day - S.pressDay >= P.press) { S.money -= RULES.press; S.pressDay = S.day; S.buzz += 60; }
    if (open && P.evening && !tight && S.day - S.eveningDay >= P.evening && S.money > 3000) { S.money -= RULES.evening; S.eveningDay = S.day; S.tony += 8; S.recent += 400; S.buzz += 250; }
    // Casting: about one unit a day per two casting students; materials every 20 units.
    if (open) { const made = Math.min(2, S.students / 6); S.units += made; S.money -= made * RULES.order / 20; }
    // Collectors.
    if (ALERTS.includes(S.day)) {
      let p = 0.12 + Math.max(0, 60 - rankOf()) / 120 + Math.min(0.15, S.followers / 40000) + (S.leads.length ? 0.15 : 0);
      if (P.walk) { p += 0.15; S.money -= RULES.lunch; }
      if (rnd() < clamp(p, 0.05, 0.9)) offer();
    }
    for (const d of S.leads.filter(d => d + 3 === S.day)) if (rnd() < 0.7) offer();
    for (const o of S.offers.filter(o => o.day === S.day)) offer(o.mul);
    // End of day (as endOfDay() and funds()).
    const st = S.tony >= RULES.stipend.hi ? RULES.stipend.full : S.tony >= RULES.stipend.lo ? RULES.stipend.full / 2 : 0;
    S.money += st;
    if (open) S.money -= S.students * RULES.wage;
    S.money -= open ? RULES.running : RULES.runningShut;
    const v = open ? Math.round(10 + S.recent * 0.04) : 0; S.recent *= 0.85; S.buzz += v * 1.2; S.money += v * 2;
    if (!open) { S.buzz *= 0.97; S.closedDays++; }
    if ([28, 90, 150].includes(S.day)) S.money += 2000;
    S.tony = clamp(S.tony - 1 - (S.day > 7 && S.day - S.pressDay > 7 ? 1 : 0) - (open ? 0 : 1) + v / 300, 0, 100);
    if (S.shut && S.day >= S.shut) S.shut = null;
    S.minMoney = Math.min(S.minMoney, S.money);
    if (S.money >= 0) S.broke = 0;
    else if (!S.shut) {
      S.broke++;
      if (S.shuts && !S.shut && S.broke >= RULES.end) return { ...S, outcome: 'closed', at: S.day };
      if (S.broke === RULES.shut && !S.shut) {
        if (P.rescue === 'advance' && !S.advanced && S.tony >= 20) { S.advanced = true; S.money += RULES.advance; S.tony -= 15; S.broke = 0; }
        else if (P.rescue === 'fund' && !S.funded) { S.funded = true; S.money += Math.max(500, Math.round(S.followers * 0.4 / 50) * 50); S.broke = Math.max(0, S.broke - 2); }
        else if (S.units >= 1 && (P.rescue !== 'shut' || S.shuts) && rnd() < 0.5) { S.units--; S.money += RULES.dealer; S.broke = Math.max(0, S.broke - 2); }
        else if (!S.shuts) { S.shut = S.day + RULES.shutDays; S.shuts++; S.broke = 0; }
      }
    }
  }
  return { ...S, outcome: S.shuts ? 'survived (closed a while)' : 'survived', at: DAYS };
}

console.log(`${N} seasons per player · start €${RULES.start} · running €${RULES.running}/day · €${RULES.wage}/student/day · stipend €${RULES.stipend.full} at Tony ≥ ${RULES.stipend.hi}, half at ≥ ${RULES.stipend.lo}\n`);
console.log('  player     closed  (day)  shut a week  clean |  money at end   lowest   sold  rank  Tony');
for (const [name, P] of Object.entries(PLAYERS)) {
  const out = Array.from({ length: N }, () => season(P));
  const pc = f => String(Math.round(out.filter(f).length / N * 100)).padStart(4) + '%';
  const avg = f => out.reduce((a, o) => a + f(o), 0) / N;
  const closed = out.filter(o => o.outcome === 'closed');
  const day = closed.length ? Math.round(closed.reduce((a, o) => a + o.at, 0) / closed.length) : '–';
  const rank = avg(o => clamp(Math.round(100 - Math.log(1 + o.buzz / 150) * 22), 1, 100));
  console.log(`  ${name.padEnd(10)} ${pc(o => o.outcome === 'closed')}  ${String(day).padStart(5)}  ${pc(o => o.shuts > 0 && o.outcome !== 'closed')}      ${pc(o => o.outcome === 'survived')} | ${String(Math.round(avg(o => o.money))).padStart(10)}  ${String(Math.round(avg(o => o.minMoney))).padStart(8)}  ${avg(o => o.sold).toFixed(1).padStart(4)}  ${rank.toFixed(0).padStart(4)}  ${avg(o => o.tony).toFixed(0).padStart(4)}`);
}
