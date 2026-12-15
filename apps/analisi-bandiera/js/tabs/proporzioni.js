(function () {
  const FA = window.FA, h = FA.h;
  const PRESETS = ['1:1', '2:3', '3:5', '1:2', '5:8'];

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  function ratio(st) {
    const p = st.prop;
    if (!p.preset) return null;
    if (p.preset !== 'custom') { const [a, b] = p.preset.split(':').map(Number); return { h: a, w: b }; }
    if (!(p.h > 0 && p.w > 0)) return null;
    if (Number.isInteger(p.h) && Number.isInteger(p.w)) { const g = gcd(p.h, p.w); return { h: p.h / g, w: p.w / g }; }
    return { h: p.h, w: p.w };
  }

  FA.registerTab({
    id: 'prop',
    labelKey: 'tab.prop',

    isComplete: st => !!ratio(st),

    preview(st) {
      const r = ratio(st);
      if (!r) return [];
      const n = FA.i18n.num, lines = [FA.t('prop.p.ratio', { h: n(r.h), w: n(r.w) })];
      if (r.h === r.w) lines.push(FA.t('prop.p.square'));
      else if (r.w > r.h) lines.push(FA.t('prop.p.longer', { r: n(r.w / r.h) }));
      else lines.push(FA.t('prop.p.taller', { r: n(r.h / r.w) }));
      return lines;
    },

    render(root) {
      const st = FA.state, p = st.prop;
      root.appendChild(h('p', { class: 'intro', text: FA.t('prop.intro') }));

      const group = h('div', { class: 'choices', role: 'radiogroup', 'aria-label': FA.t('prop.preset') });
      const custom = h('div', { class: 'custom-ratio' });

      function syncCustom() { custom.hidden = p.preset !== 'custom'; }

      PRESETS.concat('custom').forEach(val => {
        const id = 'prop-' + val.replace(':', '-');
        const input = h('input', {
          type: 'radio', name: 'prop-preset', id, value: val, checked: p.preset === val,
          onchange() { p.preset = val; syncCustom(); FA.changed(); }
        });
        const text = val === 'custom' ? FA.t('prop.custom') : val.replace(':', ' : ');
        group.appendChild(h('label', { class: 'chip', for: id }, input, h('span', { text })));
      });

      const num = (id, key, labelKey) => h('label', { class: 'field' },
        h('span', { text: FA.t(labelKey) }),
        h('input', {
          type: 'number', min: '0.1', step: 'any', value: String(p[key]), id,
          oninput(e) { const v = parseFloat(e.target.value); p[key] = isNaN(v) ? 0 : v; FA.changed(); }
        }));
      custom.append(num('prop-h', 'h', 'prop.height'), h('span', { class: 'sep', text: ':' }), num('prop-w', 'w', 'prop.length'));
      syncCustom();

      root.append(h('fieldset', { class: 'block' }, h('legend', { text: FA.t('prop.preset') }), group, custom));
    }
  });
})();
