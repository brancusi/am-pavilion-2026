import{a as d,h as l}from"./chunk-2Z2OATW5.js";import"./chunk-WOT6VMZA.js";var b=`.tsg {
  --paper: #f5f0e4; --paper-raised: #fffcf5; --paper-sunk: #ebe4d4;
  --ink: #1b1a17; --ink-muted: #5a544a; --rule: #d8cfbd;
  --red: #bf3b2f; --blue: #2d5287; --blue-text: #2d5287; --yellow: #eac54f;
  --turquoise: #4aaab0; --pink: #ec8e9a; --brick: #a28670; --night: #1b1a17; --on-night: #f5f0e4;
  --on-pigment: #fffcf5; --stage-ground: #3f8f9b; --hud: rgba(255, 252, 245, 0.94); --hud-ink: #1b1a17;
  --font-display: Jost, "Noto Sans Armenian", Futura, "Century Gothic", system-ui, sans-serif;
  --font-text: Newsreader, "Noto Serif Armenian", "Noto Sans Armenian", Georgia, "Times New Roman", serif;
  --font-mono: "IBM Plex Mono", "Noto Sans Armenian", ui-monospace, Menlo, monospace;
  --gap: 6px; --wrap: 1240px;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .tsg:not([data-host="site"]) {
    --paper: #171512; --paper-raised: #221f1b; --paper-sunk: #0f0e0c; --ink: #f3ecdd; --ink-muted: #b5ad9e;
    --rule: #38332c; --blue-text: #93acde; --night: #0f0e0c; --on-night: #f3ecdd; --stage-ground: #0d2230;
    --hud: rgba(34, 31, 27, 0.94); --hud-ink: #f3ecdd; color-scheme: dark;
  }
}
:root[data-theme="dark"] .tsg, .dark .tsg[data-host="site"] {
  --paper: #171512; --paper-raised: #221f1b; --paper-sunk: #0f0e0c; --ink: #f3ecdd; --ink-muted: #b5ad9e;
  --rule: #38332c; --blue-text: #93acde; --night: #0f0e0c; --on-night: #f3ecdd; --stage-ground: #0d2230;
  --hud: rgba(34, 31, 27, 0.94); --hud-ink: #f3ecdd; color-scheme: dark;
}

.tsg, .tsg * { box-sizing: border-box; }
.tsg { font-family: var(--font-text); color: var(--ink); line-height: 1.55; -webkit-font-smoothing: antialiased; }
.tsg p, .tsg h3, .tsg ol, .tsg dl { margin: 0; }
.tsg h3 { font-family: var(--font-display); font-weight: 500; }
.tsg :where(a, button, [tabindex]):focus-visible { outline: 2px solid var(--blue-text); outline-offset: 2px; }
.tsg .num { font-variant-numeric: tabular-nums; }
.tsg .caption { font-family: var(--font-mono); font-size: 13px; line-height: 1.45; color: var(--ink-muted); }
.tsg .credit { font-family: var(--font-mono); font-size: 11px; color: var(--ink-muted); align-self: center; margin-left: auto; }
.tsg .credit a { color: inherit; }
.tsg .stage { position: relative; width: 100%; aspect-ratio: 16 / 9; max-height: 78vh; min-height: 420px; background: var(--stage-ground); overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
.tsg .stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.tsg #gl { cursor: grab; }
.tsg #gl:active { cursor: grabbing; }
.tsg #ui { pointer-events: none; }
.tsg .hud { position: absolute; display: flex; gap: var(--gap); pointer-events: none; }
.tsg .hud > * { pointer-events: auto; }
.tsg .hud--tl { top: 12px; left: 12px; flex-direction: column; align-items: flex-start; }
.tsg .hud--tr { top: 12px; right: 12px; flex-direction: column; align-items: flex-end; }
.tsg .hud--bl { left: 12px; bottom: 12px; flex-direction: column-reverse; width: min(360px, calc(100% - 24px)); }
.tsg .hud--br { right: 12px; bottom: 12px; }
.tsg .card { background: var(--hud); color: var(--hud-ink); padding: 8px 12px; }
.tsg .date { display: flex; align-items: baseline; gap: 12px; }
.tsg .date b { font-family: var(--font-display); font-weight: 500; font-size: 20px; }
.tsg .date span { font-family: var(--font-mono); font-size: 14px; }
.tsg .speeds { display: flex; gap: 2px; }
.tsg .speeds button, .tsg .chips button { font-family: var(--font-mono); font-size: 12px; letter-spacing: .04em; border: 0; background: var(--hud); color: var(--hud-ink); padding: 8px 10px; min-height: 36px; cursor: pointer; }
.tsg .speeds button[aria-pressed="true"], .tsg .chips button[aria-pressed="true"] { background: var(--hud-ink); color: var(--paper-raised); }
:root[data-theme="dark"] .tsg .speeds button[aria-pressed="true"], .dark .tsg[data-host="site"] .speeds button[aria-pressed="true"], :root[data-theme="dark"] .tsg .chips button[aria-pressed="true"], .dark .tsg[data-host="site"] .chips button[aria-pressed="true"] { color: var(--paper-sunk); }
.tsg .stat { display: grid; grid-template-columns: auto auto; gap: 2px 12px; align-items: baseline; text-align: right; }
.tsg .stat dt { font-family: var(--font-mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; opacity: .7; }
.tsg .stat dd { margin: 0; font-family: var(--font-display); font-weight: 500; font-size: 18px; font-variant-numeric: tabular-nums; }
.tsg .meter { display: inline-block; width: 64px; height: 8px; background: var(--rule); vertical-align: middle; margin-right: 6px; position: relative; }
.tsg .meter i { position: absolute; inset: 0 auto 0 0; background: var(--yellow); }
.tsg .toast { display: grid; grid-template-columns: 28px 1fr; gap: 10px; align-items: start; animation: toast-in .35s cubic-bezier(.2,.9,.1,1); }
.tsg .toast .who { width: 28px; height: 28px; display: grid; place-items: center; font-family: var(--font-display); font-weight: 600; font-size: 14px; color: var(--on-pigment); }
.tsg .toast p { font-family: var(--font-text); font-size: 15px; line-height: 1.35; }
.tsg .toast small { display: block; font-family: var(--font-mono); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; opacity: .7; margin-bottom: 2px; }
@keyframes toast-in { from { transform: translateY(8px); opacity: 0; } }
.tsg #mini { position: static; width: 200px; height: auto; aspect-ratio: 660 / 394; cursor: crosshair; display: block; background: var(--stage-ground); }
.tsg .minicard { padding: 4px; }
.tsg .loading { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--font-mono); font-size: 13px; color: #fffcf5; letter-spacing: .06em; }
.tsg .chips { display: flex; flex-wrap: wrap; gap: var(--gap); padding-block: 8px 0; }
.tsg .chips .sep { width: 12px; }
.tsg .chips button { background: var(--paper-sunk); color: var(--ink); }
.tsg .stage-note { padding-block: 8px 0; }
@media (max-width: 720px) {
  .tsg .stage { aspect-ratio: auto; height: 72vh; }
  .tsg .hud--tr { top: 104px; left: 12px; right: auto; align-items: flex-start; }
  .tsg .hud--tr .stat { text-align: left; padding: 6px 10px; }
  .tsg .hud--tr .stat dd { font-size: 15px; }
  .tsg .hud--br { display: none; }
  .tsg .toast p { font-size: 14px; }
  .tsg .date b { font-size: 17px; }

}
@media (max-width: 460px) { .tsg .hud--tr dl > :nth-child(n+5) { display: none; } .tsg .hud--bl .toast:nth-child(n+2) { display: none; } 
}
@media (prefers-reduced-motion: reduce) { .tsg .toast { animation: none; } 
}
/* \u2500\u2500 Tasks, ticker, cards \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.tsg .hud--tl, .tsg .hud--tr { top: 44px; }
.tsg .tasks { margin: 0; padding: 8px 12px; list-style: none; display: flex; flex-direction: column; gap: 8px; width: 290px; }
.tsg .tasks li { display: grid; gap: 1px; }
.tsg .tasks b { font-family: var(--font-display); font-weight: 500; font-size: 14px; line-height: 1.2; }
.tsg .tasks span { font-family: var(--font-mono); font-size: 11px; line-height: 1.3; opacity: .75; }
.tsg .tasks i { display: block; height: 3px; margin-top: 3px; background: linear-gradient(90deg, var(--c) var(--p), var(--rule) var(--p)); }
.tsg .ticker { position: absolute; top: 0; left: 0; right: 0; height: 32px; display: flex; align-items: center; gap: 10px; padding: 0 12px; background: #1b1a17; color: #f5f0e4; border-bottom: 1px solid rgba(245,240,228,.14); overflow: hidden; font-family: var(--font-mono); font-size: 12px; white-space: nowrap; --tick-plus: #eac54f; --tick-minus: #ec8e9a; }
.tsg .ticker-label { font-family: var(--font-display); font-weight: 600; font-size: 15px; flex: none; }
.tsg .ticker-items { display: flex; gap: 22px; overflow: hidden; mask-image: linear-gradient(90deg, #000 85%, transparent); }
.tsg .tick-item { flex: none; animation: tick-in .4s cubic-bezier(.2,.9,.1,1); }
.tsg .tick-item b { font-weight: 500; }
@keyframes tick-in { from { transform: translateX(-24px); opacity: 0; } }
.tsg .unlock { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(340px, calc(100% - 32px)); background: var(--paper-raised); color: var(--ink); border-top: 8px solid var(--card-tone, var(--red)); padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px; box-shadow: 0 12px 40px rgba(27,26,23,.28); animation: card-in .45s cubic-bezier(.2,.9,.1,1); z-index: 3; }
.tsg .unlock[hidden] { display: none; }
.tsg .unlock canvas { width: 100%; height: auto; aspect-ratio: 280 / 96; display: block; position: static; }
.tsg .card-kicker { font-family: var(--font-mono); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-muted); }
.tsg .card-title { font-size: 22px; line-height: 1.1; }
.tsg .card-body { font-size: 15px; line-height: 1.4; }
.tsg .card-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.tsg .card-actions button { font-family: var(--font-mono); font-size: 12px; border: 1px solid var(--ink); background: transparent; color: var(--ink); padding: 8px 12px; min-height: 36px; cursor: pointer; }
.tsg .card-actions button.primary { background: var(--ink); color: var(--paper-raised); }
@keyframes card-in { from { transform: translate(-50%, -46%) scale(.96); opacity: 0; } }
.tsg .chips-label { font-family: var(--font-mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-muted); align-self: center; margin-right: 4px; }
.tsg .stage[data-view="studio"] .hud--br { display: none; }
.tsg .stage[data-view="studio"] #gl { cursor: move; }
@media (max-width: 720px) {
  .tsg .hud--tr, .tsg .stage[data-view="studio"] .hud--tr { top: 132px; }

}
@media (prefers-reduced-motion: reduce) { .tsg .tick-item, .tsg .unlock { animation: none; } 
}

/* On the website: the game fills its overlay. */
.tsg[data-host="site"] { display: flex; flex-direction: column; height: 100%; background: var(--paper); }
.tsg[data-host="site"] .stage { flex: 1; aspect-ratio: auto; max-height: none; min-height: 0; height: auto; }
.tsg[data-host="site"] .chips { flex-wrap: nowrap; overflow-x: auto; padding: 6px 12px; scrollbar-width: none; }
.tsg[data-host="site"] .chips + .chips { padding-top: 0; }
.tsg[data-host="site"] .chips button { flex: none; }
.tsg[data-host="site"] .stage-note { display: none; }

.tsg:lang(hy) .stat dt, .tsg:lang(hy) .toast small, .tsg:lang(hy) .card-kicker, .tsg:lang(hy) .chips-label { text-transform: none; letter-spacing: .02em; }


/* \u2500\u2500 The game: the task panel, menus on cards \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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
`,h=`
  <div class="stage" id="stage">
    <canvas id="gl" tabindex="0" data-t-label="stage.gl"></canvas>
    <canvas id="ui" aria-hidden="true"></canvas>
    <div class="loading" id="loading" data-t="stage.loading"></div>
    <div class="hud hud--tl">
      <div class="card date"><b class="num" id="hud-date"></b><span class="num" id="hud-clock"></span></div>
      <div class="speeds" role="group" data-t-label="stage.speeds">
        <button type="button" id="sp-0" data-speed="0" aria-pressed="false" data-t-label="stage.pause">\u275A\u275A</button>
        <button type="button" id="sp-1" data-speed="1" aria-pressed="true" data-t-label="stage.speed1">1\xD7</button>
        <button type="button" id="sp-2" data-speed="2" aria-pressed="false" data-t-label="stage.speed2">2\xD7</button>
        <button type="button" id="sp-4" data-speed="4" aria-pressed="false" data-t-label="stage.speed4">4\xD7</button>
        <button type="button" id="sound" class="sound" aria-pressed="true" data-t-label="stage.sound"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 8h3l4-3.5v11L6 12H3z" fill="currentColor"/><path class="w" d="M13 7.2a4 4 0 0 1 0 5.6M15.2 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path class="x" d="M13 7.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
        <button type="button" id="panel-toggle" class="panel-toggle" aria-expanded="false" aria-controls="tasks" data-t="stage.panel"></button>
      </div>
      <div class="card tasks" id="tasks" role="group" data-t-label="stage.tasks">
        <div class="task"><b id="tk-walk"></b><span id="tk-walk-sub"></span><div class="task-acts"><button type="button" class="primary" data-act="plan" data-t="act.plan"></button></div><i id="tk-walk-bar"></i></div>
        <div class="task"><b id="tk-cast"></b><span id="tk-cast-sub"></span><div class="task-acts"><button type="button" data-act="cast-" data-t-label="act.castLess">\u2212</button><button type="button" data-act="cast+" data-t-label="act.castMore">+</button></div></div>
        <div class="task"><b data-t="task.materials"></b><span id="tk-mat-sub"></span><div class="task-acts"><button type="button" data-act="order"></button></div><i id="tk-mat-bar"></i></div>
        <div class="task"><b id="tk-stu"></b><span id="tk-stu-sub"></span><div class="task-acts"><button type="button" data-act="stu-" data-t-label="act.stuLess">\u22122</button><button type="button" data-act="stu+" data-t-label="act.stuMore">+2</button></div></div>
        <div class="task"><b data-t="task.press"></b><span id="tk-pr-sub"></span><div class="task-acts task-acts--row"><button type="button" data-act="press"></button><button type="button" data-act="evening"></button></div></div>
      </div>
    </div>
    <div class="hud hud--tr">
      <dl class="card stat">
        <dt data-t="hud.money"></dt><dd id="hud-money"></dd>
        <dt data-t="hud.rank"></dt><dd id="hud-rank"></dd>
        <dt data-t="hud.rival"></dt><dd id="hud-rival"></dd>
        <dt data-t="hud.heard"></dt><dd id="hud-heard">0</dd>
        <dt data-t="hud.tony"></dt><dd><span class="meter"><i id="hud-tony" style="width:54%"></i></span><span id="hud-tony-n">54</span></dd>
        <dt data-t="hud.weather"></dt><dd id="hud-weather"></dd>
      </dl>
    </div>
    <div class="ticker" data-t-label="stage.ticker"><span class="ticker-label">\u20AC</span><div class="ticker-items" id="ticker-items" aria-live="off"></div></div>
    <div class="unlock" id="card" role="dialog" aria-modal="false" aria-labelledby="card-title" hidden>
      <p class="card-kicker"></p>
      <canvas width="560" height="192" aria-hidden="true"></canvas>
      <h3 class="card-title" id="card-title"></h3>
      <p class="card-body"></p>
      <div class="card-extra" hidden></div>
      <div class="card-actions"></div>
    </div>
    <aside class="atlas" id="atlas" data-t-label="atlas.label" hidden>
      <header><div><b id="atlas-count"></b><small id="atlas-album"></small></div><button type="button" id="atlas-close" data-t-label="atlas.close">\xD7</button></header>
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
    <span class="credit" data-t-html="stage.credit"></span>
  </div>
  <p class="caption stage-note" data-t="stage.note"></p>`,n=null,p=null;function c(a,{host:s,locale:e}={}){if(n)return n;if(p=a,!document.getElementById("tsg-style")){let r=document.createElement("style");r.id="tsg-style",r.textContent=b,document.head.append(r)}return a.classList.add("tsg"),s&&(a.dataset.host=s),a.innerHTML=h,n=d(e).then(()=>(l(a),import("./proto-DQSHETXL.js")))}async function u(a){await n,await d(a),p&&l(p)}var i=Object.assign({title:"The Studio",close:"Close the game"},window.theStudioLabels),m=`
.tsg-overlay { position: fixed; inset: 0; z-index: 1000; display: flex; flex-direction: column; background: #1b1a17;
  overscroll-behavior: contain; padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px); }
.tsg-overlay[hidden] { display: none; }
.tsg-bar { flex: none; height: 44px; display: flex; align-items: center; gap: 12px; padding: 0 0 0 16px; color: #f5f0e4; }
.tsg-bar__mark { display: grid; grid-template-columns: repeat(3, 6px); gap: 1px; }
.tsg-bar__mark i { width: 6px; height: 6px; }
.tsg-bar__title { font-family: Jost, "Noto Sans Armenian", Futura, system-ui, sans-serif; font-weight: 600; font-size: 14px; letter-spacing: .2em; text-transform: uppercase; }
.tsg-close { margin-left: auto; width: 44px; height: 44px; border: 0; background: transparent; color: inherit; font-size: 28px; line-height: 1; cursor: pointer; }
.tsg-close:hover { background: rgba(245, 240, 228, .12); }
.tsg-close:focus-visible { outline: 2px solid #eac54f; outline-offset: -4px; }
.tsg-body { flex: 1; min-height: 0; }
`,x=["#bf3b2f","#2d5287","#eac54f","#4aaab0","#bf3b2f","#ec8e9a","#a28670","#2d5287","#f5f0e4"],t=null,o=null;function v(){let a=document.createElement("style");a.textContent=m,document.head.append(a),t=document.createElement("div"),t.className="tsg-overlay",t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label",i.title),t.innerHTML=`<div class="tsg-bar"><span class="tsg-bar__mark" aria-hidden="true">${x.map(e=>`<i style="background:${e}"></i>`).join("")}</span><span class="tsg-bar__title"></span><button type="button" class="tsg-close"><span aria-hidden="true">\xD7</span></button></div><div class="tsg-body"></div>`,t.querySelector(".tsg-bar__title").textContent=i.title;let s=t.querySelector(".tsg-close");s.setAttribute("aria-label",i.close),s.addEventListener("click",g),t.addEventListener("keydown",e=>{e.key==="Escape"&&(e.preventDefault(),g())}),document.body.append(t),c(t.querySelector(".tsg-body"),{host:"site",locale:document.documentElement.lang})}function f(){o=document.activeElement,t?u(document.documentElement.lang):v();let a=Object.assign({},i,window.theStudioLabels);t.setAttribute("aria-label",a.title),t.querySelector(".tsg-close").setAttribute("aria-label",a.close),t.hidden=!1,requestAnimationFrame(()=>(t.querySelector("#gl")||t.querySelector(".tsg-close")).focus({preventScroll:!0})),window.dispatchEvent(new Event("thestudio:open"))}function g(){t.hidden=!0,o&&o.isConnected&&o.focus({preventScroll:!0})}window.theStudio={open:f,close:g};f();
