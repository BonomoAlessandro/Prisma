// Zeitrechnung der Strahlen (src/strahlzeit.js): Front, Ankunft, Ausblenden und Abfliessen eines Datensatzes rechnen wie
// der Shader. Der Lichtstoss läuft mit mindestens 40 Einheiten je Sekunde, braucht für keinen Weg länger als 0,4 s und ist
// ein Dreissigstel einer Sekunde nach der Ankunft am Ende ganz vorbei. Läuft in Node ohne Browser:
// node tests/strahlzeit.test.mjs
import assert from 'node:assert/strict';
import {
  abbrechen, abfliessen, ankunftAt, einschlagFrei, endeAt, fadeAt, frontAt, revealedAt, stossAnkunft, stossDauer, stossLaenge, stossTempo,
  vorbeiAt, vorbeiZeit,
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
// ein Weg aus Abschnitten von je 3 Einheiten ab `von`, am Ende ein Treffer; gewachsen seit birth
const weg = (von, bis, start, birth) => {
  const segs = [];
  for (let a = von; a < bis; a += 3) segs.push({ start, birth, death: -1, anfang: a, end: Math.min(bis, a + 3), pfad: `p${a}`, von: `o${a}`, nach: `o${Math.min(bis, a + 3)}` });
  return { segs, events: [{ start, birth, death: -1, worldDist: bis, ort: `o${bis}` }] };
};
test('Verwaist: Alles ist höchstens 0,3 s nach dem Beginn fort, bei Weg 5, 30 und 200; kurze Wege mit dem Tempo der Front', () => {
  for (const [von, laenge] of [[0, 3], [6, 3], [0, 5], [7, 5], [0, 30], [2, 30], [0, 200], [4, 200]]) {
    const bis = von + laenge, { segs, events } = weg(von, bis, 0, -100);
    const ab = abfliessen(segs, events, 5, 5.17), alle = [...ab.segs, ...ab.events];
    assert.equal(alle.length, segs.length + 1);
    for (const r of alle) {
      assert.equal(r.ende, von); assert.equal(r.death, 5.17); nahe(r.tempo, Math.max(30, laenge / 0.15), 'Tempo');
      const d = r.worldDist ?? r.end;
      assert.equal(revealedAt(r, d, 5.169), true, 'steht bis zum Beginn');
      assert.ok(vorbeiZeit(r) <= 5.17 + 0.3 + 1e-9, `fort um ${vorbeiZeit(r)}`);
      assert.equal(vorbeiAt(r, 5.17 + 0.3 + 1e-6), true); assert.equal(vorbeiAt(r, vorbeiZeit(r) - 1e-6), false);
      for (let t = 5; t < 6; t += 0.013) {
        const f = fadeAt(r, t);
        assert.ok(f >= 0 && f <= 1, `Ausblenden ${f}`);
        if (revealedAt(r, d, t)) assert.ok(f > 1 - 1e-9, 'voll, bis das Ende da ist');
      }
    }
    assert.equal(revealedAt(ab.events[0], bis, 5.17 + 0.3), false, 'der Kristall ist aus');
  }
});
test('Abfliessen: Die Front bleibt stehen, was sie nie erreichte, fällt weg; auch nichts Sichtbares geht', () => {
  const { segs, events } = weg(0, 12, 0, 10); // Front bei 6 zur Zeit 10,2
  const ab = abfliessen(segs, events, 10.2, 10.37);
  assert.equal(ab.segs.length, 2); assert.equal(ab.events.length, 0);
  nahe(frontAt(ab.segs[1], 11), 6, 'Front'); assert.equal(revealedAt(ab.segs[1], 6.1, 10.3), false);
  assert.equal(ankunftAt(ab.segs[1], 7), Infinity); nahe(ankunftAt(ab.segs[1], 3), 10.1, 'Ankunft');
  assert.deepEqual(abfliessen([], [], 1, 1), { segs: [], events: [] });
});
test('Abfliessen, schneller Doppelklick: Verzögerungen summieren sich nicht', () => {
  const { segs, events } = weg(3, 9, 0, -100);
  const erst = abfliessen(segs, events, 5, 5.17);
  // zweite Drehung 0,05 s später: der neue Weg war noch nicht geboren und fällt weg, der alte läuft nach seiner Zeit ab
  const neu = weg(3, 9, 3, 5.17), zweit = abfliessen(neu.segs, neu.events, 5.05, 5.22);
  assert.equal(zweit.segs.length + zweit.events.length, 0);
  assert.ok(Math.max(...erst.segs.map(vorbeiZeit)) <= 5 + 0.17 + 0.2 + 0.15 + 1e-9);
});
const seg = (pfad, anfang, end, von, nach) => ({ start: 0, birth: -100, death: -1, pfad, anfang, end, von, nach });
const treffer = (worldDist, ort) => ({ start: 0, birth: -100, death: -1, worldDist, ort });
test('Verdrängt: Das alte Ende läuft mit der neuen Front, ob deren Weg kürzer oder länger war; der Treffer dort geht mit', () => {
  for (const [neuVon, start] of [[4, 4], [4, 2], [15, 4], [40, 4], [10, 4], [10, 12]]) {
    const ab = abfliessen([seg('B', 10, 16, 'p', 'q')], [treffer(16, 'q')], 5, 5.17, [{ ...seg('B', neuVon, neuVon + 6), start, birth: 5.17 }]);
    const [B] = ab.segs, [T] = ab.events, neu = { start, birth: 5.17, death: -1 }, da = ankunftAt(neu, neuVon + 6);
    assert.equal(B.belegt, true);
    for (let t = 5.171; t < 8; t += 0.01) {
      if (frontAt(neu, t) >= neuVon) nahe(endeAt(B, t) - 10, frontAt(neu, t) - neuVon, `Ort auf B zur Zeit ${t}`);
      else assert.equal(endeAt(B, t), -Infinity, 'steht, bis die Front da ist');
      if (Math.abs(t - da) > 1e-6) assert.equal(revealedAt(T, 16, t), t < da, `Treffer zur Zeit ${t}`);
    }
  }
});
test('Mischfall: Das freie Stück hinter einem verdrängten beginnt, wenn die Front dessen Ende erreicht, und ist 0,3 s später fort', () => {
  for (const [neuVon, start, frei] of [[10, 10, 4], [10, 4, 60], [40, 4, 200], [4, 4, 200]]) {
    // Weg A (ab 4) ist verwaist; B (ab 10) bekommt neues Licht, dahinter hängen C und D frei, an deren Ende ein Treffer
    const bis = 16 + frei, alt = [seg('D', 16 + frei / 2, bis, 'r', 's'), seg('C', 16, 16 + frei / 2, 'q', 'r'), seg('B', 10, 16, 'p', 'q'), seg('A', 4, 60, 'o', 'w')];
    const ab = abfliessen(alt, [treffer(bis, 's'), treffer(60, 'w')], 5, 5.17, [{ ...seg('B', neuVon, neuVon + 6), start, birth: 5.17 }]);
    const [D, C, B, A] = ab.segs, [T, U] = ab.events, da = ankunftAt({ start, birth: 5.17, death: -1 }, neuVon + 6);
    assert.deepEqual([A.belegt, B.belegt, C.belegt, D.belegt], [false, true, false, false]);
    for (const r of [A, U]) { assert.equal(r.death, 5.17); assert.ok(vorbeiZeit(r) <= 5.47 + 1e-9, 'A wartet nicht auf B'); }
    for (const r of [C, D, T]) {
      nahe(r.death, da, 'Beginn'); assert.equal(r.ende, 16);
      assert.equal(revealedAt(r, r.worldDist ?? r.end, da - 1e-6), true, 'steht bis dahin');
      assert.ok(vorbeiZeit(r) <= da + 0.3 + 1e-9, `fort um ${vorbeiZeit(r)}`);
    }
  }
});
test('Zweite Drehung anderswo: Stehendes verdrängtes Licht wartet weiter auf seine Front, die noch unterwegs ist', () => {
  // B (ab 10) wartet auf die Front ab 4, dahinter hängt C frei; 0,05 s nach der ersten Drehung fällt anderswo A weg
  const neu = { ...seg('B', 10, 16, 'p', 'q'), start: 4, birth: 5.17 };
  const erst = abfliessen([seg('B', 10, 16, 'p', 'q'), seg('C', 16, 40, 'q', 'r')], [treffer(16, 'q'), treffer(40, 'r')], 5, 5.17, [neu]);
  const anders = { ...seg('X', 60, 70, 'x', 'y'), start: 60, birth: 5.22 };
  const zweit = abfliessen([seg('A', 50, 56, 'o', 'w'), ...erst.segs], erst.events, 5.05, 5.22, [neu, anders]);
  const plan = ({ death, ende, tempo, belegt }) => ({ death, ende, tempo, belegt });
  assert.deepEqual(zweit.segs.slice(1).map(plan), erst.segs.map(plan)); assert.deepEqual(zweit.events.map(plan), erst.events.map(plan));
  assert.equal(zweit.segs[0].belegt, false); assert.equal(zweit.segs[0].death, 5.22);
  for (let t = 5.38; t < 5.6; t += 0.01) nahe(endeAt(zweit.segs[1], t), frontAt(neu, t), `Ende gleich Front zur Zeit ${t}`);
  // nimmt die zweite Drehung das neue Licht wieder weg, ist B verwaist
  assert.equal(abfliessen(erst.segs, erst.events, 5.05, 5.22, [anders]).segs[0].death, 5.22);
});
test('Mehrere Enden an derselben Stelle: Jeder Treffer geht mit seinem Strahl, unabhängig von der Reihenfolge der Eingabe', () => {
  // auf Ort q enden bei 16 ein verdrängter (B, rot) und ein verwaister (A, grün); dahinter ein Ausgang (gelb) mit Treffer
  const s = (pfad, a, e, von, nach, farbe) => ({ ...seg(pfad, a, e, von, nach), strahl: `${pfad},${farbe}`, farbe });
  const t = (dist, ort, strahl, farbe) => ({ ...treffer(dist, ort), strahl, farbe });
  const segs = [s('B', 10, 16, 'p', 'q', 1), s('A', 4, 16, 'o', 'q', 2), s('Y', 16, 30, 'q', 'r', 3), s('N', 16, 16, 'q', 'q', 2), s('R', 16, 22, 'q', 'w', 1)];
  const events = [t(16, 'q', 'B,1', 1), t(16, 'q', 'A,2', 2), t(30, 'r', 'Y,3', 3), t(16, 'q', null, 3)];
  const neu = [{ ...seg('B', 10, 16, 'p', 'q'), start: 4, birth: 5.17 }];
  const plan = (reihe) => {
    const ab = abfliessen(reihe(segs), reihe(events), 5, 5.17, neu);
    return Object.fromEntries([...ab.segs, ...ab.events].map((r) => [`${r.strahl} ${r.worldDist ?? 'weg'}`, [r.death, r.ende, r.tempo].map((x) => +x.toFixed(9)).join()]));
  };
  const vor = plan((l) => l), da = 5.17 + 6 / 30;
  for (const reihe of [(l) => [...l].reverse(), (l) => [...l.slice(2), ...l.slice(0, 2)], (l) => [l[1], l[0], ...l.slice(2)]]) assert.deepEqual(plan(reihe), vor);
  const beginn = (k) => +vor[k].split(',')[0];
  nahe(beginn('B,1 16'), da, 'Treffer am verdrängten'); nahe(beginn('A,2 16'), 5.17, 'Treffer am verwaisten');
  nahe(beginn('R,1 weg'), da + 6 / 30, 'rot hinter dem verdrängten');
  for (const k of ['N,2 weg', 'Y,3 weg', 'Y,3 30', 'null 16']) nahe(beginn(k), 5.17, `${k}: mit dem frühesten`);
});
test('Abschnitt der Länge 0: Zeiten endlich, was an ihm hängt, geht mit ihm', () => {
  for (const neue of [[], [{ ...seg('N', 10, 10, 'p', 'p'), start: 10, birth: 5.17 }]]) {
    const ab = abfliessen([seg('C', 10, 16, 'p', 'q'), seg('N', 10, 10, 'p', 'p')], [treffer(16, 'q'), treffer(10, 'p')], 5, 5.17, neue);
    for (const r of [...ab.segs, ...ab.events]) {
      nahe(r.death, 5.17, 'Beginn'); assert.equal(r.ende, 10);
      assert.ok(vorbeiZeit(r) <= 5.47 + 1e-6, `fort um ${vorbeiZeit(r)}`);
    }
  }
});
test('Kein Licht mehr: Was abfliesst oder noch steht, ist nach 0,22 s fort und springt nicht zurück', () => {
  const neu = [{ ...seg('B', 10, 16, 'p', 'q'), start: -20, birth: 5.17 }]; // Front erst nach 1 s an B
  const ab = abfliessen([seg('A', 4, 64, 'o', 's'), seg('B', 10, 16, 'p', 'q')], [treffer(16, 'q'), treffer(5, 'x')], 5, 5.17, neu);
  const [A, B] = ab.segs, [T, U] = ab.events, jetzt = 5.25, ende = endeAt(A, jetzt), vorU = { ...U };
  assert.ok(ende > 4 && ende < 64 && endeAt(U, jetzt) > 5);
  nahe(abbrechen(A, jetzt), ende, 'dort war das Ende'); assert.equal(abbrechen(B, jetzt), -Infinity); assert.equal(abbrechen(T, jetzt), -Infinity);
  for (const r of [A, B, T]) {
    assert.equal(r.tempo, undefined); assert.equal(fadeAt(r, jetzt), 1); assert.equal(revealedAt(r, r.worldDist ?? r.end, jetzt), true);
    assert.equal(vorbeiAt(r, jetzt + 0.2201), true);
  }
  abbrechen(U, jetzt); assert.deepEqual(U, vorU); assert.ok(vorbeiZeit(U) < jetzt + 0.22); // schon verlassen: glimmt aus
  const lebt = { start: 0, birth: 1, death: 5.2, end: 3 }; abbrechen(lebt, jetzt); assert.equal(lebt.death, 5.2);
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
