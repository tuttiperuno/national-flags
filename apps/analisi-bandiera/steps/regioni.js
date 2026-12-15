import { el } from '../../../js/core/ui.js';
import { t } from '../../../js/core/i18n.js';
import { state, getRegions, changed, rerender } from '../state.js';

export const BASES = ['solid', 'horizontal', 'vertical'];
export const OVERLAYS = ['none', 'triangle', 'canton', 'cross', 'nordicCross', 'saltire'];

export default {
  id: 'reg',
  labelKey: 'tab.reg',

  isComplete: st => !!st.reg.base,

  preview(st) {
    const r = st.reg;
    if (!r.base) return [];
    const lines = [t('reg.p.' + r.base, { n: r.count })];
    if (r.overlay !== 'none') lines.push(t('reg.p.' + r.overlay));
    lines.push(t('reg.p.total', { n: getRegions(st).length }));
    return lines;
  },

  render(root) {
    const r = state.reg;
    root.append(el('p', { class: 'intro' }, t('reg.intro')));

    // Suddivisione di base
    root.append(el('fieldset', { class: 'block' }, el('legend', {}, t('reg.base')),
      el('div', { class: 'choices', role: 'radiogroup' }, ...BASES.map(val => {
        const id = 'reg-base-' + val;
        return el('label', { class: 'chip', for: id },
          el('input', { type: 'radio', name: 'reg-base', id, checked: r.base === val,
            onchange() { r.base = val; changed(); rerender(); } }),
          el('span', {}, t('reg.base.' + val)));
      }))));

    // Numero di fasce
    if (r.base === 'horizontal' || r.base === 'vertical') {
      const options = [];
      for (let n = 2; n <= 9; n++) options.push(el('option', { value: String(n), selected: r.count === n }, String(n)));
      root.append(el('div', { class: 'block' },
        el('label', { class: 'field' }, el('span', {}, t('reg.count')),
          el('select', { id: 'reg-count', onchange(e) { r.count = +e.target.value; changed(); } }, ...options))));
    }

    // Elemento sovrapposto
    root.append(el('fieldset', { class: 'block' }, el('legend', {}, t('reg.overlay')),
      el('div', { class: 'choices vertical', role: 'radiogroup' }, ...OVERLAYS.map(val => {
        const id = 'reg-ov-' + val;
        return el('label', { class: 'chip', for: id },
          el('input', { type: 'radio', name: 'reg-ov', id, checked: r.overlay === val,
            onchange() { r.overlay = val; changed(); } }),
          el('span', {}, t('reg.overlay.' + val)));
      })),
      el('p', { class: 'note' }, t('reg.hoistNote'))));
  }
};
