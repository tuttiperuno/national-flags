import { PALETTE, colorName, originName } from './palette.js';
import { LANGS, getLang, setLang, onLangChange, t } from './i18n.js';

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
        style: `background:${c.hex}`, title: `${colorName(c)} (${originName(c)}) ${c.hex}`,
        onclick: () => { draw(c.hex); onChange(c.hex); },
      })));
  };
  draw(value);
  return wrap;
}

/** Selettore di lingua (IT · EN · FR): da inserire nell'intestazione di ogni app. Si aggiorna da solo. */
export function langSwitcher() {
  const wrap = el('div', { class: 'lang-switch', role: 'group' });
  const draw = () => {
    wrap.setAttribute('aria-label', t('lang.label'));
    wrap.replaceChildren(...LANGS.map(l => el('button', {
      type: 'button', lang: l.code, title: l.name,
      class: l.code === getLang() ? 'selected' : '', 'aria-pressed': String(l.code === getLang()),
      onclick: () => setLang(l.code),
    }, l.code.toUpperCase())));
  };
  onLangChange(draw);
  draw();
  return wrap;
}
