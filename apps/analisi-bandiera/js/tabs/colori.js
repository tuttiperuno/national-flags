(function () {
  const FA = window.FA, h = FA.h;

  function assignment(st, key) { return st.col.assign[key] || null; }

  FA.registerTab({
    id: 'col',
    labelKey: 'tab.col',

    isComplete(st) {
      const regs = FA.getRegions(st);
      return regs.length > 0 && regs.every(g => assignment(st, g.key));
    },

    preview(st) {
      const regs = FA.getRegions(st);
      if (!regs.length) return [];
      const lines = [], used = new Map();
      regs.forEach(g => {
        const c = assignment(st, g.key), region = FA.regionLabel(g);
        if (c) { lines.push(FA.t('col.p.region', { region, color: FA.colorName(c) })); used.set(FA.colorId(c), FA.colorName(c)); }
        else lines.push(FA.t('col.p.missing', { region }));
      });
      if (used.size) lines.push(FA.t('col.p.summary', { n: used.size, list: FA.i18n.list([...used.values()]) }));
      return lines;
    },

    render(root) {
      const st = FA.state, regs = FA.getRegions(st);
      root.appendChild(h('p', { class: 'intro', text: FA.t('col.intro') }));
      if (!regs.length) { root.appendChild(h('p', { class: 'note', text: FA.t('col.needRegions') })); return; }

      regs.forEach(g => {
        const name = 'col-' + g.key, cur = assignment(st, g.key);
        const box = h('div', { class: 'swatches', role: 'radiogroup' });

        FA.PALETTE.forEach(c => {
          const id = name + '-' + c.key;
          box.appendChild(h('label', { class: 'swatch', for: id },
            h('input', { type: 'radio', name, id, checked: !!cur && cur.key === c.key,
              onchange() { st.col.assign[g.key] = { key: c.key }; FA.changed(); } }),
            h('span', { class: 'chipcolor', style: 'background:' + c.hex }),
            h('span', { class: 'swname', text: FA.t('color.' + c.key) })));
        });

        const cid = name + '-custom';
        const picker = h('input', { type: 'color', 'aria-label': FA.t('col.custom'),
          value: cur && cur.key === 'custom' ? cur.hex : '#808080' });
        const radio = h('input', { type: 'radio', name, id: cid, checked: !!cur && cur.key === 'custom',
          onchange() { st.col.assign[g.key] = { key: 'custom', hex: picker.value }; FA.changed(); } });
        picker.addEventListener('input', () => {
          radio.checked = true;
          st.col.assign[g.key] = { key: 'custom', hex: picker.value };
          FA.changed();
        });
        box.appendChild(h('label', { class: 'swatch', for: cid }, radio, picker, h('span', { class: 'swname', text: FA.t('col.custom') })));

        root.appendChild(h('fieldset', { class: 'block' }, h('legend', { text: FA.regionLabel(g) }), box));
      });
    }
  });
})();
