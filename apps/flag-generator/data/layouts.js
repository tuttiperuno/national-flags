// Ogni layout dichiara le sue regioni (una per colore) e come disegnarle in SVG.
// draw(W, H, c) -> stringa SVG, c[i] = colore della regione i.
export const LAYOUTS = [
  { id: 'solid', label: 'Tinta unita', regions: ['Campo'],
    draw: (W, H, c) => `<rect width="${W}" height="${H}" fill="${c[0]}"/>` },

  { id: 'h2', label: '2 bande orizzontali', regions: ['Superiore', 'Inferiore'],
    draw: (W, H, c) => `<rect width="${W}" height="${H/2}" fill="${c[0]}"/>
      <rect y="${H/2}" width="${W}" height="${H/2}" fill="${c[1]}"/>` },

  { id: 'h3', label: '3 bande orizzontali', regions: ['Superiore', 'Centrale', 'Inferiore'],
    draw: (W, H, c) => [0, 1, 2].map(i =>
      `<rect y="${i*H/3}" width="${W}" height="${H/3+.5}" fill="${c[i]}"/>`).join('') },

  { id: 'v3', label: '3 bande verticali', regions: ['Sinistra', 'Centro', 'Destra'],
    draw: (W, H, c) => [0, 1, 2].map(i =>
      `<rect x="${i*W/3}" width="${W/3+.5}" height="${H}" fill="${c[i]}"/>`).join('') },

  { id: 'nordic', label: 'Croce scandinava', regions: ['Campo', 'Croce'],
    draw: (W, H, c) => `<rect width="${W}" height="${H}" fill="${c[0]}"/>
      <rect x="${W*.32 - H*.1}" width="${H*.2}" height="${H}" fill="${c[1]}"/>
      <rect y="${H*.4}" width="${W}" height="${H*.2}" fill="${c[1]}"/>` },

  { id: 'saltire', label: 'Croce di Sant’Andrea', regions: ['Campo', 'Croce'],
    draw: (W, H, c) => `<rect width="${W}" height="${H}" fill="${c[0]}"/>
      <path d="M0 0L${W} ${H}M${W} 0L0 ${H}" stroke="${c[1]}" stroke-width="${H*.2}"/>` },

  { id: 'diagonal', label: 'Divisione diagonale', regions: ['Alto-sinistra', 'Basso-destra'],
    draw: (W, H, c) => `<polygon points="0,0 ${W},0 0,${H}" fill="${c[0]}"/>
      <polygon points="${W},0 ${W},${H} 0,${H}" fill="${c[1]}"/>` },

  { id: 'canton', label: 'Cantone', regions: ['Campo', 'Cantone'],
    draw: (W, H, c) => `<rect width="${W}" height="${H}" fill="${c[0]}"/>
      <rect width="${W*.4}" height="${H*.5}" fill="${c[1]}"/>` },
];
