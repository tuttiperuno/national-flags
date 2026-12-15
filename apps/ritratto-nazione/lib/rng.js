// Generatore di numeri casuali con seed (mulberry32): stesso seed, stesso risultato.

export function creaRng(seed) {
  let a = (seed >>> 0) || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (n) => Math.floor(next() * n);
  const pick = (arr) => arr[int(arr.length)];
  // Scelta pesata: pesoFn(elemento) -> numero >= 0. Gli elementi con peso 0 non escono mai.
  const pesata = (arr, pesoFn) => {
    const pesi = arr.map(pesoFn);
    const totale = pesi.reduce((x, y) => x + y, 0);
    if (totale <= 0) return undefined;
    let r = next() * totale;
    for (let i = 0; i < arr.length; i++) {
      r -= pesi[i];
      if (r < 0) return arr[i];
    }
    return arr[arr.length - 1];
  };
  const mescola = (arr) => {
    const c = arr.slice();
    for (let i = c.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  };
  return { next, int, pick, pesata, mescola };
}

export function nuovoSeed() {
  return 1 + Math.floor(Math.random() * 999999);
}
