import { state, update } from '../state.js';
import { EMBLEMS } from '../data/emblems.js';
import { colorPicker, el } from '../../../js/core/ui.js';
import { t } from '../../../js/core/i18n.js';

export default {
  id: 'emblem-colors',
  render(root) {
    if (!state.emblems.length) root.append(el('p', {}, t('step.emblem-colors.none')));
    state.emblems.forEach(e => {
      const d = EMBLEMS.find(x => x.id === e.type);
      root.append(el('div', { class: 'emblem-box' }, el('strong', {}, t(`emblem.${d.id}`)),
        ...d.parts.map((part, i) => el('div', { class: 'row' }, el('label', {}, t(`part.${part}`)),
          colorPicker(e.colors[i], hex => update(() => { e.colors[i] = hex; }))))));
    });
  },
};
