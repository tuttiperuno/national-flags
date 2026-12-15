/* Orchestrazione: schede a sinistra, pannello al centro, anteprima testuale a destra. */
(function () {
  const FA = window.FA, h = FA.h;
  const $ = id => document.getElementById(id);
  let activeId = FA.tabs[0].id;

  function buildTabs() {
    const nav = $('tabs');
    nav.innerHTML = '';
    FA.tabs.forEach((tab, i) => {
      const done = tab.isComplete(FA.state);
      nav.appendChild(h('button', {
        type: 'button', role: 'tab', 'data-tab': tab.id,
        class: 'tab' + (tab.id === activeId ? ' active' : '') + (done ? ' done' : ''),
        'aria-selected': tab.id === activeId ? 'true' : 'false',
        onclick() { activeId = tab.id; buildTabs(); renderPanel(); }
      }, h('span', { class: 'num', text: String(i + 1) }), h('span', { class: 'lbl', text: FA.t(tab.labelKey) }),
         h('span', { class: 'tick', 'aria-hidden': 'true', text: done ? '✓' : '' })));
    });
  }

  function renderPanel() {
    const panel = $('panel');
    panel.innerHTML = '';
    FA.tabs.find(t => t.id === activeId).render(panel);
  }

  /* Dati dell'anteprima: [{tab, title, lines}] + titolo con il nome della bandiera */
  function previewData() {
    return FA.tabs.map(tab => ({ tab, title: FA.t(tab.labelKey), lines: tab.preview(FA.state) }));
  }

  function renderPreview() {
    const body = $('preview-body');
    body.innerHTML = '';
    const name = FA.state.name.trim();
    if (name) body.appendChild(h('p', { class: 'flag-title', text: FA.t('preview.flag', { name }) }));
    previewData().forEach(sec => {
      const done = sec.tab.isComplete(FA.state);
      const s = h('section', { class: 'psec' + (sec.tab.id === activeId ? ' current' : '') },
        h('h3', {}, h('button', { type: 'button', class: 'linklike', text: sec.title,
          onclick() { activeId = sec.tab.id; buildTabs(); renderPanel(); renderPreview(); } })));
      if (sec.lines.length) sec.lines.forEach(l => s.appendChild(h('p', { text: l })));
      if (!sec.lines.length) s.appendChild(h('p', { class: 'todo', text: FA.t('preview.todo') }));
      else if (!done) s.appendChild(h('p', { class: 'todo', text: FA.t('preview.todoPartial') }));
      body.appendChild(s);
    });
  }

  function plainText() {
    const out = [], name = FA.state.name.trim();
    if (name) out.push(FA.t('preview.flag', { name }), '');
    previewData().forEach(sec => {
      if (!sec.lines.length) return;
      out.push(sec.title.toUpperCase(), ...sec.lines, '');
    });
    return out.join('\n').trim();
  }

  FA.onChange = function () { buildTabs(); renderPreview(); };
  FA.onRerender = function () { renderPanel(); };

  function refreshAll() {
    FA.i18n.applyStatic();
    buildTabs(); renderPanel(); renderPreview();
  }

  function init() {
    FA.i18n.set(FA.state.lang);
    const sel = $('lang');
    FA.i18n.languages().forEach(l => sel.appendChild(h('option', { value: l.code, text: l.name })));
    sel.value = FA.i18n.lang;
    sel.addEventListener('change', () => { FA.state.lang = sel.value; FA.i18n.set(sel.value); FA.save(); refreshAll(); });

    const name = $('flag-name');
    name.value = FA.state.name;
    name.addEventListener('input', () => { FA.state.name = name.value; FA.changed(); });

    $('copy').addEventListener('click', async () => {
      const btn = $('copy');
      try { await navigator.clipboard.writeText(plainText()); btn.textContent = FA.t('preview.copied'); }
      catch (e) { window.prompt('', plainText()); }
      setTimeout(() => { btn.textContent = FA.t('preview.copy'); }, 1500);
    });

    $('reset').addEventListener('click', () => {
      if (!window.confirm(FA.t('app.resetConfirm'))) return;
      FA.resetState();
      name.value = '';
      activeId = FA.tabs[0].id;
      refreshAll();
    });

    refreshAll();
  }

  init();
})();
