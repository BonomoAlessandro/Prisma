// Kamera von Hand (src/kamerawerte.js): Schwung nach dem Loslassen, ab wann es eine Sicht zurück gibt; dazu Finger, Kamera
// und «Sicht zurück» des Spiels (Stücke aus eingabe.js und kamera.js) mit Attrappen für die übrige Seite, zuletzt in
// Zufallsfolgen (FOLGEN=20000 für mehr als die üblichen). Läuft in Node ohne Browser: node tests/kamerawerte.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as KW from '../src/kamerawerte.js';

const { auslauf, KAMERAWERTE: W, schwungAb, schwungBild, tempoAus, verdreht } = KW;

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
test('Schwung: läuft um Tempo mal 0,18 s aus, endet unter 0,02 rad/s, bei jeder Bildrate genau gleich weit', () => {
  const v = { theta: 3, phi: -1 }, ab = { theta: 0.2, phi: 0.1 }, soll = 0.18 * Math.log(Math.hypot(3, 1) / 0.02);
  for (const dt of [1 / 120, 1 / 60, 1 / 30, 0.05]) {
    const { lage, zeit } = lauf(schwungAb(v), ab, dt);
    nah(lage.theta, 0.2 + 3 * 0.18, `Drehung ${dt}`);
    nah(lage.phi, 0.1 - 0.18, `Neigung ${dt}`);
    assert.ok(zeit >= soll - 1e-9 && zeit < soll + dt, `Dauer ${zeit} statt ${soll}`);
  }
  assert.equal(schwungAb({ theta: 0.0199, phi: 0 }), null);
  assert.ok(schwungAb({ theta: 0.0201, phi: 0 }));
});
test('Schwung: wird in jedem Bild langsamer und springt am Ende nicht (höchstens 0,23 Grad)', () => {
  let s = schwungAb({ theta: -4, phi: 0 }), lage = { theta: 0, phi: 0 }, vorher = Infinity;
  while (s) {
    const ab = lage.theta;
    ({ s, lage } = schwungBild(s, lage, 1 / 60, FREI));
    const weg = ab - lage.theta;
    assert.ok(weg > 0 && weg < (s ? vorher : 0.23 * GRAD), `${weg / GRAD} Grad nach ${vorher / GRAD}`);
    vorher = weg;
  }
});
test('Schwung: die Grenzen der Neigung gelten, auch fürs Ende im Voraus (auslauf), die Drehung läuft dort weiter', () => {
  const grenzen = { up: 0.22, down: 0.54 };
  const ab = { theta: 1.2, phi: -0.1 }, s = schwungAb({ theta: 2, phi: -5 }), ende = auslauf(s, ab, grenzen);
  nah(ende.theta, 1.2 + 2 * 0.18, 'Drehung');
  assert.equal(ende.phi, -0.22);
  const oben = lauf(s, ab, 1 / 60, grenzen).lage;
  nah(oben.theta, ende.theta, 'wie im Voraus');
  assert.equal(oben.phi, -0.22);
  const unten = lauf(schwungAb({ theta: 0, phi: 5 }), { theta: 0, phi: 0.5 }, 1 / 60, grenzen);
  assert.equal(unten.lage.phi, 0.54);
  nah(unten.zeit, 1 / 60, 'an der Grenze steht er gleich (die Schleife ruht)');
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
  stueck(EINGABE, 'const sicht = {', '/** Antworten der Eingabe'), stueck(EINGABE, 'function dragCamera', '// Mittelklick')].join('\n');
const THREE = createRequire(import.meta.url)('../vendor/three-0.147.0/three.min.js');
const nichts = () => {};
/**
 * Das Spiel auf einem Handy, im Dorf (dort liegt «Dorf überspringen» unter «Sicht zurück») oder in einem Level. Der Finger
 * trifft immer den drehbaren Stein. laufe(s) lässt die Schleife mit hz Bildern je Sekunde laufen, ziehe(grad) dreht die
 * Sicht, langsam oder (schnell) so, dass sie ausläuft; log sammelt, was geschieht. still: «weniger Bewegung», auch
 * nachher zu ändern (wahl.still).
 */
function spiel({ dorf = false, still = false, hz = 60 } = {}) {
  const wahl = { still };
  const hoerer = {}, fenster = {}, log = [], uhren = [], teile = {};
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
  const breite = 393, hoehe = 873, camera = new THREE.PerspectiveCamera(44, breite / hoehe, 0.1, 100);
  const canvas = { clientWidth: breite, clientHeight: hoehe, addEventListener: (art, tun) => { hoerer[art] = tun; }, setPointerCapture: nichts };
  const stein = { type: 'mirror' }, story = { gaze: 0 };
  let zeit = 0;
  const umwelt = { ...KW, THREE, camera, story, PLATE: 9.8, CELL: 1.2, SEITE: 1, CUBE: {}, input: { pointer: null, pinch: null },
    wenigerBewegung: () => wahl.still, drag: { active: false }, _stopDir: new THREE.Vector3(),
    skyTheme: { entries: [], weight: {} }, orbitKeyLight: nichts, updateSky: nichts, sceneLoop: { weckstelle: nichts, wake: nichts },
    INPUT: { touchSlop: 26, dragThresholdTouch: 10, longPressMs: 450 }, renderer: { domElement: canvas }, window: { innerWidth: breite, innerHeight: hoehe, addEventListener: (art, tun) => { fenster[art] = tun; } },
    document: { addEventListener: nichts, createElement: () => new Teil(), getElementById: (id) => teile[id] ??= new Teil(id) },
    MutationObserver: class { observe() {} }, beiSprachwechsel: nichts, t: (x) => x,
    pickElement: () => stein, rotatableOnly: (el) => el, eingabeFrei: () => true, rotateElement: () => log.push('dreht'), weigern: () => log.push('weigert'),
    fuehrung: { kamera: nichts, nurLang: () => false, darf: () => true, beantworte: () => { log.push('Tipp'); return false; } },
    rezept: { getippt: nichts }, halten: { an: () => log.push('Füllring'), platziere: nichts }, haptik: { geraet: true },
    ui: { weiterLeuchte: nichts }, flow: {}, game: {}, geloestRing: nichts, setHovered: nichts, setZeigt: nichts, schwebe: nichts,
    adaptiveResolution: { hold: nichts }, navigator: {}, setTimeout: (tun) => uhren.push(tun), clearTimeout: nichts };
  const s = new Function(...Object.keys(umwelt), `${CODE}\nreturn { cameraRig, sicht, cameraGoHome, fitCameraDistance, updateCamera, laeuft: () => schwung !== null };`)(...Object.values(umwelt));
  s.fitCameraDistance();
  const bild = () => { zeit += 1 / hz; s.updateCamera(0, 1 / hz); camera.updateMatrixWorld(); };
  const laufe = (sek) => { for (let i = 0; i < Math.round(sek * hz); i++) bild(); };
  const finger = (art, x, y = 0, id = 1) => hoerer[art]({ pointerId: id, pointerType: 'touch', button: 0, clientX: x, clientY: y, timeStamp: zeit * 1000 });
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
    return Math.hypot(s.cameraRig.userTheta - a, s.cameraRig.userPhi - b) * hz;
  };
  /** Wohin das Bild unterwegs ist, [Drehung, Neigung] in rad: Steht das, rückt nichts mehr nach. */
  const ziel = () => [s.cameraRig.goalTheta, s.cameraRig.goalPhi];
  const grad = () => s.cameraRig.userTheta * 180 / Math.PI, da = () => teile['btn-sicht'].classList.contains('an');
  teile['btn-skip'].classList.toggle('hidden', !dorf);
  laufe(1);
  return { ...s, camera, log, uhren, teile, fenster, story, wahl, finger, ziehe, laufe, tempo, ziel, grad, da };
}
const TIPP = ['Füllring', 'Tipp', 'dreht'];
/** Kurz tippen; zurück, was er tut. */
const tippe = (s) => { s.log.length = 0; s.finger('pointerdown', 0); s.finger('pointerup', 0); return s.log.splice(0); };
/** Das Ziel der Sicht ändert sich in den nächsten zwei Sekunden in keinem Bild; zurück: [Drehung, Neigung] in Grad. */
function bleibt(s, was) {
  const soll = s.ziel();
  assert.ok(!s.laeuft() && !s.cameraRig.homing, `${was}: Schwung oder Rückflug`);
  for (let i = 0; i < 120; i++) { s.laufe(1 / 60); assert.deepEqual(s.ziel(), soll, `${was}: Bild ${i} rückt nach`); }
  nah(s.cameraRig.userTheta, soll[0], `${was}: das Bild steht dort`, 1e-4);
  return soll.map((w) => w / GRAD);
}
/** So weit dreht ziehe(grad, { schnell: true }) samt dem Schwung: Die letzten fünf der zwölf Schritte liegen in schwungFenster. */
const MIT_SCHWUNG = 1 + 5 / 12 / 0.08 * 0.18;
/** Finger hinüber zu x (px), in Schritten alle 1/60 s. */
const wische = (s, xs) => { for (const x of xs) { s.laufe(1 / 60); s.finger('pointermove', x); } };
const WISCH = [-40, -80, -120, -160, -200, -240];

test('Loslassen ohne Tempo: Die Sicht bleibt genau dort, in jedem Winkel, auch nahe an einer Vierteldrehung', () => {
  for (const ab of [3, 11, 44, 46, 89, -3, -11, -44, -46, -89, 133, 179]) {
    const s = spiel();
    s.ziehe(ab);
    nah(bleibt(s, `${ab} Grad`)[0], ab, 'losgelassen', 1e-6);
    assert.ok(s.cameraRig.settling < 1e-3, 'die Schleife darf ruhen');
    assert.equal(s.da(), Math.abs(ab) > 8, `${ab} Grad: «Sicht zurück»`);
  }
  const s = spiel();
  s.ziehe(-9, { neigen: true });
  nah(bleibt(s, 'geneigt')[1], -9, 'auch die Neigung', 1e-6);
});
test('Loslassen mit Tempo: Der Schwung läuft aus jeder Lage gleich weit aus, in der Richtung des Fingers und ohne überzuschwingen; dort bleibt die Sicht', () => {
  for (const ab of [0, 10, 30, 47, -80]) for (const zug of [10, 40, -30]) {
    const s = spiel(), was = `aus ${ab} Grad um ${zug}`;
    s.cameraRig.goalTheta = s.cameraRig.userTheta = ab * GRAD;
    s.ziehe(zug, { schnell: true });
    assert.ok(s.laeuft(), was);
    let vor = s.grad();
    for (let i = 0; s.laeuft(); i++) {
      s.laufe(1 / 60);
      assert.ok((s.grad() - vor) * Math.sign(zug) > 0 && i < 120, `${was}: Bild ${i} von ${vor} nach ${s.grad()}`);
      vor = s.grad();
    }
    nah(bleibt(s, was)[0], ab + zug * MIT_SCHWUNG, was, 1e-6);
  }
});
test('Loslassen mit Tempo: bei 30, 60 und 120 Bildern je Sekunde gleich weit', () => {
  const weit = [30, 60, 120].map((hz) => {
    const s = spiel({ hz });
    s.finger('pointerdown', 0);
    for (const x of WISCH) { s.laufe(1 / 30); s.finger('pointermove', x); }
    s.finger('pointerup', -240);
    assert.ok(s.laeuft());
    s.laufe(3);
    nah(s.grad() * GRAD, s.ziel()[0], 'das Bild ist dort', 1e-6);
    return s.grad();
  });
  // 0,96 rad von Hand; im Fenster drei Schritte zu 0,16 rad, 6 rad/s, das Höchste: 6 · 0,18 rad weiter
  for (const w of weit) nah(w, (0.96 + 6 * 0.18) / GRAD, String(weit), 1e-4);
});
test('Ein Tipp in Ruhe dreht den Stein und nie die Sicht, wie schräg sie auch steht, auch gleich nach dem Loslassen', () => {
  for (const ab of [0, 3, 11, 44, 46, 89, -100]) for (const still of [false, true]) {
    const s = spiel({ still });
    if (ab) s.ziehe(ab);
    const ziel = s.ziel();
    for (const was of ['gleich', 'nach einer Sekunde']) {
      assert.deepEqual(tippe(s), TIPP, `${ab} Grad, ${was}`);
      assert.deepEqual(s.ziel(), ziel, `${ab} Grad, ${was}`);
      s.laufe(1);
    }
    nah(bleibt(s, 'danach')[0], ab, 'die Sicht', 1e-6);
  }
});
test('Finger: Hält er einen laufenden Schwung an, geschieht sonst nichts, auch nicht beim langen Drücken; die Sicht bleibt dort, und der nächste Tipp zählt', () => {
  for (const los of ['pointerup', 'pointercancel']) for (const zug of [30, 47, -83]) {
    const s = spiel();
    s.ziehe(zug, { schnell: true });
    s.laufe(0.1);
    assert.ok(s.laeuft(), 'er läuft');
    s.log.length = 0;
    const uhren = s.uhren.length, bei = s.grad();
    s.finger('pointerdown', 0);
    assert.ok(!s.laeuft(), 'angehalten');
    s.laufe(0.6);
    nah(s.grad(), bei, 'unter dem Finger steht sie');
    s.finger(los, 0);
    assert.deepEqual([s.log, s.uhren.length - uhren], [[], 0]);
    nah(bleibt(s, `${zug} Grad, ${los}`)[0], bei, 'sie steht, wo sie war');
    assert.deepEqual(tippe(s), TIPP, 'der nächste Tipp zählt');
  }
});
test('Finger im auslaufenden Schwung, beim Drehen wie beim Neigen: Läuft das Bild noch schnell, hält er nur an; ist es fast ausgelaufen, gilt der Tipp', () => {
  for (const neigen of [false, true]) for (const [bis, soll] of [[W.tippBis * 1.4, []], [W.tippBis, TIPP]]) {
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
test('Ein Tipp, der im fast ausgelaufenen Schwung gilt, dreht den Stein und hält die Sicht dort an', () => {
  const s = spiel();
  s.ziehe(45, { schnell: true }); // liefe bis 87 Grad
  while (s.tempo() > W.tippBis);
  const bei = s.grad();
  assert.ok(s.laeuft() && bei > 80 && bei < 87, `er läuft noch, ${bei.toFixed(1)} Grad`);
  assert.deepEqual(tippe(s), TIPP);
  nah(bleibt(s, 'danach')[0], bei, 'angehalten');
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
test('Finger: Nach dem Anhalten kann man weiterziehen, in beide Richtungen; es geht weiter, wo das Bild stand', () => {
  for (const zug of [25, -25]) {
    const s = spiel();
    s.ziehe(40, { schnell: true });
    s.laufe(0.05);
    const bei = s.grad();
    s.ziehe(zug);
    nah(bleibt(s, `${zug} Grad`)[0], bei + zug, 'beim Finger', 1e-6);
  }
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
test('«Sicht zurück»: schon beim Ziehen, ab 8 Grad, gedreht wie geneigt, im Level und im Dorf (dort weicht «Dorf überspringen»); ein Tipp fliegt zurück, und er ist gleich weg', () => {
  for (const dorf of [false, true]) for (const [neigen, zug] of [[true, 20], [false, 24]]) {
    const s = spiel({ dorf });
    let ab = null;
    s.ziehe(zug, { neigen, los: false, jeBild: () => { if (s.da()) ab ??= s.ziel()[+neigen] / GRAD; } });
    assert.ok(Math.abs(ab) > 8 && Math.abs(ab) < 10.1, `${neigen ? 'geneigt' : 'gedreht'} ab ${ab} Grad`); // ein Schritt macht höchstens 2 Grad
    const knopf = s.teile['btn-sicht'], skip = s.teile['btn-skip'], frei = () => [skip.classList.contains('weicht'), skip.inert];
    assert.deepEqual([s.da(), knopf.inert], [true, false]);
    assert.deepEqual(frei(), [dorf, true]);
    s.finger('pointerup', 0);
    knopf.click();
    assert.deepEqual([s.da(), knopf.inert], [false, true]);
    assert.deepEqual(frei(), [false, !dorf]);
    s.laufe(2);
    nah(s.grad(), 0, 'zurück', 0.01);
    nah(s.cameraRig.userPhi, 0, 'auch die Neigung', 1e-3);
  }
});
test('«Sicht zurück» richtet sich danach, wo die Sicht zur Ruhe kommt: im Schwung nach seinem Ende, angehalten nach dem Halt', () => {
  const s = spiel();
  s.ziehe(5.5, { schnell: true }); // läuft bis 10,7 Grad
  assert.ok(s.da() && s.grad() < 5.5, 'schon beim Loslassen');
  s.finger('pointerdown', 0);
  assert.ok(!s.da(), `angehalten bei ${s.grad().toFixed(1)} Grad`);
  s.finger('pointerup', 0);
  s.laufe(1);
  assert.ok(!s.da());
  const q = spiel();
  q.ziehe(20);
  assert.ok(q.da());
  q.ziehe(-8, { schnell: true }); // losgelassen bei 12 Grad, läuft bis 4,5
  assert.ok(q.laeuft() && !q.da(), 'schon beim Loslassen wieder weg');
  for (let i = 0; i < 90; i++) { q.laufe(1 / 60); assert.ok(!q.da(), `Bild ${i}`); }
  q.ziehe(40);
  assert.ok(q.da());
  q.ziehe(-41, { los: false });
  assert.ok(!q.da(), 'von Hand zurückgedreht');
});
test('Zwei Finger und Abbruch: Danach bewegt sich nichts, auch wenn der erste Finger mitten im schnellen Zug zuerst loslässt', () => {
  const zoome = (s) => { s.finger('pointerdown', 100, 0, 2); s.finger('pointermove', 160, 0, 2); assert.ok(s.cameraRig.goalZoom < 1, 'zoomt'); };
  const enden = { 'zweiter zuerst': (s) => { zoome(s); s.finger('pointerup', 160, 0, 2); s.finger('pointerup', -240); },
    'erster zuerst': (s) => { zoome(s); s.finger('pointerup', -240); s.finger('pointerup', 160, 0, 2); },
    Abbruch: (s) => s.finger('pointercancel', -240), 'verlorener Zeiger': (s) => s.finger('lostpointercapture', -240),
    'Fenster verliert den Fokus': (s) => s.fenster.blur() };
  for (const [wie, tun] of Object.entries(enden)) for (const halt of [0, 0.3]) {
    const s = spiel();
    s.finger('pointerdown', 0);
    wische(s, WISCH);
    s.laufe(halt);
    tun(s);
    nah(bleibt(s, wie)[0], 0.96 / GRAD, `${wie}, nach ${halt} s`, 1e-6);
    assert.ok(s.da());
    assert.deepEqual(tippe(s), TIPP, wie);
  }
});
test('Zwei Finger: Nach dem Zoomen dreht der verbliebene Finger die Sicht nicht mehr, gibt keinen Schwung und tippt nicht', () => {
  const ohneRing = (s) => s.log.filter((x) => x !== 'Füllring');
  const s = spiel();
  s.ziehe(20);
  const ziel = s.ziel();
  s.log.length = 0;
  s.finger('pointerdown', 0);
  s.finger('pointerdown', 100, 0, 2);
  s.finger('pointermove', 160, 0, 2);
  assert.ok(s.cameraRig.goalZoom < 1, 'zoomt');
  s.finger('pointerup', 160, 0, 2);
  wische(s, WISCH); // der erste zieht rasch weiter
  assert.deepEqual(s.ziel(), ziel, 'er dreht nicht mehr');
  s.finger('pointerup', -240);
  assert.deepEqual([s.laeuft(), ohneRing(s)], [false, []], 'weder Schwung noch Tipp');
  assert.deepEqual(bleibt(s, 'nach dem Zoomen').map((w) => w * GRAD), ziel);
  s.log.length = 0; // und ohne dass der erste je zog: Sein Loslassen ist kein Tipp
  s.finger('pointerdown', 0);
  s.finger('pointerdown', 100, 0, 2);
  s.finger('pointerup', 100, 0, 2);
  s.finger('pointerup', 0);
  assert.deepEqual(ohneRing(s), [], 'kein Tipp nach zwei Fingern');
  assert.deepEqual(tippe(s), TIPP, 'der nächste Tipp zählt');
});
test('Neigung: Von Hand und im Schwung bleibt sie in ihren Grenzen', () => {
  for (const r of [1, -1]) { // 1: steiler, −1: flacher
    const s = spiel(), c = s.cameraRig, grenze = r > 0 ? -c.limitsPhiUp : c.phiMax - c.basePhi;
    s.finger('pointerdown', 0, 0);
    for (let i = 1; i <= 8; i++) { s.laufe(1 / 60); s.finger('pointermove', 0, r * 40 * i); } // 1,28 rad: weit über die Grenze
    assert.equal(c.goalPhi, grenze, 'von Hand');
    s.finger('pointerup', 0, r * 320); // in Bewegung losgelassen: Über die Grenze trägt auch der Schwung nicht
    s.laufe(0.1);
    nah(bleibt(s, 'an der Grenze')[1] * GRAD, grenze, 'sie bleibt dort');
    const q = spiel(), d = q.cameraRig; // 0,1 rad vor der Grenze, im raschen Zug auf sie zu losgelassen
    d.goalPhi = d.userPhi = grenze + r * 0.1;
    q.finger('pointerdown', 0, 0);
    for (const i of [1, 2]) { q.laufe(1 / 60); q.finger('pointermove', 0, r * 12 * i); }
    q.finger('pointerup', 0, r * 24);
    assert.ok(q.laeuft() && Math.abs(d.goalPhi - grenze) > 1e-3, 'er läuft, noch vor der Grenze');
    q.laufe(2);
    assert.equal(d.goalPhi, grenze, 'im Schwung');
    nah(d.userPhi, grenze, 'das Bild', 1e-6);
  }
});
test('Kurzer Wisch (25 ms): Das Tempo zählt ab dem Aufsetzen, der Schwung trägt danach', () => {
  const s = spiel({ hz: 120 });
  s.finger('pointerdown', 0);
  for (const x of [-20, -23, -26]) { s.laufe(1 / 120); s.finger('pointermove', x); } // 0,104 rad in 25 ms: 4,16 rad/s
  s.finger('pointerup', -26);
  assert.ok(s.laeuft());
  s.laufe(3);
  nah(s.ziel()[0], 0.104 + 4.16 * 0.18, 'Ende', 1e-9);
});
test('«Weniger Bewegung»: kein Schwung, die Sicht bleibt, wo der Finger sie lässt', () => {
  for (const zug of [3, 40, -50, 89]) {
    const s = spiel({ still: true });
    s.ziehe(zug, { schnell: true });
    nah(bleibt(s, `${zug} Grad`)[0], zug, 'losgelassen', 1e-6);
  }
});
test('Über die Naht bei 180 Grad läuft der Schwung ohne Sprung und ohne ganze Runde; hält ihn dort ein Finger an, geht es auf dem kürzeren Weg heim', () => {
  const ueber = (a, b) => (b - a + 540) % 360 - 180; // Weg von a nach b (Grad), über die Naht hinweg
  for (const r of [1, -1]) {
    const wisch = () => { // losgelassen bei 172 Grad
      const s = spiel();
      s.cameraRig.goalTheta = s.cameraRig.userTheta = r * 132 * GRAD;
      s.ziehe(r * 40, { schnell: true });
      assert.ok(s.laeuft() && Math.abs(s.grad()) < 180, `vor der Naht (${s.grad().toFixed(0)} Grad)`);
      return s;
    };
    const s = wisch();
    for (let vor = s.grad(), i = 0; i < 120; i++) {
      s.laufe(1 / 60);
      const weg = ueber(vor, s.grad()) * r;
      assert.ok(weg > -1e-9 && weg < 4, `Bild ${i}: ${weg} Grad`);
      assert.ok(Math.abs(s.ziel()[0]) <= Math.PI + 1e-9, 'das Ziel bleibt in −180 … 180 Grad');
      vor = s.grad();
    }
    nah(bleibt(s, 'über die Naht')[0], r * (132 + 40 * MIT_SCHWUNG - 360), 'sein Ende', 1e-6);
    const q = wisch();
    while (Math.sign(q.ziel()[0]) === r) q.laufe(1 / 60); // das Ziel ist gerade hinüber, das Bild noch davor
    const bei = q.grad();
    q.finger('pointerdown', 0);
    nah(ueber(bei, q.grad()), 0, 'angehalten, wo das Bild stand');
    assert.ok(Math.abs(q.ziel()[0]) <= Math.PI, `${q.ziel()[0] / GRAD} Grad`);
    q.finger('pointerup', 0);
    bleibt(q, 'an der Naht');
    q.cameraGoHome();
    let weg = 0;
    for (let vor = q.grad(), i = 0; i < 180; i++) { q.laufe(1 / 60); weg += Math.abs(q.grad() - vor); vor = q.grad(); }
    nah(q.grad(), 0, 'daheim', 0.01);
    assert.ok(weg <= 180, `${weg} Grad heim`);
  }
});
test('Neues Brett unter dem ruhenden Finger: Lässt er im Rückflug los, fliegt die Sicht ungestört heim', () => {
  const [los, haelt] = [spiel(), spiel()];
  for (const q of [los, haelt]) { q.ziehe(50, { los: false }); q.cameraGoHome(); q.laufe(0.2); }
  assert.ok(los.grad() > 40, `noch unterwegs, ${los.grad().toFixed(1)} Grad`);
  los.finger('pointerup', 0);
  for (let i = 0; i < 120; i++) { for (const q of [los, haelt]) q.laufe(1 / 60); assert.equal(los.grad(), haelt.grad(), `Bild ${i}`); }
  assert.deepEqual(bleibt(los, 'daheim'), [0, 0]);
  assert.ok(!los.da());
});
test('Neues Brett unter dem Finger: Zieht er weiter, gilt sein Zug, der Rückflug bricht ab, und die Sicht bleibt bei ihm', () => {
  const s = spiel(), px = (grad) => -grad * GRAD / (2.4 / 600);
  s.ziehe(50, { los: false });
  s.cameraGoHome();
  s.laufe(0.1);
  assert.ok(s.cameraRig.homing, 'sie fliegt heim');
  const bei = s.ziel()[0] / GRAD;
  s.finger('pointermove', px(60));
  assert.equal(s.cameraRig.homing, null);
  s.laufe(1);
  s.finger('pointerup', px(60));
  nah(bleibt(s, 'losgelassen')[0], bei + 10, 'beim Finger', 1e-6);
});
test('Neues Brett: Zoomen mit zwei Fingern bricht den Rückflug nicht ab; das Brett steht in der Ausgangsansicht, und der Zoom gilt', () => {
  const s = spiel();
  s.ziehe(50);
  s.cameraGoHome();
  s.laufe(0.2);
  assert.ok(s.cameraRig.homing && s.grad() > 30, `sie fliegt heim, ${s.grad().toFixed(1)} Grad`);
  s.finger('pointerdown', 0);
  s.finger('pointerdown', 100, 0, 2);
  s.finger('pointermove', 160, 0, 2);
  assert.ok(s.cameraRig.goalZoom < 1, 'zoomt');
  assert.ok(s.cameraRig.homing && !s.da(), 'der Rückflug läuft weiter');
  s.finger('pointerup', 160, 0, 2);
  s.finger('pointerup', 0);
  s.laufe(3);
  assert.deepEqual(bleibt(s, 'daheim'), [0, 0]);
  assert.ok(s.cameraRig.goalZoom < 1 && !s.da(), 'der Zoom bleibt, kein «Sicht zurück»');
});
test('Neues Brett im Wisch: Kommt es zwischen der letzten Bewegung und dem Loslassen, gewinnt der Rückflug, auch wenn die Sicht da gerade durch die Ausgangsansicht geht; ein Aufsetzen dabei und ein Tipp danach drehen sie nicht', () => {
  for (const [ab, wisch] of [[0, WISCH], [30, WISCH], [-100, WISCH], [0, [-80, -160, -240, -200, -160, -120, -80, -40, 0]]]) {
    const s = spiel(), was = `aus ${ab} Grad bis ${wisch.at(-1)} px`;
    s.cameraRig.goalTheta = s.cameraRig.userTheta = ab * GRAD;
    s.finger('pointerdown', 0);
    wische(s, wisch);
    s.cameraGoHome(); // das neue Brett, bevor der Finger loslässt
    s.finger('pointerup', wisch.at(-1));
    assert.ok(!s.laeuft(), `${was}: kein Schwung neben dem Rückflug`);
    s.laufe(0.2);
    s.finger('pointerdown', 0); // setzt im Rückflug auf und lässt wieder los
    s.laufe(1 / 60);
    s.finger('pointerup', 0);
    s.laufe(3);
    assert.ok(!s.da(), 'kein «Sicht zurück»');
    assert.deepEqual(tippe(s), TIPP);
    for (const w of bleibt(s, was)) nah(w, 0, `${was}: Das neue Brett steht in der Ausgangsansicht`);
  }
});

/** Zufallszahlen mit festem Anfang (mulberry32): Eine Folge, die scheitert, lässt sich so wiederholen. */
function zufall(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/**
 * Eine Zufallsfolge aus Fingern, neuen Brettern, «Sicht zurück» und «weniger Bewegung». Was dabei immer gilt, prüft sie je Bild
 * und je Ereignis; zaehle sammelt, was vorkam.
 */
function folge(nr, zaehle) {
  const r = zufall(nr), hz = [30, 60, 120][Math.floor(r() * 3)], s = spiel({ still: r() < 0.15, hz }), c = s.cameraRig;
  const wuerfle = (...a) => a[Math.floor(r() * a.length)], zahl = (a, b) => a + r() * (b - a);
  const zaehl = (k) => { zaehle[k] = (zaehle[k] ?? 0) + 1; };
  let heim = false; // ein neues Brett ist da, und seither hat kein Finger gezogen
  let knopf = null; // «Sicht zurück» im laufenden Schwung: steht oder fehlt von seinem Anfang bis zum Ende
  const knopfStimmt = (was) => {
    if (s.laeuft()) { knopf ??= s.da(); assert.equal(s.da(), knopf, `${was}: «Sicht zurück» wechselt im Schwung`); return; }
    const soll = !c.homing && Math.hypot(...s.ziel()) > 0.14;
    assert.equal(s.da(), soll, `${was}: «Sicht zurück» bei ${s.ziel()}`);
    if (knopf !== null) assert.equal(knopf && !c.homing, soll, `${was}: «Sicht zurück» versprach ein anderes Ende des Schwungs`);
    knopf = null;
  };
  const bilder = (n) => {
    for (let i = 0; i < n; i++) {
      const steht = !s.laeuft() && !c.homing, vor = s.ziel(), bild = c.userTheta;
      s.laufe(1 / hz);
      zaehl('Bilder');
      if (steht) { assert.deepEqual(s.ziel(), vor, 'ohne Schwung und Rückflug rückt die Sicht nach'); zaehl('Bilder in Ruhe'); }
      assert.ok(Math.abs(c.goalTheta) <= Math.PI + 1e-9, `Ziel ${c.goalTheta}`);
      assert.ok(Math.abs(Math.sin((c.userTheta - bild) / 2)) < 0.35, `das Bild springt von ${bild} nach ${c.userTheta}`);
      knopfStimmt('im Bild');
    }
  };
  const brett = () => { s.cameraGoHome(); heim = true; knopf = null; zaehl('neue Bretter'); knopfStimmt('neues Brett'); };
  /** Aufsetzen an x: hält einen Schwung an. Zurück: ob es ein Tipp werden kann (null: zu nahe an der Schwelle). */
  const auf = (x) => {
    const lief = s.laeuft(), ziel = s.ziel(), bild = [c.userTheta, c.userPhi];
    const tempo = Math.hypot(ziel[0] - bild[0], ziel[1] - bild[1]) * 10.82; // der Folgefilter lässt je Sekunde 0,00002 übrig
    s.log.length = 0;
    knopf = null;
    s.finger('pointerdown', x);
    assert.ok(!s.laeuft(), 'das Aufsetzen hält an');
    if (!lief) assert.deepEqual(s.ziel(), ziel, 'ein Aufsetzen ohne Schwung ändert die Sicht');
    else { nah(Math.sin((c.goalTheta - bild[0]) / 2), 0, 'angehalten, wo das Bild steht'); zaehl('angehalten'); }
    knopfStimmt('Aufsetzen');
    return !lief ? true : Math.abs(tempo - W.tippBis) < 0.01 ? null : tempo < W.tippBis;
  };
  const tippen = () => {
    const ruhe = !s.laeuft() && !c.homing, gilt = auf(0), ziel = s.ziel();
    if (r() < 0.5) bilder(Math.ceil(r() * 0.2 * hz));
    s.finger('pointerup', zahl(-5, 5));
    if (gilt !== null) assert.deepEqual(s.log, gilt ? TIPP : [], ruhe ? 'ein Tipp in Ruhe wird verschluckt' : 'Tipp im Schwung');
    if (ruhe) assert.deepEqual(s.ziel(), ziel, 'ein Tipp in Ruhe dreht die Sicht');
    zaehl(ruhe ? 'Tipps in Ruhe' : 'Tipps in Bewegung');
  };
  const wischen = () => {
    auf(0);
    const senkrecht = r() < 0.25, schritt = zahl(-45, 45), n = Math.ceil(r() * 14), zurueck = r() < 0.2, neu = r() < 0.15 ? Math.floor(r() * n) : -1;
    let w = 0, zieht = false;
    const zieh = (um) => {
      w += um;
      s.finger('pointermove', senkrecht ? 3 : w, senkrecht ? w : 3);
      zieht ||= Math.hypot(w, 3) >= 10;
      if (zieht) heim = false; // sein Zug bricht den Rückflug ab
      knopfStimmt('Zug');
    };
    for (let i = 0; i < n; i++) { bilder(Math.max(1, Math.round(hz / 60))); zieh(zurueck && i >= n / 2 ? -schritt : schritt); if (i === neu) brett(); }
    const halt = r() < 0.4;
    if (halt) bilder(Math.ceil(zahl(0.09, 0.3) * hz)); // länger als schwungFenster
    if (r() < 0.15) brett();
    const ziel = s.ziel(), flog = !!c.homing, art = wuerfle('pointerup', 'pointerup', 'pointerup', 'pointercancel', 'zwei Finger');
    if (art === 'zwei Finger') {
      s.finger('pointerdown', 200, 0, 2);
      for (let i = Math.floor(r() * 5); i > 0; i--) { s.finger('pointermove', 200 + zahl(-60, 60), 0, 2); bilder(1); } // der Zoom bricht den Rückflug nicht ab
      const erster = () => s.finger('pointerup', w), zweiter = () => s.finger('pointerup', 200, 0, 2);
      for (const los of r() < 0.5 ? [erster, zweiter] : [zweiter, erster]) { los(); if (r() < 0.5) bilder(2); }
    } else s.finger(art, senkrecht ? 3 : w, senkrecht ? w : 3);
    knopfStimmt('Loslassen');
    zaehl(art);
    if (s.laeuft()) {
      zaehl('Schwünge');
      assert.ok(art === 'pointerup' && !halt && !flog && !s.wahl.still, `Schwung nach ${art}, Halt ${halt}, Rückflug ${flog}, still ${s.wahl.still}`);
    } else if (!flog) assert.deepEqual(s.ziel(), ziel, `${art}: Die Sicht bleibt nicht, wo der Finger sie liess`);
  };
  for (let n = 0; n < 12; n++) {
    const was = r();
    if (was < 0.3) tippen();
    else if (was < 0.75) wischen();
    else if (was < 0.83) brett();
    else if (was < 0.9) { if (s.da()) { knopf = null; s.teile['btn-sicht'].click(); heim = true; zaehl('«Sicht zurück»'); knopfStimmt('Knopf'); } }
    else if (was < 0.95) s.wahl.still = !s.wahl.still;
    bilder(Math.floor(r() * wuerfle(3, 20, 100) * hz / 60));
  }
  bilder(3 * hz);
  if (!heim) return;
  zaehl('am Ende daheim');
  assert.ok(Math.hypot(...s.ziel()) < 1e-3 && Math.hypot(c.userTheta, c.userPhi) < 2e-3, `nach dem Rückflug bei ${s.ziel()}`);
}
test('Zufallsfolgen: Ohne Schwung und Rückflug rückt nie etwas nach, kein Tipp in Ruhe geht verloren oder dreht die Sicht, ein neues Brett steht in der Ausgangsansicht, «Sicht zurück» stimmt', () => {
  const zaehle = {}, n = +(process.env.FOLGEN || 300);
  for (let nr = 1; nr <= n; nr++) {
    try { folge(nr, zaehle); } catch (e) { e.message = `Folge ${nr}: ${e.message}`; throw e; }
  }
  console.log(`       ${n} Folgen: ${Object.entries(zaehle).map(([k, v]) => `${v} ${k}`).join(', ')}`);
  for (const k of ['Tipps in Ruhe', 'Tipps in Bewegung', 'angehalten', 'Schwünge', 'pointercancel', 'zwei Finger', 'neue Bretter', '«Sicht zurück»', 'am Ende daheim']) assert.ok(zaehle[k] > 20, `kaum ${k}`);
});
