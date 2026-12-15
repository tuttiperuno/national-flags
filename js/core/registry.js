// Elenco delle app della suite. Per aggiungerne una: nuova cartella in /apps + una riga qui
// + le chiavi app.<id>.title e app.<id>.description in js/core/messages.js (in it, en e fr).
export const APPS = [
  { id: 'flag-generator',  icon: '🎨', path: 'apps/flag-generator/index.html',    ready: true },
  { id: 'flag-analysis',   icon: '🔍', path: 'apps/analisi-bandiera/index.html',  ready: true },
  { id: 'nation-portrait', icon: '📜', path: 'apps/ritratto-nazione/index.html',  ready: true },
  { id: 'flag-quiz',       icon: '❓', path: '#',                                 ready: false },
];