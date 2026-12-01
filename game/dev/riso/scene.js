// Tesa 41 and its canal as ink separations. Metres: x across the hall towards the canal (screen down-right),
// y along the hall and the canal (screen down-left; negative y runs up the canal to the Arsenale water gate).
window.Scene = (() => {
  const INKS = ['yellow', 'teal', 'orange', 'pink', 'red', 'blue', 'black'];
  function make(view) {
    const { k, ox, oy, proj = 'iso' } = view, C = k * 0.866, S = k * 0.5;
    const P = proj === 'iso' ? (x, y, z) => [ox + (x - y) * C, oy + (x + y) * S - z * k]
      : proj === 'front' ? (x, y, z) => [ox + x * k, oy - z * k + y * k * 0.18]
      : proj === 'side' ? (x, y, z) => [ox - y * k, oy - z * k + x * k * 0.18]
      : proj === 'plan' ? (x, y, z) => [ox + y * k, oy + (17 - x) * k]
      : (x, y, z) => [ox + x * k, oy + y * k];                       // top
    const shapes = [], anchors = {};
    const add = (pts, ink, key = 1.4) => shapes.push({ pts: pts.map(p => P(...p)), ink, key });
    const add2 = (pts, ink, key = 1.4) => shapes.push({ pts, ink, key });
    const vis = proj === 'iso' ? ['top', 'px', 'py'] : proj === 'front' ? ['py', 'top'] : proj === 'side' ? ['px', 'top'] : ['top'];
    function box(x, y, z, w, d, h, f, key) {
      const faces = {
        py: [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]],
        px: [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]],
        top: [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]],
      };
      for (const n of vis) if (f[n] !== null) add(faces[n], f[n] ?? f.all, key);
    }
    // Ink specs: {ink: tint} objects; 1 = solid, below = halftone.
    const brick = { top: { pink: .7, orange: .5 }, px: { orange: 1, pink: .35 }, py: { orange: .8, pink: .15 } };
    const brickIn = { top: { pink: .7, orange: .5 }, px: { orange: .55 }, py: { orange: .45 } };
    function gable(x, y, w, d, h, rh, roof = { pink: .55, orange: .25 }, walls = brick) {
      box(x, y, 0, w, d, h, walls);
      const m = x + w / 2;
      add([[x, y, h], [m, y, h + rh], [m, y + d, h + rh], [x, y + d, h]], { pink: .8, orange: .35 });
      add([[m, y, h + rh], [x + w, y, h], [x + w, y + d, h], [m, y + d, h + rh]], roof);
      add([[x, y + d, h], [x + w, y + d, h], [m, y + d, h + rh]], walls.py);
    }
    const flat = (x, y, w, d, ink, z = 0, key = 0) => add([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], ink, key);
    function disk(x, y, z, r, ink, key = 1.2) {
      const [cx, cy] = P(x, y, z), pts = [];
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]); }
      add2(pts, ink, key);
    }
    function person(x, y, body = { blue: 1 }, head = { pink: .55 }, carry) {
      box(x - .22, y - .18, 0, .44, .36, 1.25, { all: body }, 1);
      disk(x, y, 1.55, .2, head, 1);
      if (carry) box(x - .3, y + .1, .6, .6, .3, 1.2, { all: carry }, 1.1);
    }
    function boatHull(x, y, w, d, h, deck, hull = { black: 1 }) {
      const n = .6;   // pointed bow towards -y
      add([[x, y + n, 0], [x + w / 2, y, 0], [x + w, y + n, 0], [x + w, y + d, 0], [x, y + d, 0]], { blue: 1 }, 0); // shadow-ish waterline
      box(x, y + n, 0, w, d - n, h, { top: deck, px: hull, py: hull });
      add([[x, y + n, h], [x + w / 2, y, h], [x + w, y + n, h]], deck);
    }
    function wake(x, y, len, spread) {
      for (const s of [-1, 1]) add([[x, y, 0], [x + s * spread, y + len, 0], [x + s * spread * 1.05, y + len + .4, 0], [x + .05 * s, y + .4, 0]], { paper: 1 }, 0);
    }
    return { P, add, add2, box, gable, flat, disk, person, boatHull, wake, brick, brickIn, shapes, anchors, view };
  }

  // The hall: 17 × 27 m, near walls cut at 1 m.
  function hall(s, detail = 1) {
    const { box, flat, disk, person, brick, brickIn, add, anchors, P } = s;
    flat(0, 0, 17, 27, { yellow: .38 });                       // concrete floor
    // far walls, full height, windows
    box(-.4, -.4, 0, .4, 27.8, 8, { top: brick.top, px: brickIn.px, py: null });
    box(-.4, -.4, 0, 17.8, .4, 8, { top: brick.top, py: brickIn.py, px: null });
    add([[0, 0, 8], [8.5, 0, 11.5], [17, 0, 8]], brickIn.py);               // gable end towards the water gate
    for (let y = 2.5; y < 26; y += 4) add([[0.01, y, 3.6], [0.01, y + 1.6, 3.6], [0.01, y + 1.6, 6.4], [0.01, y + .8, 6.9], [0.01, y, 6.4]], { blue: .85 }, 1.2);
    for (let x = 3; x < 15; x += 4) add([[x, 0.01, 3.6], [x + 1.6, 0.01, 3.6], [x + 1.6, 0.01, 6.4], [x + .8, 0.01, 6.9], [x, 0.01, 6.4]], { blue: .85 }, 1.2);
    add([[7.6, 0.01, 8.4], [9.4, 0.01, 8.4], [9.4, 0.01, 10], [7.6, 0.01, 10]], { blue: .85 }, 1.2);   // oculus-ish
    // the order board on the long wall
    add([[0.02, 10.2, 2], [0.02, 15, 2], [0.02, 15, 4.6], [0.02, 10.2, 4.6]], { paper: 1 }, 1.6);
    const cards = [{ pink: 1 }, { yellow: 1 }, { teal: 1 }, { blue: .8 }, { orange: 1 }, { pink: .5 }, { yellow: 1 }, { teal: .6 }];
    cards.forEach((c, i) => { const y = 10.6 + (i % 4) * 1.1, z = 3.4 - Math.floor(i / 4) * 1.1; add([[0.03, y, z], [0.03, y + .8, z], [0.03, y + .8, z + .8], [0.03, y, z + .8]], c, 1); });
    anchors.board = P(0, 12.6, 4.6);
    // curing racks along the long wall
    for (let y = 1; y < 9; y += 2.6) {
      for (const z of [0, .9, 1.8]) box(.5, y, z, 1.8, 2.2, .1, { all: { black: .35 } }, .8);
      if (detail) for (let i = 0; i < 3; i++) for (const z of [.1, 1, 1.9]) box(.7 + i * .55, y + .4, z, .38, .5, .55, { all: [{ pink: 1 }, { teal: 1 }, { yellow: 1 }, { paper: 1 }, { red: 1 }][(i + Math.round(z * 3) + Math.round(y)) % 5] }, 1);
    }
    anchors.curing = P(1.4, 5, 3);
    // molds rack
    for (let i = 0; i < 4; i++) box(.5, 10.6 + i * 1.1, 0, 1.6, .9, 1.3 + (i % 2) * .4, { top: { orange: .35 }, px: { orange: .6, pink: .2 }, py: { orange: .45 } });
    anchors.molds = P(1.3, 12.8, 2.2);
    // skip
    box(7, .8, 0, 3, 2.2, 1.3, { top: { black: .85 }, px: { teal: 1 }, py: { teal: .8, black: .2 } });
    for (let i = 0; i < 5; i++) disk(7.5 + i * .5, 1.5 + (i % 2) * .6, 1.3, .25, { paper: 1 }, .8);
    anchors.skip = P(8.5, 1.9, 2);
    // materials by the water door
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(11.6 + i * 1.3, 1.2 + j * 1.6, 0, 1.2, 1.4, .9 + ((i + j) % 2) * .35, { top: { paper: 1 }, px: { yellow: .25 }, py: { yellow: .15 } });
    box(11.8, 4.6, 0, 2.2, 1.2, 1.1, { top: { yellow: 1 }, px: { yellow: .7 }, py: { yellow: .55 } });   // foam
    ['pink', 'blue', 'yellow', 'teal', 'red', 'orange', 'black'].forEach((ink, i) => { box(14.4 + (i % 4) * .45, 4.8 + Math.floor(i / 4) * .5, 0, .38, .38, .45, { all: { [ink]: 1 } }, .9); });
    for (let i = 0; i < 3; i++) box(12 + i * .7, 6.6, 0, .55, .55, .6, { all: { orange: .8 } }, .9);  // resin pails
    anchors.materials = P(13.5, 4, 2.2);
    // casting tables
    for (const y of [10, 13.5]) {
      box(5, y, 0, 3.6, 2.4, .9, { top: { black: .2 }, px: { black: .55 }, py: { black: .45 } });
      if (detail) { disk(5.8, y + 1.2, .95, .35, { paper: 1 }); disk(5.8, y + 1.2, .96, .22, { pink: .8 }, .6); box(6.8, y + .5, .9, 1.4, 1.2, .5, { top: { orange: .5 }, px: { orange: .7 }, py: { orange: .55 } }); }
    }
    anchors.casting = P(6.8, 12.5, 2.4);
    // finishing bench
    box(11, 11, 0, 4.4, 2.2, .9, { top: { orange: .3 }, px: { orange: .55 }, py: { orange: .4 } });
    if (detail) box(12.6, 11.5, .9, .6, 1.2, .5, { all: { teal: 1 } }, 1);
    anchors.finishing = P(13.2, 12, 2.2);
    // storage stack
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(13.2 + j * 1.5, 15.2 + i * 1.05, 0, 1.3, .9, 1.5 + (i % 2) * .5, { top: { paper: 1 }, px: { black: .12 }, py: { black: .08 } });
    anchors.storage = P(14.7, 16.6, 2.6);
    // gallery: display bays taped on the floor
    const bays = [[5.5, 18.6, 4.6, 2.8], [11.5, 18.6, 4.8, 2.4], [5.5, 22.6, 4.6, 3], [11.5, 21.8, 4.8, 2.6], [8.2, 25.2, 3.4, 1.3]];
    bays.forEach(([x, y, w, d]) => {
      flat(x, y, w, d, { yellow: .38, pink: .16 }, .005, 0);
      const t = .07, e = (x0, y0, x1, y1) => add([[x0, y0, .01], [x1, y0, .01], [x1, y1, .01], [x0, y1, .01]], { black: 1 }, 0);
      e(x, y, x + w, y + t); e(x, y + d - t, x + w, y + d); e(x, y, x + t, y + d); e(x + w - t, y, x + w, y + d);
    });
    anchors.bays = bays.map(([x, y, w, d]) => P(x + w / 2, y + d / 2, 0));
    // Who's Afraid of Red, Yellow, and Blue? three panels leaning on the long wall
    [['red', 18.6], ['yellow', 20.6], ['blue', 22.6]].forEach(([ink, y]) => add([[0.05, y, 0.0], [0.7, y, 0], [0.05 + .1, y, 2.1], [0.05, y, 2.1]], { [ink]: 1 }, 1.2));
    [['red', 18.6], ['yellow', 20.6], ['blue', 22.6]].forEach(([ink, y]) => add([[0.05, y, 2.1], [0.05, y + 1.8, 2.1], [0.7, y + 1.8, 0], [0.7, y, 0]], { [ink]: ink === 'yellow' ? .85 : 1 }, 1.2));
    anchors.whos = P(.4, 21.5, 2.6);
    // Big Red on black feet, in bay 1
    for (const dx of [.3, 3.1]) box(5.9 + dx, 19.4, 0, .3, 1.6, .25, { all: { black: 1 } }, .8);
    box(5.9, 19.2, .25, 3.7, 1.9, .95, { top: { orange: .75, red: .3 }, px: { red: 1, orange: .4 }, py: { orange: 1, red: .6 } });
    [['blue', .25], ['red', .2], ['yellow', .2], ['teal', .2]].reduce((z, [ink, h]) => { box(6.1, 19.5, 1.2 + z, .9, 1.2, h, { all: { [ink]: 1 } }, .9); return z + h; }, 0);
    anchors.bigRed = P(7.7, 20.1, 2.4);
    // The Walking Italian Flag, six units standing in bay 4
    ['teal', 'paper', 'red', 'teal', 'paper', 'red'].forEach((ink, i) => box(11.9 + i * .72, 22.6, 0, .5, .38, 1.5, i % 3 === 1 ? { top: { paper: 1 }, px: { black: .1 }, py: { paper: 1 } } : { top: { [ink]: .7 }, px: { [ink]: 1, black: .15 }, py: { [ink]: 1 } }, 1.1));
    anchors.flag = P(14, 22.8, 2.2);
    // The Seven on its plinth
    box(3, 24.2, 0, .9, .9, 1.05, { top: { paper: 1 }, px: { black: .12 }, py: { black: .06 } });
    for (let i = 0; i < 7; i++) box(3.1 + i * .1, 24.5, 1.05, .08, .3, .45, { all: { [['red', 'blue', 'yellow', 'teal', 'pink', 'orange', 'black'][i]]: 1 } }, .5);
    anchors.seven = P(3.4, 24.6, 1.8);
    // desk and doors
    box(.8, 24.4, 0, 1.6, 2.2, .95, { top: { orange: .4 }, px: { orange: .7 }, py: { orange: .5 } });
    anchors.desk = P(1.6, 25.5, 1.6);
    // near walls cut at 1 m
    const low = { top: { pink: .8, orange: .5 }, px: brick.px, py: brick.py };
    box(17, -.4, 0, .4, 3.4, 1, low); box(17, 7, 0, .4, 20.4, 1, low);     // water door 3–7
    box(-.4, 27, 0, 1.6, .4, 1, low); box(5, 27, 0, 12.4, .4, 1, low);       // doors 1.2–5
    anchors.waterDoor = P(17.2, 5, 1.2);
    anchors.doors = P(3.1, 27.2, 1.2);
    return s;
  }

  // People in the hall
  function crew(s) {
    const { person, anchors, P } = s;
    person(1.6, 23.6, { black: 1 }, { pink: .55 });                    // Julda at the desk
    anchors.julda = P(1.6, 23.6, 2.1);
    person(8.9, 11.3, { black: 1 }, { orange: .55 });                  // Zadik
    anchors.zadik = P(8.9, 11.3, 2.1);
    person(4.4, 14.6, { paper: 1 }, { pink: .45 });                    // Aram, white tee
    anchors.aram = P(4.4, 14.6, 2.1);
    for (const [x, y] of [[9, 14.8], [4.5, 11], [10.6, 12.2], [16, 2.4], [15.6, 6.8]]) person(x, y, { blue: 1 }, { pink: .45 });
    for (const [x, y] of [[10.6, 20.8], [9.6, 24], [4.8, 21.2]]) person(x, y, { teal: .9 }, { pink: .45 });
  }

  // Behind and around: ground, water, the Arsenale wall and water gate, far sheds, boats.
  function back(s) {
    const { box, gable, flat, add, boatHull, wake, brick, anchors, P } = s;
    flat(-60, -140, 160, 220, { yellow: .12 });
    flat(-60, -140, 160, 72, { blue: .55 });                                             // lagoon
    flat(20, -68, 11, 104, { blue: .55 });                                               // Rio delle Galeazze
    flat(20, 34, 60, 46, { blue: .55 });                                                 // the Darsena
    box(-60, -68, 0, 80, 1.6, 9, brick); box(31, -68, 0, 69, 1.6, 9, brick);
    for (let x = -60; x < 20; x += 2) box(x, -68, 9, 1, 1.6, 1, brick);
    for (let x = 31; x < 100; x += 2) box(x, -68, 9, 1, 1.6, 1, brick);
    for (const tx of [15.5, 31]) { box(tx, -70, 0, 4.5, 5.6, 17, brick); for (let i = 0; i < 4; i++) { box(tx + i * 1.2, -70, 17, .7, .7, 1.2, brick); box(tx, -70 + i * 1.5, 17, .7, .7, 1.2, brick); box(tx + 3.8, -70 + i * 1.5, 17, .7, .7, 1.2, brick); } }
    box(20, -69, 12, 11, 2.4, 1.4, { top: { orange: .5 }, px: { orange: .8 }, py: { orange: .7, black: .2 } });
    anchors.gate = P(25.5, -68, 19);
    gable(-24, -8, 14, 32, 7, 3.5); gable(-12, -56, 22, 30, 8, 4); gable(-40, -56, 22, 40, 8, 4);
    for (const [x, y] of [[4, -16], [8, -14], [12, -18], [-3, -20]]) { add([[x - 1.2, y, 0], [x + 1.2, y, 0], [x, y, 6]], { teal: 1 }, 1); add([[x, y - 1.2, 0], [x, y + 1.2, 0], [x, y, 6]], { teal: .7, black: .15 }, 1); }
    flat(31, -66, 3, 100, { paper: 1 }, 0, .8);
    wake(10, -72, 10, 3.5); boatHull(8.8, -82, 2.8, 9, 1, { orange: .4 }, { teal: 1 }); box(9.2, -77, 1, 2, 2.4, .8, { all: { pink: .8 } }, 1);
    anchors.topo = P(10, -78, 2.6);
    boatHull(-6, -92, 4, 14, 1.4, { paper: 1 }, { yellow: 1, black: .1 }); box(-5.4, -88, 1.4, 2.8, 8, 1.4, { top: { paper: 1 }, px: { yellow: .4 }, py: { yellow: .2 } });
    anchors.vaporetto = P(-4, -86, 3);
    wake(25.5, -28, 9, 3);
    boatHull(24.4, -38, 2.4, 9, 1, { orange: .6, yellow: .3 }, { orange: 1, pink: .3 });
    box(24.8, -34.5, 1, 1.6, 3, .9, { top: { paper: 1 }, px: { paper: 1 }, py: { blue: .2 } });
    s.disk(25.6, -31, 1.9, .28, { yellow: 1 }, 1);
    anchors.taxi = P(25.6, -33, 3.4);
  }
  // Our quay on the canal: the pontoon, the barge unloading, the break table. local = just a strip of canal.
  function quay(s) {
    const { box, flat, person, boatHull, anchors, P } = s;
    if (s.view.local) { flat(17, -3, 3, 33, { yellow: .12 }); flat(20, -3, 9, 33, { blue: .55 }); }
    flat(17, -6, 3, 40, { paper: 1 }, 0, .8);
    box(20, 2, 0, 2.6, 7, .35, { top: { orange: .45 }, px: { orange: .7 }, py: { orange: .6 } });
    for (const y of [1.6, 9.2]) box(22.8, y, 0, .35, .35, 3.2, { all: { black: .85 } }, .8);
    boatHull(23, -1, 4.2, 13, 1.2, { orange: .35 }, { black: 1 });
    for (let i = 0; i < 3; i++) box(23.6 + (i % 2) * 1.6, 2 + i * 2.6, 1.2, 1.4, 1.8, .8, { top: { paper: 1 }, px: { blue: .25 }, py: { blue: .15 } });
    box(25.2, 8.4, 1.2, 1.6, 1.4, 1.6, { top: { yellow: 1 }, px: { yellow: .7 }, py: { yellow: .5 } });
    person(21.3, 4, { blue: 1 }, { pink: .45 }, { paper: 1 }); person(18.4, 5.4, { blue: 1 }, { pink: .45 }, { paper: 1 });
    anchors.barge = P(25, 4, 3.4);
    box(17.6, 13.4, 0, 1.8, 1.2, .8, { top: { yellow: .8 }, px: { yellow: .5 }, py: { yellow: .4 } });
    person(18.2, 15.2, { blue: 1 }, { pink: .45 }); person(19, 12.8, { pink: .9 }, { pink: .45 });
    anchors.break = P(18.5, 14, 2);
  }
  // In front: sheds across the canal, the old crane, the Navy gate and the queue.
  function front(s) {
    const { box, gable, person, brick, anchors, P } = s;
    gable(36, -58, 14, 40, 7, 3.5); gable(36, -12, 12, 22, 6, 3);
    box(31.4, -24, 0, 2.4, 2.4, 3, brick); box(32, -23.4, 3, 1.2, 1.2, 12, { top: { red: 1 }, px: { red: 1, black: .25 }, py: { red: .85 } });
    box(32.2, -34, 14, .8, 14, .8, { top: { red: 1 }, px: { red: 1, black: .25 }, py: { red: .85 } });
    box(32.5, -33.6, 9, .1, .1, 5, { all: { black: 1 } }, 1);
    anchors.crane = P(32.5, -23, 16);
    box(6, 35, 0, 2.2, 2.2, 2.8, { top: { blue: 1 }, px: { paper: 1 }, py: { blue: .35 } });
    person(9, 37, { blue: 1 }, { pink: .45 });
    for (let i = 0; i < 7; i++) person(3.2 + i * .45, 28.6 + i * .95, { [['pink', 'yellow', 'teal', 'orange', 'pink', 'teal', 'yellow'][i]]: .9 }, { pink: .45 });
    anchors.navy = P(7, 36, 3.4);
  }
  // The Walking Italian Flag on its own, for the review card: six units on hiking-frame straps.
  function flag(s) {
    const { box, flat, anchors, P, view } = s;
    if (view.proj !== 'front' && view.proj !== 'side') flat(-.4, -.4, 5, 1.2, { yellow: .3 }, 0, 0);
    const cols = [{ teal: 1 }, { paper: 1 }, { red: 1 }, { teal: 1 }, { paper: 1 }, { red: 1 }];
    cols.forEach((c, i) => {
      const x = i * .74, white = !!c.paper, f = white ? { top: { paper: 1 }, px: { black: .1 }, py: { paper: 1 } } : { top: { [Object.keys(c)[0]]: .7 }, px: { [Object.keys(c)[0]]: 1, black: .18 }, py: c };
      box(x, 0, 0, .52, .38, 1.5, f, 1.4);
      for (const z of [.35, 1.05]) box(x - .02, -.02, z, .56, .42, .07, { top: null, px: { black: 1 }, py: { black: 1 } }, 0);
      box(x + .2, -.06, .3, .12, .06, .9, { top: null, px: { black: 1 }, py: { black: 1 } }, 0);
    });
    anchors.flag = P(2.2, .2, 1.7);
  }
  return { INKS, make, hall, crew, back, quay, front, flag };

})();

// Separate the shapes into ink plates, then print: halftone tints, off-register key, grain.
window.Press = (() => {
  const INK = { paper: '#f3eee2', pink: '#ff48b0', blue: '#0078bf', yellow: '#ffe800', teal: '#00a99d', orange: '#ff6c2f', black: '#1d1a17', red: '#e8312f' };
  const PLATES = ['yellow', 'teal', 'orange', 'pink', 'red', 'blue', 'black', 'paper', 'key'];
  function print(shapes, w, h, { cell = 5, off = { key: [3, 2], blue: [2, -1], pink: [-1, 1] }, bg = 'paper' } = {}) {
    const cv = {}, cx = {};
    for (const n of PLATES) { const c = document.createElement('canvas'); c.width = w; c.height = h; cv[n] = c; cx[n] = c.getContext('2d'); cx[n].fillStyle = '#000'; cx[n].fillRect(0, 0, w, h); cx[n].lineJoin = 'round'; }
    for (const s of shapes) {
      const p = new Path2D(); s.pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath();
      for (const n of PLATES) {
        if (n === 'key') { cx.key.fillStyle = '#000'; cx.key.fill(p); if (s.key) { cx.key.strokeStyle = '#fff'; cx.key.lineWidth = s.key; cx.key.stroke(p); } continue; }
        const v = s.ink[n] || 0, g = Math.round(v * 255); cx[n].fillStyle = `rgb(${g},${g},${g})`; cx[n].fill(p);
      }
    }
    const L = Lab, layers = [], read = n => { const d = cx[n].getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4] / 255; return a; };
    const ang = { yellow: 0, teal: 45, orange: 75, pink: 75, red: 45, blue: 15, black: 45 };
    let seed = 1;
    for (const n of PLATES) {
      if (n === 'key' || n === 'paper') continue;
      const a = read(n); if (!a.some(v => v > 0)) continue;
      const ht = L.halftone(a.map(v => v > .96 ? 0 : v), w, h, cell, ang[n]);
      const plate = a.map((v, i) => v > .96 ? 1 : ht[i]);
      const o = off[n] || [0, 0];
      layers.push({ a: L.mottle(L.grain(plate, .14, seed++), w, h, .16, seed++), ink: INK[n], dx: o[0], dy: o[1] });
    }
    const paper = read('paper'); layers.unshift({ a: paper, ink: INK.paper, mode: 'opaque' });
    const key = read('key'); layers.push({ a: L.grain(key, .12, 99), ink: INK.black, dx: off.key[0], dy: off.key[1] });
    return L.compose(w, h, INK[bg], layers);
  }
  return { print, INK };
})();
