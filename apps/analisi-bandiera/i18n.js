// Multilingua minimale. Per aggiungere una lingua: nuovo file in lang/ (copia di it.js)
// e un import in main.js. Le chiavi mancanti ricadono sull'italiano.
const dicts = {};
let current = 'it';

export function register(code, nativeName, dict) { dicts[code] = { name: nativeName, dict }; }
export const languages = () => Object.keys(dicts).map(code => ({ code, name: dicts[code].name }));
export const getLang = () => current;
export function setLang(code) {
  if (!dicts[code]) return;
  current = code;
  document.documentElement.lang = code;
}

const lookup = key => dicts[current]?.dict[key] ?? dicts.it?.dict[key];

export function t(key, params) {
  const s = lookup(key) ?? key;
  return params ? s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? params[k] : m)) : s;
}
/** Come t(), ma con testo di riserva se la chiave non esiste (utile per i dati della palette). */
export const tOr = (key, fallback) => lookup(key) ?? fallback ?? key;

export const num = n => new Intl.NumberFormat(current, { maximumFractionDigits: 2 }).format(n);
export function list(arr) {
  try { return new Intl.ListFormat(current, { style: 'long', type: 'conjunction' }).format(arr); }
  catch { return arr.join(', '); }
}
export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
  root.querySelectorAll('[data-i18n-placeholder]').forEach(n => { n.placeholder = t(n.dataset.i18nPlaceholder); });
}
