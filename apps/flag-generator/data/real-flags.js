// Bandiere nazionali reali, raggruppate per proporzione ufficiale (stessi id di data/proportions.js: "altezza:larghezza").
// Fonte dei rapporti: Wikipedia, "List of aspect ratios of national flags". Ho incluso solo casi non controversi
// (es. niente Regno Unito o Argentina, che hanno rapporti diversi a seconda della versione della bandiera).
// code = codice ISO 3166-1 alpha-2, usato per caricare l'immagine da https://flagcdn.com/<code>.svg
const f = (code, name) => ({ code, name });

export const REAL_FLAGS = {
  '1:2': [
    f('ca', 'Canada'), f('au', 'Australia'), f('ie', 'Irlanda'), f('ng', 'Nigeria'), f('hr', 'Croazia'),
    f('hu', 'Ungheria'), f('jm', 'Giamaica'), f('ph', 'Filippine'), f('nz', 'Nuova Zelanda'), f('cu', 'Cuba'),
    f('et', 'Etiopia'), f('lv', 'Lettonia'), f('si', 'Slovenia'), f('my', 'Malesia'), f('kz', 'Kazakistan'),
    f('am', 'Armenia'), f('hn', 'Honduras'), f('bs', 'Bahamas'), f('md', 'Moldavia'), f('by', 'Bielorussia'),
    f('mn', 'Mongolia'), f('lk', 'Sri Lanka'), f('ly', 'Libia'), f('jo', 'Giordania'), f('kw', 'Kuwait'),
    f('ae', 'Emirati Arabi Uniti'), f('uz', 'Uzbekistan'), f('az', 'Azerbaigian'), f('me', 'Montenegro'),
    f('mk', 'Macedonia del Nord'), f('zw', 'Zimbabwe'), f('sd', 'Sudan'),
  ],
  '2:3': [
    f('it', 'Italia'), f('fr', 'Francia'), f('jp', 'Giappone'), f('es', 'Spagna'), f('at', 'Austria'),
    f('nl', 'Paesi Bassi'), f('pt', 'Portogallo'), f('ro', 'Romania'), f('ru', 'Russia'), f('ua', 'Ucraina'),
    f('gr', 'Grecia'), f('cz', 'Cechia'), f('sk', 'Slovacchia'), f('in', 'India'), f('cn', 'Cina'),
    f('eg', 'Egitto'), f('tr', 'Turchia'), f('za', 'Sudafrica'), f('ke', 'Kenya'), f('co', 'Colombia'),
    f('pe', 'Perù'), f('cl', 'Cile'), f('ve', 'Venezuela'), f('kr', 'Corea del Sud'), f('th', 'Thailandia'),
    f('vn', 'Vietnam'), f('id', 'Indonesia'), f('pk', 'Pakistan'), f('ma', 'Marocco'), f('dz', 'Algeria'),
    f('sa', 'Arabia Saudita'), f('gh', 'Ghana'), f('sg', 'Singapore'), f('tn', 'Tunisia'), f('ge', 'Georgia'),
    f('mt', 'Malta'), f('cy', 'Cipro'), f('lb', 'Libano'), f('pa', 'Panama'), f('uy', 'Uruguay'),
    f('ec', 'Ecuador'), f('bo', 'Bolivia'), f('mg', 'Madagascar'), f('kh', 'Cambogia'), f('mm', 'Myanmar'),
  ],
  '3:5': [
    f('de', 'Germania'), f('bg', 'Bulgaria'), f('lt', 'Lituania'), f('lu', 'Lussemburgo'), f('bd', 'Bangladesh'),
    f('cr', 'Costa Rica'), f('sv', 'El Salvador'), f('ni', 'Nicaragua'), f('ht', 'Haiti'),
    f('tt', 'Trinidad e Tobago'), f('bh', 'Bahrein'), f('bz', 'Belize'), f('gy', 'Guyana'), f('gd', 'Grenada'),
    f('li', 'Liechtenstein'), f('kg', 'Kirghizistan'), f('bi', 'Burundi'), f('km', 'Comore'),
  ],
  '5:8': [
    f('se', 'Svezia'), f('pl', 'Polonia'), f('gt', 'Guatemala'), f('pw', 'Palau'),
  ],
  '10:19': [
    f('us', 'Stati Uniti'), f('lr', 'Liberia'), f('mh', 'Isole Marshall'), f('fm', 'Micronesia'),
  ],
  '1:1': [
    f('ch', 'Svizzera'), f('va', 'Città del Vaticano'),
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
