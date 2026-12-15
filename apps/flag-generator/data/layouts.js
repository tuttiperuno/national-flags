// Ogni layout dichiara le sue regioni (una per colore) e come disegnarle in SVG.
// draw(W, H, c) -> stringa SVG, c[i] = colore della regione i.
// group    = categoria per raggruppare le scelte nello step "Regioni" (vedi LAYOUT_GROUPS)
// Testi: il nome del layout è layout.<id>, quello del gruppo layoutGroup.<id>, quelli delle regioni region.<chiave> (apps/flag-generator/messages.js)
// regions  = chiavi dei nomi delle regioni (si traducono con t('region.' + chiave))
// labelPos = per ogni regione, dove scrivere il suo nome nell'anteprima: [x, y] come frazioni di larghezza e altezza
export const LAYOUT_GROUPS = [
  { id: 'plain' },
  { id: 'bands' },
  { id: 'crosses' },
  { id: 'geometry' },
];

export const LAYOUTS = [
  { id: 'solid', group: 'plain', regions: ['field'], labelPos: [[.5, .5]],
    draw: (W, H, c) => `<rect width="${W}" height="${H}" fill="${c[0]}"/>` },

  { id: 'h2', group: 'bands', regions: ['top', 'bottom'],
    labelPos: [[.5, .25], [.5, .75]],
    draw: (W, H, c) => `<rect width="${W}" height="${H/2}" fill="${c[0]}"/>
      <rect y="${H/2}" width="${W}" height="${H/2}" fill="${c[1]}"/>` },

  { id: 'h3', group: 'bands', regions: ['top', 'middle', 'bottom'],
    labelPos: [[.5, 1/6], [.5, .5], [.5, 5/6]],
    draw: (W, H, c) => [0, 1, 2].map(i =>
      `<rect y="${i*H/3}" width="${W}" height="${H/3+.5}" fill="${c[i]}"/>`).join('') },

  { id: 'v3', group: 'bands', regions: ['left', 'middle', 'right'],
    labelPos: [[1/6, .5], [.5, .5], [5/6, .5]],
    draw: (W, H, c) => [0, 1, 2].map(i =>
      `<rect x="${i*W/3}" width="${W/3+.5}" height="${H}" fill="${c[i]}"/>`).join('') },

  { id: 'nordic', group: 'crosses', regions: ['field', 'cross'],
    labelPos: [[.66, .2], [.66, .5]],
    draw: (W, H, c) => `<rect width="${W}" height="${H}" fill="${c[0]}"/>
      <rect x="${W*.32 - H*.1}" width="${H*.2}" height="${H}" fill="${c[1]}"/>
      <rect y="${H*.4}" width="${W}" height="${H*.2}" fill="${c[1]}"/>` },

  { id: 'saltire', group: 'crosses', regions: ['field', 'cross'],
    labelPos: [[.5, .25], [.5, .5]],
    draw: (W, H, c) => `<rect width="${W}" height="${H}" fill="${c[0]}"/>
      <path d="M0 0L${W} ${H}M${W} 0L0 ${H}" stroke="${c[1]}" stroke-width="${H*.2}"/>` },

  { id: 'diagonal', group: 'geometry', regions: ['topLeft', 'bottomRight'],
    labelPos: [[.28, .28], [.72, .72]],
    draw: (W, H, c) => `<polygon points="0,0 ${W},0 0,${H}" fill="${c[0]}"/>
      <polygon points="${W},0 ${W},${H} 0,${H}" fill="${c[1]}"/>` },

  { id: 'canton', group: 'geometry', regions: ['field', 'canton'],
    labelPos: [[.7, .7], [.2, .25]],
    draw: (W, H, c) => `<rect width="${W}" height="${H}" fill="${c[0]}"/>
      <rect width="${W*.4}" height="${H*.5}" fill="${c[1]}"/>` },
];
