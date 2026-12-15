// Colori dalla palette ufficiale della suite (js/core/palette.js), raggruppati per nome.
// I nomi in palette sono in italiano: qui si associano a chiavi traducibili (color.*, country.*).
import { PALETTE } from '../../../js/core/palette.js';
import { tOr } from '../i18n.js';

const NAME_KEYS = {
  Verde: 'green', Bianco: 'white', Rosso: 'red', Blu: 'blue',
  Nero: 'black', Oro: 'gold', Arancione: 'orange', Giallo: 'yellow'
};
// Un colore nuovo in palette funziona subito: se non e' in NAME_KEYS usa il nome cosi' com'e'.
export const keyOf = name => NAME_KEYS[name] || name.toLowerCase();

/** [{ key, name, shades: [{ origin, hex }] }] nell'ordine della palette. */
export const FAMILIES = (() => {
  const map = new Map();
  PALETTE.forEach(c => {
    const key = keyOf(c.name);
    if (!map.has(key)) map.set(key, { key, name: c.name, shades: [] });
    map.get(key).shades.push({ origin: c.origin, hex: c.hex });
  });
  return [...map.values()];
})();

export const originName = o => tOr('country.' + o.toLowerCase(), o);
export const colorName = c => (c.key === 'custom' ? c.hex.toUpperCase() : tOr('color.' + c.key, c.name || c.key));
// Due tonalita' dello stesso colore contano come un solo colore.
export const colorId = c => (c.key === 'custom' ? 'custom:' + c.hex.toLowerCase() : c.key);
