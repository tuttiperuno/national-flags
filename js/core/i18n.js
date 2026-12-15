// Internazionalizzazione condivisa da tutte le app della suite (italiano, inglese, francese).
//
// Come si usa in un'app:
//   1. un file di dizionari  { it: {...}, en: {...}, fr: {...} }  con chiavi "a.b.c" (vedi js/core/messages.js);
//   2. nel punto d'ingresso dell'app:  registerMessages(dizionari);  initI18n();
//   3. nel codice:  t('chiave'), t('chiave', { nome: 'x' }) per i segnaposto {nome},
//      t('chiave', { count: n }) per i plurali (chiavi chiave_one / chiave_other, ecc.);
//   4. nell'HTML:  <h1 data-i18n="chiave">Testo italiano di riserva</h1>
//                  <nav data-i18n-attr="aria-label:chiave; title:altra.chiave">
//   5. quando la lingua cambia: onLangChange(funzione) per ridisegnare ciò che è costruito da JS.
// La lingua scelta si salva nel browser ed è la stessa per tutte le app (stesso dominio).
// Si può forzare con ?lang=fr nell'indirizzo. Se manca una traduzione si usa l'italiano, poi la chiave stessa.
import COMMON from './messages.js';

export const LANGS = [
  { code: 'it', name: 'Italiano' },
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' },
];
export const DEFAULT_LANG = 'it';
const STORAGE_KEY = 'flags.lang';

const messages = Object.fromEntries(LANGS.map(l => [l.code, {}]));
const listeners = new Set();
const isSupported = code => LANGS.some(l => l.code === code);

/** Aggiunge i dizionari di un'app: { it: {...}, en: {...}, fr: {...} }. */
export function registerMessages(dict) {
  for (const code of Object.keys(messages)) Object.assign(messages[code], dict[code] ?? {});
}
registerMessages(COMMON);

/** Lingua iniziale: ?lang= nell'indirizzo, poi scelta salvata, poi lingua del browser, poi italiano. */
function detectLang() {
  try {
    const fromUrl = new URLSearchParams(location.search).get('lang');
    if (isSupported(fromUrl)) { saveLang(fromUrl); return fromUrl; }
  } catch { /* fuori dal browser */ }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isSupported(saved)) return saved;
  } catch { /* localStorage non disponibile */ }
  try {
    for (const l of navigator.languages ?? [navigator.language]) {
      const code = String(l).slice(0, 2).toLowerCase();
      if (isSupported(code)) return code;
    }
  } catch { /* fuori dal browser */ }
  return DEFAULT_LANG;
}
function saveLang(code) {
  try { localStorage.setItem(STORAGE_KEY, code); } catch { /* si usa solo per questa pagina */ }
}

let lang = detectLang();
export const getLang = () => lang;

const lookup = key => messages[lang][key] ?? messages[DEFAULT_LANG][key];

/** Traduce una chiave. params: segnaposto {nome}; params.count sceglie la forma plurale (chiave_one, chiave_other…). */
export function t(key, params = {}) {
  let msg;
  if (params.count !== undefined) {
    const form = new Intl.PluralRules(lang).select(params.count);
    msg = lookup(`${key}_${form}`) ?? lookup(`${key}_other`);
  }
  msg ??= lookup(key);
  if (msg === undefined) { console.warn(`[i18n] chiave mancante: ${key}`); return key; }
  return msg.replace(/\{(\w+)\}/g, (whole, name) => (name in params ? params[name] : whole));
}

/** Numero scritto secondo la lingua corrente (2,5 in italiano e francese, 2.5 in inglese). */
export const num = n => new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }).format(n);
/** Elenco a parole: "rosso, bianco e verde" / "red, white and green" / "rouge, blanc et vert". */
export function list(items) {
  try { return new Intl.ListFormat(lang, { style: 'long', type: 'conjunction' }).format(items); }
  catch { return items.join(', '); }
}

/** Come t(), ma se la chiave non esiste restituisce `fallback`: per testi che vengono da dati esterni (es. i JSON dei contenuti). */
export const tOr = (key, fallback) => (lookup(key) !== undefined ? t(key) : fallback);

const regionNames = {};
/** Nome di un paese nella lingua corrente, dal codice ISO (it, fr, gb…). Eccezioni: chiave country.<codice>. */
export function countryName(code) {
  const lower = code.toLowerCase();
  const own = messages[lang][`country.${lower}`];   // solo nella lingua corrente: niente ripiego sull'italiano
  if (own) return own;
  try {
    regionNames[lang] ??= new Intl.DisplayNames([lang], { type: 'region' });
    return regionNames[lang].of(lower.toUpperCase()) ?? lower.toUpperCase();
  } catch { return lower.toUpperCase(); }
}

/** Applica le traduzioni agli elementi con data-i18n / data-i18n-attr dentro `root`. */
export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
  root.querySelectorAll('[data-i18n-attr]').forEach(n => {
    for (const pair of n.dataset.i18nAttr.split(';')) {
      const [attr, key] = pair.split(':').map(s => s.trim());
      if (attr && key) n.setAttribute(attr, t(key));
    }
  });
}

/** Da chiamare una volta, all'avvio dell'app: imposta <html lang> e traduce l'HTML statico. */
export function initI18n() {
  document.documentElement.lang = lang;
  applyStatic();
}

export function onLangChange(fn) { listeners.add(fn); }

export function setLang(code) {
  if (!isSupported(code) || code === lang) return;
  lang = code;
  saveLang(code);
  initI18n();
  listeners.forEach(fn => fn(lang));
}
