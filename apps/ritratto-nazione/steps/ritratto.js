// Fase 4 - Il Ritratto della Nazione: scheda finale, rigenerazione, copia ed esportazione PNG.

import { el } from '../lib/dom.js';
import { t, getLang } from '../../../js/core/i18n.js';
import { nomeColoreUI, traduciRitratto } from '../lib/lingua.js';
import { genera, coloriAttivi } from '../lib/generator.js';
import { nuovoSeed } from '../lib/rng.js';
import { cap } from '../lib/testo.js';
import { disegnaBandiera, creaPng, scarica } from '../lib/export.js';

function testoCompleto(r) {
  const parti = [r.forma, `(${r.sottotitolo})`, '', t('ui.ritratto.testoCapitale', { valore: r.capitale }), t('ui.ritratto.testoPopolo', { valore: cap(r.popolo) })];
  if (r.epoca) parti.push(r.epoca);
  for (const s of r.sezioni) parti.push('', s.titolo, s.testo);
  if (r.ombre) parti.push('', r.ombre.titolo, r.ombre.testo);
  return parti.join('\n');
}

export default {
  id: 'ritratto',
  valido: () => true,

  render(contenitore, ctx) {
    const { stato, dati, aggiorna } = ctx;
    if (!stato.seed) stato.seed = nuovoSeed();
    const r = traduciRitratto(genera(stato, dati, stato.seed), stato, dati);   // i titoli seguono la lingua, i paragrafi restano in italiano
    if (r.avvisi.length) console.warn('Avvisi del generatore:', r.avvisi);
    const colori = coloriAttivi(stato);

    // Bandiera: immagine caricata oppure strisce dei colori scelti
    let bandiera;
    if (stato.immagine) {
      bandiera = el('img', { src: stato.immagine, alt: t('ui.ritratto.alt'), class: 'bandiera' });
    } else {
      bandiera = el('canvas', { width: '360', height: '240', class: 'bandiera', role: 'img', 'aria-label': t('ui.ritratto.canvasAria') });
      disegnaBandiera(bandiera.getContext('2d'), null, colori, 0, 0, 360, 240);
    }

    const info = el(
      'dl',
      { class: 'infobox' },
      el('dt', {}, t('ui.ritratto.capitale')),
      el('dd', {}, r.capitale),
      el('dt', {}, t('ui.ritratto.popolo')),
      el('dd', {}, cap(r.popolo)),
      r.epoca ? [el('dt', {}, t('ui.ritratto.epoca')), el('dd', {}, r.epoca)] : null,
      el('dt', {}, t('ui.ritratto.colori')),
      el(
        'dd',
        { class: 'colori-inline' },
        colori.map((c) => el('span', {}, el('span', { class: 'campione piccolo', style: { background: c.hex } }), nomeColoreUI(c.nome)))
      )
    );

    const scheda = el(
      'article',
      { class: 'scheda' },
      el('h2', { class: 'scheda-titolo' }, r.forma),
      el('p', { class: 'scheda-sotto' }, t('ui.ritratto.numero', { sottotitolo: r.sottotitolo, n: r.seed })),
      el('div', { class: 'scheda-testa' }, el('figure', {}, bandiera), info),
      r.sezioni.map((s) => el('section', {}, el('h3', {}, s.titolo), el('p', {}, s.testo))),
      r.ombre ? el('section', { class: 'ombre' }, el('h3', {}, r.ombre.titolo), el('p', {}, r.ombre.testo)) : null
    );

    // Azioni
    const stato_azione = el('span', { class: 'piccolo', role: 'status' });
    const campoSeed = el('input', { type: 'number', min: '1', max: '999999', value: String(stato.seed), 'aria-label': t('ui.ritratto.numeroAria') });

    const azioni = el(
      'div',
      { class: 'azioni' },
      el(
        'button',
        {
          type: 'button',
          class: 'primario',
          onclick: () => {
            stato.seed = nuovoSeed();
            aggiorna();
          }
        },
        t('ui.ritratto.rigenera')
      ),
      el(
        'button',
        {
          type: 'button',
          onclick: async () => {
            stato_azione.textContent = t('ui.ritratto.preparo');
            const blob = await creaPng(r, stato);
            scarica(blob, `${r.nazione}-${t('ui.ritratto.fileSuffisso')}.png`);
            stato_azione.textContent = t('ui.ritratto.scaricata');
          }
        },
        t('ui.ritratto.scarica')
      ),
      el(
        'button',
        {
          type: 'button',
          onclick: async () => {
            try {
              await navigator.clipboard.writeText(testoCompleto(r));
              stato_azione.textContent = t('ui.ritratto.copiato');
            } catch {
              stato_azione.textContent = t('ui.ritratto.copiaFallita');
            }
          }
        },
        t('ui.ritratto.copia')
      ),
      el(
        'label',
        { class: 'seed' },
        t('ui.ritratto.n'),
        campoSeed,
        el(
          'button',
          {
            type: 'button',
            class: 'secondario',
            onclick: () => {
              const n = parseInt(campoSeed.value, 10);
              if (n > 0) {
                stato.seed = n;
                aggiorna();
              }
            }
          },
          t('ui.ritratto.apri')
        )
      ),
      stato_azione
    );

    // Finché il testo del ritratto esiste solo in italiano, chi usa un'altra lingua lo trova detto qui
    const nota = getLang() !== 'it' ? el('p', { class: 'piccolo nota-lingua' }, t('ui.ritratto.notaLingua')) : null;
    contenitore.append(azioni, nota, scheda);
  }
};
