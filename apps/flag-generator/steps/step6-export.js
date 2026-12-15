import { state } from '../state.js';
import { exportPNG } from '../renderer.js';
import { el } from '../../../js/core/ui.js';
import { t } from '../../../js/core/i18n.js';

export default {
  id: 'export',
  render(root) {
    const width = el('select', {}, ...[600, 1200, 2400, 4000].map(w =>
      el('option', { value: w, selected: w === 1200 }, `${w} px`)));
    root.append(
      el('div', { class: 'row' }, el('label', {}, t('step.export.width')), width),
      el('button', { type: 'button', class: 'primary',
        onclick: () => exportPNG(state, +width.value, t('step.export.filename')) }, t('step.export.download')));
  },
};
