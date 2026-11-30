// A duel's shape: what the game needs from game/pavilions/duels/<id>.json besides the words (which go into
// the pavilion's catalogue). Shared by bake-pavilions.mjs and sim-duels.mjs.
//   { crowd: [type…], stages: [{ move, v: { even|ahead|behind: { tell: 0|1, r: [[tac, plays, rapport]…] } } }] }
export const VARIANTS = ['even', 'ahead', 'behind'];
export function shapeOf(d) {
  return {
    crowd: d.crowd,
    stages: d.stages.map(s => ({
      move: s.move,
      v: Object.fromEntries(VARIANTS.filter(v => s[v]).map(v => [v, { tell: s[v].tell ? 1 : 0, r: s[v].replies.map(r => [r.tac, r.plays, r.rapport]) }])),
    })),
  };
}
// Each text in a duel, as [key, {en, it, hy}], keyed the way the game looks them up (after "<id>.duel.").
export function* textsOf(d) {
  yield ['where', d.where]; yield ['intro', d.intro];
  for (const [k, o] of Object.entries(d.end)) yield ['end.' + k, o];
  for (const [i, s] of d.stages.entries()) for (const v of VARIANTS) {
    const n = s[v]; if (!n) continue;
    yield [`${i}.${v}.they`, n.they]; if (n.tell) yield [`${i}.${v}.tell`, n.tell];
    for (const [j, r] of n.replies.entries()) { yield [`${i}.${v}.r${j}.text`, r.text]; yield [`${i}.${v}.r${j}.react`, r.react]; }
  }
}
