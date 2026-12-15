// Stato unico dell'app + sottoscrizioni (l'anteprima si aggiorna ad ogni update).
export const state = {
  ratio: '2:3',            // id da data/proportions.js
  layout: 'solid',         // id da data/layouts.js
  colors: ['#FFFFFF'],     // un colore per regione
  emblems: [],             // {uid, type, x, y, size, colors:[...]}  x,y in 0..1, size = frazione dell'altezza
};

const subs = new Set();
export function update(fn) { fn(state); subs.forEach(s => s(state)); }
export function subscribe(fn) { subs.add(fn); fn(state); }

let uid = 0;
export const nextUid = () => ++uid;
