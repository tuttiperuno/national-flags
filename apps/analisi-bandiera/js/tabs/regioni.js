(function () {
  const FA = window.FA, h = FA.h;
  const BASES = ['solid', 'horizontal', 'vertical'];
  const OVERLAYS = ['none', 'triangle', 'canton', 'cross', 'nordicCross', 'saltire'];

  FA.registerTab({
    id: 'reg',
    labelKey: 'tab.reg',

    isComplete: st => !!st.reg.base,

    preview(st) {
      const r = st.reg;
      if (!r.base) return [];
      const lines = [FA.t('reg.p.' + r.base, { n: r.count })];
      if (r.overlay !== 'none') lines.push(FA.t('reg.p.' + r.overlay));
      lines.push(FA.t('reg.p.total', { n: FA.getRegions(st).length }));
      return lines;
    },

    render(root) {
      const r = FA.state.reg;
      root.appendChild(h('p', { class: 'intro', text: FA.t('reg.intro') }));

      /* Suddivisione di base */
      const baseGroup = h('div', { class: 'choices', role: 'radiogroup' });
      BASES.forEach(val => {
        const id = 'reg-base-' + val;
        baseGroup.appendChild(h('label', { class: 'chip', for: id },
          h('input', { type: 'radio', name: 'reg-base', id, checked: r.base === val,
            onchange() { r.base = val; FA.changed(); FA.rerender(); } }),
          h('span', { text: FA.t('reg.base.' + val) })));
      });
      root.appendChild(h('fieldset', { class: 'block' }, h('legend', { text: FA.t('reg.base') }), baseGroup));

      /* Numero di fasce */
      if (r.base === 'horizontal' || r.base === 'vertical') {
        const sel = h('select', { id: 'reg-count', onchange(e) { r.count = +e.target.value; FA.changed(); } });
        for (let n = 2; n <= 9; n++) sel.appendChild(h('option', { value: String(n), selected: r.count === n, text: String(n) }));
        root.appendChild(h('div', { class: 'block' },
          h('label', { class: 'field' }, h('span', { text: FA.t('reg.count') }), sel)));
      }

      /* Elemento sovrapposto */
      const ovGroup = h('div', { class: 'choices vertical', role: 'radiogroup' });
      OVERLAYS.forEach(val => {
        const id = 'reg-ov-' + val;
        ovGroup.appendChild(h('label', { class: 'chip', for: id },
          h('input', { type: 'radio', name: 'reg-ov', id, checked: r.overlay === val,
            onchange() { r.overlay = val; FA.changed(); } }),
          h('span', { text: FA.t('reg.overlay.' + val) })));
      });
      root.appendChild(h('fieldset', { class: 'block' },
        h('legend', { text: FA.t('reg.overlay') }), ovGroup,
        h('p', { class: 'note', text: FA.t('reg.hoistNote') })));
    }
  });
})();
