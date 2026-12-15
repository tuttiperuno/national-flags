// Bandiere nazionali reali, raggruppate per proporzione ufficiale (stessi id di data/proportions.js: "altezza:larghezza").
// Fonte dei rapporti: Wikipedia, "List of aspect ratios of national flags". Ho incluso solo casi non controversi
// (es. niente Regno Unito o Argentina, che hanno rapporti diversi a seconda della versione della bandiera).
// code = codice ISO 3166-1 alpha-2, usato per caricare l'immagine da https://flagcdn.com/<code>.svg
// I nomi dei paesi non stanno qui: si ricavano dal codice nella lingua corrente (countryName in js/core/i18n.js).
const f = code => ({ code });

export const REAL_FLAGS = {
  '1:2': [
    f('ca'), f('au'), f('ie'), f('ng'), f('hr'),
    f('hu'), f('jm'), f('ph'), f('nz'), f('cu'),
    f('et'), f('lv'), f('si'), f('my'), f('kz'),
    f('am'), f('hn'), f('bs'), f('md'), f('by'),
    f('mn'), f('lk'), f('ly'), f('jo'), f('kw'),
    f('ae'), f('uz'), f('az'), f('me'),
    f('mk'), f('zw'), f('sd'),
  ],
  '2:3': [
    f('it'), f('fr'), f('jp'), f('es'), f('at'),
    f('nl'), f('pt'), f('ro'), f('ru'), f('ua'),
    f('gr'), f('cz'), f('sk'), f('in'), f('cn'),
    f('eg'), f('tr'), f('za'), f('ke'), f('co'),
    f('pe'), f('cl'), f('ve'), f('kr'), f('th'),
    f('vn'), f('id'), f('pk'), f('ma'), f('dz'),
    f('sa'), f('gh'), f('sg'), f('tn'), f('ge'),
    f('mt'), f('cy'), f('lb'), f('pa'), f('uy'),
    f('ec'), f('bo'), f('mg'), f('kh'), f('mm'),
  ],
  '3:5': [
    f('de'), f('bg'), f('lt'), f('lu'), f('bd'),
    f('cr'), f('sv'), f('ni'), f('ht'),
    f('tt'), f('bh'), f('bz'), f('gy'), f('gd'),
    f('li'), f('kg'), f('bi'), f('km'),
  ],
  '5:8': [
    f('se'), f('pl'), f('gt'), f('pw'),
  ],
  '10:19': [
    f('us'), f('lr'), f('mh'), f('fm'),
  ],
  '1:1': [
    f('ch'), f('va'),
  ],
};

/** Estrae `n` bandiere a caso (senza ripetizioni) per la proporzione indicata. */
export function randomRealFlags(ratioId, n = 5) {
  const pool = [...(REAL_FLAGS[ratioId] ?? [])];
  for (let i = pool.length - 1; i > 0; i--) {          // Fisher–Yates
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

export const flagImageURL = code => `https://flagcdn.com/${code}.svg`;
