// Fase 3 - Tono e nome.

import { el, grigliaCarte } from '../lib/dom.js';
import { t, tOr } from '../../../js/core/i18n.js';
import { Q } from '../lib/chiavi.js';

export default {
  id: 'tono',

  valido: (s) => Boolean(s.tono && s.sonorita),

  render(contenitore, ctx) {
    const { stato, dati, aggiorna } = ctx;

    contenitore.append(
      el('h2', {}, t('ui.tono.titolo')),
      el('p', { class: 'intro' }, t('ui.tono.intro'))
    );

    // Tono
    contenitore.append(
      el('h3', {}, t('ui.tono.registro')),
      grigliaCarte({
        carte: dati.toni.toni.map((tn) => ({
          id: tn.id,
          titolo: tOr(Q.tonoNome(tn.id), tn.nome),
          sotto: tOr(Q.tonoDescrizione(tn.id), tn.descrizione),
          disabilitata: !tn.disponibile,
          nota: tn.disponibile ? null : t('ui.tono.inArrivo')
        })),
        valore: stato.tono,
        onScelta: (id) => {
          stato.tono = id;
          aggiorna();
        }
      })
    );

    // Sonorità
    contenitore.append(
      el('h3', {}, t('ui.tono.sonorita')),
      grigliaCarte({
        carte: dati.nomi.sonorita.map((s) => ({ id: s.id, titolo: tOr(Q.sonorita(s.id), s.nome), sotto: t('ui.tono.esempio', { esempio: s.esempio }) })),
        valore: stato.sonorita,
        onScelta: (id) => {
          stato.sonorita = id;
          aggiorna();
        }
      })
    );

    // Nome ed etnonimo facoltativi
    contenitore.append(
      el('h3', {}, t('ui.tono.nomeTitolo')),
      el(
        'div',
        { class: 'campi' },
        el(
          'label',
          {},
          t('ui.tono.nomeNazione'),
          el('input', {
            type: 'text',
            maxlength: '40',
            value: stato.nomeNazione,
            placeholder: t('ui.tono.nomeNazionePh'),
            oninput: (e) => (stato.nomeNazione = e.target.value)
          })
        ),
        el(
          'label',
          {},
          t('ui.tono.etnonimo'),
          el('input', {
            type: 'text',
            maxlength: '40',
            value: stato.etnonimo,
            placeholder: t('ui.tono.etnonimoPh'),
            oninput: (e) => (stato.etnonimo = e.target.value)
          })
        )
      ),
      el(
        'label',
        { class: 'spunta' },
        el('input', {
          type: 'checkbox',
          checked: stato.ipocrisia,
          onchange: (e) => (stato.ipocrisia = e.target.checked)
        }),
        el('span', {}, t('ui.tono.ipocrisia'), el('small', {}, t('ui.tono.ipocrisiaNota')))
      )
    );
  }
};
