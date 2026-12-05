// THE STUDIO: talking shop. One of us and another pavilion's artist face off in front of their work, like a
// comic strip: two big paper caricatures, speech bubbles, a crowd. Three rounds. Each round they open with a
// line; the player picks one of four directions (suck up, go underhanded, get clever, be sincere); then the
// exchange plays out by itself, two or three lines typed into bubbles with each speaker's chatter, and the
// crowd swings. The odds of a line landing are on the buttons: the speaker's skill (team.js), what this
// pavilion responds to, and the moment.
//
// Its own chunk, loaded by rivals.js when a talk starts; the script of each talk is talks/<id>.json, the art
// is scenes/<id>.svg (behind) and avatars/<who>.svg (the two faces). Every size is fixed by the viewport, never
// by the words, so nothing moves while lines come and go.
import { MOVES, SKILL, EFFECT, PLAYS, NAMES, VOICE, ROSTER, TRAITS, odds, oddsWord, verdict } from './team.js';

const STAMP = typeof __TSG_I18N__ !== 'undefined' ? '?v=' + __TSG_I18N__ : '';
const CPS = 42;                       // typing speed, characters a second
const SKIN = ['#f1c9a5', '#c99a76', '#8a5a3c', '#e9c6a2', '#b07c56', '#f3d2b3'];
const GLYPH = { flatter: '♥', needle: '✂', dazzle: '✦', level: '●' };
// The hand-lettering for bubbles, captions and stamps (Armenian falls back to Noto Sans Armenian).
const HAND_FONT = 'https://fonts.googleapis.com/css2?family=Shantell+Sans:ital,wght@0,400..800;1,400..800&display=swap';

// Bubbles are drawn, not boxed: an SVG outline stretched to the words (the stroke keeps its width), a tail, and
// a shape that says how the line is meant: said, sweet-talked, shouted, or falling flat.
const BUBBLE = {
  say:   'M6 4C30 1 70 2 94 3.5C98 5 99.5 9 98.5 15C99.5 27 99 39 97.5 50C96.5 55 92.5 57.5 86 57C60 59 36 58.5 12 57.5C6 57 3 54 2.5 48C1 36 1.5 22 2 12C2.5 7 3.5 5 6 4Z',
  soft:  'M50 1.5C79 0.5 99 12 99 30C99.5 47 80 59 50 58.5C21 59.5 1 48 1.5 30C0.5 13 21 1 50 1.5Z',
  flat:  'M7 5C30 3 70 4 93 6C97 7 98.5 11 98 17C98.5 28 98 40 97 50C96 55.5 92 57 86 57.5C60 58.5 36 59 13 58C7 57.5 4 55 3 49C2 37 2.5 23 3 13C3.5 8 4.5 6 7 5Z',
  shout: (() => { const n = 26; let d = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, out = i % 2 === 0, j = [0, 1.6, -1.2, 0.8, -0.6][i % 5]; const x = 50 + Math.cos(a) * (out ? 56 + j : 47), y = 30 + Math.sin(a) * (out ? 35 + j : 27.5); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d + 'Z'; })(),
};
BUBBLE.snap = BUBBLE.shout;
const TAIL = { say: 'M3 0C10 12 9 24 2 35C15 29 25 17 31 0', shout: 'M4 0L13 15L5 16L19 36L19 19L27 20L31 0' };
TAIL.soft = TAIL.flat = TAIL.say; TAIL.snap = TAIL.shout;

const CSS = `
.tsg .talk { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; padding: 12px; background: rgba(27,26,23,.55); }
.tsg .talk[hidden] { display: none; }
.tsg .talk-card { position: relative; width: min(1040px, 100%); height: min(720px, 100%); display: grid; grid-template-rows: 56px minmax(0, 1fr) 148px; background: #f3eee2; color: #1d1a17; box-shadow: 0 18px 50px rgba(0,0,0,.4); overflow: hidden; }
.tsg .talk-head { display: grid; grid-template-columns: auto 1fr auto auto; align-items: center; gap: 14px; padding: 0 8px 0 16px; border-bottom: 3px solid #1d1a17; }
.tsg .talk-title { display: grid; line-height: 1.1; min-width: 0; }
.tsg .talk-title small { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase; color: #5a544a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tsg .talk-title b { font-family: var(--font-display); font-weight: 600; font-size: 19px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tsg .talk-tug { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 8px; min-width: 0; max-width: 420px; justify-self: center; width: 100%; }
.tsg .talk-tug > span { font-family: var(--font-mono); font-size: 11px; font-weight: 500; white-space: nowrap; }
.tsg .talk-tug .us { color: #e8312f; } .tsg .talk-tug .them { color: var(--them); text-align: right; }
.tsg .talk-bar { position: relative; height: 14px; background: #ebe4d4; border: 2px solid #1d1a17; display: block; }
.tsg .talk-bar::after { content: ""; position: absolute; left: 50%; top: -5px; bottom: -5px; width: 2px; margin-left: -1px; background: #1d1a17; }
.tsg .talk-bar b { position: absolute; top: 0; bottom: 0; left: 50%; width: 50%; transform-origin: 0 50%; transform: scaleX(0); transition: transform .8s cubic-bezier(.2,.9,.1,1), background .3s; }
.tsg .talk-bar u { position: absolute; inset: 0; transition: transform .8s cubic-bezier(.2,.9,.1,1); }
.tsg .talk-bar i { position: absolute; left: 50%; top: -7px; width: 4px; height: 24px; margin-left: -2px; background: #1d1a17; }
.tsg .talk-regard { display: flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 11px; color: #5a544a; white-space: nowrap; }
.tsg .talk-regard span { letter-spacing: 1px; font-size: 14px; color: #e8312f; }
.tsg .talk-x { width: 40px; height: 40px; border: 0; background: transparent; color: #1d1a17; font-size: 26px; line-height: 1; cursor: pointer; }
.tsg .talk-x:hover { background: #ebe4d4; }

.tsg .talk-panel { position: relative; overflow: hidden; container-type: size; background: #ebe4d4; cursor: pointer; }
.tsg .talk-art { position: absolute; inset: 0; filter: url(#tsg-talk-wob) saturate(.85) brightness(.97); }
.tsg .talk-art svg { display: block; width: 100%; height: 100%; }
.tsg .talk-panel::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255,252,245,0) 55%, rgba(27,26,23,.28)); pointer-events: none; }
.tsg .talk-av { position: absolute; bottom: -2px; height: 72cqh; aspect-ratio: 200 / 240; z-index: 3; transition: transform .35s cubic-bezier(.3,1.4,.5,1); }
.tsg .talk-av.us { left: max(0px, calc(50cqw - 60cqh - 22cqw)); } .tsg .talk-av.them { right: max(0px, calc(50cqw - 60cqh - 22cqw)); }
.tsg .talk-av svg { display: block; width: 100%; height: 100%; overflow: visible; }
.tsg .talk-av[data-in] { transform: translateY(0); } .tsg .talk-av:not([data-in]).us { transform: translateX(-110%); } .tsg .talk-av:not([data-in]).them { transform: translateX(110%); }
.tsg .talk-av .av { animation: tsg-av-bob 3.4s ease-in-out infinite; transform-origin: 50% 100%; }
.tsg .talk-av.them .av { animation-delay: -1.7s; }
.tsg .talk-av .av-head, .tsg .talk-av .av-arm, .tsg .talk-av .av-mouth, .tsg .talk-av .av-brow { transform-box: fill-box; transition: transform .25s ease; }
.tsg .talk-av .av-head { transform-origin: 50% 90%; } .tsg .talk-av .av-mouth { transform-origin: 50% 20%; transform: scaleY(.45); }
.tsg .talk-av .av-arm { transform-origin: 20% 100%; } .tsg .talk-av .av-brow { transform-origin: 50% 50%; }
.tsg .talk-av .av-sweat { opacity: 0; transition: opacity .3s; }
.tsg .talk-av[data-talking] .av-mouth { animation: tsg-av-flap .16s steps(2, jump-none) infinite alternate; }
.tsg .talk-av[data-talking] .av-head { transform: rotate(-2deg); } .tsg .talk-av.them[data-talking] .av-head { transform: rotate(2deg); }
.tsg .talk-av[data-talking] .av-arm { animation: tsg-av-gesture .9s ease-in-out infinite alternate; }
.tsg .talk-av[data-mood="rattled"] .av-sweat { opacity: 1; }
.tsg .talk-av[data-mood="rattled"] .av-brow { transform: translateY(-3px) rotate(-8deg); }
.tsg .talk-av[data-mood="rattled"] .av { animation: tsg-av-shake .5s ease-in-out 2; }
.tsg .talk-av[data-mood="smug"] .av-head { transform: rotate(-4deg) translateY(-2px); } .tsg .talk-av.them[data-mood="smug"] .av-head { transform: rotate(4deg) translateY(-2px); }
@keyframes tsg-av-bob { 50% { transform: translateY(-1.2%) scaleY(1.006); } }
@keyframes tsg-av-flap { from { transform: scaleY(.3); } to { transform: scaleY(1.15); } }
@keyframes tsg-av-gesture { from { transform: rotate(0); } to { transform: rotate(-6deg); } }
@keyframes tsg-av-shake { 25% { transform: translateX(-1.5%); } 75% { transform: translateX(1.5%); } }

.tsg .talk-name { position: absolute; bottom: 10px; z-index: 4; display: flex; align-items: center; gap: 7px; font-family: var(--hand); font-size: 15px; font-weight: 700; padding: 2px 10px 3px; background: #1d1a17; color: #f3eee2; border: 2px solid #1d1a17; white-space: nowrap; }
.tsg .talk-name.us { left: 10px; background: #e8312f; transform: rotate(-2deg); } .tsg .talk-name.them { right: 10px; background: var(--them); transform: rotate(2deg); }
.tsg .talk-temper { display: none; gap: 3px; }
.tsg .talk-temper[data-max] { display: flex; }
.tsg .talk-temper i { width: 9px; height: 9px; border-radius: 50% 0 50% 50%; transform: rotate(-45deg); background: rgba(255,252,245,.35); transition: background .3s, transform .3s; }
.tsg .talk-temper i[data-on] { background: #ffd23f; transform: rotate(-45deg) scale(1.25); }
.tsg .talk-temper[data-full] i { background: #ffd23f; animation: tsg-flicker .25s steps(2) infinite alternate; }
@keyframes tsg-flicker { to { transform: rotate(-45deg) scale(1.4); } }

.tsg .talk { --hand: "Shantell Sans", "Noto Sans Armenian", "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif; }
.tsg .talk-bubble { position: absolute; top: 5cqh; z-index: 5; isolation: isolate; width: max-content; min-width: 120px; max-width: min(42cqw, 400px); padding: 16px 22px 17px; color: #1d1a17; text-align: center; font-family: var(--hand); font-weight: 500; font-size: clamp(16px, 2.6cqh + .7cqw, 23px); line-height: 1.18; letter-spacing: -.005em; transition: opacity .25s, transform .3s cubic-bezier(.3,1.5,.5,1); }
.tsg .talk-bubble[hidden] { display: block; opacity: 0; transform: scale(.8) rotate(var(--tilt, 0deg)); pointer-events: none; }
.tsg .talk-bubble:not([hidden]) { transform: rotate(var(--tilt, 0deg)); }
.tsg .talk-bubble.us { left: 3cqw; transform-origin: 22% 110%; --tilt: -1.2deg; } .tsg .talk-bubble.them { right: 3cqw; transform-origin: 78% 110%; --tilt: 1.2deg; }
.tsg .talk-bubble .bb { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; z-index: -1; filter: drop-shadow(3px 4px 0 rgba(27,26,23,.9)); }
.tsg .talk-bubble .bb path, .tsg .talk-bubble .bt path { vector-effect: non-scaling-stroke; stroke: #1d1a17; stroke-linejoin: round; stroke-linecap: round; }
.tsg .talk-bubble .bb .f { fill: var(--bfill, #f3eee2); stroke-width: 3.2; }
.tsg .talk-bubble .bb .g { fill: none; stroke-width: 1.2; opacity: .45; }
.tsg .talk-bubble .bt { position: absolute; bottom: -31px; width: 34px; height: 36px; overflow: visible; z-index: -1; }
.tsg .talk-bubble .bt path { fill: var(--bfill, #f3eee2); stroke-width: 3.2; }
.tsg .talk-bubble.us .bt { left: 16%; } .tsg .talk-bubble.them .bt { right: 16%; transform: scaleX(-1); }
.tsg .talk-bubble[data-kind="soft"] { --bfill: #fff4f1; padding: 18px 34px 20px; }
.tsg .talk-bubble[data-kind="flat"] { --bfill: #ece6d8; color: #5a544a; font-style: italic; font-weight: 400; }
.tsg .talk-bubble[data-kind="flat"] .bb .f, .tsg .talk-bubble[data-kind="flat"] .bt path { stroke-dasharray: 7 5; }
.tsg .talk-bubble[data-kind="flat"]:not([hidden]) { transform: rotate(calc(var(--tilt) * -2)) translateY(4px); }
.tsg .talk-bubble[data-kind="shout"], .tsg .talk-bubble[data-kind="snap"] { --bfill: #fff2a8; padding: 26px 40px 28px; font-weight: 700; text-transform: uppercase; font-size: clamp(15px, 2.4cqh + .6cqw, 21px); letter-spacing: .01em; }
.tsg .talk-bubble[data-kind="snap"] { --bfill: #f6b8a6; }
.tsg .talk-bubble[data-kind="shout"]:not([hidden]), .tsg .talk-bubble[data-kind="snap"]:not([hidden]) { animation: tsg-shout .4s cubic-bezier(.3,1.8,.5,1); }
.tsg .talk-bubble[data-kind="shout"] .bt, .tsg .talk-bubble[data-kind="snap"] .bt { bottom: -28px; }
@keyframes tsg-shout { 0% { transform: scale(.6) rotate(-4deg); } 60% { transform: scale(1.06) rotate(2deg); } }
.tsg .talk-bubble[data-old] { opacity: .35; filter: saturate(.4); }
.tsg .talk-bubble p { margin: 0; text-wrap: balance; }
.tsg .talk-bubble b { position: absolute; top: -13px; left: 16px; padding: 1px 9px 2px; font-family: var(--hand); font-weight: 700; font-size: 13px; letter-spacing: .02em; text-transform: none; color: #f3eee2; background: #e8312f; border: 2px solid #1d1a17; transform: rotate(-3deg); font-style: normal; }
.tsg .talk-bubble.them b { left: auto; right: 16px; background: var(--them); transform: rotate(3deg); }
.tsg .talk-bubble .ghost { visibility: hidden; }

.tsg .talk-caption { position: absolute; left: 50%; top: 4cqh; z-index: 6; transform: translateX(-50%) rotate(-1.5deg); padding: 6px 14px; background: #ffe800; border: 3px solid #1d1a17; box-shadow: 3px 3px 0 #1d1a17; font-family: var(--hand); font-weight: 700; font-size: 17px; letter-spacing: .01em; white-space: nowrap; transition: opacity .3s; border-radius: 3px 6px 4px 7px; }
.tsg .talk-caption[hidden] { display: block; opacity: 0; }
.tsg .talk-stamp { position: absolute; left: 50%; top: 40cqh; z-index: 7; transform: translate(-50%, -50%) rotate(-8deg); padding: 10px 22px 12px; font-family: var(--hand); font-weight: 800; font-style: italic; font-size: clamp(28px, 7.5cqh, 54px); letter-spacing: .01em; text-transform: uppercase; color: #1d1a17; background: #ffe800; border: 4px solid #1d1a17; box-shadow: 5px 5px 0 #1d1a17; clip-path: polygon(0 12%, 8% 0, 24% 8%, 40% 0, 56% 9%, 72% 0, 88% 8%, 100% 0, 96% 30%, 100% 50%, 96% 72%, 100% 100%, 84% 92%, 66% 100%, 50% 92%, 32% 100%, 16% 92%, 0 100%, 4% 70%, 0 50%, 4% 30%); }
.tsg .talk-stamp[data-k="miss"] { background: #d8cfbd; transform: translate(-50%, -50%) rotate(5deg); }
.tsg .talk-stamp[data-k="snap"] { background: #e2574a; color: #f3eee2; }
.tsg .talk-stamp[hidden] { display: block; opacity: 0; transform: translate(-50%, -50%) scale(.4); transition: opacity .25s, transform .25s; pointer-events: none; }
.tsg .talk-stamp:not([hidden]) { animation: tsg-stamp .45s cubic-bezier(.3,1.6,.5,1); }
@keyframes tsg-stamp { from { transform: translate(-50%, -50%) scale(2.2) rotate(-14deg); opacity: 0; } }

.tsg .talk-crowd { position: absolute; left: 50%; bottom: 4px; z-index: 2; width: min(46cqw, 420px); height: 15cqh; transform: translateX(-50%); }
.tsg .talk-crowd span { position: absolute; bottom: 0; width: 7%; aspect-ratio: 1 / 1.7; transition: transform .3s cubic-bezier(.3,1.6,.5,1); }
.tsg .talk-crowd span::before { content: ""; position: absolute; left: 22%; right: 22%; top: 0; aspect-ratio: 1; border-radius: 50%; background: var(--skin); border: 2px solid #f3eee2; }
.tsg .talk-crowd span::after { content: ""; position: absolute; left: 6%; right: 6%; bottom: 0; height: 58%; border-radius: 40% 40% 8% 8%; background: #d8cfbd; border: 2px solid #f3eee2; transition: background .4s; }
.tsg .talk-crowd span[data-lean="ours"]::after { background: #e8312f; } .tsg .talk-crowd span[data-lean="theirs"]::after { background: var(--them); }
.tsg .talk-crowd span.hop { animation: tsg-hop .5s cubic-bezier(.3,1.6,.5,1); }
@keyframes tsg-hop { 40% { transform: translateY(-40%); } }

.tsg .talk[data-quiet] .talk-tug, .tsg .talk[data-quiet] .talk-regard, .tsg .talk[data-quiet] .talk-crowd, .tsg .talk[data-quiet] .talk-temper { visibility: hidden; }
.tsg .talk[data-quiet] .talk-moves:not([data-pick]) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.tsg .talk-move.talk-ask { display: flex; align-items: center; } .tsg .talk-move.talk-ask p { font-family: var(--hand); font-size: 19px; line-height: 1.2; align-self: center; }
@media (max-width: 600px) { .tsg .talk[data-quiet] .talk-moves:not([data-pick]) { grid-template-columns: 1fr; gap: 6px; } .tsg .talk-move.talk-ask { padding: 8px 12px; } .tsg .talk-move.talk-ask p { font-size: 16px; } }
.tsg .talk-moves { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; padding: 10px; border-top: 3px solid #1d1a17; background: #f3eee2; }
.tsg .talk-move { display: grid; grid-template-rows: auto 1fr auto auto; gap: 4px; text-align: left; padding: 10px 12px; border: 3px solid #1d1a17; background: #f3eee2; color: #1d1a17; box-shadow: 3px 3px 0 #1d1a17; cursor: pointer; font: inherit; min-width: 0; transition: transform .12s, box-shadow .12s, opacity .25s; }
.tsg .talk-move:not(:disabled):hover, .tsg .talk-move:focus-visible { transform: translate(-1px, -1px); box-shadow: 5px 5px 0 #1d1a17; background: #fff; }
.tsg .talk-move:not(:disabled):active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #1d1a17; }
.tsg .talk-move:disabled { cursor: default; opacity: .42; }
.tsg .talk-move[data-picked] { opacity: 1; background: #1d1a17; color: #f3eee2; }
.tsg .talk-move b { font-family: var(--font-display); font-weight: 600; font-size: 17px; line-height: 1.1; display: flex; gap: 8px; align-items: baseline; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tsg .talk-move b i { font-style: normal; font-size: 15px; width: 1.1em; text-align: center; flex: none; }
.tsg .talk-move small { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .03em; color: inherit; opacity: .78; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tsg .talk-move small span { letter-spacing: 1px; }
.tsg .talk-move p { margin: 0; font-family: var(--font-text); font-size: 14px; line-height: 1.25; align-self: start; }
.tsg .talk-move em { justify-self: start; font-style: normal; font-family: var(--font-mono); font-size: 10.5px; font-weight: 500; letter-spacing: .06em; text-transform: uppercase; padding: 2px 7px; border: 1.5px solid currentColor; }
.tsg .talk-move em[data-o="good"] { background: #00a99d; color: #f3eee2; border-color: #00a99d; }
.tsg .talk-move em[data-o="even"] { background: #ffe800; color: #1d1a17; border-color: #ffe800; }
.tsg .talk-move em[data-o="long"] { background: #ebe4d4; color: #5a544a; border-color: #d8cfbd; }
.tsg .talk-move kbd { display: none; }
.tsg .talk-moves[data-pick] { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: none; }
.tsg .talk-who-pick { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); gap: 2px 12px; align-items: start; text-align: left; padding: 10px 14px; border: 3px solid #1d1a17; background: #f3eee2; color: #1d1a17; box-shadow: 3px 3px 0 #1d1a17; cursor: pointer; font: inherit; min-width: 0; overflow: hidden; transition: transform .12s, box-shadow .12s; }
.tsg .talk-who-pick:hover, .tsg .talk-who-pick:focus-visible { transform: translate(-1px, -1px); box-shadow: 5px 5px 0 #1d1a17; }
.tsg .talk-who-pick > b { grid-row: 1 / span 2; font-family: var(--hand); font-weight: 800; font-size: 30px; line-height: 1; padding-top: 2px; }
.tsg .talk-who-pick p { margin: 0; font-family: var(--font-text); font-size: 14px; line-height: 1.25; }
.tsg .talk-who-pick dl { margin: 2px 0 0; display: grid; grid-template-columns: repeat(2, auto 1fr); gap: 0 8px; font-family: var(--font-mono); font-size: 10.5px; align-items: baseline; }
.tsg .talk-who-pick dt { opacity: .7; } .tsg .talk-who-pick dd { margin: 0; letter-spacing: 1px; }
.tsg .talk-who-pick em { grid-column: 2; font-style: normal; font-family: var(--font-mono); font-size: 10.5px; color: #2f7d83; }
.tsg .talk-end { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr auto; gap: 12px; align-items: center; min-width: 0; }
.tsg .talk-end ul { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 4px 14px; font-family: var(--font-mono); font-size: 12px; }
.tsg .talk-end h3 { font-family: var(--font-display); font-weight: 600; font-size: 20px; line-height: 1.15; margin: 0 0 4px; }
.tsg .talk-end button { font-family: var(--font-display); font-weight: 600; font-size: 16px; padding: 12px 22px; border: 3px solid #1d1a17; background: #1d1a17; color: #f3eee2; box-shadow: 3px 3px 0 #ffe800; cursor: pointer; }

@media (max-width: 720px) {
  .tsg .talk { padding: 0; }
  .tsg .talk-card { width: 100%; height: 100%; grid-template-rows: 64px minmax(0, 1fr) 204px; }
  .tsg .talk-head { grid-template-columns: 1fr auto; grid-template-rows: auto auto; gap: 4px 8px; padding: 6px 4px 6px 12px; }
  .tsg .talk-title { grid-column: 1; grid-row: 1; } .tsg .talk-x { grid-column: 2; grid-row: 1 / span 2; }
  .tsg .talk-tug { grid-column: 1; grid-row: 2; max-width: none; } .tsg .talk-regard { display: none; }
  .tsg .talk-title b { font-size: 16px; }
  .tsg .talk-moves { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 6px; padding: 8px; }
  .tsg .talk-move { grid-template-rows: auto minmax(0, 1fr) auto; align-items: start; padding: 7px 8px; gap: 3px; overflow: hidden; }
  .tsg .talk-move b { font-size: 15px; } .tsg .talk-move small { display: none; }
  .tsg .talk-move em { font-size: 9.5px; padding: 1px 5px; letter-spacing: .04em; }
  .tsg .talk-move p { font-size: 12.5px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .tsg .talk-title small { overflow: hidden; text-overflow: ellipsis; }
  .tsg .talk-moves[data-pick] { grid-template-rows: minmax(0, 1fr); }
  .tsg .talk-who-pick { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto minmax(0, 1fr); padding: 8px 10px; gap: 3px; }
  .tsg .talk-who-pick > b { grid-row: auto; font-size: 24px; } .tsg .talk-who-pick em { grid-column: 1; }
  .tsg .talk-who-pick p { font-size: 12.5px; } .tsg .talk-who-pick dl { display: none; }
}
@container (max-width: 640px) {
  .tsg .talk-bubble { max-width: 86cqw; top: 6cqh; font-size: clamp(15px, 4.4cqw, 19px); padding: 14px 18px 15px; }
  .tsg .talk-bubble.us { left: 4cqw; } .tsg .talk-bubble.them { right: 4cqw; }
  .tsg .talk-bubble[data-kind="shout"], .tsg .talk-bubble[data-kind="snap"] { padding: 22px 30px 24px; font-size: clamp(14px, 4cqw, 17px); }
  .tsg .talk-bubble[data-old] { opacity: 0; }
  .tsg .talk-bubble.us .bt { left: 14%; } .tsg .talk-bubble.them .bt { right: 14%; }
  .tsg .talk-av { height: min(60cqh, 64cqw); } .tsg .talk-av.us { left: -7cqw; } .tsg .talk-av.them { right: -7cqw; }
  .tsg .talk-crowd { display: none; }
  .tsg .talk-caption { top: auto; bottom: 18cqh; font-size: 13px; }
}
@media (prefers-reduced-motion: reduce) {
  .tsg .talk-av .av, .tsg .talk-av[data-talking] .av-mouth, .tsg .talk-av[data-talking] .av-arm, .tsg .talk-stamp:not([hidden]), .tsg .talk-crowd span.hop { animation: none !important; }
  .tsg .talk-av, .tsg .talk-bar b, .tsg .talk-bar i { transition: none; }
}
.tsg:lang(hy) .talk-title small, .tsg:lang(hy) .talk-bubble, .tsg:lang(hy) .talk-move em, .tsg:lang(hy) .talk-caption, .tsg:lang(hy) .talk-stamp { text-transform: none; letter-spacing: .02em; }
`;

class Cancelled extends Error {}

export function createTalk(G) {
  const { t } = G;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  if (!document.getElementById('tsg-talk-style')) { const s = el('style'); s.id = 'tsg-talk-style'; s.textContent = CSS; document.head.append(s); }
  if (!document.getElementById('tsg-talk-font')) { const l = el('link'); l.id = 'tsg-talk-font'; l.rel = 'stylesheet'; l.href = HAND_FONT; document.head.append(l); }
  const bubble = c => `<div class="talk-bubble ${c}" hidden><svg class="bb" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path class="f"/><path class="g" transform="translate(.7 1.3)"/></svg><svg class="bt" viewBox="0 0 34 36" aria-hidden="true"><path/></svg><b></b><p></p></div>`;

  const box = el('section', 'talk'); box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'talk-who');
  box.innerHTML = `<div class="talk-card">
    <header class="talk-head">
      <div class="talk-title"><small class="talk-kicker"></small><b id="talk-who" class="talk-who"></b></div>
      <div class="talk-tug" role="meter" aria-valuemin="-6" aria-valuemax="6"><span class="us"></span><span class="talk-bar"><b></b><u><i></i></u></span><span class="them"></span></div>
      <div class="talk-regard"><small></small><span></span></div>
      <button type="button" class="talk-x">×</button>
    </header>
    <div class="talk-panel">
      <div class="talk-art"></div><div class="talk-crowd" aria-hidden="true"></div>
      <div class="talk-av us" aria-hidden="true"></div><div class="talk-av them" aria-hidden="true"></div>
      <span class="talk-name us"><span></span><span class="talk-temper" aria-hidden="true"></span></span><span class="talk-name them"></span>
      ${bubble('us')}${bubble('them')}
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="tsg-talk-wob" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
      <div class="talk-caption" hidden></div><div class="talk-stamp" hidden></div>
      <p class="talk-live" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"></p>
    </div>
    <div class="talk-moves"></div>
  </div>`;
  G.stage.append(box);
  const $ = c => box.querySelector('.talk-' + c), side = (c, s) => box.querySelector(`.talk-${c}.${s}`);
  const cache = new Map();
  const get = (path, as) => cache.get(path) || cache.set(path, fetch(new URL(path + STAMP, import.meta.url)).then(r => r.ok ? r[as]() : null).catch(() => null)).get(path);
  let D = null;   // the talk on now

  // ── Time: everything waits through here, so closing cancels it all and a tap skips ahead ──
  let poke = null;   // resolves the wait in progress early (a tap, Space, Enter)
  const alive = d => { if (D !== d) throw new Cancelled(); };
  const wait = (d, s, skippable = true) => new Promise(ok => {
    const id = setTimeout(done, s * 1000);
    function done() { clearTimeout(id); if (poke === done) poke = null; ok(); }
    if (skippable) poke = done;
    d.timers.push(id);
  }).then(() => alive(d));
  const fast = d => d.fast > 0;

  function start(e, done, opts = {}) {
    if (D) return;
    const pick = !opts.speaker, who = pick ? ROSTER : [opts.speaker];
    const d = D = { e, done, speaker: who[0], pick, picks: opts.picks || [], outcomes: opts.outcomes || [], seed: opts.seed ?? ((Math.random() * 1e9) | 0), timers: [], k: 0, crowd: -1, temper: 0, regard: G.rel(e.id) || 0, last: null, log: [], fast: (opts.picks || []).length };
    const lang = G.lang?.() || 'en', tx = o => (o && (o[lang] || o.en)) || '';
    d.tx = tx;
    Promise.all([get(`talks/${e.id}.json`, 'json'), get(`scenes/${e.id}.svg`, 'text'), ...who.map(w => get(`avatars/${w}.svg`, 'text'))])
      .then(async ([script, scene, ...avs]) => {
        if (D !== d) return;
        if (!script) { D = null; delete G.stage.dataset.duel; done(null); G.focus?.(); return; }
        const themSvg = await get(`avatars/${script.them.avatar || e.id}.svg`, 'text') || await get('avatars/them.svg', 'text');
        if (D !== d) return;
        d.s = pathOf(script, d, opts.path); d.avs = Object.fromEntries(who.map((w, i) => [w, avs[i] || '']));
        setup(d, scene, themSvg);
        run(d).catch(err => { if (!(err instanceof Cancelled)) console.error(err); });
      });
  }

  // A script has three paths through (its own opener, three rounds and the way it ends), so a second or third talk
  // with the same pavilion goes somewhere new: the next one is one you haven't had yet (remembered per pavilion,
  // in this browser), then round again. A script without paths is one path.
  function pathOf(script, d, forced) {
    const paths = script.paths?.length ? script.paths : [{ open: script.open, rounds: script.rounds, voices: script.voices, end: script.end }];
    const key = 'tsg:talk:' + d.e.id, seen = (() => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } })();
    let k = forced ?? -1;
    if (!(k >= 0 && k < paths.length)) {
      const fresh = paths.map((_, i) => i).filter(i => !seen.includes(i));
      const pool = fresh.length ? fresh : paths.map((_, i) => i).filter(i => i !== seen[seen.length - 1]);
      k = pool[Math.floor(rand(d) * pool.length)] ?? 0;
    }
    try { localStorage.setItem(key, JSON.stringify((seen.length >= paths.length ? [] : seen).concat(k))); } catch {}
    const p = paths[k];
    d.path = k;
    return { ...script, open: p.open || script.open, rounds: p.rounds, voices: p.voices || (script.paths ? {} : script.voices), end: { ...script.end, ...p.end }, close: p.close || script.close };
  }

  function setup(d, scene, themSvg) {
    const { e, s, tx } = d;
    box.style.setProperty('--them', e.pal?.[0] || '#0078bf');
    d.quiet = s.kind === 'quiet'; box.toggleAttribute('data-quiet', d.quiet);
    $('art').innerHTML = scene || '';
    side('av', 'them').innerHTML = themSvg || '';
    for (const c of ['us', 'them']) { const a = side('av', c); delete a.dataset.in; delete a.dataset.mood; delete a.dataset.talking; }
    $('kicker').textContent = t(d.quiet ? 'talk.quiet.kicker' : 'talk.kicker') + ' · ' + (tx(s.where) || t('pav.' + e.id));
    side('name', 'them').textContent = themName(d);
    box.querySelector('.talk-tug .them').textContent = themName(d);
    box.querySelector('.talk-tug').setAttribute('aria-label', t('talk.crowd'));
    $('regard').querySelector('small').textContent = t('talk.regard');
    $('x').setAttribute('aria-label', t('talk.close'));
    for (const c of ['us', 'them']) { const b = side('bubble', c); b.hidden = true; delete b.dataset.old; b.querySelector('p').textContent = ''; }
    side('bubble', 'them').querySelector('b').textContent = themName(d);
    $('caption').hidden = true; $('stamp').hidden = true;
    // The crowd: twelve visitors, their kinds from the script.
    const c = $('crowd'); c.replaceChildren();
    d.people = (d.quiet ? [] : s.crowd || []).map((type, i) => ({ type, lean: 0 }));
    d.people.forEach((p, i) => { const v = el('span'); v.style.left = (i * (93 / Math.max(1, d.people.length - 1))) + '%'; v.style.setProperty('--skin', SKIN[(i * 5 + e.id.length) % SKIN.length]); v.style.bottom = (i % 2 ? 0 : 6) + '%'; v.style.zIndex = i % 2 ? 2 : 1; c.append(v); });
    setSpeaker(d, d.speaker);
    moves(d, null);
    box.hidden = false; G.stage.dataset.duel = 'on';
    box.querySelector('.talk-x').focus({ preventScroll: true });
  }

  const themName = d => d.tx(d.s.them.name) || t('pav.' + d.e.id);
  const voice = d => d.s.voices?.[d.speaker] || {};
  const trait = d => TRAITS[d.speaker] || {};
  // Who goes for us: their face, their name everywhere, and how the room starts (a known face starts even).
  function setSpeaker(d, w) {
    d.speaker = w;
    side('av', 'us').innerHTML = d.avs[w] || '';
    side('name', 'us').querySelector('span').textContent = NAMES[w];
    side('bubble', 'us').querySelector('b').textContent = NAMES[w];
    $('who').textContent = t(d.quiet ? 'talk.quiet.with' : 'talk.vs', { us: NAMES[w], them: themName(d) });
    d.crowd = trait(d).known ? 0 : -1; d.temper = 0;
    for (const p of d.people) p.lean = 0;
    settle(d, d.crowd, []); meters(d, true); temper(d);
  }
  function temper(d) {
    const max = trait(d).temper || 0, host = box.querySelector('.talk-temper');
    host.replaceChildren();
    host.toggleAttribute('data-max', !!max); host.toggleAttribute('data-full', !!max && d.temper >= max);
    for (let i = 0; i < max; i++) { const f = el('i'); f.toggleAttribute('data-on', i < d.temper); host.append(f); }
    host.parentNode.title = max ? t('talk.temper', { n: d.temper, of: max }) : '';
  }
  // How a line looks: a jab that lands is shouted, flattery is sweet, a flop falls flat, a snap goes red.
  function kindOf(move, hit, who, snap) {
    if (snap) return who === 'us' ? 'snap' : 'say';
    if (who === 'us') return hit ? (move === 'needle' ? 'shout' : move === 'flatter' ? 'soft' : 'say') : 'flat';
    return hit ? 'say' : 'shout';
  }

  // ── The script ──
  async function run(d) {
    const { s, tx } = d;
    await wait(d, fast(d) || reduce ? 0 : 0.1, false);
    side('av', 'us').dataset.in = ''; side('av', 'them').dataset.in = '';
    if (d.pick) {
      const c = $('caption'); c.textContent = t('talk.pick'); c.hidden = false;
      const w = await pickWho(d); alive(d);
      c.hidden = true; d.pick = false; setSpeaker(d, w); moves(d, null);
    }
    if (d.quiet) return quiet(d);
    await caption(d, t('talk.kicker'), 1.1);
    const V = voice(d), T = trait(d);
    if (!fast(d)) for (const [who, line, kind] of V.open || s.open || []) await say(d, who, tx(line), { kind });
    for (d.k = 0; d.k < s.rounds.length; d.k++) {
      const r = s.rounds[d.k];
      if (d.fast && d.k >= d.picks.length) d.fast = 0;
      clearBubbles();
      await caption(d, t('talk.round', { n: d.k + 1, of: s.rounds.length, topic: tx(r.topic) }), 1.2);
      if (!fast(d)) await say(d, 'them', tx(r.them), { hold: 0.2 });
      let move = d.picks[d.k] || await choose(d);
      alive(d);
      // A hot head with his temper up snaps: whatever was picked, out comes a jab at their curator, at worse odds.
      const snap = !!(T.temper && d.temper >= T.temper && V.snap?.[d.k]);
      if (snap) move = 'needle';
      const p = Math.max(0.05, chance(d, move) - (snap ? 0.2 : 0));
      const forced = d.outcomes[d.k];
      const hit = forced ? forced === 'hit' : rand(d) < p;
      d.log.push({ move, hit, p, snap });
      moves(d, move);
      if (snap) await caption(d, t('talk.snap', { name: NAMES[d.speaker] }), 1.2);
      const lines = snap ? V.snap[d.k] : V.rounds?.[d.k]?.[move]?.[hit ? 'hit' : 'miss'] || r[move]?.[hit ? 'hit' : 'miss'] || [];
      if (!fast(d)) for (let i = 0; i < lines.length; i++) await say(d, lines[i][0], tx(lines[i][1]), { hold: i === lines.length - 1 ? 0.5 : undefined, kind: lines[i][2] || kindOf(move, hit, lines[i][0], snap) });
      // The verdict on the line, and the crowd swings.
      const fx = EFFECT[move][hit ? 'hit' : 'miss'];
      d.crowd = Math.max(-6, Math.min(6, d.crowd + fx.crowd)); d.regard = Math.max(-5, Math.min(5, d.regard + fx.regard)); d.last = move;
      if (!fast(d)) {
        stamp(d, hit, move, snap);
        side('av', 'them').dataset.mood = hit ? (move === 'flatter' ? 'smug' : 'rattled') : 'smug';
        side('av', 'us').dataset.mood = hit ? 'smug' : 'rattled';
        G.sound?.play(hit ? 'ooh' : 'card', { gain: hit ? 0.45 : 0.3 });
      }
      if (T.temper) { d.temper = hit || snap ? 0 : d.temper + 1; temper(d); }
      settle(d, d.crowd, PLAYS[move], !fast(d), T.curators && move === 'needle' ? ['curator'] : []); meters(d, fast(d));
      if (!fast(d)) { await wait(d, 1.5); $('stamp').hidden = true; }
      delete side('av', 'us').dataset.mood; delete side('av', 'them').dataset.mood;
    }
    d.fast = 0;
    await end(d);
  }
  const rand = d => { d.seed = (d.seed * 1664525 + 1013904223) >>> 0; return d.seed / 4294967296; };
  const skills = d => G.team?.()[d.speaker] || {};
  const chance = (d, move) => odds(move, { skills: skills(d), likes: d.s.likes, favour: d.s.favours?.[d.speaker] || 0, crowd: d.crowd, last: d.last });

  async function caption(d, text, s) {
    if (fast(d)) return;
    const c = $('caption'); c.textContent = text; c.hidden = false;
    await wait(d, s); c.hidden = true;
  }
  function clearBubbles() { for (const c of ['us', 'them']) { const b = side('bubble', c); b.hidden = true; delete b.dataset.old; } }

  // One line in a bubble: typed out with the speaker's chatter; a tap finishes it, a second tap moves on.
  async function say(d, who, text, { hold, kind = 'say' } = {}) {
    const b = side('bubble', who), other = side('bubble', who === 'us' ? 'them' : 'us'), p = b.querySelector('p'), av = side('av', who);
    if (!other.hidden) other.dataset.old = '';
    delete b.dataset.old;
    b.dataset.kind = kind;
    for (const path of b.querySelectorAll('.bb path')) path.setAttribute('d', BUBBLE[kind] || BUBBLE.say);
    b.querySelector('.bt path').setAttribute('d', TAIL[kind] || TAIL.say);
    b.hidden = true; void b.offsetWidth; b.hidden = false;
    $('live').textContent = b.querySelector('b').textContent + ': ' + text;
    av.dataset.talking = '';
    const typing = reduce ? 0 : text.length / CPS;
    const [voice, rate] = who === 'us' ? (VOICE[d.speaker] || [1, 1]) : [d.s.them.voice ?? 3, d.s.them.rate ?? 1];
    G.sound?.play(`chat-${voice}${(d.log.length + text.length) % 3}`, { bus: 'chat', gain: 0.55, rate, dur: Math.max(0.6, typing + 0.2), filter: [{ type: 'bandpass', f: 1500, q: 0.5 }] });
    if (typing) {
      // The whole line is laid out from the start (the rest invisible), so the bubble never grows as it types.
      const shown = document.createTextNode(''), ghost = el('span', 'ghost', text);
      p.replaceChildren(shown, ghost);
      const t0 = performance.now();
      await new Promise(ok => {
        let done = false;
        const finish = () => { if (done) return; done = true; clearInterval(id); if (poke === finish) poke = null; shown.data = text; ghost.textContent = ''; ok(); };
        const id = setInterval(() => {
          if (D !== d) { finish(); return; }
          const n = Math.min(text.length, Math.round((performance.now() - t0) / 1000 * CPS));
          shown.data = text.slice(0, n); ghost.textContent = text.slice(n);
          if (n >= text.length) finish();
        }, 30);
        poke = finish;
      });
      alive(d);
    } else p.textContent = text;
    delete av.dataset.talking;
    await wait(d, hold ?? Math.min(2.6, 0.7 + text.length * 0.022));
  }

  function stamp(d, hit, move, snap) {
    const s = $('stamp');
    s.textContent = t(hit ? 'talk.stamp.' + move : snap ? 'talk.stamp.snap' : 'talk.stamp.miss');
    s.dataset.k = hit ? 'hit' : snap ? 'snap' : 'miss';
    s.hidden = true; void s.offsetWidth; s.hidden = false;
  }

  // The crowd follows the meter: at m, 4+m are ours and 4−m theirs (of twelve). Who comes over first is
  // whoever the line played to.
  function settle(d, m, plays, hop, against = []) {
    const P = d.people, n = P.length, wantOurs = Math.max(0, Math.min(n, 4 + m)), wantTheirs = Math.max(0, Math.min(n - wantOurs, 4 - m));
    const rank = p => { const k = plays.indexOf(p.type); return k < 0 ? 9 : k; };
    const moved = new Set();
    const shift = (from, to, count, prefer) => {
      const pool = P.map((p, i) => i).filter(i => P[i].lean === from).sort((a, b) => prefer ? rank(P[a]) - rank(P[b]) || a - b : rank(P[b]) - rank(P[a]) || b - a);
      for (const i of pool.slice(0, Math.max(0, count))) { P[i].lean = to; moved.add(i); }
    };
    const cnt = v => P.filter(p => p.lean === v).length;
    // Too many ours: the least convinced go back to open; too few: the ones the line played to come first.
    if (cnt(1) > wantOurs) shift(1, 0, cnt(1) - wantOurs, false);
    if (cnt(-1) > wantTheirs) shift(-1, 0, cnt(-1) - wantTheirs, true);
    if (cnt(1) < wantOurs) shift(0, 1, wantOurs - cnt(1), true);
    if (cnt(1) < wantOurs) shift(-1, 1, wantOurs - cnt(1), true);
    if (cnt(-1) < wantTheirs) shift(0, -1, wantTheirs - cnt(-1), false);
    P.forEach((p, i) => { if (against.includes(p.type) && p.lean >= 0) { p.lean = -1; moved.add(i); } });
    const vs = $('crowd').children;
    P.forEach((p, i) => { const v = vs[i]; if (!v) return; v.dataset.lean = p.lean > 0 ? 'ours' : p.lean < 0 ? 'theirs' : 'open'; if (hop && moved.has(i) && !reduce) { v.classList.remove('hop'); void v.offsetWidth; v.classList.add('hop'); } });
  }

  function meters(d, now) {
    // Ours on the left: the fill grows from the middle (transforms only, so nothing is laid out again).
    const m = d.crowd, bar = box.querySelector('.talk-bar'), fill = bar.querySelector('b'), mark = bar.querySelector('u');
    if (now) { fill.style.transition = mark.style.transition = 'none'; requestAnimationFrame(() => { fill.style.transition = mark.style.transition = ''; }); }
    fill.style.transform = `scaleX(${(-m / 6).toFixed(3)})`;
    fill.style.background = m >= 0 ? '#e8312f' : 'var(--them)';
    mark.style.transform = `translateX(${(-m / 6 * 50).toFixed(2)}%)`;
    box.querySelector('.talk-tug').setAttribute('aria-valuenow', String(m));
    const P = d.people || [], n = v => P.filter(p => Math.sign(p.lean) === v).length;
    box.querySelector('.talk-tug .us').textContent = t('talk.side', { name: NAMES[d.speaker], n: n(1) });
    box.querySelector('.talk-tug .them').textContent = t('talk.side', { name: d.tx(d.s.them.name) || t('pav.' + d.e.id), n: n(-1) });
    const r = Math.max(0, Math.min(5, d.regard + 2));
    $('regard').querySelector('span').textContent = '♥'.repeat(r) + '♡'.repeat(5 - r);
  }

  // ── The four directions: always on screen, the same size; between choices they wait, greyed ──
  function moves(d, picked) {
    if (d.quiet) return asks(d, null);
    const host = $('moves'); host.replaceChildren();
    const sk = skills(d);
    MOVES.forEach((m, i) => {
      const b = el('button', 'talk-move'); b.type = 'button'; b.dataset.move = m;
      const p = chance(d, m), lvl = sk[SKILL[m]] || 1;
      const name = el('b'); name.append(el('i', null, GLYPH[m]), t('talk.move.' + m));
      const skill = el('small'); skill.append(t('talk.skill.' + SKILL[m]) + ' ', el('span', null, '●'.repeat(lvl) + '○'.repeat(5 - lvl)));
      const o = el('em', null, t('talk.odds.' + oddsWord(p))); o.dataset.o = oddsWord(p);
      b.append(name, el('p', null, t('talk.does.' + m)), skill, o);
      b.title = t('talk.tip.' + m);
      b.disabled = true;
      if (picked === m) b.dataset.picked = '';
      host.append(b);
    });
  }
  function pickWho(d) {
    return new Promise(ok => {
      const host = $('moves'); host.replaceChildren(); host.dataset.pick = '';
      for (const w of ROSTER) {
        const b = el('button', 'talk-who-pick'); b.type = 'button';
        const sk = G.team?.()[w] || {}, dl = el('dl');
        for (const k of ['charm', 'cunning', 'learning', 'presence']) { const n = sk[k] || 1; dl.append(el('dt', null, t('talk.skill.' + k)), el('dd', null, '●'.repeat(n) + '○'.repeat(5 - n))); }
        b.append(el('b', null, NAMES[w]), el('p', null, t('talk.who.' + w)), dl);
        if ((d.s.favours?.[w] || 0) > 0) b.append(el('em', null, t('talk.favour', { them: themName(d), name: NAMES[w] })));
        b.onmouseenter = b.onfocus = () => { if (d.speaker !== w) setSpeaker(d, w); };
        b.onclick = () => { d.pickWho = null; delete host.dataset.pick; ok(w); };
        host.append(b);
      }
      d.pickWho = i => host.children[i]?.click();
      host.firstChild.focus({ preventScroll: true });
    });
  }
  function choose(d) {
    return new Promise(ok => {
      moves(d, null);
      const bs = [...$('moves').querySelectorAll('button')];
      for (const b of bs) { b.disabled = false; b.onclick = () => { d.choose = null; ok(b.dataset.move); }; }
      d.choose = m => { d.choose = null; ok(m); };
      bs[0].focus({ preventScroll: true });
    });
  }

  // ── A quiet visit: no contest and no winner. Three times they say something about the work and we pick one of
  // three things to ask or say back; the exchange plays out; then they close it. Nothing is stamped or scored. ──
  async function quiet(d) {
    const { s, tx } = d;
    await caption(d, t('talk.quiet.kicker'), 1.1);
    for (const [who, line, kind] of s.open || []) await say(d, who, tx(line), { kind: kind || 'soft' });
    for (d.k = 0; d.k < s.rounds.length; d.k++) {
      const r = s.rounds[d.k];
      clearBubbles();
      await caption(d, t('talk.quiet.round', { n: d.k + 1, of: s.rounds.length, topic: tx(r.topic) }), 1.2);
      await say(d, 'them', tx(r.them), { hold: 0.2, kind: 'soft' });
      const i = Number.isInteger(d.picks[d.k]) ? d.picks[d.k] : await new Promise(ok => {
        asks(d, r.asks);
        const bs = [...$('moves').querySelectorAll('button')];
        for (const b of bs) { b.disabled = false; b.onclick = () => { d.choose = null; ok(+b.dataset.i); }; }
        d.choose = m => { d.choose = null; ok(Math.min(2, Math.max(0, MOVES.indexOf(m)))); };
        bs[0]?.focus({ preventScroll: true });
      });
      alive(d);
      const a = r.asks[i] || r.asks[0];
      d.log.push({ ask: i });
      asks(d, r.asks, i);
      for (let j = 0; j < a.lines.length; j++) await say(d, a.lines[j][0], tx(a.lines[j][1]), { hold: j === a.lines.length - 1 ? 0.8 : undefined, kind: a.lines[j][2] || 'soft' });
    }
    clearBubbles();
    for (const [who, line, kind] of s.close || []) await say(d, who, tx(line), { hold: 0.4, kind: kind || 'soft' });
    side('av', 'them').dataset.mood = 'smug'; side('av', 'us').dataset.mood = 'smug';
    const fx = d.done({ quiet: true, speaker: d.speaker, log: d.log }) || [];
    finish(d, t('talk.quiet.title', { name: themName(d) }), fx);
  }
  function asks(d, list, picked) {
    const host = $('moves'); host.replaceChildren();
    for (let i = 0; i < 3; i++) {
      const a = list?.[i], b = el('button', 'talk-move talk-ask'); b.type = 'button'; b.dataset.i = i;
      b.append(el('p', null, a ? d.tx(a.say) : '…'));
      b.disabled = true;
      if (picked === i) b.dataset.picked = '';
      host.append(b);
    }
  }
  function finish(d, title, fx) {
    const host = $('moves'); host.replaceChildren();
    const box2 = el('div', 'talk-end'), txt = el('div');
    txt.append(el('h3', null, title));
    const ul = el('ul'); for (const f of fx) ul.append(el('li', null, f)); txt.append(ul);
    const ok = el('button', null, t('duel.leave')); ok.type = 'button'; ok.onclick = close;
    box2.append(txt, ok); host.append(box2);
    ok.focus({ preventScroll: true });
    d.over = true;
  }

  // ── How it ended ──
  async function end(d) {
    const { s, tx } = d;
    clearBubbles();
    const res = verdict(d.crowd, d.regard);
    const P = d.people;
    res.ours = P.filter(p => p.lean > 0).length; res.theirs = P.filter(p => p.lean < 0).length; res.open = P.length - res.ours - res.theirs; res.gone = 0;
    res.byType = {}; for (const p of P) if (p.lean > 0) res.byType[p.type] = (res.byType[p.type] || 0) + 1;
    res.intro = res.intro ? tx(s.intro) || null : null;
    res.speaker = d.speaker; res.log = d.log;
    if (trait(d).films) { res.clips = d.log.filter(l => l.hit).length; res.filmer = NAMES[d.speaker]; }
    side('av', 'them').dataset.mood = res.room === 'won' ? 'rattled' : 'smug';
    side('av', 'us').dataset.mood = res.room === 'lost' ? 'rattled' : 'smug';
    await say(d, 'them', tx(voice(d).end?.[res.kind] || s.end?.[res.kind]), { hold: 0.3, kind: res.room === 'lost' ? 'shout' : 'say' });
    const fx = d.done(res) || [];
    finish(d, t('duel.title.' + res.kind), fx);
  }

  function close() {
    if (!D) return;
    const d = D; D = null;
    for (const id of d.timers) clearTimeout(id);
    poke?.(); poke = null;
    box.hidden = true; delete G.stage.dataset.duel;
    $('art').replaceChildren(); side('av', 'us').replaceChildren(); side('av', 'them').replaceChildren();
    G.focus?.();
  }

  $('x').onclick = close;
  $('panel').addEventListener('click', () => poke?.());
  box.addEventListener('keydown', ev => {
    if (!D) return;
    if (ev.key === 'Escape') { ev.preventDefault(); close(); return; }          // walking away mid-talk leaves no mark
    if (/^[1-4]$/.test(ev.key) && D.pickWho) { ev.preventDefault(); D.pickWho(+ev.key - 1); return; }
    if (/^[1-4]$/.test(ev.key) && D.choose) { ev.preventDefault(); D.choose(MOVES[+ev.key - 1]); return; }
    if ((ev.key === ' ' || ev.key === 'Enter') && poke && !ev.target.closest('button')) { ev.preventDefault(); poke(); }
  });

  return { start, open: () => !!D, close };
}
