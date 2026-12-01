// Inside the Tesa: the station panel and the boards (tesa-ui.js), in the Worn Screen look (worn-ui.js tokens).
const T = '.tsg.tsg.tsg.tsg';
const LABEL = `font-family: var(--label); font-weight: 900; letter-spacing: .05em; text-transform: uppercase;`;
export const TESA_CSS = `
/* The station panel: the selected station, what it does, something true, what you can do. */
${T} .station { position: absolute; right: 12px; top: 44px; z-index: 4; width: 340px; max-height: calc(100% - 100px); overflow-y: auto; overscroll-behavior: contain;
  background: var(--paper); color: var(--ink); border: 3px solid var(--key); border-top: 10px solid var(--pink); box-shadow: 6px 6px 0 var(--blue); padding: 10px 14px 14px; display: grid; gap: 6px; }
${T} .station[hidden] { display: none; }
${T} .stage[data-view="studio"][data-station="on"] .hud--tr { display: none; }
${T} .stage:not([data-view="studio"]) .station { display: none; }
${T} .station header { display: grid; grid-template-columns: 1fr 36px; align-items: start; gap: 2px 8px; }
${T} .st-kicker { grid-column: 1; margin: 0; ${LABEL} font-size: 13px; }
${T} .st-name { grid-column: 1; margin: 0; font-family: var(--shout); font-weight: 400; font-size: 28px; line-height: .95; text-transform: uppercase; }
${T} :is(.st-close, .tb-close) { grid-column: 2; grid-row: 1 / span 2; width: 36px; height: 36px; border: 2.5px solid var(--key); background: var(--paper); box-shadow: 3px 3px 0 var(--key); font-family: var(--label); font-weight: 900; font-size: 22px; line-height: 1; cursor: pointer; color: var(--ink); }
${T} :is(.st-close, .tb-close):hover { background: var(--yellow); }
${T} .st-art { background: var(--paper-sunk); border: 2px solid var(--key); }
${T} .st-art canvas { display: block; margin: 0 auto; }
${T} .st-status { margin: 0; padding: 6px 8px 5px; background: var(--key); color: var(--paper); font-family: var(--count); font-size: 12.5px; line-height: 1.4; }
${T} .station h4, ${T} .tboard h4 { margin: 6px 0 0; ${LABEL} font-size: 14px; }
${T} .station p.st-does, ${T} .station p.st-learn { margin: 0; font-family: var(--speak); font-weight: 500; font-size: 14px; line-height: 1.38; }
${T} .station p.st-learn { padding: 6px 8px; background: var(--yellow); }
${T} .st-acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
${T} .st-acts button, ${T} .tb-row button, ${T} .tb-crew button, ${T} .tb-hand button, ${T} .tb-tabs button, ${T} .tb-line button {
  ${LABEL} font-size: 15px; min-height: 40px; padding: 8px 12px 6px; border: 2.5px solid var(--key); background: var(--paper); color: var(--ink); box-shadow: 3px 3px 0 var(--key); cursor: pointer; transition: transform .06s, box-shadow .06s; }
${T} .st-acts button.primary, ${T} .tb-row button.primary, ${T} .tb-line button.primary { background: var(--key); color: var(--paper); box-shadow: 3px 3px 0 var(--pink); }
${T} :is(.st-acts, .tb-row, .tb-crew, .tb-hand, .tb-tabs, .tb-line) button:not(:disabled):hover { background: var(--yellow); color: var(--ink); }
${T} :is(.st-acts, .tb-row, .tb-crew, .tb-hand, .tb-tabs, .tb-line) button:not(:disabled):active { transform: translate(3px, 3px); box-shadow: none; }
${T} :is(.st-acts, .tb-row, .tb-crew, .tb-hand, .tb-tabs, .tb-line) button:disabled { color: #8a8274; border-color: #9b9283; box-shadow: none; background: var(--paper-sunk); cursor: not-allowed; }
${T} .station .st-acts button { flex: 1 1 100%; }
${T}:lang(hy) :is(.st-kicker, .station h4, .tboard h4, .st-acts button, .tb-row button, .tb-crew button, .tb-hand button, .tb-tabs button, .tb-line button, .tboard h3, .tb-name, .tb-zl, .tb-bay small, .tb-kick, .tb-head span, .tb-lane small, .tb-q strong, .tb-q small, .tb-parts b, .tb-likes b, .tb-crew th, .tb-ladder strong, .tb-part span b) {
  font-family: 'Noto Sans Armenian', var(--label); font-stretch: 62.5%; text-transform: none; letter-spacing: .01em; }
${T}:lang(hy) :is(.st-name, .tboard h2, .tb-wname) { font-family: 'Noto Sans Armenian', var(--shout); font-weight: 800; font-stretch: 62.5%; text-transform: none; }

/* The stage's canvases fill it (stage.js); the boards' drawings are in the flow, at their own size. */
${T} :is(.station, .tboard) canvas { position: static; inset: auto; }
/* The boards: one printed sheet over the hall. */
${T} .tboard { position: absolute; inset: 44px 12px 12px; z-index: 5; display: grid; place-items: center; pointer-events: none; }
${T} .tboard[hidden] { display: none; }
${T} .tb-in { pointer-events: auto; position: relative; width: min(760px, 100%); max-height: 100%; overflow-y: auto; overscroll-behavior: contain; background: var(--paper); color: var(--ink);
  border: 3px solid var(--key); border-top: 12px solid var(--tone, var(--pink)); box-shadow: 8px 8px 0 var(--blue); display: grid; grid-template-rows: auto 1fr; }
${T} .tboard[data-wide="1"] .tb-in { width: min(1180px, 100%); }
${T} .tb-head { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; gap: 10px 16px; flex-wrap: wrap; padding: 12px 16px 10px; background: var(--paper); border-bottom: 2.5px solid var(--key); }
${T} .tb-head h2 { margin: 0; font-family: var(--shout); font-weight: 400; font-size: 34px; line-height: .9; text-transform: uppercase; color: var(--blue); text-shadow: -3px 2px 0 var(--pink); }
${T} .tb-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-left: auto; }
${T} .tb-chips span { padding: 5px 9px 3px; font-family: var(--count); font-weight: 700; font-size: 12.5px; background: var(--paper-sunk); }
${T} .tb-close { flex: none; }
${T} .tb-body { padding: 14px 16px 18px; }
${T} .tboard h3 { margin: 0 0 8px; ${LABEL} font-size: 19px; }
${T} .tb-grid3 { display: grid; grid-template-columns: 1.25fr 1fr .85fr; gap: 22px; align-items: start; }
${T} .tb-grid2 { display: grid; grid-template-columns: 1.4fr 1fr; gap: 22px; align-items: start; }
${T} .tb-col { display: grid; gap: 8px; align-content: start; }
${T} .tb-note { margin: 4px 0; font-family: var(--count); font-size: 12px; line-height: 1.5; color: var(--ink-muted); }
${T} .tb-kick { margin: 0 0 8px; ${LABEL} font-size: 13px; }
${T} .tb-dark { margin: 8px 0 0; padding: 9px 11px; background: var(--key); color: var(--paper); font-family: var(--count); font-size: 11.5px; line-height: 1.5; }
${T} .tb-warn { margin: 10px 0 0; padding: 8px 10px; background: var(--pink); font-family: var(--speak); font-weight: 600; font-size: 14px; line-height: 1.35; }
${T} .tb-bar { display: block; height: 12px; background: #e4dccb; border: 2px solid var(--key); position: relative; }
${T} .tb-bar::after { content: ""; position: absolute; inset: 0 auto 0 0; width: var(--p); background: var(--c); }
${T} .tb-swatch { display: inline-block; width: 30px; height: 30px; flex: none; padding: 0; background: var(--c); border: 2.5px solid var(--key); cursor: pointer; }
${T} .tb-row button.tb-swatch { min-height: 0; width: 30px; height: 30px; padding: 0; box-shadow: none; background: var(--c) !important; }
${T} .tb-row button.tb-swatch:disabled { opacity: .35; }
${T} i.tb-swatch { width: 16px; height: 16px; border-width: 2px; cursor: default; }
${T} .tb-chip { display: block; }
${T} .tb-size canvas { width: 54px; height: 46px; }

/* Work orders. */
${T} .tb-row { display: grid; grid-template-columns: 58px 1fr 34px auto; gap: 10px; align-items: center; padding: 6px 8px; border: 2.5px solid var(--key); background: var(--paper); }
${T} .tb-row.locked { background: var(--paper-sunk); }
${T} .tb-row.locked canvas { opacity: .45; }
${T} .tb-size { position: relative; display: grid; place-items: center; height: 50px; background: var(--paper-sunk); border: 2px solid var(--key); }
${T} .tb-size b { position: absolute; right: 2px; bottom: 0; font-family: var(--shout); font-size: 15px; }
${T} .tb-name { display: block; ${LABEL} font-size: 17px; line-height: 1.05; }
${T} .tb-row small { display: block; font-family: var(--count); font-size: 11px; line-height: 1.35; color: var(--ink-muted); margin-top: 2px; }
${T} .tb-row button { min-height: 40px; font-size: 14px; padding: 6px 10px 4px; white-space: nowrap; }
${T} .tb-lane { display: grid; grid-template-columns: 74px 1fr 34px; gap: 8px; align-items: center; min-height: 54px; padding: 6px 8px; border: 2.5px solid var(--key); background: var(--paper); cursor: pointer; }
${T} .tb-lane.empty { border-style: dashed; cursor: default; color: var(--ink-muted); grid-template-columns: 74px 1fr; }
${T} .tb-lane.on { background: var(--yellow); }
${T} .tb-lane.sel { box-shadow: 4px 4px 0 var(--pink); }
${T} .tb-lane small { ${LABEL} font-size: 12px; line-height: 1.1; }
${T} .tb-lane b { display: block; ${LABEL} font-size: 16px; line-height: 1.05; }
${T} .tb-lane span { font-family: var(--count); font-size: 11px; line-height: 1.35; }
${T} .tb-x { width: 34px; height: 34px; border: 2px solid var(--key); background: var(--paper); font-family: var(--shout); font-size: 18px; cursor: pointer; color: var(--ink); }
${T} .tb-x:hover { background: var(--yellow); }
${T} .tb-line { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
${T} .tb-line li { display: flex; align-items: center; gap: 8px; font-family: var(--count); font-size: 12px; line-height: 1.35; }
${T} .tb-line li.rev { padding: 6px 8px; background: var(--pink); border: 2px solid var(--key); font-weight: 700; }
${T} .tb-line li button { margin-left: auto; min-height: 34px; font-size: 13px; }
${T} .tb-fc { padding: 10px 12px; background: var(--key); color: var(--paper); }
${T} .tb-fc small { ${LABEL} font-size: 12px; }
${T} .tb-fc div { display: flex; align-items: baseline; gap: 10px; }
${T} .tb-fc b { font-family: var(--shout); font-weight: 400; font-size: 64px; line-height: 1; }
${T} .tb-fc span { ${LABEL} font-size: 20px; }
${T} .tb-drv p { margin: 0 0 3px; display: flex; justify-content: space-between; gap: 8px; font-family: var(--count); font-size: 12px; font-weight: 700; }
${T} .tb-drv b { ${LABEL} font-size: 14px; }
${T} .tb-drv small { display: block; margin-top: 3px; font-family: var(--count); font-size: 11px; line-height: 1.35; color: var(--ink-muted); }
${T} .tb-tony { margin: 4px 0 0; padding: 8px 11px; background: var(--yellow); font-family: var(--speak); font-weight: 600; font-size: 15px; line-height: 1.35; }

/* The crew. */
${T} .tb-crew { width: 100%; border-collapse: collapse; font-family: var(--count); font-size: 12.5px; }
${T} .tb-crew th { ${LABEL} font-size: 13px; text-align: left; padding: 4px 6px; }
${T} .tb-crew thead th { border-bottom: 2.5px solid var(--key); }
${T} .tb-crew tbody th { font-size: 16px; }
${T} .tb-crew td { padding: 5px 6px; border-bottom: 1.5px solid #d8cfbd; }
${T} .tb-crew td:nth-child(3), ${T} .tb-crew td:nth-child(4) { width: 22%; }
${T} .tb-crew td.num { font-family: var(--shout); font-size: 20px; }
${T} .tb-crew td.now { font-size: 11px; color: var(--ink-muted); }
${T} .tb-crew button { min-height: 34px; font-size: 13px; padding: 5px 9px 3px; }
${T} .tb-box { padding: 10px 12px; border: 2.5px solid var(--key); background: var(--yellow); }
${T} .tb-box p { margin: 0; font-family: var(--speak); font-weight: 500; font-size: 14px; line-height: 1.38; }
${T} .tb-ladder { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
${T} .tb-ladder li { display: grid; grid-template-columns: 34px 1fr; gap: 8px; align-items: center; font-family: var(--count); font-size: 11.5px; line-height: 1.35; color: var(--ink-muted); }
${T} .tb-ladder li b { display: grid; place-items: center; height: 34px; border: 2.5px solid var(--key); font-family: var(--shout); font-size: 20px; color: var(--ink); background: var(--paper-sunk); }
${T} .tb-ladder li.on b { background: var(--pink); }
${T} .tb-ladder strong { ${LABEL} font-size: 14px; color: var(--ink); }
${T} .tb-strip { display: grid; gap: 10px; max-width: 640px; }
${T} .tb-bub { margin: 0; padding: 9px 13px; max-width: 78%; border: 2.5px solid var(--key); border-radius: 16px; background: var(--paper); font-family: var(--speak); font-weight: 600; font-size: 16px; line-height: 1.3; }
${T} .tb-bub b { display: block; ${LABEL} font-size: 12px; }
${T} .tb-bub.us { justify-self: end; background: var(--pink); }
${T} .tb-hand { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
${T} .tb-hand button { display: grid; gap: 4px; text-align: left; align-content: start; }
${T} .tb-hand button small { font-family: var(--count); font-weight: 400; font-size: 11px; letter-spacing: 0; text-transform: none; line-height: 1.35; }
${T} .tb-result { margin: 0; ${LABEL} font-size: 22px; }

/* The floor. */
${T} .tb-floor { display: grid; grid-template-columns: auto 1fr; gap: 22px; align-items: start; }
${T} .tb-plan { position: relative; border: 3px solid var(--key); box-shadow: 5px 5px 0 var(--key); touch-action: none; }
${T} .tb-plan canvas { display: block; }
${T} .tb-zl { position: absolute; padding: 2px 6px 0; ${LABEL} font-size: 12px; white-space: nowrap; pointer-events: none; }
${T} .tb-bay { position: absolute; display: grid; place-items: center; padding: 0; border: 3px dashed var(--key); background: rgba(255,232,0,.35); cursor: pointer; }
${T} .tb-bay small { position: absolute; left: 3px; top: 1px; ${LABEL} font-size: 11px; }
${T} .tb-bay.full { border-style: solid; background: var(--paper); }
${T} .tb-bay.fits { background: rgba(255,72,176,.4); border-color: var(--pink); box-shadow: 0 0 0 3px var(--key); }
${T} .tb-bay.no { opacity: .45; }
${T} .tb-bay:focus-visible, ${T} .tb-tw:focus-visible { outline: 3px solid var(--pink); outline-offset: 2px; }
${T} .tb-tray { display: grid; gap: 8px; }
${T} .tb-tw { display: grid; grid-template-columns: 40px 1fr; gap: 10px; align-items: center; text-align: left; padding: 6px 8px; border: 2.5px solid var(--key); background: var(--paper); cursor: grab; color: var(--ink); touch-action: none; }
${T} .tb-tw.sel { background: var(--yellow); box-shadow: 4px 4px 0 var(--pink); }
${T} .tb-tw b { display: block; ${LABEL} font-size: 15px; line-height: 1.05; }
${T} .tb-tw small { font-family: var(--count); font-size: 11px; }
${T} .tb-score h3 b { font-family: var(--shout); font-weight: 400; font-size: 30px; color: var(--blue); }
${T} .tb-part { margin: 0 0 6px; display: grid; grid-template-columns: 44px 1fr; gap: 8px; font-family: var(--count); font-size: 11.5px; line-height: 1.4; }
${T} .tb-part b { font-size: 15px; }
${T} .up { color: #00897f; } ${T} .down { color: var(--red); }
.tb-ghost { position: fixed; z-index: 9999; pointer-events: none; width: 40px; height: 40px; outline: 3px solid #ff48b0; background: #f3eee2; }

/* The review card. */
${T} .tb-rev { display: grid; grid-template-columns: 1.25fr 1fr; gap: 24px; align-items: start; }
${T} :is(.tb-rev, .tb-floor, .tb-grid2, .tb-grid3) > * { min-width: 0; }
${T} .tboard h3.tb-wname { margin: 0; font-family: var(--shout); font-weight: 400; font-size: 40px; line-height: .92; text-transform: uppercase; color: var(--blue); text-shadow: -3px 2px 0 var(--pink); }
${T} .tb-sub { margin: 6px 0 10px; font-family: var(--count); font-size: 12px; line-height: 1.45; }
${T} .tb-fig { margin: 0; border: 3px solid var(--key); background: #f3eee2; }
${T} .tb-view { display: block; width: 100%; height: auto; aspect-ratio: 520 / 280; }
${T} .tb-fig figcaption { padding: 5px 8px 3px; border-top: 2.5px solid var(--key); ${LABEL} font-size: 13px; }
${T} .tb-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
${T} .tb-tabs button { min-height: 36px; font-size: 13px; padding: 5px 9px 3px; }
${T} .tb-tabs button[aria-pressed="true"] { background: var(--pink); }
${T} .tb-q { display: flex; align-items: center; gap: 12px; padding: 8px 12px; background: var(--key); color: var(--paper); }
${T} .tb-q > b { font-family: var(--shout); font-weight: 400; font-size: 72px; line-height: 1; color: var(--yellow); }
${T} .tb-q small { display: block; ${LABEL} font-size: 12px; }
${T} .tb-q strong { ${LABEL} font-size: 24px; }
${T} .tb-parts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 14px; margin-top: 10px; }
${T} .tb-parts p { margin: 0 0 3px; display: flex; justify-content: space-between; font-family: var(--count); font-weight: 700; font-size: 13px; }
${T} .tb-parts b { ${LABEL} font-size: 14px; }
${T} .tb-likes { list-style: none; margin: 4px 0 0; padding: 0; display: grid; gap: 4px; }
${T} .tb-likes li { display: grid; grid-template-columns: 1fr 40px 1.4fr; gap: 8px; align-items: baseline; font-family: var(--count); font-size: 11.5px; }
${T} .tb-likes b { ${LABEL} font-size: 14px; }
${T} .tb-likes span { font-weight: 700; font-size: 15px; }
${T} .tb-acts button { flex: 1 1 45%; }
${T} .tb-xp { margin: 8px 0 0; font-family: var(--count); font-size: 11.5px; }

@media (max-width: 980px) {
  ${T} .tb-grid3, ${T} .tb-grid2, ${T} .tb-rev, ${T} .tb-floor { grid-template-columns: 1fr; }
  ${T} .tb-plan { max-width: 100%; overflow: hidden; }
}
@media (max-width: 720px) {
  ${T} .station { left: 0; right: 0; top: auto; bottom: 0; width: auto; max-height: 58%; border-left: 0; border-right: 0; border-bottom: 0; box-shadow: 0 -4px 0 var(--blue); }
  ${T} .stage[data-view="studio"][data-station="on"] .hud--tl .tasks { display: none; }
  ${T} .station .st-acts button { flex: 1 1 45%; }
  ${T} .st-name { font-size: 24px; }
  ${T} .tboard { inset: 0; }
  ${T} .tb-in { max-height: 100%; height: 100%; border-left: 0; border-right: 0; box-shadow: none; }
  ${T} .tb-head h2 { font-size: 26px; }
  ${T} .tb-body { padding: 12px 12px 18px; }
  ${T} .tb-hand { grid-template-columns: 1fr; }
  ${T} .tb-row { grid-template-columns: 50px 1fr 30px; }
  ${T} .tb-row > button:last-child { grid-column: 1 / -1; }
  ${T} .tb-plan { transform-origin: 0 0; }
  ${T} .tboard h3.tb-wname { font-size: 30px; }
  ${T} .tb-q > b { font-size: 56px; }
}
@media (prefers-reduced-motion: reduce) { ${T} :is(.st-acts, .tb-row, .tb-crew, .tb-hand, .tb-tabs, .tb-line) button { transition: none; } }
`;
