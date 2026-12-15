// Orchestrazione: schede a sinistra, pannello al centro, anteprima testuale a destra.
import { el, langSwitcher } from '../../js/core/ui.js';
import { t, registerMessages, initI18n, onLangChange } from '../../js/core/i18n.js';
import messages from './messages.js';
import { state, resetState, setHandlers, changed } from './state.js';
import proporzioni from './steps/proporzioni.js';
import regioni from './steps/regioni.js';
import colori from './steps/colori.js';

registerMessages(messages);   // i testi dell'app (messages.js) vanno registrati prima di disegnare

// L'ordine di questo elenco e' l'ordine delle schede. Per aggiungerne una: nuovo file in steps/ + una riga qui.
const STEPS = [proporzioni, regioni, colori];

const $ = id => document.getElementById(id);
let activeId = STEPS[0].id;

function goTo(id) { activeId = id; buildTabs(); renderPanel(); renderPreview(); }

function buildTabs() {
  $('tabs').replaceChildren(...STEPS.map((s, i) => {
    const done = s.isComplete(state);
    return el('button', {
      type: 'button', role: 'tab', 'data-tab': s.id,
      class: 'tab' + (s.id === activeId ? ' active' : '') + (done ? ' done' : ''),
      'aria-selected': s.id === activeId ? 'true' : 'false',
      onclick: () => goTo(s.id)
    }, el('span', { class: 'num' }, String(i + 1)), el('span', { class: 'lbl' }, t(s.labelKey)),
       el('span', { class: 'tick', 'aria-hidden': 'true' }, done ? '✓' : ''));
  }));
}

function renderPanel() {
  const panel = $('panel');
  panel.replaceChildren();
  STEPS.find(s => s.id === activeId).render(panel);
}

const previewData = () => STEPS.map(s => ({ step: s, title: t(s.labelKey), lines: s.preview(state) }));

function renderPreview() {
  const name = state.name.trim();
  const nodes = [];
  if (name) nodes.push(el('p', { class: 'flag-title' }, t('preview.flag', { name })));
  previewData().forEach(sec => {
    const done = sec.step.isComplete(state);
    const lines = sec.lines.map(l => el('p', {}, l));
    if (!lines.length) lines.push(el('p', { class: 'todo' }, t('preview.todo')));
    else if (!done) lines.push(el('p', { class: 'todo' }, t('preview.todoPartial')));
    nodes.push(el('section', { class: 'psec' + (sec.step.id === activeId ? ' current' : '') },
      el('h3', {}, el('button', { type: 'button', class: 'linklike', onclick: () => goTo(sec.step.id) }, sec.title)),
      ...lines));
  });
  $('preview-body').replaceChildren(...nodes);
}

function plainText() {
  const out = [], name = state.name.trim();
  if (name) out.push(t('preview.flag', { name }), '');
  previewData().forEach(sec => { if (sec.lines.length) out.push(sec.title.toUpperCase(), ...sec.lines, ''); });
  return out.join('\n').trim();
}

function refreshAll() { buildTabs(); renderPanel(); renderPreview(); }

function init() {
  initI18n();                                   // lingua scelta (condivisa con le altre app) e testi dell'HTML
  setHandlers(() => { buildTabs(); renderPreview(); }, renderPanel);
  $('lang-switch').append(langSwitcher());
  onLangChange(refreshAll);                     // cambio lingua: ridisegna schede, pannello e anteprima

  const name = $('flag-name');
  name.value = state.name;
  name.addEventListener('input', () => { state.name = name.value; changed(); });

  $('copy').addEventListener('click', async () => {
    const btn = $('copy');
    try { await navigator.clipboard.writeText(plainText()); btn.textContent = t('preview.copied'); }
    catch { window.prompt('', plainText()); }
    setTimeout(() => { btn.textContent = t('preview.copy'); }, 1500);
  });

  $('reset').addEventListener('click', () => {
    if (!window.confirm(t('app.resetConfirm'))) return;
    resetState();
    name.value = '';
    activeId = STEPS[0].id;
    refreshAll();
  });

  refreshAll();
}

init();
