// Piccole utilità grammaticali per riempire i segnaposto dei testi.

export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const iniziaPerVocale = /^[aeiouàèéìòù]/i;

export const articolo = (nome) => (iniziaPerVocale.test(nome) ? "l'" + nome : "il " + nome);
export const delDi = (nome) => (iniziaPerVocale.test(nome) ? "dell'" + nome : "del " + nome);

// Segnaposto legati a un colore: {c} {C} {c_del} {c_nome}
export function ctxColore(nome) {
  const c = articolo(nome);
  return { c, C: cap(c), c_del: delDi(nome), c_nome: nome };
}

// Segnaposto legati al simbolo: {s} {S} {s_del} {s_nome}
export function ctxSimbolo(sim) {
  return { s: sim.def, S: cap(sim.def), s_del: sim.del, s_nome: sim.bare };
}

// Sostituisce {chiave} con slots[chiave]. I segnaposto sconosciuti restano
// al loro posto e vengono segnalati in 'avvisi' (se fornito).
export function riempi(testo, slots, avvisi) {
  return testo.replace(/\{(\w+)\}/g, (m, k) => {
    if (Object.prototype.hasOwnProperty.call(slots, k)) return slots[k];
    if (avvisi) avvisi.push(`segnaposto sconosciuto ${m} in: ${testo.slice(0, 60)}`);
    return m;
  });
}
