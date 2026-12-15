import { state, update } from '../state.js';
import { EMBLEMS } from '../data/emblems.js';
import { colorPicker, el } from '../../../js/core/ui.js';

export default {
  id: 'emblem-colors', title: 'Colori degli elementi',
  hint: 'Assegna i colori ufficiali agli emblemi.',
  render(root) {
    if (!state.emblems.length) root.append(el('p', {}, 'Nessun elemento aggiunto (torna al passo 4).'));
    state.emblems.forEach(e => {
      const d = EMBLEMS.find(x => x.id === e.type);
      root.append(el('div', { class: 'emblem-box' }, el('strong', {}, d.label),
        ...d.parts.map((part, i) => el('div', { class: 'row' }, el('label', {}, part),
          colorPicker(e.colors[i], hex => update(() => { e.colors[i] = hex; }))))));
    });
  },
};
