// Kamera von Hand (src/kamerawerte.js, Welle 3): Raste um die Vierteldrehungen, Schwung nach dem Loslassen, ab wann es
// eine Sicht zurück gibt; dazu Finger, Kamera und «Sicht zurück» des Spiels (Stücke aus eingabe.js und kamera.js) mit
// Attrappen für die übrige Seite. Läuft in Node ohne Browser: node tests/kamerawerte.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as KW from '../src/kamerawerte.js';

const { KAMERAWERTE: W, rasteZiel, schwungAb, schwungBild, tempoAus, untenZwischen, verdreht } = KW;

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
test('Unterer Rand im Bild: die Hülle der Ecken, nur zwischen den Spalten', () => {
  const raute = [{ x: 0, y: 50 }, { x: 50, y: 0 }, { x: 100, y: 50 }, { x: 50, y: 100 }];
  assert.equal(untenZwischen(raute, 40, 60), 100);
  nah(untenZwischen(raute, 0, 25), 75);
  nah(untenZwischen(raute, 80, 200), 70);
  assert.equal(untenZwischen(raute, 101, 200), -Infinity);
  assert.equal(untenZwischen([{ x: 5, y: 1 }, { x: 5, y: 9 }], 0, 10), 9, 'eine senkrechte Kante');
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
  stueck(EINGABE, 'const KASTEN', '/** Antworten der Eingabe'), stueck(EINGABE, 'function dragCamera', '// Mausrad;')].join('\n');
const THREE = createRequire(import.meta.url)('../vendor/three-0.147.0/three.min.js');
const nichts = () => {};
/**
 * Das Spiel auf einem Handy (schirm: breite, hoehe, bandOben) mit den Schaltern aus ?w3=, im Dorf oder in einem Level. Der
 * Finger trifft immer den drehbaren Stein. laufe(s) lässt die Schleife laufen, ziehe(grad) dreht die Sicht, langsam oder
 * (schnell) so, dass sie ausläuft; log sammelt, was geschieht.
 */
function spiel(schalter, { dorf = false, breite = 393, hoehe = 873, bandOben = 718 } = {}) {
  const hoerer = {}, log = [], uhren = [], teile = {};
  class Teil {
    constructor(id) {
      const k = new Set();
      Object.assign(this, { id, classList: { contains: (n) => k.has(n), toggle: (n, an = !k.has(n)) => (an ? k.add(n) : k.delete(n)) } });
    }
    addEventListener(art, tun) { this[art] = tun; }
    setAttribute() {}
    append(q) { this.lastElementChild = q; }
    prepend(q) { teile[q.id] = q; }
    getBoundingClientRect() { // die Zeile: 130 × 44, 6 über dem Band
      return this.id === 'sicht-zeile' ? { left: breite / 2 - 65, right: breite / 2 + 65, top: bandOben - 50, bottom: bandOben - 6 } : { left: 0, right: 0, top: 0, bottom: 0 };
    }
  }
  const camera = new THREE.PerspectiveCamera(44, breite / hoehe, 0.1, 100);
  const canvas = { clientWidth: breite, clientHeight: hoehe, addEventListener: (art, tun) => { hoerer[art] = tun; }, setPointerCapture: nichts };
  const stein = { type: 'mirror' }, story = { inDorf: dorf, gaze: 0 };
  let zeit = 0;
  const umwelt = { ...KW, THREE, camera, story, PLATE: 9.8, CELL: 1.2, SEITE: 1, CUBE: {}, input: { pointer: null, pinch: null },
    welle3: (name) => schalter.includes(name), wenigerBewegung: () => false, drag: { active: false }, _stopDir: new THREE.Vector3(),
    skyTheme: { entries: [], weight: {} }, orbitKeyLight: nichts, updateSky: nichts, sceneLoop: { weckstelle: nichts, wake: nichts },
    INPUT: { touchSlop: 26, dragThresholdTouch: 10, longPressMs: 450 }, renderer: { domElement: canvas }, window: { innerWidth: breite, addEventListener: nichts },
    document: { addEventListener: nichts, createElement: () => new Teil(), getElementById: (id) => teile[id] ??= new Teil(id) },
    MutationObserver: class { observe() {} }, beiSprachwechsel: nichts, t: (x) => x,
    pickElement: () => stein, rotatableOnly: (el) => el, eingabeFrei: () => true, rotateElement: () => log.push('dreht'), weigern: () => log.push('weigert'),
    fuehrung: { kamera: nichts, nurLang: () => false, darf: () => true, beantworte: () => { log.push('Tipp'); return false; }, rufe: (el) => log.push(`ruft ${el.id}`) },
    FUEHRUNG: {}, rezept: { getippt: nichts }, halten: { an: () => log.push('Füllring'), platziere: nichts }, haptik: { geraet: true },
    ui: { weiterLeuchte: nichts }, flow: {}, game: {}, geloestRing: nichts, setHovered: nichts, setZeigt: nichts, schwebe: nichts,
    adaptiveResolution: { hold: nichts }, navigator: {}, setTimeout: (tun) => uhren.push(tun), clearTimeout: nichts };
  const s = new Function(...Object.keys(umwelt), `${CODE}\nreturn { cameraRig, sicht, cameraGoHome, fitCameraDistance, updateCamera, laeuft: () => schwung !== null };`)(...Object.values(umwelt));
  s.fitCameraDistance();
  const bild = () => { zeit += 1 / 60; s.updateCamera(0, 1 / 60); camera.updateMatrixWorld(); };
  const laufe = (sek) => { for (let i = 0; i < Math.round(sek * 60); i++) bild(); };
  const finger = (art, x) => hoerer[art]({ pointerId: 1, pointerType: 'touch', button: 0, clientX: x, clientY: 0, timeStamp: zeit * 1000 });
  /** Finger auf, in 12 Schritten um grad weiter, wieder ab (los); er steht vor dem Loslassen still, ausser schnell. */
  const ziehe = (grad, { schnell = false, los = true, jeBild = nichts } = {}) => {
    const weg = -grad * Math.PI / 180 / (2.4 / Math.max(breite, 600)), ab = Math.sign(weg) * 11; // die ersten 10 px zählen als Tipp
    finger('pointerdown', 0);
    if (Math.abs(weg) < 10) throw new Error('zu kurz');
    for (let i = 1; i <= 12; i++) { bild(); finger('pointermove', i === 1 && Math.abs(weg / 12) < 11 ? ab : Math.abs(weg * i / 12) > 11 ? weg * i / 12 : ab); jeBild(); }
    if (!schnell) laufe(0.5);
    if (los) finger('pointerup', weg);
  };
  const grad = () => s.cameraRig.userTheta * 180 / Math.PI, da = () => ['btn-sicht', 'sicht-zeile'].filter((id) => teile[id]?.classList.contains('an'));
  if (teile['btn-sicht']) for (const id of ['btn-sicht', 'sicht-zeile']) if (teile[id]) teile[id].id = id;
  laufe(1);
  return { ...s, log, uhren, teile, story, finger, ziehe, laufe, grad, da, band: () => umwelt.document.getElementById('band') };
}

test('Finger: Ein Tipp auf den Stein dreht ihn; hält er einen laufenden Schwung an, geschieht sonst nichts, auch nicht beim langen Drücken', () => {
  const s = spiel(['schwung']);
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
test('Finger: Nach dem Anhalten kann man weiterziehen, und beim Loslassen rastet die Sicht ein', () => {
  const s = spiel(['schwung', 'raste']);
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
  const q = spiel(['schwung', 'raste']);
  q.ziehe(60, { schnell: true }); // liefe bis über 110 Grad
  while (q.grad() < 80) q.laufe(1 / 60);
  q.finger('pointerdown', 0);
  q.finger('pointerup', 0);
  q.laufe(1);
  nah(q.grad(), 90, 'auch nur angehalten rastet sie ein', 0.1);
});
test('Neues Brett: Auch ein Schwung, der gerade über die Ausgangsansicht läuft, endet, und «Sicht zurück» ist weg', () => {
  const s = spiel(['schwung', 'sicht']);
  s.ziehe(-30, { schnell: true });
  assert.ok(s.laeuft());
  assert.deepEqual(s.da(), ['btn-sicht']);
  s.cameraRig.goalTheta = 0.0004;
  s.cameraGoHome();
  assert.deepEqual([s.laeuft(), s.da()], [false, []]);
  s.laufe(2);
  nah(s.cameraRig.goalTheta, 0.0004);
});
test('Anderes Format: Klemmt es die Neigung, prüft «Sicht zurück» neu', () => {
  const s = spiel(['sicht']);
  s.cameraRig.goalPhi = 3; // weiter, als irgendein Format zulässt
  s.fitCameraDistance();
  assert.deepEqual(s.da(), ['btn-sicht']);
  s.cameraRig.goalPhi = 0;
  s.fitCameraDistance();
  assert.deepEqual(s.da(), []);
});
test('«Sicht zurück» als Knopf: ab 8 Grad schon beim Ziehen, im Level und im Dorf', () => {
  for (const dorf of [false, true]) {
    const s = spiel(['sicht'], { dorf });
    let ab = null;
    s.ziehe(20, { los: false, jeBild: () => { if (s.da().length) ab ??= s.cameraRig.goalTheta * 180 / Math.PI; } });
    assert.ok(Math.abs(ab) > 8 && Math.abs(ab) < 12, `ab ${ab} Grad`);
    assert.deepEqual([s.da(), s.teile['btn-sicht'].inert], [['btn-sicht'], false]);
  }
});
test('sicht-band: Die Zeile kommt nur, wo sie unter das Brett passt, sonst der Knopf; beim Weiterdrehen geht sie, bevor das Brett darunterkommt', () => {
  const zeigt = (grad, dazu) => { const s = spiel(['sicht', 'sicht-band'], { dorf: true, ...dazu }); s.ziehe(grad); s.laufe(1); return s.da().join(); };
  for (const grad of [10, 85, -88]) assert.equal(zeigt(grad), 'sicht-zeile', `${grad} Grad`);
  for (const grad of [30, 45, 60, -40]) assert.equal(zeigt(grad), 'btn-sicht', `${grad} Grad: die Ecke des Bretts reicht zu tief`);
  for (const grad of [10, 45, 60, 85]) assert.equal(zeigt(grad, { breite: 360, hoehe: 640, bandOben: 485 }), 'btn-sicht', `360 × 640, ${grad} Grad`);
  assert.equal(zeigt(10, { dorf: false }), 'btn-sicht', 'ausserhalb des Dorfs gibt es kein Band');
  const s = spiel(['sicht', 'sicht-band'], { dorf: true }), folge = [];
  s.ziehe(10, { los: false });
  assert.deepEqual(s.da(), [], 'sie wartet, bis die Sicht steht');
  s.finger('pointerup', 0);
  s.laufe(0.1);
  assert.deepEqual([s.da(), s.teile['sicht-zeile'].inert, s.teile['btn-sicht'].inert], [['sicht-zeile'], false, true]);
  s.ziehe(40, { los: false, jeBild: () => folge.push(s.da().join()) });
  assert.deepEqual(folge.filter((q, i) => q !== folge[i - 1]), ['sicht-zeile', ''], 'während des Ziehens');
  s.finger('pointerup', 0);
  s.laufe(0.1);
  assert.deepEqual(s.da(), ['btn-sicht']);
});
test('sicht-band: Nach einem schnellen Wisch wartet die Wahl, bis das Bild steht: gleich das Richtige, ohne Wechsel', () => {
  for (const schalter of [['sicht', 'sicht-band'], ['sicht', 'sicht-band', 'schwung']]) {
    const s = spiel(schalter, { dorf: true }), folge = [];
    s.ziehe(schalter.includes('schwung') ? 45 : 85, { schnell: true });
    for (let i = 0; i < 90; i++) { s.laufe(1 / 60); folge.push(s.da().join()); }
    assert.deepEqual(folge.filter((q, i) => q !== folge[i - 1]), ['', 'sicht-zeile'], `${schalter}, am Ende ${s.grad()} Grad`);
  }
});
test('sicht-band: Geht das Band (gelöst), kommt an seiner Stelle der Knopf, auch ohne dass sich die Sicht bewegt', () => {
  const s = spiel(['sicht', 'sicht-band'], { dorf: true });
  s.ziehe(10);
  s.laufe(1);
  assert.deepEqual(s.da(), ['sicht-zeile']);
  s.band().classList.toggle('aus', true);
  s.laufe(0.05);
  assert.deepEqual([s.da(), s.teile['sicht-zeile'].inert], [['btn-sicht'], true]);
  s.teile['btn-sicht'].click();
  assert.deepEqual(s.da(), []);
  s.laufe(2);
  nah(s.grad(), 0, 'zurück', 0.01);
});
test('Nach dem Schritt «Sicht drehen» ruft «Sicht zurück» erst, wenn man es sieht: der Knopf beim Loslassen, die Zeile, sobald sie da ist', () => {
  for (const [schalter, erwartet] of [[['sicht'], 'ruft btn-sicht'], [['sicht', 'sicht-band'], 'ruft btn-sicht'], [['sicht', 'sicht-band'], 'ruft sicht-zeile']]) {
    const s = spiel(schalter, { dorf: true });
    s.ziehe(erwartet.endsWith('zeile') ? 85 : 30, { los: false });
    s.sicht.rufe(); // fuehrung.kamera, beim Ziehen
    s.laufe(0.5);
    assert.deepEqual(s.log.filter((l) => l.startsWith('ruft')), [], 'der Finger zieht noch');
    s.finger('pointerup', 0);
    s.laufe(1);
    assert.deepEqual(s.log.filter((l) => l.startsWith('ruft')), [erwartet]);
  }
  const s = spiel(['sicht'], { dorf: true });
  s.ziehe(30, { los: false });
  s.sicht.rufe();
  s.cameraRig.goalTheta = 0; // wieder zurückgezogen
  s.sicht.pruefe();
  s.finger('pointerup', 0);
  s.ziehe(30);
  assert.deepEqual(s.log.filter((l) => l.startsWith('ruft')), [], 'verfallen');
});
test('Der Kasten des Bretts im Dorf ist so tief, wie sicht-band annimmt', () => {
  assert.equal(Number(EINGABE.match(/^const KASTEN = ([\d.]+);/m)[1]), Number(lies('brett/brett.js').match(/^  depth: ([\d.]+),/m)[1]));
});
