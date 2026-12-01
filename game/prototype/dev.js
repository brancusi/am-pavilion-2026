// THE STUDIO, development only (loaded with ?dev): listens to the dev server (game/tools/serve.mjs). The page
// boots into the state last pushed with `npm run game:state`, takes new states as they come, and reloads when
// a file changes (landing back in the same state). A small tag in the corner says it's wired.
export function attach({ apply }) {
  const tag = document.createElement('div');
  tag.textContent = 'dev';
  tag.style.cssText = 'position:fixed;right:6px;bottom:6px;z-index:2000;font:500 10px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;padding:4px 6px;background:#ffe800;color:#1d1a17;pointer-events:none;opacity:.85';
  document.body.append(tag);
  const go = s => { if (s) { tag.title = JSON.stringify(s); apply(s); } };
  fetch('/__dev/state').then(r => r.json()).then(go).catch(() => {});
  const es = new EventSource('/__dev/events');
  es.addEventListener('state', e => go(JSON.parse(e.data)));
  es.addEventListener('reload', () => location.reload());
  es.onerror = () => { tag.style.background = '#ff48b0'; };
  es.onopen = () => { tag.style.background = '#ffe800'; };
}
