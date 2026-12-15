import { PALETTE } from './palette.js';

/** Crea un elemento DOM: el('div', {class:'x', onclick:fn}, child1, 'testo') */
export function el(tag, attrs = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) n.setAttribute(k, v);
  }
  n.append(...children.filter(c => c != null));
  return n;
}

/** Selettore colori basato sulla palette ufficiale. */
export function colorPicker(value, onChange) {
  const wrap = el('div', { class: 'swatches' });
  const draw = current => {
    wrap.replaceChildren(...PALETTE.map(c =>
      el('button', {
        type: 'button', class: 'swatch' + (c.hex === current ? ' selected' : ''),
        style: `background:${c.hex}`, title: `${c.name} (${c.origin}) ${c.hex}`,
        onclick: () => { draw(c.hex); onChange(c.hex); },
      })));
  };
  draw(value);
  return wrap;
}
