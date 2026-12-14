import { state, update } from '../state.js';
import { PROPORTIONS } from '../data/proportions.js';
import { el } from '../../../js/core/ui.js';

export default {
  id: 'proportions', title: 'Proporzioni',
  hint: 'Scegli il rapporto altezza:larghezza.',
  render(root) {
    const box = el('div', { class: 'options' });
    const draw = () => box.replaceChildren(...PROPORTIONS.map(p =>
      el('button', {
        type: 'button', class: 'option' + (p.id === state.ratio ? ' selected' : ''),
        onclick: () => { update(s => { s.ratio = p.id; }); draw(); },
      },
      el('svg', { viewBox: `0 0 ${p.w * 10} ${p.h * 10}` }), p.label)));
    // il mini-rettangolo viene riempito dopo, perché createElement non crea SVG corretto
    draw();
    box.querySelectorAll('svg').forEach((svg, i) => {
      const p = PROPORTIONS[i];
      svg.outerHTML = `<svg viewBox="0 0 ${p.w*10} ${p.h*10}"><rect width="${p.w*10}" height="${p.h*10}" fill="#888"/></svg>`;
    });
    root.append(box);
  },
};
