// Emblemi disegnati in un box 100x100 centrato sull'origine (-50..50).
// parts = elementi colorabili separatamente; draw(c) -> SVG, c[i] = colore della parte i.
// Per aggiungerne uno: nuovo oggetto qui, nient'altro da toccare.
export const EMBLEMS = [
  { id: 'star', label: 'Stella', parts: ['Stella'],
    draw: c => `<polygon fill="${c[0]}" points="0,-48 11,-15 47,-15 18,6 29,40 0,20 -29,40 -18,6 -47,-15 -11,-15"/>` },

  { id: 'disc', label: 'Disco', parts: ['Disco'],
    draw: c => `<circle r="40" fill="${c[0]}"/>` },

  // Mezzaluna aperta verso destra: cerchio esterno (r=45) meno un cerchio interno (r=37) spostato di 16 a destra.
  // I due archi si incontrano in (28.5, ±34.82); il gruppo è traslato di 8 per centrare la figura nel box.
  { id: 'crescent', label: 'Mezzaluna', parts: ['Mezzaluna'],
    draw: c => `<path fill="${c[0]}" transform="translate(8 0)" d="M28.5 -34.82A45 45 0 1 0 28.5 34.82A37 37 0 1 1 28.5 -34.82Z"/>` },

  { id: 'cross', label: 'Croce', parts: ['Croce'],
    draw: c => `<path fill="${c[0]}" d="M-12 -45h24v33h33v24h-33v33h-24v-33h-33v-24h33z"/>` },

  // Croce diagonale (di Sant'Andrea): due barre inclinate di ±45°
  { id: 'saltire', label: 'Croce diagonale', parts: ['Croce'],
    draw: c => `<g fill="${c[0]}"><rect x="-12" y="-55" width="24" height="110" transform="rotate(45)"/>
      <rect x="-12" y="-55" width="24" height="110" transform="rotate(-45)"/></g>` },

  // Croce latina: braccio verticale più lungo, quello orizzontale più in alto
  { id: 'latin', label: 'Croce latina', parts: ['Croce'],
    draw: c => `<path fill="${c[0]}" d="M-12 -48h24v22h26v24h-26v50h-24v-50h-26v-24h26z"/>` },

  // PLACEHOLDER: sostituire i path con il vero disegno del drago.
  { id: 'dragon', label: 'Drago (placeholder)', parts: ['Corpo', 'Dettagli'],
    draw: c => `<path fill="${c[0]}" d="M-45 25C-40-30 0-45 25-25C40-12 30 5 15 5C30 15 15 40-10 35C-25 32-35 38-45 25Z"/>
      <circle cx="18" cy="-18" r="4" fill="${c[1]}"/>
      <path d="M25-25l15-10M20-30l8-14" stroke="${c[1]}" stroke-width="3" fill="none"/>` },
];
