// Orchestrazione: schede a sinistra, pannello al centro, anteprima testuale a destra.
import { el } from '../../js/core/ui.js';
import { t, setLang, getLang, languages, applyStatic } from './i18n.js';
import './lang/it.js';
import './lang/en.js';
import { state, save, resetState, setHandlers, changed } from './state.js';
import proporzioni from './steps/proporzioni.js';
import regioni from './steps/regioni.js';
import colori from './steps/colori.js';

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

function refreshAll() { applyStatic(); buildTabs(); renderPanel(); renderPreview(); }

function init() {
  setLang(state.lang);
  setHandlers(() => { buildTabs(); renderPreview(); }, renderPanel);

  const sel = $('lang');
  sel.replaceChildren(...languages().map(l => el('option', { value: l.code }, l.name)));
  sel.value = getLang();
  sel.addEventListener('change', () => { state.lang = sel.value; setLang(sel.value); save(); refreshAll(); });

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
    resetState(getLang());
    name.value = '';
    activeId = STEPS[0].id;
    refreshAll();
  });

  refreshAll();
}

init();
