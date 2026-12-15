import { state, update } from '../state.js';
import { LAYOUTS, LAYOUT_GROUPS } from '../data/layouts.js';
import { PALETTE } from '../../../js/core/palette.js';
import { getSize } from '../renderer.js';
import { el } from '../../../js/core/ui.js';
import { t } from '../../../js/core/i18n.js';

const THUMB_W = 84, THUMB_H = 56;   // riquadro fisso delle miniature: tutte le schede hanno lo stesso ingombro

export default {
  id: 'regions',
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
        el('span', { class: 'name' }, t(`layout.${l.id}`)),
        el('span', { class: 'count' }, t('step.regions.count', { count: l.regions.length })));
        b.querySelector('.thumb').insertAdjacentHTML('afterbegin',
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" style="width:${tw}px;height:${th}px">${l.draw(W, H, demo)}</svg>`);
        return b;
      };

      const chosen = LAYOUTS.find(l => l.id === state.layout);
      root.replaceChildren(
        ...LAYOUT_GROUPS.map(g => el('section', { class: 'option-group' },
          el('h3', {}, t(`layoutGroup.${g.id}`)),
          el('div', { class: 'options' }, ...LAYOUTS.filter(l => l.group === g.id).map(card)))),
        el('p', { class: 'region-summary' },
          el('strong', {}, t('step.regions.toColour')), chosen.regions.map(r => t(`region.${r}`)).join(' · ')));
    };
    draw();
  },
};
