// Zeitplan des Lösungsmoments (src/loesungsplan.js) gegen die Zeitleiste in .scratch/aussehen/spec.md: Akkord spätestens
// bei T+770 ms, Tafel bei T+1670 ms, höchstens 90 Funken, Töne mindestens 80 ms auseinander. Läuft in Node ohne Browser:
// node tests/loesungsplan.test.mjs
import assert from 'node:assert/strict';
import { LOESUNG, loesungsplan } from '../src/loesungsplan.js';
import { stossAnkunft, stossTempo } from '../src/strahlzeit.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const EPS = 1e-9;
const nahe = (a, b, was) => assert.ok(Math.abs(a - b) < EPS, `${was}: ${a} statt ${b}`);
// Wege von 1, 3 und 7 Kristallen: kurz, lang, gleich, dicht, gestreut
const FAELLE = [[2.4], [16], [70], [3, 5, 9], [8, 8, 8], [20, 40, 70], [1, 2, 3, 4, 5, 6, 7], [9, 9, 9, 9, 9, 9, 9],
  [10, 20, 30, 40, 50, 60, 70], [60, 61, 62, 63, 64, 65, 66], [0, 0, 0, 0, 0, 0, 0]];

test('Grenzen der Zeitleiste in jedem Fall, auch wenn ein anderer Strahl weiter läuft', () => {
  for (const wege of FAELLE) for (const mehr of [0, 25]) {
    const p = loesungsplan(wege, Math.max(...wege) + mehr), was = `${wege} (+${mehr})`;
    assert.ok(p.akkord <= 0.77 + EPS, `Akkord ${p.akkord}: ${was}`);
    assert.ok(p.tafel <= 1.67 + EPS, `Tafel ${p.tafel}: ${was}`);
    assert.equal(p.antworten.length, wege.length, was);
    assert.ok(p.antworten.every((a) => a.zeit >= 0.25 && a.zeit <= 0.65 + EPS), `Antwort: ${was}`);
    assert.ok(p.antworten.reduce((s, a) => s + a.funken, 0) <= 90, `Funken: ${was}`);
    const toene = p.antworten.map((a) => a.ton).filter((t) => t !== null);
    assert.ok(toene.length >= 1 && toene.every((t) => t <= 0.65 + EPS), `Töne: ${was}`);
    toene.slice(1).forEach((t, i) => assert.ok(t - toene[i] >= 0.08 - EPS, `Abstand ${t - toene[i]}: ${was}`));
    assert.ok(p.antworten.every((a) => a.ton === null || a.ton >= a.zeit - EPS), `Ton vor der Ankunft: ${was}`);
    nahe(p.akkord, Math.max(...toene, ...p.antworten.map((a) => a.zeit)) + 0.12, `Akkord nach der letzten Antwort: ${was}`);
  }
});
test('Antwort genau zur Ankunft des Pakets, in der Reihenfolge der Wege', () => {
  const wege = [40, 12, 24], tempo = stossTempo(48), p = loesungsplan(wege, 48);
  nahe(p.tempo, tempo, 'Tempo');
  assert.deepEqual(p.antworten.map((a) => a.kristall), [1, 2, 0]);
  for (const a of p.antworten) nahe(a.zeit, 0.25 + stossAnkunft(wege[a.kristall], tempo), `Kristall ${a.kristall}`);
});
test('Ein Kristall, kurzer Weg: früher fertig, 30 Funken', () => {
  const p = loesungsplan([4], 4);
  nahe(p.akkord, 0.25 + 0.1 + 0.12, 'Akkord');
  nahe(p.tafel, p.akkord + 0.9, 'Tafel');
  assert.equal(p.antworten[0].funken, 30);
});
test('Funken: bis drei Kristalle je 30, darüber 90 durch ihre Zahl', () => {
  for (const [n, je] of [[1, 30], [2, 30], [3, 30], [4, 22], [5, 18], [7, 12]]) {
    assert.equal(loesungsplan(Array(n).fill(5), 5).antworten[0].funken, je, `${n} Kristalle`);
  }
});
test('Sieben gleich weite Wege: Die Töne rücken nach, was nach T+650 käme, entfällt', () => {
  const toene = loesungsplan(Array(7).fill(8), 8).antworten.map((a) => a.ton);
  assert.equal(toene.filter((t) => t === null).length, 4); // Ankunft 0,45: Platz bei 0,45, 0,53, 0,61
});
test('Kein Kristall: Akkord gleich nach dem Einatmen, dann die Tafel', () => {
  const p = loesungsplan([], 10);
  assert.deepEqual(p.antworten, []);
  nahe(p.akkord, 0.37, 'Akkord');
  nahe(p.tafel, 1.27, 'Tafel');
});
test('Weniger Bewegung: kein Stoss, alle zugleich nach dem Einatmen, keine Funken, Tafel mit dem Akkord', () => {
  const p = loesungsplan([5, 30, 60], 60, { ruhig: true });
  assert.equal(p.tempo, 0);
  assert.ok(p.antworten.every((a) => a.zeit === LOESUNG.einatmen && a.ton === LOESUNG.einatmen && a.funken === 0));
  nahe(p.akkord, 0.37, 'Akkord');
  assert.equal(p.tafel, p.akkord);
});
