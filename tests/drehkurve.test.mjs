// Drehen mit Gewicht (src/drehkurve.js, src/drehwerte.js): Die Feder erreicht das Ziel bei 70 ms, steht bei 90 ms im
// Scheitel und ruht ab 340 ms genau auf dem Ziel, auch in Schritten von 50 ms; ein Folgeklick übernimmt Winkel und
// Geschwindigkeit; die Lichtakzente und der Füllring. Läuft in Node ohne Browser: node tests/drehkurve.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  akzentRast, akzentTakt, akzentWeiter, blitzHelle, drehKurve, drehLage, ringHelle, stossGroesse,
} from '../src/drehkurve.js';
import { DREHWERTE as W } from '../src/drehwerte.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const GRAD = Math.PI / 180, nah = (a, b, was = '', tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${was}: ${a} statt ${b}`);
const winkel = (k, t) => drehLage(k, t).winkel;

test('Einrasten bei 70 ms, Scheitel bei 90 ms um den festen Betrag über dem Ziel, für jeden Weg und beide Richtungen', () => {
  const ueber = W.ueberschwingen;
  assert.equal(ueber, 5);
  for (const schritte of [1, 2, 4, 7]) for (const r of [1, -1]) {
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
test('Ringblitz: gleich ganz hell, 120 ms lang', () => {
  assert.equal(blitzHelle(-0.001), 0);
  assert.equal(blitzHelle(0), 1);
  assert.ok(blitzHelle(0.119) > 0);
  assert.equal(blitzHelle(W.blitzDauer), 0);
});
test('Grössenstoss: gleich ganz, stossVoll lang, dann stetig fallend auf genau 1', () => {
  const ende = W.stossVoll + W.stossZurueck;
  assert.ok(Math.abs(stossGroesse(0) - W.stoss) < 1e-9 && Math.abs(stossGroesse(W.stossVoll) - W.stoss) < 1e-9);
  for (let t = 0.001; t < ende; t += 0.001) assert.ok(stossGroesse(t) <= stossGroesse(t - 0.001));
  assert.equal(stossGroesse(ende), 1);
  assert.equal(stossGroesse(1), 1);
});
test('Deckender Ring: voll, dann weich auf 0', () => {
  const form = { voll: 0.1, dauer: 0.5 };
  assert.deepEqual([0, 0.1, 0.5, 2].map((t) => ringHelle(t, form)), [1, 1, 0, 0]);
  assert.ok(Math.abs(ringHelle(0.3, form) - 0.5) < 1e-9);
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
test('«Nein» als Doppelschlag: im Takt des Wackelns, der erste kürzer und kleiner, zusammen 0,51 s', () => {
  const feld = readFileSync(new URL('../src/seite/brett/feld.js', import.meta.url), 'utf8');
  const [, dauer, schwingungen] = /WEIGERN = \{ dauer: ([\d.]+), winkel: [\d.]+, schwingungen: (\d+)/.exec(feld).map(Number);
  for (const [a, b] of [W.ringeNein, W.ringeNeinHell]) {
    assert.deepEqual([a.ab, a.von, a.bis, b.von, b.bis], [0, 0.5, 0.85, 0.5, 1.1]);
    nah(a.dauer, dauer / schwingungen, 'der erste läuft eine Schwingung lang');
    nah(b.ab, a.dauer, 'der zweite beginnt, wenn der erste aus ist');
    nah(b.ab + b.dauer, 0.51, 'Ende');
  }
  for (const f of W.ringeNeinHell) assert.deepEqual([f.voll, f.deckt], [0.08, 1.6]);
});
test('Aufsetzring: Die Hand zeigt ihn im Takt des echten (oberflaeche.css, Schleife 1,8 s ab 35 %)', () => {
  const stil = readFileSync(new URL('../src/stil/oberflaeche.css', import.meta.url), 'utf8');
  const bei = (s) => `${+(35 + s / 1.8 * 100).toFixed(1)}%`;
  const [ab, da, voll, dreht, weg] = [W.fuellringAb, W.fuellringAb + W.fuellringEin, 0.45 - W.fuellringZu, 0.45, 0.45 + W.fuellringAus].map(bei);
  const bilder = (name) => new RegExp(`@keyframes ${name} \\{([^@]*?\\})\\s*\\}`).exec(stil)[1].replace(/\s+/g, ' ').trim();
  assert.equal(bilder('fz-halten'), `0%, ${ab} { stroke-dashoffset: 100; opacity: 0; } ${da} { opacity: 1; } ${voll} { stroke-dashoffset: 0; } `
    + `${dreht} { stroke-dashoffset: 0; opacity: 1; } ${weg}, 100% { stroke-dashoffset: 0; opacity: 0; }`);
  assert.equal(bilder('fz-bahn'), `0%, 35% { opacity: 0; } ${bei(W.fuellringEin)}, ${dreht} { opacity: 0.4; } ${weg}, 100% { opacity: 0; }`);
});
/** Der Füllring des Spiels (halten in eingabe.js) mit Attrappen; an(hell): ein Finger setzt auf hellem oder dunklem Grund auf. Zurück die Klassen der Kreise in ihrer Reihenfolge und ob .hellgrund gilt. */
function setzeAuf(n3, hell) {
  const eingabe = readFileSync(new URL('../src/seite/eingabe.js', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  const a = eingabe.indexOf('\nconst halten = {'), b = eingabe.indexOf('\n};', a) + 3, zeiten = [];
  class Kreis { constructor() { this.klasse = ''; } setAttribute(n, w) { if (n === 'class') this.klasse = w; } cloneNode() { return new Kreis(); }
    animate(bilder, zeit) { const q = { cancel() {}, bilder, zeit, kreis: this }; zeiten.push(q); return q; } }
  const kinder = [new Kreis()], klassen = new Set();
  const kreis = { get firstElementChild() { return kinder[0]; }, append: (q) => kinder.push(q), prepend: (q) => kinder.unshift(q), setAttribute() {} };
  const svg = { firstElementChild: kreis, style: {}, classList: { toggle: (n, an) => (an ? klassen.add(n) : klassen.delete(n)) } };
  const halten = new Function('DREHWERTE', 'INPUT', 'nachlese3', 'hellerGrund', 'game', 'fuehrung', 'gedrueckt', 'document', `${eingabe.slice(a, b)}\nreturn halten;`)(W, { longPressMs: 450 },
    (n) => n === n3, () => hell, { objects: new Map([[1, { userData: { element: {} } }]]) }, { bild: null, bildpunkt: () => ({ x: 0, y: 0 }) }, () => true,
    { createElement: () => ({ firstElementChild: svg }), body: { insertBefore() {} }, getElementById: () => null });
  halten.baue();
  halten.an({ id: 1 });
  return { kreise: kinder.map((k) => k.klasse), hellgrund: klassen.has('hellgrund'), ring: halten.ring.klasse, zugleich: zeiten.filter((q) => q.kreis.klasse).every((q) => q.zeit.duration === W.fuellringEin * 1000 && q.startTime !== undefined) };
}
test('Aufsetzring auf hellem Grund (?n3=ring-hell): ein dunkler Begleitstrich unter ihm, mindestens 2,5 zu 1 gegen Sand; sonst nichts Neues', () => {
  assert.deepEqual(setzeAuf('ring-hell', true), { kreise: ['begleit', '', 'bahn'], hellgrund: true, ring: '', zugleich: true });
  assert.equal(setzeAuf('ring-hell', false).hellgrund, false, 'dunkler Grund');
  assert.deepEqual(setzeAuf('', true), { kreise: ['', 'bahn'], hellgrund: false, ring: '', zugleich: true });
  const stil = readFileSync(new URL('../src/stil/oberflaeche.css', import.meta.url), 'utf8');
  assert.match(stil, /\n\.n3-ring-hell #halten \.begleit \{ display: none; \}/);
  for (const z of stil.split(/\r?\n/)) if (/\.(begleit|hellgrund)\b.*\{/.test(z)) assert.ok(z.startsWith('.n3-ring-hell '), `nur mit dem Namen: ${z}`);
  const [r, g, b, breit, deckt] = /\n\.n3-ring-hell #halten\.hellgrund \.begleit \{ display: inline; stroke: rgb\((\d+), (\d+), (\d+)\); stroke-width: ([\d.]+); stroke-dasharray: none; opacity: ([\d.]+); \}/.exec(stil).slice(1).map(Number);
  const bahn = +/\n\.n3-ring-hell #halten\.hellgrund \.bahn \{ opacity: ([\d.]+); \}/.exec(stil)[1], fein = +/#halten \.bahn \{ stroke-width: ([\d.]+)/.exec(stil)[1];
  const hell = (c) => c.map((x) => x / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
  const auf = (grund, c, k) => grund.map((x, i) => x + (c[i] - x) * k), zu1 = (p, q) => { const [m, n] = [hell(p), hell(q)].sort((x, y) => y - x); return (m + 0.05) / (n + 0.05); };
  const SAND = [212, 162, 113], strich = auf(SAND, [r, g, b], deckt); // gemessen im Gutachten zu Welle 3
  assert.ok(zu1(auf(SAND, [255, 255, 255], 0.4), SAND) < 1.6, 'heute: 1,44 zu 1');
  assert.ok(zu1(strich, SAND) >= 2.5, `Begleitstrich gegen Sand ${zu1(strich, SAND)}`);
  assert.ok(zu1(auf(strich, [255, 255, 255], bahn), strich) >= 2.5, 'Bahn gegen den Begleitstrich');
  assert.ok((breit - fein) / 2 >= 1, 'je Seite mindestens 1 px');
  const voll = +/#halten circle \{[^}]*stroke-width: ([\d.]+)/.exec(stil)[1]; // mit 0,25 px je Seite gemessen nur 2,27 zu 1
  assert.ok((breit - voll) / 2 >= 0.7, 'auch neben dem gefüllten Ring bleibt der Strich zu sehen');
});
test('Füllring: nie bei einem Tipp bis 170 ms, vor der Schwelle des langen Drückens ganz eingeblendet und 50 ms voll', () => {
  const eingabe = readFileSync(new URL('../src/seite/eingabe.js', import.meta.url), 'utf8');
  const lang = +/longPressMs: (\d+)/.exec(eingabe)[1] / 1000;
  assert.equal(lang, 0.45);
  assert.ok(W.fuellringAb >= 0.18, `beginnt bei ${W.fuellringAb}`);
  assert.ok(W.fuellringEin > 0 && W.fuellringAb + W.fuellringEin < lang, `eingeblendet bei ${W.fuellringAb + W.fuellringEin}`);
  assert.ok(W.fuellringZu >= 0.05 && W.fuellringAb + W.fuellringEin < lang - W.fuellringZu, `voll bei ${lang - W.fuellringZu}`);
});
