// THE STUDIO's sound: a music bed, the city's ambience (street, crowd, water, rain, the studio inside), quiet
// one-shots for what happens (a card, a whistle, coins, a stamp), now and then a passing sound of the city
// (a bell, a vaporetto, a suitcase, pigeons), and the chatter: passers-by who seem to say something without
// saying anything. Everything is made by game/tools/make-audio.mjs from game/audio/sounds.json and played
// from audio/<id>.mp3 beside the game.
//
// The chatter lines are nonsense spoken by six voices; each is played pitched (a person keeps their pitch),
// band-limited and quiet, panned to where the speaker is on screen, only when a bubble goes up near the
// middle of the view and the camera is close, and never more than two at once or more often than every couple
// of seconds. So there is a sense of talk, not a soundtrack of it.
//
// Nothing loads or plays until the first tap or key (browsers start audio only then). The context sleeps
// while the stage is off screen or the tab is hidden. The speaker button mutes it all, remembered per browser.
const STAMP = typeof __TSG_I18N__ !== 'undefined' ? '?v=' + __TSG_I18N__ : '';
const AMB = ['amb-city', 'amb-crowd', 'amb-water', 'amb-rain', 'amb-studio'];
const ONE = ['card', 'click', 'whistle', 'coins', 'stamp', 'ooh', 'shutter', 'barge', 'bell', 'vaporetto', 'suitcase', 'pigeons'];
const CHAT = Array.from({ length: 18 }, (_, k) => `chat-${(k / 3) | 0}${k % 3}`);
const KEY = 'tsg:sound';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createSound(stage) {
  let ctx = null, out, buses, lp, buf = new Map(), loops = {}, music = null, on = true, visible = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch {}
  let chatT = 0, live = 0, nextAmbient = 10, shutterT = 0;
  const mix = { city: 0, crowd: 0, water: 0, rain: 0, studio: 0, music: 0, bright: 1 };

  const load = id => buf.get(id) || buf.set(id, fetch(new URL(`audio/${id}.mp3${STAMP}`, import.meta.url))
    .then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => ctx.decodeAudioData(b)).catch(() => null)).get(id);

  function start() {
    if (ctx || !on) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    out = ctx.createGain(); out.connect(ctx.destination);
    // A gentle compressor keeps a burst of one-shots from jumping out.
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.connect(out);
    lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 12000; lp.connect(comp);
    buses = Object.fromEntries(['amb', 'sfx', 'chat', 'music'].map(k => [k, ctx.createGain()]));
    buses.amb.connect(lp); buses.sfx.connect(comp); buses.chat.connect(comp); buses.music.connect(comp);
    buses.music.gain.value = 0; buses.amb.gain.value = 1;
    // Small things first, then the beds.
    [...ONE, ...CHAT].forEach(load);
    for (const id of AMB) load(id).then(b => {
      if (!b || loops[id]) return;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0;
      s.connect(g).connect(buses.amb); s.start(0, Math.random() * b.duration); loops[id] = g;
    });
    load('music-day').then(b => {
      if (!b || music) return;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0;
      s.connect(g).connect(buses.music); s.start(); music = g;
    });
    sleep();
  }
  // Audio may start only from a gesture.
  for (const ev of ['pointerdown', 'keydown']) stage.addEventListener(ev, () => { start(); if (ctx?.state === 'suspended') sleep(); }, { capture: true });
  function sleep() { if (!ctx) return; const want = on && visible && !document.hidden; want ? ctx.resume() : ctx.suspend(); }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sleep(); }).observe(stage);
  document.addEventListener('visibilitychange', sleep);

  function play(id, { gain = 1, pan = 0, rate = 1, bus = 'sfx', filter, dur } = {}) {
    if (!ctx || !on || ctx.state !== 'running') return null;
    const b = buf.get(id) || load(id);   // the turfs' stings load on first use, not up front
    b.then(b => {
      if (!b) return;
      const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
      s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; p.pan.value = clamp(pan, -1, 1);
      let node = s;
      for (const f of filter || []) { const q = ctx.createBiquadFilter(); Object.assign(q, { type: f.type }); q.frequency.value = f.f; q.Q.value = f.q ?? 0.7; node.connect(q); node = q; }
      node.connect(g).connect(p).connect(buses[bus]);
      if (dur) {   // cut to a length (a speech bubble's), faded out at the end
        const now = ctx.currentTime, len = Math.min(dur, b.duration / rate);
        g.gain.setValueAtTime(gain, now + Math.max(0, len - 0.15)); g.gain.linearRampToValueAtTime(0, now + len);
        s.start(0, 0, len * rate);
      } else s.start();
      if (bus === 'chat') { live++; s.onended = () => live--; }
    });
    return true;
  }

  return {
    get on() { return on; },
    set on(v) {
      on = v; try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch {}
      if (v) start(); sleep();
    },
    play,
    // Someone says something: x is where they are across the screen (0..1), near how close the camera is
    // (0 far .. 1 close), seed keeps a person's voice and pitch.
    chatter(x, near, seed) {
      if (near < 0.15 || chatT > 0 || live >= 2 || Math.random() > 0.55) return;
      const v = Math.abs(seed * 9301 + 49297) % 6 | 0, k = (Math.random() * 3) | 0;
      const rate = 0.86 + ((seed * 7919) % 1000) / 1000 * 0.36 + (Math.random() - 0.5) * 0.06;
      // Band-limited, so it reads as a voice across the campo rather than words in your ear.
      if (play(`chat-${v}${k}`, { bus: 'chat', gain: 0.42 * near, pan: (x - 0.5) * 1.4, rate, filter: [{ type: 'lowpass', f: 1500 + 900 * near }, { type: 'highpass', f: 260 }] })) chatT = 1.6 + Math.random() * 2.8;
    },
    // Called every frame with the scene: view ('city'|'studio'), zoom (0 far .. 1 close), crowd and water
    // (0..1 near the middle of the view), rain, a card up, a showing on.
    update(dt, { view, zoom, crowd, water, rain, carded, showing }) {
      if (!ctx || ctx.state !== 'running') return;
      chatT -= dt; shutterT -= dt; nextAmbient -= dt;
      const city = view === 'city';
      Object.assign(mix, {
        city: city ? 0.55 + 0.35 * zoom : 0.12,
        crowd: city ? clamp(crowd * 1.3, 0, 1) * (0.25 + 0.75 * zoom) : 0.05,
        water: city ? clamp(water, 0, 1) * (0.3 + 0.6 * zoom) : 0,
        rain: rain ? (city ? 0.8 : 0.35) : 0,
        studio: city ? 0 : 0.9,
        music: carded ? 0.32 : 0.5,
        bright: city ? 900 + 11000 * zoom * zoom : 9000,
      });
      const at = ctx.currentTime;
      for (const id of AMB) loops[id]?.gain.setTargetAtTime(mix[id.slice(4)], at, 0.6);
      music?.gain.setTargetAtTime(mix.music, at, 0.8);
      buses.music.gain.setTargetAtTime(1, at, 2);
      lp.frequency.setTargetAtTime(mix.bright, at, 0.4);
      // While the work is out on show, phones come out.
      if (showing && shutterT <= 0 && zoom > 0.3) { play('shutter', { gain: 0.5 * zoom, pan: Math.random() * 1.2 - 0.6, rate: 0.95 + Math.random() * 0.1 }); shutterT = 1.2 + Math.random() * 3; }
      // Now and then, a sound of the city.
      if (nextAmbient <= 0 && city) {
        const r = Math.random(), pan = Math.random() * 1.6 - 0.8;
        if (r < 0.2) play('bell', { gain: 0.45, pan, filter: [{ type: 'lowpass', f: 2500 }] });
        else if (r < 0.45 && water > 0.15) play('vaporetto', { gain: 0.5 * (0.4 + water), pan });
        else if (r < 0.75 && crowd > 0.1 && zoom > 0.35) play('suitcase', { gain: 0.45 * zoom, pan, rate: 0.9 + Math.random() * 0.2 });
        else if (zoom > 0.35) play('pigeons', { gain: 0.5 * zoom, pan, rate: 0.9 + Math.random() * 0.25 });
        nextAmbient = 9 + Math.random() * 14;
      }
    },
  };
}
