// THE STUDIO's words, in the site's three languages. The catalogues are resources/i18n/<locale>/game.json
// (ICU MessageFormat, checked by `npm run i18n:check` with the rest of the site's). The game loads the one
// for its page's language: the site build copies them beside the bundle as i18n/<locale>.json, stamped with
// a content hash (__TSG_I18N__) so a deploy never pairs new code with old words; `npm run game` serves them
// from resources/i18n/ directly.
//
// Every string is looked up when it is shown, never kept, so switching language (setLocale, then
// paint the stage) changes everything the game says from then on.
import { IntlMessageFormat } from 'intl-messageformat';

const LOCALES = ['en', 'it', 'hy'];
const TAG = { en: 'en-GB', it: 'it-IT', hy: 'hy-AM' };
const STAMP = typeof __TSG_I18N__ !== 'undefined' ? '?v=' + __TSG_I18N__ : '';
let L = null, C = {}, fmt = new Map(), group = new Map();

async function fetchCatalog(l) {
  const r = await fetch(new URL(`i18n/${l}.json${STAMP}`, import.meta.url));
  if (!r.ok) throw new Error(`${l}: ${r.status}`);
  return r.json();
}

// Resolves once the first language is in (proto.js waits for it, having downloaded alongside).
let wordsIn; export const ready = new Promise(r => { wordsIn = r; });

// Load a language (anything else falls back to English). Resolves once its words are in.
export async function setLocale(want) {
  const l = LOCALES.includes(want) ? want : 'en';
  if (l === L) return;
  let c;
  try { c = await fetchCatalog(l); } catch (e) { if (l === 'en') throw e; return setLocale('en'); }
  L = l; C = c; fmt = new Map(); group = new Map(); wordsIn();
}

export const locale = () => L || 'en';
export const tag = () => TAG[locale()];

// One message, formatted. Tags in a message (<osm>…</osm>) take functions in args; the parts are joined.
export function t(key, args) {
  const m = C[key];
  if (m == null) return key;
  let f = fmt.get(key);
  if (!f) { f = new IntlMessageFormat(m, tag()); fmt.set(key, f); }
  const out = f.format(args);
  return Array.isArray(out) ? out.join('') : out;
}

// A numbered set of lines (lines.may.0, lines.may.1, …), for the bubbles.
export function lines(prefix) {
  let g = group.get(prefix);
  if (!g) { g = []; for (let i = 0; `${prefix}.${i}` in C; i++) g.push(t(`${prefix}.${i}`)); group.set(prefix, g); }
  return g;
}

// Numbers, money and dates in the language's own format. Chrome ships no Armenian locale data (Intl with
// hy-AM falls back to en-US), so Armenian is formatted here from CLDR's Eastern Armenian patterns, as the
// site does (amp.i18n/number, amp.i18n/date): 41 343 €, հնգ, 14 մյս.
const HY_MONTHS = ['հնվ', 'փտվ', 'մրտ', 'ապր', 'մյս', 'հնս', 'հլս', 'օգս', 'սեպ', 'հոկ', 'նոյ', 'դեկ'];
const HY_DAYS = ['կիր', 'երկ', 'երք', 'չրք', 'հնգ', 'ուր', 'շբթ'];
const hyNum = s => s.replace(/,/g, ' ').replace('.', ',');
export const num = n => locale() === 'hy' ? hyNum(n.toLocaleString('en-US')) : n.toLocaleString(tag());
export function money(v, { sign = false } = {}) {
  const frac = { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: Number.isInteger(v) ? 0 : 2, signDisplay: sign ? 'always' : 'auto' };
  const s = locale() === 'hy'
    ? hyNum(new Intl.NumberFormat('en-US', frac).format(v)) + ' €'
    : new Intl.NumberFormat(tag(), { style: 'currency', currency: 'EUR', ...frac }).format(v);
  return s.replace('-', '−');
}
export function date(iso) {
  const d = new Date(iso + 'T12:00:00Z');
  if (locale() === 'hy') return `${HY_DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${HY_MONTHS[d.getUTCMonth()]}`;
  return new Intl.DateTimeFormat(tag(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(d);
}

// Fill the stage's static words: [data-t] sets the text, [data-t-label] the aria-label, [data-t-html] markup
// (its tags become links: <osm> → OpenStreetMap's copyright page).
const LINKS = { osm: 'https://www.openstreetmap.org/copyright' };
export function paint(root) {
  root.lang = locale();
  for (const el of root.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of root.querySelectorAll('[data-t-label]')) el.setAttribute('aria-label', t(el.dataset.tLabel));
  for (const el of root.querySelectorAll('[data-t-html]')) {
    const tags = Object.fromEntries(Object.entries(LINKS).map(([k, href]) => [k, c => `<a href="${href}" target="_blank" rel="noopener">${c.join('')}</a>`]));
    el.innerHTML = t(el.dataset.tHtml, tags);
  }
}
