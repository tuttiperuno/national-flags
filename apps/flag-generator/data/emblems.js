// Emblemi disegnati in un box 100x100 centrato sull'origine (-50..50).
// parts = elementi colorabili separatamente; draw(c) -> SVG, c[i] = colore della parte i.
// Per aggiungerne uno: nuovo oggetto qui, nient'altro da toccare.
export const EMBLEMS = [
  { id: 'star', label: 'Stella', parts: ['Stella'],
    draw: c => `<polygon fill="${c[0]}" points="0,-48 11,-15 47,-15 18,6 29,40 0,20 -29,40 -18,6 -47,-15 -11,-15"/>` },

  { id: 'disc', label: 'Disco', parts: ['Disco'],
    draw: c => `<circle r="40" fill="${c[0]}"/>` },

  { id: 'crescent', label: 'Mezzaluna', parts: ['Mezzaluna'],
    draw: c => `<path fill="${c[0]}" d="M10 -45A45 45 0 1 0 10 45A36 36 0 1 1 10 -45Z"/>` },

  { id: 'cross', label: 'Croce', parts: ['Croce'],
    draw: c => `<path fill="${c[0]}" d="M-12 -45h24v33h33v24h-33v33h-24v-33h-33v-24h33z"/>` },

  // PLACEHOLDER: sostituire i path con il vero disegno del drago.
  { id: 'dragon', label: 'Drago (placeholder)', parts: ['Corpo', 'Dettagli'],
    draw: c => `<path fill="${c[0]}" d="M-45 25C-40-30 0-45 25-25C40-12 30 5 15 5C30 15 15 40-10 35C-25 32-35 38-45 25Z"/>
      <circle cx="18" cy="-18" r="4" fill="${c[1]}"/>
      <path d="M25-25l15-10M20-30l8-14" stroke="${c[1]}" stroke-width="3" fill="none"/>` },
];
