// Fase 2 - Analisi guidata: il "quiz" interpretativo.
// Quattro macro-aree: colori, geometria, simbolo, stile.

import { el, gruppoRadio, grigliaCarte } from '../lib/dom.js';
import { cap } from '../lib/testo.js';
import { t, tOr } from '../../../js/core/i18n.js';
import { Q } from '../lib/chiavi.js';
import { nomeConArticolo } from '../lib/lingua.js';
import { coloriAttivi } from '../lib/generator.js';

export default {
  id: 'analisi',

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
      el('h2', {}, t('ui.analisi.titolo')),
      el('p', { class: 'intro' }, t('ui.analisi.intro'))
    );

    // ---------- A. Colori ----------
    const sezA = el('section', { class: 'blocco' }, el('h3', {}, t('ui.analisi.a')), el('p', { class: 'sottotitolo' }, t('ui.analisi.aSotto')));
    coloriAttivi(stato).forEach((c) => {
      const fam = dati.colori.famiglie.find((f) => f.id === c.famiglia);
      sezA.append(
        el(
          'div',
          { class: 'domanda' },
          el('h4', {}, el('span', { class: 'campione', style: { background: c.hex } }), t('ui.analisi.colore', { C: cap(nomeConArticolo(c.nome)) })),
          gruppoRadio({
            nome: 'col-' + c.hex,
            opzioni: fam.opzioni.map((o) => ({ id: o.id, etichetta: tOr(Q.coloreOpzione(fam.id, o.id), o.etichetta) })),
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
    const sezB = el('section', { class: 'blocco' }, el('h3', {}, t('ui.analisi.b')), el('p', { class: 'sottotitolo' }, t('ui.analisi.bSotto')));
    sezB.append(
      el('h4', {}, t('ui.analisi.bDomanda')),
      grigliaCarte({
        carte: S.geometrie.map((g) => ({ id: g.id, titolo: tOr(Q.geometriaNome(g.id), g.nome), svg: g.svg })),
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
          el('h4', {}, tOr(Q.geometriaDomanda(geom.id), geom.domanda)),
          gruppoRadio({
            nome: 'geometria-significato',
            opzioni: geom.opzioni.map((o) => ({ id: o.id, etichetta: tOr(Q.geometriaOpzione(geom.id, o.id), o.etichetta) })),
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
    const sezC = el('section', { class: 'blocco' }, el('h3', {}, t('ui.analisi.c')), el('p', { class: 'sottotitolo' }, t('ui.analisi.cSotto')));
    sezC.append(
      el('h4', {}, t('ui.analisi.cDomanda')),
      grigliaCarte({
        carte: [{ id: 'nessuno', titolo: t('ui.analisi.nessuno') }, ...S.simboli.map((s) => ({ id: s.id, titolo: tOr(Q.simbolo(s.id), s.nome) }))],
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
          el('h4', {}, tOr(Q.ruoloDomanda, S.ruoli.domanda)),
          gruppoRadio({
            nome: 'ruolo',
            opzioni: ruoli.map((r) => ({ id: r.id, etichetta: tOr(Q.ruolo(r.id), r.etichetta) })),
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
          el('h4', {}, tOr(Q.posizioneDomanda, S.posizioni.domanda)),
          gruppoRadio({
            nome: 'posizione',
            opzioni: S.posizioni.opzioni.map((p) => ({ id: p.id, etichetta: tOr(Q.posizione(p.id), p.etichetta) })),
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
      el('h3', {}, t('ui.analisi.d')),
      el('p', { class: 'sottotitolo' }, t('ui.analisi.dSotto')),
      el(
        'div',
        { class: 'domanda' },
        el('h4', {}, tOr(Q.stileDomanda, S.stili.domanda)),
        gruppoRadio({
          nome: 'stile',
          opzioni: S.stili.opzioni.map((o) => ({ id: o.id, etichetta: tOr(Q.stile(o.id), o.etichetta) })),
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
