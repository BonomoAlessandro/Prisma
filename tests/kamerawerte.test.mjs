// Kamera von Hand (src/kamerawerte.js): Raste um die Vierteldrehungen, Schwung nach dem Loslassen, ab wann es
// eine Sicht zurück gibt; dazu Finger, Kamera und «Sicht zurück» des Spiels (Stücke aus eingabe.js und kamera.js) mit
// Attrappen für die übrige Seite. Läuft in Node ohne Browser: node tests/kamerawerte.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as KW from '../src/kamerawerte.js';

const { KAMERAWERTE: W, rasteZiel, schwungAb, schwungBild, tempoAus, verdreht } = KW;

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

test('Raste: fängt bei 11,9 Grad, nicht bei 12,1; an jeder Vierteldrehung', () => {
  for (const viertel of [-180, -90, 0, 90, 180]) for (const r of [1, -1]) {
    nah(rasteZiel((viertel + r * 11.9) * GRAD) ?? NaN, viertel * GRAD, `${viertel} ${r * 11.9}`);
    assert.equal(rasteZiel((viertel + r * 12.1) * GRAD), null, `${viertel} ${r * 12.1}`);
  }
});
test('Sicht zurück: ab 8 Grad, Drehung und Neigung zusammen', () => {
  assert.ok(!verdreht({ theta: 0.139, phi: 0 }) && verdreht({ theta: 0.141, phi: 0 }) && verdreht({ theta: 0, phi: -0.141 }));
  assert.ok(!verdreht({ theta: 0.09, phi: 0.09 }) && verdreht({ theta: -0.1, phi: 0.1 }));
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
    const { lage, zeit } = lauf(schwungAb({ theta: 0.2, phi: 0.1 }, v), { theta: 0.2, phi: 0.1 }, dt);
    nah(lage.theta, 0.2 + 3 * 0.18, `Drehung ${dt}`, 0.02 * 0.18);
    nah(lage.phi, 0.1 - 0.18, `Neigung ${dt}`, 0.02 * 0.18);
    assert.ok(zeit >= soll - 1e-9 && zeit < soll + dt, `Dauer ${zeit} statt ${soll}`);
  }
  assert.equal(schwungAb({ theta: 0, phi: 0 }, { theta: 0.0199, phi: 0 }), null);
  assert.ok(schwungAb({ theta: 0, phi: 0 }, { theta: 0.0201, phi: 0 }));
});
test('Schwung: die Grenzen der Neigung gelten, die Drehung läuft dort weiter', () => {
  const grenzen = { up: 0.22, down: 0.54 };
  const oben = lauf(schwungAb({ theta: 0, phi: -0.1 }, { theta: 2, phi: -5 }), { theta: 0, phi: -0.1 }, 1 / 60, grenzen).lage;
  assert.equal(oben.phi, -0.22);
  nah(oben.theta, 0.36, 'Drehung', 0.004);
  const unten = lauf(schwungAb({ theta: 0, phi: 0.5 }, { theta: 0, phi: 5 }), { theta: 0, phi: 0.5 }, 1 / 60, grenzen);
  assert.equal(unten.lage.phi, 0.54);
  nah(unten.zeit, 1 / 60, 'an der Grenze steht er gleich (die Schleife ruht)');
});
test('Schwung mit Raste: Landete er näher als 12 Grad an einer Vierteldrehung, endet er genau darauf, sonst frei', () => {
  const bis = (grad) => { // so schnell, dass er ohne Raste bei grad stände
    const ab = { theta: 40 * GRAD, phi: 0 };
    return lauf(schwungAb(ab, { theta: (grad - 40) * GRAD / 0.18, phi: 0 }), ab, 1 / 60).lage.theta;
  };
  assert.equal(bis(78.1), Math.PI / 2);
  assert.equal(bis(101.9), Math.PI / 2);
  nah(bis(77.9), 77.9 * GRAD, 'zu weit weg', 0.004);
});

const lies = (p) => readFileSync(new URL(`../src/seite/${p}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
/** Von der Zeile, die mit ab beginnt, bis vor die nächste, die mit bis beginnt. */
function stueck(text, ab, bis) {
  const a = text.indexOf(`\n${ab}`), b = text.indexOf(`\n${bis}`, a + 1);
  assert.ok(a >= 0 && b > a, `${ab} … ${bis} nicht gefunden`);
  return text.slice(a, b);
}
const KAMERA = lies('kamera.js'), EINGABE = lies('eingabe.js');
const CODE = [stueck(KAMERA, 'const cameraRig = {', '/**'), stueck(KAMERA, 'function fitCameraDistance', '/**'), stueck(KAMERA, 'function cameraGoHome', 'const _gazeLook'),
  stueck(EINGABE, 'const sicht = {', '/** Antworten der Eingabe'), stueck(EINGABE, 'function dragCamera', '// Mausrad;')].join('\n');
const THREE = createRequire(import.meta.url)('../vendor/three-0.147.0/three.min.js');
const nichts = () => {};
/**
 * Das Spiel auf einem Handy, im Dorf (dort liegt «Dorf überspringen» unter «Sicht zurück») oder in einem Level. Der Finger
 * trifft immer den drehbaren Stein. laufe(s) lässt die Schleife laufen, ziehe(grad) dreht die Sicht, langsam oder
 * (schnell) so, dass sie ausläuft; log sammelt, was geschieht.
 */
function spiel({ dorf = false } = {}) {
  const breite = 393, hoehe = 873, hoerer = {}, log = [], uhren = [], teile = {};
  class Teil {
    constructor(id) {
      const k = new Set();
      Object.assign(this, { id, classList: { contains: (n) => k.has(n), toggle: (n, an = !k.has(n)) => (an ? k.add(n) : k.delete(n)) } });
    }
    addEventListener(art, tun) { this[art] = tun; }
    setAttribute() {}
    append(q) { this.lastElementChild = q; }
    prepend(q) { teile[q.id] = q; }
    getBoundingClientRect() { return { left: 0, right: 44, top: 0, bottom: 44 }; }
  }
  const camera = new THREE.PerspectiveCamera(44, breite / hoehe, 0.1, 100);
  const canvas = { clientWidth: breite, clientHeight: hoehe, addEventListener: (art, tun) => { hoerer[art] = tun; }, setPointerCapture: nichts };
  const stein = { type: 'mirror' }, story = { gaze: 0 };
  let zeit = 0;
  const umwelt = { ...KW, THREE, camera, story, PLATE: 9.8, CELL: 1.2, SEITE: 1, CUBE: {}, input: { pointer: null, pinch: null },
    wenigerBewegung: () => false, drag: { active: false }, _stopDir: new THREE.Vector3(),
    skyTheme: { entries: [], weight: {} }, orbitKeyLight: nichts, updateSky: nichts, sceneLoop: { weckstelle: nichts, wake: nichts },
    INPUT: { touchSlop: 26, dragThresholdTouch: 10, longPressMs: 450 }, renderer: { domElement: canvas }, window: { innerWidth: breite, addEventListener: nichts },
    document: { addEventListener: nichts, createElement: () => new Teil(), getElementById: (id) => teile[id] ??= new Teil(id) },
    MutationObserver: class { observe() {} }, beiSprachwechsel: nichts, t: (x) => x,
    pickElement: () => stein, rotatableOnly: (el) => el, eingabeFrei: () => true, rotateElement: () => log.push('dreht'), weigern: () => log.push('weigert'),
    fuehrung: { kamera: nichts, nurLang: () => false, darf: () => true, beantworte: () => { log.push('Tipp'); return false; } },
    rezept: { getippt: nichts }, halten: { an: () => log.push('Füllring'), platziere: nichts }, haptik: { geraet: true },
    ui: { weiterLeuchte: nichts }, flow: {}, game: {}, geloestRing: nichts, setHovered: nichts, setZeigt: nichts, schwebe: nichts,
    adaptiveResolution: { hold: nichts }, navigator: {}, setTimeout: (tun) => uhren.push(tun), clearTimeout: nichts };
  const s = new Function(...Object.keys(umwelt), `${CODE}\nreturn { cameraRig, sicht, cameraGoHome, fitCameraDistance, updateCamera, laeuft: () => schwung !== null };`)(...Object.values(umwelt));
  s.fitCameraDistance();
  const bild = () => { zeit += 1 / 60; s.updateCamera(0, 1 / 60); camera.updateMatrixWorld(); };
  const laufe = (sek) => { for (let i = 0; i < Math.round(sek * 60); i++) bild(); };
  const finger = (art, x, y = 0) => hoerer[art]({ pointerId: 1, pointerType: 'touch', button: 0, clientX: x, clientY: y, timeStamp: zeit * 1000 });
  /** Finger auf, in 12 Schritten um grad weiter (neigen: hinauf statt zur Seite), wieder ab (los); er steht vor dem Loslassen still, ausser schnell. */
  const ziehe = (grad, { schnell = false, los = true, neigen = false, jeBild = nichts } = {}) => {
    const setze = (art, w) => (neigen ? finger(art, 0, w) : finger(art, w));
    const weg = -grad * Math.PI / 180 / (2.4 / Math.max(breite, 600)), ab = Math.sign(weg) * 11; // die ersten 10 px zählen als Tipp
    setze('pointerdown', 0);
    if (Math.abs(weg) < 10) throw new Error('zu kurz');
    for (let i = 1; i <= 12; i++) { bild(); setze('pointermove', i === 1 && Math.abs(weg / 12) < 11 ? ab : Math.abs(weg * i / 12) > 11 ? weg * i / 12 : ab); jeBild(); }
    if (!schnell) laufe(0.5);
    if (los) setze('pointerup', weg);
  };
  /** Ein Bild weiter; zurück: wie schnell es dabei drehte und neigte (rad/s). */
  const tempo = () => {
    const { userTheta: a, userPhi: b } = s.cameraRig;
    bild();
    return Math.hypot(s.cameraRig.userTheta - a, s.cameraRig.userPhi - b) * 60;
  };
  const grad = () => s.cameraRig.userTheta * 180 / Math.PI, da = () => teile['btn-sicht'].classList.contains('an');
  teile['btn-skip'].classList.toggle('hidden', !dorf);
  laufe(1);
  return { ...s, camera, log, uhren, teile, story, finger, ziehe, laufe, tempo, grad, da };
}

test('Finger: Ein Tipp auf den Stein dreht ihn; hält er einen laufenden Schwung an, geschieht sonst nichts, auch nicht beim langen Drücken', () => {
  const s = spiel();
  s.finger('pointerdown', 0);
  s.finger('pointerup', 0);
  assert.deepEqual(s.log.splice(0), ['Füllring', 'Tipp', 'dreht']);
  s.ziehe(30, { schnell: true });
  s.laufe(0.1);
  assert.ok(s.laeuft(), 'er läuft');
  s.log.length = 0;
  const uhren = s.uhren.length, bei = s.grad();
  s.finger('pointerdown', 0);
  assert.ok(!s.laeuft(), 'angehalten');
  s.laufe(0.6);
  s.finger('pointerup', 0);
  assert.deepEqual([s.log, s.uhren.length - uhren], [[], 0]);
  nah(s.grad(), bei, 'die Sicht steht, wo sie war', 1e-3);
  s.finger('pointerdown', 0);
  s.finger('pointerup', 0);
  assert.deepEqual(s.log, ['Füllring', 'Tipp', 'dreht'], 'der nächste Tipp zählt');
});
test('Finger im auslaufenden Schwung, beim Drehen wie beim Neigen: Läuft das Bild noch schnell, hält er nur an; ist es fast ausgelaufen, gilt der Tipp', () => {
  for (const neigen of [false, true]) for (const [bis, soll] of [[W.tippBis * 1.4, []], [W.tippBis, ['Füllring', 'Tipp', 'dreht']]]) {
    const s = spiel(), was = neigen ? 'Neigen' : 'Drehen';
    let v = Infinity;
    s.ziehe(neigen ? 10 : 30, { schnell: true, neigen });
    while (v > bis) v = s.tempo();
    assert.ok(s.laeuft() && v > bis * 0.7, `${was}: er läuft noch, ${v.toFixed(3)} rad/s`);
    s.log.length = 0;
    s.finger('pointerdown', 0);
    assert.ok(!s.laeuft(), 'angehalten');
    nah(s.tempo(), 0, `${was}: das Bild steht`, 1e-6);
    s.finger('pointerup', 0);
    assert.deepEqual(s.log, soll, `${was} bei ${v.toFixed(3)} rad/s`);
  }
});
test('Ein Tipp, der im fast ausgelaufenen Schwung gilt, hält ihn vor der Vierteldrehung an: Beim Loslassen rastet die Sicht trotzdem ein', () => {
  const s = spiel();
  s.ziehe(47, { schnell: true }); // läuft auf 90 Grad zu
  while (s.tempo() > W.tippBis);
  assert.ok(s.laeuft() && s.grad() > 80 && s.grad() < 89, `noch schief, ${s.grad().toFixed(1)} Grad`);
  s.log.length = 0;
  s.finger('pointerdown', 0);
  s.finger('pointerup', 0);
  assert.deepEqual(s.log, ['Füllring', 'Tipp', 'dreht']);
  s.laufe(1);
  nah(s.grad(), 90, 'eingerastet', 0.1);
});
test('Ein Tipp im auslaufenden Schwung trifft den gemeinten Stein: Keiner ist in den 150 ms zuvor um ein Viertel Feld gewandert', () => {
  const s = spiel(), FELDER = [...Array(49)].map((_, i) => new THREE.Vector3((i % 7 - 3) * 1.2, 0, (Math.floor(i / 7) - 3) * 1.2));
  const orte = () => FELDER.map((f) => { const p = f.clone().project(s.camera); return [p.x * 393 / 2, p.y * 873 / 2]; });
  const abstand = ([a, b], [c, d]) => Math.hypot(a - c, b - d), bilder = [];
  s.ziehe(170, { schnell: true });
  for (let v = Infinity; v > W.tippBis;) {
    v = s.tempo();
    bilder.push(orte());
  }
  assert.ok(s.laeuft() && bilder.length > 20, `schon nach ${bilder.length} Bildern`);
  const jetzt = bilder.at(-1), vorher = bilder.at(-10), feld = abstand(jetzt[24], jetzt[25]);
  const weg = Math.max(...jetzt.map((p, i) => abstand(p, vorher[i]))) / feld;
  assert.ok(weg > 0.15 && weg < 0.25, `${weg.toFixed(2)} Feld`);
});
test('Finger: Nach dem Anhalten kann man weiterziehen, und beim Loslassen rastet die Sicht ein', () => {
  const s = spiel();
  s.ziehe(40, { schnell: true });
  s.laufe(0.05);
  const bei = s.grad();
  s.ziehe(80 - bei);
  s.laufe(2);
  nah(s.grad(), 90, 'eingerastet', 0.1);
  s.ziehe(-83);
  s.log.length = 0;
  s.finger('pointerdown', 0); // es lief kein Schwung mehr
  s.finger('pointerup', 0);
  assert.deepEqual(s.log, ['Füllring', 'Tipp', 'dreht']);
  const q = spiel();
  q.ziehe(60, { schnell: true }); // liefe bis über 110 Grad
  while (q.grad() < 80) q.laufe(1 / 60);
  q.finger('pointerdown', 0);
  q.finger('pointerup', 0);
  q.laufe(1);
  nah(q.grad(), 90, 'auch nur angehalten rastet sie ein', 0.1);
});
test('Neues Brett: Auch ein Schwung, der gerade über die Ausgangsansicht läuft, endet, und «Sicht zurück» ist weg', () => {
  const s = spiel();
  s.ziehe(-30, { schnell: true });
  assert.ok(s.laeuft());
  assert.ok(s.da());
  s.cameraRig.goalTheta = 0.0004;
  s.cameraGoHome();
  assert.deepEqual([s.laeuft(), s.da()], [false, false]);
  s.laufe(2);
  nah(s.cameraRig.goalTheta, 0.0004);
});
test('Anderes Format: Klemmt es die Neigung, prüft «Sicht zurück» neu', () => {
  const s = spiel();
  s.cameraRig.goalPhi = 3; // weiter, als irgendein Format zulässt
  s.fitCameraDistance();
  assert.ok(s.da());
  s.cameraRig.goalPhi = 0;
  s.fitCameraDistance();
  assert.ok(!s.da());
});
test('«Sicht zurück»: ab 8 Grad schon beim Ziehen, im Level und im Dorf (dort weicht «Dorf überspringen»); ein Tipp fliegt zurück, und er ist gleich weg', () => {
  for (const dorf of [false, true]) {
    const s = spiel({ dorf });
    let ab = null;
    s.ziehe(20, { los: false, jeBild: () => { if (s.da()) ab ??= s.cameraRig.goalTheta * 180 / Math.PI; } });
    assert.ok(Math.abs(ab) > 8 && Math.abs(ab) < 12, `ab ${ab} Grad`);
    const knopf = s.teile['btn-sicht'], skip = s.teile['btn-skip'], frei = () => [skip.classList.contains('weicht'), skip.inert];
    assert.deepEqual([s.da(), knopf.inert], [true, false]);
    assert.deepEqual(frei(), [dorf, true]);
    s.finger('pointerup', 0);
    knopf.click();
    assert.deepEqual([s.da(), knopf.inert], [false, true]);
    assert.deepEqual(frei(), [false, !dorf]);
    s.laufe(2);
    nah(s.grad(), 0, 'zurück', 0.01);
  }
});
