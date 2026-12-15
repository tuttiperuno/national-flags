/* Gestione multilingua minimale.
   Per aggiungere una lingua: creare js/lang/xx.js con FA.i18n.register('xx', 'Nome', {...})
   e aggiungere il relativo <script> in index.html. Le chiavi mancanti ricadono sull'italiano. */
(function () {
  const FA = (window.FA = window.FA || {});
  const dicts = {};
  let current = 'it';

  FA.i18n = {
    register(code, nativeName, dict) { dicts[code] = { name: nativeName, dict }; },
    languages() { return Object.keys(dicts).map(code => ({ code, name: dicts[code].name })); },
    get lang() { return current; },
    set(code) {
      if (!dicts[code]) return;
      current = code;
      document.documentElement.lang = code;
    },
    t(key, params) {
      let s = dicts[current] && dicts[current].dict[key];
      if (s === undefined) s = dicts.it && dicts.it.dict[key];
      if (s === undefined) s = key;
      return params ? s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? params[k] : m)) : s;
    },
    num(n) { return new Intl.NumberFormat(current, { maximumFractionDigits: 2 }).format(n); },
    list(arr) {
      try { return new Intl.ListFormat(current, { style: 'long', type: 'conjunction' }).format(arr); }
      catch (e) { return arr.join(', '); }
    },
    applyStatic(root) {
      root = root || document;
      root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = FA.t(el.dataset.i18n); });
      root.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = FA.t(el.dataset.i18nPlaceholder); });
    }
  };
  FA.t = (k, p) => FA.i18n.t(k, p);
})();
