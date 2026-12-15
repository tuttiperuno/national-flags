// Mini helper per costruire elementi DOM senza stringhe HTML (così niente problemi di escaping).

export function el(tag, attrs = {}, ...figli) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  const aggiungi = (f) => {
    if (Array.isArray(f)) f.forEach(aggiungi);
    else if (f === null || f === undefined || f === false) return;
    else e.append(f instanceof Node ? f : document.createTextNode(String(f)));
  };
  figli.forEach(aggiungi);
  return e;
}

let contatore = 0;
export const idUnico = (prefisso = 'id') => `${prefisso}-${++contatore}`;

// Gruppo di radio button con etichette. opzioni: [{ id, etichetta }]
export function gruppoRadio({ nome, opzioni, valore, onScelta }) {
  return el(
    'div',
    { class: 'radio-gruppo', role: 'radiogroup' },
    opzioni.map((o) => {
      const id = idUnico('r');
      return el(
        'label',
        { class: 'radio', for: id },
        el('input', {
          type: 'radio',
          id,
          name: nome,
          value: o.id,
          checked: o.id === valore,
          onchange: () => onScelta(o.id)
        }),
        el('span', {}, o.etichetta)
      );
    })
  );
}

// Griglia di "carte" selezionabili (una sola scelta). carte: [{ id, titolo, sotto, svg, disabilitata, nota }]
export function grigliaCarte({ carte, valore, onScelta }) {
  return el(
    'div',
    { class: 'carte' },
    carte.map((c) =>
      el(
        'button',
        {
          type: 'button',
          class: 'carta' + (c.id === valore ? ' scelta' : '') + (c.disabilitata ? ' spenta' : ''),
          'aria-pressed': c.id === valore ? 'true' : 'false',
          disabled: !!c.disabilitata,
          onclick: () => onScelta(c.id)
        },
        c.svg ? el('span', { class: 'carta-svg', html: `<svg viewBox="0 0 30 20" aria-hidden="true">${c.svg}</svg>` }) : null,
        el('span', { class: 'carta-titolo' }, c.titolo),
        c.sotto ? el('span', { class: 'carta-sotto' }, c.sotto) : null,
        c.nota ? el('span', { class: 'carta-nota' }, c.nota) : null
      )
    )
  );
}
