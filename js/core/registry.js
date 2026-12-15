// Elenco delle app della suite. Per aggiungerne una: nuova cartella in /apps + una riga qui.
export const APPS = [
  { id: 'flag-generator', icon: '🎨', title: 'Flag Generator',
    description: 'Costruisci una bandiera: proporzioni, regioni, colori ufficiali, emblemi.',
    path: 'apps/flag-generator/index.html', ready: true },
  { id: 'flag-analysis', icon: '🔍', title: 'Analisi di una bandiera',
    description: 'Osserva una bandiera esistente: proporzioni, regioni, colori.',
    path: 'apps/analisi-bandiera/index.html', ready: true },
  { id: 'nation-portrait', icon: '📜', title: 'Ritratto della Nazione',
    description: 'Dalla bandiera alla storia di un paese che non esiste.',
    path: 'apps/ritratto-nazione/index.html', ready: true },
  { id: 'flag-quiz', icon: '❓', title: 'Flag Quiz',
    description: 'Indovina la bandiera (in arrivo).', path: '#', ready: false },
];
