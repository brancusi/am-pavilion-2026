// Check the talk-shop scripts (game/pavilions/talks/<id>.json) before they ship:
//
//   node game/tools/check-talks.mjs [ids…]      (all of them when none are given)
//
// Each script: version 4, three paths, each with an opener, three rounds (a topic, their line, and the four moves,
// each with a hit and a miss) and its six endings; every line in English, Italian and Armenian; each speaker
// "us" or "them"; lines kept short (they're typed into comic bubbles); likes in −1…1; a face in game/avatars/.
// A quiet talk (kind "quiet", the pavilions with no contest) has instead, per path, an opener, three rounds of
// three asks (what we say, and the exchange it starts) and closing lines; no likes, crowd or endings.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const dir = new URL('../pavilions/talks/', import.meta.url), av = new URL('../avatars/', import.meta.url);
const LANGS = ['en', 'it', 'hy'], MOVES = ['flatter', 'needle', 'dazzle', 'level'], ENDS = ['both', 'room', 'friends', 'cold', 'lost', 'draw'];
const MAX_WORDS = 18;
const scenes = new URL('../scenes/', import.meta.url);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
let bad = 0;
for (const id of ids) {
  const errs = [], warn = [];
  let s;
  try { s = JSON.parse(readFileSync(new URL(id + '.json', dir), 'utf8')); } catch (e) { console.log(`✗ ${id}: ${e.message}`); bad++; continue; }
  const text = (o, at) => {
    if (!o || typeof o !== 'object') return errs.push(`${at}: missing`);
    for (const l of LANGS) if (typeof o[l] !== 'string' || !o[l].trim()) errs.push(`${at}: no ${l}`);
    const n = (o.en || '').split(/\s+/).filter(Boolean).length; if (n > MAX_WORDS) warn.push(`${at}: ${n} words`);
  };
  const lines = (ls, at) => {
    if (!Array.isArray(ls) || !ls.length) return errs.push(`${at}: no lines`);
    ls.forEach((l, i) => { if (!['us', 'them'].includes(l[0])) errs.push(`${at}[${i}]: speaker ${l[0]}`); text(l[1], `${at}[${i}]`); });
  };
  if (s.id !== id) errs.push(`id ${s.id}`);
  if (s.version !== 4) errs.push(`version ${s.version}`);
  text(s.where, 'where'); text(s.them?.name, 'them.name');
  if (!existsSync(new URL((s.them?.avatar || id) + '.svg', av))) errs.push(`no avatar ${s.them?.avatar || id}.svg`);
  const quiet = s.kind === 'quiet';
  if (!existsSync(new URL(id + '.svg', scenes))) errs.push(`no scene ${id}.svg`);
  if (!quiet) for (const m of MOVES) if (![-1, 0, 1].includes(s.likes?.[m])) errs.push(`likes.${m}`);
  if (!quiet && (!Array.isArray(s.crowd) || s.crowd.length !== 12)) errs.push('crowd: 12 kinds');
  if (!Array.isArray(s.paths) || s.paths.length !== 3) errs.push('paths: 3');
  const topics = new Set();
  (s.paths || []).forEach((p, pi) => {
    const P = `paths[${pi}]`;
    if (!p.id) errs.push(`${P}.id`);
    lines(p.open, `${P}.open`);
    if (!Array.isArray(p.rounds) || p.rounds.length !== 3) errs.push(`${P}.rounds: 3`);
    (p.rounds || []).forEach((r, ri) => {
      const R = `${P}.rounds[${ri}]`;
      text(r.topic, `${R}.topic`); text(r.them, `${R}.them`);
      if (topics.has(r.topic?.en)) errs.push(`${R}: topic "${r.topic.en}" twice`); topics.add(r.topic?.en);
      if (quiet) {
        if (!Array.isArray(r.asks) || r.asks.length !== 3) errs.push(`${R}.asks: 3`);
        (r.asks || []).forEach((a, ai) => { text(a.say, `${R}.asks[${ai}].say`); lines(a.lines, `${R}.asks[${ai}].lines`); });
      } else for (const m of MOVES) { lines(r[m]?.hit, `${R}.${m}.hit`); lines(r[m]?.miss, `${R}.${m}.miss`); }
    });
    if (quiet) lines(p.close, `${P}.close`);
    else for (const k of ENDS) text(p.end?.[k] || s.end?.[k], `${P}.end.${k}`);
  });
  if (errs.length) { bad++; console.log(`✗ ${id}: ${errs.length} problems`); errs.slice(0, 12).forEach(e => console.log('   ' + e)); }
  else console.log(`✓ ${id}${warn.length ? ` (${warn.length} long lines: ${warn.slice(0, 3).join('; ')})` : ''}`);
}
process.exit(bad ? 1 : 0);
