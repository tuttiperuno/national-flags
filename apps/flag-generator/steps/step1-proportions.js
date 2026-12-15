import { state, update } from '../state.js';
import { PROPORTIONS } from '../data/proportions.js';
import { randomRealFlags, flagImageURL } from '../data/real-flags.js';
import { el } from '../../../js/core/ui.js';

/** Sotto l'anteprima: alcune bandiere nazionali reali con la proporzione scelta (a caso ad ogni scelta). */
function renderRealFlags(container) {
  const p = PROPORTIONS.find(x => x.id === state.ratio);
  const flags = randomRealFlags(p.id, 5);
  const reshuffle = el('button', { type: 'button', class: 'reshuffle', onclick: () => renderRealFlags(container) }, '🔀 Altri esempi');
  container.replaceChildren(
    el('div', { class: 'real-flags-head' },
      el('strong', {}, `Bandiere reali con proporzione ${p.label}`), reshuffle),
    el('div', { class: 'real-flags' }, ...flags.map(f =>
      el('figure', { class: 'real-flag' },
        // il riquadro ha esattamente la proporzione scelta: l'immagine lo riempie per intero
        el('div', { class: 'real-flag-box', style: `aspect-ratio:${p.w}/${p.h}` },
          el('img', { src: flagImageURL(f.code), alt: f.name, loading: 'lazy' })),
        el('figcaption', {}, f.name)))));
}

export default {
  id: 'proportions', title: 'Proporzioni',
  hint: 'Scegli il rapporto altezza:larghezza.',
  render(root, extra) {
    const box = el('div', { class: 'options' });
    const draw = () => {
      box.replaceChildren(...PROPORTIONS.map(p =>
        el('button', {
          type: 'button', class: 'option' + (p.id === state.ratio ? ' selected' : ''),
          onclick: () => { update(s => { s.ratio = p.id; }); draw(); },
        },
        el('svg', { viewBox: `0 0 ${p.w * 10} ${p.h * 10}` }), p.label)));
      // il mini-rettangolo viene riempito dopo, perché createElement non crea SVG corretto
      box.querySelectorAll('svg').forEach((svg, i) => {
        const p = PROPORTIONS[i];
        svg.outerHTML = `<svg viewBox="0 0 ${p.w*10} ${p.h*10}"><rect width="${p.w*10}" height="${p.h*10}" fill="#888"/></svg>`;
      });
      if (extra) renderRealFlags(extra);
    };
    draw();
    root.append(box);
  },
};
