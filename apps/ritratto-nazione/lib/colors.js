// Estrazione dei colori dominanti da un'immagine e loro "nome" (famiglia).
// Nessuna libreria esterna: funziona offline.

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h, s, l };
}

export function daEsadecimale(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function esadecimale(r, g, b) {
  const x = (v) => Math.round(v).toString(16).padStart(2, '0');
  return '#' + x(r) + x(g) + x(b);
}

// Restituisce { famiglia, nome }: la famiglia è quella dei JSON (rosso, blu...),
// il nome è la sfumatura usata nei testi (es. "ocra", "azzurro").
export function nomeColore(r, g, b) {
  const { h, s, l } = rgbToHsl(r, g, b);
  const f = (famiglia, nome) => ({ famiglia, nome: nome || famiglia });

  if (l < 0.13) return f('nero');
  if (s < 0.12) {
    if (l > 0.82) return f('bianco');
    if (l < 0.2) return f('nero');
    return f('grigio');
  }
  if (l > 0.9 && s < 0.5) return f('bianco');

  if (h < 15 || h >= 345) return l > 0.75 ? f('rosso', 'rosa') : f('rosso');
  if (h < 38) return l < 0.38 ? f('marrone') : f('arancione');
  if (h < 70) return l < 0.55 || s < 0.7 ? f('giallo', 'ocra') : f('giallo');
  if (h < 165) return f('verde');
  if (h < 255) return l > 0.62 ? f('blu', 'azzurro') : f('blu');
  return f('viola');
}

// Distanza "redmean": approssima la percezione umana meglio della distanza RGB semplice.
function distanza(a, b) {
  const rm = (a.r + b.r) / 2;
  const dr = a.r - b.r, dg = a.g - b.g, db = a.b - b.b;
  return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db);
}

const SOGLIA_FUSIONE = 64;

// Dall'immagine ai colori dominanti: [{ hex, quota, famiglia, nome }].
// Più sfumature della stessa famiglia vengono unite (due blu = un blu).
export function estraiColori(img, { max = 6, soglia = 0.015 } = {}) {
  const w0 = img.naturalWidth || img.width || 300;
  const h0 = img.naturalHeight || img.height || 200;
  const scala = Math.min(1, 96 / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * scala));
  const h = Math.max(1, Math.round(h0 * scala));

  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  // 1) Raggruppa i pixel in "secchi" a 5 bit per canale.
  const secchi = new Map();
  let totale = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue; // trasparente: ignora
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let s = secchi.get(k);
    if (!s) {
      s = { n: 0, r: 0, g: 0, b: 0 };
      secchi.set(k, s);
    }
    s.n++; s.r += r; s.g += g; s.b += b;
    totale++;
  }
  if (!totale) return [];

  // 2) Unisce i secchi vicini, partendo dai più popolati.
  const cluster = [];
  for (const s of [...secchi.values()].sort((a, b) => b.n - a.n)) {
    const c0 = { r: s.r / s.n, g: s.g / s.n, b: s.b / s.n };
    const vicino = cluster.find((c) => distanza(c, c0) < SOGLIA_FUSIONE);
    if (vicino) {
      const tot = vicino.n + s.n;
      vicino.r = (vicino.r * vicino.n + s.r) / tot;
      vicino.g = (vicino.g * vicino.n + s.g) / tot;
      vicino.b = (vicino.b * vicino.n + s.b) / tot;
      vicino.n = tot;
    } else {
      cluster.push({ n: s.n, ...c0 });
    }
  }

  // 3) Tiene i cluster abbastanza grandi e unisce quelli della stessa famiglia.
  const perFamiglia = new Map();
  for (const c of cluster.sort((a, b) => b.n - a.n)) {
    const quota = c.n / totale;
    if (quota < soglia) continue;
    const nome = nomeColore(c.r, c.g, c.b);
    const esistente = perFamiglia.get(nome.famiglia);
    if (esistente) esistente.quota += quota;
    else perFamiglia.set(nome.famiglia, { hex: esadecimale(c.r, c.g, c.b), quota, ...nome });
  }
  return [...perFamiglia.values()].sort((a, b) => b.quota - a.quota).slice(0, max);
}

// Una bandiera di prova, per provare l'app senza avere un file sottomano.
export function bandieraEsempio() {
  const cv = document.createElement('canvas');
  cv.width = 300;
  cv.height = 200;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#2e7d4f';
  ctx.fillRect(0, 0, 100, 200);
  ctx.fillStyle = '#f4f1e8';
  ctx.fillRect(100, 0, 100, 200);
  ctx.fillStyle = '#c8a24a';
  ctx.fillRect(200, 0, 100, 200);
  // stella a otto punte verso l'asta
  ctx.fillStyle = '#1f3a5f';
  ctx.beginPath();
  const cx = 62, cy = 100, R = 32, r = 13;
  for (let i = 0; i < 16; i++) {
    const ang = (Math.PI / 8) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? R : r;
    const x = cx + Math.cos(ang) * rad;
    const y = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  return cv.toDataURL('image/png');
}
