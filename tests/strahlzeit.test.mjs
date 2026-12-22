// Zeitrechnung der Strahlen (src/strahlzeit.js): Der Lichtstoss läuft mit mindestens 40 Einheiten je Sekunde, braucht
// für keinen Weg länger als 0,4 s und ist ein Dreissigstel einer Sekunde nach der Ankunft am Ende ganz vorbei. Läuft in
// Node ohne Browser: node tests/strahlzeit.test.mjs
import assert from 'node:assert/strict';
import { stossAnkunft, stossDauer, stossLaenge, stossTempo } from '../src/strahlzeit.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const nahe = (a, b, was) => assert.ok(Math.abs(a - b) < 1e-9, `${was}: ${a} statt ${b}`);
const WEGE = [0, 1.2, 8, 15.9, 16, 16.1, 24, 60, 200];

test('Tempo: 40 bis zu einem Weg von 16, darüber Weg durch 0,4', () => {
  for (const weg of [0, 1.2, 8, 16]) nahe(stossTempo(weg), 40, `Weg ${weg}`);
  nahe(stossTempo(24), 60, 'Weg 24');
  nahe(stossTempo(60), 150, 'Weg 60');
});
test('Ankunft am Ende des längsten Wegs nie später als 0,4 s, auf kürzeren Wegen früher', () => {
  for (const weg of WEGE) {
    const tempo = stossTempo(weg), ende = stossAnkunft(weg, tempo);
    assert.ok(ende <= 0.4 + 1e-9, `Weg ${weg}: ${ende}`);
    nahe(stossAnkunft(weg / 2, tempo), ende / 2, `halber Weg ${weg}`);
  }
  nahe(stossAnkunft(8, stossTempo(8)), 0.2, 'Weg 8');
});
test('Dauer: Ankunft plus ein Dreissigstel (die Länge des Pakets)', () => {
  for (const weg of WEGE) {
    const tempo = stossTempo(weg);
    nahe(stossDauer(weg, tempo), stossAnkunft(weg, tempo) + 1 / 30, `Weg ${weg}`);
    nahe(stossAnkunft(stossLaenge(tempo), tempo), 1 / 30, `Paket ${weg}`);
  }
});
