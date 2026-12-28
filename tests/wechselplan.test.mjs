// Zeitplan des Levelwechsels (src/wechselplan.js): Von «Weiter» bis jedes drehbare Element steht höchstens 1,4 s, die
// Rollen der Reihe nach, das neue Brett erst nach dem alten, die Kurven enden genau. Läuft in Node ohne Browser:
// node tests/wechselplan.test.mjs
import assert from 'node:assert/strict';
import { createBoard, isRotatable, LEVELS } from '../src/logik.js';
import {
  abbauplan, aufbauplan, easeOutBack, fallhoehe, NAHT, ROLLEN, SCHEITEL, strecken, versinken, versunkenAb, vonDerMitte, WECHSEL,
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
test('Naht: vom letzten Bild des Abbaus zum ersten des Aufbaus ist nie alles unter 10 Prozent, bei keinem Bildtakt', () => {
  const groesste = (p, t, kurve) => Math.max(...[...p.verzug.values()].map((v) => kurve(Math.min(1, Math.max(0, (t - v) / p.je)))));
  for (const anlauf of [true, false]) for (const [name, elemente] of BRETTER) {
    const alt = abbauplan(elemente, { anlauf }), neu = aufbauplan(elemente);
    // Jedes Bild vor alt.dauer zeigt das alte Brett; das erste ab alt.dauer zeigt schon das neue mit Vorsprung (enterLevel)
    for (let t = 0; t < alt.dauer; t += 0.001) assert.ok(groesste(alt, t, (k) => versinken(k, anlauf)) >= NAHT.klein - 1e-9, `${name}, Abbau ${t}`);
    assert.ok(groesste(alt, alt.dauer + 1e-6, (k) => versinken(k, anlauf)) < NAHT.klein + 1e-3, `${name}: Der Abbau endet zu früh`);
    for (let t = NAHT.vorsprung; t < neu.dauer; t += 0.001) assert.ok(groesste(neu, t, easeOutBack) >= NAHT.klein, `${name}, Aufbau ${t}`);
    assert.ok(groesste(neu, NAHT.vorsprung, easeOutBack) >= 0.25, `${name}: erstes Bild ${groesste(neu, NAHT.vorsprung, easeOutBack)}`);
    // «Weiter» bis spielbar: höchstens 0,04 s anders (im ruhigen Ablauf 0,05)
    const frueher = abbauplan(elemente).dauer - alt.dauer + NAHT.vorsprung;
    assert.ok(frueher > 0 && frueher <= (anlauf ? 0.0405 : 0.05), `${name}: ${frueher} s früher`);
  }
});
test('Ohne naht: Pläne wie immer; versunkenAb ist die Umkehrung von versinken', () => {
  for (const [name, elemente] of BRETTER.slice(0, 40)) {
    assert.equal(abbauplan(elemente, false).dauer, Math.max(...abbauplan(elemente).steht.values()), name);
  }
  assert.equal(abbauplan([], { anlauf: true }).dauer, 0);
  for (const anlauf of [true, false]) for (const rest of [0.05, 0.1, 0.5]) nahe(versinken(versunkenAb(rest, anlauf), anlauf), rest, `Rest ${rest}`);
});
test('Landung (?w3=landung): von der Mitte nach aussen, alle Ecken zugleich nach 0,212 s, früher als die Diagonale (0,42 s)', () => {
  assert.equal(vonDerMitte({ x: 3, z: 3 }), 0);
  const ecken = [[0, 0], [6, 0], [0, 6], [6, 6]].map(([x, z]) => vonDerMitte({ x, z }));
  assert.deepEqual(new Set(ecken).size, 1);
  nahe(ecken[0], Math.hypot(3, 3) * 0.05, 'Ecke');
  for (let x = 0; x < 7; x++) for (let z = 0; z < 7; z++) assert.ok(vonDerMitte({ x, z }) <= ecken[0], `${x},${z}`);
  assert.ok(ecken[0] < 12 * 0.035 / 1.9);
  assert.equal(vonDerMitte({ x: 2, z: 2 }, 5), 0, 'auch auf einem kleineren Brett aus dessen Mitte');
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
test('Wachsen: am Scheitel 112 zu 94 Prozent, am Anfang und am Ende genau wie ohne; der Fall endet genau auf 0', () => {
  for (let k = 0; k <= 1; k += 0.01) assert.ok(easeOutBack(k) <= easeOutBack(SCHEITEL) + 1e-12, `Scheitel ${k}`);
  const s = strecken(SCHEITEL);
  nahe(s.hoch, 1.12, 'hoch');
  nahe(s.breit, 0.94, 'breit');
  assert.deepEqual([strecken(0), strecken(1)], [{ hoch: 1, breit: 1 }, { hoch: 1, breit: 1 }]);
  nahe(fallhoehe(0), 0.4, 'Fall');
  assert.equal(fallhoehe(1), 0);
  for (let k = 0; k < 1; k += 0.01) assert.ok(fallhoehe(k + 0.01) <= fallhoehe(k) && fallhoehe(k) >= 0, `Fall ${k}`);
});
