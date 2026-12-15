import { register } from '../i18n.js';

register('it', 'Italiano', {
  'app.title': 'Analisi di una bandiera',
  'app.back': '← Bandiere',
  'app.reset': 'Ricomincia da capo',
  'app.resetConfirm': 'Cancellare tutte le rilevazioni?',
  'header.flagName': 'Bandiera',
  'header.flagNamePh': 'Nome (anche una bandiera inventata)',
  'header.language': 'Lingua',

  'preview.title': 'Anteprima testuale',
  'preview.copy': 'Copia testo',
  'preview.copied': 'Copiato!',
  'preview.flag': 'Bandiera: {name}',
  'preview.todo': 'Da compilare.',
  'preview.todoPartial': 'Scheda da completare.',

  'tab.prop': 'Proporzioni',
  'tab.reg': 'Regioni',
  'tab.col': 'Colori',

  // Proporzioni
  'prop.intro': 'Le proporzioni sono il rapporto tra altezza e lunghezza della bandiera (altezza : lunghezza). Scegli il rapporto che osservi.',
  'prop.preset': 'Rapporto altezza : lunghezza',
  'prop.custom': 'Altro',
  'prop.height': 'Altezza',
  'prop.length': 'Lunghezza',
  'prop.p.ratio': 'Proporzioni (altezza : lunghezza): {h} : {w}.',
  'prop.p.longer': 'La lunghezza è {r} volte l\'altezza.',
  'prop.p.square': 'La bandiera è quadrata.',
  'prop.p.taller': 'La bandiera è più alta che lunga: l\'altezza è {r} volte la lunghezza.',

  // Regioni
  'reg.intro': 'Come è suddiviso il campo della bandiera? Individua prima la suddivisione di base, poi l\'eventuale elemento sovrapposto.',
  'reg.base': 'Suddivisione di base',
  'reg.base.solid': 'Campo unico',
  'reg.base.horizontal': 'Fasce orizzontali',
  'reg.base.vertical': 'Fasce verticali',
  'reg.count': 'Numero di fasce',
  'reg.overlay': 'Elemento sovrapposto',
  'reg.overlay.none': 'Nessuno',
  'reg.overlay.triangle': 'Triangolo sul lato dell\'asta',
  'reg.overlay.canton': 'Cantone (rettangolo in alto vicino all\'asta)',
  'reg.overlay.cross': 'Croce centrata',
  'reg.overlay.nordicCross': 'Croce scandinava (spostata verso l\'asta)',
  'reg.overlay.saltire': 'Croce di Sant\'Andrea (diagonali)',
  'reg.hoistNote': 'L\'asta è il lato della bandiera fissato al palo.',
  'reg.p.solid': 'Il campo è unico, senza suddivisioni.',
  'reg.p.horizontal': 'Il campo è diviso in {n} fasce orizzontali.',
  'reg.p.vertical': 'Il campo è diviso in {n} fasce verticali.',
  'reg.p.triangle': 'Sul campo è sovrapposto un triangolo con la base sul lato dell\'asta.',
  'reg.p.canton': 'Sul campo è sovrapposto un cantone, in alto vicino all\'asta.',
  'reg.p.cross': 'Sul campo è sovrapposta una croce centrata.',
  'reg.p.nordicCross': 'Sul campo è sovrapposta una croce scandinava, spostata verso l\'asta.',
  'reg.p.saltire': 'Sul campo è sovrapposta una croce di Sant\'Andrea (le due diagonali).',
  'reg.p.total': 'Regioni da colorare: {n}.',

  'region.field': 'Campo',
  'region.h': 'Fascia orizzontale {n} (dall\'alto)',
  'region.v': 'Fascia verticale {n} (dal lato dell\'asta)',
  'region.ov.triangle': 'Triangolo',
  'region.ov.canton': 'Cantone',
  'region.ov.cross': 'Croce',
  'region.ov.nordicCross': 'Croce scandinava',
  'region.ov.saltire': 'Croce di Sant\'Andrea',

  // Colori
  'col.intro': 'Scegli il colore di ogni regione.',
  'col.needRegions': 'Completa prima la scheda Regioni.',
  'col.custom': 'Altro colore',
  'col.shade': 'Tonalità di riferimento (facoltativa)',
  'col.noShade': 'Nessuna',
  'col.p.region': '{region}: {color}.',
  'col.p.regionShade': '{region}: {color} (tonalità {origin}, {hex}).',
  'col.p.missing': '{region}: colore da scegliere.',
  'col.p.summary': 'Colori distinti: {n} ({list}).',

  // Nomi dei colori della palette (chiave = nome italiano in core/palette.js)
  'color.green': 'verde', 'color.white': 'bianco', 'color.red': 'rosso', 'color.blue': 'blu',
  'color.black': 'nero', 'color.gold': 'oro', 'color.orange': 'arancione', 'color.yellow': 'giallo',

  // Paesi di origine delle tonalità
  'country.italia': 'Italia', 'country.francia': 'Francia', 'country.germania': 'Germania',
  'country.irlanda': 'Irlanda', 'country.bhutan': 'Bhutan', 'country.svezia': 'Svezia',
  'country.galles': 'Galles', 'country.spagna': 'Spagna'
});
