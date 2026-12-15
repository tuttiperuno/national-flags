import { el } from '../../../js/core/ui.js';
import { t, list } from '../i18n.js';
import { state, getRegions, regionLabel, changed } from '../state.js';
import { FAMILIES, colorName, colorId, originName } from '../data/colori.js';

const assignment = (st, key) => st.col.assign[key] || null;

export default {
  id: 'col',
  labelKey: 'tab.col',

  isComplete(st) {
    const regs = getRegions(st);
    return regs.length > 0 && regs.every(g => assignment(st, g.key));
  },

  preview(st) {
    const regs = getRegions(st);
    if (!regs.length) return [];
    const lines = [], used = new Map();
    regs.forEach(g => {
      const c = assignment(st, g.key), region = regionLabel(g);
      if (!c) { lines.push(t('col.p.missing', { region })); return; }
      const color = colorName(c);
      lines.push(c.hex && c.key !== 'custom'
        ? t('col.p.regionShade', { region, color, origin: originName(c.origin), hex: c.hex.toUpperCase() })
        : t('col.p.region', { region, color }));
      used.set(colorId(c), color);
    });
    if (used.size) lines.push(t('col.p.summary', { n: used.size, list: list([...used.values()]) }));
    return lines;
  },

  render(root) {
    const regs = getRegions(state);
    root.append(el('p', { class: 'intro' }, t('col.intro')));
    if (!regs.length) { root.append(el('p', { class: 'note' }, t('col.needRegions'))); return; }

    regs.forEach(g => {
      const name = 'col-' + g.key;
      const shades = el('div', { class: 'shades' });

      // Tonalita' di riferimento: solo per i colori che in palette hanno piu' di una tonalita'
      const drawShades = () => {
        const cur = assignment(state, g.key);
        const fam = cur && cur.key !== 'custom' ? FAMILIES.find(f => f.key === cur.key) : null;
        if (!fam || fam.shades.length < 2) { shades.replaceChildren(); return; }
        const sname = name + '-shade';
        const option = (id, checked, onpick, swatch, label) => el('label', { class: 'swatch small', for: id },
          el('input', { type: 'radio', name: sname, id, checked, onchange: onpick }), swatch, el('span', { class: 'swname' }, label));
        shades.replaceChildren(
          el('p', { class: 'note' }, t('col.shade')),
          el('div', { class: 'swatches' },
            option(sname + '-none', !cur.hex,
              () => { state.col.assign[g.key] = { key: fam.key, name: fam.name }; changed(); },
              el('span', { class: 'chipcolor empty' }), t('col.noShade')),
            ...fam.shades.map((s, i) => option(sname + '-' + i, cur.hex === s.hex && cur.origin === s.origin,
              () => { state.col.assign[g.key] = { key: fam.key, name: fam.name, hex: s.hex, origin: s.origin }; changed(); },
              el('span', { class: 'chipcolor', style: 'background:' + s.hex }), originName(s.origin)))));
      };

      const cur = assignment(state, g.key);
      const box = el('div', { class: 'swatches', role: 'radiogroup' },
        ...FAMILIES.map(f => {
          const id = name + '-' + f.key;
          return el('label', { class: 'swatch', for: id },
            el('input', { type: 'radio', name, id, checked: !!cur && cur.key === f.key,
              onchange() { state.col.assign[g.key] = { key: f.key, name: f.name }; drawShades(); changed(); } }),
            el('span', { class: 'chipcolor', style: 'background:' + f.shades[0].hex }),
            el('span', { class: 'swname' }, colorName({ key: f.key, name: f.name })));
        }));

      // Colore personalizzato
      const picker = el('input', { type: 'color', 'aria-label': t('col.custom'),
        value: cur && cur.key === 'custom' ? cur.hex : '#808080' });
      const radio = el('input', { type: 'radio', name, id: name + '-custom', checked: !!cur && cur.key === 'custom',
        onchange() { state.col.assign[g.key] = { key: 'custom', hex: picker.value }; drawShades(); changed(); } });
      picker.addEventListener('input', () => {
        radio.checked = true;
        state.col.assign[g.key] = { key: 'custom', hex: picker.value };
        drawShades(); changed();
      });
      box.append(el('label', { class: 'swatch', for: name + '-custom' }, radio, picker, el('span', { class: 'swname' }, t('col.custom'))));

      drawShades();
      root.append(el('fieldset', { class: 'block' }, el('legend', {}, regionLabel(g)), box, shades));
    });
  }
};
