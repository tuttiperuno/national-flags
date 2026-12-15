// Aiuti per mostrare nella lingua scelta i testi che vengono dai JSON e dai colori (l'italiano è il testo del JSON).
import { getLang, tOr } from '../../../js/core/i18n.js';
import { Q } from './chiavi.js';
import { articolo } from './testo.js';

/** Nome di un colore nella lingua scelta. `nome` è il nome italiano usato nei JSON e nei testi ("rosso", "ocra"). */
export const nomeColoreUI = (nome) => tOr(Q.colore(nome), nome);

/** Il nome del colore con l'articolo, nella lingua scelta: "il rosso" / "red" / "le rouge".
 *  In francese tutti i nomi dei colori usati qui sono maschili: basta l'elisione davanti a vocale ("l'orange"). */
export function nomeConArticolo(nome) {
  const lingua = getLang();
  const ui = nomeColoreUI(nome);
  if (lingua === 'it') return articolo(nome);
  if (lingua === 'fr') return /^[aeiouyhéèêâîô]/i.test(ui) ? `l’${ui}` : `le ${ui}`;
  return ui;
}

/** Titoli del ritratto (sezioni, ombre, sottotitolo, epoca) nella lingua scelta. I paragrafi restano in italiano. */
export function traduciRitratto(r, stato, dati) {
  const tono = dati.toni.toni.find((t) => t.id === stato.tono) || dati.toni.toni[0];
  return {
    ...r,
    sezioni: r.sezioni.map((s) => ({ ...s, titolo: tOr(Q.sezione(s.id), s.titolo) })),
    ombre: r.ombre ? { ...r.ombre, titolo: tOr(Q.ombre, r.ombre.titolo) } : r.ombre,
    sottotitolo: tOr(Q.tonoSottotitolo(tono.id), tOr(Q.tonoNome(tono.id), r.sottotitolo)),
    epoca: r.epoca ? tOr(Q.epoca(stato.stile), r.epoca) : r.epoca
  };
}
