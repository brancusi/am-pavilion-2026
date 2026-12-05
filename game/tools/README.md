# Game tools

`bake-map.mjs` turns OpenStreetMap extracts into `../data/venice.json`, the game's grid of Venice.

```bash
node game/tools/bake-map.mjs
```

It reads these files from `.cache/` (git-ignored). `walks-osm.json` is the walks' own network,
written by `npm run walks`. Fetch the others from Overpass (https://overpass-api.de/api/interpreter,
POST `data=<query>`; when it is busy, try https://overpass.private.coffee/api/interpreter):

**game-osm-islands.json** — the island multipolygons (Venezia, Giudecca, San Giorgio, San Sebastiano)

```
[out:json][timeout:180];(rel(4817103);rel(2683672);rel(5311604);rel(14490388););out geom;
```

**game-osm-city.json** — canals, water, small islands, campi, parks, bridges

```
[out:json][timeout:180];
(
  way["natural"="coastline"](45.418,12.300,45.452,12.375);
  way["waterway"="canal"](45.418,12.300,45.452,12.375);
  way["natural"="water"](45.418,12.300,45.452,12.375);
  rel["natural"="water"]["name"](45.418,12.300,45.452,12.375);
  way["place"~"island|islet"](45.418,12.300,45.452,12.375);
  rel["place"~"island|islet"](45.418,12.300,45.452,12.375);
  way["highway"="pedestrian"]["area"="yes"](45.418,12.300,45.452,12.375);
  way["leisure"="park"](45.418,12.300,45.452,12.375);
  way["man_made"="bridge"](45.418,12.300,45.452,12.375);
);
out geom tags;
```

**game-osm-arsenale.json** — buildings, water and streets around the Arsenale

```
[out:json][timeout:120];
(
  way["building"](45.4312,12.3420,45.4405,12.3590);
  way["natural"="water"](45.4312,12.3420,45.4405,12.3590);
  rel["natural"="water"](45.4312,12.3420,45.4405,12.3590);
  way["highway"](45.4312,12.3420,45.4405,12.3590);
  way["leisure"~"park|garden"](45.4312,12.3420,45.4405,12.3590);
  way["landuse"](45.4312,12.3420,45.4405,12.3590);
);
out geom tags;
```

**game-osm-landmarks.json** — real buildings for the places people know by shape

```
[out:json][timeout:180];
(
  way["building"](45.4255,12.3500,45.4322,12.3660);
  way["building"](45.4318,12.3355,45.4362,12.3420);
  way["building"](45.4365,12.3340,45.4392,12.3375);
  way["building"](45.4295,12.3340,45.4322,12.3385);
  way["building"](45.4405,12.3195,45.4420,12.3235);
  way["leisure"="park"](45.4255,12.3500,45.4322,12.3660);
  way["landuse"="military"](45.430,12.340,45.442,12.362);
  rel["landuse"="military"](45.430,12.340,45.442,12.362);
);
out geom;
```

The bake is seeded, so the same extracts always give the same map. Map data © OpenStreetMap
contributors, ODbL: the credit has to be shown in the game.

## The Tesa's surroundings

`bake-tesa-site.mjs` (`npm run game:site`) bakes `../data/tesa-site.json`, the real world outside the hall in
the "inside the pavilion" view: the Navy's yard between the Celestia gate and the Canale delle Galeazze, its sheds
and walls, the Celestia's houses, the canal to its mouth on the north lagoon, Panama's Tesa 42 next door, and the
walk in (the site's own route, `resources/data/biennale_data.geojson`, the one on /visit). Everything lands in the
studio's game metres, taken from OSM's outline of the double shed (Tesa 41 and 42) so that Folio's hall sits in it.
It reads `game-osm-arsenale.json`, `game-osm-islands.json` and one more extract:

**game-osm-tesa-extra.json** — walls, gates and entrances round the Tesa, the military area

```
[out:json][timeout:90];
(
  way["barrier"](45.4355,12.3475,45.4398,12.3545);
  node["barrier"](45.4355,12.3475,45.4398,12.3545);
  node["entrance"](45.4355,12.3475,45.4398,12.3545);
  way["landuse"="military"](45.4300,12.3400,45.4420,12.3620);
  rel["landuse"="military"](45.4300,12.3400,45.4420,12.3620);
  way["man_made"](45.4355,12.3475,45.4398,12.3545);
  way["historic"](45.4355,12.3475,45.4398,12.3545);
  node["historic"](45.4355,12.3475,45.4398,12.3545);
);
out geom tags;
```

## The studio model

`bake-studio.py` bakes `../data/tesa41.glb` (about 2.3 MB, 1.3 MB gzipped) from Folio's model of Tesa 41.
It only reads Folio:

- the space `tesa_41_pavilion` (v2): the walls, doors, windows, floor and fixtures;
- the islands and the works' placements from the scene `2026-11-02_studio_setup` (v10; the Cross from v9);
- each work's part models and plaster colours.

```bash
npm run game:studio          # /usr/bin/python3 (needs Pillow); FOLIO_DATA and FOLIO_REPO override the paths
npm run game                 # serve the prototype at http://localhost:5080
```

The wall photographs are kept as textures; every other material is flattened to its average colour.
Fixtures become one box per connected part, and parts under 8 cm are dropped. Dense meshes are
clustered at 10 cm. Walls on the window side and the far end are named `…|front`, so the game can cut
them away. Each work is one node, `work|<slug>`.

## The website build

```bash
npm run game:build           # → resources/data/game/ (the bundle, venice.json, tesa41.glb)
```

`build.mjs` bundles `game/site/entry.js` with esbuild. The entry mounts the stage in a full-screen overlay;
the home page's card loads it on the first click. `poster-*.webp` in that folder (the card's still) is kept
across builds.

## Pavilions

`bake-pavilions.mjs` (`npm run game:pavilions`) writes `../data/pavilions.json` and the per-pavilion words
in `resources/i18n/<l>/game-pavilions.json` from `../pavilions/`: `copy.<l>.json` (card, crit, gossip),
`rivalry.<l>.json` (stats, school, debate claims, visits, toasts…), `press.json` (the critics' round-ups)
and `dossiers.json`, the research. The dossiers are **not in the repo**: their humour angles and
sensitivities are working notes, not for a public repo. They live in Dropbox
`the_studio/research_notes/Biennale 2026 pavilion dossiers (game)/` with the writers' briefs; copy
`dossiers.json` into `game/pavilions/` (gitignored) before baking. The baked files are committed, so
the site builds without it.
