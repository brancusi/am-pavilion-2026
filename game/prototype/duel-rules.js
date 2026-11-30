// THE STUDIO: the rules of the battle of wits, without the page, so the game (duel.js) and the balance
// simulator (tools/sim-duels.mjs) play by the same ones.
//
// Twelve visitors gather outside a pavilion: tourists, influencers, critics, students, a collector, a
// curator. Each leans our way (1), theirs (−1) or nowhere yet (0). Every exchange, we answer with a reply
// that plays to one or two kinds of visitor: up to two of each kind step our way, the undecided first.
// A sharp reply (rapport below zero) works the crowd harder but costs their regard. Whoever we ignored,
// they play to: one visitor of a kind our reply didn't reach steps their way. Pressing the point (when
// they're rattled) wins one more. Their next line depends on who has the crowd: even, ahead (we lead by 2+,
// they're rattled) or behind (they lead by 2+, they're smug). Hesitate and the crowd drifts off (the page
// does that, not the rules). At the end the crowd decides the room, and rapport decides their regard.
export const TYPES = ['tourist', 'influencer', 'critic', 'student', 'collector', 'curator'];
export const MOVE_PER_TYPE = 2, PULL = 1, STUNG = -2, GRACIOUS = 3, AHEAD = 1, BEHIND = 2, ROOM = 4, ROOM_THEIRS = 2, WARM = 3, COLD = -3;

// The crowd at the start: their pavilion, so a few are theirs already; how many depends on the race.
// gap = their rank minus ours (positive: we're ahead of them). Deterministic, spread across the kinds.
export function crowdOf(types, gap = 0) {
  const n = types.length, theirs = Math.max(2, Math.min(5, 4 - Math.round(gap / 25))), ours = Math.max(1, Math.min(4, 2 + Math.round(gap / 25)));
  // Interleave so that leanings are spread over kinds, not all the tourists one way.
  const order = types.map((t, i) => i).sort((a, b) => ((a * 7) % n) - ((b * 7) % n));
  const lean = new Array(n).fill(0);
  order.forEach((i, k) => { lean[i] = k < theirs ? -1 : k < theirs + ours ? 1 : 0; });
  return types.map((type, i) => ({ type, lean: lean[i], gone: false }));
}

export const count = crowd => {
  const c = { ours: 0, theirs: 0, open: 0, gone: 0 };
  for (const v of crowd) { if (v.gone) c.gone++; else if (v.lean > 0) c.ours++; else if (v.lean < 0) c.theirs++; else c.open++; }
  return c;
};
// On their own doorstep, a lead of one already rattles them; they're smug from a lead of two.
export function variantOf(crowd) { const c = count(crowd); return c.ours - c.theirs >= AHEAD ? 'ahead' : c.theirs - c.ours >= BEHIND ? 'behind' : 'even'; }

// One step toward us for up to k visitors of a kind (the undecided first, then theirs); returns who moved.
function win(crowd, type, k) {
  const moved = [];
  for (const want of [0, -1]) for (let i = 0; i < crowd.length && moved.length < k; i++) {
    const v = crowd[i]; if (v.gone || v.type !== type || v.lean !== want) continue;
    v.lean++; moved.push(i);
  }
  return moved;
}
// One visitor of a kind we didn't play to steps their way (ours first: they were ours to lose).
function lose(crowd, skip, prefer) {
  for (const want of [1, 0]) for (const i of prefer) {
    const v = crowd[i]; if (v.gone || skip.has(v.type) || v.lean !== want) continue;
    v.lean--; return i;
  }
  return -1;
}

// Apply a reply [tac, plays, rapport] to the state { crowd, r }. Returns { won: [i…], lost: [i…] } for the page.
// We win up to two visitors of each kind we play to (one if we play to two kinds; one more for a really sharp
// line or for pressing the point). They answer every time: one visitor of a kind we ignored goes to them, and
// one more if we've stung them (rapport −2 or lower), and one more if our line fell flat (it reached nobody). When we get on (a kind reply, rapport 3+), the crowd
// warms to it and one undecided visitor comes our way.
export function apply(state, [tac, plays, rapport], seed = 0) {
  const { crowd } = state, won = [], lost = [];
  const k = MOVE_PER_TYPE + (rapport <= -2 ? 1 : 0) - (plays.length > 1 ? 1 : 0) + (tac === 'press' ? 1 : 0);
  for (const type of plays) won.push(...win(crowd, type, Math.max(1, k)));
  state.r = Math.max(-5, Math.min(5, state.r + rapport));
  const n = crowd.length, prefer = Array.from({ length: n }, (_, j) => (j * 5 + seed) % n);
  const skip = new Set(plays);
  for (let p = 0; p < PULL + (state.r <= STUNG ? 1 : 0) + (won.length ? 0 : 1); p++) { const l = lose(crowd, p ? new Set() : skip, prefer.slice(p * 3).concat(prefer.slice(0, p * 3))); if (l >= 0) lost.push(l); }
  if (rapport >= 1 && state.r >= GRACIOUS) for (const t of TYPES) { const w = win(crowd, t, 1); if (w.length && crowd[w[0]].lean === 1) { won.push(...w); break; } if (w.length) { crowd[w[0]].lean--; } }
  return { won, lost };
}

// The crowd gets restless: the first visitor to wander off (undecided first, then ours, then theirs).
export function drift(crowd, seed = 0) {
  const n = crowd.length;
  for (const want of [0, 1, -1]) for (let j = 0; j < n; j++) { const i = (j * 7 + seed) % n, v = crowd[i]; if (!v.gone && v.lean === want) { v.gone = true; return i; } }
  return -1;
}

// How it ended. room: who the crowd went home with (it's their doorstep: we need a lead of 4, they need 2);
// regard: how they'll treat us.
export function verdict({ crowd, r }) {
  const c = count(crowd), lead = c.ours - c.theirs;
  const room = lead >= ROOM ? 'won' : -lead >= ROOM_THEIRS ? 'lost' : 'even', regard = r >= WARM ? 'warm' : r <= COLD ? 'cold' : 'even';
  const kind = room === 'won' ? (regard === 'warm' ? 'both' : 'room') : regard === 'warm' ? 'friends' : regard === 'cold' ? 'cold' : room === 'lost' ? 'lost' : 'draw';
  const byType = {};
  for (const v of crowd) if (!v.gone && v.lean > 0) byType[v.type] = (byType[v.type] || 0) + 1;
  return { kind, room, regard, r, ...c, byType, intro: r >= WARM };
}
