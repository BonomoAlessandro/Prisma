// Kamera von Hand (src/kamerawerte.js, Welle 3): Raste um die Vierteldrehungen, Schwung nach dem Loslassen, ab wann es
// eine Sicht zurück gibt. Läuft in Node ohne Browser: node tests/kamerawerte.test.mjs
import assert from 'node:assert/strict';
import { KAMERAWERTE as W, rasteZiel, schwungAb, schwungBild, tempoAus, verdreht } from '../src/kamerawerte.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const GRAD = Math.PI / 180, nah = (a, b, was = '', tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${was}: ${a} statt ${b}`);
const FREI = { up: 9, down: 9 };
/** Lässt den Schwung in Schritten von dt auslaufen: { lage, zeit }. */
function lauf(s, lage, dt, grenzen = FREI) {
  let zeit = 0;
  while (s) {
    ({ s, lage } = schwungBild(s, lage, dt, grenzen));
    zeit += dt;
    assert.ok(zeit < 5, 'der Schwung endet nicht');
  }
  return { lage, zeit };
}

test('Raste: fängt bei 11,9 Grad, nicht bei 12,1; mit raste-weit bei 14,9, nicht bei 15,1; an jeder Vierteldrehung', () => {
  for (const viertel of [-180, -90, 0, 90, 180]) for (const r of [1, -1]) {
    for (const [fang, drin, draussen] of [[W.raste, 11.9, 12.1], [W.rasteWeit, 14.9, 15.1]]) {
      nah(rasteZiel((viertel + r * drin) * GRAD, fang) ?? NaN, viertel * GRAD, `${viertel} ${r * drin}`);
      assert.equal(rasteZiel((viertel + r * draussen) * GRAD, fang), null, `${viertel} ${r * draussen}`);
    }
  }
});
test('Raste 0 (kein Schalter): fängt nie, auch nicht genau auf der Vierteldrehung', () => {
  for (const t of [0, 0.001, Math.PI / 2]) assert.equal(rasteZiel(t, 0), null);
});
test('Sicht zurück: ab 8 Grad, Drehung und Neigung zusammen; der Schritt «Sicht drehen» ab 20 Grad', () => {
  assert.ok(!verdreht({ theta: 0.139, phi: 0 }) && verdreht({ theta: 0.141, phi: 0 }) && verdreht({ theta: 0, phi: -0.141 }));
  assert.ok(!verdreht({ theta: 0.09, phi: 0.09 }) && verdreht({ theta: -0.1, phi: 0.1 }));
  assert.ok(!verdreht({ theta: 0.349, phi: 0 }, W.schritt) && verdreht({ theta: -0.351, phi: 0 }, W.schritt));
});
test('Tempo: Mittel der letzten 80 ms, ältere Wege zählen nicht, höchstens 6 rad/s, nach einem Halt 0', () => {
  const spur = [{ t: 0, theta: 0, phi: 0 }];
  for (let t = 10; t <= 200; t += 10) spur.push({ t, theta: t > 130 ? 0.02 : t > 120 ? 0.1 : -0.5, phi: 0.01 });
  const v = tempoAus(spur, 200);
  nah(v.theta, 3, 'Drehung');
  nah(v.phi, 1, 'Neigung');
  assert.deepEqual(tempoAus(spur, 290), { theta: 0, phi: 0 }); // der Finger hielt still
  const schnell = tempoAus([{ t: 0, theta: 0, phi: 0 }, { t: 20, theta: 0.4, phi: -0.3 }], 20); // 25 rad/s
  nah(Math.hypot(schnell.theta, schnell.phi), 6, 'gedeckelt');
  nah(schnell.theta / schnell.phi, -4 / 3, 'Richtung bleibt');
  assert.deepEqual(tempoAus([{ t: 5, theta: 0, phi: 0 }], 5), { theta: 0, phi: 0 });
  assert.deepEqual(tempoAus([], 5), { theta: 0, phi: 0 }); // nur angehalten
});
test('Tempo eines kurzen Wischens: gezählt ab dem Aufsetzen, nicht über 80 ms verdünnt', () => {
  nah(tempoAus([{ t: 100, theta: 0, phi: 0 }, { t: 116, theta: 0.04, phi: 0 }, { t: 132, theta: 0.04, phi: 0 }], 140).theta, 2);
});
test('Schwung: läuft um Tempo mal 0,18 s aus, endet unter 0,02 rad/s, bei jeder Bildrate gleich weit', () => {
  const v = { theta: 3, phi: -1 };
  const soll = 0.18 * Math.log(Math.hypot(3, 1) / 0.02);
  for (const dt of [1 / 120, 1 / 60, 1 / 30, 0.05]) {
    const { lage, zeit } = lauf(schwungAb({ theta: 0.2, phi: 0.1 }, v, 0), { theta: 0.2, phi: 0.1 }, dt);
    nah(lage.theta, 0.2 + 3 * 0.18, `Drehung ${dt}`, 0.02 * 0.18);
    nah(lage.phi, 0.1 - 0.18, `Neigung ${dt}`, 0.02 * 0.18);
    assert.ok(zeit >= soll - 1e-9 && zeit < soll + dt, `Dauer ${zeit} statt ${soll}`);
  }
  assert.equal(schwungAb({ theta: 0, phi: 0 }, { theta: 0.0199, phi: 0 }, 0), null);
  assert.ok(schwungAb({ theta: 0, phi: 0 }, { theta: 0.0201, phi: 0 }, 0));
});
test('Schwung: die Grenzen der Neigung gelten, die Drehung läuft dort weiter', () => {
  const grenzen = { up: 0.22, down: 0.54 };
  const oben = lauf(schwungAb({ theta: 0, phi: -0.1 }, { theta: 2, phi: -5 }, 0), { theta: 0, phi: -0.1 }, 1 / 60, grenzen).lage;
  assert.equal(oben.phi, -0.22);
  nah(oben.theta, 0.36, 'Drehung', 0.004);
  const unten = lauf(schwungAb({ theta: 0, phi: 0.5 }, { theta: 0, phi: 5 }, 0), { theta: 0, phi: 0.5 }, 1 / 60, grenzen);
  assert.equal(unten.lage.phi, 0.54);
  nah(unten.zeit, 1 / 60, 'an der Grenze steht er gleich (die Schleife ruht)');
});
test('Schwung mit Raste: Landete er näher als 12 Grad an einer Vierteldrehung, endet er genau darauf, sonst frei', () => {
  const bis = (grad, fang) => { // so schnell, dass er ohne Raste bei grad stände
    const ab = { theta: 40 * GRAD, phi: 0 };
    return lauf(schwungAb(ab, { theta: (grad - 40) * GRAD / 0.18, phi: 0 }, fang), ab, 1 / 60).lage.theta;
  };
  assert.equal(bis(78.1, W.raste), Math.PI / 2);
  assert.equal(bis(101.9, W.raste), Math.PI / 2);
  nah(bis(77.9, W.raste), 77.9 * GRAD, 'zu weit weg', 0.004);
  assert.equal(bis(75.1, W.rasteWeit), Math.PI / 2);
  nah(bis(78.1, 0), 78.1 * GRAD, 'ohne Raste', 0.004);
});
