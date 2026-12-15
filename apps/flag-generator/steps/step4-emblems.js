import { state, update, nextUid } from '../state.js';
import { EMBLEMS } from '../data/emblems.js';
import { PALETTE } from '../../../js/core/palette.js';
import { el } from '../../../js/core/ui.js';

const slider = (label, value, min, max, step, onInput) =>
  el('div', { class: 'row' }, el('label', {}, label),
    el('input', { type: 'range', min, max, step, value, oninput: e => onInput(+e.target.value) }));

export default {
  id: 'emblems', title: 'Elementi aggiuntivi',
  hint: 'Aggiungi emblemi (stella, drago…) e posizionali.',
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
          } }, `+ ${d.label}`))),
        ...state.emblems.map(e => {
          const d = EMBLEMS.find(x => x.id === e.type);
          return el('div', { class: 'emblem-box' },
            el('strong', {}, d.label),
            slider('Posizione X', e.x, 0, 1, .01, v => update(() => { e.x = v; })),
            slider('Posizione Y', e.y, 0, 1, .01, v => update(() => { e.y = v; })),
            slider('Dimensione', e.size, .05, 1, .01, v => update(() => { e.size = v; })),
            slider('Rotazione (°)', e.rotation || 0, 0, 360, 1, v => update(() => { e.rotation = v; })),
            el('button', { type: 'button', onclick: () => {
              update(s => { s.emblems = s.emblems.filter(x => x.uid !== e.uid); }); draw();
            } }, 'Rimuovi'));
        }));
    };
    draw();
  },
};
