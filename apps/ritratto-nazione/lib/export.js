// Disegno della bandiera e esportazione della "scheda atlante" in PNG.

import { coloriAttivi } from './generator.js';
import { cap } from './testo.js';
import { t, getLang } from '../../../js/core/i18n.js';
import { nomeColoreUI } from './lingua.js';

const FONT = "Georgia, 'Times New Roman', serif";
const COL = { carta: '#f4ecd6', inchiostro: '#2b2a28', accento: '#7a2e22', tenue: '#6b5d45', filo: '#8a6d3b' };

// Disegna la bandiera dentro il rettangolo (x,y,w,h). Con l'immagine: la adatta mantenendo le proporzioni.
// Senza immagine: strisce verticali con i colori scelti.
export function disegnaBandiera(ctx, img, colori, x, y, w, h) {
  ctx.save();
  if (img) {
    ctx.drawImage(img, x, y, w, h);
  } else {
    const n = Math.max(1, colori.length);
    colori.forEach((c, i) => {
      ctx.fillStyle = c.hex;
      ctx.fillRect(x + (w * i) / n, y, w / n + 1, h);
    });
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.restore();
}

function dimensioniBandiera(img, larghezzaMax, altezzaMax) {
  if (!img) return { w: larghezzaMax, h: Math.round((larghezzaMax * 2) / 3) };
  const aspetto = img.width / img.height;
  let h = Math.min(altezzaMax, larghezzaMax / aspetto);
  return { w: Math.round(h * aspetto), h: Math.round(h) };
}

function righe(ctx, testo, maxW) {
  const out = [];
  let riga = '';
  for (const parola of testo.split(/\s+/)) {
    const prova = riga ? riga + ' ' + parola : parola;
    if (ctx.measureText(prova).width > maxW && riga) {
      out.push(riga);
      riga = parola;
    } else {
      riga = prova;
    }
  }
  if (riga) out.push(riga);
  return out;
}

function blocco(ctx, testo, x, y, maxW, interlinea, disegna) {
  const rr = righe(ctx, testo, maxW);
  if (disegna) rr.forEach((r, i) => ctx.fillText(r, x, y + i * interlinea));
  return y + rr.length * interlinea;
}

function caricaImmagine(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

// Impagina la scheda. Con disegna=false misura soltanto e restituisce l'altezza totale.
function impagina(ctx, W, r, stato, img, disegna) {
  const M = 72;
  const CW = W - 2 * M;
  let y = M;
  ctx.textBaseline = 'top';

  // Titolo
  ctx.fillStyle = COL.inchiostro;
  ctx.font = `bold 50px ${FONT}`;
  y = blocco(ctx, r.forma, M, y, CW, 60, disegna);

  ctx.fillStyle = COL.tenue;
  ctx.font = `italic 22px ${FONT}`;
  y += 4;
  if (disegna) ctx.fillText(t('ui.ritratto.numero', { sottotitolo: r.sottotitolo, n: r.seed }), M, y);
  y += 34;

  if (disegna) {
    ctx.strokeStyle = COL.filo;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(M, y);
    ctx.lineTo(W - M, y);
    ctx.stroke();
  }
  y += 28;

  // Bandiera + scheda dati
  const { w: bw, h: bh } = dimensioniBandiera(img, 470, 330);
  if (disegna) disegnaBandiera(ctx, img, coloriAttivi(stato), M, y, bw, bh);

  const ix = M + bw + 44;
  const iw = W - M - ix;
  let iy = y;
  const dati = [
    [t('ui.ritratto.capitale'), r.capitale],
    [t('ui.ritratto.popolo'), cap(r.popolo)],
    r.epoca ? [t('ui.ritratto.epoca'), r.epoca] : null
  ].filter(Boolean);
  for (const [etichetta, valore] of dati) {
    ctx.fillStyle = COL.tenue;
    ctx.font = `bold 17px ${FONT}`;
    if (disegna) ctx.fillText(etichetta.toLocaleUpperCase(getLang()), ix, iy);
    ctx.fillStyle = COL.inchiostro;
    ctx.font = `26px ${FONT}`;
    if (disegna) ctx.fillText(valore, ix, iy + 22);
    iy += 66;
  }
  // colori
  ctx.fillStyle = COL.tenue;
  ctx.font = `bold 17px ${FONT}`;
  if (disegna) ctx.fillText(t('ui.ritratto.colori').toLocaleUpperCase(getLang()), ix, iy);
  iy += 26;
  const attivi = coloriAttivi(stato);
  let cx = ix;
  ctx.font = `20px ${FONT}`;
  for (const c of attivi) {
    const nomeUI = nomeColoreUI(c.nome);
    const lw = ctx.measureText(nomeUI).width;
    if (cx + 32 + lw > ix + iw) {
      cx = ix;
      iy += 36;
    }
    if (disegna) {
      ctx.fillStyle = c.hex;
      ctx.fillRect(cx, iy, 24, 24);
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.strokeRect(cx + 0.5, iy + 0.5, 23, 23);
      ctx.fillStyle = COL.inchiostro;
      ctx.fillText(nomeUI, cx + 32, iy + 1);
    }
    cx += 32 + lw + 22;
  }
  iy += 36;
  y = Math.max(y + bh, iy) + 36;

  // Sezioni
  const tutte = [...r.sezioni, ...(r.ombre ? [{ titolo: r.ombre.titolo, testo: r.ombre.testo, ombra: true }] : [])];
  for (const s of tutte) {
    ctx.fillStyle = COL.accento;
    ctx.font = `${s.ombra ? 'italic ' : ''}bold 30px ${FONT}`;
    if (disegna) ctx.fillText(s.titolo, M, y);
    y += 44;
    ctx.fillStyle = COL.inchiostro;
    ctx.font = `22px ${FONT}`;
    y = blocco(ctx, s.testo, M, y, CW, 33, disegna) + 30;
  }

  // Piè di pagina
  ctx.fillStyle = COL.tenue;
  ctx.font = `italic 17px ${FONT}`;
  if (disegna) ctx.fillText(t('ui.export.piede'), M, y);
  y += 24;
  return y + M - 24;
}

// Crea il PNG della scheda e lo restituisce come Blob.
export async function creaPng(ritratto, stato) {
  const W = 1240;
  const img = await caricaImmagine(stato.immagine);
  const misura = document.createElement('canvas').getContext('2d');
  const H = impagina(misura, W, ritratto, stato, img, false);

  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = COL.carta;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = COL.filo;
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.lineWidth = 1;
  ctx.strokeRect(30, 30, W - 60, H - 60);
  impagina(ctx, W, ritratto, stato, img, true);

  return new Promise((resolve) => cv.toBlob(resolve, 'image/png'));
}

export function scarica(blob, nomeFile) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeFile;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
