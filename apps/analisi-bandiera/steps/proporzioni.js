import { el } from '../../../js/core/ui.js';
import { t, num } from '../../../js/core/i18n.js';
import { state, changed } from '../state.js';

const PRESETS = ['1:1', '2:3', '3:5', '1:2', '5:8'];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

function ratio(st) {
  const p = st.prop;
  if (!p.preset) return null;
  if (p.preset !== 'custom') { const [h, w] = p.preset.split(':').map(Number); return { h, w }; }
  if (!(p.h > 0 && p.w > 0)) return null;
  if (Number.isInteger(p.h) && Number.isInteger(p.w)) { const g = gcd(p.h, p.w); return { h: p.h / g, w: p.w / g }; }
  return { h: p.h, w: p.w };
}

export default {
  id: 'prop',
  labelKey: 'tab.prop',

  isComplete: st => !!ratio(st),

  preview(st) {
    const r = ratio(st);
    if (!r) return [];
    const lines = [t('prop.p.ratio', { h: num(r.h), w: num(r.w) })];
    if (r.h === r.w) lines.push(t('prop.p.square'));
    else if (r.w > r.h) lines.push(t('prop.p.longer', { r: num(r.w / r.h) }));
    else lines.push(t('prop.p.taller', { r: num(r.h / r.w) }));
    return lines;
  },

  render(root) {
    const p = state.prop;
    root.append(el('p', { class: 'intro' }, t('prop.intro')));

    const custom = el('div', { class: 'custom-ratio' });
    const syncCustom = () => { custom.hidden = p.preset !== 'custom'; };

    const group = el('div', { class: 'choices', role: 'radiogroup', 'aria-label': t('prop.preset') },
      ...PRESETS.concat('custom').map(val => {
        const id = 'prop-' + val.replace(':', '-');
        return el('label', { class: 'chip', for: id },
          el('input', { type: 'radio', name: 'prop-preset', id, value: val, checked: p.preset === val,
            onchange() { p.preset = val; syncCustom(); changed(); } }),
          el('span', {}, val === 'custom' ? t('prop.custom') : val.replace(':', ' : ')));
      }));

    const numField = (id, key, labelKey) => el('label', { class: 'field' },
      el('span', {}, t(labelKey)),
      el('input', { type: 'number', min: '0.1', step: 'any', value: String(p[key]), id,
        oninput(e) { const v = parseFloat(e.target.value); p[key] = isNaN(v) ? 0 : v; changed(); } }));
    custom.append(numField('prop-h', 'h', 'prop.height'), el('span', { class: 'sep' }, ':'), numField('prop-w', 'w', 'prop.length'));
    syncCustom();

    root.append(el('fieldset', { class: 'block' }, el('legend', {}, t('prop.preset')), group, custom));
  }
};
