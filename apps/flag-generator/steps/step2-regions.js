import { state, update } from '../state.js';
import { LAYOUTS, LAYOUT_GROUPS } from '../data/layouts.js';
import { PALETTE } from '../../../js/core/palette.js';
import { getSize } from '../renderer.js';
import { el } from '../../../js/core/ui.js';

const THUMB_W = 84, THUMB_H = 56;   // riquadro fisso delle miniature: tutte le schede hanno lo stesso ingombro

export default {
  id: 'regions', title: 'Regioni',
  hint: 'Scegli come dividere la bandiera: i nomi delle regioni compaiono nell’anteprima e serviranno per assegnare i colori.',
  showRegionLabels: true,           // main.js: scrive i nomi delle regioni sull'anteprima
  render(root) {
    const draw = () => {
      const { W, H } = getSize(state);
      const k = Math.min(THUMB_W / W, THUMB_H / H);          // miniatura con la proporzione scelta, centrata nel riquadro
      const [tw, th] = [Math.round(W * k), Math.round(H * k)];

      const card = l => {
        const demo = l.regions.map((_, i) => ['#8aa', '#ccd', '#667'][i % 3]);
        const b = el('button', {
          type: 'button', class: 'option layout-option' + (l.id === state.layout ? ' selected' : ''),
          onclick: () => {
            update(s => {
              s.layout = l.id;
              s.colors = l.regions.map((_, i) => PALETTE[i % PALETTE.length].hex); // colori iniziali
            });
            draw();
          },
        },
        el('span', { class: 'thumb' }),
        el('span', { class: 'name' }, l.label),
        el('span', { class: 'count' }, l.regions.length === 1 ? '1 regione' : `${l.regions.length} regioni`));
        b.querySelector('.thumb').insertAdjacentHTML('afterbegin',
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" style="width:${tw}px;height:${th}px">${l.draw(W, H, demo)}</svg>`);
        return b;
      };

      const chosen = LAYOUTS.find(l => l.id === state.layout);
      root.replaceChildren(
        ...LAYOUT_GROUPS.map(g => el('section', { class: 'option-group' },
          el('h3', {}, g.title),
          el('div', { class: 'options' }, ...LAYOUTS.filter(l => l.group === g.id).map(card)))),
        el('p', { class: 'region-summary' },
          el('strong', {}, 'Regioni da colorare: '), chosen.regions.join(' · ')));
    };
    draw();
  },
};
