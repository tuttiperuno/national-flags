// Colori dalla palette ufficiale della suite (js/core/palette.js), raggruppati per colore.
// I nomi dei colori e dei paesi vengono dalla palette (color.* in js/core/messages.js, paesi dal codice ISO).
import { PALETTE, colorName as paletteColorName, originName as paletteOriginName } from '../../../js/core/palette.js';
import { getLang } from '../../../js/core/i18n.js';

/** [{ key, shades: [{ origin, hex }] }] nell'ordine della palette. */
export const FAMILIES = (() => {
  const map = new Map();
  PALETTE.forEach(c => {
    if (!map.has(c.color)) map.set(c.color, { key: c.color, shades: [] });
    map.get(c.color).shades.push({ origin: c.origin, hex: c.hex });
  });
  return [...map.values()];
})();

export const originName = origin => paletteOriginName({ origin });
// Nei testi i nomi dei colori vanno in minuscolo ("Fascia 1: verde."); i colori personalizzati mostrano il codice HEX.
export const colorName = c => (c.key === 'custom' ? c.hex.toUpperCase() : paletteColorName({ color: c.key }).toLocaleLowerCase(getLang()));
// Due tonalita' dello stesso colore contano come un solo colore.
export const colorId = c => (c.key === 'custom' ? 'custom:' + c.hex.toLowerCase() : c.key);
