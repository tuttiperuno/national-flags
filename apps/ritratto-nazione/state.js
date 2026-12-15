// Lo stato dell'app: tutto ciò che l'utente ha scelto fino a questo momento.

export function nuovoStato() {
  return {
    // Fase 1 - bandiera
    immagine: null, // data URL dell'immagine caricata (o null se i colori sono a mano)
    colori: [], // [{ hex, quota, famiglia, nome, attivo }]

    // Fase 2 - analisi
    sceltaColori: {}, // { '#hex': idOpzione }
    geometria: '',
    significatoGeometria: '',
    simbolo: '', // '' = non ancora scelto, 'nessuno' = nessun simbolo
    ruolo: '',
    posizione: '',
    stile: '',

    // Fase 3 - tono e nome
    tono: 'enciclopedico',
    sonorita: 'latina',
    nomeNazione: '',
    etnonimo: '',
    ipocrisia: true,

    // Fase 4 - ritratto
    seed: 0
  };
}
