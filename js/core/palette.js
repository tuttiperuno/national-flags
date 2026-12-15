import { t, countryName } from './i18n.js';

// Colori "ufficiali". ATTENZIONE: valori indicativi, da verificare con le fonti ufficiali di ciascun paese.
// color  = chiave del nome (color.<color> in js/core/messages.js); origin = codice ISO del paese ('wales' ha una chiave propria)
export const PALETTE = [
  { color: 'green',  origin: 'it',    hex: '#008C45' },
  { color: 'white',  origin: 'it',    hex: '#F4F5F0' },
  { color: 'red',    origin: 'it',    hex: '#CD212A' },
  { color: 'blue',   origin: 'fr',    hex: '#0055A4' },
  { color: 'red',    origin: 'fr',    hex: '#EF4135' },
  { color: 'white',  origin: 'fr',    hex: '#FFFFFF' },
  { color: 'black',  origin: 'de',    hex: '#000000' },
  { color: 'red',    origin: 'de',    hex: '#DD0000' },
  { color: 'gold',   origin: 'de',    hex: '#FFCE00' },
  { color: 'green',  origin: 'ie',    hex: '#169B62' },
  { color: 'orange', origin: 'ie',    hex: '#FF883E' },
  { color: 'yellow', origin: 'bt',    hex: '#FFD520' },
  { color: 'orange', origin: 'bt',    hex: '#FF4E12' },
  { color: 'blue',   origin: 'se',    hex: '#006AA7' },
  { color: 'yellow', origin: 'se',    hex: '#FECC02' },
  { color: 'red',    origin: 'wales', hex: '#C8102E' },
  { color: 'green',  origin: 'wales', hex: '#00B140' },
  { color: 'red',    origin: 'es',    hex: '#AA151B' },
  { color: 'yellow', origin: 'es',    hex: '#F1BF00' },
];

export const colorName = c => t(`color.${c.color}`);
export const originName = c => (c.origin === 'wales' ? t('country.wales') : countryName(c.origin));
