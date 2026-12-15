// Verifica dei contenuti e del generatore. Si lancia con:  node test/verifica.mjs
// 1) controlla che ogni segnaposto nei JSON sia noto
// 2) genera centinaia di ritratti casuali e cerca segnaposto rimasti, frasi vuote, doppioni

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { genera } from '../lib/generator.js';
import { creaRng } from '../lib/rng.js';

const radice = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const carica = (f) => JSON.parse(readFileSync(join(radice, f), 'utf-8'));
const dati = {
  colori: carica('colori.json'),
  struttura: carica('struttura.json'),
  frammenti: carica('frammenti.json'),
  contraddizioni: carica('contraddizioni.json'),
  nomi: carica('nomi.json'),
  toni: carica('toni.json')
};

let errori = 0;
const errore = (msg) => {
  errori++;
  console.error('ERRORE:', msg);
};

// ---------- 1. Lint dei segnaposto ----------
const GLOBALI = ['nazione', 'popolo', 'capitale', 'forma'];
const COLORE = ['c', 'C', 'c_del', 'c_nome'];
const SIMBOLO = ['s', 'S', 's_del', 's_nome'];

function controllaTesti(testi, ammessi, dove) {
  if (!Array.isArray(testi) || testi.length === 0) return errore(`${dove}: nessun testo`);
  for (const t of testi) {
    if (typeof t !== 'string' || !t.trim()) errore(`${dove}: testo vuoto`);
    for (const m of String(t).matchAll(/\{(\w+)\}/g)) {
      if (!ammessi.includes(m[1])) errore(`${dove}: segnaposto {${m[1]}} non ammesso in "${t.slice(0, 50)}"`);
    }
    if (/\s{2,}/.test(t)) errore(`${dove}: spazi doppi in "${t.slice(0, 50)}"`);
    if (!/[.!?»]$/.test(t.trim())) errore(`${dove}: manca il punto finale in "${t.slice(0, 50)}"`);
  }
}
function controllaOpzione(o, ammessi, dove, sezioni) {
  if (!o.id || !o.etichetta) errore(`${dove}: id o etichetta mancanti`);
  if (!sezioni.includes(o.sezione)) errore(`${dove}/${o.id}: sezione sconosciuta "${o.sezione}"`);
  if (!Array.isArray(o.tags) || o.tags.length === 0) errore(`${dove}/${o.id}: tag mancanti`);
  controllaTesti(o.testi, ammessi, `${dove}/${o.id}`);
}

const sezioniId = dati.frammenti.sezioni.map((s) => s.id);
for (const f of dati.colori.famiglie) {
  if (f.opzioni.length !== 3) errore(`colori/${f.id}: attese 3 opzioni, trovate ${f.opzioni.length}`);
  for (const o of f.opzioni) controllaOpzione(o, [...GLOBALI, ...COLORE], `colori/${f.id}`, sezioniId);
}
for (const g of dati.struttura.geometrie)
  for (const o of g.opzioni) controllaOpzione(o, GLOBALI, `geometrie/${g.id}`, sezioniId);
for (const o of dati.struttura.ruoli.opzioni)
  controllaOpzione(o, [...GLOBALI, ...SIMBOLO], 'ruoli', sezioniId);
for (const o of dati.struttura.posizioni.opzioni)
  controllaOpzione(o, [...GLOBALI, ...SIMBOLO], 'posizioni', sezioniId);
for (const o of dati.struttura.stili.opzioni) controllaOpzione(o, GLOBALI, 'stili', sezioniId);

for (const r of dati.frammenti.regole) {
  if (!sezioniId.includes(r.sezione)) errore(`regola ${r.richiede}: sezione sconosciuta`);
  controllaTesti(r.testi, GLOBALI, `regola ${r.richiede.join('+')}`);
}
for (const s of sezioniId) {
  controllaTesti(dati.frammenti.fallback[s], GLOBALI, `fallback/${s}`);
  controllaTesti(dati.frammenti.chiusure[s], GLOBALI, `chiusure/${s}`);
  controllaTesti(dati.frammenti.aperture[s].map((a) => a.testo), GLOBALI, `aperture/${s}`);
}
for (const r of dati.contraddizioni.regole) controllaTesti(r.testi, GLOBALI, `contraddizione ${r.richiede}`);
controllaTesti(dati.contraddizioni.fallback, GLOBALI, 'contraddizioni/fallback');

// Tag usati nelle regole che nessuna opzione produce mai (regola morta)
const tagProdotti = new Set();
const tutteOpzioni = [
  ...dati.colori.famiglie.flatMap((f) => f.opzioni),
  ...dati.struttura.geometrie.flatMap((g) => g.opzioni),
  ...dati.struttura.ruoli.opzioni,
  ...dati.struttura.posizioni.opzioni,
  ...dati.struttura.stili.opzioni
];
tutteOpzioni.forEach((o) => o.tags.forEach((t) => tagProdotti.add(t)));
const regoleTutte = [
  ...dati.frammenti.regole.map((r) => ({ ...r, dove: 'regola' })),
  ...dati.contraddizioni.regole.map((r) => ({ ...r, dove: 'contraddizione' }))
];
for (const r of regoleTutte)
  for (const t of r.richiede)
    if (!tagProdotti.has(t)) errore(`${r.dove} ${r.richiede.join('+')}: il tag "${t}" non è prodotto da nessuna opzione`);

// ---------- 2. Generazione casuale ----------
const rngScelte = creaRng(2024);
const casuale = (arr) => rngScelte.pick(arr);
const fam = dati.colori.famiglie;

function statoCasuale() {
  const nColori = 1 + rngScelte.int(4);
  const colori = [];
  const sceltaColori = {};
  for (let i = 0; i < nColori; i++) {
    const f = casuale(fam);
    const hex = '#' + String(i).padStart(2, '0') + 'aa' + String(f.id.length).padStart(2, '0');
    colori.push({ hex, famiglia: f.id, nome: f.nome, attivo: true });
    sceltaColori[hex] = casuale(f.opzioni).id;
  }
  const g = casuale(dati.struttura.geometrie);
  const conSimbolo = rngScelte.next() < 0.7;
  const sim = conSimbolo ? casuale(dati.struttura.simboli) : null;
  const ruoliOk = dati.struttura.ruoli.opzioni.filter((r) => !sim || !(r.escludi || []).includes(sim.id));
  return {
    colori,
    sceltaColori,
    geometria: g.id,
    significatoGeometria: casuale(g.opzioni).id,
    simbolo: sim ? sim.id : 'nessuno',
    ruolo: sim ? casuale(ruoliOk).id : '',
    posizione: sim ? casuale(dati.struttura.posizioni.opzioni).id : '',
    stile: casuale(dati.struttura.stili.opzioni).id,
    tono: 'enciclopedico',
    sonorita: casuale(dati.nomi.sonorita).id,
    nomeNazione: rngScelte.next() < 0.2 ? 'Montenuvola' : '',
    etnonimo: '',
    ipocrisia: rngScelte.next() < 0.7
  };
}

const N = 600;
const formeViste = {};
const nomiVisti = new Set();
let lunghezzaMax = 0;
for (let i = 0; i < N; i++) {
  const stato = statoCasuale();
  const r = genera(stato, dati, 1 + i * 17);
  const tutto = [r.forma, r.capitale, r.popolo, ...r.sezioni.map((s) => s.testo), r.ombre ? r.ombre.testo : ''].join('\n');
  if (/\{|\}|undefined|NaN|\[object/.test(tutto)) errore(`placeholder residuo nel ritratto ${i}: ${tutto.match(/.{0,30}(\{|\}|undefined|NaN|\[object).{0,30}/)[0]}`);
  if (r.avvisi.length) errore(`avvisi nel ritratto ${i}: ${r.avvisi.join('; ')}`);
  if (r.sezioni.length !== 5) errore(`sezioni != 5 nel ritratto ${i}`);
  for (const s of r.sezioni) {
    if (s.testo.length < 80) errore(`sezione ${s.id} troppo corta nel ritratto ${i}`);
    lunghezzaMax = Math.max(lunghezzaMax, s.testo.length);
    const frasi = s.testo.split(/(?<=[.!?»])\s+/);
    if (new Set(frasi).size !== frasi.length) errore(`frasi doppie in ${s.id}, ritratto ${i}`);
  }
  if (stato.ipocrisia && !r.ombre) errore(`ombre mancanti nel ritratto ${i}`);
  // determinismo: stesso stato + seed = stesso risultato
  const r2 = genera(stato, dati, 1 + i * 17);
  if (JSON.stringify(r) !== JSON.stringify(r2)) errore(`ritratto ${i} non deterministico`);
  formeViste[r.formaId] = (formeViste[r.formaId] || 0) + 1;
  nomiVisti.add(r.nazione);
}

console.log(`\nRitratti generati: ${N}, nomi diversi: ${nomiVisti.size}, sezione più lunga: ${lunghezzaMax} caratteri`);
console.log('Forme di governo:', formeViste);

// Un esempio da leggere
const esempio = {
  colori: [
    { hex: '#2e7d4f', famiglia: 'verde', nome: 'verde', attivo: true },
    { hex: '#f4f1e8', famiglia: 'bianco', nome: 'bianco', attivo: true },
    { hex: '#c8a24a', famiglia: 'giallo', nome: 'ocra', attivo: true }
  ],
  sceltaColori: { '#2e7d4f': 'foreste', '#f4f1e8': 'vette', '#c8a24a': 'sole-grano' },
  geometria: 'verticali',
  significatoGeometria: 'federazione',
  simbolo: 'stella',
  ruolo: 'corporazione',
  posizione: 'asta',
  stile: 'moderno',
  tono: 'enciclopedico',
  sonorita: 'latina',
  nomeNazione: '',
  etnonimo: '',
  ipocrisia: true
};
const r = genera(esempio, dati, 42);
console.log(`\n=== ${r.forma} (${r.sottotitolo}) ===`);
console.log(`Capitale: ${r.capitale} · Popolo: ${r.popolo} · ${r.epoca} · forma: ${r.formaId}`);
for (const s of r.sezioni) console.log(`\n## ${s.titolo}\n${s.testo}`);
if (r.ombre) console.log(`\n## ${r.ombre.titolo}\n${r.ombre.testo}`);
console.log('\nTag:', r.tags.join(', '));

if (errori) {
  console.error(`\n${errori} errori`);
  process.exit(1);
}
console.log('\nTutto ok.');
