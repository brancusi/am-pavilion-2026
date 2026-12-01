// THE STUDIO on the website. The home page's game card (src/amp/pages/landing/game.cljs) loads this
// bundle on the first click; built by `npm run game:build` into resources/data/game/.
//
// It builds its own full-screen overlay outside React (so it survives page changes), mounts the stage
// into it, and leaves window.theStudio.open() for later clicks. Its labels come from the page
// (window.theStudioLabels), so the site's catalogs stay the one place for its words. The game speaks the
// page's language (<html lang>); reopened after the visitor switched language, it switches too.
import { mount, relocale } from '../prototype/stage.js';

const L = Object.assign({ title: 'The Studio', close: 'Close the game' }, window.theStudioLabels);

const CSS = `
.tsg-overlay { position: fixed; inset: 0; z-index: 1000; display: flex; flex-direction: column; background: #1d1a17;
  overscroll-behavior: contain; padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px); }
.tsg-overlay[hidden] { display: none; }
.tsg-bar { flex: none; height: 44px; display: flex; align-items: center; gap: 12px; padding: 0 0 0 16px; color: #f5f0e4; }
.tsg-bar__mark { display: grid; grid-template-columns: repeat(3, 6px); gap: 1px; }
.tsg-bar__mark i { width: 6px; height: 6px; }
.tsg-bar__title { font-family: "Big Shoulders Stencil", "Noto Sans Armenian", "Arial Narrow", sans-serif; font-weight: 900; font-size: 18px; letter-spacing: .08em; text-transform: uppercase; }
.tsg-bar__title:lang(hy) { font-stretch: 62.5%; letter-spacing: .01em; }
.tsg-close { margin-left: auto; width: 44px; height: 44px; border: 0; background: transparent; color: inherit; font-size: 28px; line-height: 1; cursor: pointer; }
.tsg-close:hover { background: rgba(245, 240, 228, .12); }
.tsg-close:focus-visible { outline: 2px solid #ffe800; outline-offset: -4px; }
.tsg-body { flex: 1; min-height: 0; }
`;
const PIGMENTS = ['#ff48b0', '#0078bf', '#ffe800', '#00a99d', '#ff6c2f', '#e8312f', '#ff48b0', '#0078bf', '#f3eee2'];

let overlay = null, back = null;

function build() {
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  overlay = document.createElement('div');
  overlay.className = 'tsg-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', L.title);
  overlay.innerHTML = `<div class="tsg-bar"><span class="tsg-bar__mark" aria-hidden="true">${PIGMENTS.map(c => `<i style="background:${c}"></i>`).join('')}</span>`
    + `<span class="tsg-bar__title"></span><button type="button" class="tsg-close"><span aria-hidden="true">×</span></button></div><div class="tsg-body"></div>`;
  overlay.querySelector('.tsg-bar__title').textContent = L.title;
  const x = overlay.querySelector('.tsg-close');
  x.setAttribute('aria-label', L.close);
  x.addEventListener('click', close);
  overlay.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); } });
  document.body.append(overlay);
  mount(overlay.querySelector('.tsg-body'), { host: 'site', locale: document.documentElement.lang });
}

function open() {
  back = document.activeElement;
  if (!overlay) build(); else relocale(document.documentElement.lang);
  const lab = Object.assign({}, L, window.theStudioLabels);   // the page sets them on every click, in its language
  overlay.setAttribute('aria-label', lab.title); overlay.querySelector('.tsg-close').setAttribute('aria-label', lab.close);
  overlay.hidden = false;
  requestAnimationFrame(() => (overlay.querySelector('#gl') || overlay.querySelector('.tsg-close')).focus({ preventScroll: true }));
  window.dispatchEvent(new Event('thestudio:open'));
}

function close() {
  overlay.hidden = true;            // the game's loop stops by itself once the stage is off screen
  if (back && back.isConnected) back.focus({ preventScroll: true });
}

window.theStudio = { open, close };
open();
