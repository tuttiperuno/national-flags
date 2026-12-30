import { APPS } from './core/registry.js';
import { el, langSwitcher } from './core/ui.js';
import { initI18n, onLangChange, t } from './core/i18n.js';
import { VERSION } from './core/version.js';

const grid = document.getElementById('app-grid');
const renderApps = () => grid.replaceChildren(...APPS.map(a =>
  el('a', { class: 'card' + (a.ready ? '' : ' disabled'), href: a.path },
    el('div', {}, a.icon), el('h2', {}, t(`app.${a.id}.title`)), el('p', {}, t(`app.${a.id}.description`)))));
const renderVersion = () => {
  document.getElementById('site-version').textContent = t('site.version', { version: VERSION });
};
const render = () => { renderApps(); renderVersion(); };

initI18n();
document.getElementById('lang-switch').append(langSwitcher());
render();
onLangChange(render);
