// Masse und Takte der Oberfläche (src/oberflaechenplan.js): der Name am Stern der laufenden Welt in der Sternkarte des
// Menüs bleibt frei vom Ring, auch am Scheitel des Atmens. Dazu der Stil (src/stil/w3-p11.css), der dieselben Zahlen
// trägt. Läuft in Node ohne Browser:
// node tests/oberflaechenplan.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { etikettAbstand, ringRadius, STERNKARTE } from '../src/oberflaechenplan.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const css = readFileSync(new URL('../src/stil/w3-p11.css', import.meta.url), 'utf8').replace(/\r/g, '');
const S = Array.from({ length: 53 }, (_, i) => 0.8 + i / 10); // px je Einheit der Form des Wagens: 0,8 … 6

const atmen = +css.match(/@keyframes menue-atmen-klein \{ 50% \{ transform: scale\(([\d.]+)\); \} \}/)[1];
test('Sternkarte: zwischen Ring am Scheitel und Name bleiben in jeder Grösse mindestens 3 px, auch unter der Zahl', () => {
  // Name über dem Stern, am schrägsten der Vulkan ([0.35, −1]): Die Zahl (11 px) steht 0,15 em unter seinem Ansatz
  // (karteBild), ihr Schrägstrich reicht noch 2 px tiefer; der Strich des Rings steht 0,5 px über
  const hoch = 1 / Math.hypot(0.35, 1), tiefer = 0.15 * 11 + 2;
  for (const s of S) {
    const frei = hoch * etikettAbstand(s) - tiefer - (ringRadius(s) * atmen + 0.5);
    assert.ok(frei >= 3, `s ${s.toFixed(1)}: ${frei.toFixed(2)} px`);
  }
});
test('Sternkarte: Der Name rückt nur nach aussen, höchstens so weit, wie der Ring es braucht', () => {
  for (const s of S) {
    const frei = etikettAbstand(s), heute = etikettAbstand(s, false);
    assert.ok(frei >= heute, `s ${s}`);
    assert.ok(frei === heute || Math.abs(frei - (ringRadius(s) * STERNKARTE.atmen + STERNKARTE.luft)) < 1e-9, `s ${s}`);
  }
});
test('Sternkarte: Der Ring atmet im Stil so weit, wie die Rechnung annimmt', () => {
  assert.equal(atmen, STERNKARTE.atmen);
});
