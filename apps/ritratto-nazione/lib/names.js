// Generazione di nomi di nazioni, etnonimi e capitali.

import { cap } from './testo.js';

const vocale = /[aeiou]/;

// Unisce due pezzi evitando due vocali di fila ("marti" + "ia" -> "martia").
function unisci(base, fine) {
  if (vocale.test(base.slice(-1)) && vocale.test(fine.charAt(0))) base = base.slice(0, -1);
  return base + fine;
}

function costruisciRadice(stile, rng) {
  const n = rng.int(2) + 1; // 1 o 2 sillabe
  let radice = rng.pick(stile.sillabe);
  if (n === 2) {
    let seconda = rng.pick(stile.sillabe);
    let tentativi = 0;
    while (seconda === radice && tentativi++ < 10) seconda = rng.pick(stile.sillabe);
    radice = unisci(radice, seconda);
  }
  return radice;
}

export function generaNome(stile, rng) {
  const radice = costruisciRadice(stile, rng);
  const fin = rng.pick(stile.finali);
  return {
    radice,
    nome: cap(unisci(radice, fin.n)),
    etnonimo: unisci(radice, fin.d)
  };
}

export function generaCapitale(stile, rng, nomeNazione) {
  for (let i = 0; i < 10; i++) {
    const radice = costruisciRadice(stile, rng);
    const nome = cap(unisci(radice, rng.pick(stile.capitale)));
    if (nome !== nomeNazione) return nome;
  }
  return cap(unisci(costruisciRadice(stile, rng), 'ia'));
}

// Se l'utente inserisce un nome proprio, ne ricaviamo un etnonimo plausibile.
export function derivaEtnonimo(nome) {
  const n = nome.trim().toLowerCase();
  if (/ia$/.test(n)) return n.slice(0, -2) + 'iani';
  if (/[aeiou]$/.test(n)) return n.slice(0, -1) + 'ani';
  return n + 'esi';
}
