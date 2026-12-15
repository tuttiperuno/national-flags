// Controllo delle traduzioni. Uso (dalla cartella principale):  node tools/check-i18n.mjs
//  1. ogni dizionario ha le stesse chiavi in italiano, inglese e francese;
//  2. i segnaposto {nome} sono gli stessi nelle tre lingue;
//  3. ogni chiave usata nel codice (t('…'), data-i18n="…") esiste, anche quelle ricavate dai file in data/;
//  4. nessun testo vuoto.
// Esce con errore (codice 1) se trova problemi. Per aggiungere un'app: aggiungi il suo messages.js a SCOPES.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(import.meta.url), '..', '..');
const LANGS = ['it', 'en', 'fr'];
const SCOPES = ['js/core/messages.js', 'apps/flag-generator/messages.js', 'apps/analisi-bandiera/messages.js', 'apps/ritratto-nazione/messages.js'];

const problems = [];
const problem = msg => problems.push(msg);

const dicts = {};   // scope -> { it, en, fr }
for (const scope of SCOPES) dicts[scope] = (await import(join(root, scope))).default;

// 1, 2, 4: parità di chiavi, segnaposto, testi non vuoti
const placeholders = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
for (const [scope, d] of Object.entries(dicts)) {
  const keys = new Set(LANGS.flatMap(l => Object.keys(d[l] ?? {})));
  for (const key of keys) for (const l of LANGS) {
    if (key.startsWith('q.')) continue;   // etichette dei JSON del Ritratto: si controllano più sotto

    const v = d[l]?.[key];
    if (v === undefined) problem(`${scope}: manca "${key}" in ${l}`);
    else if (!v.trim()) problem(`${scope}: "${key}" è vuoto in ${l}`);
    else if (d.it?.[key] !== undefined && placeholders(v) !== placeholders(d.it[key]))
      problem(`${scope}: "${key}" ha segnaposto diversi in ${l} rispetto all'italiano`);
  }
}
const all = Object.assign({}, ...Object.values(dicts).map(d => ({ ...d.en, ...d.it })));
const known = key => key in all;

// 3a: chiavi scritte per esteso nel codice
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', '.git', 'tools'].includes(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(js|html)$/.test(name) && !/messages\.js$/.test(name)) files.push(p);
  }
})(root);
for (const f of files) {
  let src = readFileSync(f, 'utf8');
  if (f.endsWith('.js')) src = src.replace(/(^|\s)\/\/.*$/gm, '$1');   // gli esempi nei commenti non contano
  const used = [
    ...[...src.matchAll(/\bt\(\s*'([\w.-]+)'/g)].map(m => m[1]),
    ...[...src.matchAll(/data-i18n="([\w.-]+)"/g)].map(m => m[1]),
    ...[...src.matchAll(/data-i18n-attr="([^"]*)"/g)].flatMap(m => m[1].split(';').map(p => p.split(':')[1]?.trim()).filter(Boolean)),
  ];
  for (const key of used) {
    if (key.endsWith('.')) continue;   // prefisso di una chiave composta nel codice (es. 'reg.p.' + base): si controlla più sotto
    // chiavi con plurali: basta che esista almeno la forma _other
    if (!known(key) && !known(`${key}_other`)) problem(`${relative(root, f)}: chiave inesistente "${key}"`);
  }
}

// 3b: chiavi ricavate dai dati (id di layout, emblemi, colori, app, step…)
const need = (key, from) => { if (!known(key)) problem(`${from}: chiave inesistente "${key}"`); };
const { LAYOUTS, LAYOUT_GROUPS } = await import(join(root, 'apps/flag-generator/data/layouts.js'));
for (const g of LAYOUT_GROUPS) need(`layoutGroup.${g.id}`, 'data/layouts.js');
for (const l of LAYOUTS) {
  need(`layout.${l.id}`, 'data/layouts.js');
  l.regions.forEach(r => need(`region.${r}`, `data/layouts.js (${l.id})`));
}
const { EMBLEMS } = await import(join(root, 'apps/flag-generator/data/emblems.js'));
for (const e of EMBLEMS) {
  need(`emblem.${e.id}`, 'data/emblems.js');
  e.parts.forEach(p => need(`part.${p}`, `data/emblems.js (${e.id})`));
}
const { PALETTE } = await import(join(root, 'js/core/palette.js'));
for (const c of PALETTE) need(`color.${c.color}`, 'js/core/palette.js');
const { APPS } = await import(join(root, 'js/core/registry.js'));
for (const a of APPS) { need(`app.${a.id}.title`, 'js/core/registry.js'); need(`app.${a.id}.description`, 'js/core/registry.js'); }
for (const id of ['proportions', 'regions', 'region-colors', 'emblems', 'emblem-colors', 'export']) {
  need(`step.${id}.title`, 'steps'); need(`step.${id}.hint`, 'steps');
}

// analisi-bandiera: schede e chiavi composte (reg.p.<base>, reg.overlay.<elemento>…)
for (const f of ['proporzioni', 'regioni', 'colori']) {
  const step = (await import(join(root, `apps/analisi-bandiera/steps/${f}.js`)));
  need(step.default.labelKey, `analisi-bandiera/steps/${f}.js`);
  if (f === 'regioni') {
    for (const b of step.BASES) { need(`reg.base.${b}`, 'steps/regioni.js'); need(`reg.p.${b}`, 'steps/regioni.js'); }
    for (const o of step.OVERLAYS) {
      need(`reg.overlay.${o}`, 'steps/regioni.js');
      if (o !== 'none') { need(`reg.p.${o}`, 'steps/regioni.js'); need(`region.ov.${o}`, 'steps/regioni.js'); }
    }
    need('region.h', 'state.js'); need('region.v', 'state.js'); need('region.field', 'state.js');
  }
}

// ritratto-nazione: ogni etichetta dei JSON ha la traduzione in en e fr, e non ci sono chiavi q.* che non servono
{
  const { chiaviAttese } = await import(join(root, 'apps/ritratto-nazione/lib/chiavi.js'));
  const dati = {};
  for (const n of ['colori', 'struttura', 'frammenti', 'contraddizioni', 'nomi', 'toni'])
    dati[n] = JSON.parse(readFileSync(join(root, `apps/ritratto-nazione/data/${n}.json`), 'utf8'));
  const attese = chiaviAttese(dati);
  const scope = 'apps/ritratto-nazione/messages.js';
  for (const l of ['en', 'fr']) {
    const presenti = Object.keys(dicts[scope][l]).filter(k => k.startsWith('q.'));
    for (const k of Object.keys(attese)) if (!presenti.includes(k)) problem(`${scope}: manca "${k}" in ${l} (italiano: "${attese[k]}")`);
    for (const k of presenti) if (!(k in attese)) problem(`${scope}: "${k}" in ${l} non corrisponde a nessuna etichetta dei JSON`);
  }
  if (Object.keys(dicts[scope].it).some(k => k.startsWith('q.'))) problem(`${scope}: in italiano le chiavi q.* non vanno scritte (vale il testo del JSON)`);
  for (const id of ['bandiera', 'analisi', 'tono', 'ritratto']) need(`ui.passo.${id}`, 'ritratto-nazione/main.js');
}

if (problems.length) {
  console.error(problems.map(p => '✗ ' + p).join('\n'));
  console.error(`\n${problems.length} problema/i.`);
  process.exit(1);
}
const n = Object.values(dicts).reduce((s, d) => s + Object.keys(d.fr).length, 0);
console.log(`✓ Traduzioni coerenti: ${n} chiavi in ${LANGS.join(', ')}.`);
