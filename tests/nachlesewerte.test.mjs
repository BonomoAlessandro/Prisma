// Werte der Nachlese an Brett und Licht (src/nachlesewerte.js): ohne Schalter die heutigen, je Name nur seine eigenen, bei
// zwei Stufen gewinnt die zweite, und keine feine Linie unter 0,03. Läuft in Node ohne Browser:
// node tests/nachlesewerte.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nachlesewerte } from '../src/nachlesewerte.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

/** Die Werte mit diesen Namen; merkt sich, wonach gefragt wurde. */
const gefragt = new Set();
const mit = (...namen) => nachlesewerte((n) => { gefragt.add(n); return namen.includes(n); });
/** Schlüssel, die von den heutigen Werten abweichen */
const anders = (w) => { const heute = mit(); return Object.keys(heute).filter((k) => JSON.stringify(w[k]) !== JSON.stringify(heute[k])).sort(); };

// die heutigen Werte (feature/aussehen 31bdcc1), die ohne ?w3= gelten müssen
const HEUTE = {
  kardan: 0.01, fuss: [0.012, 0.016], pfeil: null, filterband: null, filterglas: {}, glanzpunkt: null, zenit: 0.2, knauf: null,
  faecher: { licht: 0.9, ruhe: 0.08 }, kern: { 1: 0.35, 4: 0.4 }, breite: { 3: 1, 7: 1 }, funken: 0, naht: false,
  startpuls: false, band: 0.15, verglimmen: 0, staub: null, sterne: { dauer: 0.8, leer: 0.6 }, atem: null,
};
const WIRKT = {
  fein: ['fuss', 'kardan', 'pfeil'], filterband: ['filterband'], filterglas: ['filterglas', 'glanzpunkt'], 'filterglas-klar': ['filterglas', 'glanzpunkt'],
  zenit: ['zenit'], knauf: ['knauf'], faecher: ['faecher'], 'faecher-stark': ['faecher'], kern: ['kern'], 'kern-heiss': ['kern'],
  weissbreit: ['breite'], funken: ['funken'], naht: ['naht'], startpuls: ['startpuls'], nachgluehen: ['band', 'verglimmen'],
  steinstoff: ['staub', 'sterne', 'verglimmen'], atem: ['atem'],
};

test('Ohne Schalter: genau die heutigen Werte', () => assert.deepEqual(mit(), HEUTE));
test('Je Name ändern sich nur seine eigenen Werte; jeder Name steht in welle3.js', () => {
  for (const [name, schluessel] of Object.entries(WIRKT)) assert.deepEqual(anders(mit(name)), schluessel, name);
  assert.deepEqual([...gefragt].sort(), Object.keys(WIRKT).sort(), 'gefragt wird nach genau diesen Namen');
  // welle3.js braucht den Browser (konfiguration.ts), darum als Text; die Grundfassung ist sein Kurzname p10
  const text = readFileSync(new URL('../src/seite/welle3.js', import.meta.url), 'utf8');
  const liste = (name) => text.match(new RegExp(`const ${name} = \\[([^\\]]*)\\]`))[1].match(/'[^']+'/g).map((x) => x.slice(1, -1));
  const kurz = liste('P10'), genannt = liste('NUR_GENANNT');
  assert.deepEqual([...kurz, ...genannt.filter((n) => gefragt.has(n))].sort(), [...gefragt].sort());
  assert.deepEqual(genannt.filter((n) => gefragt.has(n)).sort(),
    ['atem', 'faecher-stark', 'filterglas-klar', 'kern-heiss', 'knauf', 'steinstoff'], 'nur, wenn man sie nennt');
});
for (const [erst, zweit, schluessel, zahl] of [
  ['filterglas', 'filterglas-klar', 'filterglas', (w) => 1 - w.opacity], ['faecher', 'faecher-stark', 'faecher', (w) => w.licht],
  ['kern', 'kern-heiss', 'kern', (w) => w[1]],
]) {
  test(`${zweit} gewinnt über ${erst}, in jeder Reihenfolge, und ist die stärkere Stufe`, () => {
    const stark = mit(zweit)[schluessel];
    assert.deepEqual(mit(erst, zweit)[schluessel], stark);
    assert.deepEqual(mit(zweit, erst)[schluessel], stark);
    assert.ok(zahl(stark) > zahl(mit(erst)[schluessel]), 'zweite Stufe stärker');
  });
}
test('Feine Teile: keine sichtbare Breite unter 0,03, die Pfeilspitze innerhalb des Strichrings', () => {
  const w = mit('fein', 'filterband');
  assert.ok(2 * w.kardan >= 0.03 && 2 * Math.min(...w.fuss) >= 0.03 && w.filterband >= 0.03);
  // Spitze der Form 0,075 vor ihrem Ort (prismMarkGeometries); Teller 0,38, Strichring ab 0,333
  assert.ok(w.pfeil.bei + 0.075 * w.pfeil.gross <= 0.38 - 0.05 + 1e-9, 'Drehteller');
  assert.ok(w.pfeil.beiFest + 0.075 * w.pfeil.grossFest <= 0.27 + 0.075 * 0.75 + 1e-9, 'fester Sockel: nicht weiter aussen als heute');
});
test('nachgluehen und steinstoff zusammen: beide wirken', () => {
  assert.deepEqual(anders(mit('nachgluehen', 'steinstoff')), ['band', 'staub', 'sterne', 'verglimmen']);
});
test('nachgluehen leuchtet nicht länger als die Sterne von heute: die Feier bleibt so lang', () => {
  const w = mit('nachgluehen');
  assert.ok(w.band <= 0.2 + w.sterne.dauer && w.staub === null, 'steinwelle.nach in brett.js bleibt 1 s');
});
