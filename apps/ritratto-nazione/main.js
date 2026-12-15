// Il wizard: carica i dati, gestisce i quattro passi e la navigazione.

import { el } from './lib/dom.js';
import { langSwitcher } from '../../js/core/ui.js';
import { t, registerMessages, initI18n, onLangChange } from '../../js/core/i18n.js';
import messages from './messages.js';
import { nuovoStato } from './state.js';
import { nuovoSeed } from './lib/rng.js';
import bandiera from './steps/bandiera.js';
import analisi from './steps/analisi.js';
import tono from './steps/tono.js';
import ritratto from './steps/ritratto.js';

const PASSI = [bandiera, analisi, tono, ritratto];
const FILE_DATI = ['colori', 'struttura', 'frammenti', 'contraddizioni', 'nomi', 'toni'];

registerMessages(messages);
initI18n();

const radice = document.getElementById('app');
const selettore = langSwitcher(); // uno solo, riusato a ogni disegno (si aggiorna da solo)
let vista = () => {}; // come ridisegnare la schermata corrente quando cambia la lingua
onLangChange(() => vista());

const testata = () =>
  el(
    'header',
    { class: 'testata' },
    selettore,
    el('h1', {}, t('app.nation-portrait.title')),
    el('p', {}, t('app.nation-portrait.description'))
  );

async function caricaDati() {
  const dati = {};
  await Promise.all(
    FILE_DATI.map(async (nome) => {
      const risposta = await fetch(`data/${nome}.json`);
      if (!risposta.ok) throw new Error(`data/${nome}.json: errore ${risposta.status}`);
      dati[nome] = await risposta.json();
    })
  );
  return dati;
}

// messaggio: testo già pronto, oppure la chiave di un testo da tradurre
function mostraErrore(messaggio, tradotto = false) {
  vista = () => mostraErrore(messaggio, tradotto);
  radice.replaceChildren(
    testata(),
    el('div', { class: 'errore' }, el('h2', {}, t('ui.errore.titolo')), el('p', {}, tradotto ? t(messaggio) : messaggio))
  );
}

async function avvia() {
  if (location.protocol === 'file:') {
    mostraErrore('ui.errore.file', true);
    return;
  }

  let dati;
  try {
    dati = await caricaDati();
  } catch (e) {
    mostraErrore(String(e.message || e));
    return;
  }

  let stato = nuovoStato();
  let corrente = 0;

  const ctx = {
    get stato() {
      return stato;
    },
    dati,
    aggiorna: () => disegna(),
    vai: (i) => {
      corrente = i;
      disegna(true);
    }
  };

  function ricomincia() {
    stato = nuovoStato();
    corrente = 0;
    disegna(true);
  }

  function disegna(inCima = false) {
    vista = () => disegna();
    const scroll = window.scrollY;
    const passo = PASSI[corrente];
    const contenuto = el('main', { class: 'passo', id: 'passo' });
    passo.render(contenuto, ctx);

    const progresso = el(
      'ol',
      { class: 'progresso' },
      PASSI.map((p, i) =>
        el(
          'li',
          { class: i === corrente ? 'attivo' : i < corrente ? 'fatto' : '' },
          i < corrente
            ? el('button', { type: 'button', class: 'link', onclick: () => ctx.vai(i) }, `${i + 1}. ${t('ui.passo.' + p.id)}`)
            : el('span', {}, `${i + 1}. ${t('ui.passo.' + p.id)}`)
        )
      )
    );

    const ultimo = corrente === PASSI.length - 1;
    const pronto = passo.valido(stato);
    const nav = el(
      'nav',
      { class: 'nav' },
      corrente > 0 && !ultimo
        ? el('button', { type: 'button', class: 'secondario', onclick: () => ctx.vai(corrente - 1) }, `← ${t('nav.back')}`)
        : el('span'),
      ultimo
        ? el(
            'span',
            { class: 'nav-fine' },
            el('button', { type: 'button', class: 'secondario', onclick: () => ctx.vai(corrente - 1) }, t('ui.modifica')),
            el('button', { type: 'button', class: 'secondario', onclick: ricomincia }, t('ui.ricomincia'))
          )
        : el(
            'button',
            {
              type: 'button',
              class: 'primario',
              disabled: !pronto,
              onclick: () => {
                if (corrente + 1 === PASSI.length - 1) stato.seed = nuovoSeed();
                ctx.vai(corrente + 1);
              }
            },
            corrente === PASSI.length - 2 ? t('ui.genera') : `${t('nav.next')} →`
          )
    );
    const suggerimento =
      !ultimo && !pronto ? el('p', { class: 'piccolo suggerimento' }, t('ui.suggerimento')) : null;

    radice.replaceChildren(
      ...[
        testata(),
        progresso,
        contenuto,
        suggerimento,
        nav
      ].filter(Boolean)
    );
    window.scrollTo(0, inCima ? 0 : scroll);
  }

  disegna(true);
}

avvia();
