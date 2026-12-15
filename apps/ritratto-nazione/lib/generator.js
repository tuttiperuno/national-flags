// Il generatore: dalle scelte dell'utente al "ritratto" della nazione.
// Nessuna dipendenza dal browser: si può provare anche con Node.

import { creaRng } from './rng.js';
import { cap, ctxColore, ctxSimbolo, riempi } from './testo.js';
import { generaNome, generaCapitale, derivaEtnonimo } from './names.js';

// Quante frasi al massimo per sezione prima di fermarsi con le regole incrociate.
const MAX_FRASI_PER_SEZIONE = 4;

export function coloriAttivi(stato) {
  return (stato.colori || []).filter((c) => c.attivo !== false);
}

// Trasforma lo stato del wizard in una lista di "scelte": ognuna è un'opzione
// dei JSON (con i suoi tag e i suoi testi) più il contesto per i segnaposto.
export function raccogliScelte(stato, dati) {
  const scelte = [];
  const visti = new Set();

  for (const col of coloriAttivi(stato)) {
    const fam = dati.colori.famiglie.find((f) => f.id === col.famiglia);
    const opz = fam && fam.opzioni.find((o) => o.id === (stato.sceltaColori || {})[col.hex]);
    if (!opz) continue;
    const chiave = fam.id + ':' + opz.id;
    if (visti.has(chiave)) continue; // due colori nella stessa famiglia con la stessa risposta
    visti.add(chiave);
    scelte.push({ tipo: 'colore', opzione: opz, ctx: ctxColore(col.nome) });
  }

  const geom = dati.struttura.geometrie.find((g) => g.id === stato.geometria);
  const opzGeom = geom && geom.opzioni.find((o) => o.id === stato.significatoGeometria);
  if (opzGeom) scelte.push({ tipo: 'geometria', opzione: opzGeom, ctx: {} });

  const sim = dati.struttura.simboli.find((s) => s.id === stato.simbolo);
  if (sim) {
    const ctx = ctxSimbolo(sim);
    const ruolo = dati.struttura.ruoli.opzioni.find((o) => o.id === stato.ruolo);
    const pos = dati.struttura.posizioni.opzioni.find((o) => o.id === stato.posizione);
    if (ruolo) scelte.push({ tipo: 'ruolo', opzione: ruolo, ctx });
    if (pos) scelte.push({ tipo: 'posizione', opzione: pos, ctx });
  }

  const stile = dati.struttura.stili.opzioni.find((o) => o.id === stato.stile);
  if (stile) scelte.push({ tipo: 'stile', opzione: stile, ctx: {} });

  return scelte;
}

function sceglieForma(tags, forme) {
  let migliore = forme[0];
  let punteggioMigliore = -Infinity;
  for (const f of forme) {
    if (f.serve && !f.serve.every((t) => tags.has(t))) continue;
    let p = f.base || 0;
    for (const [tag, peso] of Object.entries(f.pesi)) if (tags.has(tag)) p += peso;
    if (p > punteggioMigliore) {
      punteggioMigliore = p;
      migliore = f;
    }
  }
  return migliore;
}

// Regole che scattano quando TUTTI i tag richiesti sono presenti.
// Prima le più specifiche (più tag richiesti); a parità, ordine casuale col seed.
function regoleValide(regole, tags, rng) {
  const valide = regole.filter((r) => r.richiede.every((t) => tags.has(t)));
  return rng
    .mescola(valide)
    .sort((a, b) => b.richiede.length - a.richiede.length);
}

function pesoApertura(apertura, tags) {
  if (!apertura.tags || apertura.tags.length === 0) return 1;
  const corrispondenze = apertura.tags.filter((t) => tags.has(t)).length;
  return corrispondenze > 0 ? 1 + 3 * corrispondenze : 0;
}

export function genera(stato, dati, seed) {
  const avvisi = [];
  // Due flussi casuali separati: cambiare il testo non cambia il nome e viceversa.
  const rngNome = creaRng(seed * 7919 + 11);
  const rngTesto = creaRng(seed * 104729 + 23);

  const scelte = raccogliScelte(stato, dati);
  const tags = new Set();
  scelte.forEach((s) => s.opzione.tags.forEach((t) => tags.add(t)));

  // --- Nome, popolo, capitale, forma di governo ---
  const sonorita =
    dati.nomi.sonorita.find((s) => s.id === stato.sonorita) || dati.nomi.sonorita[0];
  let nome = (stato.nomeNazione || '').trim();
  let etnonimo = (stato.etnonimo || '').trim().toLowerCase();
  if (!nome) {
    const g = generaNome(sonorita, rngNome);
    nome = g.nome;
    if (!etnonimo) etnonimo = g.etnonimo;
  } else {
    nome = cap(nome);
    if (!etnonimo) etnonimo = derivaEtnonimo(nome);
  }
  const capitale = generaCapitale(sonorita, rngNome, nome);
  const forma = sceglieForma(tags, dati.nomi.forme);
  const nomeCompleto = `${forma.prefisso} ${nome}`;

  const globali = { nazione: nome, popolo: etnonimo, capitale, forma: nomeCompleto };
  const riempiG = (testo, extra) => riempi(testo, { ...globali, ...(extra || {}) }, avvisi);

  // --- Sezioni ---
  const sezioni = [];
  for (const sez of dati.frammenti.sezioni) {
    const frasi = [];

    for (const s of scelte.filter((x) => x.opzione.sezione === sez.id)) {
      frasi.push(riempiG(rngTesto.pick(s.opzione.testi), s.ctx));
    }

    const candidate = regoleValide(
      dati.frammenti.regole.filter((r) => r.sezione === sez.id),
      tags,
      rngTesto
    );
    const spazio = Math.max(1, MAX_FRASI_PER_SEZIONE - frasi.length);
    for (const r of candidate.slice(0, Math.min(2, spazio))) {
      frasi.push(riempiG(rngTesto.pick(r.testi)));
    }

    if (frasi.length < 2) {
      frasi.push(riempiG(rngTesto.pick(dati.frammenti.fallback[sez.id])));
    }

    const apertura = rngTesto.pesata(dati.frammenti.aperture[sez.id], (a) => pesoApertura(a, tags));
    const chiusura = rngTesto.pick(dati.frammenti.chiusure[sez.id]);

    const unici = [...new Set(frasi)];
    const testo = [apertura ? riempiG(apertura.testo) : null, ...unici, riempiG(chiusura)]
      .filter(Boolean)
      .join(' ');
    sezioni.push({ id: sez.id, titolo: sez.titolo, testo });
  }

  // --- Le ombre (contraddizioni) ---
  let ombre = null;
  if (stato.ipocrisia) {
    const regole = regoleValide(dati.contraddizioni.regole, tags, rngTesto).slice(0, 2);
    const frasi = regole.map((r) => riempiG(rngTesto.pick(r.testi)));
    if (frasi.length === 0) frasi.push(riempiG(rngTesto.pick(dati.contraddizioni.fallback)));
    ombre = { titolo: dati.contraddizioni.titolo, testo: frasi.join(' ') };
  }

  const stileOpz = scelte.find((s) => s.tipo === 'stile');
  const tono = dati.toni.toni.find((t) => t.id === stato.tono) || dati.toni.toni[0];

  return {
    seed,
    nazione: nome,
    forma: nomeCompleto,
    formaId: forma.id,
    popolo: etnonimo,
    capitale,
    epoca: stileOpz ? stileOpz.opzione.epoca || '' : '',
    sottotitolo: tono.sottotitolo || tono.nome,
    sezioni,
    ombre,
    tags: [...tags].sort(),
    avvisi
  };
}
