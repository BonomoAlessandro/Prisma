// Platz für das Rezept eines angetippten Kristalls (src/rezeptlage.js): Das Schild bleibt ganz im Feld, steht
// frei am liebsten über dem Kristall, weicht Elementen und Strahlen aus und verdeckt den Kristall nie, solange es einen
// anderen Platz gibt. Dazu der Umriss eines Steins, den das Abdunkeln der Führung mit ?nach=ziel ausspart (src/umriss.js).
// Läuft in Node ohne Browser: node tests/rezept.test.mjs
import assert from 'node:assert/strict';
import { besterPlatz, gedeckt, laengeIn, PLAETZE, schildAm } from '../src/rezeptlage.js';
import { huelle, stuetzpunkte } from '../src/umriss.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const FELD = { links: 8, oben: 60, rechts: 382, unten: 780 }, B = 280, H = 35, ABSTAND = 9;
const lage = (x, y, mehr = {}) => ({ kristall: { x, y, r: 20 }, b: B, h: H, abstand: ABSTAND, feld: FELD, elemente: [],
  strahlen: [], ...mehr });
const rechteck = (o) => ({ ...schildAm(besterPlatz(o), o.kristall, o.b, o.h, o.abstand, o.feld), b: o.b, h: o.h });

test('Frei: mittig über dem Kristall, mit Abstand', () => {
  assert.deepEqual(besterPlatz(lage(195, 400)), { seite: 'oben', versatz: 0 });
  assert.deepEqual(rechteck(lage(195, 400)), { x: 195 - B / 2, y: 400 - 20 - ABSTAND - H, b: B, h: H });
});
test('An jedem Ort des Felds ganz im Feld und nie über dem Kristall', () => {
  for (let x = 30; x <= 360; x += 10) for (let y = 70; y <= 770; y += 10) {
    const o = lage(x, y), q = rechteck(o);
    assert.ok(q.x >= FELD.links && q.x + B <= FELD.rechts && q.y >= FELD.oben && q.y + H <= FELD.unten, `${x},${y}`);
    assert.equal(gedeckt(q, o.kristall), 0, `verdeckt den Kristall bei ${x},${y}`);
  }
});
test('Weicht einem Element und einem Strahl über dem Kristall aus', () => {
  assert.notEqual(besterPlatz(lage(195, 400, { elemente: [{ x: 195, y: 352, r: 20 }] })).seite, 'oben');
  assert.equal(besterPlatz(lage(195, 400, { strahlen: [[195, 60, 195, 400]] })).seite, 'unten');
});
test('Sind alle Plätze belegt, der mit dem kleinsten verdeckten Teil', () => {
  const elemente = [[195, 352], [195, 448], [90, 400], [300, 400]].map(([x, y]) => ({ x, y, r: 20 }));
  elemente[1].y = 466; // unten reicht das Schild nur knapp ans Element
  assert.equal(besterPlatz(lage(195, 400, { elemente })).seite, 'unten');
});
test('Die Plätze sind je einmal da, oben zuerst', () => {
  assert.equal(new Set(PLAETZE.map((p) => p.seite + p.versatz)).size, PLAETZE.length);
  assert.deepEqual(PLAETZE[0], { seite: 'oben', versatz: 0 });
});
test('laengeIn: quer durch, schräg, daneben, parallel', () => {
  const q = { x: 0, y: 0, b: 10, h: 10 };
  assert.equal(laengeIn(q, [-5, 5, 15, 5]), 10);
  assert.ok(Math.abs(laengeIn(q, [-5, -5, 15, 15]) - Math.hypot(10, 10)) < 1e-9);
  assert.equal(laengeIn(q, [-5, 12, 15, 12]), 0);
  assert.equal(laengeIn(q, [4, 4, 6, 4]), 2);
});
test('huelle: nur die Ecken, rundum, ohne Punkte innen, auf der Kante und doppelte', () => {
  const quadrat = huelle([[0, 0], [10, 10], [5, 5], [10, 0], [5, 0], [0, 10], [10, 10], [2, 7]]);
  assert.deepEqual(quadrat, [[0, 0], [10, 0], [10, 10], [0, 10]]);
  assert.deepEqual(huelle([[1, 1], [2, 2]]), [[1, 1], [2, 2]]);
});
test('stuetzpunkte: wenige Punkte, der Umriss einer Kugel aus jedem Blick auf 6 % gleich', () => {
  const kugel = [];
  for (let i = 0; i <= 24; i++) for (let j = 0; j < 48; j++) {
    const a = i * Math.PI / 24, b = j * Math.PI / 24;
    kugel.push([Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]);
  }
  const wenige = stuetzpunkte(kugel);
  assert.ok(wenige.length <= 24 * 7, `${wenige.length} Punkte`);
  const flaeche = (h) => Math.abs(h.reduce((s, [x, y], i) => s + x * h[(i + 1) % h.length][1] - y * h[(i + 1) % h.length][0], 0)) / 2;
  for (const neigung of [0, 0.4, 0.9, 1.3]) { // schräg von oben wie die Kamera
    const bild = (p) => p.map(([x, y, z]) => [x, y * Math.cos(neigung) - z * Math.sin(neigung)]);
    const anteil = flaeche(huelle(bild(wenige))) / flaeche(huelle(bild(kugel)));
    assert.ok(anteil > 0.94 && anteil <= 1 + 1e-9, `Blick ${neigung}: ${anteil}`);
  }
});
