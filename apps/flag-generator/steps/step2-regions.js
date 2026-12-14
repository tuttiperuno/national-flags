import { state, update } from '../state.js';
import { LAYOUTS } from '../data/layouts.js';
import { PALETTE } from '../../../js/core/palette.js';
import { getSize } from '../renderer.js';
import { el } from '../../../js/core/ui.js';

export default {
  id: 'regions', title: 'Regioni',
  hint: 'Suddividi lo spazio in regioni.',
  render(root) {
    const box = el('div', { class: 'options' });
    const draw = () => {
      box.replaceChildren(...LAYOUTS.map(l => {
        const { W, H } = getSize(state);
        const demo = l.regions.map((_, i) => ['#8aa', '#ccd', '#667'][i % 3]);
        const b = el('button', {
          type: 'button', class: 'option' + (l.id === state.layout ? ' selected' : ''),
          onclick: () => {
            update(s => {
              s.layout = l.id;
              s.colors = l.regions.map((_, i) => PALETTE[i % PALETTE.length].hex); // colori iniziali
            });
            draw();
          },
        }, l.label);
        b.insertAdjacentHTML('afterbegin',
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${l.draw(W, H, demo)}</svg>`);
        return b;
      }));
    };
    draw();
    root.append(box);
  },
};
