import { state, update } from '../state.js';
import { LAYOUTS } from '../data/layouts.js';
import { colorPicker, el } from '../../../js/core/ui.js';

export default {
  id: 'region-colors', title: 'Colori delle regioni',
  showRegionLabels: true,           // main.js: scrive i nomi delle regioni sull'anteprima
  hint: 'Assegna un colore ufficiale a ciascuna regione.',
  render(root) {
    const layout = LAYOUTS.find(l => l.id === state.layout);
    layout.regions.forEach((name, i) => root.append(
      el('div', { class: 'row' }, el('strong', {}, name),
        colorPicker(state.colors[i], hex => update(s => { s.colors[i] = hex; })))));
  },
};
