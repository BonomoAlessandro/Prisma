// Zeitplan des Levelwechsels (src/wechselplan.js): Von «Weiter» bis jedes drehbare Element steht höchstens 1,4 s, die
// Rollen der Reihe nach, das neue Brett erst nach dem alten, die Kurven enden genau. Läuft in Node ohne Browser:
// node tests/wechselplan.test.mjs
import assert from 'node:assert/strict';
import { createBoard, isRotatable, LEVELS } from '../src/logik.js';
import {
  abbauplan, aufbauplan, easeOutBack, fallhoehe, ROLLEN, SCHEITEL, strecken, versinken, WECHSEL, WECHSEL_ALT,
} from '../src/wechselplan.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const nahe = (a, b, was) => assert.ok(Math.abs(a - b) < 1e-9, `${was}: ${a} statt ${b}`);
const el = (type, x, z, mehr = {}) => ({ type, x, z, ...mehr });
const BRETTER = LEVELS.filter((l) => l.dim !== 3).map((l) => [l.name, createBoard(l).elements]);

test('Jedes flache Level: «Weiter» bis spielbar höchstens 1,4 s, auch vom ungünstigsten alten Brett aus', () => {
  const abbau = Math.max(...BRETTER.map(([, e]) => abbauplan(e).dauer));
  for (const [name, elemente] of BRETTER) {
    const p = aufbauplan(elemente);
    assert.ok(abbau + p.spielbar <= 1.4, `${name}: ${(abbau + p.spielbar).toFixed(3)} s`);
    assert.ok(p.spielbar <= p.dauer && p.erstes <= p.spielbar, name);
    for (const e of elemente.filter(isRotatable)) assert.ok(p.steht.get(e) <= p.spielbar, name);
  }
});
test('Jedes Brett: Die Antwort beginnt sofort, und alles ist versunken, wenn der Abbau endet', () => {
  for (const [name, elemente] of BRETTER) {
    for (const p of [abbauplan(elemente), aufbauplan(elemente)]) {
      assert.equal(Math.min(...p.verzug.values()), 0, name);
      assert.equal(Math.max(...p.steht.values()), p.dauer, name);
    }
  }
});
test('Ungünstigstes Brett (alle Rollen, volle Diagonale): 0,466 s, spielbar 0,906 s, ganz 0,966 s', () => {
  const voll = [el('source', 0, 0), el('mirror', 6, 6), el('prism', 6, 6), el('filter', 6, 6), el('combiner', 6, 6),
    el('target', 6, 6)];
  nahe(abbauplan(voll).dauer, 0.466, 'Abbau');
  nahe(aufbauplan(voll).spielbar, 0.906, 'spielbar');
  nahe(aufbauplan(voll).dauer, 0.966, 'ganz');
});
test('Alte Werte: 0,82 s und 1,02 s', () => {
  const ecken = [el('source', 0, 0), el('target', 6, 6)];
  nahe(abbauplan(ecken, WECHSEL_ALT).dauer, 0.82, 'Abbau');
  nahe(aufbauplan(ecken, WECHSEL_ALT).dauer, 1.02, 'Aufbau');
});
test('Rollen: Lampen und Blocker, Spiegel, Prismen, Filter, Kombinatoren, Kristalle; eine leere belegt keinen Platz', () => {
  const alle = ROLLEN.flat().map((type) => el(type, 3, 3)), p = aufbauplan(alle);
  ROLLEN.forEach((arten, i) => {
    for (const e of alle.filter((q) => arten.includes(q.type))) nahe(p.verzug.get(e), i * WECHSEL.gruppe, e.type);
  });
  const [lampe, kristall] = [el('source', 3, 3), el('target', 3, 3)];
  nahe(aufbauplan([kristall, lampe]).verzug.get(kristall), WECHSEL.gruppe, 'zweite von zwei');
  const [vorn, hinten] = [el('mirror', 1, 1), el('mirror', 2, 3)];
  nahe(aufbauplan([vorn, hinten]).verzug.get(hinten), 3 * WECHSEL.diagonale, 'Diagonale in der Rolle');
});
test('Leeres Brett: nichts zu warten', () => {
  assert.deepEqual([abbauplan([]).dauer, aufbauplan([]).spielbar, aufbauplan([]).erstes], [0, 0, 0]);
});
test('Nur feste Elemente: spielbar, sobald alles steht', () => {
  const p = aufbauplan([el('source', 0, 1), el('blocker', 4, 2), el('target', 6, 6)]);
  assert.ok(p.dauer > WECHSEL.wachsen);
  assert.equal(p.spielbar, p.dauer);
});
test('Versinken: im ersten Bild sichtbar, kurz 104 Prozent, am Ende 0, ohne Sprung', () => {
  const bild = 1 / 60 / WECHSEL.abbau;
  assert.ok(versinken(bild) > 1.01, 'erstes Bild');
  assert.ok(versinken(bild, false) < 0.99, 'erstes Bild ohne Anlauf');
  nahe(versinken(WECHSEL.anlauf), WECHSEL.anlaufGroesse, 'Scheitel');
  nahe(WECHSEL.anlauf * WECHSEL.abbau, 0.04, 'Anlauf in Sekunden');
  for (const anlauf of [true, false]) {
    nahe(versinken(0, anlauf), 1, 'Anfang');
    nahe(versinken(1, anlauf), 0, 'Ende');
    for (let k = 0; k < 1; k += 0.001) assert.ok(Math.abs(versinken(k + 0.001, anlauf) - versinken(k, anlauf)) < 0.004, `${k}`);
  }
});
test('Wachsen «voll»: am Scheitel 112 zu 94 Prozent, am Anfang und am Ende genau wie ohne; der Fall endet genau auf 0', () => {
  for (let k = 0; k <= 1; k += 0.01) assert.ok(easeOutBack(k) <= easeOutBack(SCHEITEL) + 1e-12, `Scheitel ${k}`);
  const s = strecken(SCHEITEL);
  nahe(s.hoch, 1.12, 'hoch');
  nahe(s.breit, 0.94, 'breit');
  assert.deepEqual([strecken(0), strecken(1)], [{ hoch: 1, breit: 1 }, { hoch: 1, breit: 1 }]);
  nahe(fallhoehe(0), 0.4, 'Fall');
  assert.equal(fallhoehe(1), 0);
  for (let k = 0; k < 1; k += 0.01) assert.ok(fallhoehe(k + 0.01) <= fallhoehe(k) && fallhoehe(k) >= 0, `Fall ${k}`);
});
