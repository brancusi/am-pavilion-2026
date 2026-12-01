// Push a state into the running game (dev only):
//
//   npm run game:state talk-austria                  # a preset from game/dev/states/<name>.json
//   npm run game:state talk-austria talk.speaker=aram talk.picks='["flatter"]'   # with overrides (dotted paths, JSON values)
//   npm run game:state '{"talk":{"id":"austria"}}'   # or a state written out
//   npm run game:state talk-austria --open           # and open http://localhost:5080/play?dev
//
// The dev server (npm run game) keeps it and hands it to every page opened with ?dev, now and on every reload.
// What a state can hold is listed in game/dev/README.md.
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const port = Number(process.env.PORT || 5080), base = `http://localhost:${port}`;
const args = process.argv.slice(2), open = args.includes('--open');
const [first, ...rest] = args.filter(a => a !== '--open');
if (!first) { console.error('usage: npm run game:state <preset|json> [path=value …] [--open]'); process.exit(1); }
const preset = fileURLToPath(new URL(`../dev/states/${first}.json`, import.meta.url));
const state = first.trim().startsWith('{') ? JSON.parse(first) : existsSync(preset) ? JSON.parse(readFileSync(preset, 'utf8')) : null;
if (!state) { console.error(`no preset game/dev/states/${first}.json`); process.exit(1); }
for (const kv of rest) {
  const i = kv.indexOf('='), path = kv.slice(0, i).split('.'), raw = kv.slice(i + 1);
  let v; try { v = JSON.parse(raw); } catch { v = raw; }
  let o = state; for (const k of path.slice(0, -1)) o = o[k] ??= {};
  o[path.at(-1)] = v;
}
state.at = Date.now();   // a new push, even if the same state
const r = await fetch(`${base}/__dev/state`, { method: 'POST', body: JSON.stringify(state) }).then(r => r.json()).catch(() => null);
if (!r) { console.error(`the dev server isn't running: npm run game`); process.exit(1); }
console.log(`pushed to ${r.pages} page${r.pages === 1 ? '' : 's'}: ${JSON.stringify(state)}`);
if (open || !r.pages) { const url = `${base}/play?dev${state.lang && state.lang !== 'en' ? '&lang=' + state.lang : ''}`; console.log(url); if (open) execFileSync('open', [url]); }
