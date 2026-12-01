# THE STUDIO: pushing a state (dev)

Run the game locally and open it with `?dev`:

```bash
npm run game                                  # http://localhost:5080
open "http://localhost:5080/play?dev"         # the game alone, full window, as the site shows it
```

A `?dev` page listens to the dev server. Push a state and every open `?dev` page jumps to it; the page also
boots into the last state pushed, and reloads itself (back into that state) when a file under `game/` or the
game's catalogues changes.

```bash
npm run game:state talk-austria                                  # a preset: game/dev/states/<name>.json
npm run game:state talk-austria talk.speaker=aram                # with overrides (dotted path = JSON value)
npm run game:state talk-austria talk.picks='["needle"]' talk.outcomes='["miss"]'
npm run game:state '{"talk":{"id":"austria"},"lang":"it"}'      # written out
npm run game:state talk-austria --open                           # and open the page
npm run game:state talk-austria-pick                             # the picker: who talks shop (Zadik or Aram)
npm run game:state talk-austria-aram                             # Aram goes
npm run game:state talk-austria-snap                             # Aram, two flops behind him: he snaps in round 3
```


## What a state holds

| Key | Meaning |
|---|---|
| `lang` | `en`, `it` or `hy` (the page reloads in that language) |
| `skip` | skip the splash, How to play and the opening cards (default `true`) |
| `speed` | the clock: `0` paused, `1`, `2`, `4` |
| `view` | `city` or `studio` |
| `day`, `money`, `tony`, `buzz`, `followers`, `heard` | the season's numbers |
| `team` | skills to set, e.g. `{"zadik": {"cunning": 4}}` (charm, cunning, learning, presence: 1–5) |
| `talk` | open a talk: `{"id": "austria", "speaker": "zadik", "picks": [...], "outcomes": [...], "seed": 1}`. `picks` plays the first rounds instantly with those moves (`flatter`, `needle`, `dazzle`, `level`), `outcomes` forces `hit` or `miss` round by round, `seed` fixes the dice. |
| `duel` | open the old battle of wits for a pavilion id |
