import { PROPORTIONS } from './data/proportions.js';
import { LAYOUTS } from './data/layouts.js';
import { EMBLEMS } from './data/emblems.js';
import { t } from '../../js/core/i18n.js';

export function getSize(s) {
  const p = PROPORTIONS.find(p => p.id === s.ratio);
  return { W: p.w * 100, H: p.h * 100 };
}

// testo chiaro o scuro a seconda dello sfondo (luminanza approssimata)
const isLight = hex => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) > 150;
};

const escapeXml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Nomi delle regioni scritti in modo discreto sopra la bandiera (solo anteprima, mai nell'export). */
function regionLabels(layout, W, H, colors) {
  const fs = W * 0.032;
  return layout.regions.map((key, i) => {
    const name = escapeXml(t(`region.${key}`));
    const [x, y] = layout.labelPos[i];
    const fill = isLight(colors[i] ?? '#FFFFFF') ? '#000' : '#fff';
    return `<text x="${x * W}" y="${y * H}" font-size="${fs}" font-family="system-ui,sans-serif" font-style="italic"`
      + ` text-anchor="middle" dominant-baseline="central" fill="${fill}" fill-opacity=".5" pointer-events="none">${name}</text>`;
  }).join('');
}

/** Stato -> stringa SVG completa (usata sia per l'anteprima sia per l'export).
 *  Con { labels: true } aggiunge i nomi delle regioni (solo per l'anteprima). */
export function flagSVG(s, { labels = false } = {}) {
  const { W, H } = getSize(s);
  const layout = LAYOUTS.find(l => l.id === s.layout);
  const emblems = s.emblems.map(e => {
    const def = EMBLEMS.find(x => x.id === e.type);
    return `<g transform="translate(${e.x * W} ${e.y * H}) rotate(${e.rotation || 0}) scale(${e.size * H / 100})">${def.draw(e.colors)}</g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`
    + layout.draw(W, H, s.colors) + emblems + (labels ? regionLabels(layout, W, H, s.colors) : '') + '</svg>';
}

/** Esporta in PNG alla larghezza indicata (px) e avvia il download. */
export function exportPNG(s, width = 1200, filename = 'bandiera.png') {
  const { W, H } = getSize(s);
  const svg = new Blob([flagSVG(s)], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(svg);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = Math.round(width * H / W);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob(b => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = filename; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, 'image/png');
  };
  img.src = url;
}
