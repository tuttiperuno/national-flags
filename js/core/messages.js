// Testi comuni a tutta la suite: hub, navigazione, selettore di lingua, nomi dei colori, schede delle app.
// Ogni app ha i suoi testi in apps/<app>/messages.js. Le chiavi devono essere uguali nelle tre lingue
// (lo verifica: node tools/check-i18n.mjs).
//
// Per aggiungere un'app all'hub servono le chiavi  app.<id>.title  e  app.<id>.description.
// Eccezioni sui nomi dei paesi (altrimenti li fornisce il browser): country.<codice ISO minuscolo>, in tutte e tre le lingue.
// In francese, prima di : ; ! ? va uno spazio non separabile (\u00a0).
export default {
  it: {
    'site.name': 'Bandiere',
    'site.title': 'Bandiere – suite di app',
    'site.tagline': 'Una suite di app sulle bandiere',
    'site.version': 'Versione {version}',
    'nav.hub': '← Bandiere',
    'nav.back': 'Indietro',
    'nav.next': 'Avanti',
    'nav.steps': 'Navigazione tra i passi',
    'lang.label': 'Lingua',

    'app.flag-generator.title': 'Flag Generator',
    'app.flag-generator.description': 'Costruisci una bandiera: proporzioni, regioni, colori ufficiali, emblemi.',
    'app.flag-quiz.title': 'Flag Quiz',
    'app.flag-quiz.description': 'Indovina la bandiera (in arrivo).',

    'app.flag-analysis.title': 'Analisi di una bandiera',
    'app.flag-analysis.description': 'Osserva una bandiera esistente: proporzioni, regioni, colori.',
    'app.nation-portrait.title': 'Ritratto della Nazione',
    'app.nation-portrait.description': 'Dalla bandiera alla storia di un paese che non esiste.',

    'color.green': 'Verde', 'color.white': 'Bianco', 'color.red': 'Rosso', 'color.blue': 'Blu',
    'color.black': 'Nero', 'color.gold': 'Oro', 'color.orange': 'Arancione', 'color.yellow': 'Giallo',

    'country.wales': 'Galles',
    'country.my': 'Malesia',
    'country.mm': 'Myanmar',
  },

  en: {
    'site.name': 'Flags',
    'site.title': 'Flags – app suite',
    'site.tagline': 'A suite of apps about flags',
    'site.version': 'Version {version}',
    'nav.hub': '← Flags',
    'nav.back': 'Back',
    'nav.next': 'Next',
    'nav.steps': 'Navigation between steps',
    'lang.label': 'Language',

    'app.flag-generator.title': 'Flag Generator',
    'app.flag-generator.description': 'Build a flag: proportions, sections, official colours, emblems.',
    'app.flag-quiz.title': 'Flag Quiz',
    'app.flag-quiz.description': 'Guess the flag (coming soon).',


    'app.flag-analysis.title': 'Flag Analysis',
    'app.flag-analysis.description': 'Look closely at an existing flag: proportions, sections, colours.',
    'app.nation-portrait.title': 'Portrait of a Nation',
    'app.nation-portrait.description': 'From a flag to the story of a country that doesn’t exist.',

    'color.green': 'Green', 'color.white': 'White', 'color.red': 'Red', 'color.blue': 'Blue',
    'color.black': 'Black', 'color.gold': 'Gold', 'color.orange': 'Orange', 'color.yellow': 'Yellow',

    'country.wales': 'Wales',
    'country.my': 'Malaysia',
    'country.mm': 'Myanmar',
  },

  fr: {
    'site.name': 'Drapeaux',
    'site.title': 'Drapeaux – suite d’applications',
    'site.tagline': 'Une suite d’applications sur les drapeaux',
    'site.version': 'Version {version}',
    'nav.hub': '← Drapeaux',
    'nav.back': 'Retour',
    'nav.next': 'Suivant',
    'nav.steps': 'Navigation entre les étapes',
    'lang.label': 'Langue',

    'app.flag-generator.title': 'Générateur de drapeaux',
    'app.flag-generator.description': 'Construisez un drapeau\u00a0: proportions, zones, couleurs officielles, emblèmes.',
    'app.flag-quiz.title': 'Quiz des drapeaux',
    'app.flag-quiz.description': 'Devinez le drapeau (bientôt disponible).',


    'app.flag-analysis.title': 'Analyse d’un drapeau',
    'app.flag-analysis.description': 'Observez un drapeau existant\u00a0: proportions, zones, couleurs.',
    'app.nation-portrait.title': 'Portrait d’une nation',
    'app.nation-portrait.description': 'Du drapeau à l’histoire d’un pays qui n’existe pas.',

    'color.green': 'Vert', 'color.white': 'Blanc', 'color.red': 'Rouge', 'color.blue': 'Bleu',
    'color.black': 'Noir', 'color.gold': 'Or', 'color.orange': 'Orange', 'color.yellow': 'Jaune',

    'country.wales': 'Pays de Galles',
    'country.my': 'Malaisie',
    'country.mm': 'Myanmar (Birmanie)',
  },
};
