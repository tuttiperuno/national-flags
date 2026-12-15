// Fase 1 - La bandiera: caricamento dell'immagine e scelta dei colori.

import { el } from '../lib/dom.js';
import { estraiColori, bandieraEsempio, nomeColore, daEsadecimale } from '../lib/colors.js';

const MAX_COLORI = 4;

export default {
  id: 'bandiera',
  titolo: 'La bandiera',

  valido: (stato) => stato.colori.filter((c) => c.attivo).length >= 1,

  render(contenitore, ctx) {
    const { stato, dati, aggiorna } = ctx;

    function caricaDaDataUrl(url) {
      const img = new Image();
      img.onload = () => {
        const colori = estraiColori(img);
        stato.immagine = url;
        stato.colori = colori.map((c, i) => ({ ...c, attivo: i < 3 }));
        stato.sceltaColori = {};
        resetDomande(stato);
        aggiorna();
      };
      img.onerror = () => {
        zonaMessaggio.textContent = "Non riesco a leggere questa immagine. Prova con un PNG o un JPG.";
      };
      img.src = url;
    }

    function caricaFile(file) {
      if (!file || !file.type.startsWith('image/')) {
        zonaMessaggio.textContent = 'Il file scelto non è un\'immagine.';
        return;
      }
      const lettore = new FileReader();
      lettore.onload = () => caricaDaDataUrl(lettore.result);
      lettore.readAsDataURL(file);
    }

    const zonaMessaggio = el('p', { class: 'messaggio', role: 'status' });
    const input = el('input', {
      type: 'file',
      accept: 'image/*',
      hidden: true,
      onchange: (e) => caricaFile(e.target.files[0])
    });

    const zona = el(
      'div',
      {
        class: 'zona-carica',
        ondragover: (e) => {
          e.preventDefault();
          zona.classList.add('sopra');
        },
        ondragleave: () => zona.classList.remove('sopra'),
        ondrop: (e) => {
          e.preventDefault();
          zona.classList.remove('sopra');
          caricaFile(e.dataTransfer.files[0]);
        }
      },
      input,
      el(
        'p',
        {},
        el('strong', {}, 'Trascina qui un\'immagine'),
        ' oppure ',
        el('button', { type: 'button', class: 'link', onclick: () => input.click() }, 'scegli un file')
      ),
      el('p', { class: 'piccolo' }, 'Disegnata a mano, fatta al computer o generata da un\'AI: PNG, JPG, SVG o WebP.'),
      el(
        'p',
        {},
        el('button', { type: 'button', class: 'link', onclick: () => caricaDaDataUrl(bandieraEsempio()) }, 'Prova con una bandiera di esempio')
      ),
      zonaMessaggio
    );

    contenitore.append(
      el('h2', {}, '1 · La bandiera'),
      el(
        'p',
        { class: 'intro' },
        'Carica l\'immagine della bandiera: ne estraggo i colori e poi, con alcune domande, la interpretiamo insieme.'
      ),
      zona
    );

    if (stato.immagine) {
      contenitore.append(el('div', { class: 'anteprima' }, el('img', { src: stato.immagine, alt: 'La bandiera caricata' })));
    }

    // --- Elenco colori ---
    const attivi = stato.colori.filter((c) => c.attivo).length;
    const famiglie = dati.colori.famiglie;

    if (stato.colori.length > 0) {
      contenitore.append(
        el('h3', {}, 'I colori della bandiera'),
        el('p', { class: 'piccolo' }, `Scegli da 1 a ${MAX_COLORI} colori da interpretare. Se il nome non ti convince, cambialo.`)
      );
      const lista = el('ul', { class: 'colori' });
      stato.colori.forEach((c) => {
        const spento = !c.attivo && attivi >= MAX_COLORI;
        lista.append(
          el(
            'li',
            { class: 'colore' + (c.attivo ? '' : ' escluso') },
            el('input', {
              type: 'checkbox',
              checked: !!c.attivo,
              disabled: spento,
              'aria-label': `Usa il colore ${c.nome}`,
              onchange: (e) => {
                c.attivo = e.target.checked;
                aggiorna();
              }
            }),
            el('span', { class: 'campione', style: { background: c.hex }, title: c.hex }),
            el(
              'select',
              {
                'aria-label': `Famiglia del colore ${c.hex}`,
                onchange: (e) => {
                  const f = famiglie.find((x) => x.id === e.target.value);
                  c.famiglia = f.id;
                  c.nome = f.nome;
                  delete stato.sceltaColori[c.hex];
                  aggiorna();
                }
              },
              famiglie.map((f) => el('option', { value: f.id, selected: f.id === c.famiglia }, f.nome))
            ),
            el('span', { class: 'piccolo' }, c.quota ? `${Math.round(c.quota * 100)}% dell'immagine` : 'aggiunto a mano')
          )
        );
      });
      contenitore.append(lista);
    }

    // --- Colore a mano ---
    const manuale = el('input', { type: 'color', value: '#b03030', 'aria-label': 'Colore da aggiungere' });
    contenitore.append(
      el(
        'div',
        { class: 'colore-manuale' },
        el('span', {}, stato.colori.length ? 'Manca un colore?' : 'Niente immagine? Scegli i colori a mano.'),
        manuale,
        el(
          'button',
          {
            type: 'button',
            class: 'secondario',
            disabled: stato.colori.length >= 8,
            onclick: () => {
              const hex = manuale.value.toLowerCase();
              if (stato.colori.some((c) => c.hex === hex)) return;
              const { r, g, b } = daEsadecimale(hex);
              const n = nomeColore(r, g, b);
              stato.colori.push({ hex, quota: null, ...n, attivo: attivi < MAX_COLORI });
              aggiorna();
            }
          },
          'Aggiungi'
        )
      )
    );
  }
};

// Se cambia la bandiera, le risposte sui colori non valgono più.
function resetDomande(stato) {
  stato.sceltaColori = {};
}
