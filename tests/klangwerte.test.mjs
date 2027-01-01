// Töne der Feier und des Levelwechsels (Tickets 22 und 27 von .scratch/aussehen/): die Werte in src/klangwerte.js (Stimmung,
// Pegel), die Zeiten der Ticks über alle Level, und was src/seite/ton.js und die Feier an Knoten bauen (mit einem Kontext,
// der nur mitschreibt; die Methoden kommen aus dem Quelltext). Wie etwas klingt, prüft kein Test.
// Läuft in Node ohne Browser: node tests/klangwerte.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HALL_SECONDS, hallImpulse } from '../src/hall.js';
import * as W from '../src/klangwerte.js';
import { loesungsplan } from '../src/loesungsplan.js';
import { createBoard, LEVELS } from '../src/logik.js';
import { aufbauplan, abbauplan, NAHT, ROLLEN, SCHEITEL } from '../src/wechselplan.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const { STERN_HZ, WECHSELTON } = W, TICKS = WECHSELTON.ticks;
const lies = (pfad) => readFileSync(new URL(`../${pfad}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
// die Himmel der sechs Welten und des Dorfs
const HIMMEL = [...lies('src/seite/geschichte/daten.js').matchAll(/\bsky: '(\w+)'/g)].map((m) => m[1]);
// A-Dur: A H Cis D E Fis Gis (Halbtöne über A), höchstens 5 Hundertstel daneben
const inADur = (hz) => {
  const ton = 12 * Math.log2(hz / 440), halb = Math.round(ton);
  return Math.abs(ton - halb) < 0.05 && [0, 2, 4, 5, 7, 9, 11].includes(((halb % 12) + 12) % 12);
};
const el = (type, x, z) => ({ type, x, z });
const FLACH = LEVELS.filter((l) => l.dim !== 3).map((l) => [l.name, createBoard(l).elements]);

console.log('Werte');
test('Kein Ton unter 400 Hz, alle in A-Dur', () => {
  const toene = [...STERN_HZ, ...TICKS.hz, ...WECHSELTON.abbau.toene.map(([, hz]) => hz)];
  assert.equal(toene.length, 15);
  for (const hz of toene) assert.ok(hz >= 400 && inADur(hz), `Ton ${hz} Hz`);
  assert.ok(!inADur(466.16) && !inADur(450), 'Gegenprobe: B und ein verstimmtes A');
});
test('Pegel und Abklingen von Tick und Abbauton', () => {
  assert.ok([TICKS.pegel, TICKS.kristall, WECHSELTON.abbau.glocke.gain].every((g) => g > 0 && g <= 0.016));
  assert.deepEqual([TICKS.glocke, WECHSELTON.abbau.glocke], [{ attack: 0.002, decay: 0.09, wet: 0.3 }, { gain: 0.012, attack: 0.002, decay: 0.14, wet: 0.4 }]);
});

console.log('Ticks');
test('Je Rolle auf dem Brett ein Tick, wenn ihr erstes Element am Scheitel ist; eine fehlende gibt keinen', () => {
  const voll = ROLLEN.map(([type]) => el(type, 3, 3)), alle = W.tickzeiten(aufbauplan(voll));
  assert.deepEqual(alle.map((t) => t.rolle), [0, 1, 2, 3, 4, 5]);
  alle.forEach((t, i) => assert.ok(Math.abs(t.zeit - (i * 0.06 + SCHEITEL * 0.45)) < 1e-9 && t.zeit === t.moment, `${i}: ${t.zeit}`));
  assert.deepEqual(alle.map((t) => t.hz), STERN_HZ.map((hz) => hz * 2));
  const ohne = W.tickzeiten(aufbauplan(voll.filter((e) => !ROLLEN[2].includes(e.type) && !ROLLEN[4].includes(e.type))));
  assert.deepEqual(ohne.map((t) => [t.rolle, t.hz]), [0, 1, 3, 5].map((r) => [r, STERN_HZ[r] * 2]));
  assert.deepEqual(W.tickzeiten(aufbauplan([])), []);
});
test('Kommt eine spätere Rolle früher, steigen die Töne trotzdem; der Kristall behält seinen Pegel', () => {
  const t = W.tickzeiten(aufbauplan([el('source', 6, 6), el('mirror', 5, 5), el('target', 0, 0)]));
  assert.deepEqual(t.map((x) => x.rolle), [5, 0, 1]);
  assert.deepEqual(t.map((x) => x.hz), [880, STERN_HZ[1] * 2, 1760]);
  assert.deepEqual(t.map((x) => x.pegel), [0.016, 0.012, 0.012]);
});
test('Alle flachen Level: höchstens sechs, steigend, mindestens 0,04 s auseinander, nie vor dem sichtbaren Moment', () => {
  let weit = 0;
  for (const [name, elemente] of FLACH) {
    const plan = aufbauplan(elemente), t = W.tickzeiten(plan);
    const rollen = ROLLEN.filter((arten) => elemente.some((e) => arten.includes(e.type)));
    assert.ok(t.length === rollen.length && t.length <= 6, `${name}: ${t.length}`);
    for (const x of t) {
      const erstes = Math.min(...elemente.filter((e) => ROLLEN[x.rolle].includes(e.type)).map((e) => plan.verzug.get(e))) + SCHEITEL * plan.je;
      assert.ok(Math.abs(x.moment - erstes) < 1e-9 && x.zeit >= x.moment, name);
      assert.equal(x.pegel, x.rolle === ROLLEN.length - 1 ? 0.016 : 0.012, name);
      weit = Math.max(weit, x.zeit - x.moment);
    }
    for (let i = 1; i < t.length; i++) assert.ok(t[i].zeit - t[i - 1].zeit >= 0.04 - 1e-9 && t[i].hz > t[i - 1].hz, `${name}: Tick ${i + 1}`);
  }
  assert.ok(weit < 0.08, `verschoben um ${weit.toFixed(3)} s`);
});
test('Der letzte Abbauton beginnt in jedem Level vor dem ersten Tick', () => {
  const { toene } = WECHSELTON.abbau, letzter = Math.max(...toene.map(([t]) => t));
  assert.equal(letzter, 0.26);
  const abbau = Math.min(...FLACH.flatMap(([, e]) => [abbauplan(e, true).dauer, abbauplan(e, false).dauer]).map((dauer) => dauer - NAHT.vorsprung));
  const tick = Math.min(...FLACH.map(([, e]) => W.tickzeiten(aufbauplan(e))[0].zeit));
  assert.ok(abbau + tick > letzter + 0.1, `${(abbau + tick).toFixed(3)} s`);
  assert.ok(toene[0][0] === 0.06 && toene.every(([t, hz], i) => !i || (t > toene[i - 1][0] && hz < toene[i - 1][1])), 'absteigend');
});

console.log('Knoten (src/seite/ton.js)');
/** Ein Kontext, der mitschreibt: knoten [{ art, werte, nach: [Ziele] }]. Rauschen und Filter kann er, damit auffällt, wer sie baut. */
function kontext(rate = 48000) {
  const knoten = [], param = (wert) => ({ value: wert, verlauf: [], setValueAtTime(...x) { this.verlauf.push(['fest', ...x]); },
    linearRampToValueAtTime(...x) { this.verlauf.push(['gerade', ...x]); }, exponentialRampToValueAtTime(...x) { assert.ok(x[0] > 0, 'Ausklang auf 0'); this.verlauf.push(['ausklang', ...x]); },
    setTargetAtTime(...x) { this.verlauf.push(['hin', ...x]); } });
  const neu = (art, mehr = {}) => () => {
    const k = { art, nach: [], connect(z) { this.nach.push(z); return z; }, disconnect() { this.nach = []; }, ...Object.fromEntries(Object.entries(mehr).map(([n, w]) => [n, w === null ? null : param(w)])) };
    if (/Oscillator|Buffer/.test(art)) Object.assign(k, { start(t) { this.von = t; }, stop(t) { this.bis = t; } });
    knoten.push(k);
    return k;
  };
  return { knoten, currentTime: 0, sampleRate: rate, state: 'running', destination: { art: 'Ausgang' }, suspend() {}, resume() {},
    createGain: neu('Gain', { gain: 1 }), createOscillator: neu('Oscillator', { frequency: 440 }), createBufferSource: neu('BufferSource'),
    createBiquadFilter: neu('BiquadFilter', { frequency: 350, Q: 1 }), createConvolver: neu('Convolver'),
    createDynamicsCompressor: neu('DynamicsCompressor', { threshold: -24, ratio: 12 }),
    createBuffer: (n, laenge) => { const d = Array.from({ length: n }, () => new Float32Array(laenge)); return { getChannelData: (i) => d[i] }; } };
}
/** audio aus dem Quelltext von ton.js, mit Attrappen für das Spiel; geweckt, sein Kontext in ctx. */
function ton({ stumm = false } = {}) {
  const ctx = kontext(), uhren = [], bilder = [];
  const code = lies('src/seite/ton.js').replace(/^import [^;]*;.*$/gm, '').replace(/^export .*$/m, '').replaceAll('import.meta.url', "'file:///'");
  assert.ok(!/^import/m.test(code));
  const umwelt = { ...W, HALL_SECONDS, hallImpulse, ruhe: {}, flow: { state: 'intro' }, ui: { intro: { classList: { contains: () => false } } },
    wagen: { polarstern: 7 }, einstellungen: { stumm: () => stumm, setStumm() {} }, alsGlobal() {}, navigator: {},
    window: { AudioContext: function () { return ctx; }, requestIdleCallback() {} }, requestIdleCallback() {}, Worker: class { postMessage() {} },
    document: { hidden: false, addEventListener() {} }, requestAnimationFrame: (f) => bilder.push(f), setTimeout: (f, ms) => { uhren.push([f, ms]); return uhren.length; }, clearTimeout() {} };
  const audio = new Function(...Object.keys(umwelt), `${code}\nreturn audio;`)(...Object.values(umwelt));
  audio.unlock();
  bilder.length = 0; // das Vorbereiten im Leerlauf ist mit unlock schon geschehen
  /** Das nächste Bild */
  const bild = () => { for (const f of bilder.splice(0)) f(); };
  /** Knoten, die tun() baut */
  const baut = (tun) => { const n = ctx.knoten.length; tun(); return ctx.knoten.slice(n); };
  return { audio, ctx, baut, uhren, bilder, bild };
}
const arten = (l) => l.map((k) => k.art);
const KETTE = ['DynamicsCompressor', 'Gain', 'Gain', 'Convolver', 'Gain'];
const BRETT = aufbauplan(ROLLEN.map(([type], i) => el(type, i, 1)));

test('Vorbereiten: nur die Kette, auch mit «Ton aus»', () => {
  for (const stumm of [false, true]) {
    const { audio, ctx } = ton({ stumm });
    assert.deepEqual(arten(ctx.knoten), KETTE);
    assert.deepEqual([audio.gespielt, audio.muted], [{}, stumm]);
  }
});
test('Stumm: kein Knoten, kein Zähler; «Ton aus» blendet den Ausgang für alle aus', () => {
  const { audio, baut, bild } = ton({ stumm: true });
  const tun = () => { audio.hit(1); audio.chord([1, 4]); audio.abbau(true); audio.aufbau(BRETT, 0); bild(); };
  assert.deepEqual([baut(tun), audio.gespielt], [[], {}]);
  audio.setMuted(false);
  assert.equal(baut(tun).length, 76, 'ein Ziel 8, Akkord 30, Wechsel 38');
  audio.setMuted(true);
  assert.deepEqual(audio.master.gain.verlauf.at(-1).slice(0, 2), ['hin', 0]);
  assert.deepEqual(baut(tun), []);
});
/** Eine Funktion oder Methode aus levelfluss.js (oder dem Teil text davon) als Text, bis zu ihrer schliessenden Klammer auf derselben Einrückung */
const levelfluss = lies('src/seite/levelfluss.js');
const stueck = (anfang, text = levelfluss) => {
  const [, rand] = text.match(new RegExp(`^( *)${anfang.replace(/[()]/g, '\\$&')}`, 'm')) ?? assert.fail(`${anfang} nicht gefunden`);
  const ab = text.slice(text.search(new RegExp(`^${rand}${anfang.replace(/[()]/g, '\\$&')}`, 'm')));
  return ab.slice(0, ab.search(new RegExp(`^${rand}\\}`, 'm')) + rand.length + 1);
};
/** Alles, was die Funktionen sonst noch nennen: lässt sich rufen, lesen und setzen und tut nichts (als Zahl 0) */
const egal = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : egal()),
  apply: egal, set: () => true });
/** Code aus levelfluss.js mit diesen Namen; was fehlt, ist egal */
const mit = (namen, code) => new Function('umwelt', `with (umwelt) { ${code} }`)(new Proxy(namen, { has: (_, k) => typeof k === 'string' && !(k in globalThis && !(k in namen)),
  get: (o, k) => (k === Symbol.unscopables ? undefined : k in o ? o[k] : egal()) }));
const ziel = (color) => ({ userData: { gem: egal(), element: { ...el('target', 3, 3), color }, arrivals: [{ worldDist: 4 }] } });

/** Die Feier selbst: ihre Methoden als Text, die Bilder dazu sind egal */
const FEIER = `{ rain: egal, shell: egal, raumkreis: egal, ende() { this.active = false; }, ${['start(targets) {', 'cancel() {', 'vorspiel() {', 'antwort(s) {', 'update(dt, t) {']
  .map((m) => stueck(m, levelfluss.slice(levelfluss.indexOf('const celebration = {')))).join(', ')} }`;
/** Knoten zum Vergleichen: Art, Werte, Zeiten und wohin sie führen (Platz in der Liste, trockener Weg oder Hall) */
const abdruck = (knoten, audio) => knoten.map(({ art, von, bis, gain, frequency, nach }) => ({ art, von, bis,
  ...Object.fromEntries(Object.entries({ gain, frequency }).filter(([, p]) => p).map(([n, p]) => [n, [p.value, p.verlauf]])),
  nach: nach.map((z) => (z === audio.dry ? 'trocken' : z === audio.wet ? 'Hall' : knoten.indexOf(z))) }));

test('Feier (celebration): nur die Töne der Ziele und der Akkord, in jeder Welt, im Dorf und im Würfel, über ihren Ausgang', () => {
  assert.deepEqual([HIMMEL.length, new Set(HIMMEL).size, HIMMEL.includes('village')], [7, 7, true]);
  const farben = [1, 4], faelle = { flach: {}, 'weniger Bewegung': { ruhig: true }, Würfel: { wuerfel: 3 } };
  for (const himmel of HIMMEL) for (const [fall, { ruhig = false, wuerfel = 0 }] of Object.entries(faelle)) {
    const wo = `${himmel}, ${fall}`, plan = loesungsplan([4, 6], 9, { ruhig }), { audio, ctx, baut } = ton();
    const feier = mit({ audio, cubeView: { size: wuerfel, glow() {} }, loesungsplan: () => plan, skyTheme: { current: himmel },
      CELEBRATE: { step: 0.2, chordPause: 0.12, panelDelay: 1.2, shockSpeed: 4, shockReach: 5 }, LOESUNG: { einatmen: 0.25 } }, `return ${FEIER};`);
    const neu = baut(() => feier.start(farben.map(ziel))), aus = feier.sound;
    assert.deepEqual([...new Set(arten(neu))].sort(), ['Gain', 'Oscillator'], `${wo}: weder Rauschen noch Filter`);
    assert.equal(arten(neu).filter((a) => a === 'Oscillator').length, 2 * 3 + 2 * 4 + 2, `${wo}: je Ziel drei Teiltöne, im Akkord je Farbe vier und das tiefe A mit zwei`);
    // dieselben Töne einzeln gebaut: gleich viele Knoten, zur selben Zeit, gleich laut
    const einzeln = ton(), soll = einzeln.baut(() => {
      const out = einzeln.audio.bus();
      farben.forEach((farbe, i) => einzeln.audio.hit(farbe, wuerfel ? i * 0.2 : plan.antworten[i].ton, { octave: 2, gain: 0.04, out }));
      einzeln.audio.chord(farben, wuerfel ? 0.2 + 0.12 : plan.akkord, out);
    });
    assert.deepEqual(abdruck(neu, audio), abdruck(soll, einzeln.audio), `${wo}: genau die Töne der Ziele und der Akkord`);
    // auch während sie läuft, über den Akkord hinaus, kommt nichts dazu
    assert.deepEqual(baut(() => { for (let i = 0; i < 12; i++) feier.update(0.1, 0); }), [], `${wo}: beim Laufen`);
    assert.deepEqual([feier.chordDone, feier.active, audio.gespielt], [true, true, {}], wo);
    // Abbruch (wieder verdreht, «Weiter», Neustart): Alles, was die Feier baut, hängt an ihrem Ausgang, und der blendet aus
    const enden = new Set(neu.flatMap((k) => k.nach).filter((z) => !neu.includes(z)));
    assert.deepEqual([...enden].sort(), [audio.dry, audio.wet].sort());
    assert.deepEqual(neu.filter((k) => k.nach.includes(audio.dry) || k.nach.includes(audio.wet)), [aus.dry, aus.wet]);
    ctx.currentTime = 0.9;
    feier.cancel();
    assert.deepEqual([aus.dry, aus.wet].map((g) => g.gain.verlauf.at(-1)), [['hin', 0, 0.9, 0.05], ['hin', 0, 0.9, 0.05]], wo);
    assert.equal(feier.sound, null);
  }
});
test('Levelwechsel: Abschied bei «Weiter», keiner beim Neustart; Ticks nach dem Zeitplan; in der Geschichte und im Würfel nichts', () => {
  const lauf = ({ index = 4, holdEnter = false, dim, rollen = true, }) => {
    const rufe = [], brett = { elements: ROLLEN.map(([type], i) => el(type, i, 1)), dim }, flow = { state: 'play', t: 0, reste: new Map(), plan: null };
    const namen = { audio: { abbau: (x) => rufe.push(['abbau', !!x]), aufbau: (...x) => rufe.push(['aufbau', ...x]) }, flow, LEVELS: Array(9).fill({ dim }), story: { holdEnter },
      game: { board: brett, levelIndex: 3, objects: new Map() }, abbauplan, aufbauplan, mitPlan: (b) => b.dim !== 3, NAHT,
      loadLevel: (_, tun) => tun(brett), wenigerBewegung: () => false };
    mit(namen, `${stueck('function changeLevel(index) {')}\nchangeLevel(${index});`);
    const plan = flow.plan;
    mit(namen, `${stueck('function enterLevel(')}\nenterLevel(${index}, ${rollen && !!plan});`);
    return { rufe, flow };
  };
  const { rufe, flow } = lauf({});
  assert.deepEqual(rufe, [['abbau', true], ['aufbau', flow.plan, NAHT.vorsprung]], '«Weiter»');
  assert.ok(flow.plan.steht.size === 6);
  assert.deepEqual(lauf({ index: 3 }).rufe.map(([was, x]) => [was, was === 'abbau' ? x : !!x]), [['abbau', false], ['aufbau', true]], 'Neustart');
  assert.deepEqual(lauf({ holdEnter: true }).rufe, [['abbau', false]], 'Geschichte');
  assert.deepEqual(lauf({ dim: 3 }).rufe, [['abbau', false]], 'Würfel');
});
test('Wechsel: Abschied nur bei «Weiter», je Rolle ein Tick, zur rechten Zeit', () => {
  const lauf = (weiter) => { const t = ton(); t.neu = t.baut(() => { t.audio.abbau(weiter); t.audio.aufbau(BRETT, 0.03); t.bild(); }); return t; };
  assert.deepEqual(lauf(true).audio.gespielt, { abbautoene: 1, ticks: 6 });
  assert.deepEqual(lauf(false).audio.gespielt, { ticks: 6 });
  const { audio, neu, baut } = lauf(true), hz = neu.filter((k) => k.art === 'Oscillator');
  assert.deepEqual(hz.map((o) => +o.frequency.value.toFixed(1)), [1318.5, 1108.7, 880, ...STERN_HZ.map((f) => +(f * 2).toFixed(1))]);
  assert.deepEqual(hz.slice(3).map((o) => +o.von.toFixed(4)), W.tickzeiten(BRETT).map((t) => +(t.zeit - 0.03).toFixed(4)), 'Vorsprung des Aufbaus abgezogen');
  assert.deepEqual(baut(() => audio.abbau(false)), [], 'Neustart ohne neue Töne');
});
test('Töne des Wechsels: alle über einen gemeinsamen Ausgang, den der nächste Wechsel ausblendet', () => {
  for (const weiter of [true, false]) {
    const { audio, baut, bild } = ton(), fall = weiter ? '«Weiter»' : 'Neustart';
    const neu = baut(() => { audio.abbau(weiter); audio.aufbau(BRETT, 0); bild(); }), bus = audio._wechsel;
    assert.deepEqual(neu.filter((k) => k.nach.includes(audio.dry) || k.nach.includes(audio.wet)), [bus.dry, bus.wet], `${fall}: ein Ausgang`);
    assert.ok(neu.some((k) => k.nach.includes(bus.wet)), `${fall}: Hall`);
    audio.abbau(false);
    assert.deepEqual([bus.dry, bus.wet].map((g) => g.gain.verlauf.at(-1).slice(0, 2)), [['hin', 0], ['hin', 0]], `${fall}: blendet aus`);
    assert.equal(audio._wechsel, null);
  }
});
test('Ticks: gebaut im nächsten Bild, zur selben Zeit wie ohne den Aufschub; nach einem neuen Wechsel nicht mehr', () => {
  const soll = W.tickzeiten(BRETT).map((t) => t.zeit), rund = (l) => l.map((x) => +x.toFixed(6));
  const quellen = (l) => l.filter((k) => 'von' in k).map((k) => k.von), start = () => { const t = ton(); t.ctx.currentTime = 3; t.sofort = t.baut(() => t.audio.aufbau(BRETT, 0.03)); return t; };
  const a = start();
  assert.deepEqual([arten(a.sofort), a.bilder.length], [['Gain', 'Gain'], 1], 'im Bild von enterLevel nur der Ausgang');
  a.ctx.currentTime = 3.05;
  assert.deepEqual(rund(quellen(a.baut(a.bild))), rund(soll.map((z) => 3 - 0.03 + z)));
  const spaet = start(); // das nächste Bild kommt erst nach dem dritten Tick: der Rest an seinem Platz, nichts gedrängt
  spaet.ctx.currentTime = 3 - 0.03 + soll[2] + 0.01;
  assert.deepEqual(rund(quellen(spaet.baut(spaet.bild))), rund(soll.slice(3).map((z) => 3 - 0.03 + z)), 'spätes Bild');
  for (const dazwischen of [(x) => x.abbau(false), (x) => x.setMuted(true)]) {
    const b = start();
    dazwischen(b.audio);
    assert.deepEqual([b.baut(b.bild), b.audio.gespielt], [[], {}]);
  }
});
