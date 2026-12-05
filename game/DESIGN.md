# THE STUDIO — game design

The game is called **THE STUDIO** (Aram, 2026-11-29). A top-down, GTA 1-style time-management game about running the Armenian Pavilion's
studio, Tesa 41 in the Arsenale, from 5 May to 22 November. It lives on the website as one lazily
loaded module that the visitor starts from the landing page.

The design bible with the live art-style prototype is the artifact
https://claude.ai/artifact/DoB9voroB37S5P31tobuWA (source: `prototype/index.html`, with the city in
`prototype/proto.js` and the studio interior in `prototype/studio.js`). This file holds the numbers
and the rules the code follows. When they change, change them here first.

Run it locally with `npm run game` (http://localhost:5080). It serves `prototype/` with `data/` beside it, the
way the artifact publishes them. The artifact can't serve `.glb`, so it is sent the same model as glTF JSON
(`tesa41.json`); `studio.js` falls back to that.

**How it plays:** you set tasks and the game runs them. Order a barge, put students on casting, plan
a walk and press Go. Nothing is steered or micromanaged. When something needs a decision, a card
pauses the clock (see Cards). The fun is in the planning, and in watching the plan meet Venice.

## Win, lose, length

- **Win:** the Golden Lion on 22 November, to the pavilion with the best score (below). Runners-up:
  a special mention (2nd–3rd), or the public's favourite (most advocates).
- **Lose:** run out of money twice. Three days below zero and the bank calls: close for a week, once (no wages,
  no visitors, the rent drops to €100 and the bank waits; Tony still pays, but cools), or a one-off rescue (Tony's advance €8,000, Tony −15; an Instagram fundraiser from the
  followers; a unit sold cheap to a dealer). After a closure, five more days below zero and the Armenian
  Pavilion closes for good. Or a third strike from the Navy.
- **Length:** 202 days on one clock, about 40 minutes a run.
  - *Studio time:* a day (08:00–20:00) takes 12 s at 1×.
  - *Street time:* while a walk, a delivery or a VIP boat is out, the clock drops to one game minute
    a second, so a 25-minute walk plays for 25 s. Speeds: pause, 1×, 2×, 4×.

## The loop

Order → land → make → walk → show → talk → visit → pay → order. Every step competes for the same
money, the same students and Julda's one pair of hands.

## The game in one page (proposal, 2026-12-01)

Aram, 2026-12-01: rework "inside the pavilion" into a place people want to explore, and make producing work a
core mechanic. The boards are on the design canvas https://claude.ai/artifact/BCRYwWETiJNsdf8zojmtSK, page
"The Tesa". Nothing below is built yet; the numbers are first guesses, to be tuned with the sims.

**One goal:** be the pavilion everyone talks about on 22 November and take the Golden Lion (score below,
unchanged: jury 40, press 30, word of mouth 30).

**Two places, one loop:** the studio, where work is made, and the city, where it is shown and talked about.

1. **Make** (the Tesa): queue works, crew them with students, feed them materials, find them a place.
2. **Show**: on the floor for visitors, and out on walks, the performance. A good work makes a walk land.
3. **Talk shop** with the other pavilions. A strong show is your best line; a weak one is theirs.
4. **Standing** comes back from both: one number per pavilion plus one for the public, added up into the
   rank. Standing lifts the students' spirit, and spirit makes the next work better. Back to 1.

Tony sits beside the loop: he pays when the work is good and holds back when it isn't.

**Six rules**

1. Works are the point. Everything else exists to make better ones and get them seen.
2. Quality = craft × spirit. Craft is the crew's level against the work's; spirit is whether they believe
   in it. Fatigue, heat and nerves fold into spirit instead of being separate needs on screen.
3. Space is the hard limit: two casting tables, eight storage slots, five gallery bays. A work with nowhere
   to go stops the line.
4. Standing is earned outside, through walks and talk shop. It is the rank, and it feeds spirit.
5. Money follows quality: Tony's stipend and the sales follow the quality of what is on show.
6. Two people, never enough: Zadik and Aram are needed at the tables, on the walks and in the talks.
   Every morning you choose where they are.

**A day:** morning, set the queue, the crew and who goes out. During the day it runs on its own: boats come and
go, and cards interrupt. In the evening, works come out for review, then the ticker and the rank.
**A week:** one walk, one or two talks, a barge. Something breaks; something lands.

**Lose:** run out of money twice (as now), or the hall goes quiet, with no new work on the floor for two weeks.

## Making the work (proposal, 2026-12-01)

### The Tesa and its little world

- The hall keeps Tesa 41's 27 × 17 m, redrawn as stations you can tap. Each station tells you what
  happens there and what state it is in, and gives you something true to learn, such as how plaster sets, why
  pigment goes into the wet mix, or what the Arsenale's tese were. The stations are the order board,
  materials, molds, the two casting tables, curing racks, finishing, storage, the skip, the water door, the
  break table on the quay, Julda's desk, and the gallery bays. Works on show are tappable too.
- The model runs out into the real site (OpenStreetMap, `tools/bake-tesa-site.mjs`): the hall's glazed doors open
  onto the quay of the Canale delle Galeazze, which is also where boats tie up (the water door). Next door, through
  the north wall, is Tesa 42, Panama's pavilion, the only other one inside the Navy's walls. Visitors come from the
  Biennale up through Castello to Campo della Celestia, in at the Navy's Celestia gate, across the yard and down the
  quay, past Panama's doors to ours: the walk is drawn in pink and people walk it. The canal runs north to its mouth
  on the lagoon, under the Fondamenta's bridge (the twin towers belong to the south water gate by the Porta Magna,
  not this one). Barges with plaster, the topo, Tony's water taxi, the Navy's launch, a sandolo and the vaporetto
  along the Fondamente Nove all move on it. We look in from over the canal, so the doors end, the south wall and
  whatever stands south of the hall are cut low.
- **Next door** (`rivals.js`): one walk brings visitors to both doors, so while we're on good terms some of
  Panama's come on to us every day. About once a week something comes up between the two halls (their 20 m
  hammock down at one end, our plaster dust on their indigo, the Navy shutting the Celestia gate early, a shared
  sign at that gate), and how we answer moves the standing.
- Everything is drawn in code and printed in riso inks (see the canvas), so a work cast in a new colour can be
  "printed" live.

### Orders and the queue

- Works are produced from **orders** on the board. The catalogue lists what the studio can make with size (S,
  M, L, XL), crew, materials and days. Recipes are as in Works above.
- Two casting tables mean two orders in production at once; up to three more wait. An order starts when both
  its crew and its materials are free.
- Crew per order: unit 2, slab 3, the Flag (six units) 3, column 4, Who's Afraid 5, Big Red 6.
- **Size and intricacy unlock by level.** Level 1: units. Level 2: slabs and matched multiples (the Flag).
  Level 3: columns, panels and engraved detail (Who's Afraid, The Seven). Level 4: walls and Big Red. Level 5:
  commissions (a collector's colour, a pavilion's request).

### Students: recruit, inspire, train

- **Recruit** by visiting Prof. Mazzoni's class. It takes half a day of Zadik or Aram. Who signs up follows our
  standing, and a strong week brings level 2s.
- **Experience** comes from every finished work and every walk carried; a cracked cast still teaches a
  little. The crew's level is the average of who is at the table.
- **Spirit** (0–100, per student) is the one mood number. It follows standing, drifts down with repetitive
  orders, long days and heat, and goes up when someone explains why the work matters.
- **Inspire** is a short talk in the talk-shop comic strip: three rounds, three ways to put it.
  - *Explain the idea.* Why multiples, why plaster, why the walk. Works on the curious; needs Zadik.
  - *Encourage their hands.* Quick, and works on the tired.
  - *Show them.* Take them on the next walk. It costs a day and lasts a week.

  Read the student right and spirit jumps; preach at someone who wanted a coffee and it drops.

### Quality

`quality = craft × spirit`, as a 0–100 score with four parts shown on the review card:

- **craft:** crew level against the work's level;
- **finish:** time in finishing, whether the racks were rushed;
- **match:** how alike the pieces of a multiple are;
- **spirit:** as above.

Good standing with visitors and pavilions keeps spirit up, and the work comes out well. Poor standing gives
subpar work: visitors enjoy it less, it gives talk shop less to say, and Tony is not pleased. Below 25 the cast
fails, as now.

### Placing the work

- A finished work must go somewhere: a **bay** on the gallery floor (seen by visitors), a **storage** slot
  (waits, wrapped), or out on a **walk** by boat. A full floor and full storage stop the tables.
- The floor is laid out by dragging works onto bays in a top-down view. The hall score rewards:
  - breathing room around each work (Zadik: "Leave a space, so they breathe.");
  - a strong first sight from the doors;
  - a visitor route that loops past every bay.

  It penalises small works far from Julda's desk (theft) and a workshop visitors can see into.

### Review

When a work comes out of finishing, an alert says it is ready for review. The review card shows the work
printed from several angles: three-quarter, front, side, from above, and, once it has walked, on the street.
With them come its quality and parts, who will like it (visitors, jury, the pavilions it touches), and Tony's
verdict. You then put it on show, send it on a walk, store it, or recast a weak piece. The crew gains
experience.

### Built (2026-12-01)

- Code: `prototype/make.js` (the model: catalogue, queue, line, crew, quality, placing, hall score; no DOM),
  `prototype/art.js` (each work as boxes, drawn clean in its own colours in the hall and on paper),
  `prototype/tesa-ui.js` + `tesa-css.js` (the station panel and the boards: work orders, the crew and
  Inspire, the floor, the review card). `studio.js` draws the bays, the works where they are, and the
  pins; `proto.js` runs the line with the clock and ties it to walks, barges, money and visitors.
- Folio's eight placed works and the Seven stay as the fixed opening show (tappable, with a note each).
  The season's new works go on five taped bays on free floor (`BAYS` in make.js).
- The Flag and Carrying start wrapped in storage; walks take works out (a Flag counts six units) and bring
  them home "walked", which adds the street view to their review card. Carriers are the free crew.
- Levels rise on a curve (`XP_AT`): level 2 about two weeks in, 3 about six, 4 about three months. The
  studio's level is the average of its six best students; Zadik and Aram raise craft at the tables but
  not the level.
- A full floor and full storage stop the tables, so any work can be **broken up** (into the skip, two
  taps) to make room. Selling a work to Tony is a possible second outlet, not built.
- The hall going quiet (no new work on the floor for two weeks) ends the game, with warnings at 7 and 11
  days. A barge is €999 (plaster, pigment, resin and a little ply and foam).
- Numbers are first guesses from the boards, not tuned.

## Money

| | |
|---|---|
| Start | €34,000 on 5 May |
| Tony's stipend | €650/day at mood ≥ 60; €325 at 35–59; nothing below 35. Mood starts at 64; −1/day, −2 after a week without press (from the second week), −3 while closed |
| Donation box | ≈ €2 per visitor, more from advocates |
| Students | €60/day each, lunch €12, coffee break €3 |
| Public toilet | €1.50 (San Marco, Rialto, Accademia, the station, the Giardini only) |
| Vaporetto | €9.50 per person per ride; units only, one each |
| Water taxi | €110 a ride, +€30 a stop; slabs fit |
| Topo (work boat) | €350 half day, booked a day ahead; anything fits |
| Gondola showing | €180 for 30 min |
| Permit | €60, requested ≥ 3 days ahead |
| Fine | €250–500, plus 20–40 min held; three fines → walks banned 14 days |
| Medical visit | €150; the student is off 2 days |
| Trash haul | €220, or €140 on the Tuesday round if booked 2 days ahead |
| PR | press release €150, social €250/day, posters €400 (5 days), evening event €1,200 |
| Studio running costs | €300/day (rent share, insurance, invigilators, utilities) |
| Sales | collectors (see Collectors), Tony's gallery takes half |

The money is tuned with `npm run game:sim:money` (`tools/sim-economy.mjs`): an idle studio closes around
early July; a casual one closes about half the time; a steady one (a walk every few days, weekly
press, an evening a month) survives with a couple of thousand to spare; hiring big without cutting back
closes by mid-June. Julda warns when the money will last three weeks or less.

## Materials and deliveries

| Material | Unit | Price | Lead | Store | Catch |
|---|---|---|---|---|---|
| Plaster | 25 kg bag | €18 | 2 d | 60 | above 80% humidity, 5%/day of stock near the door spoils |
| Pigment | 1 kg tin × 7 colours | €45 | 5 d | 30 | red and blue sell out after a hit walk |
| Foam | 2 × 1 m sheet | €22 | 3 d | 20 | bulky: counts double on the barge |
| Wood | plywood sheet | €35 | 3 d | 15 | molds wear out (below) |
| Resin | 10 kg pail | €95 | 4 d | 12 | pot life halves above 28 °C |

- Orders go by truck to Tronchetto, then by barge (€180 a run, ≤ 1.5 t) to the Arsenale water gate.
- Every delivery has a 2-hour slot. Julda or two students must be at the gate. A missed slot costs
  €90 and a day.
- No landings on Sundays or on Navy exercise days, which are announced 1–2 days ahead.

## Works

| Work | Recipe | Mold (lasts) | Cure | Carriers | Pace | Ground | Permit | Impact |
|---|---|---|---|---|---|---|---|---|
| Unit (S) | 1 plaster, ¼ pigment, ¼ resin | 1 wood + ½ foam (12 casts) | 1 d | 1 | 65 m/min | any calle; vaporetto | base | 1 |
| Slab (M) | 4 plaster, 1 pigment, 1 resin | 2 wood + 1 foam (6) | 2 d | 2 | 50 m/min | calli ≥ 2 m; water taxi | −10 pts | 3 |
| Column (L) | 10 plaster, 2 pigment, 2 resin | 4 wood + 3 foam (3) | 4 d | 4 + trolley | 30 m/min | MAIN, CAMPO, QUAY, BRIDGE (slow) | −25 pts | 8 |
| Wall (XL) | 12 units on a pallet | — | — | topo only | — | water | −40 pts | 20 |

- Cure takes +1 day above 80% humidity.
- **Quality** (0–100) = student skill (40–80) − fatigue − heat − nerves (+15 error while Tony is in)
  ± noise. Below 25 the cast fails and the materials are lost. Impact × quality / 70.
- **The set:** works on show whose colours spell the studio's nine tiles (t red, h blue, e yellow,
  s turquoise, t red, u pink, d brick, i blue, o night) give +25% impact while all nine are up.
- Each cast leaves debris in the skip: 5 kg (S), 20 kg (M), 50 kg (L). The skip holds 1,000 kg.
  Full, the studio looks worse (−20% on visits). At 120% the Navy complains: a €200 fine and a strike.

## Students

Six to start; up to thirty, from Prof. Gianpaolo Mazzoni's sculpture class at the Accademia di Belle
Arti. Each student has a job (molds, casting, finishing, the skip, unloading, a walk) that they loop
through on their own; you only move them between jobs.

| Need | Drains | Refill |
|---|---|---|
| Energy | 1%/min carrying × size (S 1, M 1.5, L 2.5), × 1.5 in July–August midday | break in a campo, end of day |
| Hunger | lunch due by 14:00 | €12 lunch |
| Bladder | every ~3 h | €1.50 toilet; none on the route → they leave the line for 10 min |
| Heat | sunny cells (MAIN, QUAY, CAMPO) in the heat; shade in CALLE | water €1, shade |
| Nerves | Tony in the studio, police, crowds | calm days |

At 100 heat a student gets heatstroke: a €150 medical visit and 2 days off. Skill grows +1 per 5 good casts.

## Walks

1. **Plan.** Pick the works and carriers (1 to 30 people), then the stops and how long to show at
   each. The route is drawn for you along the cheapest way and can be pulled through other places.
   The route is what the permit covers. It is drawn on the map, dashed red, with numbered stops.
2. **Permit.** €60, ≥ 3 days ahead. P(approve) = 80% − size (M 10, L 25, XL 40) − 15 per busy
   place on the route (San Marco, Rialto, Accademia, Strada Nova, Ferrovia) − 10 at weekends − 5 per
   past fine + 10 per half day of Julda in the permits office + 5 after recent press. Clamped 5–95%.
3. **Go.** With a permit, or without after a refusal. From here the walk runs itself: no steering.
   The leader follows the route and everyone else follows the leader's trail.
4. **Crowds.** Speed × 3 / tourists in the cell, once that count passes 3. Every bump adds wobble. On a
   bridge: P(fall) = 3% × size × (1 + fatigue). A fall chips a work (−15% impact) or breaks an S/M
   (20%). Rialto at noon is the classic trap.
5. **Show.** Set the works down in a campo for 15–60 game minutes. Buzz = watchers × impact ×
   PR multiplier.
6. **Vigili.** They patrol the busy places. Without a permit, being spotted inside one, or showing
   anywhere, means a fine and a hold.
7. **Home.** A summary follows: who saw it, who heard about it, who came to the studio.

### Processions: from one person to thirty

| Size | Example | Pace | Permit | Reach | Followers |
|---|---|---|---|---|---|
| 1 | Carrying: Aram with one red unit, a green band at its foot, on a hiking frame; Zadik beside him | 1.25 | −0 | 2.6 + 0.5 cells | 9% |
| 3 | The Italian Flag: three of the Walking Flag's six units (#008C45, #F1F0EB, #CD212A), San Francesco della Vigna → Zanipolo → Santa Maria Formosa → home, as on 5 Nov | 1.15 | −9% | ×1.7 | 10% |
| 12 | The Finale (twelve units, the colours of the studio) | 1.0 | −36% | ×3.5 | 15% |
| 8 / 16 / 30 | The Cross at 12, 24 or 36 ft (Folio's is 12 ft, #9E1316), carried two abreast | 0.95 / 0.82 / 0.72 | −24% / −48% / −90% | ×2.8 / ×4 / ×5.5 | 26% |

- Carriers are Prof. Mazzoni's students by first name, from the studio's roster (Giulio, Marianna,
  Riccardo, Alice, Leonardo, then the later cohort). Who carried which real walk isn't recorded, so the
  order is the game's. Luisa and Lucia never leave: someone keeps casting. Toasts name them
  ("Riccardo stumbled on a crowded bridge", "Giulio · the toilet at San Zaccaria").
- Zadik and Aram go out with every walk but Carrying's (where Aram carries); Bibiana films the Finale
  and the Cross. While they are out they are gone from the studio, and so are the works they took.

- Reach (who sees the walk) grows with √size; permit odds fall 3 points a person.
- A showing gathers watchers from 8 + √size cells. **Protest threshold:** once the crowd at a showing
  passes the walk's threshold (Finale 26, Cross 14 in a busy place; ×2 elsewhere), people ask
  *"Is this a protest?"*, *"Why are they doing something nationalistic?"*, *"Strike? Again?"*, and a card
  asks: keep showing, or split up and go home (no fine, half the buzz).
- Keep showing and the vigili converge. Two of them reach the walk: stopped as an unauthorised
  demonstration, €500, held 40 minutes, Tony −3, and the walk goes straight home.
- The Italian Flag and the Cross have their own crowd lines ("Forza Italia?", "Who is getting married?").

## Cards

Cards come up in the middle of the screen, the way a technology arrives in Civilization. They are
the only times play stops for you.

- **Unlocks** (one button, or a choice of scale). What you did unlocks them:
  - *Hiking frames:* the first walk. One unit, one back.
  - *Green pigment:* The Italian Flag. Comes after the first press article.
  - *Boats:* walks that start or end on the water; topo, taxi, vaporetto.
  - *The Cross: how big can we make it?* Folio's Cross is 12 ft: two 18 × 14 in beams of Spartan
    Crimson, half-lapped, a 72 in crossbar 30 in below the top. Walk it at 12 ft (8 people), 24 ft (16)
    or 36 ft (30). Comes after a walk seen by 300.
  - *The stair mold:* Seven Steps to Heaven. *60 units cast:* Building Blocks.
  - *Jasper Johns – The Seven:* a 35 in base engraved with the name, seven 5 × 9 in panels in its
    slot. Its panels are what thieves take.
- **Decisions** (two or three buttons, a timer, a default): a crowd forming, a vigile asking for
  papers, a student who can't go on in the heat, a collector at the Navy gate without permission.

## The ticker

A strip across the top of the screen runs every euro in and out as it happens, newest first.

- In: Tony's funding (€1,200 a day while his mood is 40+), community donations, deposits on units,
  a collector's gift, catalogues, grant instalments, coins in the box (batched: "+€14 · 7 visitors' coins").
- Out: coffees, the toilet, students' lunch, barges, fines, trash hauls, the doctor, PR.
- Big amounts also come as a toast from the person involved.

## The studio view

Tap Tesa 41, or press "Inside Tesa 41", for the hall in iso (orthographic camera, pan and zoom).
It is the real hall, 27 × 17 m, baked from Folio's model by `tools/bake-studio.py` (`npm run game:studio`)
into `data/tesa41.glb`. The bake reads Folio's data and changes nothing there. It contains:
- the hall from the Tesa 41 space (v2), with its photographed walls, doors, windows and fixtures (as boxes);
- the four islands from the studio scene `2026-11-02_studio_setup` v10;
- every work from its own part models, at its placement and in its plaster colours.

The game keeps Folio's frame (metres, y up). Its own props sit in a group mapped from the old frame
(gx = x + 13.5, gz = 8.5 − z). The front walls are cut at 0.9 m so the hall reads as a cutaway; the roof is
hidden. 1 unit = 1 m.

- **The works**, each where the artist placed it in Folio's studio scene, at its real size and colour
  (the Cross from v9):

  | Work | Where | Size and colour (Folio) |
  |---|---|---|
  | Who's Afraid of Red, Yellow, and Blue? | island 3 | three 72 × 84 in panels (#9c4022, #ccc142, #113976), a 96 in beam leaning on each at 22.5° |
  | Big Red | mid-hall | 144 × 72 × 36 in body #c7511a on black feet; ultramarine, red, yellow, light-blue stack |
  | 7 Steps to Heaven | by the doors | 126 × 63 × 96 in; grey stair #949390 in a chalk-white corner #e4e1da |
  | Leaning Slab Between Blocks | by the doors | white base, red block, yellow slab leaning from a blue block |
  | Two Blocks on Beams | mid-hall | two #704a40 blocks on two #9e5c45 rods |
  | Blue Pink Red Yellow | facing island 1 | teal body #85a8b9; pink, black, yellow stack |
  | Small Red Cube | island 2 | 36 in red cube #943d2c; green, yellow, pink stack |
  | Jasper Johns – The Seven | on a plinth by island 4 | seven 5 × 9 in panels; the thieves' prize |
  | Walking Italian Flag | under the doors-end windows | six units, gone while the Flag walk is out |
  | Carrying's unit | island 4 | red, green band; gone while Carrying is out |
  | The Cross | the window-side corner by the doors, leaning 20° | 12 ft, #9E1316; gone while the Cross walk is out |

- **Desk** by the doors: Julda, the coin box. **Zadik and Aram** work the hall together, from the
  casting tables to the works and back (Zadik: "Leave a space, so they breathe."); both leave when a
  walk goes out. **Seven students** by first name (Riccardo, Alice, Marianna, Giulio, Leonardo, Luisa,
  Lucia) run the jobs; names show when you zoom in.
- **Molds**, **Casting** (two tables), **Curing** racks that fill as casts cure, **Materials**
  (plaster bags, pigment tins, foam, plywood, resin pails), the **Skip** filling up, the **Break**
  table, and the **Water gate**, where the barge and the taxis tie up.
- Everything happening in the game is visible here: students looping through their jobs and taking
  coffee breaks, two of them unloading the barge bag by bag, visitors walking the gallery with
  bubbles, Julda leaving the desk to talk a taxi in, Tony walking the hall in a gold ring while the
  students drop things, a thief walking out with a panel of The Seven (the label changes to "6 of 7").
- Night (November, and dark mode): work lamps over the benches, dark windows.

**Boats** (instead of walking, or for part of the way): vaporetto (cheap, slow, crowded at peak,
units only), water taxi (fast), topo (anything, slow to load: 30 min), gondola showing (big buzz,
short reach). The Regata Storica and the Vogalonga close the Grand Canal to them.

## Tourists and word of mouth

- One agent stands for about 30 people. May: 1,200 agents, August: 1,900, November: 800.
- Each tourist has an itinerary of sights, weighted: San Marco 10, Rialto 9, Accademia 5, Giardini 5, …
- Opinion moves along unaware → heard → curious → visited → advocate, neutral or detractor.
  - Seeing a walk or a showing: unaware/heard → excited.
  - Excited and advocates tell those they pass (≤ 1.6 cells, P 5% per check every 0.25 s).
  - Detractors spread at 4%, and negatively.
  - Heard → curious: 18% per telling. Curious tourists route to Tesa 41.
- **A visit** = Σ impact on show (diminishing past 12 works) × studio state, then minus stolen works.
  Studio state: students working live ×1.2, Julda at the desk ×1.15, Tony in ×1.1, mess ×0.8,
  crowding. The score sets the visitor's verdict: advocate, neutral or detractor.
- Each state has its own thought bubble. The bubbles are how the player sees word of mouth spread.

### Tourists, by type (the game laughs with them, not at Venice)

| Type | Share | Behaviour | Lines |
|---|---|---|---|
| Tour group | 2.5% groups of 8–16 | follow the guide's flag; win the guide, win the group | "Was that Murano?", "I lost group 47" |
| Selfie stick | 8% | stops dead on bridges for 5 s | "Can you move? I'm filming." |
| Wheeled suitcase | 5% | slow on every bridge | "82 steps. With a suitcase." |
| Art-world insider | 7% | black clothes; only the Giardini and the Arsenale; worth 5 to the jury | "It's giving Bauhaus." |
| Venetian with a trolley | 6% | in a hurry, never impressed | "Permesso!", "Turisti…" |
| Pigeon feeder | 14 in the Piazza | stand still, fined before you are | "Feeding pigeons is €200?!" |

Seasonal lines: May ("Every sign says Rialto"), August ("My gelato is soup"), November ("Is the
Piazza a lake?").

## Rivals, press and the Lion

- About 30 rival pavilions on the map: the Giardini buildings, the Arsenale, a few in palazzi. Each
  has a quality, a PR budget, a stunt calendar, and buzz that decays 4% a day. Ours is ranked
  against them in the corner of the screen all season. **They compete under their real names**
  (decided 2026-11-29): the HUD shows the pavilion just above us ("Next above: Brazil"), and Julda says
  so when we pass one. Russia is left out of the race (our choice; easy to change).
- Press: journalists are special visitors. A visit that scores ≥ 60 becomes an article 2–5 days
  later. Each article seeds "heard" tourists and lifts Tony.
- PR decays 10% a day. A walk inside a campaign counts ×1.8. A press release about a walk on the
  day doubles the chance of a press visit.
- **Five jurors** visit at random through the season. Each scores the studio visit and anything they
  saw on the street on the way.
- **Score** on 22 November: 40% jury, 30% press (articles weighted by outlet), 30% word of mouth
  (advocates).

### The rivalry (built 2026-11-30, `prototype/rivals.js`)
Never openly hostile: witty, passive-aggressive one-upmanship. The words are in
`game/pavilions/rivalry.<l>.json` (written from the dossiers; baked by `npm run game:pavilions`).
- **Spec card** (tap a pavilion): four stats 1–5 (spectacle, theory, craft, charm), a mock "school", its
  weakness (hidden until a crit or debate gives it away, or a student reads its wall text, €30, answer
  that evening), who it keeps an eye on (the first pavilion its gossip names), our debate record, and
  its **standing with us**: Nemesis, Rival, Polite, Frenemy, Admirer. Admirers send visitors; Nemeses
  poach crowds. Meeting one fills the album (counted on the pavilion map; unmet pins are rings).
- **Debate**: when a walk stops in a campo, an artist from the nearest pavilion comes over, a crowd
  rings them, and three rounds run in a panel beside the map (the walk holds until it ends). Each
  stance lands by the opponent's stats (theory on makers and charmers, deadpan on spectacle, praise on
  the conceptual); its weakness is a touché. Later rounds count more. Unlocked over the season: a
  spritz (first debate), their wall text (first wall text read), a unit (a guest carries one, or three
  walks), the vaporetto (first loss). Winning piques them (−1) unless we praised them; losing
  gracefully, or praising, makes friends (+1).
- **Studio visits** every 6–10 days (or the day after an invitation): the tour (a debate before the
  students), a tote bag (+1, a thank-you note next day), carry a unit on our next walk (+1, their
  followers), or Julda says we're out (−1).
- **The escalator**, once we've walked three times or reach the top 50: a counter press release (rise
  above it ×0.6, counter-counter ×1.25 and −1, joint statement for Frenemies); a party the same night
  as ours (louder, go to theirs ×0.6, merge ×1.5); their own walks every 4–8 days, carrying their work
  in their colours; meeting ours head-on, a standoff (step aside +1; hold the line, the bigger walk
  wins; merge, for Frenemies).
- **Opening-night dinner**: the evening event is a seating plan for six (Zadik, Aram, four pavilions
  we've met). Beside a host: honoured (+1). Same strongest stat: shop talk (+1 both). Rivals, or
  spectacle or craft opposite theory: sparks (−1 both, +70 score). The two hosts together: rude.

### Next: the battle of wits (proposal, 2026-11-30)
Aram wants the competition between artists to become the main mechanic: the old cliché that artists don't
get along, played as a long, witty, underhanded contest of minds, and a commentary on the Biennale's race
for the Lion. Less clicking, more reading people and reacting.
- **Personas.** Each pavilion's artist becomes a character built from the work and the press (research
  in Dropbox, `personas-*.json`): archetype, voice, creed, seven positions (spectacle, object, research,
  body, politics, participation, place, each −2…+2), ego, sore spot, wants, the compliment that lands,
  their tells, the art debates they take sides in, and what they think of carrying sculpture on foot.
- **Their work, drawn.** Each pavilion gets an animated paper-cutout scene of its artwork (flat paper
  layers, blocky shapes, simple loops: Austria's bell swinging on its crane), drawn in SVG from a scene
  breakdown, a few KB each and loaded only when shown. PG: nudity becomes a stylized, covered figure.
- **The duel** replaces the three-round debate. Six to eight exchanges; two meters that pull against each
  other: **Rapport** (do they like you) and **the Room** (who's winning the crowd). A cutting line wins
  the room and costs rapport; flattery buys rapport and gives up the room; the backhanded compliment does
  both, if it's aimed right. Each of their lines carries a hidden move (a theory flex, a jab at our work,
  a name-drop, fishing for our collector, a confession); our replies are tactics (agree and elevate,
  counter with a reference, backhanded compliment, deflect with a joke, ask about their work, offer an
  introduction). What lands depends on the persona, so the spec card (and the wall text, the gossip) is
  the homework. **The quip window:** the sharpest reply is only on offer for a few seconds after their
  line. **Tells:** when they're rattled a stage direction says so; press for the room or let them off
  for rapport.
- **Introductions are the currency.** Rapport earns "let me introduce you to…": a curator, a critic, now
  and then a collector. Giving away our own contacts buys rapport but weakens our hold on them.
- **Collectors: red alert.** Fictional archetypes, never real people (the Lugano foundation, the
  museum-builder from Seoul, the Texan with a ranch of Serras…), each with a taste (the same seven
  positions) and a schedule. On key days (vernissage week, the Lion ceremony, closing week) one arrives:
  an alert, their launch on the map, every pavilion racing. We get to them by intercepting on the map,
  by an introduction from a friend, or at the dinner; nemeses spread wrong sightings and poach mid-
  conversation. The meeting is a duel of its own (they want exclusivity, and to feel clever). A win is a
  sale or a commission, Tony's mood, and the Lion jury's notice.
- Order of work: personas (Giardini, Arsenale) → one full prototype (Austria: scene, persona, a written
  duel) → the duel engine → writers for the rest → collectors.

### The battle of wits (v2, 2026-11-30)
- **Talk shop** is the first button on a pavilion's card once it has a duel (not the quiet ones; once a day).
  It opens `prototype/duel.js` (its own chunk): their work as a paper-cutout scene (`scenes/<id>.svg`, inline SVG
  with CSS loops, PG, stopped under reduced motion) and **twelve visitors** in front of it (tourists,
  influencers, critics, students, a collector, a curator), each leaning ours, theirs or nowhere, with thought
  bubbles. The crowd is the gauge: the room meter counts them.
- Six exchanges. Each reply is a tactic that plays to one or two kinds of visitor: up to two of each step our
  way; whoever we ignored, they play to. A sharp reply works the crowd harder and costs their regard
  (rapport −5…5). Their next line depends on who has the crowd: even, **ahead** (they're rattled: a tell and a
  "press the point" reply) or **behind** (smug). Hesitate and visitors drift off (one every 7 s), but speed is
  not the game.
- The result has two halves: the room (we need a lead of 4 on their doorstep; they need 2) and their regard
  (warm at 3+, cold at −3). Both, room, friends, cold, lost, draw. Won influencers and tourists bring
  **followers**; a won critic in a won room is **organic press** (a card); a won collector is a **lead** (a
  call a few days later, see Collectors); warm regard is an introduction.
- The rules live in `prototype/duel-rules.js`, shared with `tools/sim-duels.mjs` (`npm run game:sim`), which
  checks each duel's structure and plays it thousands of times with different players; it must say
  **Balanced.** before a bake. Writing one: `pavilions/duels/<id>.json` (version 2; the brief is DUELS.md in
  Dropbox research_notes, the scene brief SCENES.md; check a scene with `tools/preview-scene.mjs`).
  `bake-pavilions.mjs` writes the shape to `data/duels/<id>.json` and the words to `game-pavilions.json`.

### Talking shop (v3, in development 2026-12-01, `prototype/talk.js`, Austria first)
The battle of wits had too much reading and no clear picture of what was going on. Talking shop replaces it,
one pavilion at a time (a pavilion with `game/pavilions/talks/<id>.json` gets it; the rest keep v2):
- **A comic strip.** Two big paper caricatures face off in front of the pavilion's scene (`avatars/<who>.svg`:
  Zadik from the press photos; the other pavilion's artist), lines in speech bubbles with the speaker's name,
  typed out with their chatter. A tap finishes a line, a second tap moves on.
- **Three rounds.** They open with a line; the player picks one of four directions: **Suck up** (charm),
  **Go underhanded** (cunning), **Get clever** (learning), **Be sincere** (presence). Then the exchange plays by
  itself (two or three lines), a stamp says how it went (Charmed! Ouch! Touché! Bravo! or Flop.), and the crowd
  swings. Each button shows what the move does, the speaker's skill and the odds (good / fifty-fifty / long shot).
- **The odds** (`team.js`): the speaker's skill, what this pavilion responds to (`likes`), who they warm to
  (`favours`: some of us do better at some pavilions), and the moment (the same trick twice is weaker; a needle
  works on someone rattled, flattery on someone smug).
- **The meters:** who the crowd is with (−6 … 6, a tug of war; twelve paper visitors change colour) and how much
  they like us (hearts). The result feeds the same rewards as v2 (buzz, followers, a critic, a collector's
  lead, regard, an introduction).
- **Nothing moves:** every box is sized by the viewport, never by the words; the four buttons stay on screen
  (greyed while the exchange plays), and the meter animates with transforms only.
- **Who goes (2026-12-01): Zadik and Aram** to start (`team.js` ROSTER, TRAITS). The talk opens on a picker
  (hovering a card swaps the face). **Zadik** (from the 2026 portrait: salt-and-pepper curls, white beard, dark
  moustache, black tee, one finger up): presence 5, cunning 1; a known face, so the crowd starts even; never
  loses his cool. **Aram** (cap, wire glasses, white tee, mustard straps, the camera with the furry mic):
  witty and quiet (cunning 5, presence 1); always filming, so every line that lands is a clip he posts
  (+180 followers each); a hot head: two flops in a row and he snaps, and the next line is a jab at their curator
  whatever was picked, at worse odds; curators can't stand him (a jab sends any curator over to them). A talk
  script has his own lines under `voices.aram` (open, rounds, snap, end); the default lines are Zadik's.
- **Hand-drawn (2026-12-01):** avatars are inked (a dark outline under a slight wobble filter), the scene wobbles
  a little, and the lettering is Shantell Sans (loaded from Google Fonts by talk.js; self-host it before
  shipping). Bubbles are drawn SVG outlines stretched to the words, and their shape says how a line is meant:
  said, sweet (flattery that lands), shouted (a jab that lands, or their comeback), flat (a miss: dashed, grey,
  drooping), snap (Aram losing it, red). Five looks for everything are being auditioned on a design canvas
  (sketchbook, biro, riso, marker, linocut); the game takes the chosen one.
- **Next:** Julda and Bibiana, and a level-up path in the studio: study art history (learning), a workshop
  (charm), gossip at the bar (cunning), meditate, make art, a public-speaking class (presence).

Develop it with the state channel (`game/dev/README.md`): `npm run game`, open `http://localhost:5080/play?dev`,
then `npm run game:state talk-austria` (or `talk-austria-pick`, `talk-austria-aram`, `talk-austria-snap`,
`talk-austria-r3`, or any overrides) and the page jumps there.

### Collectors (2026-11-30, `prototype/collectors.js`)
- **Red alerts** when the money comes to town (8 May, 18 June, 12 September, 20 October, 16 November): a
  collector archetype (never a real person) is in Venice for three days and nobody shares a collector. Lunch
  at the studio (€180), ask Tony (mood 50+), or let them find us. The odds follow our rank, followers, a
  lead from a duel, a walk while they're in town. Miss, and a rival above us or one we fell out with gets them.
- **The offer**: a price that follows our rank; Tony's gallery takes half. Sell, hold out (buzz; they may
  come back 30% higher) or ask for double (40%: Tony loves it; otherwise they walk).

### The start (2026-11-30)
A splash opens the instant Play is pressed on the site: the Studio's mark, a line on what the game is and
a progress bar with named steps (`tsg:progress` events from proto.js, which yields a frame between the
heavy parts of building the city; the bar creeps between steps so it never stands still). The words and the
engine download side by side (`i18n.ready`). The first frames compile the shaders behind the opaque splash;
then the city drifts slowly behind it and Play appears. The first Play shows **How to play** (five slides,
paper-cutout SVGs in stage.js, remembered in localStorage; also the "How to play" chip). Play flies the
camera down to the pavilion before the first card. **The way home:** rings pulse out of the Armenian
Pavilion (stronger as the camera pulls back, with its name as a red pill far out); off screen, a pill at
the edge of the view points to it and flies back on a tap.

## Tony Shafrazi

- Mood 0–100.
  - Up: good word around town (advocate density near him), articles, VIP visits.
  - Down: −1/day after 7 days without press, fines (−5), thefts (−4), bad reviews.
- Below 20 for 5 days, the money stops until he is won back.
- He visits when buzz jumps or a VIP, critic or curator comes. While he is in, visitors +30% and
  student errors +15%.
- **The water taxi:** a VIP boat needs the Navy's permission 24 h ahead, or it is turned away at the
  gate (Tony −15). When it is allowed in, it still can't find the gate on the Rio delle Galeazze.
  Julda talks it in by phone: a route puzzle on the minimap against the clock. Meanwhile the desk is
  empty and theft risk doubles.

## The cast

Real people, by name: **Zadik Zadikian** (the artist: works in the studio, walks with the works, and a
walk he leads counts for more), **Aram** (Zadik's collaborator: beside him in the studio and on the
walks; carried Carrying himself), **Julda** (the studio director, at the desk), **Tony Shafrazi**,
**Bibiana Juritz** (films the walks; a filmed walk keeps making buzz for a week), **Prof. Gianpaolo
Mazzoni** and his students, **Luca** (the water-taxi contact). Nothing in the game refers to anyone's
health.

## Julda

The studio director: one person, one task at a time.

| Task | Effect |
|---|---|
| Front desk | visits ×1.15, theft −50% |
| Permits office | +10 percentage points to approval per half day |
| Gate | receives deliveries |
| Phone | talks in lost boats and VIPs |
| Leads a walk | walk buzz +10%; 30% chance to talk the vigili out of a fine |

## Theft

- Each small work on show: 2% a day, × crowding, ×2 without Julda at the desk, ×1.5 while Tony
  distracts everyone.
- A panel of **Jasper Johns – The Seven** is the prize (impact +10). Its theft costs −10 on every visit, Tony −20, and
  a news story.
- Reporting a theft takes half a day of Julda. 30% of stolen works come back within 10 days.

## The Navy (the Arsenale is military ground)

- Visitors queue for ID checks at the gate, and the wait grows with the queue. Gate hours 10–18.
- Students who wander off the permitted sectors (looking for a break, a toilet or a short cut) get
  a warning, then a fine and a strike.
- Exercise days close the water gate. Boats need permission 24 h ahead. Photography is limited,
  so press visits score −5.

## Weather and the calendar

| Period | Temp | Effects |
|---|---|---|
| 5 May – 10 Jun | 18–24° | showers: uncovered works bloom (−10%), tarp €20 |
| 10 Jun – 1 Jul | 22–28° | — |
| 1 Jul – 31 Aug | 28–35° | heat on sunny routes, resin pot life halves, more tourists |
| 1 Sep – 1 Oct | 22–27° | — |
| October | 15–20° | fog: boats ×0.6 |
| November | 8–14° | rain; acqua alta floods San Marco and low campi; duckboards narrow routes (no M/L); boots €25 |

Fixed dates (2026, to confirm):

| Date | Event | Effect |
|---|---|---|
| 5 May | studio opens | the clock starts |
| 6–8 May | vernissage | jury, press, VIPs |
| 17 May | Festa della Sensa | — |
| 24 May | Vogalonga | Grand Canal closed |
| 18–19 Jul | Redentore | crowds, bridge of boats |
| late Aug – early Sep | Film festival | the press is on the Lido |
| 6 Sep | Regata Storica | Grand Canal closed |
| 25 Oct | Venicemarathon | ramps on the bridges |
| 21 Nov | Festa della Salute | votive bridge, crowds |
| 22 Nov | the Golden Lion | the finale |

## The map

`data/venice.json` is baked by `tools/bake-map.mjs` (see `tools/README.md`).

- **Grid:** 660 × 394 cells of 8 m, row by row from the north-west, run-length encoded.
- **Cell kinds:** LAGOON, CANAL, BLOCK, CALLE, MAIN (fondamente, rive, salizade, strade), CAMPO,
  BRIDGE, QUAY, GRASS, COURT, TESA, PAVILION, LANDMARK.
- **Real:** island outlines, canals and basins, every rio and bridge, the main named walks, the
  campi, and the buildings of San Marco, Rialto, the Salute, the station, the Arsenale and the
  Giardini (30 pavilions by name).
- **Stylized:** the rest of the land is cut into blocks by straight calli.
- **Also in the file:** points of interest snapped to walkable cells, boat lanes (Grand Canal,
  Giudecca, Bacino, Galeazze), the Arsenale's walls and the Biennale's strip.
- **Walking costs (×10):** MAIN 10, CAMPO 10, QUAY 10, CALLE 11, GRASS 13, BRIDGE 16 (steps).
  Diagonals ×1.4, never across corners.
- **Routing:** flow fields (Dijkstra from each point of interest) for crowds; A* with a
  clearance filter for walks, so columns stay off CALLE.

## Art direction ("Pigment Venice")

1. Venice, recognizably. The built cells are cut into houses, 16 m lots staggered like bricks, with
   palazzi twice as wide. Each house gets a pitched coppi roof in its own shade of baked clay and
   plaster in the Venetian range (salmon, ochre, Pompeian red, rosa, cream). Houses lean out over their
   calle, so a calle is 2–4 m wide and winds with the walls. On a canal they rise straight out of the
   water.
   - Canals bend: the shader rounds the cell staircases, and a stone rim follows the waterline.
   - Every roof has its camini with funnel tops, and one house in six has an altana.
   - Gondolas wander the rii and the Grand Canal: black hulls rising at both ends, the silver ferro, a
     red seat, and a gondolier in a straw hat rowing at the stern. They slip under the bridges.
     Others lie moored along the fondamente under blue covers, or bow-in at the Molo, by striped paline.
2. Pure pigment means it matters. The city is softened with paper. The works, Tesa 41 and anything
   to act on are full pigment.
3. The GTA 1 camera: straight down, real perspective. It rises with speed and drops close for a showing.
4. People are tokens at 3× scale. Umbrellas in the rain, white caps on the vigili.
5. Thought bubbles: paper, an ink line, Jost, a few words. A yellow square marks a reaction to the
   work. Bubbles never overlap: the nearest the centre win.
8. **Close up, the city fills in** (detail fades in below 60 m camera height): masegni in a
   herringbone, coppi with ridges, Venetian chimneys with funnel tops, altane, green shutters and
   white sills, bridge parapets, wellheads, bricole, washing across the calli, shadows under people,
   pigeons in the Piazza, guides' flags, selfie sticks, suitcases, trolleys.
9. **The studio is iso**: a cutaway hall in brick and timber, the furniture in plywood and steel,
   the works in pure pigment.
6. Night is the dark theme: lit windows, lamp pools, an ink-blue lagoon.
7. The UI is the website's: paper cards, square corners, Jost, Newsreader, IBM Plex Mono.

## Build

- **Engine:** Three.js (already a site dependency) plus our own engine: a fixed 10 Hz `sim/` that
  doesn't touch the DOM (deterministic, seeded, testable in node) and a `render/` that interpolates
  it. Buildings, people and boats are InstancedMeshes. The ground is one quad whose shader reads
  the cell grid.
- **On the website** (working locally; not shipped yet):
  - **The card:** "THE STUDIO · Click to play the game" on the home page, after the works gallery
    (`src/amp/pages/landing/game.cljs`).
    - A turquoise plate with the Studio mark, the copy (`game.*` in `resources/i18n/*/landing.json`, all
      three languages) and a still of the city (`resources/data/game/poster-*.webp`, made by hand).
    - It has a fixed footprint, so the page stays at CLS 0.
  - **The first click** loads `/data/game/the-studio.js?v=<hash>`.
    - The entry, `game/site/entry.js`, builds a full-screen overlay outside React: a bar with the mark,
      the title and a close button.
    - It mounts the stage there and leaves `window.theStudio.open()` for later clicks.
    - Esc and × close it. The loop stops while it is hidden (the stage's IntersectionObserver), and
      focus goes back to the button.
- **Bundle:** `npm run game:build` (`tools/build.mjs`) bundles the stage, the city, the studio and Three.js
  (from node_modules) with esbuild.
  - Output goes to `resources/data/game/`, which `data:dev` and `data:release` copy. It includes hashed
    chunks, `venice.json` and `tesa41.glb`.
  - Sizes: about 240 KB gz of code (184 KB of it Three.js), plus the map and the 1.1 MB model.
  - Re-run it after any change under `prototype/` or `data/`; the built files are committed.
- **The stage** is `prototype/stage.js`: the markup and CSS, every rule scoped under `.tsg`, so nothing
  leaks into the site or clashes with it.
  - The bible page and the site both mount it. On the site (`data-host="site"`) it fills the overlay and
    follows the site's `.dark` class.
- **Text:** the game speaks the site's three languages.
  - **Catalogues:** every word is in `resources/i18n/<locale>/game.json` (ICU, checked by
    `npm run i18n:check` with the site's own). The bubbles are numbered sets (`lines.may.0`…), and the
    studio's are `studio.<who>.<n>`.
  - **Loading:** `prototype/i18n.js` (intl-messageformat) loads the page's language. On the site that is
    `<html lang>`; on the bible page, `?lang=it` or `?lang=hy`. The build copies the catalogues beside
    the bundle as `i18n/<locale>.json`, fetched with a content stamp so a deploy never pairs new code with
    cached words.
  - **Lookup:** strings are looked up when shown, so reopening the game after switching the site's
    language switches it too.
  - **Armenian:** Chrome has no Armenian locale data, so dates and money are formatted by hand, as
    `amp.i18n` does.
  - **Not translated:** work titles (Carrying, The Italian Flag, The Cross, The Seven), people's names
    and place names, following `docs/i18n.md`.
  - **Review:** the Armenian awaits native review like the rest of the site's.
- **Save:** localStorage (`ap:game:save`), every read and write in try/catch.
- **Tests:** `test/` runs whole seasons headless to balance the numbers above.

### Removing it

```
rm -rf game/ resources/data/game/ src/amp/pages/landing/game.cljs
# then remove: ($ game-teaser) and its require in src/amp/pages/landing/page.cljs, resources/i18n/*/game.json,
# the game.* keys in resources/i18n/*/landing.json, the .ap-game rules in resources/css/tailwind.css, and the game,
# game:studio and game:build npm scripts
```

## Milestones

| | |
|---|---|
| **M0** | design, art prototype, map baker (this) |
| **M1** | one walk end to end: plan, permit, go, show, crowds and the vigili, word of mouth, visitors |
| **M2** | the studio view and its sim: orders, the barge, molds and casts, students' jobs, the ticker, cards |
| **M3** | pressure: Tony, Julda's tasks, VIPs and the water gate, theft, Navy, fines, weather, trash |
| **M4** | rivals, press, jury, the ending; balance with headless runs |
| **M5** | landing card, Italian and Armenian, save/resume, touch controls, zero layout shift, ship |

## Open questions

- Decided 2026-11-29: students by first name from the studio's roster; works, sizes, colours and
  studio positions from Folio; Zadik in the studio and on walks, with Aram as his collaborator; rivals
  under their real names.
- Who carried which real walk (the roster doesn't say). The game's order is a stand-in.
- Was the Cross ever walked, and at what size? Folio has the drawings, not a walk.
- Decided 2026-11-29: no steering. You set tasks; the game runs them.
- Decided 2026-11-29: Three.js for both views (perspective top-down for the city, orthographic iso
  for the studio).
- Title: "Tesa 41", "The Studio", "Walking the Work", "Leone d'Oro"?
