// Il wizard: carica i dati, gestisce i quattro passi e la navigazione.

import { el } from './lib/dom.js';
import { nuovoStato } from './state.js';
import { nuovoSeed } from './lib/rng.js';
import bandiera from './steps/bandiera.js';
import analisi from './steps/analisi.js';
import tono from './steps/tono.js';
import ritratto from './steps/ritratto.js';

const PASSI = [bandiera, analisi, tono, ritratto];
const FILE_DATI = ['colori', 'struttura', 'frammenti', 'contraddizioni', 'nomi', 'toni'];

const radice = document.getElementById('app');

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

function mostraErrore(messaggio) {
  radice.replaceChildren(
    el('div', { class: 'errore' }, el('h2', {}, 'Non riesco ad avviare l\'app'), el('p', {}, messaggio))
  );
}

async function avvia() {
  if (location.protocol === 'file:') {
    mostraErrore(
      'Aprendo il file direttamente il browser blocca il caricamento dei dati. Avvia l\'app da un piccolo server locale, per esempio con l\'estensione "Live Server" di VS Code.'
    );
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
            ? el('button', { type: 'button', class: 'link', onclick: () => ctx.vai(i) }, `${i + 1}. ${p.titolo}`)
            : el('span', {}, `${i + 1}. ${p.titolo}`)
        )
      )
    );

    const ultimo = corrente === PASSI.length - 1;
    const pronto = passo.valido(stato);
    const nav = el(
      'nav',
      { class: 'nav' },
      corrente > 0 && !ultimo
        ? el('button', { type: 'button', class: 'secondario', onclick: () => ctx.vai(corrente - 1) }, '← Indietro')
        : el('span'),
      ultimo
        ? el(
            'span',
            { class: 'nav-fine' },
            el('button', { type: 'button', class: 'secondario', onclick: () => ctx.vai(corrente - 1) }, '← Modifica le scelte'),
            el('button', { type: 'button', class: 'secondario', onclick: ricomincia }, 'Ricomincia da capo')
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
            corrente === PASSI.length - 2 ? 'Genera il ritratto →' : 'Avanti →'
          )
    );
    const suggerimento =
      !ultimo && !pronto ? el('p', { class: 'piccolo suggerimento' }, 'Completa le scelte di questa pagina per proseguire.') : null;

    radice.replaceChildren(
      ...[
        el(
          'header',
          { class: 'testata' },
          el('h1', {}, 'Ritratto della Nazione'),
          el('p', {}, 'Dalla bandiera alla storia di un paese che non esiste.')
        ),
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
