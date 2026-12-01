// THE STUDIO's interface in the Worn Screen: the drums, the four voices, and the parts (HUD, buttons, cards,
// alerts, the ticker, meters), per the design canvas's Parts and Type boards. Appended after stage.js's
// older rules, at a specificity that wins over them. The game has one look, whatever the site's theme or the
// system's: it's a print, and night is something that happens inside it.
import { FONTS } from '../fonts/fonts.js';

// @font-face for the self-hosted faces, resolved next to this code (game/fonts in dev, /data/game/fonts built).
export const fontFaces = () => FONTS.map(f => `@font-face { font-family: '${f.family}'; font-style: normal; font-weight: ${f.weight};${f.stretch ? ` font-stretch: ${f.stretch};` : ''} font-display: swap; src: url(${new URL('fonts/' + f.file, import.meta.url)}) format('woff2'); unicode-range: ${f.range}; }`).join('\n');

const T = '.tsg.tsg.tsg.tsg';   // beats every older rule
export const WORN_CSS = `
${T} {
  --paper: #f3eee2; --paper-raised: #f3eee2; --paper-sunk: #e4dccb; --ink: #1d1a17; --ink-muted: #4d473e; --rule: #cfc6b2;
  --red: #e8312f; --blue: #0078bf; --blue-text: #0078bf; --yellow: #ffe800; --turquoise: #00a99d; --teal: #00a99d; --pink: #ff48b0;
  --orange: #ff6c2f; --brick: #ff6c2f; --key: #1d1a17; --night: #1d1a17; --on-night: #f3eee2; --on-pigment: #1d1a17;
  --stage-ground: #0078bf; --hud: #f3eee2; --hud-ink: #1d1a17; color-scheme: light;
  --shout: 'Rubik Dirt', 'Noto Sans Armenian', 'Big Shoulders Stencil', Impact, sans-serif;
  --label: 'Big Shoulders Stencil', 'Noto Sans Armenian', 'Arial Narrow', sans-serif;
  --speak: 'Shantell Sans', 'Noto Sans Armenian', 'Comic Sans MS', system-ui, sans-serif;
  --count: 'Space Mono', 'Noto Sans Armenian', ui-monospace, Menlo, monospace;
  --font-display: var(--label); --font-text: var(--speak); --font-mono: var(--count);
  --dots: radial-gradient(circle, currentColor 42%, transparent 46%);
}
/* Stencil labels: capitals, a little tracking. Armenian has no stencil: Noto, condensed, black, normal case. */
${T} :is(.date b, .stat dt, .tasks b, .task > b, .chips button, .chips-label, .speeds button, .card-kicker, .card-actions button, .task-acts button, .ticker-label, .toast small, .toast .who, .home-pin, .atlas header b, .atlas-tabs button, .howto-kicker, .splash-acts button, .howto-nav button) {
  font-family: var(--label); font-weight: 900; letter-spacing: .05em; text-transform: uppercase; }
${T}:lang(hy) :is(.date b, .stat dt, .tasks b, .task > b, .chips button, .chips-label, .speeds button, .card-kicker, .card-actions button, .task-acts button, .ticker-label, .toast small, .home-pin, .atlas header b, .atlas-tabs button, .howto-kicker, .splash-acts button, .howto-nav button, .card-title, .splash-title) {
  font-family: 'Noto Sans Armenian', var(--label); font-stretch: 62.5%; text-transform: none; letter-spacing: .01em; }
${T} .stage { background: var(--blue); }

/* HUD: paper strips, a key outline, a printed shadow in blue. No blur, no radius. */
${T} .card { background: var(--paper); color: var(--ink); border: 2.5px solid var(--key); box-shadow: 5px 5px 0 var(--blue); }
${T} .hud--tl { gap: 10px; }
${T} .date { gap: 10px; padding: 6px 12px 5px; }
${T} .date b { font-size: 22px; line-height: 1; }
${T} .date span { font-family: var(--count); font-weight: 700; font-size: 14px; }
${T} .speeds { gap: 0; border: 2.5px solid var(--key); box-shadow: 5px 5px 0 var(--key); background: var(--paper); }
${T} .speeds button { font-size: 15px; min-height: 34px; padding: 6px 10px 4px; background: var(--paper); color: var(--ink); border-right: 2px solid var(--key); }
${T} .speeds button:last-child { border-right: 0; }
${T} .speeds button[aria-pressed="true"] { background: var(--key); color: var(--paper); }
${T} .speeds button.sound[aria-pressed="true"] { background: var(--paper); color: var(--ink); }
${T} .stat { gap: 3px 12px; padding: 9px 12px; }
${T} .stat dt { font-size: 13px; opacity: 1; }
${T} .stat dd { font-family: var(--count); font-weight: 700; font-size: 17px; }
${T} #hud-money { background: var(--yellow); padding: 0 4px; margin-right: -4px; }
${T} #hud-money.neg { background: var(--red); color: var(--paper); }
/* Meters: dots for things that move. */
${T} .turf { display: inline-block; padding: 2px 6px 0; background: var(--c, #d6d1c6); color: var(--ink); border: 2px solid var(--key); font-family: var(--label); font-weight: 900; font-size: 14px; letter-spacing: .05em; text-transform: uppercase; white-space: nowrap; }
${T} .turf.dark { color: var(--paper); }
${T}:lang(hy) .turf { font-family: 'Noto Sans Armenian', var(--label); font-stretch: 62.5%; text-transform: none; }
${T} .meter { width: 70px; height: 12px; background: var(--paper); border: 2px solid var(--key); }
${T} .meter i { background: none; color: var(--red); background-image: var(--dots); background-size: 4px 4px; border-right: 2px solid var(--key); }
${T} .tasks { gap: 11px; }
${T} .task > b { font-size: 16px; line-height: 1.05; }
${T} .task > span { font-family: var(--count); font-size: 11px; opacity: 1; color: var(--ink-muted); }
${T} .task > i { height: 6px; margin-top: 5px; border: 1.5px solid var(--key); background: var(--paper); position: relative; }
${T} .task > i::after { content: ""; position: absolute; inset: 0 auto 0 0; width: var(--p, 0%); color: var(--c, var(--red)); background-image: var(--dots); background-size: 3px 3px; }

/* Buttons: square, key outline, a key shadow; pressed, they drop onto it. Pink is the one thing to do. */
${T} :is(.card-actions button, .task-acts button, .chips button, .splash-acts button, .howto-nav button, .atlas-tabs button, .duel-go) {
  border: 2.5px solid var(--key); border-radius: 0; background: var(--paper); color: var(--ink); box-shadow: 4px 4px 0 var(--key);
  transition: transform .06s ease, box-shadow .06s ease; }
${T} :is(.card-actions button, .task-acts button, .chips button, .splash-acts button, .howto-nav button, .atlas-tabs button, .duel-go):not(:disabled):active { transform: translate(4px, 4px); box-shadow: none; }
${T} :is(.card-actions button, .task-acts button, .chips button, .howto-nav button, .atlas-tabs button):not(:disabled):hover { background: var(--yellow); color: var(--ink); }
${T} :is(.card-actions button.primary, .task-acts button.primary, .splash-acts button.primary, .howto-nav button.primary, .duel-go) { background: var(--pink); color: var(--ink); }
${T} :is(.card-actions button.primary, .task-acts button.primary, .howto-nav button.primary):not(:disabled):hover { background: var(--pink); }
${T} :is(.card-actions button, .task-acts button, .chips button):disabled { opacity: 1; color: #9b9283; border-color: #9b9283; box-shadow: none; background: var(--paper-sunk); }
${T} .task-acts button { font-size: 14px; min-height: 30px; padding: 5px 9px 3px; box-shadow: 3px 3px 0 var(--key); }
${T} .task-acts { gap: 6px; }
${T} .chips { gap: 10px; padding-block: 10px 4px; }
${T} .chips button { font-size: 15px; min-height: 36px; padding: 6px 12px 4px; }
${T} .chips button[aria-pressed="true"] { background: var(--key); color: var(--paper); box-shadow: 4px 4px 0 var(--pink); }
${T} .credit { font-family: var(--count); }

/* Alerts: a person speaks, a chip says who. */
${T} .toast { padding: 9px 12px; grid-template-columns: 30px 1fr; box-shadow: 5px 5px 0 var(--blue); }
${T} .toast .who { width: 30px; height: 30px; font-size: 16px; color: var(--ink); border: 2px solid var(--key); }
${T} .toast small { font-size: 13px; opacity: 1; letter-spacing: .05em; }
${T} .toast p { font-family: var(--speak); font-weight: 500; font-size: 15px; line-height: 1.3; }

/* The ticker: key-black tape, numbers in mono. */
${T} .ticker { height: 34px; background: var(--key); color: var(--paper); border: 0; font-family: var(--count); font-size: 12px; --tick-plus: var(--yellow); --tick-minus: var(--pink); }
${T} .ticker-label { font-size: 18px; color: var(--key); background: var(--yellow); padding: 3px 8px 1px; }
${T} .tick-item b { font-weight: 700; }

/* Cards: paper, key outline, a printed blue shadow; the tone is a band of ink across the top. */
${T} .unlock { z-index: 6; background: var(--paper); border: 3px solid var(--key); border-top: 12px solid var(--card-tone, var(--red)); box-shadow: 8px 8px 0 var(--blue); padding: 14px 18px 18px; gap: 10px; }
${T} .card-kicker { font-size: 14px; color: var(--ink); letter-spacing: .06em; }
${T} .card-title { font-family: var(--shout); font-weight: 400; font-size: 30px; line-height: .98; text-transform: uppercase; }
${T} .card-body { font-family: var(--speak); font-weight: 500; font-size: 15px; line-height: 1.4; }
${T} .card-body b { font-family: var(--label); font-weight: 900; font-size: 14px; letter-spacing: .05em; color: var(--ink); }
${T} .card-actions { gap: 10px; margin-top: 6px; }
${T} .card-actions button { font-size: 16px; min-height: 40px; padding: 8px 14px 6px; }
${T} .card-actions.menu button { font-family: var(--label); font-weight: 900; font-size: 17px; letter-spacing: .04em; text-transform: uppercase; padding: 9px 12px 7px; }
${T} .card-actions.menu button small { font-family: var(--count); font-weight: 400; font-size: 11px; letter-spacing: 0; text-transform: none; opacity: 1; color: var(--ink-muted); }
${T} .unlock .card-actions { background: var(--paper); box-shadow: 0 16px 0 var(--paper); }
${T} .minicard { padding: 3px; }
${T} #mini { background: var(--blue); }

/* Our pin, the splash, How to play, the pavilion list. */
${T} .home-pin { border-radius: 0; background: var(--pink); color: var(--ink); border: 2.5px solid var(--key); box-shadow: 4px 4px 0 var(--key); font-size: 15px; padding: 5px 10px 3px 5px; }
${T} .home-pin b { border-radius: 0; background: var(--key); color: var(--paper); }
${T} .home-pin:hover { background: var(--yellow); }
${T} .splash { background: var(--key); color: var(--paper); }
${T} .splash-title { font-family: var(--shout); font-weight: 400; font-size: clamp(44px, 9vw, 76px); letter-spacing: .02em; padding: 0; line-height: .9; }
${T} .splash-sub { font-family: var(--speak); font-weight: 500; }
${T} .splash-step, ${T} .splash-foot { font-family: var(--count); }
${T} .splash-acts button { font-size: 18px; min-height: 44px; padding: 8px 18px 6px; box-shadow: 4px 4px 0 var(--yellow); }
${T} .howto-card, ${T} .atlas { background: var(--paper); border: 3px solid var(--key); border-top: 12px solid var(--pink); box-shadow: 8px 8px 0 var(--blue); }
${T} .howto-title { font-family: var(--shout); font-weight: 400; text-transform: uppercase; font-size: 28px; line-height: 1; }
${T} .howto-body { font-family: var(--speak); font-weight: 500; }
${T} .atlas-tabs button[aria-pressed="true"] { background: var(--key); color: var(--paper); }
/* The debate (out on the walk, and in the studio on a tour): a printed card, us in pink, them in their colour. */
${T} .debate { background: var(--paper); border: 3px solid var(--key); border-top: 10px solid var(--c, var(--red)); box-shadow: 6px 6px 0 var(--blue); }
${T} .debate header small { font-family: var(--label); font-weight: 900; font-size: 13px; letter-spacing: .06em; color: var(--ink); }
${T} .debate header b { font-family: var(--shout); font-weight: 400; font-size: 24px; text-transform: uppercase; line-height: 1; }
${T} .debate-rounds li { width: 13px; height: 13px; border: 2px solid var(--key); border-radius: 0; transform: rotate(45deg); }
${T} .debate-rounds li.won { background: var(--pink); border-color: var(--key); }
${T} .debate-claim, ${T} .debate-react { font-family: var(--speak); font-weight: 500; }
${T} .debate-meter .us { color: var(--ink); background: var(--pink); padding: 0 4px; font-weight: 700; }
${T} .debate-meter i { height: 12px; border: 2px solid var(--key); background: linear-gradient(90deg, var(--pink) 0 50%, var(--c, var(--blue)) 50% 100%); opacity: 1; }
${T} .debate-hand { gap: 8px; }
${T} .debate-hand button { border: 2.5px solid var(--key); background: var(--paper); box-shadow: 3px 3px 0 var(--key); transition: transform .06s, box-shadow .06s; }
${T} .debate-hand button b { font-family: var(--label); font-weight: 900; font-size: 16px; letter-spacing: .04em; text-transform: uppercase; }
${T} .debate-hand button:not(:disabled):hover { background: var(--yellow); color: var(--ink); }
${T} .debate-hand button:not(:disabled):active { transform: translate(3px, 3px); box-shadow: none; }
${T} .debate-hand button.primary { background: var(--pink); color: var(--ink); font-family: var(--label); font-weight: 900; font-size: 16px; letter-spacing: .05em; text-transform: uppercase; }
${T} .debate-timer { height: 5px; background: var(--key); }

/* A visit (the duel card): the same print. */
${T} .duel-card { background: var(--paper); border: 3px solid var(--key); border-top: 12px solid var(--them, var(--red)); box-shadow: 8px 8px 0 var(--blue); }
${T} .duel-scene { background: var(--paper-sunk); border-right: 3px solid var(--key); }
${T} .duel-kicker { font-family: var(--label); font-weight: 900; letter-spacing: .06em; text-transform: uppercase; }
${T} .duel-who { font-family: var(--shout); font-weight: 400; text-transform: uppercase; }
${T} .duel-they, ${T} .duel-react, ${T} .duel-tell { font-family: var(--speak); font-weight: 500; }
${T} .duel-us { background: var(--pink); color: var(--ink); border: 2px solid var(--key); font-family: var(--speak); font-weight: 600; }
${T} .duel-tell { border-left-color: var(--yellow); border-left-width: 5px; }
${T} .duel-r { border: 2.5px solid var(--key); background: var(--paper); box-shadow: 3px 3px 0 var(--key); }
${T} :is(.duel-r:not(:disabled):hover, .duel-r:focus-visible) { background: var(--yellow); color: var(--ink); }
${T} .duel-r:focus-visible { outline: 3px solid var(--pink); outline-offset: 2px; }
${T} .duel-r:not(:disabled):active { transform: translate(3px, 3px); box-shadow: none; }
${T} .duel-go { font-family: var(--label); font-weight: 900; font-size: 17px; letter-spacing: .05em; text-transform: uppercase; }

/* Talk shop: already a comic; printed now, and we're the pink side. */
${T} .talk { background: rgba(29,26,23,.6); }
${T} .talk-card { border: 3px solid var(--key); box-shadow: 10px 10px 0 var(--blue); }
${T} .talk-title small { font-family: var(--label); font-weight: 900; font-size: 13px; letter-spacing: .06em; color: var(--ink); }
${T} .talk-title b { font-family: var(--shout); font-weight: 400; font-size: 24px; text-transform: uppercase; }
${T} .talk-tug .us { color: var(--ink); background: var(--pink); padding: 0 4px; }
${T} .talk-regard span { color: var(--pink); }
${T} .talk-art { filter: url(#tsg-talk-wob); }   /* the pavilions' art keeps its colours */
${T} .talk-name { font-family: var(--label); font-weight: 900; letter-spacing: .05em; text-transform: uppercase; }
${T} .talk-name.us { background: var(--pink); color: var(--ink); }
${T} .talk-bubble b { font-family: var(--label); font-weight: 900; letter-spacing: .05em; text-transform: uppercase; }
${T} .talk-bubble.us b { background: var(--pink); color: var(--ink); }
${T} .talk-crowd span[data-lean="ours"]::after { background: var(--pink); }
${T} .talk-move { border-width: 2.5px; box-shadow: 4px 4px 0 var(--key); }
${T} .talk-move b { font-family: var(--label); font-weight: 900; font-size: 18px; letter-spacing: .04em; text-transform: uppercase; }
${T} .talk-move:not(:disabled):hover, ${T} .talk-move:focus-visible { background: var(--yellow); transform: none; box-shadow: 4px 4px 0 var(--key); }
${T} .talk-move:not(:disabled):active { transform: translate(4px, 4px); box-shadow: none; }
${T} .talk-move p, ${T} .talk-who-pick p { font-family: var(--speak); font-weight: 500; }
${T} .talk-end h3 { font-family: var(--shout); font-weight: 400; text-transform: uppercase; }
${T} .talk-end button { font-family: var(--label); font-weight: 900; letter-spacing: .05em; text-transform: uppercase; background: var(--pink); color: var(--ink); box-shadow: 4px 4px 0 var(--key); }
${T}:lang(hy) :is(.debate header b, .debate-hand button b, .debate-hand button.primary, .duel-who, .duel-kicker, .duel-go, .talk-title b, .talk-title small, .talk-name, .talk-bubble b, .talk-move b, .talk-end h3, .talk-end button) {
  font-family: 'Noto Sans Armenian', var(--label); font-weight: 800; font-stretch: 62.5%; text-transform: none; letter-spacing: .01em; }
@media (max-width: 720px) {
  ${T} .card-title { font-size: 26px; }
  ${T} .date b { font-size: 18px; }
}
@media (prefers-reduced-motion: reduce) { ${T} :is(.card-actions button, .task-acts button, .chips button) { transition: none; } }
`;
