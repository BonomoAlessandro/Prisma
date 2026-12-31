// Kamera von Hand (src/kamerawerte.js): Raste an den Vierteldrehungen, Schwung und Gleiten nach dem Loslassen, ab wann es
// eine Sicht zurück gibt; dazu Finger, Kamera und «Sicht zurück» des Spiels (Stücke aus eingabe.js und kamera.js) mit
// Attrappen für die übrige Seite. Läuft in Node ohne Browser: node tests/kamerawerte.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as KW from '../src/kamerawerte.js';

const { KAMERAWERTE: W, nahAmViertel, rasteZiel, schwungAb, schwungBild, tempoAus, verdreht } = KW;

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

test('Raste: aus jeder Lage zur nächsten Vierteldrehung; nahe an ihr ist sie bei 11,9 Grad, nicht bei 12,1', () => {
  for (const [ab, ziel] of [[12.1, 0], [44.9, 0], [45.1, 90], [-40, 0], [-46, -90], [130, 90], [140, 180], [-179, -180]]) nah(rasteZiel(ab * GRAD), ziel * GRAD, `${ab}`);
  for (const viertel of [-180, -90, 0, 90, 180]) for (const r of [1, -1]) {
    assert.deepEqual([11.9, 12.1].map((g) => nahAmViertel((viertel + r * g) * GRAD)), [true, false], `${viertel} ${r}`);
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
test('Schwung: Die Neigung läuft um Tempo mal 0,18 s aus, die Drehung in derselben Zeit an die Vierteldrehung; er endet unter 0,02 rad/s, bei jeder Bildrate gleich weit', () => {
  const v = { theta: 3, phi: -1 }, ab = { theta: Math.PI / 2 - 0.5, phi: 0.1 }; // liefe frei 0,54 rad weit, knapp hinter 90 Grad
  const soll = 0.18 * Math.log(Math.hypot(0.5 / 0.18, 1) / 0.02);
  for (const dt of [1 / 120, 1 / 60, 1 / 30, 0.05]) {
    const { lage, zeit } = lauf(schwungAb(ab, v), ab, dt);
    assert.equal(lage.theta, Math.PI / 2, `Drehung ${dt}`);
    nah(lage.phi, 0.1 - 0.18, `Neigung ${dt}`, 0.02 * 0.18);
    assert.ok(zeit >= soll - 1e-9 && zeit < soll + dt, `Dauer ${zeit} statt ${soll}`);
  }
  assert.equal(schwungAb({ theta: 0, phi: 0 }, { theta: 0.0199, phi: 0 }), null);
  assert.ok(schwungAb({ theta: 0, phi: 0 }, { theta: 0.0201, phi: 0 }));
});
test('Schwung: die Grenzen der Neigung gelten, die Drehung läuft dort weiter', () => {
  const grenzen = { up: 0.22, down: 0.54 };
  const ab = { theta: 1.2, phi: -0.1 }, oben = lauf(schwungAb(ab, { theta: 2, phi: -5 }), ab, 1 / 60, grenzen).lage;
  assert.deepEqual(oben, { theta: Math.PI / 2, phi: -0.22 });
  const unten = lauf(schwungAb({ theta: 0, phi: 0.5 }, { theta: 0, phi: 5 }), { theta: 0, phi: 0.5 }, 1 / 60, grenzen);
  assert.equal(unten.lage.phi, 0.54);
  nah(unten.zeit, 1 / 60, 'an der Grenze steht er gleich (die Schleife ruht)');
});
test('Schwung: endet genau auf der nächsten Vierteldrehung um seinen Landepunkt, bei jeder Bildrate', () => {
  for (const dt of [1 / 120, 1 / 60, 1 / 30, 0.05]) for (const [ab, tempo, ziel] of [[20, 3, 90], [20, 1, 0], [40, 0.05, 0], [40, -2, 0], [-30, -6, -90], [100, 6, 180], [0, 0, 0]]) {
    const lage = { theta: ab * GRAD, phi: 0 }, v = { theta: tempo, phi: 0.5 };
    nah(lauf(schwungAb(lage, v), lage, dt).lage.theta, ziel * GRAD, `${ab} Grad mit ${tempo} rad/s, dt ${dt}`);
  }
});
test('Schwung: Trägt der Finger selbst bis ans Ziel, läuft er mit schwungZeit aus; sonst kürzer, nie unter gleitZeit', () => {
  const ab = { theta: 20 * GRAD, phi: 0 }, nah90 = { theta: 32 * GRAD, phi: 0 };
  for (const tempo of [5.8, 6]) { // landet knapp hinter 90 Grad
    assert.deepEqual(schwungAb(nah90, { theta: tempo, phi: 1 }), { theta: (Math.PI / 2 - 32 * GRAD) / 0.18, phi: 1, ziel: Math.PI / 2, zeit: 0.18 }, `${tempo} rad/s`);
  }
  const zeit = (tempo) => schwungAb(ab, { theta: tempo, phi: 0 }).zeit, zeiten = [1, 3.5, 5, 7].map(zeit);
  assert.equal(zeiten[0], W.gleitZeit, 'gegen das Ziel');
  assert.equal(zeiten.at(-1), W.schwungZeit, 'trägt ganz');
  assert.ok(zeit(3.5) < zeit(5) && zeit(5) < W.schwungZeit && zeit(3.5) > W.gleitZeit, String(zeiten));
  nah(schwungBild(schwungAb(ab, { theta: 1, phi: 0 }), ab, W.gleitZeit, { up: 1, down: 1 }).lage.theta, 20 * GRAD / Math.E, 'nach gleitZeit fehlt noch ein e-tel des Wegs');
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
function spiel({ dorf = false, still = false } = {}) {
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
    getBoundingClientRect() { return { left: 0, right: 44, top: 0, bottom: 44 }; }
  }
  const breite = 393, hoehe = 873, camera = new THREE.PerspectiveCamera(44, breite / hoehe, 0.1, 100);
  const canvas = { clientWidth: breite, clientHeight: hoehe, addEventListener: (art, tun) => { hoerer[art] = tun; }, setPointerCapture: nichts };
  const stein = { type: 'mirror' }, story = { gaze: 0 };
  let zeit = 0;
  const umwelt = { ...KW, THREE, camera, story, PLATE: 9.8, CELL: 1.2, SEITE: 1, CUBE: {}, input: { pointer: null, pinch: null },
    wenigerBewegung: () => still, drag: { active: false }, _stopDir: new THREE.Vector3(),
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
  q.ziehe(60, { schnell: true });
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
test('«Sicht zurück»: schon beim Ziehen, sobald die Sicht verdreht stehen bliebe (geneigt ab 8 Grad, gedreht ab 45), im Level und im Dorf (dort weicht «Dorf überspringen»); ein Tipp fliegt zurück, und er ist gleich weg', () => {
  for (const dorf of [false, true]) for (const [neigen, zug, von, bis] of [[true, 20, 8, 12], [false, 55, 45, 51]]) {
    const s = spiel({ dorf });
    let ab = null;
    s.ziehe(zug, { neigen, los: false, jeBild: () => { if (s.da()) ab ??= (neigen ? s.cameraRig.goalPhi : s.cameraRig.goalTheta) * 180 / Math.PI; } });
    assert.ok(Math.abs(ab) > von && Math.abs(ab) < bis, `${neigen ? 'geneigt' : 'gedreht'} ab ${ab} Grad`);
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

test('Gleiten: Nach jedem Loslassen steht die Sicht gerade, vorher rastet nichts', () => {
  for (const [ab, ziel] of [[13, 0], [40, 0], [-40, 0], [50, 90], [-50, -90]]) {
    const s = spiel();
    s.ziehe(ab, { los: false });
    nah(s.grad(), ab, 'unter dem Finger', 0.1);
    s.finger('pointerup', 0);
    s.laufe(0.55);
    nah(s.grad(), ziel, `aus ${ab} Grad nach 0,55 s`, 0.6);
    s.laufe(1);
    nah(s.grad(), ziel, 'steht', 0.01);
    assert.ok(s.cameraRig.settling < 1e-3, 'die Schleife darf ruhen');
  }
});
test('Gleiten: Sie läuft weich an (kein Bild springt)', () => {
  const s = spiel();
  s.ziehe(44);
  let vor = s.grad(), schnell = 0;
  s.laufe(1 / 60);
  assert.ok(vor - s.grad() < 2, `erstes Bild ${vor - s.grad()} Grad`);
  for (let i = 0; i < 60; i++) { vor = s.grad(); s.laufe(1 / 60); schnell = Math.max(schnell, vor - s.grad()); assert.ok(vor - s.grad() > -1e-9, 'schwingt über'); }
  assert.ok(schnell < 5, `schnellstes Bild ${schnell} Grad`);
});
test('Raste: Innerhalb von 12 Grad losgelassen, folgt das Bild der Vierteldrehung vom ersten Bild an, ohne den weichen Anlauf des Gleitens', () => {
  for (const [ab, ziel] of [[3, 0], [8, 0], [11, 0], [-11, 0], [80, 90]]) {
    const s = spiel();
    s.ziehe(ab);
    let g = s.grad();
    nah(g, ab, 'losgelassen', 0.2);
    for (let i = 1; i <= 40; i++) { g += (ziel - g) * (1 - 0.00002 ** (1 / 60)); s.laufe(1 / 60); nah(s.grad(), g, `aus ${ab} Grad, Bild ${i}`); }
  }
  const s = spiel(); // knapp ausserhalb gleitet sie: weicher Anlauf, das erste Bild macht weniger als ein Viertel des Wegs der Raste
  s.ziehe(13);
  const g = s.grad();
  s.laufe(1 / 60);
  assert.ok(g - s.grad() > 0 && g - s.grad() < g * (1 - 0.00002 ** (1 / 60)) / 4, `${(g - s.grad()).toFixed(2)} Grad`);
});
const TIPP = ['Füllring', 'Tipp', 'dreht'];
/** Kurz tippen; zurück, was er tut. */
const tippe = (s) => { s.log.length = 0; s.finger('pointerdown', 0); s.finger('pointerup', 0); return s.log.splice(0); };
test('Gleiten: Aus dem Stand gilt ein Tipp erst, wenn das Bild fast steht (tippBis wie im Schwung); es gleitet dabei weiter', () => {
  for (const [bis, soll] of [[W.tippBis * 1.4, []], [W.tippBis, TIPP]]) {
    const s = spiel();
    let v = Infinity;
    s.ziehe(40); // still losgelassen: kein Schwung, sie gleitet (kameraRuht)
    assert.ok(!s.laeuft(), 'kein Schwung');
    while (v > bis) v = s.tempo();
    const bei = s.grad(), uhren = s.uhren.length;
    assert.ok(bei > 0.5 && bei < 3, `sie gleitet noch (${bei} Grad)`);
    s.log.length = 0;
    s.finger('pointerdown', 0);
    s.laufe(0.1);
    assert.ok(s.grad() < bei - 0.2, 'unter dem Finger gleitet sie weiter');
    s.finger('pointerup', 0);
    assert.deepEqual([s.log, s.uhren.length - uhren], [soll, soll.length ? 1 : 0], `bei ${v.toFixed(3)} rad/s`);
    s.laufe(1);
    nah(s.grad(), 0, 'steht gerade', 0.05);
    assert.deepEqual(tippe(s), TIPP, 'steht sie, zählt der Tipp');
  }
  const frueh = spiel(); // gleich nach dem Loslassen
  frueh.ziehe(40);
  frueh.laufe(0.1);
  assert.deepEqual(tippe(frueh), []);
  const fast = spiel(); // innerhalb von 12 Grad gleitet nichts: Dort zählt er sofort
  fast.ziehe(10);
  assert.ok(fast.tempo() > W.tippBis, 'rastet gerade ein');
  assert.deepEqual(tippe(fast), TIPP, 'aus 10 Grad');
});
test('Gleiten: Auch nach einem angehaltenen Schwung gilt ein Tipp erst, wenn das Bild fast steht, und die Sicht geht weiter dorthin, wohin der Schwung lief', () => {
  const s = spiel();
  s.ziehe(40, { schnell: true });
  s.laufe(0.05);
  assert.deepEqual(tippe(s), [], 'hält nur an');
  assert.ok(!s.laeuft() && s.grad() < 40);
  s.laufe(0.1);
  let vor = s.grad(), v = Infinity;
  assert.deepEqual(tippe(s), [], 'mitten im Gleiten');
  while (v > W.tippBis) { v = s.tempo(); assert.ok(s.grad() > vor, 'dreht zurück oder stockt'); vor = s.grad(); }
  assert.ok(vor > 87 && vor < 89.5, `sie gleitet noch (${vor} Grad)`);
  assert.deepEqual(tippe(s), TIPP, 'fast ausgelaufen');
  s.laufe(1);
  nah(s.grad(), 90, 'steht gerade', 0.05);
});
test('«Weniger Bewegung»: Die Sicht steht sofort gerade, darum zählt auch ein Tipp sofort', () => {
  for (const zug of [40, 10, -50]) {
    const s = spiel({ still: true });
    s.ziehe(zug);
    const bei = s.grad();
    assert.deepEqual(tippe(s), TIPP, `gleich nach dem Zug um ${zug} Grad`);
    s.laufe(0.1);
    assert.equal(s.grad(), bei, 'nichts gleitet');
  }
});
test('Gleiten: Wer dabei weiterzieht, nimmt die Sicht dort auf, wo sie ist', () => {
  const s = spiel();
  s.ziehe(40);
  s.laufe(0.1);
  const bei = s.grad();
  assert.ok(bei > 5 && bei < 35, `mitten im Gleiten (${bei})`);
  s.ziehe(20, { los: false });
  nah(s.grad(), bei + 20, 'der Finger führt sie', 3);
  s.finger('pointerup', 0);
  s.laufe(1);
  nah(s.grad(), bei + 20 > 45 ? 90 : 0, 'steht wieder gerade', 0.05);
});
test('Gerade auch nach einem Schwung, einem angehaltenen Schwung, dem Zoomen mit zwei Fingern und einem Abbruch', () => {
  const gerade = (s, was) => { s.laufe(2); const g = s.grad(); nah(g, Math.round(g / 90) * 90, was, 0.05); return g; };
  const s = spiel();
  s.ziehe(40, { schnell: true });
  assert.ok(s.laeuft());
  nah(gerade(s, 'Schwung'), 90, 'in der Richtung des Fingers', 0.05);
  s.ziehe(-30, { schnell: true });
  s.laufe(0.1);
  s.finger('pointerdown', 0);
  s.finger('pointerup', 0);
  gerade(s, 'angehalten');
  const q = spiel();
  q.ziehe(30, { los: false });
  q.finger('pointerdown', 100, 0, 2);
  q.finger('pointermove', 160, 0, 2);
  assert.ok(q.cameraRig.goalZoom < 1, 'zoomt');
  q.finger('pointerup', 160, 0, 2);
  q.finger('pointerup', 0);
  q.laufe(1);
  nah(q.grad(), 0, 'zwei Finger', 0.1);
  q.ziehe(-28, { los: false });
  nah(q.grad(), -28, 'unter dem Finger', 0.1);
  q.finger('pointercancel', 0);
  q.laufe(1);
  nah(q.grad(), 0, 'Abbruch', 0.1);
});
test('Hält ein Finger den Schwung nur an, geht die Sicht danach dorthin, wohin er lief, nicht gegen den Wisch zurück; zieht er, gilt sein Zug', () => {
  const angehalten = () => { // rascher Wisch um 40 Grad: Der Schwung läuft zur 90
    const s = spiel();
    s.ziehe(40, { schnell: true });
    s.laufe(0.05);
    s.log.length = 0;
    s.finger('pointerdown', 0);
    assert.ok(!s.laeuft() && s.grad() > 20 && s.grad() < 40, `angehalten bei ${s.grad()} Grad, näher an 0`);
    return s;
  };
  for (const [wie, los] of [['kurz', (s) => s.finger('pointerup', 0)], ['Abbruch', (s) => s.finger('pointercancel', 0)],
    ['lange', (s) => { const bei = s.grad(); s.laufe(0.6); nah(s.grad(), bei, 'unter dem Finger steht sie', 1e-9); s.fitCameraDistance(); assert.ok(s.da(), '«Sicht zurück» bleibt'); s.finger('pointerup', 0); }],
    ['zweiter Finger', (s) => { s.finger('pointerdown', 100, 0, 2); s.finger('pointermove', 160, 0, 2); s.finger('pointerup', 160, 0, 2); s.finger('pointerup', 0); }]]) {
    const s = angehalten();
    los(s);
    assert.ok(s.da(), `${wie}: «Sicht zurück» bleibt`);
    let vor = s.grad();
    for (let i = 0; i < 90; i++) { s.laufe(1 / 60); assert.ok(s.grad() >= vor - 1e-9, `${wie}: dreht zurück`); vor = s.grad(); }
    nah(vor, 90, wie, 0.05);
    assert.deepEqual(s.log, [], `${wie}: kein Tipp`);
    s.finger('pointerdown', 0);
    s.finger('pointerup', 0);
    s.laufe(1);
    nah(s.grad(), 90, 'ein Tipp danach dreht die Sicht nicht', 0.05);
  }
  const frueh = spiel(); // sehr rascher Wisch, gleich danach aufgesetzt: Das Bild ist noch nahe der 0
  frueh.finger('pointerdown', 0);
  for (const x of [-70, -150]) { frueh.laufe(1 / 60); frueh.finger('pointermove', x); }
  frueh.finger('pointerup', -150);
  frueh.laufe(1 / 60);
  frueh.finger('pointerdown', 0);
  assert.ok(!frueh.laeuft() && frueh.grad() > 2 && frueh.grad() < 12, `angehalten bei ${frueh.grad()} Grad`);
  frueh.finger('pointerup', 0);
  const steht = frueh.grad();
  frueh.updateCamera(0, 1e-3);
  assert.ok(frueh.grad() >= steht, 'früh: setzt dort an, wo das Bild steht');
  for (let vor = frueh.grad(), i = 0; i < 90; i++) { frueh.laufe(1 / 60); assert.ok(frueh.grad() >= vor - 1e-9, 'früh: dreht zurück'); vor = frueh.grad(); }
  nah(frueh.grad(), 90, 'früh', 0.05);
  const zurueck = angehalten();
  zurueck.finger('pointermove', 60); // gegen den Wisch, rund 14 Grad
  zurueck.laufe(0.5);
  zurueck.finger('pointerup', 60);
  zurueck.laufe(1);
  nah(zurueck.grad(), 0, 'zurückgezogen', 0.05);
  const neu = angehalten(); // neues Brett, während der Finger liegt
  neu.cameraGoHome();
  neu.laufe(2);
  neu.finger('pointerup', 0);
  neu.laufe(1);
  nah(neu.grad(), 0, 'neues Brett', 0.05);
});
test('Der Schwung zur Vierteldrehung schwingt nicht über und springt am Ende nicht', () => {
  for (const zug of [30, 40, -30]) {
    const s = spiel(), ziel = Math.sign(zug) * 90;
    s.ziehe(zug, { schnell: true });
    let vor = s.grad();
    for (let i = 0; i < 120; i++) {
      s.laufe(1 / 60);
      const g = s.grad();
      assert.ok((g - vor) * Math.sign(zug) > -1e-9 && Math.abs(g) < 90 + 1e-6, `Zug ${zug}: Bild ${i} von ${vor} nach ${g}`);
      vor = g;
    }
    nah(vor, ziel, 'steht', 0.05);
  }
});
test('Der Rückflug mitten im Gleiten dreht kaum noch weiter; gleitet sie schon zur Ausgangsansicht, stockt nichts', () => {
  const s = spiel();
  s.ziehe(53);
  s.laufe(5 / 60);
  const vorher = s.grad();
  s.laufe(1 / 60);
  const bei = s.grad();
  s.cameraGoHome();
  let weit = bei, vor = bei, tempo = bei - vorher;
  for (let i = 0; i < 120; i++) {
    s.laufe(1 / 60);
    assert.ok(Math.abs(s.grad() - vor - tempo) < 0.8, `Ruck in Bild ${i}: ${tempo}, dann ${s.grad() - vor} Grad je Bild`);
    [vor, tempo] = [s.grad(), s.grad() - vor];
    weit = Math.max(weit, vor);
  }
  assert.ok(bei > 60 && weit < 81, `bei ${bei} Grad, dann bis ${weit}`); // bis zum Ziel des Gleitens wären es 86
  nah(s.grad(), 0, 'zurück', 0.01);
  const [heim, nur] = [spiel(), spiel()];
  for (const q of [heim, nur]) { q.ziehe(40); q.laufe(0.1); }
  heim.cameraGoHome();
  for (let i = 0; i < 60; i++) { for (const q of [heim, nur]) q.laufe(1 / 60); assert.equal(heim.grad(), nur.grad(), `Bild ${i}`); }
});
test('«Sicht zurück» nur, wo die Sicht verdreht stehen bliebe (andere Vierteldrehung, Neigung)', () => {
  const s = spiel();
  s.ziehe(40, { los: false });
  assert.ok(!s.da(), 'bei 40 Grad: Sie gleitet zurück');
  s.finger('pointerup', 0);
  s.laufe(1);
  assert.ok(!s.da(), 'zurück bei 0');
  s.ziehe(50, { los: false });
  assert.ok(s.da(), 'über 45 Grad schon beim Ziehen');
  s.finger('pointerup', 0);
  s.laufe(1);
  assert.ok(s.da(), 'steht bei 90');
  s.teile['btn-sicht'].click();
  s.laufe(2);
  nah(s.grad(), 0, 'zurück', 0.01);
  assert.ok(!s.da());
  s.finger('pointerdown', 0, 0);
  s.finger('pointermove', 0, -11);
  s.laufe(0.1);
  s.finger('pointermove', 0, -60);
  s.laufe(0.5);
  s.finger('pointerup', 0, -60);
  s.laufe(1);
  assert.ok(s.cameraRig.userPhi > 0.2, 'die Neigung bleibt frei');
  assert.ok(s.da(), 'geneigt');
});
test('«Weniger Bewegung»: ohne Gleiten, die Sicht steht sofort gerade, auch innerhalb von 12 Grad und aus dem Zug heraus', () => {
  const s = spiel({ still: true });
  for (const zug of [40, 10]) { s.ziehe(zug); assert.equal(s.grad(), 0, `aus ${zug} Grad`); }
  s.ziehe(60, { schnell: true });
  assert.ok(!s.laeuft());
  nah(s.grad(), 90, 'auch aus dem Zug heraus', 1e-9);
});
test('Über die Naht bei 180 Grad läuft der Schwung auf dem kürzesten Weg an seine Vierteldrehung, ohne ganze Runde', () => {
  for (const [ab, zug, ziel] of [[112, 66, -90], [-112, -66, 90]]) {
    const s = spiel();
    s.cameraRig.goalTheta = s.cameraRig.userTheta = ab * GRAD;
    s.ziehe(zug, { schnell: true }); // losgelassen bei 178 Grad, liefe frei bis rund 237: Ziel 270, über die Naht also −90
    assert.ok(s.laeuft() && Math.abs(s.grad()) < 180, `losgelassen vor der Naht (${s.grad().toFixed(0)} Grad)`);
    let vor = s.grad(), weg = 0;
    for (let i = 0; i < 180; i++) { s.laufe(1 / 60); weg += Math.abs((s.grad() - vor + 540) % 360 - 180); vor = s.grad(); }
    nah(s.grad(), ziel, `aus ${ab} Grad`, 0.05);
    assert.ok(weg < 150, `${weg.toFixed(0)} Grad Weg nach dem Loslassen`); // das Bild hängt dem Finger beim Loslassen rund 30 Grad nach
    assert.ok(Math.abs(s.cameraRig.goalTheta) <= Math.PI + 1e-9, 'das Ziel bleibt in −180 … 180 Grad');
  }
});
test('Neues Brett unter dem ruhenden Finger: Lässt er im Rückflug los, fliegt die Sicht ungestört heim (kein Gleiten dazwischen)', () => {
  const [los, haelt] = [spiel(), spiel()];
  for (const q of [los, haelt]) { q.ziehe(50, { los: false }); q.cameraGoHome(); q.laufe(0.2); }
  assert.ok(los.grad() > 40, `noch unterwegs, ${los.grad().toFixed(1)} Grad`);
  los.finger('pointerup', 0);
  for (let i = 0; i < 120; i++) { for (const q of [los, haelt]) q.laufe(1 / 60); assert.equal(los.grad(), haelt.grad(), `Bild ${i}`); }
  nah(los.grad(), 0, 'daheim', 0.05);
  assert.ok(!los.da());
});
test('Neues Brett unter dem Finger: Zieht er weiter, gilt sein Zug, der Rückflug bricht ab', () => {
  const s = spiel(), px = (grad) => -grad * GRAD / (2.4 / 600);
  s.ziehe(50, { los: false });
  s.cameraGoHome();
  s.laufe(0.1);
  assert.ok(s.cameraRig.homing, 'sie fliegt heim');
  s.finger('pointermove', px(60));
  assert.equal(s.cameraRig.homing, null);
  s.laufe(1);
  assert.ok(s.grad() > 5, `sie bleibt beim Finger (${s.grad().toFixed(1)} Grad)`);
  s.finger('pointerup', px(60));
  s.laufe(1);
  assert.equal(Math.abs(Math.round(s.grad() / 90) * 90 - s.grad()) < 0.05, true, 'losgelassen steht sie gerade');
});
test('Neues Brett im Wisch: Kommt es zwischen der letzten Bewegung und dem Loslassen, gewinnt der Rückflug; ein Aufsetzen dabei und ein Tipp danach drehen die Sicht nicht', () => {
  for (const ab of [0, 30, -100]) {
    const s = spiel();
    s.cameraRig.goalTheta = s.cameraRig.userTheta = ab * GRAD;
    s.finger('pointerdown', 0);
    for (const x of [-40, -80, -120, -160, -200, -240]) { s.laufe(1 / 60); s.finger('pointermove', x); }
    s.cameraGoHome(); // das neue Brett, bevor der Finger loslässt
    s.finger('pointerup', -240);
    assert.ok(!s.laeuft(), 'kein Schwung neben dem Rückflug');
    s.laufe(0.2);
    s.finger('pointerdown', 0); // setzt im Rückflug auf und lässt wieder los
    s.laufe(1 / 60);
    s.finger('pointerup', 0);
    s.laufe(3);
    nah(s.grad(), 0, `aus ${ab} Grad: Das neue Brett steht gerade`, 0.05);
    assert.ok(!s.da(), 'kein «Sicht zurück»');
    assert.deepEqual(tippe(s), TIPP);
    s.laufe(1);
    nah(s.grad(), 0, 'ein Tipp danach dreht die Sicht nicht', 0.05);
  }
});
