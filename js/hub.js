import { APPS } from './core/registry.js';
import { el } from './core/ui.js';

const grid = document.getElementById('app-grid');
APPS.forEach(a => grid.append(
  el('a', { class: 'card' + (a.ready ? '' : ' disabled'), href: a.path },
    el('div', {}, a.icon), el('h2', {}, a.title), el('p', {}, a.description))
));
