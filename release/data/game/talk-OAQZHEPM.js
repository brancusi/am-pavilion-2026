import{a as R,b as Z,c as T,d as V,e as st,f as nt,h as lt,i as rt,j as it,k as K,l as pt}from"./chunk-PYJQUUEN.js";import"./chunk-WOT6VMZA.js";var wt="?v=3c738eebe0",dt=42,ct=["#f1c9a5","#c99a76","#8a5a3c","#e9c6a2","#b07c56","#f3d2b3"],yt={flatter:"\u2665",needle:"\u2702",dazzle:"\u2726",level:"\u25CF"},Ct="https://fonts.googleapis.com/css2?family=Shantell+Sans:ital,wght@0,400..800;1,400..800&display=swap",W={say:"M6 4C30 1 70 2 94 3.5C98 5 99.5 9 98.5 15C99.5 27 99 39 97.5 50C96.5 55 92.5 57.5 86 57C60 59 36 58.5 12 57.5C6 57 3 54 2.5 48C1 36 1.5 22 2 12C2.5 7 3.5 5 6 4Z",soft:"M50 1.5C79 0.5 99 12 99 30C99.5 47 80 59 50 58.5C21 59.5 1 48 1.5 30C0.5 13 21 1 50 1.5Z",flat:"M7 5C30 3 70 4 93 6C97 7 98.5 11 98 17C98.5 28 98 40 97 50C96 55.5 92 57 86 57.5C60 58.5 36 59 13 58C7 57.5 4 55 3 49C2 37 2.5 23 3 13C3.5 8 4.5 6 7 5Z",shout:(()=>{let d="";for(let S=0;S<26;S++){let c=S/26*Math.PI*2,$=S%2===0,h=[0,1.6,-1.2,.8,-.6][S%5],m=50+Math.cos(c)*($?56+h:47),u=30+Math.sin(c)*($?35+h:27.5);d+=(S?"L":"M")+m.toFixed(1)+" "+u.toFixed(1)}return d+"Z"})()};W.snap=W.shout;var A={say:"M3 0C10 12 9 24 2 35C15 29 25 17 31 0",shout:"M4 0L13 15L5 16L19 36L19 19L27 20L31 0"};A.soft=A.flat=A.say;A.snap=A.shout;var qt=`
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
`,j=class extends Error{};function zt(x){let{t:d}=x,S=matchMedia("(prefers-reduced-motion: reduce)").matches,c=(t,o,a)=>{let e=document.createElement(t);return o&&(e.className=o),a!=null&&(e.textContent=a),e};if(!document.getElementById("tsg-talk-style")){let t=c("style");t.id="tsg-talk-style",t.textContent=qt,document.head.append(t)}if(!document.getElementById("tsg-talk-font")){let t=c("link");t.id="tsg-talk-font",t.rel="stylesheet",t.href=Ct,document.head.append(t)}let $=t=>`<div class="talk-bubble ${t}" hidden><svg class="bb" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path class="f"/><path class="g" transform="translate(.7 1.3)"/></svg><svg class="bt" viewBox="0 0 34 36" aria-hidden="true"><path/></svg><b></b><p></p></div>`,h=c("section","talk");h.hidden=!0,h.setAttribute("role","dialog"),h.setAttribute("aria-modal","true"),h.setAttribute("aria-labelledby","talk-who"),h.innerHTML=`<div class="talk-card">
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
  </div>`,x.stage.append(h);let m=t=>h.querySelector(".talk-"+t),u=(t,o)=>h.querySelector(`.talk-${t}.${o}`),U=new Map,I=(t,o)=>U.get(t)||U.set(t,fetch(new URL(t+wt,import.meta.url)).then(a=>a.ok?a[o]():null).catch(()=>null)).get(t),b=null,q=null,Y=t=>{if(b!==t)throw new j},N=(t,o,a=!0)=>new Promise(e=>{let s=setTimeout(n,o*1e3);function n(){clearTimeout(s),q===n&&(q=null),e()}a&&(q=n),t.timers.push(s)}).then(()=>Y(t)),M=t=>t.fast>0;function gt(t,o,a={}){if(b)return;let e=!a.speaker,s=e?V:[a.speaker],n=b={e:t,done:o,speaker:s[0],pick:e,picks:a.picks||[],outcomes:a.outcomes||[],seed:a.seed??Math.random()*1e9|0,timers:[],k:0,crowd:-1,temper:0,regard:x.rel(t.id)||0,last:null,log:[],fast:(a.picks||[]).length},r=x.lang?.()||"en",i=l=>l&&(l[r]||l.en)||"";n.tx=i,Promise.all([I(`talks/${t.id}.json`,"json"),I(`scenes/${t.id}.svg`,"text"),...s.map(l=>I(`avatars/${l}.svg`,"text"))]).then(async([l,f,...g])=>{if(b!==n)return;if(!l){b=null,delete x.stage.dataset.duel,o(null),x.focus?.();return}let p=await I(`avatars/${l.them.avatar}.svg`,"text");b===n&&(n.s=l,n.avs=Object.fromEntries(s.map((k,v)=>[k,g[v]||""])),ft(n,f,p),ut(n).catch(k=>{k instanceof j||console.error(k)}))})}function ft(t,o,a){let{e,s,tx:n}=t;h.style.setProperty("--them",e.pal?.[0]||"#0078bf"),m("art").innerHTML=o||"",u("av","them").innerHTML=a||"";for(let i of["us","them"]){let l=u("av",i);delete l.dataset.in,delete l.dataset.mood,delete l.dataset.talking}m("kicker").textContent=d("talk.kicker")+" \xB7 "+(n(s.where)||d("pav."+e.id)),u("name","them").textContent=P(t),h.querySelector(".talk-tug .them").textContent=P(t),h.querySelector(".talk-tug").setAttribute("aria-label",d("talk.crowd")),m("regard").querySelector("small").textContent=d("talk.regard"),m("x").setAttribute("aria-label",d("talk.close"));for(let i of["us","them"]){let l=u("bubble",i);l.hidden=!0,delete l.dataset.old,l.querySelector("p").textContent=""}u("bubble","them").querySelector("b").textContent=P(t),m("caption").hidden=!0,m("stamp").hidden=!0;let r=m("crowd");r.replaceChildren(),t.people=(s.crowd||[]).map((i,l)=>({type:i,lean:0})),t.people.forEach((i,l)=>{let f=c("span");f.style.left=l*(93/Math.max(1,t.people.length-1))+"%",f.style.setProperty("--skin",ct[(l*5+e.id.length)%ct.length]),f.style.bottom=(l%2?0:6)+"%",f.style.zIndex=l%2?2:1,r.append(f)}),B(t,t.speaker),F(t,null),h.hidden=!1,x.stage.dataset.duel="on",h.querySelector(".talk-x").focus({preventScroll:!0})}let P=t=>t.tx(t.s.them.name)||d("pav."+t.e.id),J=t=>t.s.voices?.[t.speaker]||{},_=t=>st[t.speaker]||{};function B(t,o){t.speaker=o,u("av","us").innerHTML=t.avs[o]||"",u("name","us").querySelector("span").textContent=T[o],u("bubble","us").querySelector("b").textContent=T[o],m("who").textContent=d("talk.vs",{us:T[o],them:P(t)}),t.crowd=_(t).known?0:-1,t.temper=0;for(let a of t.people)a.lean=0;at(t,t.crowd,[]),ot(t,!0),Q(t)}function Q(t){let o=_(t).temper||0,a=h.querySelector(".talk-temper");a.replaceChildren(),a.toggleAttribute("data-max",!!o),a.toggleAttribute("data-full",!!o&&t.temper>=o);for(let e=0;e<o;e++){let s=c("i");s.toggleAttribute("data-on",e<t.temper),a.append(s)}a.parentNode.title=o?d("talk.temper",{n:t.temper,of:o}):""}function mt(t,o,a,e){return e?a==="us"?"snap":"say":a==="us"?o?t==="needle"?"shout":t==="flatter"?"soft":"say":"flat":o?"say":"shout"}async function ut(t){let{s:o,tx:a}=t;if(await N(t,M(t)||S?0:.1,!1),u("av","us").dataset.in="",u("av","them").dataset.in="",t.pick){let n=m("caption");n.textContent=d("talk.pick"),n.hidden=!1;let r=await bt(t);Y(t),n.hidden=!0,t.pick=!1,B(t,r),F(t,null)}await D(t,d("talk.kicker"),1.1);let e=J(t),s=_(t);if(!M(t))for(let[n,r,i]of e.open||o.open||[])await X(t,n,a(r),{kind:i});for(t.k=0;t.k<o.rounds.length;t.k++){let n=o.rounds[t.k];t.fast&&t.k>=t.picks.length&&(t.fast=0),et(),await D(t,d("talk.round",{n:t.k+1,of:o.rounds.length,topic:a(n.topic)}),1.2),M(t)||await X(t,"them",a(n.them),{hold:.2});let r=t.picks[t.k]||await xt(t);Y(t);let i=!!(s.temper&&t.temper>=s.temper&&e.snap?.[t.k]);i&&(r="needle");let l=Math.max(.05,tt(t,r)-(i?.2:0)),f=t.outcomes[t.k],g=f?f==="hit":kt(t)<l;t.log.push({move:r,hit:g,p:l,snap:i}),F(t,r),i&&await D(t,d("talk.snap",{name:T[t.speaker]}),1.2);let p=i?e.snap[t.k]:e.rounds?.[t.k]?.[r]?.[g?"hit":"miss"]||n[r]?.[g?"hit":"miss"]||[];if(!M(t))for(let v=0;v<p.length;v++)await X(t,p[v][0],a(p[v][1]),{hold:v===p.length-1?.5:void 0,kind:p[v][2]||mt(r,g,p[v][0],i)});let k=lt[r][g?"hit":"miss"];t.crowd=Math.max(-6,Math.min(6,t.crowd+k.crowd)),t.regard=Math.max(-5,Math.min(5,t.regard+k.regard)),t.last=r,M(t)||(ht(t,g,r,i),u("av","them").dataset.mood=g?r==="flatter"?"smug":"rattled":"smug",u("av","us").dataset.mood=g?"smug":"rattled",x.sound?.play(g?"ooh":"card",{gain:g?.45:.3})),s.temper&&(t.temper=g||i?0:t.temper+1,Q(t)),at(t,t.crowd,rt[r],!M(t),s.curators&&r==="needle"?["curator"]:[]),ot(t,M(t)),M(t)||(await N(t,1.5),m("stamp").hidden=!0),delete u("av","us").dataset.mood,delete u("av","them").dataset.mood}t.fast=0,await vt(t)}let kt=t=>(t.seed=t.seed*1664525+1013904223>>>0,t.seed/4294967296),G=t=>x.team?.()[t.speaker]||{},tt=(t,o)=>it(o,{skills:G(t),likes:t.s.likes,favour:t.s.favours?.[t.speaker]||0,crowd:t.crowd,last:t.last});async function D(t,o,a){if(M(t))return;let e=m("caption");e.textContent=o,e.hidden=!1,await N(t,a),e.hidden=!0}function et(){for(let t of["us","them"]){let o=u("bubble",t);o.hidden=!0,delete o.dataset.old}}async function X(t,o,a,{hold:e,kind:s="say"}={}){let n=u("bubble",o),r=u("bubble",o==="us"?"them":"us"),i=n.querySelector("p"),l=u("av",o);r.hidden||(r.dataset.old=""),delete n.dataset.old,n.dataset.kind=s;for(let k of n.querySelectorAll(".bb path"))k.setAttribute("d",W[s]||W.say);n.querySelector(".bt path").setAttribute("d",A[s]||A.say),n.hidden=!0,n.offsetWidth,n.hidden=!1,m("live").textContent=n.querySelector("b").textContent+": "+a,l.dataset.talking="";let f=S?0:a.length/dt,[g,p]=o==="us"?nt[t.speaker]||[1,1]:[t.s.them.voice??3,t.s.them.rate??1];if(x.sound?.play(`chat-${g}${(t.log.length+a.length)%3}`,{bus:"chat",gain:.55,rate:p,dur:Math.max(.6,f+.2),filter:[{type:"bandpass",f:1500,q:.5}]}),f){let k=document.createTextNode(""),v=c("span","ghost",a);i.replaceChildren(k,v);let w=performance.now();await new Promise(C=>{let z=!1,L=()=>{z||(z=!0,clearInterval(H),q===L&&(q=null),k.data=a,v.textContent="",C())},H=setInterval(()=>{if(b!==t){L();return}let y=Math.min(a.length,Math.round((performance.now()-w)/1e3*dt));k.data=a.slice(0,y),v.textContent=a.slice(y),y>=a.length&&L()},30);q=L}),Y(t)}else i.textContent=a;delete l.dataset.talking,await N(t,e??Math.min(2.6,.7+a.length*.022))}function ht(t,o,a,e){let s=m("stamp");s.textContent=d(o?"talk.stamp."+a:e?"talk.stamp.snap":"talk.stamp.miss"),s.dataset.k=o?"hit":e?"snap":"miss",s.hidden=!0,s.offsetWidth,s.hidden=!1}function at(t,o,a,e,s=[]){let n=t.people,r=n.length,i=Math.max(0,Math.min(r,4+o)),l=Math.max(0,Math.min(r-i,4-o)),f=w=>{let C=a.indexOf(w.type);return C<0?9:C},g=new Set,p=(w,C,z,L)=>{let H=n.map((y,E)=>E).filter(y=>n[y].lean===w).sort((y,E)=>L?f(n[y])-f(n[E])||y-E:f(n[E])-f(n[y])||E-y);for(let y of H.slice(0,Math.max(0,z)))n[y].lean=C,g.add(y)},k=w=>n.filter(C=>C.lean===w).length;k(1)>i&&p(1,0,k(1)-i,!1),k(-1)>l&&p(-1,0,k(-1)-l,!0),k(1)<i&&p(0,1,i-k(1),!0),k(1)<i&&p(-1,1,i-k(1),!0),k(-1)<l&&p(0,-1,l-k(-1),!1),n.forEach((w,C)=>{s.includes(w.type)&&w.lean>=0&&(w.lean=-1,g.add(C))});let v=m("crowd").children;n.forEach((w,C)=>{let z=v[C];z&&(z.dataset.lean=w.lean>0?"ours":w.lean<0?"theirs":"open",e&&g.has(C)&&!S&&(z.classList.remove("hop"),z.offsetWidth,z.classList.add("hop")))})}function ot(t,o){let a=t.crowd,e=h.querySelector(".talk-bar"),s=e.querySelector("b"),n=e.querySelector("u");o&&(s.style.transition=n.style.transition="none",requestAnimationFrame(()=>{s.style.transition=n.style.transition=""})),s.style.transform=`scaleX(${(-a/6).toFixed(3)})`,s.style.background=a>=0?"#e8312f":"var(--them)",n.style.transform=`translateX(${(-a/6*50).toFixed(2)}%)`,h.querySelector(".talk-tug").setAttribute("aria-valuenow",String(a));let r=t.people||[],i=f=>r.filter(g=>Math.sign(g.lean)===f).length;h.querySelector(".talk-tug .us").textContent=d("talk.side",{name:T[t.speaker],n:i(1)}),h.querySelector(".talk-tug .them").textContent=d("talk.side",{name:t.tx(t.s.them.name)||d("pav."+t.e.id),n:i(-1)});let l=Math.max(0,Math.min(5,t.regard+2));m("regard").querySelector("span").textContent="\u2665".repeat(l)+"\u2661".repeat(5-l)}function F(t,o){let a=m("moves");a.replaceChildren();let e=G(t);R.forEach((s,n)=>{let r=c("button","talk-move");r.type="button",r.dataset.move=s;let i=tt(t,s),l=e[Z[s]]||1,f=c("b");f.append(c("i",null,yt[s]),d("talk.move."+s));let g=c("small");g.append(d("talk.skill."+Z[s])+" ",c("span",null,"\u25CF".repeat(l)+"\u25CB".repeat(5-l)));let p=c("em",null,d("talk.odds."+K(i)));p.dataset.o=K(i),r.append(f,c("p",null,d("talk.does."+s)),g,p),r.title=d("talk.tip."+s),r.disabled=!0,o===s&&(r.dataset.picked=""),a.append(r)})}function bt(t){return new Promise(o=>{let a=m("moves");a.replaceChildren(),a.dataset.pick="";for(let e of V){let s=c("button","talk-who-pick");s.type="button";let n=x.team?.()[e]||{},r=c("dl");for(let i of["charm","cunning","learning","presence"]){let l=n[i]||1;r.append(c("dt",null,d("talk.skill."+i)),c("dd",null,"\u25CF".repeat(l)+"\u25CB".repeat(5-l)))}s.append(c("b",null,T[e]),c("p",null,d("talk.who."+e)),r),(t.s.favours?.[e]||0)>0&&s.append(c("em",null,d("talk.favour",{them:P(t),name:T[e]}))),s.onmouseenter=s.onfocus=()=>{t.speaker!==e&&B(t,e)},s.onclick=()=>{t.pickWho=null,delete a.dataset.pick,o(e)},a.append(s)}t.pickWho=e=>a.children[e]?.click(),a.firstChild.focus({preventScroll:!0})})}function xt(t){return new Promise(o=>{F(t,null);let a=[...m("moves").querySelectorAll("button")];for(let e of a)e.disabled=!1,e.onclick=()=>{t.choose=null,o(e.dataset.move)};t.choose=e=>{t.choose=null,o(e)},a[0].focus({preventScroll:!0})})}async function vt(t){let{s:o,tx:a}=t;et();let e=pt(t.crowd,t.regard),s=t.people;e.ours=s.filter(p=>p.lean>0).length,e.theirs=s.filter(p=>p.lean<0).length,e.open=s.length-e.ours-e.theirs,e.gone=0,e.byType={};for(let p of s)p.lean>0&&(e.byType[p.type]=(e.byType[p.type]||0)+1);e.intro=e.intro&&a(o.intro)||null,e.speaker=t.speaker,e.log=t.log,_(t).films&&(e.clips=t.log.filter(p=>p.hit).length,e.filmer=T[t.speaker]),u("av","them").dataset.mood=e.room==="won"?"rattled":"smug",u("av","us").dataset.mood=e.room==="lost"?"rattled":"smug",await X(t,"them",a(J(t).end?.[e.kind]||o.end?.[e.kind]),{hold:.3,kind:e.room==="lost"?"shout":"say"});let n=t.done(e)||[],r=m("moves");r.replaceChildren();let i=c("div","talk-end"),l=c("div");l.append(c("h3",null,d("duel.title."+e.kind)));let f=c("ul");for(let p of n)f.append(c("li",null,p));l.append(f);let g=c("button",null,d("duel.leave"));g.type="button",g.onclick=O,i.append(l,g),r.append(i),g.focus({preventScroll:!0}),t.over=!0}function O(){if(!b)return;let t=b;b=null;for(let o of t.timers)clearTimeout(o);q?.(),q=null,h.hidden=!0,delete x.stage.dataset.duel,m("art").replaceChildren(),u("av","us").replaceChildren(),u("av","them").replaceChildren(),x.focus?.()}return m("x").onclick=O,m("panel").addEventListener("click",()=>q?.()),h.addEventListener("keydown",t=>{if(b){if(t.key==="Escape"){t.preventDefault(),O();return}if(/^[1-4]$/.test(t.key)&&b.pickWho){t.preventDefault(),b.pickWho(+t.key-1);return}if(/^[1-4]$/.test(t.key)&&b.choose){t.preventDefault(),b.choose(R[+t.key-1]);return}(t.key===" "||t.key==="Enter")&&q&&!t.target.closest("button")&&(t.preventDefault(),q())}}),{start:gt,open:()=>!!b,close:O}}export{zt as createTalk};
