ancora da riempire


## Versione

Il numero di versione in fondo alla home page si cambia in `js/core/version.js`.

## Lingue (italiano, inglese, francese)

Tutte le app usano il modulo condiviso `js/core/i18n.js`. La lingua si sceglie con il selettore IT · EN · FR
nell'intestazione, si ricorda nel browser ed è la stessa per tutte le app. Si può forzare con `?lang=fr`.

- **Testi comuni** (hub, navigazione, colori, schede delle app): `js/core/messages.js`
- **Testi di un'app**: `apps/<app>/messages.js`, con le chiavi uguali in `it`, `en` e `fr`
- **Nel codice**: `t('chiave')`, `t('chiave', { nome })` per i segnaposto `{nome}`, `t('chiave', { count })` per i plurali
  (chiavi `chiave_one` / `chiave_other`). **Nell'HTML**: `data-i18n="chiave"` e `data-i18n-attr="aria-label:chiave"`
- **Nomi dei paesi**: non si scrivono, si ricavano dal codice ISO con `countryName('it')`. Eccezioni: chiave `country.<codice>`
- **Nuova app**: copiare il punto d'ingresso di `apps/flag-generator/main.js` (`registerMessages`, `initI18n`, `langSwitcher`)
  e aggiungere le chiavi `app.<id>.title` / `app.<id>.description` in `js/core/messages.js`
- **Controllo**: `node tools/check-i18n.mjs` (o `npm run check:i18n`) segnala chiavi mancanti, segnaposto diversi e chiavi inesistenti
- Il server locale (Live Server) è necessario: aprendo i file con `file://` i moduli JS non funzionano
