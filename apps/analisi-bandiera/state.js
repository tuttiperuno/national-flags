// Stato dell'analisi, salvataggio locale e regole condivise tra le schede.
import { t } from './i18n.js';

const KEY = 'analisi-bandiera:v2';

const fresh = () => ({
  lang: 'it',
  name: '',
  prop: { preset: null, h: 2, w: 3 },        // preset: '2:3' | ... | 'custom' | null
  reg: { base: null, count: 3, overlay: 'none' },
  col: { assign: {} }                          // chiave regione -> { key, name, hex?, origin? }
});

function load() {
  const f = fresh();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      return { ...f, ...s, prop: { ...f.prop, ...s.prop }, reg: { ...f.reg, ...s.reg }, col: { ...f.col, ...s.col } };
    }
  } catch { /* storage non disponibile: si lavora in memoria */ }
  return f;
}

export const state = load();
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignora */ } }
export function resetState(lang) { Object.assign(state, fresh(), { lang }); save(); }

// Collegamento con main.js: aggiornare anteprima/schede, oppure ridisegnare il pannello.
let onChange = () => {}, onRerender = () => {};
export function setHandlers(change, rerender) { onChange = change; onRerender = rerender; }
export function changed() { save(); onChange(); }
export function rerender() { onRerender(); }

/** Regioni da colorare, derivate dalla scheda Regioni. */
export function getRegions(st = state) {
  const r = st.reg, out = [];
  if (!r.base) return out;
  if (r.base === 'solid') out.push({ key: 'field', label: ['region.field'] });
  else {
    const p = r.base === 'horizontal' ? 'h' : 'v';
    for (let i = 1; i <= r.count; i++) out.push({ key: p + i, label: ['region.' + p, { n: i }] });
  }
  if (r.overlay && r.overlay !== 'none') out.push({ key: 'ov', label: ['region.ov.' + r.overlay] });
  return out;
}
export const regionLabel = reg => t(reg.label[0], reg.label[1]);
