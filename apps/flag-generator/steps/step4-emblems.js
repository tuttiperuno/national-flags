import { state, update, nextUid } from '../state.js';
import { EMBLEMS } from '../data/emblems.js';
import { PALETTE } from '../../../js/core/palette.js';
import { el } from '../../../js/core/ui.js';
import { t } from '../../../js/core/i18n.js';

const slider = (label, value, min, max, step, onInput) =>
  el('div', { class: 'row' }, el('label', {}, label),
    el('input', { type: 'range', min, max, step, value, oninput: e => onInput(+e.target.value) }));

export default {
  id: 'emblems',
  render(root) {
    const draw = () => {
      root.replaceChildren(
        el('div', { class: 'options' }, ...EMBLEMS.map(d =>
          el('button', { type: 'button', onclick: () => {
            update(s => s.emblems.push({
              uid: nextUid(), type: d.id, x: .5, y: .5, size: .4, rotation: 0,
              colors: d.parts.map((_, i) => PALETTE[i % PALETTE.length].hex),
            }));
            draw();
          } }, `+ ${t(`emblem.${d.id}`)}`))),
        ...state.emblems.map(e => {
          const d = EMBLEMS.find(x => x.id === e.type);
          return el('div', { class: 'emblem-box' },
            el('strong', {}, t(`emblem.${d.id}`)),
            slider(t('step.emblems.x'), e.x, 0, 1, .01, v => update(() => { e.x = v; })),
            slider(t('step.emblems.y'), e.y, 0, 1, .01, v => update(() => { e.y = v; })),
            slider(t('step.emblems.size'), e.size, .05, 1, .01, v => update(() => { e.size = v; })),
            slider(t('step.emblems.rotation'), e.rotation || 0, 0, 360, 1, v => update(() => { e.rotation = v; })),
            el('button', { type: 'button', onclick: () => {
              update(s => { s.emblems = s.emblems.filter(x => x.uid !== e.uid); }); draw();
            } }, t('step.emblems.remove')));
        }));
    };
    draw();
  },
};
