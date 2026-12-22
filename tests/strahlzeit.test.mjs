// Zeitrechnung der Strahlen (src/strahlzeit.js): Front, Ankunft und Ausblenden eines Datensatzes rechnen wie der Shader. Der Lichtstoss läuft mit mindestens 40 Einheiten je Sekunde, braucht
// für keinen Weg länger als 0,4 s und ist ein Dreissigstel einer Sekunde nach der Ankunft am Ende ganz vorbei. Läuft in
// Node ohne Browser: node tests/strahlzeit.test.mjs
import assert from 'node:assert/strict';
import {
  ankunftAt, einschlagFrei, fadeAt, frontAt, revealedAt, stossAnkunft, stossDauer, stossLaenge, stossTempo, vorbeiAt,
} from '../src/strahlzeit.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const nahe = (a, b, was) => assert.ok(Math.abs(a - b) < 1e-9, `${was}: ${a} statt ${b}`);
const WEGE = [0, 1.2, 8, 15.9, 16, 16.1, 24, 60, 200];

const ZEITEN = [-1e5, 0, 9.9, 10, 10.05, 10.15, 10.25, 10.4, 11, 1e5];
test('ankunftAt ist die Zeit, ab der revealedAt gilt (auch vergangen, sofort da, verzögert, ausblendend)', () => {
  const pruefe = (rec, dist, soll) => {
    const t = ankunftAt(rec, dist);
    assert.ok(t === soll || Math.abs(t - soll) < 1e-9, `${t} statt ${soll}`);
    for (const jetzt of ZEITEN) {
      if (Math.abs(jetzt - t) > 1e-9) assert.equal(revealedAt(rec, dist, jetzt), jetzt >= t, `zur Zeit ${jetzt}`);
    }
  };
  pruefe({ start: 0, birth: 10, death: -1 }, 6, 10.2);
  pruefe({ start: 3, birth: 10.17, death: -1 }, 6, 10.27);          // verzögerter Start mitten im Weg
  pruefe({ start: 1e6, birth: 10, death: -1 }, 6, 10 + (6 - 1e6) / 30); // instant
  pruefe({ start: Infinity, birth: 10, death: -1 }, 6, -Infinity);  // nichts mehr zu wachsen
  pruefe({ start: 0, birth: 10, death: 10.1 }, 6, Infinity);        // stirbt vor der Ankunft
  pruefe({ start: 0, birth: 10, death: 10.3 }, 6, 10.2);            // stirbt danach
});
test('Front und Ausblenden: Tempo 30, die Front eines entfallenen steht, er ist nach 0,22 s fort, Faktor in 0 … 1', () => {
  for (const death of [-1, 10.1, 10.3]) for (const t of ZEITEN) {
    const rec = { start: 2, birth: 10, death };
    nahe(frontAt(rec, t), 2 + 30 * ((death >= 0 ? Math.min(t, death) : t) - 10), `Front ${death} ${t}`);
    if (death < 0) { assert.equal(fadeAt(rec, t), 1); continue; }
    if (t < death) continue; // gestorben wird jetzt, nie in der Zukunft
    nahe(fadeAt(rec, t), Math.max(0, 1 - (t - death) / 0.22) ** 2, `Ausblenden ${death} ${t}`);
    assert.equal(vorbeiAt(rec, t), t - death >= 0.22);
  }
});
test('Einschlag: der erste gleich, dann 0,4 s lang keiner; springt die Uhr zurück, wieder', () => {
  assert.equal(einschlagFrei(undefined, 0), true);
  for (const [zuletzt, jetzt, soll] of [[5, 5, false], [5, 5.39, false], [5, 5.41, true], [0, 0.2, false], [5, 1, true]]) {
    assert.equal(einschlagFrei(zuletzt, jetzt), soll, `${zuletzt} ${jetzt}`);
  }
});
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
