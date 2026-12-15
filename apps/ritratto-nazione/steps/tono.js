// Fase 3 - Tono e nome.

import { el, grigliaCarte } from '../lib/dom.js';

export default {
  id: 'tono',
  titolo: 'Tono e nome',

  valido: (s) => Boolean(s.tono && s.sonorita),

  render(contenitore, ctx) {
    const { stato, dati, aggiorna } = ctx;

    contenitore.append(
      el('h2', {}, '3 · Tono e nome'),
      el('p', { class: 'intro' }, 'Scegli la voce con cui la nazione verrà raccontata e come deve suonare il suo nome.')
    );

    // Tono
    contenitore.append(
      el('h3', {}, 'Il registro narrativo'),
      grigliaCarte({
        carte: dati.toni.toni.map((t) => ({
          id: t.id,
          titolo: t.nome,
          sotto: t.descrizione,
          disabilitata: !t.disponibile,
          nota: t.disponibile ? null : 'in arrivo'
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
      el('h3', {}, 'La sonorità del nome'),
      grigliaCarte({
        carte: dati.nomi.sonorita.map((s) => ({ id: s.id, titolo: s.nome, sotto: `es. ${s.esempio}` })),
        valore: stato.sonorita,
        onScelta: (id) => {
          stato.sonorita = id;
          aggiorna();
        }
      })
    );

    // Nome ed etnonimo facoltativi
    contenitore.append(
      el('h3', {}, 'Il nome (facoltativo)'),
      el(
        'div',
        { class: 'campi' },
        el(
          'label',
          {},
          'Nome della nazione',
          el('input', {
            type: 'text',
            maxlength: '40',
            value: stato.nomeNazione,
            placeholder: 'Lascia vuoto per generarlo',
            oninput: (e) => (stato.nomeNazione = e.target.value)
          })
        ),
        el(
          'label',
          {},
          'Come si chiamano gli abitanti (plurale)',
          el('input', {
            type: 'text',
            maxlength: '40',
            value: stato.etnonimo,
            placeholder: 'Lascia vuoto per ricavarlo dal nome',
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
        el('span', {}, "C'è un'ipocrisia di fondo? ", el('small', {}, 'Aggiunge un paragrafo sulle contraddizioni tra ciò che la bandiera proclama e ciò che il paese fa.'))
      )
    );
  }
};
