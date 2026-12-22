// Drehen mit Gewicht (src/drehkurve.js, src/drehwerte.js): Die Feder erreicht das Ziel bei 70 ms, steht bei 90 ms im
// Scheitel und ruht ab 340 ms genau auf dem Ziel, auch in Schritten von 50 ms; ein Folgeklick übernimmt Winkel und
// Geschwindigkeit; das Rütteln endet genau in der Lage; die Schalter der Adresse. Läuft in Node ohne Browser:
// node tests/drehkurve.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { akzentRast, akzentTakt, akzentWeiter, blitzHelle, drehKurve, drehLage, ruettelWeg } from '../src/drehkurve.js';
import { DREHWERTE as W, leseSchalter, TEILE } from '../src/drehwerte.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const GRAD = Math.PI / 180, nah = (a, b, was = '', tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${was}: ${a} statt ${b}`);
const winkel = (k, t) => drehLage(k, t).winkel;

test('Einrasten bei 70 ms, Scheitel bei 90 ms um den festen Betrag über dem Ziel, für jeden Weg und beide Richtungen', () => {
  for (const ueber of [3, 5]) for (const schritte of [1, 2, 4, 7]) for (const r of [1, -1]) {
    const to = 0.3 + r * schritte * 45 * GRAD, k = drehKurve(0.3, to, { ueber: ueber * GRAD });
    nah(winkel(k, 0), 0.3, 'Beginn');
    nah(winkel(k, 0.07), to, 'Einrasten');
    nah(winkel(k, 0.09), to + r * ueber * GRAD, 'Scheitel');
    let hoechst = 0;
    for (let t = 0; t < 0.4; t += 0.001) {
      const w = (winkel(k, t) - to) * r;
      if (t < 0.0699) assert.ok(w < 0, `schon vor 70 ms im Ziel (${t})`);
      else assert.ok(w > -1e-9, `nach dem Einrasten unter dem Ziel (${t})`);
      hoechst = Math.max(hoechst, w);
    }
    nah(hoechst, ueber * GRAD, 'höchster Ausschlag', 1e-6);
  }
});
test('Ruht ab 340 ms genau auf dem Ziel, auch in Schritten von 50 ms', () => {
  const to = 1.1 - Math.PI / 4, k = drehKurve(1.1, to, { ueber: 5 * GRAD });
  let t = 0, n = 0;
  while (t < k.ende) { t += 0.05; n++; }
  assert.equal(n, 7);
  assert.equal(winkel(k, t), to);
  assert.equal(winkel(k, 0.34), to);
});
test('Ohne Überschwingen: bei 70 ms im Ziel, nie darüber, dann bleibt sie', () => {
  const k = drehKurve(0, 1, {});
  assert.equal(k.ende, 0.07);
  for (let t = 0; t <= 0.4; t += 0.001) assert.ok(winkel(k, t) <= 1, `${t}`);
  assert.equal(winkel(k, 0.07), 1);
});
test('Weich: das Tempo ist die Ableitung, ohne Sprung an den Übergängen', () => {
  const k = drehKurve(0, -Math.PI / 4, { tempo: -4, ueber: 5 * GRAD });
  nah(drehLage(k, 0).tempo, -4, 'Anfang');
  for (let t = 0.0005; t < 0.35; t += 0.0007) {
    const d = 1e-6, soll = (winkel(k, t + d) - winkel(k, t - d)) / (2 * d);
    nah(drehLage(k, t).tempo, soll, `Tempo bei ${t}`, 0.02);
  }
});
test('Folgeklicks: Winkel und Tempo gehen ohne Sprung weiter, das Ziel addiert sich genau, kein Aufschaukeln', () => {
  for (const pause of [0.016, 0.05, 0.08, 0.15, 0.3]) {
    let k = drehKurve(0, -Math.PI / 4, { ueber: 5 * GRAD }), ziel = -Math.PI / 4;
    for (let i = 1; i < 8; i++) {
      const vor = drehLage(k, pause);
      ziel -= Math.PI / 4;
      k = drehKurve(vor.winkel, ziel, { tempo: vor.tempo, ueber: 5 * GRAD });
      nah(winkel(k, 0), vor.winkel, 'Winkel');
      nah(drehLage(k, 0).tempo, vor.tempo, 'Tempo');
    }
    let ueber = 0;
    for (let t = 0; t < 0.4; t += 0.001) ueber = Math.max(ueber, ziel - winkel(k, t));
    nah(ueber, 5 * GRAD, `Ausschlag am Ende der Folge (${pause})`, 1e-6);
    assert.equal(winkel(k, 1), ziel);
  }
});
test('Hin und im selben Bild zurück: bleibt stehen', () => {
  const k = drehKurve(0.7, 0.7, { ueber: 5 * GRAD });
  for (let t = 0; t < 0.4; t += 0.01) assert.equal(winkel(k, t), 0.7);
});
test('Rütteln: 0,09, 0,05 und 0,025 bei 9 Hertz, nach 360 ms genau in der Lage', () => {
  [0.09, 0.05, 0.025].forEach((w, i) => nah(ruettelWeg((i + 0.25) / 9), w, `Ausschlag ${i + 1}`));
  let max = 0;
  for (let t = 0; t < 0.36; t += 0.001) max = Math.max(max, Math.abs(ruettelWeg(t)));
  assert.ok(max <= 0.0901, `${max}`);
  assert.equal(ruettelWeg(0), 0);
  assert.equal(ruettelWeg(0.36), 0);
  assert.ok(Math.abs(ruettelWeg(0.359)) < 0.001);
});
test('Ringblitz: gleich ganz hell, 120 ms lang', () => {
  assert.equal(blitzHelle(-0.001), 0);
  assert.equal(blitzHelle(0), 1);
  assert.ok(blitzHelle(0.119) > 0);
  assert.equal(blitzHelle(W.blitzDauer), 0);
});
test('Akzente des Einrastens: der letzte einer Folge kommt immer, höchstens einer je 200 ms, keiner mitten in der Drehung', () => {
  /** Klicks bei diesen Zeiten (ms) in Bildern von 10 ms: Zeiten der Akzente (ms) und welches Einrasten sie zeigen */
  const spiele = (klicks) => {
    const takt = akzentTakt(), da = [];
    for (let t = 0; t <= 2000; t += 10) {
      const letzter = klicks.filter((k) => k <= t).at(-1), rast = letzter + W.einrasten * 1000; // ein Folgeklick ersetzt es
      const a = (t === rast && akzentRast(takt, letzter)) || null, b = akzentWeiter(takt, 0.01, t < rast);
      if (a !== null || b !== null) da.push([t, a ?? b]);
    }
    assert.equal(takt.wartet, null);
    return da;
  };
  assert.deepEqual(spiele([10]), [[80, 10]]);
  for (let abstand = 80; abstand < 200; abstand += 10) {
    const [a, b, ...mehr] = spiele([10, 10 + abstand]);
    assert.deepEqual([a, mehr], [[80, 10], []], `${abstand}`);
    assert.equal(b[1], 10 + abstand);
    assert.ok(b[0] >= 270 && b[0] <= 290, `${abstand}: ${b[0]}`);
  }
  assert.deepEqual(spiele([10, 50]), [[120, 50]]); // der zweite ersetzt das erste Einrasten
  for (const abstand of [80, 120, 150, 190]) { // lange Folge
    const klicks = Array.from({ length: 8 }, (_, i) => 10 + i * abstand), da = spiele(klicks);
    assert.equal(da.at(-1)[1], klicks.at(-1), `${abstand}`);
    da.slice(1).forEach(([t], i) => assert.ok(t - da[i][0] >= 190, `${abstand}: ${da[i][0]}, ${t}`));
    for (const [t] of da) assert.ok(!klicks.some((k) => t >= k && t < k + 70), `${abstand}: mitten in der Drehung (${t})`);
  }
});
test('Füllring: nie bei einem Tipp bis 170 ms, vor der Schwelle des langen Drückens ganz eingeblendet', () => {
  const eingabe = readFileSync(new URL('../src/seite/eingabe.js', import.meta.url), 'utf8');
  const lang = +/longPressMs: (\d+)/.exec(eingabe)[1] / 1000;
  assert.equal(lang, 0.45);
  assert.ok(W.fuellringAb >= 0.18, `beginnt bei ${W.fuellringAb}`);
  assert.ok(W.fuellringEin > 0 && W.fuellringAb + W.fuellringEin < lang, `eingeblendet bei ${W.fuellringAb + W.fuellringEin}`);
});
test('Schalter: ohne alles alt, Sammelschalter, einzelne gehen vor, Unbekanntes ist alt', () => {
  const alt = { an: false, ueber: 0, teile: new Set(), weigern: null, schutz: null };
  for (const s of ['', '?nointro&t=12', '?drehen=7&weigern=ja&schutz=1', '?drehteile=druck']) assert.deepEqual(leseSchalter(s), alt, s);
  const alle = new Set(TEILE);
  assert.deepEqual(leseSchalter('?drehen=0'), { ...alt, an: true, teile: alle });
  assert.deepEqual(leseSchalter('?drehen=neu'), { an: true, ueber: 5, teile: alle, weigern: 'ruetteln', schutz: 'frei' });
  assert.deepEqual(leseSchalter('?drehen=neu&weigern=wackeln&schutz=zu'),
    { an: true, ueber: 5, teile: alle, weigern: 'wackeln', schutz: 'zu' });
  assert.deepEqual(leseSchalter('?drehen=3&drehteile=ton,feder,unsinn').teile, new Set(['feder', 'ton']));
  assert.deepEqual(leseSchalter('?schutz=frei&weigern=ruetteln'), { ...alt, weigern: 'ruetteln', schutz: 'frei' });
});
