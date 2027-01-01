// Masse feiner Teile und Werte des Lichts am Brett (src/nachlesewerte.js): keine feine Linie unter 0,03, und die Feier im All
// ist zu Ende, wenn die Sterne es sind. Läuft in Node ohne Browser: node tests/nachlesewerte.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NACHLESE as W } from '../src/nachlesewerte.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));
const lies = (datei) => readFileSync(new URL(`../src/seite/${datei}`, import.meta.url), 'utf8');

test('Die Werte stehen fest (Wahl des Nutzers, 29.12.2026)', () => {
  assert.deepEqual(W, {
    kardan: 0.02, fuss: [0.015, 0.018], pfeil: { gross: 1.5, bei: 0.2175, grossFest: 1.1, beiFest: 0.2435 }, filterband: 0.03,
    kern: { 1: 0.6, 4: 0.65 }, funken: 0.5, band: 0.95, verglimmen: 0.25, staub: 1, sterne: { dauer: 1.2, leer: 0.3 },
  });
});
test('Feine Teile: keine sichtbare Breite unter 0,03, die Pfeilspitze innerhalb des Strichrings', () => {
  assert.ok(2 * W.kardan >= 0.03 && 2 * Math.min(...W.fuss) >= 0.03 && W.filterband >= 0.03);
  // Spitze der Form 0,075 vor ihrem Ort (prismMarkGeometries); Teller 0,38, Strichring ab 0,333
  assert.ok(W.pfeil.bei + 0.075 * W.pfeil.gross <= 0.38 - 0.05 + 1e-9, 'Drehteller');
  assert.ok(W.pfeil.beiFest + 0.075 * W.pfeil.grossFest <= 0.27 + 0.075 * 0.75 + 1e-9, 'fester Sockel: nicht weiter aussen als am Prisma');
});
test('Steinbrett: Linien und Sternenstaub sind vor den Sternen fertig, und so lange bleibt die Feier aktiv', () => {
  const ende = 0.2 + W.sterne.dauer; // bis 0,2 s Versatz je Stern
  assert.ok(W.band <= ende && W.staub <= ende && W.verglimmen > 0);
  const nach = lies('brett/brett.js').match(/^  band: NACHLESE\.band, nach: (.*?), verglimmen: NACHLESE\.verglimmen,$/m)[1];
  assert.equal(new Function('NACHLESE', `return ${nach};`)(W), ende);
});
