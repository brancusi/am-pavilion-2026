// THE STUDIO: the game's stage (canvas, HUD, cards and controls) and its styles, mounted into any element.
// The bible page (index.html) and the website both use it; the website opens it in a full-screen overlay
// (data-host="site": fills the overlay and follows the site's .dark class). Every rule is scoped to .tsg.
// The markup and CSS were extracted from the bible page; edit them here. The markup holds no words: its
// data-t keys are filled from the game's catalogues (i18n.js), in the page's language.
import { setLocale, paint, t } from './i18n.js';

export const CSS = ".tsg {\n  --paper: #f5f0e4; --paper-raised: #fffcf5; --paper-sunk: #ebe4d4;\n  --ink: #1b1a17; --ink-muted: #5a544a; --rule: #d8cfbd;\n  --red: #bf3b2f; --blue: #2d5287; --blue-text: #2d5287; --yellow: #eac54f;\n  --turquoise: #4aaab0; --pink: #ec8e9a; --brick: #a28670; --night: #1b1a17; --on-night: #f5f0e4;\n  --on-pigment: #fffcf5; --stage-ground: #3f8f9b; --hud: rgba(255, 252, 245, 0.94); --hud-ink: #1b1a17;\n  --font-display: Jost, \"Noto Sans Armenian\", Futura, \"Century Gothic\", system-ui, sans-serif;\n  --font-text: Newsreader, \"Noto Serif Armenian\", \"Noto Sans Armenian\", Georgia, \"Times New Roman\", serif;\n  --font-mono: \"IBM Plex Mono\", \"Noto Sans Armenian\", ui-monospace, Menlo, monospace;\n  --gap: 6px; --wrap: 1240px;\n}\n@media (prefers-color-scheme: dark) {\n  :root:not([data-theme=\"light\"]) .tsg:not([data-host=\"site\"]) {\n    --paper: #171512; --paper-raised: #221f1b; --paper-sunk: #0f0e0c; --ink: #f3ecdd; --ink-muted: #b5ad9e;\n    --rule: #38332c; --blue-text: #93acde; --night: #0f0e0c; --on-night: #f3ecdd; --stage-ground: #0d2230;\n    --hud: rgba(34, 31, 27, 0.94); --hud-ink: #f3ecdd; color-scheme: dark;\n  }\n}\n:root[data-theme=\"dark\"] .tsg, .dark .tsg[data-host=\"site\"] {\n  --paper: #171512; --paper-raised: #221f1b; --paper-sunk: #0f0e0c; --ink: #f3ecdd; --ink-muted: #b5ad9e;\n  --rule: #38332c; --blue-text: #93acde; --night: #0f0e0c; --on-night: #f3ecdd; --stage-ground: #0d2230;\n  --hud: rgba(34, 31, 27, 0.94); --hud-ink: #f3ecdd; color-scheme: dark;\n}\n\n.tsg, .tsg * { box-sizing: border-box; }\n.tsg { font-family: var(--font-text); color: var(--ink); line-height: 1.55; -webkit-font-smoothing: antialiased; }\n.tsg p, .tsg h3, .tsg ol, .tsg dl { margin: 0; }\n.tsg h3 { font-family: var(--font-display); font-weight: 500; }\n.tsg :where(a, button, [tabindex]):focus-visible { outline: 2px solid var(--blue-text); outline-offset: 2px; }\n.tsg .num { font-variant-numeric: tabular-nums; }\n.tsg .caption { font-family: var(--font-mono); font-size: 13px; line-height: 1.45; color: var(--ink-muted); }\n.tsg .credit { font-family: var(--font-mono); font-size: 11px; color: var(--ink-muted); align-self: center; margin-left: auto; }\n.tsg .credit a { color: inherit; }\n.tsg .stage { position: relative; width: 100%; aspect-ratio: 16 / 9; max-height: 78vh; min-height: 420px; background: var(--stage-ground); overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }\n.tsg .stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }\n.tsg #gl { cursor: grab; }\n.tsg #gl:active { cursor: grabbing; }\n.tsg #ui { pointer-events: none; }\n.tsg .hud { position: absolute; display: flex; gap: var(--gap); pointer-events: none; }\n.tsg .hud > * { pointer-events: auto; }\n.tsg .hud--tl { top: 12px; left: 12px; flex-direction: column; align-items: flex-start; }\n.tsg .hud--tr { top: 12px; right: 12px; flex-direction: column; align-items: flex-end; }\n.tsg .hud--bl { left: 12px; bottom: 12px; flex-direction: column-reverse; width: min(360px, calc(100% - 24px)); }\n.tsg .hud--br { right: 12px; bottom: 12px; }\n.tsg .card { background: var(--hud); color: var(--hud-ink); padding: 8px 12px; }\n.tsg .date { display: flex; align-items: baseline; gap: 12px; }\n.tsg .date b { font-family: var(--font-display); font-weight: 500; font-size: 20px; }\n.tsg .date span { font-family: var(--font-mono); font-size: 14px; }\n.tsg .speeds { display: flex; gap: 2px; }\n.tsg .speeds button, .tsg .chips button { font-family: var(--font-mono); font-size: 12px; letter-spacing: .04em; border: 0; background: var(--hud); color: var(--hud-ink); padding: 8px 10px; min-height: 36px; cursor: pointer; }\n.tsg .speeds button[aria-pressed=\"true\"], .tsg .chips button[aria-pressed=\"true\"] { background: var(--hud-ink); color: var(--paper-raised); }\n:root[data-theme=\"dark\"] .tsg .speeds button[aria-pressed=\"true\"], .dark .tsg[data-host=\"site\"] .speeds button[aria-pressed=\"true\"], :root[data-theme=\"dark\"] .tsg .chips button[aria-pressed=\"true\"], .dark .tsg[data-host=\"site\"] .chips button[aria-pressed=\"true\"] { color: var(--paper-sunk); }\n.tsg .stat { display: grid; grid-template-columns: auto auto; gap: 2px 12px; align-items: baseline; text-align: right; }\n.tsg .stat dt { font-family: var(--font-mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; opacity: .7; }\n.tsg .stat dd { margin: 0; font-family: var(--font-display); font-weight: 500; font-size: 18px; font-variant-numeric: tabular-nums; }\n.tsg .meter { display: inline-block; width: 64px; height: 8px; background: var(--rule); vertical-align: middle; margin-right: 6px; position: relative; }\n.tsg .meter i { position: absolute; inset: 0 auto 0 0; background: var(--yellow); }\n.tsg .toast { display: grid; grid-template-columns: 28px 1fr; gap: 10px; align-items: start; animation: toast-in .35s cubic-bezier(.2,.9,.1,1); }\n.tsg .toast .who { width: 28px; height: 28px; display: grid; place-items: center; font-family: var(--font-display); font-weight: 600; font-size: 14px; color: var(--on-pigment); }\n.tsg .toast p { font-family: var(--font-text); font-size: 15px; line-height: 1.35; }\n.tsg .toast small { display: block; font-family: var(--font-mono); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; opacity: .7; margin-bottom: 2px; }\n@keyframes toast-in { from { transform: translateY(8px); opacity: 0; } }\n.tsg #mini { position: static; width: 200px; height: auto; aspect-ratio: 660 / 394; cursor: crosshair; display: block; background: var(--stage-ground); }\n.tsg .minicard { padding: 4px; }\n.tsg .loading { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--font-mono); font-size: 13px; color: #fffcf5; letter-spacing: .06em; }\n.tsg .chips { display: flex; flex-wrap: wrap; gap: var(--gap); padding-block: 8px 0; }\n.tsg .chips .sep { width: 12px; }\n.tsg .chips button { background: var(--paper-sunk); color: var(--ink); }\n.tsg .stage-note { padding-block: 8px 0; }\n@media (max-width: 720px) {\n  .tsg .stage { aspect-ratio: auto; height: 72vh; }\n  .tsg .hud--tr { top: 104px; left: 12px; right: auto; align-items: flex-start; }\n  .tsg .hud--tr .stat { text-align: left; padding: 6px 10px; }\n  .tsg .hud--tr .stat dd { font-size: 15px; }\n  .tsg .hud--br { display: none; }\n  .tsg .toast p { font-size: 14px; }\n  .tsg .date b { font-size: 17px; }\n\n}\n@media (max-width: 460px) { .tsg .hud--tr dl > :nth-child(n+5) { display: none; } .tsg .hud--bl .toast:nth-child(n+2) { display: none; } \n}\n@media (prefers-reduced-motion: reduce) { .tsg .toast { animation: none; } \n}\n/* ── Tasks, ticker, cards ─────────────────────────────── */\n.tsg .hud--tl, .tsg .hud--tr { top: 44px; }\n.tsg .tasks { margin: 0; padding: 8px 12px; list-style: none; display: flex; flex-direction: column; gap: 8px; width: 290px; }\n.tsg .tasks li { display: grid; gap: 1px; }\n.tsg .tasks b { font-family: var(--font-display); font-weight: 500; font-size: 14px; line-height: 1.2; }\n.tsg .tasks span { font-family: var(--font-mono); font-size: 11px; line-height: 1.3; opacity: .75; }\n.tsg .tasks i { display: block; height: 3px; margin-top: 3px; background: linear-gradient(90deg, var(--c) var(--p), var(--rule) var(--p)); }\n.tsg .ticker { position: absolute; top: 0; left: 0; right: 0; height: 32px; display: flex; align-items: center; gap: 10px; padding: 0 12px; background: #1b1a17; color: #f5f0e4; border-bottom: 1px solid rgba(245,240,228,.14); overflow: hidden; font-family: var(--font-mono); font-size: 12px; white-space: nowrap; --tick-plus: #eac54f; --tick-minus: #ec8e9a; }\n.tsg .ticker-label { font-family: var(--font-display); font-weight: 600; font-size: 15px; flex: none; }\n.tsg .ticker-items { display: flex; gap: 22px; overflow: hidden; mask-image: linear-gradient(90deg, #000 85%, transparent); }\n.tsg .tick-item { flex: none; animation: tick-in .4s cubic-bezier(.2,.9,.1,1); }\n.tsg .tick-item b { font-weight: 500; }\n@keyframes tick-in { from { transform: translateX(-24px); opacity: 0; } }\n.tsg .unlock { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(340px, calc(100% - 32px)); background: var(--paper-raised); color: var(--ink); border-top: 8px solid var(--card-tone, var(--red)); padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px; box-shadow: 0 12px 40px rgba(27,26,23,.28); animation: card-in .45s cubic-bezier(.2,.9,.1,1); z-index: 3; }\n.tsg .unlock[hidden] { display: none; }\n.tsg .unlock canvas { width: 100%; height: auto; aspect-ratio: 280 / 96; display: block; position: static; }\n.tsg .card-kicker { font-family: var(--font-mono); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-muted); }\n.tsg .card-title { font-size: 22px; line-height: 1.1; }\n.tsg .card-body { font-size: 15px; line-height: 1.4; }\n.tsg .card-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }\n.tsg .card-actions button { font-family: var(--font-mono); font-size: 12px; border: 1px solid var(--ink); background: transparent; color: var(--ink); padding: 8px 12px; min-height: 36px; cursor: pointer; }\n.tsg .card-actions button.primary { background: var(--ink); color: var(--paper-raised); }\n@keyframes card-in { from { transform: translate(-50%, -46%) scale(.96); opacity: 0; } }\n.tsg .chips-label { font-family: var(--font-mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-muted); align-self: center; margin-right: 4px; }\n.tsg .stage[data-view=\"studio\"] .hud--br { display: none; }\n.tsg .stage[data-view=\"studio\"] #gl { cursor: move; }\n@media (max-width: 720px) {\n  .tsg .hud--tr, .tsg .stage[data-view=\"studio\"] .hud--tr { top: 132px; }\n\n}\n@media (prefers-reduced-motion: reduce) { .tsg .tick-item, .tsg .unlock { animation: none; } \n}\n\n/* On the website: the game fills its overlay. */\n.tsg[data-host=\"site\"] { display: flex; flex-direction: column; height: 100%; background: var(--paper); }\n.tsg[data-host=\"site\"] .stage { flex: 1; aspect-ratio: auto; max-height: none; min-height: 0; height: auto; }\n.tsg[data-host=\"site\"] .chips { flex-wrap: nowrap; overflow-x: auto; padding: 6px 12px; scrollbar-width: none; }\n.tsg[data-host=\"site\"] .chips + .chips { padding-top: 0; }\n.tsg[data-host=\"site\"] .chips button { flex: none; }\n.tsg[data-host=\"site\"] .stage-note { display: none; }\n\n.tsg:lang(hy) .stat dt, .tsg:lang(hy) .toast small, .tsg:lang(hy) .card-kicker, .tsg:lang(hy) .chips-label { text-transform: none; letter-spacing: .02em; }\n" + `

/* ── The game: the task panel, menus on cards ─────────── */
.tsg .tasks { display: flex; flex-direction: column; gap: 10px; width: 312px; padding: 10px 12px; }
.tsg .task { display: grid; grid-template-columns: 1fr auto; column-gap: 10px; row-gap: 1px; align-items: center; }
.tsg .task > b { grid-column: 1; font-family: var(--font-display); font-weight: 500; font-size: 14px; line-height: 1.2; }
.tsg .task > span { grid-column: 1; font-family: var(--font-mono); font-size: 11px; line-height: 1.3; opacity: .75; }
.tsg .task > i { grid-column: 1 / -1; display: block; height: 3px; margin-top: 4px; background: linear-gradient(90deg, var(--c, var(--red)) var(--p, 0%), var(--rule) var(--p, 0%)); }
.tsg .task-acts { grid-column: 2; grid-row: 1 / span 2; display: flex; gap: 4px; }
.tsg .task-acts--row { grid-column: 1 / -1; grid-row: auto; margin-top: 4px; }
.tsg .task-acts button { font-family: var(--font-mono); font-size: 12px; line-height: 1.2; border: 1px solid var(--hud-ink); background: transparent; color: var(--hud-ink); padding: 5px 9px; min-height: 30px; min-width: 32px; cursor: pointer; }
.tsg .task-acts--row button { flex: 1; }
.tsg .task-acts button.primary { background: var(--hud-ink); color: var(--hud); }
.tsg .task-acts button:disabled { opacity: .32; cursor: default; }
.tsg .task-acts button:not(:disabled):hover { background: var(--hud-ink); color: var(--hud); }
.tsg #hud-money.neg { color: var(--red); }
.tsg .panel-toggle { display: none; }
.tsg .card-body p + p { margin-top: 6px; }
.tsg .unlock { overscroll-behavior: contain; }
.tsg .unlock .card-actions { position: sticky; bottom: -16px; margin: 4px -16px -16px; padding: 8px 16px 16px; background: var(--paper-raised); box-shadow: 0 16px 0 var(--paper-raised), 0 -10px 12px -8px rgba(27,26,23,.12); }
.tsg .card-body b { font-family: var(--font-mono); font-size: 11px; font-weight: 500; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-muted); }
.tsg:lang(hy) .card-body b { text-transform: none; letter-spacing: .02em; }
.tsg .speeds .sound { display: grid; place-items: center; min-width: 38px; }
.tsg .sound .x, .tsg .sound[data-on="off"] .w { display: none; }
.tsg .sound[data-on="off"] .x { display: inline; }
.tsg .speeds button.sound[aria-pressed="true"] { background: var(--hud); color: var(--hud-ink); }
.tsg .unlock { max-height: calc(100% - 48px); overflow-y: auto; }
.tsg .unlock canvas[hidden] { display: none; }
.tsg .card-actions button:disabled { opacity: .4; cursor: default; }
.tsg .card-actions.menu { flex-direction: column; }
.tsg .card-actions.menu button { display: grid; gap: 2px; text-align: left; font-family: var(--font-display); font-size: 15px; font-weight: 500; padding: 8px 12px; }
.tsg .card-actions.menu button small { font-family: var(--font-mono); font-size: 11px; font-weight: 400; opacity: .75; }
.tsg .card-actions.menu button:not(:disabled):hover { background: var(--ink); color: var(--paper-raised); }
.tsg .card-actions button small { display: block; font-family: var(--font-mono); font-size: 11px; opacity: .75; }
@media (max-width: 720px) {
  .tsg .panel-toggle { display: block; }
  .tsg .tasks { display: none; width: min(312px, calc(100vw - 48px)); max-height: calc(72vh - 140px); overflow-y: auto; }
  .tsg .stage[data-panel="open"] .tasks { display: flex; }
  .tsg .stage[data-panel="open"] .hud--tr, .tsg .stage[data-panel="open"] .hud--bl { display: none; }
}
/* The pavilion map: the race beside the map (under it on phones). */
.tsg .atlas { position: absolute; top: 44px; right: 12px; bottom: 12px; width: 300px; z-index: 2; display: flex; flex-direction: column; background: var(--paper-raised); color: var(--ink); box-shadow: 0 8px 28px rgba(27,26,23,.18); }
.tsg .atlas[hidden] { display: none; }
.tsg .atlas header { display: flex; align-items: center; justify-content: space-between; padding: 10px 8px 0 14px; }
.tsg .atlas header b { font-family: var(--font-display); font-weight: 500; font-size: 20px; }
.tsg .atlas header button { border: 0; background: none; color: var(--ink); font-size: 22px; line-height: 1; width: 36px; height: 36px; cursor: pointer; }
.tsg .atlas > p { padding: 2px 14px 8px; font-size: 13px; line-height: 1.35; color: var(--ink-muted); }
.tsg .atlas-tabs { display: flex; gap: 2px; padding: 0 10px 8px; border-bottom: 1px solid var(--rule); }
.tsg .atlas-tabs button { flex: 1; font-family: var(--font-mono); font-size: 11px; border: 0; background: var(--paper-sunk); color: var(--ink); padding: 6px 4px; min-height: 32px; cursor: pointer; }
.tsg .atlas-tabs button[aria-pressed="true"] { background: var(--ink); color: var(--paper-raised); }
.tsg .atlas ol { list-style: none; margin: 0; padding: 4px 0; overflow-y: auto; overscroll-behavior: contain; flex: 1; }
.tsg .atlas li > button, .tsg .atlas li.us { width: 100%; display: grid; grid-template-columns: 30px 12px 1fr auto; gap: 8px; align-items: center; padding: 5px 14px; border: 0; background: none; color: var(--ink); text-align: left; cursor: pointer; font: inherit; }
.tsg .atlas li > button:hover, .tsg .atlas li > button:focus-visible { background: var(--paper-sunk); }
.tsg .atlas .n { font-family: var(--font-mono); font-size: 12px; color: var(--ink-muted); text-align: right; }
.tsg .atlas li i { width: 12px; height: 12px; border-radius: 50%; background: var(--c); }
.tsg .atlas li b { font-family: var(--font-display); font-weight: 500; font-size: 15px; line-height: 1.2; }
.tsg .atlas li small { font-family: var(--font-mono); font-size: 10px; letter-spacing: .04em; text-transform: uppercase; color: var(--ink-muted); }
.tsg .atlas li.us { background: var(--red); color: #fffcf5; cursor: default; }
.tsg .atlas li.us .n { color: inherit; } .tsg .atlas li.us i { background: #fffcf5; border-radius: 2px; }
.tsg .stage[data-atlas="on"] .hud--tr, .tsg .stage[data-atlas="on"] .hud--br, .tsg .stage[data-atlas="on"] .tasks, .tsg .stage[data-atlas="on"] .panel-toggle { display: none !important; }
.tsg:lang(hy) .atlas li small { text-transform: none; }
@media (max-width: 720px) {
  .tsg .atlas { top: auto; left: 0; right: 0; bottom: 0; width: auto; height: 40%; }
  .tsg .atlas > p { display: none; }
  .tsg .stage[data-atlas="on"] .hud--bl, .tsg .stage[data-atlas="on"] .tasks { display: none; }
}

/* The rivalry (rivals.js): the spec card, the debate, the dinner. */
.tsg .atlas header small { display: block; font-family: var(--font-mono); font-size: 11px; color: var(--ink-muted); }
.tsg .atlas li > button > i { box-shadow: inset 0 0 0 2px var(--c); background: transparent; }
.tsg .atlas li > button.met > i { background: var(--c); }
.tsg .card-extra[hidden] { display: none; }
.tsg .spec { display: grid; gap: 8px; padding: 8px 0 2px; border-top: 1px solid var(--rule); border-bottom: 1px solid var(--rule); }
.tsg .spec-school { font-size: 15px; line-height: 1.3; font-style: italic; }
.tsg .spec-school b, .tsg .spec-facts dt, .tsg .spec-stats dt, .tsg .rel-now { font-family: var(--font-mono); font-size: 11px; font-weight: 500; font-style: normal; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-muted); }
.tsg .spec-stats { display: grid; grid-template-columns: auto 1fr auto 1fr; gap: 2px 10px; align-items: baseline; margin: 0; }
.tsg .spec-stats dd, .tsg .spec-facts dd { margin: 0; }
.tsg .spec-stats dd { font-size: 13px; letter-spacing: 1px; color: var(--ink); white-space: nowrap; }
.tsg .spec-stats.mini { grid-template-columns: repeat(4, auto 1fr); gap: 0 6px; }
.tsg .spec-stats.mini dt { font-size: 9px; letter-spacing: .04em; }
.tsg .spec-stats.mini dd { font-size: 10px; letter-spacing: 0; }
.tsg .spec-facts { display: grid; grid-template-columns: auto 1fr; gap: 2px 10px; align-items: baseline; margin: 0; font-size: 14px; line-height: 1.3; }
.tsg .rel-wrap { display: grid; gap: 3px; }
.tsg .rel { display: grid; grid-template-columns: auto 1fr auto; gap: 8px; align-items: center; font-family: var(--font-mono); font-size: 10px; color: var(--ink-muted); }
.tsg .rel i { position: relative; height: 6px; background: linear-gradient(90deg, #1f2b48, var(--rule) 50%, #eac54f); }
.tsg .rel i b { position: absolute; top: -4px; left: var(--x); width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: var(--card-tone, var(--red)); border: 2px solid var(--paper-raised); box-shadow: 0 0 0 1px var(--ink); }
.tsg:lang(hy) .spec-school b, .tsg:lang(hy) .spec-facts dt, .tsg:lang(hy) .spec-stats dt, .tsg:lang(hy) .rel-now { text-transform: none; letter-spacing: .02em; }

.tsg .debate { position: absolute; right: 12px; bottom: 12px; width: min(440px, calc(100% - 24px)); z-index: 2; background: var(--paper-raised); color: var(--ink); border-top: 6px solid var(--c, var(--red)); box-shadow: 0 10px 32px rgba(27,26,23,.24); padding: 10px 14px 14px; display: flex; flex-direction: column; gap: 6px; animation: card-in-r .4s cubic-bezier(.2,.9,.1,1); }
@keyframes card-in-r { from { transform: translateY(12px); opacity: 0; } }
.tsg .debate[hidden] { display: none; }
.tsg .debate > * { flex-shrink: 0; }
.tsg .debate header { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
.tsg .debate header small { display: block; font-family: var(--font-mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-muted); }
.tsg .debate header b { font-family: var(--font-display); font-weight: 500; font-size: 18px; line-height: 1.15; }
.tsg .debate-rounds { display: flex; gap: 4px; list-style: none; margin: 4px 0 0; padding: 0; }
.tsg .debate-rounds li { width: 12px; height: 12px; border: 1.5px solid var(--ink); border-radius: 50%; }
.tsg .debate-rounds li.now { background: var(--rule); }
.tsg .debate-rounds li.won { background: var(--red); border-color: var(--red); }
.tsg .debate-rounds li.lost { background: var(--c, var(--ink)); }
.tsg .debate-claim { font-family: var(--font-text); font-size: 18px; line-height: 1.3; }
.tsg .debate-claim[hidden] { display: none; }
.tsg .debate-meter { display: grid; grid-template-columns: auto 1fr auto; gap: 8px; align-items: center; font-family: var(--font-mono); font-size: 11px; }
.tsg .debate-meter .us { color: var(--red); font-weight: 600; }
.tsg .debate-meter i { position: relative; height: 10px; background: linear-gradient(90deg, var(--red) 0 50%, var(--c, var(--ink)) 50% 100%); opacity: .9; }
.tsg .debate-meter i b { position: absolute; top: -5px; bottom: -5px; left: var(--x, 50%); width: 4px; margin-left: -2px; background: var(--ink); transition: left .9s cubic-bezier(.2,.9,.1,1); }
.tsg .debate-react { font-size: 14px; line-height: 1.35; color: var(--ink-muted); min-height: 1.35em; }
.tsg .debate-hand { display: grid; grid-template-columns: repeat(auto-fill, minmax(124px, 1fr)); gap: 6px; margin-top: 2px; }
.tsg .debate-hand button { display: grid; gap: 2px; text-align: left; border: 1px solid var(--ink); background: transparent; color: var(--ink); padding: 7px 9px; min-height: 44px; cursor: pointer; font: inherit; }
.tsg .debate-hand button b { font-family: var(--font-display); font-weight: 500; font-size: 15px; line-height: 1.15; }
.tsg .debate-hand button small { font-family: var(--font-mono); font-size: 10px; line-height: 1.25; opacity: .75; }
.tsg .debate-hand button:not(:disabled):hover { background: var(--ink); color: var(--paper-raised); }
.tsg .debate-hand button:disabled { opacity: .3; cursor: default; }
.tsg .debate-hand button.primary { background: var(--ink); color: var(--paper-raised); grid-column: 1 / -1; font-family: var(--font-mono); font-size: 12px; align-items: center; justify-items: center; }
.tsg .debate-timer { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--c, var(--red)); transform-origin: left; }
@keyframes debate-timer { from { transform: scaleX(1); } to { transform: scaleX(0); } }
.tsg .stage[data-debate="on"] .hud--br { display: none; }
.tsg:lang(hy) .debate header small { text-transform: none; letter-spacing: .02em; }

.tsg .seating { display: grid; gap: 6px; }
.tsg .seat-hint { font-size: 13px; line-height: 1.35; color: var(--ink-muted); }
.tsg .seat-board { position: relative; height: 216px; }
.tsg .seat-table { position: absolute; left: 50%; top: 50%; width: 92px; height: 92px; margin: -46px 0 0 -46px; border-radius: 50%; background: var(--paper-sunk); border: 1px solid var(--rule); }
.tsg .seat { position: absolute; transform: translate(-50%, -50%); width: 100px; display: grid; justify-items: center; gap: 3px; border: 0; background: none; color: var(--ink); cursor: pointer; padding: 2px; font: inherit; }
.tsg .seat i { width: 22px; height: 22px; border-radius: 50%; background: var(--c); border: 2px solid var(--paper-raised); box-shadow: 0 0 0 1px var(--ink); }
.tsg .seat span { font-family: var(--font-mono); font-size: 10.5px; line-height: 1.2; text-align: center; }
.tsg .seat[aria-pressed="true"] i { box-shadow: 0 0 0 3px var(--ink); transform: scale(1.15); }
.tsg .seat[aria-pressed="true"] span { font-weight: 600; }
.tsg .seat-sum { font-family: var(--font-mono); font-size: 11px; letter-spacing: .04em; }
.tsg .seat-pairs { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; font-size: 13px; line-height: 1.3; }
.tsg .seat-pairs li::before { content: ''; display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; background: var(--rule); }
.tsg .seat-pairs li.spark::before { background: var(--red); }
.tsg .seat-pairs li.honour::before { background: var(--yellow); }
.tsg .seat-pairs li.shop::before { background: var(--turquoise); }
.tsg .seat-pairs li.huddle::before { background: var(--ink); }
@media (max-width: 720px) {
  .tsg .debate { left: 0; right: 0; bottom: 0; width: auto; max-height: 62%; overflow-y: auto; padding: 8px 12px 12px; }
  .tsg .debate-claim { font-size: 16px; }
  .tsg .debate-hand { grid-template-columns: 1fr 1fr; }
  .tsg .spec-stats.mini { grid-template-columns: repeat(2, auto 1fr); }
  .tsg .stage[data-debate="on"] .hud--bl, .tsg .stage[data-debate="on"] .tasks { display: none; }
}
@media (prefers-reduced-motion: reduce) { .tsg .debate { animation: none; } .tsg .debate-meter i b { transition: none; } }

/* ── Splash, loading and How to play ─────────────────── */
.tsg .splash { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; padding: 24px 16px; background: #1b1a17; color: #f5f0e4; transition: background .9s ease, opacity .6s ease; }
.tsg .splash[data-state="ready"] { background: radial-gradient(ellipse 62% 58% at 50% 48%, rgba(27,26,23,.86), rgba(27,26,23,.62) 55%, rgba(27,26,23,.18)); }
.tsg .splash[data-state="gone"] { opacity: 0; pointer-events: none; }
.tsg .splash-in { display: grid; justify-items: center; gap: 14px; text-align: center; max-width: 440px; }
.tsg .splash-mark { display: grid; grid-template-columns: repeat(3, 22px); gap: 3px; margin-bottom: 6px; }
.tsg .splash-mark i { width: 22px; height: 22px; box-shadow: 0 2px 0 rgba(0,0,0,.35); animation: tsg-drop .5s cubic-bezier(.3,1.5,.5,1) both; }
.tsg .splash[data-state="loading"] .splash-mark i { animation: tsg-drop .5s cubic-bezier(.3,1.5,.5,1) both, tsg-breathe 2.4s ease-in-out 1s infinite; }
@keyframes tsg-drop { from { transform: translateY(-26px) rotate(-8deg); opacity: 0; } }
@keyframes tsg-breathe { 50% { transform: translateY(-3px); } }
.tsg .splash-title { margin: 0; font-family: var(--font-display); font-weight: 600; font-size: clamp(30px, 6vw, 44px); letter-spacing: .22em; text-transform: uppercase; line-height: 1; padding-left: .22em; }
.tsg .splash-sub { margin: 0; font-family: var(--font-text); font-size: 17px; line-height: 1.4; color: rgba(245,240,228,.86); text-wrap: balance; }
.tsg .splash-load { display: grid; justify-items: center; gap: 8px; height: 52px; align-content: center; }
.tsg .splash-bar { width: 220px; height: 3px; background: rgba(245,240,228,.16); overflow: hidden; }
.tsg .splash-bar i { display: block; height: 100%; width: 100%; background: #eac54f; transform-origin: left; transform: scaleX(0); transition: transform .35s ease-out; }
.tsg .splash-step { margin: 0; font-family: var(--font-mono); font-size: 12px; letter-spacing: .06em; color: rgba(245,240,228,.7); min-height: 1.4em; }
.tsg .splash-acts { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; height: 52px; align-items: center; }
.tsg .splash-acts[hidden] { display: none; }
.tsg .splash-load[hidden] { display: none; }
.tsg .splash-acts button, .tsg .howto-nav button { font-family: var(--font-mono); font-size: 13px; letter-spacing: .04em; padding: 11px 20px; border: 1px solid #f5f0e4; background: transparent; color: #f5f0e4; cursor: pointer; }
.tsg .splash-acts button.primary { background: #f5f0e4; color: #1b1a17; min-width: 150px; font-weight: 600; }
.tsg .splash-acts button:hover { background: rgba(245,240,228,.14); }
.tsg .splash-acts button.primary:hover { background: #eac54f; border-color: #eac54f; }
.tsg .splash-acts button:focus-visible, .tsg .howto button:focus-visible, .tsg .home-pin:focus-visible { outline: 2px solid #eac54f; outline-offset: 3px; }
.tsg .splash-foot { position: absolute; left: 0; right: 0; bottom: 14px; margin: 0; font-family: var(--font-mono); font-size: 11px; letter-spacing: .06em; color: rgba(245,240,228,.5); text-align: center; }
.tsg .howto { position: absolute; inset: 0; z-index: 40; display: grid; place-items: center; padding: 16px; background: rgba(27,26,23,.6); }
.tsg .howto[hidden] { display: none; }
.tsg .howto-card { width: min(560px, 100%); max-height: 100%; overflow: auto; background: var(--paper-raised); color: var(--ink); border-top: 6px solid var(--red); box-shadow: 0 18px 50px rgba(0,0,0,.4); }
.tsg .howto-art { display: block; width: 100%; height: auto; aspect-ratio: 280 / 120; background: var(--paper-sunk); }
.tsg .howto-art svg { display: block; width: 100%; height: 100%; }
.tsg .howto-text { padding: 16px 22px 4px; }
.tsg .howto-kicker { margin: 0 0 4px; font-family: var(--font-mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-muted); }
.tsg .howto-title { margin: 0 0 8px; font-family: var(--font-display); font-weight: 600; font-size: 22px; line-height: 1.15; }
.tsg .howto-body { margin: 0; font-family: var(--font-text); font-size: 16px; line-height: 1.45; min-height: 4.4em; }
.tsg .howto-nav { display: flex; align-items: center; gap: 10px; padding: 14px 22px 18px; }
.tsg .howto-dots { display: flex; gap: 6px; }
.tsg .howto-dots i { width: 8px; height: 8px; border-radius: 50%; background: var(--rule); }
.tsg .howto-dots i[aria-current="true"] { background: var(--ink); }
.tsg .howto-nav button { border-color: var(--ink); color: var(--ink); padding: 9px 16px; }
.tsg .howto-nav button.primary { background: var(--ink); color: var(--paper-raised); }
.tsg .howto-nav button[hidden] { display: none; }
.tsg .howto-skip { border: 0 !important; text-decoration: underline; padding: 9px 4px !important; white-space: nowrap; margin-right: auto; }
/* Until Play: the city drifts behind the splash; the HUD waits. */
.tsg[data-phase="splash"] .hud, .tsg[data-phase="splash"] .ticker, .tsg[data-phase="splash"] .unlock,
.tsg[data-phase="splash"] .chips, .tsg[data-phase="splash"] .home-pin, .tsg[data-phase="splash"] .atlas { visibility: hidden; opacity: 0; }
.tsg .hud, .tsg .ticker, .tsg .chips { transition: opacity .6s ease .2s; }
.tsg[data-phase="intro"] .unlock { visibility: hidden; opacity: 0; }
.tsg .unlock { transition: opacity .35s ease; }
/* The way home: a pill at the edge of the view when the Armenian Pavilion is off screen. */
.tsg .home-pin { position: absolute; left: 0; top: 0; z-index: 4; display: flex; align-items: center; gap: 6px; padding: 6px 10px 6px 6px; border: 0; border-radius: 999px; background: #1b1a17; color: #f5f0e4; font-family: var(--font-display); font-weight: 500; font-size: 13px; white-space: nowrap; cursor: pointer; box-shadow: 0 3px 10px rgba(0,0,0,.3); will-change: transform; }
.tsg .home-pin[hidden] { display: none; }
.tsg .home-pin b { display: grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; background: #bf3b2f; font-size: 13px; line-height: 1; }
.tsg .home-pin:hover { background: #2d2b26; }
/* The battle of wits: a conversation in front of a paper-cutout scene of their work. */
.tsg .duel { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; padding: 16px; background: rgba(27,26,23,.5); }
.tsg .duel[hidden] { display: none; }
.tsg .duel-card { position: relative; width: min(640px, 100%); max-height: 100%; overflow: auto; display: flex; flex-direction: column; gap: 10px; background: var(--paper-raised); color: var(--ink); border-top: 6px solid var(--them, var(--red)); box-shadow: 0 18px 50px rgba(0,0,0,.35); padding: 0 16px 16px; }
.tsg .duel-card > * { flex-shrink: 0; }
.tsg .duel-scene { position: relative; margin: 0 -16px; aspect-ratio: 320 / 180; background: var(--paper-sunk); overflow: hidden; container-type: inline-size; }
.tsg .duel-crowd { position: absolute; inset: 0; pointer-events: none; }
.tsg .vis { position: absolute; font-size: clamp(12px, 2.6cqw, 24px); width: 1.6em; height: 2.9em; transform: translateX(-50%); pointer-events: auto; transition: opacity .7s ease, transform .7s ease; }
.tsg .vis.back { transform: translateX(-50%) scale(.86); transform-origin: 50% 100%; }
.tsg .vis i { position: absolute; left: 0; bottom: 0; width: 1.6em; height: 1.75em; border-radius: .8em .8em .3em .3em; background: #d9d0bf; border: .12em solid #fffcf5; box-shadow: 0 .1em .2em rgba(27,26,23,.35); box-sizing: border-box; transition: background .5s ease; }
.tsg .vis i::before { content: ""; position: absolute; left: 50%; top: -1.05em; width: 1.05em; height: 1.05em; margin-left: -.525em; border-radius: 50%; background: var(--skin, #e9c6a2); border: .12em solid #fffcf5; box-sizing: border-box; }
.tsg .vis[data-lean="ours"] i { background: var(--red); }
.tsg .vis[data-lean="theirs"] i { background: var(--them, var(--blue)); }
.tsg .vis[data-lean="gone"] { opacity: 0; transform: translate(-50%, .6em); }
.tsg .vis::after { content: ""; position: absolute; z-index: 1; box-sizing: border-box; }
.tsg .vis[data-type="tourist"]::after { left: 50%; bottom: 2.5em; width: 1.75em; height: .42em; margin-left: -.875em; border-radius: 50%; background: #eac54f; border: .08em solid #fffcf5; }
.tsg .vis[data-type="influencer"]::after { left: 1.3em; bottom: 2.3em; width: .42em; height: .66em; border-radius: .08em; background: #1b1a17; border: .08em solid #fffcf5; }
.tsg .vis[data-type="critic"]::after { left: 1.15em; bottom: .45em; width: .6em; height: .75em; background: #fffcf5; border: .08em solid #1b1a17; }
.tsg .vis[data-type="student"]::after { left: -.32em; bottom: .5em; width: .58em; height: .95em; border-radius: .15em; background: #4aaab0; border: .08em solid #fffcf5; }
.tsg .vis[data-type="collector"]::after { left: 50%; bottom: 2.2em; width: .9em; height: .24em; margin-left: -.45em; border-radius: .1em; background: #1b1a17; }
.tsg .vis[data-type="curator"]::after { left: 50%; bottom: .55em; width: .46em; height: .56em; margin-left: -.23em; background: #fffcf5; border: .07em solid #1b1a17; box-shadow: 0 -.5em 0 -.17em #1b1a17; }
.tsg .vis .bub { position: absolute; left: 50%; bottom: 3.05em; z-index: 3; display: grid; place-items: center; min-width: 1.55em; height: 1.55em; padding: 0 .25em; border-radius: .8em; background: #fffcf5; color: var(--red); font: 600 1em/1 var(--font-mono); font-style: normal; box-shadow: 0 .1em .25em rgba(27,26,23,.35); opacity: 0; transform: translate(-50%, .3em) scale(.6); pointer-events: none; }
.tsg .vis .bub::after { content: ""; position: absolute; left: 30%; bottom: -.32em; width: .38em; height: .38em; border-radius: 50%; background: #fffcf5; }
.tsg .vis .bub[data-tone="theirs"] { color: var(--them, var(--blue)); }
.tsg .vis .bub[data-tone="gone"] { color: #5a544a; }
.tsg .vis.pop .bub { animation: tsg-bub 1.7s ease forwards; }
@keyframes tsg-bub { 0% { opacity: 0; transform: translate(-50%, .3em) scale(.6); } 14% { opacity: 1; transform: translate(-50%, 0) scale(1.12); } 24% { transform: translate(-50%, 0) scale(1); } 78% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -.4em) scale(1); } }
.tsg .duel-tell[data-kind="hint"], .tsg .duel-tell[data-kind="restless"] { font-style: normal; border-left-color: var(--rule); }
.tsg .duel-art, .tsg .duel-art svg { display: block; width: 100%; height: 100%; }
.tsg .duel-figs { position: absolute; inset: auto 0 0 0; height: 0; }
.tsg .duel-fig { position: absolute; bottom: 8px; display: grid; justify-items: center; gap: 3px; }
.tsg .duel-fig.us { left: 14px; } .tsg .duel-fig.them { right: 14px; }
.tsg .duel-fig i { width: 22px; height: 34px; border-radius: 11px 11px 4px 4px; background: var(--red); border: 2px solid #fffcf5; box-shadow: 0 2px 3px rgba(27,26,23,.35); position: relative; transform-origin: 50% 100%; transition: transform .2s ease; }
.tsg .duel-fig i::before { content: ""; position: absolute; left: 50%; top: -17px; width: 15px; height: 15px; margin-left: -9.5px; border-radius: 50%; background: #e9c6a2; border: 2px solid #fffcf5; }
.tsg .duel-fig.them i { background: var(--them, var(--blue)); }
.tsg .duel-fig b { font-family: var(--font-mono); font-size: 10px; font-weight: 500; padding: 2px 6px; background: #fffcf5; color: #1b1a17; box-shadow: 0 1px 2px rgba(27,26,23,.3); white-space: nowrap; max-width: 40vw; overflow: hidden; text-overflow: ellipsis; }
.tsg .duel-fig.speaking i { animation: tsg-talk .36s ease-in-out infinite alternate; }
@keyframes tsg-talk { from { transform: translateY(0) scaleY(1); } to { transform: translateY(-3px) scaleY(1.04); } }
.tsg .duel-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
.tsg .duel-head small { display: block; font-family: var(--font-mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-muted); }
.tsg .duel-head b { font-family: var(--font-display); font-weight: 500; font-size: 20px; line-height: 1.15; }
.tsg .duel-beats { display: flex; gap: 4px; list-style: none; margin: 4px 0 0; padding: 0; }
.tsg .duel-beats li { width: 10px; height: 10px; border: 1.5px solid var(--ink); border-radius: 50%; }
.tsg .duel-beats li[data-s="now"] { background: var(--rule); }
.tsg .duel-beats li[data-s="done"] { background: var(--ink); }
.tsg .duel-meters { display: grid; gap: 6px; }
.tsg .duel-m { display: grid; grid-template-columns: 5.5em 1fr 5.5em; gap: 8px; align-items: center; font-family: var(--font-mono); font-size: 10px; color: var(--ink-muted); }
.tsg .duel-m .r { text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tsg .duel-m i { position: relative; height: 8px; background: var(--paper-sunk); box-shadow: inset 0 0 0 1px var(--rule); }
.tsg .duel-m b { position: absolute; top: 0; bottom: 0; left: 0; transition: left .9s cubic-bezier(.2,.9,.1,1), width .9s cubic-bezier(.2,.9,.1,1); }
.tsg .duel-m.rapport i::after { content: ""; position: absolute; left: 50%; top: -3px; bottom: -3px; width: 1.5px; background: var(--ink); }
.tsg .duel-m.rapport b { background: var(--blue); }
.tsg .duel-m.rapport[data-v="warm"] b { background: #e0a33a; }
.tsg .duel-m.room i { display: flex; overflow: hidden; }
.tsg .duel-m.room b { position: static; flex: none; height: 100%; transition: width .6s cubic-bezier(.2,.9,.1,1); }
.tsg .duel-m.room b.us { background: var(--red); } .tsg .duel-m.room b.open { background: var(--paper-sunk); } .tsg .duel-m.room b.them { background: var(--them, var(--blue)); margin-left: auto; }
.tsg .duel-m.room .r { color: var(--ink); }
.tsg .duel-m.room .l { color: var(--red); font-weight: 600; }
.tsg .duel.now .duel-m b { transition: none; }
.tsg .duel-talk { display: grid; gap: 8px; min-height: 6.5em; }
.tsg .duel-talk p { margin: 0; }
.tsg .duel-talk p[hidden] { display: none; }
.tsg .duel-they { font-family: var(--font-text); font-size: 18px; line-height: 1.3; }
.tsg .duel-tell { font-size: 13px; font-style: italic; color: var(--ink-muted); padding-left: 10px; border-left: 3px solid #e0a33a; }
.tsg .duel-us { justify-self: end; max-width: 88%; font-size: 15px; line-height: 1.35; padding: 7px 10px; background: var(--red); color: #fffcf5; }
.tsg .duel-react { font-family: var(--font-text); font-size: 16px; line-height: 1.3; padding-left: 10px; border-left: 3px solid var(--them, var(--blue)); }
.tsg .duel-react[data-fx~="room"] { border-left-color: var(--red); }
.tsg .duel-hand { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; min-height: 44px; }
.tsg .duel-r { position: relative; overflow: hidden; display: grid; gap: 3px; align-content: start; text-align: left; border: 1px solid var(--ink); background: transparent; color: var(--ink); padding: 8px 10px 10px; min-height: 52px; cursor: pointer; font: inherit; font-size: 14px; line-height: 1.3; }
.tsg .duel-r small { font-family: var(--font-mono); font-size: 10px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-muted); }
.tsg .duel-r:not(:disabled):hover, .tsg .duel-r:focus-visible { background: var(--ink); color: var(--paper-raised); }
.tsg .duel-r:not(:disabled):hover small, .tsg .duel-r:focus-visible small { color: inherit; opacity: .75; }
.tsg .duel-r:disabled { opacity: .3; cursor: default; }
.tsg .duel-r.press { grid-column: 1 / -1; border: 1.5px dashed #e0a33a; background: rgba(224,163,58,.12); }
.tsg .duel-r.press small { color: #b07818; }
.tsg .duel-go { grid-column: 1 / -1; min-height: 44px; border: 0; background: var(--ink); color: var(--paper-raised); font-family: var(--font-mono); font-size: 12px; cursor: pointer; }
.tsg .duel-fx { grid-column: 1 / -1; list-style: none; margin: 0 0 4px; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
.tsg .duel-fx li { font-family: var(--font-mono); font-size: 11px; padding: 3px 8px; background: var(--paper-sunk); }
.tsg:lang(hy) .duel-head small, .tsg:lang(hy) .duel-r small { text-transform: none; letter-spacing: .02em; }
@media (min-width: 900px) {
  .tsg .duel-card { width: min(1080px, 100%); display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); grid-template-rows: auto auto 1fr auto; column-gap: 22px; row-gap: 10px; padding: 0 22px 0 0; }
  .tsg .duel-scene { grid-row: 1 / -1; margin: 0; aspect-ratio: auto; height: 100%; min-height: 400px; }
  .tsg .duel-head { padding-top: 18px; } .tsg .duel-hand { padding-bottom: 20px; }
}
@media (max-width: 720px) { .tsg .duel { padding: 0; align-items: end; } .tsg .duel-card { max-height: 100%; padding: 0 12px 12px; gap: 8px; } .tsg .duel-scene { margin: 0 -12px; } .tsg .duel-they { font-size: 16px; } .tsg .duel-react { font-size: 15px; } .tsg .duel-hand { grid-template-columns: 1fr; } .tsg .duel-r { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .tsg .duel-fig.speaking i { animation: none; } @media (max-width: 720px) { .tsg .splash[data-state="ready"] { background: radial-gradient(ellipse 90% 60% at 50% 46%, rgba(27,26,23,.9), rgba(27,26,23,.7) 60%, rgba(27,26,23,.35)); } .tsg .howto-dots { width: 100%; margin-bottom: 4px; } .tsg .howto-nav { flex-wrap: wrap; justify-content: flex-end; } .tsg .splash-sub { font-size: 15px; } .tsg .howto-body { font-size: 15px; } .tsg .howto-text { padding: 14px 16px 2px; } .tsg .howto-nav { padding: 12px 16px 16px; } }
@media (prefers-reduced-motion: reduce) { .tsg .splash-mark i { animation: none !important; } .tsg .splash, .tsg .hud, .tsg .ticker, .tsg .chips { transition: none; } }
`;

const PIGMENTS = ['#bf3b2f', '#2d5287', '#eac54f', '#4aaab0', '#bf3b2f', '#ec8e9a', '#a28670', '#2d5287', '#f5f0e4'];
export const MARKUP = `
  <div class="stage" id="stage">
    <canvas id="gl" tabindex="0" data-t-label="stage.gl"></canvas>
    <canvas id="ui" aria-hidden="true"></canvas>
    <div class="splash" id="splash" data-state="loading">
      <div class="splash-in">
        <span class="splash-mark" aria-hidden="true">${PIGMENTS.map((c, i) => `<i style="background:${c};animation-delay:${(i * 0.07).toFixed(2)}s"></i>`).join('')}</span>
        <h2 class="splash-title">The Studio</h2>
        <p class="splash-sub" data-t="splash.sub"></p>
        <div class="splash-load" id="splash-load"><div class="splash-bar"><i id="splash-bar"></i></div><p class="splash-step" id="splash-step" aria-live="polite"></p></div>
        <div class="splash-acts" id="splash-acts" hidden>
          <button type="button" class="primary" id="splash-play" data-t="splash.play"></button>
          <button type="button" id="splash-how" data-t="splash.how"></button>
        </div>
      </div>
      <p class="splash-foot" data-t="splash.foot"></p>
    </div>
    <div class="howto" id="howto" role="dialog" aria-modal="true" aria-labelledby="howto-title" hidden>
      <div class="howto-card">
        <div class="howto-art" id="howto-art" aria-hidden="true"></div>
        <div class="howto-text"><p class="howto-kicker" id="howto-kicker"></p><h3 class="howto-title" id="howto-title"></h3><p class="howto-body" id="howto-body"></p></div>
        <div class="howto-nav"><span class="howto-dots" id="howto-dots"></span>
          <button type="button" class="howto-skip" id="howto-skip" data-t="howto.skip"></button>
          <button type="button" id="howto-back" data-t="howto.back"></button>
          <button type="button" class="primary" id="howto-next"></button></div>
      </div>
    </div>
    <button type="button" class="home-pin" id="home-pin" hidden><b aria-hidden="true" id="home-pin-arrow">↑</b><span data-t="map.us"></span></button>
    <div class="hud hud--tl">
      <div class="card date"><b class="num" id="hud-date"></b><span class="num" id="hud-clock"></span></div>
      <div class="speeds" role="group" data-t-label="stage.speeds">
        <button type="button" id="sp-0" data-speed="0" aria-pressed="false" data-t-label="stage.pause">❚❚</button>
        <button type="button" id="sp-1" data-speed="1" aria-pressed="true" data-t-label="stage.speed1">1×</button>
        <button type="button" id="sp-2" data-speed="2" aria-pressed="false" data-t-label="stage.speed2">2×</button>
        <button type="button" id="sp-4" data-speed="4" aria-pressed="false" data-t-label="stage.speed4">4×</button>
        <button type="button" id="sound" class="sound" aria-pressed="true" data-t-label="stage.sound"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 8h3l4-3.5v11L6 12H3z" fill="currentColor"/><path class="w" d="M13 7.2a4 4 0 0 1 0 5.6M15.2 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path class="x" d="M13 7.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
        <button type="button" id="panel-toggle" class="panel-toggle" aria-expanded="false" aria-controls="tasks" data-t="stage.panel"></button>
      </div>
      <div class="card tasks" id="tasks" role="group" data-t-label="stage.tasks">
        <div class="task"><b id="tk-walk"></b><span id="tk-walk-sub"></span><div class="task-acts"><button type="button" class="primary" data-act="plan" data-t="act.plan"></button></div><i id="tk-walk-bar"></i></div>
        <div class="task"><b id="tk-cast"></b><span id="tk-cast-sub"></span><div class="task-acts"><button type="button" data-act="cast-" data-t-label="act.castLess">−</button><button type="button" data-act="cast+" data-t-label="act.castMore">+</button></div></div>
        <div class="task"><b data-t="task.materials"></b><span id="tk-mat-sub"></span><div class="task-acts"><button type="button" data-act="order"></button></div><i id="tk-mat-bar"></i></div>
        <div class="task"><b id="tk-stu"></b><span id="tk-stu-sub"></span><div class="task-acts"><button type="button" data-act="stu-" data-t-label="act.stuLess">−2</button><button type="button" data-act="stu+" data-t-label="act.stuMore">+2</button></div></div>
        <div class="task"><b data-t="task.press"></b><span id="tk-pr-sub"></span><div class="task-acts task-acts--row"><button type="button" data-act="press"></button><button type="button" data-act="evening"></button></div></div>
      </div>
    </div>
    <div class="hud hud--tr">
      <dl class="card stat">
        <dt data-t="hud.money"></dt><dd id="hud-money"></dd>
        <dt data-t="hud.rank"></dt><dd id="hud-rank"></dd>
        <dt data-t="hud.rival"></dt><dd id="hud-rival"></dd>
        <dt data-t="hud.heard"></dt><dd id="hud-heard">0</dd>
        <dt data-t="hud.followers"></dt><dd id="hud-followers">0</dd>
        <dt data-t="hud.tony"></dt><dd><span class="meter"><i id="hud-tony" style="width:54%"></i></span><span id="hud-tony-n">54</span></dd>
        <dt data-t="hud.weather"></dt><dd id="hud-weather"></dd>
      </dl>
    </div>
    <div class="ticker" data-t-label="stage.ticker"><span class="ticker-label">€</span><div class="ticker-items" id="ticker-items" aria-live="off"></div></div>
    <div class="unlock" id="card" role="dialog" aria-modal="false" aria-labelledby="card-title" hidden>
      <p class="card-kicker"></p>
      <canvas width="560" height="192" aria-hidden="true"></canvas>
      <h3 class="card-title" id="card-title"></h3>
      <p class="card-body"></p>
      <div class="card-extra" hidden></div>
      <div class="card-actions"></div>
    </div>
    <aside class="atlas" id="atlas" data-t-label="atlas.label" hidden>
      <header><div><b id="atlas-count"></b><small id="atlas-album"></small></div><button type="button" id="atlas-close" data-t-label="atlas.close">×</button></header>
      <p data-t="atlas.hint"></p>
      <div class="atlas-tabs" id="atlas-tabs" role="group">
        <button type="button" data-venue="all" aria-pressed="true" data-t="atlas.all"></button>
        <button type="button" data-venue="g" aria-pressed="false" data-t="atlas.giardini"></button>
        <button type="button" data-venue="a" aria-pressed="false" data-t="atlas.arsenale"></button>
        <button type="button" data-venue="c" aria-pressed="false" data-t="atlas.city"></button>
      </div>
      <ol id="atlas-list"></ol>
    </aside>
    <div class="hud hud--bl" id="toasts" aria-live="polite"></div>
    <div class="hud hud--br"><div class="card minicard"><canvas id="mini" width="330" height="197" data-t-label="stage.mini"></canvas></div></div>
  </div>
  <div class="chips" role="group" data-t-label="stage.scene">
    <button type="button" id="view-city" aria-pressed="true" data-t="stage.city"></button>
    <button type="button" id="view-studio" aria-pressed="false" data-t="stage.studio"></button>
    <span class="sep" aria-hidden="true"></span>
    <button type="button" id="cam-follow" aria-pressed="true" data-t="stage.follow"></button>
    <button type="button" id="cam-free" aria-pressed="false" data-t="stage.free"></button>
    <button type="button" id="cam-island" aria-pressed="false" data-t="stage.island"></button>
    <span class="sep" aria-hidden="true"></span>
    <button type="button" id="atlas-toggle" aria-pressed="false" data-t="stage.atlas"></button>
    <button type="button" id="howto-open" data-t="stage.howto"></button>
    <span class="credit" data-t-html="stage.credit"></span>
  </div>
  <p class="caption stage-note" data-t="stage.note"></p>`;


// ── Splash, loading and How to play ─────────────────────────────────────
// proto.js reports its progress ('tsg:progress' {p, k}) and 'tsg:ready' once the city has rendered behind
// the splash; Play sends 'tsg:play'. The first Play shows How to play (remembered in localStorage).
const SEEN = 'tsg:howto';
// The illustrations: paper cutouts, no words (viewBox 280 × 120).
const PAPER = 'stroke="#fffcf5" stroke-width="2" stroke-linejoin="round"';
const SH = '<filter id="hs" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="1.2" flood-opacity=".25"/></filter>';
const units = (x, y, cols, w = 12, h = 16) => cols.map((c, i) => `<rect x="${x + i * (w + 3)}" y="${y}" width="${w}" height="${h}" fill="${c}" ${PAPER}/>`).join('');
const person = (x, y, c) => `<ellipse cx="${x}" cy="${y + 9}" rx="5" ry="7" fill="${c}" ${PAPER}/><circle cx="${x}" cy="${y}" r="4" fill="#f1c9a5" ${PAPER}/>`;
const ART = [
  // 1. Us: the pavilion in the Arsenale, and the Lion to win
  `<rect width="280" height="120" fill="#4aaab0"/><rect y="78" width="280" height="42" fill="#e8dcc4"/>
   <g filter="url(#hs)"><path d="M58 78V44l42-18 42 18v34z" fill="#a8553a" ${PAPER}/><path d="M50 46l50-24 50 24" fill="none" stroke="#7a3826" stroke-width="7" stroke-linecap="round"/>
   ${[0, 1, 2, 3].map(i => `<path d="M${68 + i * 18} 78v-14a6 6 0 0 1 12 0v14z" fill="#3b2a22"/>`).join('')}
   ${units(64, 32, ['#bf3b2f', '#2d5287', '#eac54f', '#4aaab0', '#ec8e9a'], 10, 6)}
   <circle cx="214" cy="52" r="26" fill="#eac54f" ${PAPER}/><path d="M200 62c2-10 6-16 14-18 2-6 8-8 12-4-2 2-1 5 2 6-3 4-8 4-10 2 0 6 2 10 0 14z" fill="#b8860b"/>
   ${person(112, 84, '#bf3b2f')}${person(126, 86, '#2d5287')}</g>`,
  // 2. The studio: casting units, racks, students
  `<rect width="280" height="120" fill="#e8dcc4"/><rect y="96" width="280" height="24" fill="#d2c3a6"/>
   <g filter="url(#hs)"><rect x="20" y="30" width="96" height="66" fill="#c9b58f" ${PAPER}/>
   ${[0, 1, 2].map(r => units(26, 36 + r * 20, ['#bf3b2f', '#2d5287', '#eac54f', '#4aaab0', '#ec8e9a', '#a28670'].slice(r, r + 5), 13, 14)).join('')}
   <rect x="150" y="70" width="70" height="26" fill="#fffcf5" ${PAPER}/><rect x="158" y="56" width="16" height="20" fill="#bf3b2f" ${PAPER}/><rect x="190" y="60" width="16" height="16" fill="#eac54f" ${PAPER}/>
   <path d="M232 96l10-34h18l6 34z" fill="#f5f0e4" ${PAPER}/>${person(146, 52, '#2d5287')}${person(222, 50, '#4aaab0')}</g>`,
  // 3. A walk: the work carried through the calli, a crowd gathering
  `<rect width="280" height="120" fill="#e8dcc4"/><path d="M0 52h280v22H0z" fill="#4aaab0"/><path d="M118 48h44v30h-44z" fill="#d2c3a6" ${PAPER}/>
   <path d="M14 100 C70 100 90 64 140 64 S220 30 268 26" fill="none" stroke="#bf3b2f" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>
   <g filter="url(#hs)">${units(122, 40, ['#CD212A', '#f5f0e4', '#008C45'], 11, 18)}${person(116, 62, '#2d5287')}${person(168, 60, '#bf3b2f')}
   ${[[220, 30], [236, 38], [250, 28], [228, 18], [256, 44]].map(([x, y], i) => person(x, y, ['#ec8e9a', '#eac54f', '#a28670', '#4aaab0', '#2d5287'][i])).join('')}
   <path d="M196 8h56a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6h-40l-8 7v-7h-8a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z" fill="#fffcf5"/><circle cx="214" cy="19" r="2.5" fill="#1b1a17"/><circle cx="224" cy="19" r="2.5" fill="#1b1a17"/><circle cx="234" cy="19" r="2.5" fill="#1b1a17"/></g>`,
  // 4. Ninety-nine rivals: pavilions all around ours, and a battle of wits
  `<rect width="280" height="120" fill="#d9e6c9"/><g filter="url(#hs)">
   ${[[30, 30, '#2d5287'], [64, 78, '#eac54f'], [214, 26, '#ec8e9a'], [244, 76, '#4aaab0'], [186, 92, '#a28670'], [96, 22, '#bf3b2f'], [150, 100, '#2d5287']].map(([x, y, c]) => `<rect x="${x - 12}" y="${y - 9}" width="24" height="18" fill="${c}" ${PAPER}/><path d="M${x - 14} ${y - 9}l14-9 14 9z" fill="#fffcf5" opacity=".85"/>`).join('')}
   <rect x="122" y="44" width="36" height="28" fill="#a8553a" ${PAPER}/>${units(126, 48, ['#bf3b2f', '#2d5287', '#eac54f'], 8, 6)}
   ${person(104, 58, '#bf3b2f')}${person(176, 58, '#4aaab0')}
   <path d="M66 36h34a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-6l-4 6-2-6H66a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill="#fffcf5"/><path d="M180 36h34a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-22l-2 6-4-6h-6a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill="#1b1a17"/>
   <path d="M76 45h14M190 45h14" stroke="#bf3b2f" stroke-width="3" stroke-linecap="round"/></g>`,
  // 5. Getting around: drag, zoom, the pavilion map, the way home
  `<rect width="280" height="120" fill="#e8dcc4"/><g filter="url(#hs)">
   <rect x="16" y="20" width="108" height="80" rx="4" fill="#4aaab0" ${PAPER}/><path d="M28 74c14-20 34-6 46-22s30-8 40-26" fill="none" stroke="#fffcf5" stroke-width="10" stroke-linecap="round"/>
   <path d="M62 66v-18a5 5 0 0 1 10 0v12-16a5 5 0 0 1 10 0v16-12a5 5 0 0 1 10 0v20c0 10-6 18-16 18h-2c-8 0-12-4-16-10l-8-12a5 5 0 0 1 8-6z" fill="#fffcf5" stroke="#1b1a17" stroke-width="2"/>
   <rect x="142" y="22" width="34" height="34" rx="4" fill="#fffcf5" ${PAPER}/><path d="M152 39h14M159 32v14" stroke="#1b1a17" stroke-width="3"/>
   <rect x="142" y="64" width="34" height="34" rx="4" fill="#fffcf5" ${PAPER}/><path d="M152 81h14" stroke="#1b1a17" stroke-width="3"/>
   <rect x="190" y="22" width="34" height="34" rx="4" fill="#1b1a17"/><path d="M201 48V30h8a6 6 0 0 1 0 12h-8" fill="none" stroke="#f5f0e4" stroke-width="3"/>
   <rect x="190" y="70" width="76" height="22" rx="11" fill="#1b1a17"/><circle cx="202" cy="81" r="8" fill="#bf3b2f"/><path d="M202 85v-8m-3 3l3-3 3 3" stroke="#f5f0e4" stroke-width="2" fill="none"/><rect x="214" y="78" width="44" height="6" rx="3" fill="#f5f0e4" opacity=".8"/></g>`,
];

function splash(el) {
  const $ = id => el.querySelector('#' + id), sp = $('splash'), bar = $('splash-bar'), step = $('splash-step');
  el.dataset.phase = 'splash';
  let shown = 0, target = 0.04;
  const say = k => { const v = t(k); return v === k ? '' : v; };   // before the words are in: nothing
  const show = v => { shown = v; bar.style.transform = `scaleX(${v.toFixed(3)})`; };
  // Between milestones the bar keeps creeping (never past the next one), so it never looks stuck.
  const room = () => target < 0.3 ? 0.22 : 0.07;   // the engine's download is the long wait, with no news until it lands
  const creep = setInterval(() => { if (shown < target + room()) show(Math.min(target + room(), shown + 0.003)); }, 90);
  el.addEventListener('tsg:progress', e => { if (e.detail.p < target) return; target = e.detail.p; if (shown < target) show(target); step.textContent = say('splash.step.' + e.detail.k); });
  el.addEventListener('tsg:error', e => { clearInterval(creep); step.textContent = say('stage.mapFailed'); });
  el.addEventListener('tsg:ready', () => {
    clearInterval(creep); show(1); step.textContent = '';
    setTimeout(() => { sp.dataset.state = 'ready'; $('splash-load').hidden = true; $('splash-acts').hidden = false; $('splash-play').focus({ preventScroll: true }); }, 250);
  }, { once: true });
  const start = () => {
    sp.dataset.state = 'gone'; el.dataset.phase = 'intro';      // the camera flies down; the first card waits for it
    setTimeout(() => { el.dataset.phase = 'play'; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1300);
    el.dispatchEvent(new Event('tsg:play'));
    setTimeout(() => { sp.hidden = true; el.querySelector('#gl')?.focus({ preventScroll: true }); }, 650);
  };
  const seen = () => { try { return localStorage.getItem(SEEN) === '1'; } catch { return false; } };
  $('splash-play').onclick = () => seen() ? start() : howto(el, start);
  $('splash-how').onclick = () => howto(el, () => $('splash-play').focus({ preventScroll: true }));
  el.querySelector('#howto-open')?.addEventListener('click', () => howto(el, () => el.querySelector('#gl')?.focus({ preventScroll: true })));
}

function howto(el, done) {
  const $ = id => el.querySelector('#' + id), box = $('howto'), n = ART.length;
  let k = 0;
  const render = () => {
    $('howto-art').innerHTML = `<svg viewBox="0 0 280 120" preserveAspectRatio="xMidYMid slice"><defs>${SH}</defs>${ART[k]}</svg>`;
    $('howto-kicker').textContent = t('howto.count', { n: k + 1, total: n });
    $('howto-title').textContent = t(`howto.${k + 1}.title`);
    $('howto-body').textContent = t(`howto.${k + 1}.body`);
    $('howto-dots').innerHTML = ART.map((_, i) => `<i aria-current="${i === k}"></i>`).join('');
    $('howto-back').hidden = k === 0; $('howto-skip').hidden = k === n - 1;
    $('howto-next').textContent = t(k === n - 1 ? 'howto.go' : 'howto.next');
  };
  const close = () => { box.hidden = true; box.onkeydown = null; try { localStorage.setItem(SEEN, '1'); } catch {} done?.(); };
  $('howto-next').onclick = () => { if (k < n - 1) { k++; render(); $('howto-next').focus({ preventScroll: true }); } else close(); };
  $('howto-back').onclick = () => { if (k > 0) { k--; render(); } };
  $('howto-skip').onclick = close;
  box.onkeydown = e => {
    if (e.key === 'ArrowRight') $('howto-next').click(); else if (e.key === 'ArrowLeft') $('howto-back').click();
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  };
  render(); box.hidden = false; $('howto-next').focus({ preventScroll: true });
}

let started = null, root = null;
// Mount the stage into an element and start the game, in `locale` (en, it or hy; English otherwise).
export function mount(el, { host, locale } = {}) {
  if (started) return started;
  root = el;
  if (!document.getElementById('tsg-style')) {
    const s = document.createElement('style'); s.id = 'tsg-style'; s.textContent = CSS; document.head.append(s);
  }
  el.classList.add('tsg');
  if (host) el.dataset.host = host;
  el.innerHTML = MARKUP;
  splash(el);
  // The words and the engine download side by side; proto.js waits for the words (i18n.ready) itself.
  const words = setLocale(locale).then(() => { paint(el); el.dispatchEvent(new CustomEvent('tsg:progress', { detail: { p: 0.06, k: 'engine' } })); });
  return (started = Promise.all([words, import('./proto.js')]));
}

// Switch language while running: the stage's words now, the game's from the next line it says.
export async function relocale(locale) {
  await started; await setLocale(locale); if (root) paint(root);
}
