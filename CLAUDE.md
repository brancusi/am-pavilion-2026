# Armenian Pavilion 2026 site — working notes

The map of the repo is in `README.md`; recent history in `CHANGELOG.md`. This file is how we work.

## Ground rules

- **Zero layout shift.** Every page stays at CLS 0.0000 at 1440 and 390 wide. Give every image, film
  and late-loading block its footprint (aspect ratio, fixed height, or a Suspense `:fallback` of the same
  size). Check with `npm run qa:cls -- http://localhost:4200 [paths…]` before shipping, and
  `npm run qa:cls -- https://armenianpavilion.org | grep -v 0.0000` (prints nothing) after.
- **Lazy by default.** Pages are shadow-cljs modules loaded with `lazy-component`; heavy code (Mapbox,
  Three.js, Mux Player, the living grounds) loads only when it is about to be on screen
  (IntersectionObserver), and anything animated stops while off screen and under reduced motion.
- **Media is immutable.** R2 images (`npm run media`) are cached for a year: replace by uploading under a
  new key. Films are Mux public playback ids; never change or delete an asset's playback settings.
- **Public repo: no keys, no private details.** Keys live in Worker secrets (`wrangler secret put`), the
  keychain or `~/.config`, never in a file here; no home-folder paths, personal emails or anything from the
  staffing folder. `npm run qa:secrets` (gitleaks, rules in `.gitleaks.toml`) runs before every ship, as a
  pre-commit hook (`git config core.hooksPath .githooks`, once per clone) and in the "Secrets" GitHub
  workflow; GitHub secret scanning and push protection are on. Research and working notes that
  shouldn't be public stay in Dropbox (e.g. the game's pavilion dossiers).
- **Ship with the `push-to-production` skill**, after each round of fixes, not only at the end.
  Never stage dev output under `public/` (js, css, data, images, fonts, financial-reports); commit
  `release/` on its own as "Release build <hash>".
- **Three languages.** English at `/`, Italian at `/it/…`, Armenian (Eastern) at `/hy/…`. No words in
  code: every string lives in `resources/i18n/<locale>/<domain>.json` (ICU MessageFormat, FormatJS), looked
  up with `(t :domain/key)`; internal links go through `i18n/href`. New or changed copy is written in all
  three languages in the same change, and `npm run i18n:check` passes before shipping. How it works and
  the translation style guide: `docs/i18n.md`. Armenian copy is for native review before it is final.
- Running text says **"Armenian Pavilion"** (the official name stays "Pavilion of the Republic of Armenia…").
- **Identity: Ayb (Ա), adopted 11 Nov 2026.** Logos, tokens, letterhead and press-release templates
  and the rules are in Dropbox `the_studio/marketing/identity/amp/` (start with its `README.md`, then
  `BRAND.md`). Anything printed or designed for the pavilion follows it; the blue "P R A" wordmark is retired.
- Copy the user has flagged as undecided stays as it is until they decide. Supporter names, tiers and
  order (`src/amp/pages/landing/supporters.cljs`) are theirs to set; the press kit lists supporters too.

## Release

```bash
MISE_CLOJURE_VERSION=1.12.6.1673 MISE_JAVA_VERSION=temurin-21.0.12+8.0.LTS npm run release
npx wrangler deploy --message "Release build <hash>"
```

`release/` is what Cloudflare serves, and a Caption Genius press Sync deploys whatever is in it: never
leave an unshipped or preview build there (`git checkout -- release` after a preview upload).
Review builds: `npx wrangler versions upload --preview-alias <name>` →
`https://<name>-am-pavilion.armenianpavilion.workers.dev`.

## How the site behaves (read before changing these)

- **Languages** — `src/amp/i18n.cljs` (lookups, `defcatalog` inlines a page's catalogs into its module),
  `amp.services.router` (every route per locale; sets the locale before rendering), `amp.ui.lang-switch`.
  Long fetched content (Portage sheets, the story) has per-locale files beside the English
  (`resources/data/portage/<locale>/<sheet>.html`). The Worker gives `/it` and `/hy` pages their
  language, previews (`resources/i18n/<locale>/meta.json`) and hreflang links. Armenian uses Noto Sans
  Armenian; `:root[lang="hy"]` rules at the end of tailwind.css keep labels in normal case.
- **Page transitions and first paint** — `src/amp/ui/section_transitioner.cljs`. One page on screen at a
  time. A new page is held invisible (`.ap-stage:not([data-shown])`) at the height it had last time
  (localStorage `ap:h:<path>:<width/40>`), shown with a 0.24 s blur-fade once its content and fonts are
  in, and the footer (`.ap-foot`) fades in only once the page height has settled (`data-settled`). So the
  footer never shows over unfilled space and late font swaps happen while hidden.
- **Fonts** — `src/amp/core.cljs` waits up to 1.2 s for the fonts before the first render.
- **Scroll** — manual restoration in `src/amp/services/router.cljs`; the transitioner runs the held
  scroll (`flush-scroll!`) once the new page is in. On phones, `amp.utils.zoom-anchor` puts the reader back
  where they were if a pinch moved the page (`?zoomdebug` shows what happened); `amp.utils.gesture` stops
  the end of a pinch counting as a tap on the back-to-top buttons.
- **Link previews** — `cloudflare/site/worker.js` rewrites meta tags for `/blog/*`, `/films/*`, `/press*`
  (see `run_worker_first` in `wrangler.jsonc`); `build/og-posts.js` writes its posts/films JSON.
- **Living grounds** (home, The Unit chapter) — plain JS in `resources/data/grounds/`: `engine.js`
  (helpers, Life, iso), `player.js` (manifest of 20 pieces, picker, pause/next, `?ground=<id>` to lock
  one), `01-…20-*.js` (one piece each, `Grounds.register({id, create(env)})`, drawn inside
  `env.stage`, clear of `G.sheltered`). Loaded by `use-living-ground` in `pages/landing/page.cljs` only
  near the chapter. The signatures and ideas in the manifest are placeholders until the user supplies
  real ones. The chapter's colour clock is the CSS `ap-ground` animation (49 s, 7 s per pigment).
- **Walks** (`/walks`, home teaser) — the plan is `scripts/walks/plan.json`; `npm run walks` routes it
  (OSM cached in `.cache/`) and writes `resources/data/walks/` plus the generated `src/amp/data/walks.cljs`
  (don't edit). Films and photos per walk are in `src/amp/data/walk_media.cljs`. Films are plain mp4 loops
  on R2 `walks/films/<id>.mp4` (upload with `wrangler r2 object put … --remote`), graded from the NAS
  originals, not Mux. Stops for walks 3–10 and departure times are proposals until the user confirms.
- **Press** — two sources. The image list on `/press` comes from the Caption Genius project
  "Pavilion — Press" via `scripts/press.mjs` / `press-sync.sh` (don't hand-edit
  `resources/data/press/`). The home page's works gallery and On the bench follow the same project:
  `scripts/press-home.mjs` (run by `press.mjs`) picks the images by their `home` field (works / bench /
  none; blank: pavilion, renderings and process go in the gallery) and writes `home.json`, which the page
  fetches, plus the build's copy `src/amp/data/press_home.cljs` (generated; don't edit). Alt text is the
  `alt` field. The Caption Genius writer copies its window's store over the work dir's: write values
  through the window, never into the files. The press kit text (both languages) is generated by `npm run press:kit` from
  the Markdown in Dropbox `the_studio/public_relations/press_kit/` into `src/amp/data/press_kit.cljs`:
  change the Markdown and regenerate, never the generated file.

## QA

- `npm run qa:cls` — layout-shift sweep (buffered observer, both widths).
- For first-paint problems, test throttled (latency 150 ms, 1.6 Mbps, CPU ×4) against a release build
  served with an SPA fallback (`npx serve -s release -l 5055`); the dev build is too heavy to judge.
- Check 1440 and 390, light and dark, before calling a visual change done.
