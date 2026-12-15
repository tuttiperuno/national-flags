# Ritratto della Nazione (terza app)

Dalla bandiera alla scheda di una nazione immaginaria. Nessun LLM, nessun server:
è tutto HTML + CSS + JS statico; i testi sono assemblati da frammenti scritti a mano.

## Avvio
Serve un server locale (i dati JSON si caricano con `fetch`): in VS Code, "Live Server"
sul file `index.html`. Aprendo il file con doppio clic l'app lo segnala.

## Come funziona
1. **La bandiera** – upload dell'immagine, estrazione dei colori (`lib/colors.js`, senza librerie).
2. **Analisi** – quiz su colori, geometria, simbolo, stile. Ogni risposta è un'*opzione* nei JSON
   con dei **tag** (es. `lotta`, `marittimo`) e uno o più **testi**.
3. **Tono e nome** – oggi solo "Voce enciclopedica"; sonorità del nome; opzione "ipocrisia".
4. **Il ritratto** – `lib/generator.js` assembla: apertura + frasi delle risposte + regole incrociate
   sui tag + chiusura. Il numero del ritratto (seed) rende il risultato riproducibile.

## Dove si aggiungono i contenuti (`data/`)
| File | Contenuto |
|---|---|
| `colori.json` | 10 famiglie di colore × 3 significati |
| `struttura.json` | geometrie, simboli, ruoli, posizioni, stili |
| `frammenti.json` | aperture, chiusure, **regole incrociate sui tag**, frasi di riserva |
| `contraddizioni.json` | le "ombre della bandiera" |
| `nomi.json` | sonorità dei nomi e forme di governo |
| `toni.json` | registri narrativi (gli altri sono segnati "in arrivo") |

Per variare di più i testi basta aggiungere voci a `testi` (ogni opzione ne sceglie una a caso)
o nuove `regole`. Segnaposto ammessi: vedi la `_nota` in cima a ogni JSON.

## Verifica
`node test/verifica.mjs` controlla i segnaposto di tutti i JSON, i tag orfani e genera 600
ritratti casuali cercando errori e doppioni. Va rilanciato dopo ogni modifica ai contenuti.

## Non ancora fatto
- Altri toni (diario, mito, rapporto): richiedono un set di frammenti per ciascuno.
- Link condivisibile (oggi il ritratto si riapre con il suo numero, ma solo con le stesse scelte).
- Editor di bandiere integrato.
- Traduzione del testo dei ritratti in inglese e francese (oggi i paragrafi generati restano in italiano).

## Lingue (IT · EN · FR)

L'interfaccia usa il modulo condiviso `js/core/i18n.js` (selettore in alto a destra, scelta condivisa con l'hub).
- `messages.js`: testi dell'interfaccia (`ui.*`, in it/en/fr) e traduzioni delle etichette del quiz (`q.*`, solo en/fr: in italiano vale il testo dei JSON in `data/`).
- `lib/chiavi.js`: costruisce le chiavi `q.*` a partire dai JSON; `lib/lingua.js`: nomi dei colori, articoli e titoli del ritratto tradotti.
- I paragrafi generati (frammenti in `data/`) restano in italiano: una nota lo spiega a chi usa un'altra lingua.
- `node tools/check-i18n.mjs` verifica che ogni etichetta dei JSON abbia la sua traduzione.
