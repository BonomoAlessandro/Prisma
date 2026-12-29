// Klänge der Welle 3 (Ticket 22 von .scratch/aussehen/, Schalter ?w3=toene): die Rezepte in src/klangwerte.js (Dauer, Bänder,
// Stimmung, Pegel, Ausgleich des Rauschens), die Zeiten der Ticks über alle Level, und was src/seite/ton.js daraus an
// Knoten baut (mit einem Kontext, der nur mitschreibt; die Methoden kommen aus dem Quelltext). Wie etwas klingt, prüft kein
// Test. Läuft in Node ohne Browser: node tests/klangwerte.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HALL_SECONDS, hallImpulse } from '../src/hall.js';
import * as W from '../src/klangwerte.js';
import { createBoard, LEVELS } from '../src/logik.js';
import { aufbauplan, abbauplan, NAHT, ROLLEN, SCHEITEL } from '../src/wechselplan.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const { KLAENGE, STERN_HZ, WECHSELTON } = W;
const lies = (pfad) => readFileSync(new URL(`../${pfad}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const HIMMEL = { 'klang-wald': 'forest', 'klang-meer': 'beach', 'klang-wueste': 'desert', 'klang-vulkan': 'volcano',
  'klang-planeten': 'solar', 'klang-sterne': 'milky', 'klang-dorf': 'village' };
const NAMEN = Object.keys(HIMMEL), TICKS = WECHSELTON.ticks;
// A-Dur: A H Cis D E Fis Gis (Halbtöne über A), höchstens 5 Hundertstel daneben
const inADur = (hz) => {
  const ton = 12 * Math.log2(hz / 440), halb = Math.round(ton);
  return Math.abs(ton - halb) < 0.05 && [0, 2, 4, 5, 7, 9, 11].includes(((halb % 12) + 12) % 12);
};
/** Anteil am Pegel einer Schicht zur Zeit t: steigend gerade, fallend wie ein Ausklang (wie audio._huelle). */
function anteil(verlauf, t) {
  const i = verlauf.findIndex(([z]) => z >= t);
  if (i < 0) return 0;
  if (!i) return verlauf[0][1];
  const [[t0, a], [t1, b]] = [verlauf[i - 1], verlauf[i]], k = (t - t0) / (t1 - t0);
  const [x, y] = [Math.max(a, W.LEISE), Math.max(b, W.LEISE)];
  return b > a ? x + (y - x) * k : x * (y / x) ** k;
}
/** Zeit, ab der ein Klang für immer 40 dB unter seiner Spitze ist (Rechnung an den Hüllkurven) */
function dauer({ schichten }) {
  const laut = (t) => Math.max(...schichten.map((s) => s.pegel * anteil(s.verlauf, t)));
  let spitze = 0, bis = 0;
  for (let t = 0; t <= 4; t += 0.001) spitze = Math.max(spitze, laut(t));
  for (let t = 0; t <= 4; t += 0.001) if (laut(t) > spitze / 100) bis = t;
  return bis;
}
const el = (type, x, z) => ({ type, x, z });
const FLACH = LEVELS.filter((l) => l.dim !== 3).map((l) => [l.name, createBoard(l).elements]);

console.log('Rezepte');
test('Jede Welt und das Dorf haben genau ein Rezept; die Namen decken sich mit welle3.js', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(KLAENGE).map(([n, k]) => [n, k.himmel])), HIMMEL);
  assert.deepEqual(W.STOFF_JE_HIMMEL, Object.fromEntries(Object.entries(HIMMEL).map(([n, h]) => [h, n])));
  const toene = lies('src/seite/welle3.js').match(/const TOENE = \[([^\]]*)\]/)[1].match(/'[^']+'/g).map((x) => x.slice(1, -1));
  assert.deepEqual([...NAMEN, 'ticks', 'ticks-trocken', 'abbautoene', 'abbautoene-tief', 'nein-schlag', 'landeton'].sort(), toene.sort());
  assert.deepEqual([...W.KLANGNAMEN, 'nein-schlag', 'landeton'].sort(), toene.sort());
});
test('Stoffklänge dauern 1,2 bis 2,0 s (bis 40 dB unter der Spitze), und danach läuft keine Quelle weiter', () => {
  for (const [name, k] of Object.entries(KLAENGE)) {
    const s = dauer(k), ende = Math.max(...k.schichten.map((x) => x.verlauf.at(-1)[0]));
    assert.ok(s >= 1.2 && s <= 2, `${name}: ${s.toFixed(3)} s`);
    assert.ok(ende <= 2 && k.schichten.every((x) => x.verlauf.at(-1)[1] === 0), `${name}: Ende ${ende} s`);
  }
});
test('Kein Band und kein Ton unter 400 Hz; alles Gestimmte liegt in A-Dur', () => {
  const baender = [...Object.values(KLAENGE).flatMap((k) => k.schichten), TICKS.trocken];
  for (const s of baender) for (const f of s.filter ?? []) {
    assert.ok(['bandpass', 'highpass'].includes(f.art), f.art);
    for (const [, hz] of f.hz) assert.ok(hz >= 400, `Band ${hz} Hz`);
  }
  const toene = [...Object.values(KLAENGE).flatMap((k) => k.schichten.filter((s) => !s.filter)).flatMap((s) => s.hz.map(([, hz]) => hz)),
    ...TICKS.hz, ...[...WECHSELTON.abbau.hoch, ...WECHSELTON.abbau.tief].map(([, hz]) => hz)];
  assert.ok(toene.length >= 20);
  for (const hz of toene) assert.ok(hz >= 400 && inADur(hz), `Ton ${hz} Hz`);
  assert.ok(!inADur(466.16) && !inADur(450), 'Gegenprobe: B und ein verstimmtes A');
});
test('Pegel: jede Schicht höchstens 0,035, die Zeiten jeder Hüllkurve steigen', () => {
  for (const [name, k] of Object.entries({ ...KLAENGE, trocken: { schichten: [TICKS.trocken] } })) {
    for (const s of k.schichten) {
      assert.ok(s.pegel > 0 && s.pegel <= 0.035 && s.verlauf.every(([, a]) => a >= 0 && a <= 1), `${name}: ${s.pegel}`);
      assert.ok(s.verlauf.every(([t], i) => !i || t > s.verlauf[i - 1][0]), `${name}: Zeiten`);
      const stufen = s.filter ? s.filter[0].hz : s.hz;
      assert.ok(stufen.every(([t], i) => !i || t > stufen[i - 1][0]), `${name}: Frequenzen`);
    }
  }
  assert.ok([TICKS.pegel, TICKS.kristall, WECHSELTON.abbau.glocke.gain].every((g) => g > 0 && g <= 0.016));
});
test('Das Band der Lichtwelle wandert, solange der Ring auf dem Brett ist: im Wald hinauf, am Meer hinunter', () => {
  const [wald, meer] = ['klang-wald', 'klang-meer'].map((n) => KLAENGE[n].schichten[0].filter[0].hz);
  assert.deepEqual([wald, meer], [[[0, 600], [0.7, 1600]], [[0, 2400], [1, 700]]]);
});
test('Güte der Bänder und Abklingen von Tick und Abbauton wie im Ticket', () => {
  assert.deepEqual(['klang-wald', 'klang-meer'].map((n) => KLAENGE[n].schichten[0].filter[0].guete), [1.2, 0.8]);
  assert.deepEqual([TICKS.glocke, WECHSELTON.abbau.glocke], [{ attack: 0.002, decay: 0.09, wet: 0.3 }, { gain: 0.012, attack: 0.002, decay: 0.14, wet: 0.4 }]);
  assert.deepEqual([TICKS.trocken.verlauf.at(-1)[0], TICKS.trocken.filter[0].guete], [0.006, 4]);
});

console.log('Rauschen');
/** Gefiltertes Rauschen nachgerechnet (Biquad wie in der Web Audio API, feste Frequenz): Effektivwert */
function effektivwert(filter, rate) {
  let w = W.rauschwerte(rate);
  for (const f of filter) {
    const o = 2 * Math.PI * f.hz[0][1] / rate, c = Math.cos(o), band = f.art === 'bandpass';
    const a = Math.sin(o) / (2 * (band ? f.guete : 10 ** (f.guete / 20))); // beim Hochpass ist die Güte in Dezibel
    const [b0, b1, b2] = band ? [a, 0, -a] : [(1 + c) / 2, -(1 + c), (1 + c) / 2];
    let [x1, x2, y1, y2] = [0, 0, 0, 0];
    w = w.map((x) => { const y = (b0 * x + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - a) * y2) / (1 + a); [x2, x1, y2, y1] = [x1, x, y1, y]; return y; });
  }
  return Math.sqrt(w.reduce((s, x) => s + x * x, 0) / w.length);
}
test('Ausgleich: gefiltertes Rauschen ist so stark wie ein Sinus derselben Amplitude, bei 44,1 und 48 kHz', () => {
  const faelle = [...Object.values(KLAENGE).flatMap((k) => k.schichten), TICKS.trocken].filter((s) => s.filter?.length === 1).map((s) => s.filter[0])
    .flatMap((f) => [...new Set([f.hz[0][1], f.hz.at(-1)[1]])].map((hz) => [{ ...f, hz: [[0, hz]] }]));
  for (const rate of [44100, 48000]) for (const filter of faelle) {
    const db = 20 * Math.log10(effektivwert(filter, rate) * W.rauschAusgleich(filter, rate) / Math.SQRT1_2);
    assert.ok(Math.abs(db) < 0.7, `${filter[0].art} ${filter[0].hz[0][1].toFixed(0)} Hz bei ${rate}: ${db.toFixed(2)} dB`);
  }
});
test('Rauschen: 2 s, jedes Mal dasselbe, zwischen −1 und 1, ohne Gleichanteil', () => {
  const w = W.rauschwerte(48000);
  assert.equal(w.length, 96000);
  assert.deepEqual(W.rauschwerte(48000).slice(0, 50), w.slice(0, 50));
  assert.ok(w.every((x) => Math.abs(x) <= 1) && Math.abs(w.reduce((s, x) => s + x, 0) / w.length) < 0.01);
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
test('Der letzte Abbauton beginnt in jedem Level vor dem ersten Tick, auch mit der Naht', () => {
  const letzter = Math.max(...[...WECHSELTON.abbau.hoch, ...WECHSELTON.abbau.tief].map(([t]) => t));
  assert.equal(letzter, 0.26);
  const abbau = Math.min(...FLACH.flatMap(([, e]) => [abbauplan(e).dauer, ...[true, false].map((anlauf) => abbauplan(e, { anlauf }).dauer - NAHT.vorsprung)]));
  const tick = Math.min(...FLACH.map(([, e]) => W.tickzeiten(aufbauplan(e))[0].zeit));
  assert.ok(abbau + tick > letzter + 0.1, `${(abbau + tick).toFixed(3)} s`);
  for (const [liste, erster] of [[WECHSELTON.abbau.hoch, 0.06], [WECHSELTON.abbau.tief, 0.12]]) {
    assert.ok(liste[0][0] === erster && liste.every(([t, hz], i) => !i || (t > liste[i - 1][0] && hz < liste[i - 1][1])), 'absteigend');
  }
});

console.log('Knoten (src/seite/ton.js)');
/** Ein Kontext, der mitschreibt: knoten [{ art, werte, nach: [Ziele] }] */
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
/** audio aus dem Quelltext von ton.js, mit Attrappen für das Spiel und diesen Schaltern; geweckt, sein Kontext in ctx. */
function ton(schalter = [], { stumm = false } = {}) {
  const ctx = kontext(), uhren = [], bilder = [];
  const code = lies('src/seite/ton.js').replace(/^import [^;]*;.*$/gm, '').replace(/^export .*$/m, '').replaceAll('import.meta.url', "'file:///'");
  assert.ok(!/^import/m.test(code));
  const umwelt = { ...W, HALL_SECONDS, hallImpulse, ruhe: {}, flow: { state: 'intro' }, ui: { intro: { classList: { contains: () => false } } },
    wagen: { polarstern: 7 }, einstellungen: { stumm: () => stumm, setStumm() {} }, alsGlobal() {}, navigator: {},
    welle3: (n) => schalter.includes(n),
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

test('Ohne Schalter: nur die Kette, kein Rauschen, und Lösen, «Weiter» und Neustart bauen keinen Knoten', () => {
  const { audio, ctx, baut, bilder } = ton();
  assert.deepEqual(arten(ctx.knoten), KETTE);
  assert.equal(audio._rauschen, null);
  const neu = baut(() => {
    for (const h of Object.values(HIMMEL)) audio.stoffklang(h, 0.7, audio);
    for (const weiter of [true, false]) { audio.abbau(weiter); audio.aufbau(BRETT, 0); }
  });
  assert.deepEqual([neu, bilder, audio.gespielt], [[], [], {}]);
});
test('Vorwärmen: mit einem genannten Klang entsteht beim Vorbereiten jede Bauform einmal, stumm und ungezählt', () => {
  const sinus = ['Oscillator', 'Gain', 'Gain'], rauschen = ['BufferSource', 'BiquadFilter', 'Gain', 'Gain'];
  for (const [namen, soll] of [[['klang-meer'], [...rauschen, ...sinus]], [['ticks-trocken'], [...rauschen, ...sinus]], [['klang-sterne'], sinus], [['abbautoene'], sinus],
    [['nein-schlag', 'landeton', 'naht'], null]]) for (const stumm of [false, true]) {
    const { audio, ctx } = ton(namen, { stumm }), [leiser, ...neu] = ctx.knoten.slice(KETTE.length);
    assert.deepEqual(arten(ctx.knoten.slice(0, KETTE.length)), KETTE);
    if (!soll) { assert.equal(leiser, undefined, namen.join()); continue; }
    assert.deepEqual([leiser.art, leiser.gain.value, leiser.gain.verlauf, leiser.nach], ['Gain', 0, [], [audio.dry]], namen.join());
    assert.deepEqual(arten(neu), soll, namen.join());
    assert.deepEqual(new Set(neu.flatMap((k) => k.nach).filter((z) => 'art' in z && !neu.includes(z))), new Set([leiser]), 'nur über den stummen Ausgang');
    assert.deepEqual([audio.gespielt, audio.muted], [{}, stumm]);
  }
});
test('Mit einem Schalter: nur sein Klang, höchstens 12 Knoten, alles über den Ausgang der Feier', () => {
  for (const name of NAMEN) {
    const { audio, baut } = ton([name]), aus = audio.bus();
    const neu = baut(() => { for (const h of Object.values(HIMMEL)) audio.stoffklang(h, 0.5, aus); });
    assert.deepEqual(audio.gespielt, { [name]: 1 }, name);
    assert.ok(neu.length >= 3 && neu.length <= 12, `${name}: ${neu.length} Knoten`);
    const ziele = new Set(neu.flatMap((k) => k.nach).filter((z) => !neu.includes(z)));
    assert.deepEqual([...ziele].filter((z) => z !== aus.dry && z !== aus.wet), [], `${name}: am Ausgang vorbei`);
    assert.ok(ziele.has(aus.dry) && ziele.has(aus.wet), name);
    for (const q of neu.filter((k) => 'von' in k)) assert.ok(q.von === 0.5 && q.bis > q.von && q.bis <= 2.5 + 1e-9, `${name}: ${q.von} bis ${q.bis}`);
    for (const k of neu.filter((x) => x.art === 'BufferSource')) assert.ok(k.buffer === audio._rauschen && k.buffer, name);
    // der höchste Punkt jeder Hüllkurve: der Pegel aus dem Rezept, beim Rauschen mal dem Ausgleich
    const huellen = neu.filter((k) => k.gain?.verlauf.length).map((k) => Math.max(...k.gain.verlauf.map((v) => v[1])));
    KLAENGE[name].schichten.forEach((s, i) => {
      const soll = s.pegel * Math.max(...s.verlauf.map(([, a]) => a)) * (s.filter ? W.rauschAusgleich(s.filter, 48000) : 1);
      assert.ok(Math.abs(huellen[i] / soll - 1) < 1e-9, `${name}, Schicht ${i + 1}: ${huellen[i]} statt ${soll}`);
    });
  }
});
test('Das Rauschen entsteht beim Vorbereiten, nur wenn ein genannter Klang es braucht', () => {
  for (const [namen, da] of [[['klang-meer'], true], [['ticks-trocken'], true], [['klang-sterne'], false], [['ticks', 'abbautoene'], false], [['naht'], false]]) {
    assert.equal(!!ton(namen).audio._rauschen, da, namen.join());
  }
});
test('Stumm: kein Knoten, kein Zähler; «Ton aus» blendet den Ausgang für alle aus', () => {
  const alle = [...NAMEN, 'ticks-trocken', 'abbautoene-tief'], { audio, baut, bild } = ton(alle, { stumm: true });
  const tun = () => { for (const h of Object.values(HIMMEL)) audio.stoffklang(h, 0, null); audio.abbau(true); audio.aufbau(BRETT, 0); bild(); };
  assert.deepEqual([baut(tun), audio.gespielt], [[], {}]);
  audio.setMuted(false);
  assert.ok(baut(tun).length > 40);
  audio.setMuted(true);
  assert.deepEqual(audio.master.gain.verlauf.at(-1).slice(0, 2), ['hin', 0]);
  assert.deepEqual(baut(tun), []);
});
/** Eine Funktion oder Methode aus levelfluss.js als Text, bis zu ihrer schliessenden Klammer auf derselben Einrückung */
const levelfluss = lies('src/seite/levelfluss.js');
const stueck = (anfang) => {
  const [, rand] = levelfluss.match(new RegExp(`^( *)${anfang.replace(/[()]/g, '\\$&')}`, 'm')) ?? assert.fail(`${anfang} nicht gefunden`);
  const ab = levelfluss.slice(levelfluss.search(new RegExp(`^${rand}${anfang.replace(/[()]/g, '\\$&')}`, 'm')));
  return ab.slice(0, ab.search(new RegExp(`^${rand}\\}`, 'm')) + rand.length + 1);
};
/** Alles, was die Funktionen sonst noch nennen: lässt sich rufen, lesen und setzen und tut nichts (als Zahl 0) */
const egal = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : egal()),
  apply: egal, set: () => true });
/** Code aus levelfluss.js mit diesen Namen; was fehlt, ist egal */
const mit = (namen, code) => new Function('umwelt', `with (umwelt) { ${code} }`)(new Proxy(namen, { has: (_, k) => typeof k === 'string' && !(k in globalThis && !(k in namen)),
  get: (o, k) => (k === Symbol.unscopables ? undefined : k in o ? o[k] : egal()) }));
const ziel = (color) => ({ userData: { element: { ...el('target', 3, 3), color }, arrivals: [{ worldDist: 4 }] } });

test('Feier (celebration): der Stoffklang der Welt einmal, mit dem Akkord, über ihren Ausgang; im Würfel keiner', () => {
  for (const wuerfel of [0, 3]) {
    const { audio, ctx, baut } = ton(['klang-meer']), rufe = [], echt = audio.stoffklang, plan = { antworten: [{ kristall: 0, zeit: 0.4, ton: 0.4, funken: 0 }], akkord: 0.52, tafel: 1.42, tempo: 9 };
    audio.stoffklang = function (...x) { rufe.push(x); echt.apply(this, x); };
    const feier = mit({ audio, cubeView: { size: wuerfel }, loesungsplan: () => plan, skyTheme: { current: 'beach' }, game: {}, CELEBRATE: { step: 0.2, chordPause: 0.12, panelDelay: 1.2 }, LOESUNG: { einatmen: 0.25 } },
      `return { rain: egal, ende() { this.active = false; }, ${stueck('start(targets) {')}, ${stueck('cancel() {')} };`.replace('egal', '{ stop() {} }'));
    const neu = baut(() => feier.start([ziel(1)])), aus = feier.sound;
    if (wuerfel) { assert.deepEqual([rufe, audio.gespielt], [[], {}]); continue; }
    assert.deepEqual(rufe.map(([h, wann, out]) => [h, wann, out === aus]), [['beach', plan.akkord, true]]);
    const quelle = neu.filter((k) => k.art === 'BufferSource');
    assert.deepEqual(quelle.map((q) => q.von), [plan.akkord]);
    // Abbruch (wieder verdreht, «Weiter», Neustart): Alles, was die Feier baut, hängt an ihrem Ausgang, und der blendet aus
    const enden = new Set(neu.flatMap((k) => k.nach).filter((z) => !neu.includes(z)));
    assert.deepEqual([...enden].sort(), [audio.dry, audio.wet].sort());
    assert.deepEqual(neu.filter((k) => k.nach.includes(audio.dry) || k.nach.includes(audio.wet)), [aus.dry, aus.wet]);
    ctx.currentTime = 0.9;
    feier.cancel();
    assert.deepEqual([aus.dry, aus.wet].map((g) => g.gain.verlauf.at(-1)), [['hin', 0, 0.9, 0.05], ['hin', 0, 0.9, 0.05]]);
    assert.equal(feier.sound, null);
  }
});
test('Levelwechsel: Abschied bei «Weiter», keiner beim Neustart; Ticks nach dem Zeitplan; in der Geschichte und im Würfel nichts', () => {
  const lauf = ({ index = 4, holdEnter = false, dim, rollen = true, vorsprung = 0 }) => {
    const rufe = [], brett = { elements: ROLLEN.map(([type], i) => el(type, i, 1)), dim }, flow = { state: 'play', t: 0, reste: new Map(), plan: null };
    const namen = { audio: { abbau: (x) => rufe.push(['abbau', !!x]), aufbau: (...x) => rufe.push(['aufbau', ...x]) }, flow, LEVELS: Array(9).fill({ dim }), story: { holdEnter },
      game: { board: brett, levelIndex: 3, objects: new Map() }, abbauplan, aufbauplan, mitPlan: (b) => b.dim !== 3, NACHLESE: { naht: !!vorsprung }, NAHT: { ...NAHT, vorsprung },
      loadLevel: (_, tun) => tun(brett), wenigerBewegung: () => false };
    mit(namen, `${stueck('function changeLevel(index) {')}\nchangeLevel(${index});`);
    const plan = flow.plan;
    mit(namen, `${stueck('function enterLevel(')}\nenterLevel(${index}, ${rollen && !!plan});`);
    return { rufe, flow };
  };
  for (const vorsprung of [0, 0.03]) {
    const { rufe, flow } = lauf({ vorsprung });
    assert.deepEqual(rufe, [['abbau', true], ['aufbau', flow.plan, vorsprung]], '«Weiter»');
    assert.ok(flow.plan.steht.size === 6);
  }
  assert.deepEqual(lauf({ index: 3 }).rufe.map(([was, x]) => [was, was === 'abbau' ? x : !!x]), [['abbau', false], ['aufbau', true]], 'Neustart');
  assert.deepEqual(lauf({ holdEnter: true }).rufe, [['abbau', false]], 'Geschichte');
  assert.deepEqual(lauf({ dim: 3 }).rufe, [['abbau', false]], 'Würfel');
});
test('Wechsel: Abschied nur bei «Weiter», je Rolle ein Tick, zweite Stufen gewinnen, der nächste Wechsel blendet aus', () => {
  const lauf = (namen, weiter) => { const t = ton(namen); t.neu = t.baut(() => { t.audio.abbau(weiter); t.audio.aufbau(BRETT, 0.03); t.bild(); }); return t; };
  assert.deepEqual(lauf(['ticks', 'abbautoene'], true).audio.gespielt, { abbautoene: 1, ticks: 6 });
  assert.deepEqual(lauf(['ticks', 'abbautoene'], false).audio.gespielt, { ticks: 6 });
  assert.deepEqual(lauf(['ticks', 'ticks-trocken', 'abbautoene', 'abbautoene-tief'], true).audio.gespielt, { 'abbautoene-tief': 1, 'ticks-trocken': 6 });
  const { audio, neu, baut } = lauf(['ticks', 'abbautoene'], true), hz = neu.filter((k) => k.art === 'Oscillator');
  assert.deepEqual(hz.map((o) => +o.frequency.value.toFixed(1)), [1318.5, 1108.7, 880, ...STERN_HZ.map((f) => +(f * 2).toFixed(1))]);
  assert.deepEqual(hz.slice(3).map((o) => +o.von.toFixed(4)), W.tickzeiten(BRETT).map((t) => +(t.zeit - 0.03).toFixed(4)), 'Vorsprung des Aufbaus abgezogen');
  assert.deepEqual(baut(() => audio.abbau(false)), [], 'Neustart ohne neue Töne');
  for (const o of lauf(['ticks-trocken'], false).neu.filter((k) => k.art === 'BufferSource')) assert.ok(Math.abs(o.bis - o.von - 0.006) < 1e-9);
});
test('Töne des Wechsels: alle über einen gemeinsamen Ausgang, den der nächste Wechsel ausblendet; auch trocken und tief', () => {
  for (const ticks of ['ticks', 'ticks-trocken', null]) for (const abbau of ['abbautoene', 'abbautoene-tief', null]) for (const weiter of [true, false]) {
    const { audio, baut, bild } = ton([ticks, abbau].filter(Boolean)), fall = `${ticks}, ${abbau}, ${weiter ? '«Weiter»' : 'Neustart'}`;
    const neu = baut(() => { audio.abbau(weiter); audio.aufbau(BRETT, 0); bild(); }), bus = audio._wechsel;
    if (!ticks && !(abbau && weiter)) { assert.deepEqual([neu, bus], [[], null], fall); continue; }
    assert.deepEqual(neu.filter((k) => k.nach.includes(audio.dry) || k.nach.includes(audio.wet)), [bus.dry, bus.wet], `${fall}: ein Ausgang`);
    // trockene Ticks gehen nicht in den Hall
    assert.deepEqual(neu.some((k) => k.nach.includes(bus.wet)), ticks === 'ticks' || !!(abbau && weiter), `${fall}: Hall`);
    audio.abbau(false);
    assert.deepEqual([bus.dry, bus.wet].map((g) => g.gain.verlauf.at(-1).slice(0, 2)), [['hin', 0], ['hin', 0]], `${fall}: blendet aus`);
    assert.equal(audio._wechsel, null);
  }
});
test('Ticks: gebaut im nächsten Bild, zur selben Zeit wie ohne den Aufschub; nach einem neuen Wechsel nicht mehr', () => {
  const soll = W.tickzeiten(BRETT).map((t) => t.zeit), rund = (l) => l.map((x) => +x.toFixed(6));
  for (const name of ['ticks', 'ticks-trocken']) {
    const quellen = (l) => l.filter((k) => 'von' in k).map((k) => k.von), start = () => { const t = ton([name]); t.ctx.currentTime = 3; t.sofort = t.baut(() => t.audio.aufbau(BRETT, 0.03)); return t; };
    const a = start();
    assert.deepEqual([arten(a.sofort), a.bilder.length], [['Gain', 'Gain'], 1], 'im Bild von enterLevel nur der Ausgang');
    a.ctx.currentTime = 3.05;
    assert.deepEqual(rund(quellen(a.baut(a.bild))), rund(soll.map((z) => 3 - 0.03 + z)), name);
    const spaet = start(); // das nächste Bild kommt erst nach dem dritten Tick: der Rest an seinem Platz, nichts gedrängt
    spaet.ctx.currentTime = 3 - 0.03 + soll[2] + 0.01;
    assert.deepEqual(rund(quellen(spaet.baut(spaet.bild))), rund(soll.slice(3).map((z) => 3 - 0.03 + z)), `${name}, spätes Bild`);
    for (const dazwischen of [(x) => x.abbau(false), (x) => x.setMuted(true)]) {
      const b = start();
      dazwischen(b.audio);
      assert.deepEqual([b.baut(b.bild), b.audio.gespielt], [[], {}], name);
    }
  }
});
