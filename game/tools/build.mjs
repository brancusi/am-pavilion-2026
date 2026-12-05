// Build THE STUDIO for the website:
//
//   npm run game:build
//
// Bundles game/site/entry.js (the stage, the city, the studio and Three.js from node_modules) with esbuild
// into resources/data/game/, which the site's data:dev / data:release copy to /data/game/. The page loads
// the-studio.js?v=<git hash> on the first click; the chunks it imports carry a content hash. The map
// (venice.json) and the studio model (tesa41.glb) are copied beside them, since the game fetches them
// relative to its own code, and so are its words: resources/i18n/<locale>/game.json becomes i18n/<locale>.json,
// fetched with a hash of all three (__TSG_I18N__) so new code never reads old words from a cache. Re-run after
// any change under game/prototype/ or game/data/, or to the game.json catalogues.
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const out = join(repo, 'resources/data/game');
const keep = f => f.startsWith('poster-');            // the card's still, made by hand

mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (!keep(f)) rmSync(join(out, f), { recursive: true });

const LOCALES = ['en', 'it', 'hy'], catalog = l => join(repo, 'resources/i18n', l, 'game.json');
const pavCat = l => join(repo, 'resources/i18n', l, 'game-pavilions.json');
const stamp = createHash('sha256').update(LOCALES.flatMap(l => [readFileSync(catalog(l)), readFileSync(pavCat(l))]).join('\0')).digest('hex').slice(0, 10);

await build({
  entryPoints: { 'the-studio': join(repo, 'game/site/entry.js') },
  bundle: true, splitting: true, format: 'esm', target: 'es2022',
  minify: true, legalComments: 'none', chunkNames: '[name]-[hash]',
  outdir: out, logLevel: 'warning', define: { __TSG_I18N__: JSON.stringify(stamp) },
});
for (const f of ['venice.json', 'turf.json', 'tesa41.glb', 'tesa-site.json', 'pavilions.json']) cpSync(join(repo, 'game/data', f), join(out, f));
mkdirSync(join(out, 'audio'));
for (const f of readdirSync(join(repo, 'game/audio'))) if (f.endsWith('.mp3')) cpSync(join(repo, 'game/audio', f), join(out, 'audio', f));
// The duels' shapes (baked by bake-pavilions.mjs), fetched when a duel opens.
mkdirSync(join(out, 'duels'));
for (const f of readdirSync(join(repo, 'game/data/duels'))) cpSync(join(repo, 'game/data/duels', f), join(out, 'duels', f));
// The pavilions' artworks as paper-cutout scenes (game/scenes/<id>.svg), fetched when a duel opens.
mkdirSync(join(out, 'scenes'));
for (const f of readdirSync(join(repo, 'game/scenes'))) if (f.endsWith('.svg')) cpSync(join(repo, 'game/scenes', f), join(out, 'scenes', f));
// The fonts (game/fonts), fetched by the @font-face rules stage.js writes.
mkdirSync(join(out, 'fonts'));
for (const f of readdirSync(join(repo, 'game/fonts'))) if (f.endsWith('.woff2')) cpSync(join(repo, 'game/fonts', f), join(out, 'fonts', f));
// Talking shop: the scripts (game/pavilions/talks/<id>.json) and the faces (game/avatars/<who>.svg). A script's
// `note` is the writers' brief (persona and do-not list): it stays in the repo and is never served.
for (const [from, to, ext] of [['game/pavilions/talks', 'talks', '.json'], ['game/avatars', 'avatars', '.svg']]) {
  mkdirSync(join(out, to));
  for (const f of readdirSync(join(repo, from))) {
    if (!f.endsWith(ext)) continue;
    if (ext !== '.json') { cpSync(join(repo, from, f), join(out, to, f)); continue; }
    const { note, ...script } = JSON.parse(readFileSync(join(repo, from, f), 'utf8'));
    writeFileSync(join(out, to, f), JSON.stringify(script));
  }
}
// The pavilions' words, one small file per pavilion and language, fetched only when that pavilion speaks.
for (const l of LOCALES) {
  const by = {};
  for (const [k, v] of Object.entries(JSON.parse(readFileSync(pavCat(l), 'utf8')))) { const i = k.indexOf('.'); (by[k.slice(0, i)] ||= {})[k.slice(i + 1)] = v; }
  mkdirSync(join(out, 'pavilions', l), { recursive: true });
  for (const [id, w] of Object.entries(by)) writeFileSync(join(out, 'pavilions', l, id + '.json'), JSON.stringify(w));
}
mkdirSync(join(out, 'i18n'));
for (const l of LOCALES) cpSync(catalog(l), join(out, 'i18n', `${l}.json`));

for (const f of readdirSync(out).sort()) if (!['i18n', 'audio', 'pavilions', 'scenes', 'duels', 'talks', 'avatars', 'fonts'].includes(f)) console.log(`${(statSync(join(out, f)).size / 1024).toFixed(0).padStart(6)} KB  ${f}`);
