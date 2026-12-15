// Fase 4 - Il Ritratto della Nazione: scheda finale, rigenerazione, copia ed esportazione PNG.

import { el } from '../lib/dom.js';
import { genera, coloriAttivi } from '../lib/generator.js';
import { nuovoSeed } from '../lib/rng.js';
import { cap } from '../lib/testo.js';
import { disegnaBandiera, creaPng, scarica } from '../lib/export.js';

function testoCompleto(r) {
  const parti = [r.forma, `(${r.sottotitolo})`, '', `Capitale: ${r.capitale}`, `Popolo: ${cap(r.popolo)}`];
  if (r.epoca) parti.push(r.epoca);
  for (const s of r.sezioni) parti.push('', s.titolo, s.testo);
  if (r.ombre) parti.push('', r.ombre.titolo, r.ombre.testo);
  return parti.join('\n');
}

export default {
  id: 'ritratto',
  titolo: 'Il ritratto',
  valido: () => true,

  render(contenitore, ctx) {
    const { stato, dati, aggiorna } = ctx;
    if (!stato.seed) stato.seed = nuovoSeed();
    const r = genera(stato, dati, stato.seed);
    if (r.avvisi.length) console.warn('Avvisi del generatore:', r.avvisi);
    const colori = coloriAttivi(stato);

    // Bandiera: immagine caricata oppure strisce dei colori scelti
    let bandiera;
    if (stato.immagine) {
      bandiera = el('img', { src: stato.immagine, alt: 'La bandiera', class: 'bandiera' });
    } else {
      bandiera = el('canvas', { width: '360', height: '240', class: 'bandiera', role: 'img', 'aria-label': 'La bandiera, disegnata con i colori scelti' });
      disegnaBandiera(bandiera.getContext('2d'), null, colori, 0, 0, 360, 240);
    }

    const info = el(
      'dl',
      { class: 'infobox' },
      el('dt', {}, 'Capitale'),
      el('dd', {}, r.capitale),
      el('dt', {}, 'Popolo'),
      el('dd', {}, cap(r.popolo)),
      r.epoca ? [el('dt', {}, 'Epoca'), el('dd', {}, r.epoca)] : null,
      el('dt', {}, 'Colori'),
      el(
        'dd',
        { class: 'colori-inline' },
        colori.map((c) => el('span', {}, el('span', { class: 'campione piccolo', style: { background: c.hex } }), c.nome))
      )
    );

    const scheda = el(
      'article',
      { class: 'scheda' },
      el('h2', { class: 'scheda-titolo' }, r.forma),
      el('p', { class: 'scheda-sotto' }, `${r.sottotitolo} · ritratto n. ${r.seed}`),
      el('div', { class: 'scheda-testa' }, el('figure', {}, bandiera), info),
      r.sezioni.map((s) => el('section', {}, el('h3', {}, s.titolo), el('p', {}, s.testo))),
      r.ombre ? el('section', { class: 'ombre' }, el('h3', {}, r.ombre.titolo), el('p', {}, r.ombre.testo)) : null
    );

    // Azioni
    const stato_azione = el('span', { class: 'piccolo', role: 'status' });
    const campoSeed = el('input', { type: 'number', min: '1', max: '999999', value: String(stato.seed), 'aria-label': 'Numero del ritratto' });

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
        '↻ Rigenera'
      ),
      el(
        'button',
        {
          type: 'button',
          onclick: async () => {
            stato_azione.textContent = 'Preparo l\'immagine…';
            const blob = await creaPng(r, stato);
            scarica(blob, `${r.nazione}-ritratto.png`);
            stato_azione.textContent = 'Immagine scaricata.';
          }
        },
        '⬇ Scarica la scheda (PNG)'
      ),
      el(
        'button',
        {
          type: 'button',
          onclick: async () => {
            try {
              await navigator.clipboard.writeText(testoCompleto(r));
              stato_azione.textContent = 'Testo copiato.';
            } catch {
              stato_azione.textContent = 'Copia non riuscita: seleziona il testo a mano.';
            }
          }
        },
        'Copia il testo'
      ),
      el(
        'label',
        { class: 'seed' },
        'N.',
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
          'Apri'
        )
      ),
      stato_azione
    );

    contenitore.append(azioni, scheda);
  }
};
