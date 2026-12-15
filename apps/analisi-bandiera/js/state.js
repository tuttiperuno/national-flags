/* Stato dell'analisi, salvataggio locale e regole condivise tra le schede. */
(function () {
  const FA = window.FA;
  const KEY = 'analisi-bandiera:v1';

  function fresh() {
    return {
      lang: 'it',
      name: '',
      prop: { preset: null, h: 2, w: 3 },          // preset: '2:3' | ... | 'custom' | null
      reg: { base: null, count: 3, overlay: 'none' },
      col: { assign: {} }                           // chiave regione -> { key, hex? }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw), f = fresh();
        return { ...f, ...s, prop: { ...f.prop, ...s.prop }, reg: { ...f.reg, ...s.reg }, col: { ...f.col, ...s.col } };
      }
    } catch (e) { /* storage non disponibile: si lavora in memoria */ }
    return fresh();
  }

  FA.state = load();
  FA.save = function () { try { localStorage.setItem(KEY, JSON.stringify(FA.state)); } catch (e) {} };
  FA.resetState = function () { FA.state = fresh(); FA.state.lang = FA.i18n.lang; FA.save(); };

  /* Regioni da colorare, derivate dalla scheda Regioni. */
  FA.getRegions = function (st) {
    const r = st.reg, out = [];
    if (!r.base) return out;
    if (r.base === 'solid') out.push({ key: 'field', label: ['region.field'] });
    else {
      const p = r.base === 'horizontal' ? 'h' : 'v';
      for (let i = 1; i <= r.count; i++) out.push({ key: p + i, label: ['region.' + p, { n: i }] });
    }
    if (r.overlay && r.overlay !== 'none') out.push({ key: 'ov', label: ['region.ov.' + r.overlay] });
    return out;
  };
  FA.regionLabel = reg => FA.t(reg.label[0], reg.label[1]);

  /* Colori disponibili. */
  FA.PALETTE = [
    { key: 'white', hex: '#ffffff' }, { key: 'black', hex: '#111111' },
    { key: 'red', hex: '#d62828' }, { key: 'green', hex: '#1b8a3c' },
    { key: 'blue', hex: '#1f3fa6' }, { key: 'lightblue', hex: '#5bb5e6' },
    { key: 'yellow', hex: '#f6c90e' }, { key: 'orange', hex: '#f08a24' }
  ];
  FA.colorName = c => (c.key === 'custom' ? c.hex.toUpperCase() : FA.t('color.' + c.key));
  FA.colorId = c => (c.key === 'custom' ? 'custom:' + c.hex.toLowerCase() : c.key);

  /* Mini sistema di notifica cambiamenti (agganciato da app.js). */
  FA.changed = function () { FA.save(); if (FA.onChange) FA.onChange(); };
  FA.rerender = function () { if (FA.onRerender) FA.onRerender(); };

  FA.tabs = [];
  FA.registerTab = tab => FA.tabs.push(tab);
})();
