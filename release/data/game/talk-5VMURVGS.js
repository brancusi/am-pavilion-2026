import{a as R,b as Z,c as T,d as V,e as nt,f as lt,h as rt,i as it,j as pt,k as J,l as dt}from"./chunk-PYJQUUEN.js";import"./chunk-WOT6VMZA.js";var yt="?v=3c738eebe0",ct=42,gt=["#f1c9a5","#c99a76","#8a5a3c","#e9c6a2","#b07c56","#f3d2b3"],Ct={flatter:"\u2665",needle:"\u2702",dazzle:"\u2726",level:"\u25CF"},St="https://fonts.googleapis.com/css2?family=Shantell+Sans:ital,wght@0,400..800;1,400..800&display=swap",W={say:"M6 4C30 1 70 2 94 3.5C98 5 99.5 9 98.5 15C99.5 27 99 39 97.5 50C96.5 55 92.5 57.5 86 57C60 59 36 58.5 12 57.5C6 57 3 54 2.5 48C1 36 1.5 22 2 12C2.5 7 3.5 5 6 4Z",soft:"M50 1.5C79 0.5 99 12 99 30C99.5 47 80 59 50 58.5C21 59.5 1 48 1.5 30C0.5 13 21 1 50 1.5Z",flat:"M7 5C30 3 70 4 93 6C97 7 98.5 11 98 17C98.5 28 98 40 97 50C96 55.5 92 57 86 57.5C60 58.5 36 59 13 58C7 57.5 4 55 3 49C2 37 2.5 23 3 13C3.5 8 4.5 6 7 5Z",shout:(()=>{let c="";for(let q=0;q<26;q++){let g=q/26*Math.PI*2,$=q%2===0,k=[0,1.6,-1.2,.8,-.6][q%5],m=50+Math.cos(g)*($?56+k:47),u=30+Math.sin(g)*($?35+k:27.5);c+=(q?"L":"M")+m.toFixed(1)+" "+u.toFixed(1)}return c+"Z"})()};W.snap=W.shout;var A={say:"M3 0C10 12 9 24 2 35C15 29 25 17 31 0",shout:"M4 0L13 15L5 16L19 36L19 19L27 20L31 0"};A.soft=A.flat=A.say;A.snap=A.shout;var qt=`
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
`,j=class extends Error{};function Mt(x){let{t:c}=x,q=matchMedia("(prefers-reduced-motion: reduce)").matches,g=(t,o,a)=>{let e=document.createElement(t);return o&&(e.className=o),a!=null&&(e.textContent=a),e};if(!document.getElementById("tsg-talk-style")){let t=g("style");t.id="tsg-talk-style",t.textContent=qt,document.head.append(t)}if(!document.getElementById("tsg-talk-font")){let t=g("link");t.id="tsg-talk-font",t.rel="stylesheet",t.href=St,document.head.append(t)}let $=t=>`<div class="talk-bubble ${t}" hidden><svg class="bb" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path class="f"/><path class="g" transform="translate(.7 1.3)"/></svg><svg class="bt" viewBox="0 0 34 36" aria-hidden="true"><path/></svg><b></b><p></p></div>`,k=g("section","talk");k.hidden=!0,k.setAttribute("role","dialog"),k.setAttribute("aria-modal","true"),k.setAttribute("aria-labelledby","talk-who"),k.innerHTML=`<div class="talk-card">
    <header class="talk-head">
      <div class="talk-title"><small class="talk-kicker"></small><b id="talk-who" class="talk-who"></b></div>
      <div class="talk-tug" role="meter" aria-valuemin="-6" aria-valuemax="6"><span class="us"></span><span class="talk-bar"><b></b><u><i></i></u></span><span class="them"></span></div>
      <div class="talk-regard"><small></small><span></span></div>
      <button type="button" class="talk-x">\xD7</button>
    </header>
    <div class="talk-panel">
      <div class="talk-art"></div><div class="talk-crowd" aria-hidden="true"></div>
      <div class="talk-av us" aria-hidden="true"></div><div class="talk-av them" aria-hidden="true"></div>
      <span class="talk-name us"><span></span><span class="talk-temper" aria-hidden="true"></span></span><span class="talk-name them"></span>
      ${$("us")}${$("them")}
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="tsg-talk-wob" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
      <div class="talk-caption" hidden></div><div class="talk-stamp" hidden></div>
      <p class="talk-live" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"></p>
    </div>
    <div class="talk-moves"></div>
  </div>`,x.stage.append(k);let m=t=>k.querySelector(".talk-"+t),u=(t,o)=>k.querySelector(`.talk-${t}.${o}`),K=new Map,I=(t,o)=>K.get(t)||K.set(t,fetch(new URL(t+yt,import.meta.url)).then(a=>a.ok?a[o]():null).catch(()=>null)).get(t),b=null,S=null,N=t=>{if(b!==t)throw new j},Y=(t,o,a=!0)=>new Promise(e=>{let n=setTimeout(s,o*1e3);function s(){clearTimeout(n),S===s&&(S=null),e()}a&&(S=s),t.timers.push(n)}).then(()=>N(t)),M=t=>t.fast>0;function ft(t,o,a={}){if(b)return;let e=!a.speaker,n=e?V:[a.speaker],s=b={e:t,done:o,speaker:n[0],pick:e,picks:a.picks||[],outcomes:a.outcomes||[],seed:a.seed??Math.random()*1e9|0,timers:[],k:0,crowd:-1,temper:0,regard:x.rel(t.id)||0,last:null,log:[],fast:(a.picks||[]).length},l=x.lang?.()||"en",i=r=>r&&(r[l]||r.en)||"";s.tx=i,Promise.all([I(`talks/${t.id}.json`,"json"),I(`scenes/${t.id}.svg`,"text"),...n.map(r=>I(`avatars/${r}.svg`,"text"))]).then(async([r,f,...p])=>{if(b!==s)return;if(!r){b=null,delete x.stage.dataset.duel,o(null),x.focus?.();return}let d=await I(`avatars/${r.them.avatar||t.id}.svg`,"text")||await I("avatars/them.svg","text");b===s&&(s.s=mt(r,s,a.path),s.avs=Object.fromEntries(n.map((h,v)=>[h,p[v]||""])),ut(s,f,d),kt(s).catch(h=>{h instanceof j||console.error(h)}))})}function mt(t,o,a){let e=t.paths?.length?t.paths:[{open:t.open,rounds:t.rounds,voices:t.voices,end:t.end}],n="tsg:talk:"+o.e.id,s=(()=>{try{return JSON.parse(localStorage.getItem(n))||[]}catch{return[]}})(),l=a??-1;if(!(l>=0&&l<e.length)){let r=e.map((p,d)=>d).filter(p=>!s.includes(p)),f=r.length?r:e.map((p,d)=>d).filter(p=>p!==s[s.length-1]);l=f[Math.floor(G(o)*f.length)]??0}try{localStorage.setItem(n,JSON.stringify((s.length>=e.length?[]:s).concat(l)))}catch{}let i=e[l];return o.path=l,{...t,open:i.open||t.open,rounds:i.rounds,voices:i.voices||(t.paths?{}:t.voices),end:{...t.end,...i.end}}}function ut(t,o,a){let{e,s:n,tx:s}=t;k.style.setProperty("--them",e.pal?.[0]||"#0078bf"),m("art").innerHTML=o||"",u("av","them").innerHTML=a||"";for(let i of["us","them"]){let r=u("av",i);delete r.dataset.in,delete r.dataset.mood,delete r.dataset.talking}m("kicker").textContent=c("talk.kicker")+" \xB7 "+(s(n.where)||c("pav."+e.id)),u("name","them").textContent=P(t),k.querySelector(".talk-tug .them").textContent=P(t),k.querySelector(".talk-tug").setAttribute("aria-label",c("talk.crowd")),m("regard").querySelector("small").textContent=c("talk.regard"),m("x").setAttribute("aria-label",c("talk.close"));for(let i of["us","them"]){let r=u("bubble",i);r.hidden=!0,delete r.dataset.old,r.querySelector("p").textContent=""}u("bubble","them").querySelector("b").textContent=P(t),m("caption").hidden=!0,m("stamp").hidden=!0;let l=m("crowd");l.replaceChildren(),t.people=(n.crowd||[]).map((i,r)=>({type:i,lean:0})),t.people.forEach((i,r)=>{let f=g("span");f.style.left=r*(93/Math.max(1,t.people.length-1))+"%",f.style.setProperty("--skin",gt[(r*5+e.id.length)%gt.length]),f.style.bottom=(r%2?0:6)+"%",f.style.zIndex=r%2?2:1,l.append(f)}),B(t,t.speaker),X(t,null),k.hidden=!1,x.stage.dataset.duel="on",k.querySelector(".talk-x").focus({preventScroll:!0})}let P=t=>t.tx(t.s.them.name)||c("pav."+t.e.id),U=t=>t.s.voices?.[t.speaker]||{},_=t=>nt[t.speaker]||{};function B(t,o){t.speaker=o,u("av","us").innerHTML=t.avs[o]||"",u("name","us").querySelector("span").textContent=T[o],u("bubble","us").querySelector("b").textContent=T[o],m("who").textContent=c("talk.vs",{us:T[o],them:P(t)}),t.crowd=_(t).known?0:-1,t.temper=0;for(let a of t.people)a.lean=0;ot(t,t.crowd,[]),st(t,!0),Q(t)}function Q(t){let o=_(t).temper||0,a=k.querySelector(".talk-temper");a.replaceChildren(),a.toggleAttribute("data-max",!!o),a.toggleAttribute("data-full",!!o&&t.temper>=o);for(let e=0;e<o;e++){let n=g("i");n.toggleAttribute("data-on",e<t.temper),a.append(n)}a.parentNode.title=o?c("talk.temper",{n:t.temper,of:o}):""}function ht(t,o,a,e){return e?a==="us"?"snap":"say":a==="us"?o?t==="needle"?"shout":t==="flatter"?"soft":"say":"flat":o?"say":"shout"}async function kt(t){let{s:o,tx:a}=t;if(await Y(t,M(t)||q?0:.1,!1),u("av","us").dataset.in="",u("av","them").dataset.in="",t.pick){let s=m("caption");s.textContent=c("talk.pick"),s.hidden=!1;let l=await xt(t);N(t),s.hidden=!0,t.pick=!1,B(t,l),X(t,null)}await D(t,c("talk.kicker"),1.1);let e=U(t),n=_(t);if(!M(t))for(let[s,l,i]of e.open||o.open||[])await O(t,s,a(l),{kind:i});for(t.k=0;t.k<o.rounds.length;t.k++){let s=o.rounds[t.k];t.fast&&t.k>=t.picks.length&&(t.fast=0),at(),await D(t,c("talk.round",{n:t.k+1,of:o.rounds.length,topic:a(s.topic)}),1.2),M(t)||await O(t,"them",a(s.them),{hold:.2});let l=t.picks[t.k]||await vt(t);N(t);let i=!!(n.temper&&t.temper>=n.temper&&e.snap?.[t.k]);i&&(l="needle");let r=Math.max(.05,et(t,l)-(i?.2:0)),f=t.outcomes[t.k],p=f?f==="hit":G(t)<r;t.log.push({move:l,hit:p,p:r,snap:i}),X(t,l),i&&await D(t,c("talk.snap",{name:T[t.speaker]}),1.2);let d=i?e.snap[t.k]:e.rounds?.[t.k]?.[l]?.[p?"hit":"miss"]||s[l]?.[p?"hit":"miss"]||[];if(!M(t))for(let v=0;v<d.length;v++)await O(t,d[v][0],a(d[v][1]),{hold:v===d.length-1?.5:void 0,kind:d[v][2]||ht(l,p,d[v][0],i)});let h=rt[l][p?"hit":"miss"];t.crowd=Math.max(-6,Math.min(6,t.crowd+h.crowd)),t.regard=Math.max(-5,Math.min(5,t.regard+h.regard)),t.last=l,M(t)||(bt(t,p,l,i),u("av","them").dataset.mood=p?l==="flatter"?"smug":"rattled":"smug",u("av","us").dataset.mood=p?"smug":"rattled",x.sound?.play(p?"ooh":"card",{gain:p?.45:.3})),n.temper&&(t.temper=p||i?0:t.temper+1,Q(t)),ot(t,t.crowd,it[l],!M(t),n.curators&&l==="needle"?["curator"]:[]),st(t,M(t)),M(t)||(await Y(t,1.5),m("stamp").hidden=!0),delete u("av","us").dataset.mood,delete u("av","them").dataset.mood}t.fast=0,await wt(t)}let G=t=>(t.seed=t.seed*1664525+1013904223>>>0,t.seed/4294967296),tt=t=>x.team?.()[t.speaker]||{},et=(t,o)=>pt(o,{skills:tt(t),likes:t.s.likes,favour:t.s.favours?.[t.speaker]||0,crowd:t.crowd,last:t.last});async function D(t,o,a){if(M(t))return;let e=m("caption");e.textContent=o,e.hidden=!1,await Y(t,a),e.hidden=!0}function at(){for(let t of["us","them"]){let o=u("bubble",t);o.hidden=!0,delete o.dataset.old}}async function O(t,o,a,{hold:e,kind:n="say"}={}){let s=u("bubble",o),l=u("bubble",o==="us"?"them":"us"),i=s.querySelector("p"),r=u("av",o);l.hidden||(l.dataset.old=""),delete s.dataset.old,s.dataset.kind=n;for(let h of s.querySelectorAll(".bb path"))h.setAttribute("d",W[n]||W.say);s.querySelector(".bt path").setAttribute("d",A[n]||A.say),s.hidden=!0,s.offsetWidth,s.hidden=!1,m("live").textContent=s.querySelector("b").textContent+": "+a,r.dataset.talking="";let f=q?0:a.length/ct,[p,d]=o==="us"?lt[t.speaker]||[1,1]:[t.s.them.voice??3,t.s.them.rate??1];if(x.sound?.play(`chat-${p}${(t.log.length+a.length)%3}`,{bus:"chat",gain:.55,rate:d,dur:Math.max(.6,f+.2),filter:[{type:"bandpass",f:1500,q:.5}]}),f){let h=document.createTextNode(""),v=g("span","ghost",a);i.replaceChildren(h,v);let w=performance.now();await new Promise(C=>{let z=!1,L=()=>{z||(z=!0,clearInterval(H),S===L&&(S=null),h.data=a,v.textContent="",C())},H=setInterval(()=>{if(b!==t){L();return}let y=Math.min(a.length,Math.round((performance.now()-w)/1e3*ct));h.data=a.slice(0,y),v.textContent=a.slice(y),y>=a.length&&L()},30);S=L}),N(t)}else i.textContent=a;delete r.dataset.talking,await Y(t,e??Math.min(2.6,.7+a.length*.022))}function bt(t,o,a,e){let n=m("stamp");n.textContent=c(o?"talk.stamp."+a:e?"talk.stamp.snap":"talk.stamp.miss"),n.dataset.k=o?"hit":e?"snap":"miss",n.hidden=!0,n.offsetWidth,n.hidden=!1}function ot(t,o,a,e,n=[]){let s=t.people,l=s.length,i=Math.max(0,Math.min(l,4+o)),r=Math.max(0,Math.min(l-i,4-o)),f=w=>{let C=a.indexOf(w.type);return C<0?9:C},p=new Set,d=(w,C,z,L)=>{let H=s.map((y,E)=>E).filter(y=>s[y].lean===w).sort((y,E)=>L?f(s[y])-f(s[E])||y-E:f(s[E])-f(s[y])||E-y);for(let y of H.slice(0,Math.max(0,z)))s[y].lean=C,p.add(y)},h=w=>s.filter(C=>C.lean===w).length;h(1)>i&&d(1,0,h(1)-i,!1),h(-1)>r&&d(-1,0,h(-1)-r,!0),h(1)<i&&d(0,1,i-h(1),!0),h(1)<i&&d(-1,1,i-h(1),!0),h(-1)<r&&d(0,-1,r-h(-1),!1),s.forEach((w,C)=>{n.includes(w.type)&&w.lean>=0&&(w.lean=-1,p.add(C))});let v=m("crowd").children;s.forEach((w,C)=>{let z=v[C];z&&(z.dataset.lean=w.lean>0?"ours":w.lean<0?"theirs":"open",e&&p.has(C)&&!q&&(z.classList.remove("hop"),z.offsetWidth,z.classList.add("hop")))})}function st(t,o){let a=t.crowd,e=k.querySelector(".talk-bar"),n=e.querySelector("b"),s=e.querySelector("u");o&&(n.style.transition=s.style.transition="none",requestAnimationFrame(()=>{n.style.transition=s.style.transition=""})),n.style.transform=`scaleX(${(-a/6).toFixed(3)})`,n.style.background=a>=0?"#e8312f":"var(--them)",s.style.transform=`translateX(${(-a/6*50).toFixed(2)}%)`,k.querySelector(".talk-tug").setAttribute("aria-valuenow",String(a));let l=t.people||[],i=f=>l.filter(p=>Math.sign(p.lean)===f).length;k.querySelector(".talk-tug .us").textContent=c("talk.side",{name:T[t.speaker],n:i(1)}),k.querySelector(".talk-tug .them").textContent=c("talk.side",{name:t.tx(t.s.them.name)||c("pav."+t.e.id),n:i(-1)});let r=Math.max(0,Math.min(5,t.regard+2));m("regard").querySelector("span").textContent="\u2665".repeat(r)+"\u2661".repeat(5-r)}function X(t,o){let a=m("moves");a.replaceChildren();let e=tt(t);R.forEach((n,s)=>{let l=g("button","talk-move");l.type="button",l.dataset.move=n;let i=et(t,n),r=e[Z[n]]||1,f=g("b");f.append(g("i",null,Ct[n]),c("talk.move."+n));let p=g("small");p.append(c("talk.skill."+Z[n])+" ",g("span",null,"\u25CF".repeat(r)+"\u25CB".repeat(5-r)));let d=g("em",null,c("talk.odds."+J(i)));d.dataset.o=J(i),l.append(f,g("p",null,c("talk.does."+n)),p,d),l.title=c("talk.tip."+n),l.disabled=!0,o===n&&(l.dataset.picked=""),a.append(l)})}function xt(t){return new Promise(o=>{let a=m("moves");a.replaceChildren(),a.dataset.pick="";for(let e of V){let n=g("button","talk-who-pick");n.type="button";let s=x.team?.()[e]||{},l=g("dl");for(let i of["charm","cunning","learning","presence"]){let r=s[i]||1;l.append(g("dt",null,c("talk.skill."+i)),g("dd",null,"\u25CF".repeat(r)+"\u25CB".repeat(5-r)))}n.append(g("b",null,T[e]),g("p",null,c("talk.who."+e)),l),(t.s.favours?.[e]||0)>0&&n.append(g("em",null,c("talk.favour",{them:P(t),name:T[e]}))),n.onmouseenter=n.onfocus=()=>{t.speaker!==e&&B(t,e)},n.onclick=()=>{t.pickWho=null,delete a.dataset.pick,o(e)},a.append(n)}t.pickWho=e=>a.children[e]?.click(),a.firstChild.focus({preventScroll:!0})})}function vt(t){return new Promise(o=>{X(t,null);let a=[...m("moves").querySelectorAll("button")];for(let e of a)e.disabled=!1,e.onclick=()=>{t.choose=null,o(e.dataset.move)};t.choose=e=>{t.choose=null,o(e)},a[0].focus({preventScroll:!0})})}async function wt(t){let{s:o,tx:a}=t;at();let e=dt(t.crowd,t.regard),n=t.people;e.ours=n.filter(d=>d.lean>0).length,e.theirs=n.filter(d=>d.lean<0).length,e.open=n.length-e.ours-e.theirs,e.gone=0,e.byType={};for(let d of n)d.lean>0&&(e.byType[d.type]=(e.byType[d.type]||0)+1);e.intro=e.intro&&a(o.intro)||null,e.speaker=t.speaker,e.log=t.log,_(t).films&&(e.clips=t.log.filter(d=>d.hit).length,e.filmer=T[t.speaker]),u("av","them").dataset.mood=e.room==="won"?"rattled":"smug",u("av","us").dataset.mood=e.room==="lost"?"rattled":"smug",await O(t,"them",a(U(t).end?.[e.kind]||o.end?.[e.kind]),{hold:.3,kind:e.room==="lost"?"shout":"say"});let s=t.done(e)||[],l=m("moves");l.replaceChildren();let i=g("div","talk-end"),r=g("div");r.append(g("h3",null,c("duel.title."+e.kind)));let f=g("ul");for(let d of s)f.append(g("li",null,d));r.append(f);let p=g("button",null,c("duel.leave"));p.type="button",p.onclick=F,i.append(r,p),l.append(i),p.focus({preventScroll:!0}),t.over=!0}function F(){if(!b)return;let t=b;b=null;for(let o of t.timers)clearTimeout(o);S?.(),S=null,k.hidden=!0,delete x.stage.dataset.duel,m("art").replaceChildren(),u("av","us").replaceChildren(),u("av","them").replaceChildren(),x.focus?.()}return m("x").onclick=F,m("panel").addEventListener("click",()=>S?.()),k.addEventListener("keydown",t=>{if(b){if(t.key==="Escape"){t.preventDefault(),F();return}if(/^[1-4]$/.test(t.key)&&b.pickWho){t.preventDefault(),b.pickWho(+t.key-1);return}if(/^[1-4]$/.test(t.key)&&b.choose){t.preventDefault(),b.choose(R[+t.key-1]);return}(t.key===" "||t.key==="Enter")&&S&&!t.target.closest("button")&&(t.preventDefault(),S())}}),{start:ft,open:()=>!!b,close:F}}export{Mt as createTalk};
