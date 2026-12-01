// Scenes for the Worn Screen system. Tesa 41 turned: 27 m deep (x, towards the canal), 17 m wide (y, along the canal).
// The short end faces the Rio delle Galeazze at x = 27. Negative y runs up the canal to the water gate.
window.Scene2 = (() => {
  const shade = (hex, f) => '#' + Lab.hex(hex).map(v => Math.round(v * f).toString(16).padStart(2, '0')).join('');
  function kit(s) {
    const { P, shapes, add } = s;
    const line = (pts, px, ink = 'blue', o = {}) => shapes.push({ pts: pts.map(p => P(...p)), line: px, lineInk: ink, open: true, ...o });
    // a work: its own colour, lit from the left
    function work(x, y, z, w, d, h, hex, key = 1.4) {
      const f = [[[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], shade(hex, .82)],
        g = [[[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], shade(hex, .66)],
        t = [[[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], hex];
      for (const [pts, c] of [f, g, t]) shapes.push({ pts: pts.map(p => P(...p)), clean: c, key });
    }
    return { line, work };
  }
  // A person, built to read from a 12 px pip to a close-up: legs, body, arms, head, hair, a shadow.
  function figure(s, x, y, o = {}) {
    const { box, add } = s, b = o.body || { blue: 1 }, l = o.legs || { black: .8 }, sk = o.skin || { orange: .45, pink: .15 }, hr = o.hair || { black: .9 };
    add([[x - .25, y - .1, 0], [x + .45, y - .1, 0], [x + .65, y + .45, 0], [x - .05, y + .45, 0]], { blue: .3 }, 0);          // shadow
    box(x - .2, y - .08, 0, .16, .16, .8, { all: l }, 1); box(x + .04, y - .08, 0, .16, .16, .8, { all: l }, 1);
    box(x - .24, y - .14, .78, .48, .3, .64, { all: b }, 1.1);
    if (o.braces) for (const dx of [-.14, .08]) box(x + dx, y + .16, .78, .06, .01, .64, { all: o.braces }, 0);
    box(x - .34, y - .06, .86, .1, .14, .52, { all: o.sleeve || b }, 1); box(x + .24, y - .06, .86, .1, .14, .52, { all: o.sleeve || b }, 1);
    box(x - .15, y - .13, 1.42, .3, .28, .34, { all: sk }, 1.1);
    if (o.beard) box(x - .16, y - .14, 1.4, .32, .3, .14, { all: o.beard }, 1);
    if (o.long) box(x - .18, y - .2, 1.2, .36, .14, .6, { all: hr }, 1);
    box(x - .17, y - .15, 1.74, .34, .32, .1, { all: hr }, 1);
    if (o.cap) { box(x - .17, y - .15, 1.84, .34, .32, .08, { all: o.cap }, 1); box(x - .1, y + .17, 1.84, .2, .2, .04, { all: o.cap }, 1); }
    if (o.hat) box(x - .22, y - .2, 1.84, .44, .42, .14, { all: o.hat }, 1);
    if (o.carry) o.carry();
  }
  const SK = [{ orange: .45, pink: .15 }, { orange: .8, black: .25 }, { pink: .3, yellow: .2 }, { orange: 1, black: .45 }, { orange: .6, pink: .1 }];
  const HR = [{ black: .9 }, { orange: 1, black: .3 }, { yellow: 1, orange: .3 }, { black: .6 }, { red: 1, black: .4 }];
  const CAST = {
    zadik: { body: { black: 1 }, sleeve: { black: 1 }, legs: { black: .7 }, skin: { orange: 1, black: .4 }, hair: { black: .45 }, beard: { paper: 1 } },
    aram: { body: { paper: 1 }, sleeve: { paper: 1 }, legs: { blue: .9, black: .3 }, skin: { pink: .3, yellow: .2 }, hair: { yellow: .7, orange: .3 }, cap: { black: 1 }, braces: { yellow: 1, orange: .4 } },
    julda: { body: { yellow: 1 }, legs: { black: .8 }, skin: { pink: .3, yellow: .2 }, hair: { orange: 1, black: .3 }, long: 1, hat: { yellow: 1, orange: .5 } },
    tony: { body: { red: 1 }, legs: { black: 1 }, skin: { pink: .3, yellow: .2 }, hair: { paper: 1 }, hat: { yellow: 1 } },
    austria: { body: { paper: 1 }, legs: { paper: 1 }, skin: { pink: .3, yellow: .2 }, hair: { yellow: 1, orange: .3 }, long: 1 },
  };
  const student = i => ({ body: { blue: 1 }, legs: { black: .8 }, skin: SK[i % 5], hair: HR[(i * 2) % 5], long: i % 3 === 1 });
  const tourist = i => ({ body: [{ teal: 1 }, { teal: .7, yellow: .3 }, { teal: 1, black: .2 }][i % 3], legs: { paper: 1, black: .2 }, skin: SK[(i + 2) % 5], hair: HR[(i + 1) % 5], hat: i % 4 === 0 ? { paper: 1 } : undefined });
  const BAYS = [[1.2, 1.4, 5.2, 3.6], [1.2, 11.6, 5, 4.4], [7.4, 1.4, 3.6, 3.4], [7.6, 12.6, 3.4, 3.4], [1.2, 6.4, 2.4, 4]];

  function hall(s) {
    const { box, flat, disk, person, add, anchors, P } = s, { line, work } = kit(s);
    // the plinth: the hall stands on the paper like a model on a bench
    box(-.6, -.6, -1.1, 28.2, 18.2, 1.1, { top: { blue: .14 }, px: { black: 1 }, py: { black: .85 } }, 1.4);
    // floors: whitewashed gallery at the land end, the workshop in cool grey, sunlight in yellow
    flat(0, 0, 11.6, 17, { paper: 1 }, 0, 0);
    flat(11.6, 0, 15.4, 17, { blue: .2 }, 0, 0);
    for (let x = 1.6; x < 26; x += 3.4) add([[x, 0, 0], [x + 1.4, 0, 0], [x + 2.6, 3.4, 0], [x + 1.2, 3.4, 0]], { yellow: 1 }, 0);   // light from the long wall's windows
    for (const [x, y, w, d] of BAYS) { flat(x, y, w, d, { pink: .22 }, 0, 0); for (const [a, b] of [[[x, y], [x + w, y]], [[x + w, y], [x + w, y + d]], [[x + w, y + d], [x, y + d]], [[x, y + d], [x, y]]]) line([[...a, .01], [...b, .01]], 3, 'pink'); }
    // low cut walls, poché in pink; the far ones carry the window rhythm as slots
    const cut = { top: { pink: 1 }, px: { pink: .45, orange: .3 }, py: { pink: .3, orange: .3 } };
    box(-.5, -.5, 0, .5, 18, 1.4, cut); box(-.5, -.5, 0, 28, .5, 1.4, cut);
    box(27, -.5, 0, .5, 6, 1.4, cut); box(27, 11, 0, .5, 6.5, 1.4, cut);                   // canal end, water door 5.5–11
    box(0, 17, 0, 1.2, .5, 1.4, cut); box(5, 17, 0, 22.5, .5, 1.4, cut);                     // land side, visitors' door 1.2–5
    for (let x = 1.6; x < 26; x += 3.4) add([[x, -.01, .5], [x + 1.4, -.01, .5], [x + 1.4, -.01, 1.4], [x, -.01, 1.4]], { yellow: 1 }, 1);
    // the ghost of the shed in blue line: walls to 8 m, gables on the short ends, trusses every 3.4 m
    const H = 8, R = 11.5;
    for (const x of [0, 27]) line([[x, 0, 0], [x, 0, H], [x, 8.5, R], [x, 17, H], [x, 17, 0]], 2.4, 'blue');
    line([[0, 0, H], [27, 0, H]], 2.4, 'blue'); line([[0, 17, H], [27, 17, H]], 2.4, 'blue'); line([[0, 8.5, R], [27, 8.5, R]], 2.4, 'blue');
    for (let x = 3.375; x < 27; x += 3.375) { line([[x, 0, H], [x, 8.5, R], [x, 17, H]], 1.6, 'blue', { tint: .8 }); line([[x, 0, H], [x, 17, H]], 1.2, 'blue', { tint: .6 }); line([[x, 8.5, H], [x, 8.5, R]], 1.2, 'blue', { tint: .6 }); }
    for (let x = 0; x <= 27; x += 3.375) line([[x, 0, 1.4], [x, 0, H]], 1.2, 'blue', { tint: .6, dash: [6, 6] });

    // ── workshop, from the water in: materials → molds → casting → curing → finishing → storage → gallery
    anchors.waterDoor = P(27.2, 8.2, 2);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) box(23.2 + i * .85, 1 + j * 1.05, 0, .75, .9, .55 + (i + j) % 2 * .5, { top: { paper: 1 }, px: { black: .2 }, py: { paper: 1 } }, 1.1);   // plaster bags
    for (let i = 0; i < 6; i++) box(23.4 + i * .55, 4.6, 0, .42, .42, .5, { all: [{ pink: 1 }, { yellow: 1 }, { teal: 1 }, { red: 1 }, { blue: 1 }, { orange: 1 }][i] }, 1);  // pigment tins
    box(23.2, 5.6, 0, 3, 1.4, 1.2, { top: { yellow: .5 }, px: { yellow: .8 }, py: { yellow: .65 } }, 1.1);   // foam
    anchors.materials = P(24.8, 3, 1.6);
    box(23.4, 12.6, 0, 3, 3.4, 1.4, { top: { black: .6 }, px: { black: .9 }, py: { black: .75 } }, 1.2);   // skip
    for (let i = 0; i < 9; i++) box(23.8 + (i % 3) * .8, 13 + ((i / 3) | 0) * .9, 1.4, .6, .6, .25 + (i % 2) * .2, { all: { paper: 1 } }, 1);
    anchors.skip = P(24.9, 14.3, 2);
    for (let i = 0; i < 3; i++) box(19.4 + i * 1.1, .6, 0, .9, 1.6, 1.2 + (i % 2) * .5, { top: { orange: .35 }, px: { orange: .7 }, py: { orange: .5 } }, 1.1);   // molds
    anchors.molds = P(20.6, 1.4, 2);
    for (const y of [6, 10.4]) {     // two casting tables
      box(16.6, y, 0, 3.6, 2, .9, { top: { paper: 1, black: .08 }, px: { black: .55 }, py: { black: .4 } }, 1.3);
      box(17.2, y + .5, .9, 1.1, 1, .45, { top: { yellow: .55 }, px: { yellow: .8 }, py: { yellow: .65 } }, 1);
      disk(19.4, y + 1, .95, .32, { paper: 1 }, 1);
    }
    anchors.casting = P(18.4, 8.4, 1.4);
    for (let i = 0; i < 3; i++) {     // curing racks along the long wall
      const x = 12 + i * 2.3;
      for (const z of [0, .8, 1.6]) box(x, .4, z, 2, 1.6, .08, { all: { black: .45 } }, .8);
      for (let j = 0; j < 3; j++) for (const z of [.08, .88, 1.68]) work(x + .15 + j * .62, .7, z, .45, .5, .5, ['#cd212a', '#f1f0eb', '#008c45', '#0b3d91', '#ffcd00'][(i + j + Math.round(z * 3)) % 5], 1);
    }
    anchors.curing = P(14.6, 1.2, 2.6);
    box(12.2, 13.4, 0, 4, 2, .9, { top: { orange: .3 }, px: { orange: .65 }, py: { orange: .5 } }, 1.3);   // finishing bench
    work(13, 13.8, .9, .5, .4, 1.1, '#008c45', 1); work(14.2, 13.9, .9, .5, .4, 1.1, '#f1f0eb', 1);
    anchors.finishing = P(14.2, 14.4, 1.6);
    for (let i = 0; i < 6; i++) box(11.8 + (i % 2) * 1.5, 5.6 + ((i / 2) | 0) * 1.4, 0, 1.2, 1.1, 1.4 + (i % 3) * .5, { top: { paper: 1 }, px: { blue: .3 }, py: { blue: .18 } }, 1.2);   // wrapped works in storage
    anchors.storage = P(12.8, 7.6, 2.6);
    // the order board, freestanding at the head of the workshop
    box(21.2, 7.4, 0, .2, 3.6, 2.8, { top: { black: 1 }, px: { paper: 1 }, py: { black: .7 } }, 1.4);
    [{ pink: 1 }, { yellow: 1 }, { teal: 1 }, { orange: 1 }, { pink: .5 }, { blue: .7 }].forEach((c, i) => add([[21.41, 7.7 + (i % 3) * 1.1, 1.3 + ((i / 3) | 0) * .8], [21.41, 8.5 + (i % 3) * 1.1, 1.3 + ((i / 3) | 0) * .8], [21.41, 8.5 + (i % 3) * 1.1, 1.95 + ((i / 3) | 0) * .8], [21.41, 7.7 + (i % 3) * 1.1, 1.95 + ((i / 3) | 0) * .8]], c, 1));
    anchors.board = P(21.4, 9.2, 3);

    // ── gallery, at the land end
    for (let i = 0; i < 3; i++) {        // Who's Afraid of Red, Yellow, and Blue?: three panels leaning on the end wall
      const y = 6.8 + i * 2.1 - 4.8, c = ['#9c4022', '#ccc142', '#113976'][i];
      s.shapes.push({ pts: [[.05, y + 4.8 + .1, 0], [.05, y + 4.8 + 1.9, 0], [.75, y + 4.8 + 1.9, 2.1], [.75, y + 4.8 + .1, 2.1]].map(p => P(...p)), clean: c, key: 1.4 });
    }
    anchors.whos = P(.6, 8.8, 2.4);
    work(2, 2.2, 0, 3.66, .9, .25, '#1d1a17', 1.2); work(2, 2.2, .25, 3.66, .9, 1.6, '#c7511a', 1.4);     // Big Red
    work(2.3, 2.3, 1.85, 1.1, .7, .3, '#1f3fa6', 1); work(3.5, 2.3, 1.85, 1, .7, .3, '#d42a1e', 1); work(4.6, 2.3, 1.85, .9, .7, .3, '#f2c618', 1); work(2.6, 2.4, 2.15, .9, .5, .25, '#8fc3e8', 1);
    anchors.bigRed = P(3.8, 2.6, 2.6);
    const flagC = ['#008c45', '#f1f0eb', '#cd212a', '#008c45', '#f1f0eb', '#cd212a'];
    flagC.forEach((c, i) => work(2.2, 12.2 + i * .65, 0, .38, .52, 1.5, c, 1.3));   // the Walking Italian Flag
    anchors.flag = P(2.4, 14, 1.8);
    box(8.4, 7.2, 0, 1.2, 1.2, 1, { top: { paper: 1 }, px: { black: .3 }, py: { black: .15 } }, 1.2);   // The Seven on its plinth
    for (let i = 0; i < 7; i++) work(8.55 + i * .13, 7.6, 1, .1, .18, .26, ['#cd212a', '#ffcd00', '#0b3d91', '#008c45', '#f1f0eb', '#ff6c2f', '#1d1a17'][i], .8);
    anchors.seven = P(9, 7.8, 1.6);
    box(6.4, 15.2, 0, 2.2, .9, .95, { top: { black: .85 }, px: { black: 1 }, py: { black: .9 } }, 1.2);   // Julda's desk
    anchors.desk = P(7.5, 15.6, 1.4);
    anchors.doors = P(3, 17.6, 0);
    anchors.bays = BAYS.map(([x, y, w, d]) => P(x + w / 2, y + d / 2, 0));
  }

  function quay(s) {
    const { box, flat, add, person, boatHull, anchors, P, view } = s, { line, work } = kit(s);
    flat(27.6, -40, 3.2, 70, { paper: 1, black: .05 }, 0, 1);           // the fondamenta
    for (let y = -40; y < 30; y += 1.1) line([[27.6, y, .01], [30.8, y, .01]], 1, 'black', { tint: .25 });
    add([[30.8, -40, -.2], [44, -40, -.2], [44, 32, -.2], [30.8, 32, -.2]], { blue: 1 }, 0);   // the rio
    for (let i = 0; i < 16; i++) { const y = -36 + i * 4.3, x = 32 + (i * 7 % 10); line([[x, y, 0], [x + 1.6, y + .4, 0]], 2, 'paper' === 'x' ? 'blue' : 'teal', { tint: .9 }); }
    box(30.8, 5.4, -.2, 2.4, 6, .35, { top: { orange: .6 }, px: { orange: .9 }, py: { orange: .75 } }, 1.1);   // pontoon
    boatHull(33.6, 3.6, 3, 9.6, .9, { orange: .55 }, { black: 1 });        // the barge
    for (let i = 0; i < 6; i++) box(34 + (i % 2) * 1.1, 6 + ((i / 2) | 0) * 1.5, .9, .9, 1.2, .6, { top: { paper: 1 }, px: { black: .2 }, py: { paper: 1 } }, 1);
    anchors.barge = P(35, 9, 2);
    figure(s, 29.4, 7.6, { ...student(1), carry: () => box(29.1, 7.4, 1.1, .6, .3, .5, { all: { paper: 1 } }, 1) }); figure(s, 30.2, 9.4, { ...student(2), carry: () => box(29.9, 9.2, 1.1, .6, .3, .5, { all: { paper: 1 } }, 1) });
    box(28.2, 13.6, 0, 1.6, 1, .75, { top: { yellow: 1 }, px: { yellow: .8 }, py: { yellow: .6 } }, 1.1);   // break table on the quay
    figure(s, 28.6, 15.2, student(3)); figure(s, 29.6, 15, student(4));
    anchors.break = P(29, 14, 1.4);
    // up the canal: the water taxi with Tony, and the gate's towers far off
    boatHull(36.6, -14, 1.8, 5.2, .9, { paper: 1 }, { orange: 1 });
    box(37, -12.6, .9, 1, 1.6, .8, { top: { paper: 1 }, px: { blue: .5 }, py: { blue: .3 } }, 1);
    s.disk(37.5, -10.4, 1.9, .26, { yellow: 1 }, 1);
    anchors.taxi = P(37.5, -11, 2.6);
    if (view.gate) {
      box(29, -40, 0, 3, 3, 12, { top: { pink: 1 }, px: { orange: 1, pink: .3 }, py: { orange: .8 } }, 1.4);
      box(43, -40, 0, 3, 3, 12, { top: { pink: 1 }, px: { orange: 1, pink: .3 }, py: { orange: .8 } }, 1.4);
      box(32, -40, 9, 11, 2, 1.2, { top: { pink: .8 }, px: { orange: .9 }, py: { orange: .7 } }, 1.4);
      anchors.gate = P(37.5, -39, 11);
    }
  }

  function crew(s) {
    const { person, anchors, P } = s;
    figure(s, 18.6, 8.6, CAST.zadik); anchors.zadik = P(18.6, 8.6, 2.2);
    figure(s, 17, 12.8, CAST.aram); anchors.aram = P(17, 12.8, 2.2);
    figure(s, 7.4, 14.4, CAST.julda); anchors.julda = P(7.4, 14.4, 2.2);
    [[17.4, 5.4], [20.4, 7.4], [16.4, 10], [14.4, 12.6], [24, 7.6], [12.2, 2.6]].forEach(([x, y], i) => figure(s, x, y, student(i)));
    [[6.4, 4.6], [7, 5.4], [4.8, 10.2], [5.6, 16], [10, 9.6]].forEach(([x, y], i) => figure(s, x, y, tourist(i)));
  }

  // A campo on the walk: Santa Maria Formosa-ish, generic on purpose
  function campo(s) {
    const { box, flat, add, disk, person, anchors, P } = s, { line, work } = kit(s);
    flat(0, 0, 32, 36, { black: .13, blue: .06 }, 0, 0);
    for (let x = 0; x <= 32; x += 4) flat(x - .08, 0, .16, 36, { paper: 1 }, 0, 0);
    for (let y = 0; y <= 36; y += 4) flat(0, y - .08, 32, .16, { paper: 1 }, 0, 0);
    // the rio on the right, a bridge over it
    add([[32, -12, -.3], [40, -12, -.3], [40, 30, -.3], [32, 30, -.3]], { blue: 1 }, 1);
    for (let i = 0; i < 8; i++) line([[33 + i % 3 * 2, -8 + i * 4.6, -.2], [34.4 + i % 3 * 2, -7.6 + i * 4.6, -.2]], 2, 'teal');
    box(32, 9, 0, 8, 3.2, .5, { top: { paper: 1, orange: .15 }, px: { orange: .5 }, py: { orange: .35 } }, 1.4);
    box(33.2, 9, .5, 5.6, 3.2, .5, { top: { paper: 1, orange: .15 }, px: { orange: .5 }, py: { orange: .35 } }, 1.4);
    for (const y of [9, 11.9]) box(32, y, .5, 8, .3, 1, { top: { paper: 1 }, px: { orange: .6 }, py: { orange: .45 } }, 1.2);
    flat(30.6, -12, 1.4, 42, { paper: 1, black: .08 }, 0, 1);
    // houses round the far sides: facades in the drums, windows in black, green shutters, chimneys
    const facades = [{ orange: 1 }, { pink: .7 }, { yellow: 1 }, { orange: .6, pink: .2 }, { pink: 1 }, { yellow: .8, orange: .2 }];
    const roofs = { orange: .9, pink: .25 };
    const doorX = (x0, w, y) => { for (let x = x0 + 1; x < x0 + w - 1.6; x += 2.6) add([[x, y, 0], [x + 1.3, y, 0], [x + 1.3, y, 2.4], [x + .65, y, 2.9], [x, y, 2.4]], { black: .9 }, 1); };
    const winX = (x0, w, h, y, step = 1.9) => { for (let z = 3; z < h - 1; z += 3) for (let x = x0 + .7; x < x0 + w - .8; x += step) { add([[x, y, z], [x + .8, y, z], [x + .8, y, z + 1.6], [x, y, z + 1.6]], { black: .85 }, 0); add([[x - .3, y, z], [x, y, z], [x, y, z + 1.6], [x - .3, y, z + 1.6]], { teal: 1 }, 0); } };
    const winY = (y0, w, h, x, step = 1.9) => { for (let z = 3; z < h - 1; z += 3) for (let y = y0 + .7; y < y0 + w - .8; y += step) add([[x, y, z], [x, y + .8, z], [x, y + .8, z + 1.6], [x, y, z + 1.6]], { black: .85 }, 0); };
    let x = -1, i = 0;
    for (const [w, h] of [[6, 13], [5, 15], [7, 12], [5, 14], [6, 13]]) {     // along the back (y < 0), facing the campo
      const f = facades[i++ % 6];
      box(x, -7, 0, w, 7, h, { top: roofs, px: { ...f, black: .12 }, py: f }, 1.4);
      winX(x, w, h, 0.01); doorX(x, w, .02);
      box(x + w * .6, -4, h, .7, .7, 1.6, { top: { black: .8 }, px: { orange: 1 }, py: { orange: .8 } }, 1);
      box(x + w * .6 - .2, -4.2, h + 1.6, 1.1, 1.1, .4, { all: { orange: 1 } }, 1);
      x += w;
    }
    let y = 0;
    for (const [w, h] of [[6, 12], [8, 14], [5, 13]]) {                       // along the left (x < 0)
      const f = facades[i++ % 6];
      box(-7, y, 0, 7, w, h, { top: roofs, px: f, py: { ...f, black: .12 } }, 1.4);
      winY(y, w, h, .01);
      y += w;
    }
    // the church front at the back corner, white stone
    box(26, -9, 0, 7, 9, 17, { top: { black: .15 }, px: { black: .1 }, py: { paper: 1 } }, 1.6);
    add([[26, 0, 17], [33, 0, 17], [29.5, 0, 20.5]], { paper: 1 }, 1.6);
    add([[28.4, .01, 0], [30.6, .01, 0], [30.6, .01, 4.4], [29.5, .01, 5.2], [28.4, .01, 4.4]], { black: .9 }, 1.2);
    disk(29.5, 0, 12.5, 1, { blue: .6 }, 1.4);
    anchors.church = P(29.5, 0, 21);
    // the well head
    box(14.6, 9.8, 0, 1.6, 1.6, 1, { top: { black: .3 }, px: { black: .12 }, py: { paper: 1 } }, 1.4);
    // the procession: six walkers in a line, each carrying a unit of the Flag
    const flagC = ['#008c45', '#f1f0eb', '#cd212a', '#008c45', '#f1f0eb', '#cd212a'];
    const path = [[6, 20.4], [8.4, 18.6], [10.8, 16.8], [13.2, 15.2], [15.8, 13.8], [18.4, 12.6]];
    path.forEach(([px, py], j) => {
      figure(s, px, py, { ...student(j), carry: () => { box(px - .3, py + .16, .6, .08, .08, 1.5, { all: { black: 1 } }, 0); work(px - .5, py + .22, .55, .38, .52, 1.5, flagC[j], 1.3); } });
    });
    anchors.lead = P(18.4, 12.6, 3.4); anchors.tail = P(6, 20.4, 3.4);
    figure(s, 20.8, 11.2, CAST.zadik); anchors.zadik = P(20.8, 11.2, 2.2);
    figure(s, 4, 21.6, CAST.aram); anchors.aram = P(4, 21.6, 2.2);
    // the crowd: tourists in teal, two locals, a vigile
    const crowd = [[22, 6, 'teal'], [23, 7.4, 'teal'], [24.4, 6.6, 'teal'], [11, 6, 'teal'], [12.4, 5, 'teal'], [26, 15, 'teal'], [27.2, 16.4, 'teal'], [5, 8, 'orange'], [3.6, 9.4, 'orange'], [20, 20, 'teal'], [21.4, 21, 'teal']];
    crowd.forEach(([cx, cy, c], i) => figure(s, cx, cy, c === 'teal' ? tourist(i) : { body: { orange: 1 }, legs: { black: .7 }, skin: SK[i % 5], hair: { paper: 1, black: .3 } }));
    anchors.tourists = P(23.2, 6.8, 2.6);
    figure(s, 28.6, 11.8, { body: { paper: 1 }, sleeve: { paper: 1 }, legs: { blue: 1, black: .4 }, skin: SK[0], hair: { black: .9 }, cap: { blue: 1 } }); anchors.vigile = P(28.6, 11.8, 2.4);
    for (const [px, py] of [[9, 11], [9.6, 11.6], [10.2, 10.8], [16, 19], [16.5, 19.8]]) disk(px, py, .2, .18, { black: .5 }, .8);   // pigeons
  }
  function visit(s) {           // the gallery end, close: Austria's artist is shown Big Red
    const { anchors, P } = s;
    figure(s, 4.6, 5.4, CAST.austria); anchors.austria = P(4.6, 5.4, 2.2);
    figure(s, 6.2, 4.6, CAST.zadik); anchors.zadik = P(6.2, 4.6, 2.2);
    figure(s, 3, 6.6, CAST.aram); anchors.aram = P(3, 6.6, 2.2);
    figure(s, 7.6, 13.6, CAST.julda); anchors.julda = P(7.6, 13.6, 2.2);
    [[9.4, 3.2], [10, 4.2], [5.4, 10.6]].forEach(([x, y], i) => figure(s, x, y, tourist(i + 1)));
  }
  function flag(s) {            // the Walking Italian Flag on its own, for cards and review
    const { flat, box, view, anchors, P } = s, { work } = kit(s);
    if (view.proj !== 'front' && view.proj !== 'side') flat(-.4, -.4, 5, 1.2, { pink: .3 }, 0, 0);
    ['#008c45', '#f1f0eb', '#cd212a', '#008c45', '#f1f0eb', '#cd212a'].forEach((c, i) => {
      const x = i * .74;
      work(x, 0, 0, .52, .38, 1.5, c, 1.4);
      if (view.proj !== 'top') for (const z of [.35, 1.05]) box(x - .01, .38, z, .54, .01, .06, { top: null, px: { black: 1 }, py: { black: 1 } }, 0);
    });
    anchors.flag = P(2.2, .2, 1.7);
  }
  function bigRed(s) {
    const { flat, view } = s, { work } = kit(s);
    if (view.proj !== 'front' && view.proj !== 'side') flat(-.4, -.4, 4.5, 1.7, { pink: .3 }, 0, 0);
    work(0, 0, 0, 3.66, .9, .25, '#1d1a17', 1.2); work(0, 0, .25, 3.66, .9, 1.6, '#c7511a', 1.4);
    work(.3, .1, 1.85, 1.1, .7, .3, '#1f3fa6', 1); work(1.5, .1, 1.85, 1, .7, .3, '#d42a1e', 1); work(2.6, .1, 1.85, .9, .7, .3, '#f2c618', 1); work(.6, .2, 2.15, .9, .5, .25, '#8fc3e8', 1);
  }
  return { hall, quay, crew, campo, visit, flag, bigRed, figure, CAST, BAYS };
})();
