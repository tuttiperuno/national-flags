// Fase 2 - Analisi guidata: il "quiz" interpretativo.
// Quattro macro-aree: colori, geometria, simbolo, stile.

import { el, gruppoRadio, grigliaCarte } from '../lib/dom.js';
import { articolo, cap } from '../lib/testo.js';
import { coloriAttivi } from '../lib/generator.js';

export default {
  id: 'analisi',
  titolo: 'Analisi',

  valido(s) {
    const colori = coloriAttivi(s).every((c) => s.sceltaColori[c.hex]);
    const geom = s.geometria && s.significatoGeometria;
    const simbolo = s.simbolo === 'nessuno' || (s.simbolo && s.ruolo && s.posizione);
    return Boolean(colori && geom && simbolo && s.stile);
  },

  render(contenitore, ctx) {
    const { stato, dati, aggiorna } = ctx;
    const S = dati.struttura;

    contenitore.append(
      el('h2', {}, '2 · Che cosa dice la bandiera?'),
      el('p', { class: 'intro' }, 'Rispondi come se tu fossi lo storico di questa nazione. Ogni scelta diventa un tassello del suo ritratto.')
    );

    // ---------- A. Colori ----------
    const sezA = el('section', { class: 'blocco' }, el('h3', {}, 'A · I colori'), el('p', { class: 'sottotitolo' }, "L'anima e il territorio"));
    coloriAttivi(stato).forEach((c) => {
      const fam = dati.colori.famiglie.find((f) => f.id === c.famiglia);
      sezA.append(
        el(
          'div',
          { class: 'domanda' },
          el('h4', {}, el('span', { class: 'campione', style: { background: c.hex } }), `${cap(articolo(c.nome))} rappresenta:`),
          gruppoRadio({
            nome: 'col-' + c.hex,
            opzioni: fam.opzioni,
            valore: stato.sceltaColori[c.hex],
            onScelta: (id) => {
              stato.sceltaColori[c.hex] = id;
              aggiorna();
            }
          })
        )
      );
    });

    // ---------- B. Geometria ----------
    const sezB = el('section', { class: 'blocco' }, el('h3', {}, 'B · La geometria'), el('p', { class: 'sottotitolo' }, 'La struttura sociale'));
    sezB.append(
      el('h4', {}, 'Com\'è divisa la bandiera?'),
      grigliaCarte({
        carte: S.geometrie.map((g) => ({ id: g.id, titolo: g.nome, svg: g.svg })),
        valore: stato.geometria,
        onScelta: (id) => {
          if (id !== stato.geometria) {
            stato.geometria = id;
            stato.significatoGeometria = '';
          }
          aggiorna();
        }
      })
    );
    const geom = S.geometrie.find((g) => g.id === stato.geometria);
    if (geom) {
      sezB.append(
        el(
          'div',
          { class: 'domanda' },
          el('h4', {}, geom.domanda),
          gruppoRadio({
            nome: 'geometria-significato',
            opzioni: geom.opzioni,
            valore: stato.significatoGeometria,
            onScelta: (id) => {
              stato.significatoGeometria = id;
              aggiorna();
            }
          })
        )
      );
    }

    // ---------- C. Simbolo ----------
    const sezC = el('section', { class: 'blocco' }, el('h3', {}, 'C · Il simbolo centrale'), el('p', { class: 'sottotitolo' }, "L'identità"));
    sezC.append(
      el('h4', {}, 'C\'è un emblema?'),
      grigliaCarte({
        carte: [{ id: 'nessuno', titolo: 'Nessun simbolo' }, ...S.simboli.map((s) => ({ id: s.id, titolo: s.nome }))],
        valore: stato.simbolo,
        onScelta: (id) => {
          stato.simbolo = id;
          if (id === 'nessuno') {
            stato.ruolo = '';
            stato.posizione = '';
          } else {
            const ruolo = S.ruoli.opzioni.find((r) => r.id === stato.ruolo);
            if (ruolo && (ruolo.escludi || []).includes(id)) stato.ruolo = '';
          }
          aggiorna();
        }
      })
    );
    if (stato.simbolo && stato.simbolo !== 'nessuno') {
      const ruoli = S.ruoli.opzioni.filter((r) => !(r.escludi || []).includes(stato.simbolo));
      sezC.append(
        el(
          'div',
          { class: 'domanda' },
          el('h4', {}, S.ruoli.domanda),
          gruppoRadio({
            nome: 'ruolo',
            opzioni: ruoli,
            valore: stato.ruolo,
            onScelta: (id) => {
              stato.ruolo = id;
              aggiorna();
            }
          })
        ),
        el(
          'div',
          { class: 'domanda' },
          el('h4', {}, S.posizioni.domanda),
          gruppoRadio({
            nome: 'posizione',
            opzioni: S.posizioni.opzioni,
            valore: stato.posizione,
            onScelta: (id) => {
              stato.posizione = id;
              aggiorna();
            }
          })
        )
      );
    }

    // ---------- D. Stile ----------
    const sezD = el(
      'section',
      { class: 'blocco' },
      el('h3', {}, 'D · Lo stile'),
      el('p', { class: 'sottotitolo' }, "L'epoca"),
      el(
        'div',
        { class: 'domanda' },
        el('h4', {}, S.stili.domanda),
        gruppoRadio({
          nome: 'stile',
          opzioni: S.stili.opzioni,
          valore: stato.stile,
          onScelta: (id) => {
            stato.stile = id;
            aggiorna();
          }
        })
      )
    );

    contenitore.append(sezA, sezB, sezC, sezD);
  }
};
