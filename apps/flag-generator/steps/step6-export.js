import { state } from '../state.js';
import { exportPNG } from '../renderer.js';
import { el } from '../../../js/core/ui.js';

export default {
  id: 'export', title: 'Anteprima ed esportazione',
  hint: 'L’anteprima è a destra. Scegli la larghezza ed esporta.',
  render(root) {
    const width = el('select', {}, ...[600, 1200, 2400, 4000].map(w =>
      el('option', { value: w, selected: w === 1200 }, `${w} px`)));
    root.append(
      el('div', { class: 'row' }, el('label', {}, 'Larghezza PNG'), width),
      el('button', { type: 'button', class: 'primary',
        onclick: () => exportPNG(state, +width.value) }, 'Scarica PNG'));
  },
};
