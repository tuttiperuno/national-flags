import { PROPORTIONS } from './data/proportions.js';
import { LAYOUTS } from './data/layouts.js';
import { EMBLEMS } from './data/emblems.js';

export function getSize(s) {
  const p = PROPORTIONS.find(p => p.id === s.ratio);
  return { W: p.w * 100, H: p.h * 100 };
}

/** Stato -> stringa SVG completa (usata sia per l'anteprima sia per l'export). */
export function flagSVG(s) {
  const { W, H } = getSize(s);
  const layout = LAYOUTS.find(l => l.id === s.layout);
  const emblems = s.emblems.map(e => {
    const def = EMBLEMS.find(x => x.id === e.type);
    return `<g transform="translate(${e.x * W} ${e.y * H}) scale(${e.size * H / 100})">${def.draw(e.colors)}</g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`
    + layout.draw(W, H, s.colors) + emblems + '</svg>';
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
