import { state, update } from '../state.js';
import { LAYOUTS } from '../data/layouts.js';
import { colorPicker, el } from '../../../js/core/ui.js';
import { t } from '../../../js/core/i18n.js';

// Modalità scelta dall'utente (resta valida finché la pagina è aperta): 'swatches' = solo cerchi, 'hex' = cerchi + campo HEX
let mode = 'swatches';

/** "#c33", "c33", "#CC3333" -> "#CC3333"; qualsiasi altra cosa -> null */
function normalizeHex(text) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim());
  if (!m) return null;
  let h = m[1].toUpperCase();
  if (h.length === 3) h = [...h].map(c => c + c).join('');
  return '#' + h;
}

/** Controllo colore di una regione: cerchi della palette e, in modalità 'hex', anche il campo con il codice. */
function colorControl(i, name) {
  const swatches = el('div', { class: 'swatches-holder' });
  const setColor = hex => update(s => { s.colors[i] = hex; });
  const drawSwatches = () => swatches.replaceChildren(colorPicker(state.colors[i], hex => {
    setColor(hex);
    if (input) { input.value = hex; input.classList.remove('invalid'); chip.style.background = hex; }
  }));

  let input = null, chip = null;
  const parts = [swatches];

  if (mode === 'hex') {
    chip = el('span', { class: 'hex-chip', style: `background:${state.colors[i]}` });
    input = el('input', {
      type: 'text', class: 'hex-input', value: state.colors[i], maxlength: 7, size: 8,
      spellcheck: 'false', autocomplete: 'off', placeholder: '#RRGGBB', 'aria-label': t('step.region-colors.hexLabel', { name }),
    });
    input.addEventListener('input', () => {
      const hex = normalizeHex(input.value);
      input.classList.toggle('invalid', hex === null);   // codice non valido: bordo rosso, il colore resta quello di prima
      if (hex) { setColor(hex); chip.style.background = hex; drawSwatches(); }
    });
    input.addEventListener('blur', () => {               // a campo finito: scrive il codice in forma normale (#RRGGBB)
      input.value = state.colors[i]; input.classList.remove('invalid');
    });
    parts.push(el('label', { class: 'hex-field' }, chip, input));
  }

  drawSwatches();
  return el('div', { class: 'color-control' }, ...parts);
}

export default {
  id: 'region-colors',
  showRegionLabels: true,           // main.js: scrive i nomi delle regioni sull'anteprima
  render(root) {
    const draw = () => {
      const layout = LAYOUTS.find(l => l.id === state.layout);
      const modeButton = (id, text) => el('button', {
        type: 'button', class: mode === id ? 'selected' : '', 'aria-pressed': mode === id,
        onclick: () => { mode = id; draw(); },
      }, text);
      root.replaceChildren(
        el('div', { class: 'segmented', role: 'group', 'aria-label': t('step.region-colors.modeLabel') },
          modeButton('swatches', t('step.region-colors.swatches')), modeButton('hex', t('step.region-colors.swatchesHex'))),
        ...layout.regions.map((key, i) => {
          const name = t(`region.${key}`);
          return el('div', { class: 'row color-row' }, el('strong', {}, name), colorControl(i, name));
        }));
    };
    draw();
  },
};
