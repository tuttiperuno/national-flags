// Chiavi di traduzione delle etichette che vengono dai JSON (nomi, domande e risposte del quiz, titoli delle sezioni…).
// I JSON restano la fonte dei testi italiani: in italiano si mostra il testo del JSON, nelle altre lingue la
// traduzione trovata in messages.js con la chiave qui sotto (se manca, ricade sul testo italiano del JSON).
// Questo file non dipende dal browser: lo usa anche tools/check-i18n.mjs per controllare che non manchi nulla.
//
// Se aggiungi una voce ai JSON (una famiglia di colore, un'opzione, un simbolo…), aggiungi la traduzione
// in messages.js (en e fr) con la chiave che chiaviAttese() stampa: node tools/check-i18n.mjs la segnala.

export const Q = {
  colore: (nome) => `q.colore.${nome}`, // nome italiano del colore: famiglia o sfumatura ("rosso", "ocra")
  coloreOpzione: (famiglia, id) => `q.colori.${famiglia}.${id}`,
  geometriaNome: (id) => `q.geometrie.${id}.nome`,
  geometriaDomanda: (id) => `q.geometrie.${id}.domanda`,
  geometriaOpzione: (geometria, id) => `q.geometrie.${geometria}.${id}`,
  simbolo: (id) => `q.simboli.${id}`,
  ruoloDomanda: 'q.ruoli.domanda',
  ruolo: (id) => `q.ruoli.${id}`,
  posizioneDomanda: 'q.posizioni.domanda',
  posizione: (id) => `q.posizioni.${id}`,
  stileDomanda: 'q.stili.domanda',
  stile: (id) => `q.stili.${id}`,
  epoca: (id) => `q.stili.${id}.epoca`,
  tonoNome: (id) => `q.toni.${id}.nome`,
  tonoDescrizione: (id) => `q.toni.${id}.descrizione`,
  tonoSottotitolo: (id) => `q.toni.${id}.sottotitolo`,
  sonorita: (id) => `q.sonorita.${id}`,
  sezione: (id) => `q.sezioni.${id}`,
  ombre: 'q.ombre'
};

// Sfumature che lib/colors.js può dare oltre alle famiglie dei JSON (nomeColore): tienile allineate.
export const SFUMATURE = ['rosa', 'ocra', 'azzurro'];

// Tutte le chiavi attese, con il testo italiano che stanno al posto di: { 'q.colori.rosso.sangue': "Il sangue…", … }
export function chiaviAttese(dati) {
  const out = {};
  const agg = (chiave, testo) => {
    if (typeof testo === 'string' && testo) out[chiave] = testo;
  };
  const C = dati.colori, S = dati.struttura, T = dati.toni, N = dati.nomi, F = dati.frammenti;

  for (const f of C.famiglie) {
    agg(Q.colore(f.nome), f.nome);
    for (const o of f.opzioni) agg(Q.coloreOpzione(f.id, o.id), o.etichetta);
  }
  for (const nome of SFUMATURE) agg(Q.colore(nome), nome);

  for (const g of S.geometrie) {
    agg(Q.geometriaNome(g.id), g.nome);
    agg(Q.geometriaDomanda(g.id), g.domanda);
    for (const o of g.opzioni) agg(Q.geometriaOpzione(g.id, o.id), o.etichetta);
  }
  for (const s of S.simboli) agg(Q.simbolo(s.id), s.nome);
  agg(Q.ruoloDomanda, S.ruoli.domanda);
  for (const o of S.ruoli.opzioni) agg(Q.ruolo(o.id), o.etichetta);
  agg(Q.posizioneDomanda, S.posizioni.domanda);
  for (const o of S.posizioni.opzioni) agg(Q.posizione(o.id), o.etichetta);
  agg(Q.stileDomanda, S.stili.domanda);
  for (const o of S.stili.opzioni) {
    agg(Q.stile(o.id), o.etichetta);
    agg(Q.epoca(o.id), o.epoca);
  }

  for (const t of T.toni) {
    agg(Q.tonoNome(t.id), t.nome);
    agg(Q.tonoDescrizione(t.id), t.descrizione);
    agg(Q.tonoSottotitolo(t.id), t.sottotitolo);
  }
  for (const s of N.sonorita) agg(Q.sonorita(s.id), s.nome);
  for (const s of F.sezioni) agg(Q.sezione(s.id), s.titolo);
  agg(Q.ombre, dati.contraddizioni.titolo);
  return out;
}
