// Reise und Schrift (Ticket 20 von .scratch/aussehen/): was mit dem Tippen am Untertitel der Ankunft geschieht, wie das
// Licht landet und welche Regeln den Untertitel einfärben. Die Methoden kommen aus dem Quelltext der Geschichte (wie hudText in
// logic.test.mjs) und laufen hier mit Attrappen, der Stil wird gelesen. Läuft in Node ohne Browser:
// node tests/reise.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { STERN_HZ } from '../src/klangwerte.js';
import { easeOutBack, vonDerMitte } from '../src/wechselplan.js';

const THREE = createRequire(import.meta.url)('../vendor/three-0.147.0/three.min.js');
const lies = (pfad) => readFileSync(new URL(`../${pfad}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const geschichte = lies('src/seite/geschichte/geschichte.js'), levelfluss = lies('src/seite/levelfluss.js'), stil = lies('src/stil/geschichte.css').replace(/\/\*[\s\S]*?\*\//g, '');
/** Eine Methode von story (samt async) als Text, bis zu ihrer schliessenden Klammer auf derselben Einrückung */
const methode = (name) => geschichte.match(new RegExp(`^  (?:async )?${name}\\([^\\n]*\\) \\{\\n[\\s\\S]*?^  \\},`, 'm'))?.[0]
  ?? assert.fail(`${name} nicht gefunden`);
/** Eine Deklaration auf oberster Ebene (const … oder function …) als Text: ihre Zeile oder bis zur schliessenden Klammer */
const oben = (text, anfang) => {
  const ab = text.slice(text.indexOf(`\n${anfang}`) + 1), [zeile] = ab.split('\n');
  assert.ok(zeile.startsWith(anfang), `${anfang} nicht gefunden`);
  return !zeile.endsWith('{') ? zeile : ab.match(/^[\s\S]*?^\};?$/m)[0];
};
const mitNamen = (namen, code) => new Function(...Object.keys(namen), code)(...Object.values(namen));

let passed = 0;
async function test(name, fn) {
  try { await fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

/** Ein Element, das nur Text, Klassen und Kinder kennt */
function element(kinder = {}, parentElement = null) {
  const klassen = new Set();
  return { textContent: '', parentElement, dataset: {}, querySelector: (wahl) => kinder[wahl] ?? null,
    classList: { contains: (k) => klassen.has(k), add: (k) => klassen.add(k), remove: (k) => klassen.delete(k),
      toggle: (k, an) => (an ? klassen.add(k) : klassen.delete(k)) } };
}
/** #story mit seinem Untertitel */
function untertitel() {
  const story = element(), teile = () => ({ '.kicker': element(), '.text': element(), '.path': element(), '.tap': element() });
  const cap = element(teile(), story);
  story.querySelector = (wahl) => (wahl === '.caption' ? cap : null);
  return { story, cap, kopie: element(teile()) };
}
/** Alle Regeln des Stils: [Selektor, Angaben], auch die in @media */
const regeln = [...stil.replace(/@keyframes [\w-]+ \{(?:[^{}]*\{[^}]*\})*[^{}]*\}/g, '').replace(/@media [^{]+\{/g, '')
  .matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim().replace(/\s+/g, ' '), m[2].trim()]);
/** Gewicht eines Selektors: [ids, Klassen samt Attributen und Pseudoklassen, Elemente]; :is und :not zählen ihren Inhalt */
const gewicht = (selektor) => {
  const s = selektor.replace(/:(?:is|not)\(([^),]*)[^)]*\)/g, '$1');
  const zahl = (re) => (s.match(re) ?? []).length;
  return [zahl(/#[\w-]+/g), zahl(/\.[\w-]+|\[[^\]]*\]|(?<!:):[\w-]+/g), zahl(/(?:^|[\s>])[a-z][\w-]*|::[\w-]+/g)];
};
const schwerer = (a, b) => { const x = gewicht(a), y = gewicht(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return true; };

/** story.anhalten und story.tap mit einer Uhr zum Stellen: was wann am Untertitel geschah */
function halt() {
  const { story: el, cap } = untertitel(), lauf = { uhr: 0 };
  cap.querySelector('.tap').textContent = 'Tippen';
  const story = mitNamen({ performance: { now: () => lauf.uhr }, camera: { position: 0 }, STORY_FLUG: { halt: 0.6 }, audio: { rotate() {} } },
    `return { ${methode('anhalten')} ${methode('tap')} };`);
  Object.assign(story, { el, flare: { position: { clone: () => ({ sub: () => 'Ort' }) } },
    untilTap() { return new Promise((weiter) => { this.waitTap = weiter; }); }, close() { el.classList.add('hidden'); } });
  /** Der Finger trifft #story nur, solange es offen ist (.hidden: pointer-events none, grund.css), sonst das Brett */
  const tippe = async (ms) => { lauf.uhr = ms; if (!el.classList.contains('hidden')) story.tap(); await new Promise(setImmediate); };
  return { story, cap, tippe, klassen: () => ['getippt', 'hidden'].filter((k) => el.classList.contains(k)) };
}

/**
 * story.fall in Schritten von 1/280 (10 ms) durchrechnen, Kamera und Vektoren echt. Zurück: je
 * Schritt Ort, Grösse und Deckkraft des Lichts, dazu Beginn des Aufbaus und des Lichtkreises (Anteil der Zeit) und des
 * Lichtkreises Form.
 */
async function falle({ ruhig = false, fest = null, hell = 0, inDorf = false } = {}) {
  const camera = new THREE.PerspectiveCamera(44, 393 / 873, 0.1, 200);
  camera.position.set(0, 14, 9);
  const lauf = { bild: [], aufbau: null, ringe: [], toene: [], t: 0 };
  const story = mitNamen({ THREE, camera, BEAM_Y: 0.42, FIXED_TIME: fest, wenigerBewegung: () => ruhig,
    STORY_FLUG: { anlauf: 0.1, fall: { dauer: 2.8, kamera: [0.15, 0.35] } }, storyLinear: (k) => k, STORY_SKIP_RUHE: 2000,
    cameraRig: { target: new THREE.Vector3(0, 0.3, 0) }, _gazeLook: new THREE.Vector3(), storyChapterId: () => 'welt', ui: {},
    setShown() {}, weltwerte: { uWeltHell: { value: hell } }, audio: { stern: (...wie) => lauf.toene.push(wie) },
    enterLevel: (...wie) => { lauf.aufbau = { t: lauf.t, wie }; }, starteRing: (...ring) => lauf.ringe.push([lauf.t, ...ring]) },
  `${oben(geschichte, 'const storyRampe =')}\n${oben(geschichte, 'const storyFall =')}\n${oben(geschichte, 'const LANDUNG = {')}
    return { ${methode('fall')} ${methode('aufgluehen')} };`);
  const licht = { position: new THREE.Vector3(3, 20, -30), scale: new THREE.Vector3(6, 6, 6), material: { opacity: 1 }, visible: true };
  Object.assign(story, { flare: licht, carrier: { orb: new THREE.Vector3(), strength: 1, stop() {} }, gaze: 1, gazeRun: 0,
    gazeDir: new THREE.Vector3(0.1, 0.5, -1).normalize(), chapter: () => ({}), steps: [{ c: 1 }], step: 0, inDorf,
    kameraNach: (r) => { camera.lookAt(camera.position.clone().add(r)); camera.updateMatrixWorld(); },
    imFall() {}, close() {}, see() {}, land() { assert.fail('gelandet ohne Level'); },
    async tween(dauer, je) {
      for (let i = 0; i <= 280; i++) {
        lauf.t = i / 280;
        je(lauf.t);
        lauf.bild.push([...licht.position.toArray(), licht.scale.x, licht.material.opacity]);
      }
    } });
  await story.fall(7, licht.position.clone());
  return lauf;
}
/**
 * enterLevel mit diesen Angaben (ohne: wie nach einem Abbau ohne Zeitplan), danach updateFlow über ein Brett der Kantenlänge
 * size: die Dauer (auch die Wartezeit der Strahlen, loadLevel), die Zeit, zu der jedes Element zu wachsen bzw. (state 'out')
 * zu versinken beginnt, und der Startpuls
 */
function welle(state, wie = [], size = 7) {
  const m = (size - 1) / 2, elemente = [[0, 0], [m, m], [2 * m, 0], [2 * m, 2 * m]].map(([x, z]) => ({ x, z })), beginn = new Map(), puls = new Map();
  const objects = new Map(elemente.map((element, id) => [id, { userData: { element, appearFrom: 1, startPulse: (v) => puls.set(id, v) },
    scale: { y: 1, setScalar(s) { if (!beginn.has(id) && Math.abs(s - (state === 'in' ? 1e-3 : 1)) > 1e-6) beginn.set(id, flow.t); } } }]));
  // eine frühere Landung bzw. keine: enterLevel setzt beides neu
  const flow = { state: 'story', t: 9, plan: null, mitte: !wie[2], waechst: false, dauer: 9, zeiten: { spielbar: null } }, board = { size, elements: elemente };
  let strahlen = null;
  const { updateFlow: lauf, enterLevel, waveLength } = mitNamen({ flow, game: { objects, board }, FLOW: { wave: 0.035, outDuration: 0.45, inDuration: 0.6 }, vonDerMitte,
    LEVELS: { 5: board }, loadLevel: (index, je) => { strahlen = je(board); }, mitPlan: () => false, wenigerBewegung: () => false,
    sceneLoop: { wake() {} }, ui: { showHud() {} },
    easeOutBack, easeInCubic: (k) => k ** 3, auslaufen: () => 1, markShadowsDirty() {}, performance, story: { holdEnter: true, sunk() { flow.state = 'story'; } },
    warmupShaders() {}, fuehrung: { start() {}, neu() {} } }, `${oben(levelfluss, 'const waveDelay =')}\n${oben(levelfluss, 'const aufbauVerzug =')}
    ${levelfluss.match(/^const waveLength = [\s\S]*?;$/m)[0]}\n${oben(levelfluss, 'function enterLevel(')}
    ${oben(levelfluss, 'function updateFlow(dt)')}\nreturn { updateFlow, enterLevel, waveLength };`);
  enterLevel(5, ...wie);
  const dauer = flow.dauer;
  beginn.clear();
  if (state === 'out') Object.assign(flow, { state, t: 0, dauer: 0.45 + waveLength() });
  while (flow.state === state) lauf(0.001);
  const runde = (werte, n) => elemente.map((_, id) => Math.round((werte.get(id) ?? NaN) * n)); // auf 10 ms bzw. 1 ms
  return { beginn: runde(beginn, 100), puls: runde(puls, 1000), dauer: +dauer.toFixed(3), strahlen: +strahlen.toFixed(3) };
}
const smoothstep = THREE.MathUtils.smoothstep, weg = (t) => (t < 0.1 ? t * t / 0.2 : t - 0.05) / 0.95;

console.log('Reise und Schrift (geschichte.js, levelfluss.js, geschichte.css)');
await test('Der Untertitel geht mit dem Tippen, das den Halt beendet, nicht vorher und nicht erst im Fall', async () => {
  const { story, cap, klassen, tippe } = halt();
  let fertig = false;
  const ende = story.anhalten().then(() => { fertig = true; });
  assert.equal(story.halt, true);
  await tippe(500);
  assert.deepEqual([fertig, klassen(), story.halt], [false, [], true], 'ein Tippen in den ersten 0,6 s gilt noch dem Flug');
  await tippe(700);
  await ende;
  assert.deepEqual([klassen(), story.halt], [['getippt'], false], 'nach dem Tippen geht er, bevor die Reise weiterwartet');
  assert.equal(cap.querySelector('.tap').textContent, 'Tippen', 'die Aufforderung verschwände vor dem Satz');
});
await test('Im Schweben nach dem Tippen fängt #story weiter die Finger: Ein zweites Tippen macht es schneller', async () => {
  const { story, klassen, tippe } = halt(), ende = story.anhalten();
  await tippe(700);
  await ende;
  assert.deepEqual([story.fast, klassen().includes('hidden')], [1, false], 'geschlossen wird erst im Fall');
  await tippe(1200);
  assert.equal(story.fast, 3);
  assert.match(lies('src/stil/grund.css'), /^\.hidden \{[^}]*pointer-events: none/m);
  const getippt = regeln.filter(([s]) => s.includes('.getippt'));
  assert.ok(getippt.length >= 4);
  for (const [s, a] of getippt) assert.ok(!/pointer-events|visibility|display/.test(a), `${s}: unsichtbar, aber zu treffen`);
});
await test('Das Licht bleibt bis zum Brett', async () => {
  for (const [i, b] of (await falle()).bild.entries()) assert.ok(Math.abs(b[4] - (1 - smoothstep(weg(i / 280), 0.85, 1))) < 1e-9, `Deckkraft bei ${i / 280}`);
});
await test('Landung: ein Lichtkreis, während das Licht ankommt, auf hellem Grund deckend', async () => {
  for (const hell of [0, 1]) {
    const { ringe } = await falle({ hell }), [[t, ort, form, farbe]] = ringe;
    assert.equal(ringe.length, 1);
    assert.ok(weg(t) >= 0.85 && t < 1, `bei ${t}`);
    assert.deepEqual([ort.position.x, ort.position.z, form.von, form.bis, form.dauer, !!form.deckt], [0, 0, 0.6, 2.4, 0.3, !!hell]);
    assert.ok(farbe.b > farbe.r && (hell ? farbe.r > 1 : farbe.b < 0.7), 'auf hellem Grund überstrahltes Weiss, sonst ein bläuliches Licht');
  }
});
await test('Landung: Das Level wächst aus der Mitte, ist nicht später spielbar als mit der Diagonale, und seine Strahlen beginnen nach dem Aufglühen', async () => {
  const alt = await falle({ ruhig: true }), neu = await falle();
  assert.deepEqual(neu.aufbau.wie, [7, false, true]);
  const spielbar = neu.aufbau.t * 2.8 + 0.6 + vonDerMitte({ x: 0, z: 0 }), vorher = alt.aufbau.t * 2.8 + 0.6 + 12 * 0.035;
  assert.ok(spielbar <= vorher, `${spielbar.toFixed(3)} s statt ${vorher.toFixed(3)} s`);
  assert.ok(spielbar > neu.ringe[0][0] * 2.8);
});
await test('Landung mit «weniger Bewegung» und mit ?t=: kein Lichtkreis, der Aufbau als Diagonale ab 0,6', async () => {
  for (const wie of [{ ruhig: true }, { fest: 12 }]) {
    const { aufbau, ringe } = await falle(wie);
    assert.deepEqual([aufbau.wie, ringe, weg(aufbau.t) > 0.6 && weg(aufbau.t - 1 / 280) <= 0.6], [[7, false, false], [], true]);
  }
});
await test('Landeton: beim Aufglühen einmal der Stern dieser Welt, leiser als beim Erwachen; ohne Lichtkreis und im Dorf keiner', async () => {
  const toene = async (wie) => (await falle(wie)).toene;
  assert.deepEqual(await toene(), [[2, 0, { gain: 0.04 }]]);
  assert.deepEqual([await toene({ ruhig: true }), await toene({ fest: 12 }), await toene({ inDorf: true })], [[], [], []]);
  const ton = mitNamen({ wagen: { polarstern: 7 }, POLAR_HZ: [[880, 1]], STERN_HZ },
    `return { ${lies('src/seite/ton.js').match(/^  stern\([\s\S]*?^  \},/m)[0]} };`), glocken = [];
  ton._bell = (hz, { gain }) => glocken.push([hz, gain]);
  ton.stern(1, 0, { gain: 0.04 }); ton.stern(6, 0, { gain: 0.04 }); ton.stern(1);
  assert.deepEqual(glocken, [[440, 0.04], [880, 0.04], [440, 0.05]]);
});
await test('Nur der Aufbau aus dem Fall wächst aus der Mitte (samt Dauer und Startpuls), jeder andere und der Abbau als Diagonale', () => {
  const landung = [false, true];
  for (const wie of [[], [false], [false, false]]) assert.deepEqual(welle('in', wie), { beginn: [0, 21, 21, 42], puls: [0, 315, 315, 630], dauer: 1.02, strahlen: 1.02 });
  assert.deepEqual(welle('in', landung), { beginn: [21, 0, 21, 21], puls: [318, 0, 318, 318], dauer: 0.812, strahlen: 0.812 });
  assert.deepEqual(welle('in', [], 5), { beginn: [0, 14, 14, 28], puls: [0, 210, 210, 420], dauer: 0.88, strahlen: 0.88 });
  assert.deepEqual(welle('in', landung, 5), { beginn: [14, 0, 14, 14], puls: [212, 0, 212, 212], dauer: 0.741, strahlen: 0.741 }, 'die Mitte eines kleineren Bretts');
  assert.ok(welle('out').beginn[3] > 40);
  assert.deepEqual(welle('out', landung).beginn, welle('out').beginn, 'Abbau nach einer Landung');
  const aufrufe = [...(geschichte + levelfluss).matchAll(/(?<!function )\benterLevel\(([^;]*)\);/g)].map((m) => m[1]);
  assert.deepEqual(aufrufe.filter((a) => /mitte|true/.test(a)), ['index, false, mitte']);
});
/** Die Regeln zu genau diesem Selektor, in ihrer Reihenfolge: ihre Angaben */
const zu = (selektor) => regeln.filter(([s]) => s === selektor).map(([, a]) => a);
const ANKUNFT = '#story.mitte[data-mode="caption"]';
await test('Schleier: gleichmässig über dem ganzen Bild, nur hinter der Ankunft; mit dem Tippen und dem Fall geht er in 0,6 s', () => {
  // die Bühne ([data-mode="scene"], deckend) und die Untertitel des Finales (ohne .mitte) bekommen ihn nie, ein geschlossener auch nicht
  const gruende = regeln.filter(([s, a]) => /^#story(?:[^ (]|\([^)]*\))*$/.test(s) && a.includes('background-color: rgba'));
  assert.deepEqual(gruende.map(([s, a]) => [s, a.match(/background-color: ([^;]+);/)[1]]), [[`${ANKUNFT}:not(.hidden, .getippt)`, 'rgba(3, 3, 8, 0.22)']]);
  const weg = `${ANKUNFT}:is(.hidden, .getippt)`;
  assert.deepEqual(zu(weg), ['transition: opacity 0.6s ease, background-color 0s 0.6s;']);
  assert.deepEqual(zu(`${ANKUNFT}.getippt`), ['opacity: 0;'], 'getippt geht er, bevor das Licht fällt');
  assert.ok(schwerer(weg, 'html.im-fall #story.hidden'), 'im-fall kürzt ihn nicht');
  const [oval, ...mehr] = zu('#story .caption.mitte::before');
  assert.ok(!mehr.length && !/radial/.test(oval) && /linear-gradient\(to top, rgba\(3, 3, 8, 0\.6\)/.test(oval));
});
await test('Der Untertitel geht auf dem Schleier vor ihm: getippt zusammen in 0,4 s, sonst in 0,3 s', () => {
  const fall = `${ANKUNFT}:is(.hidden, .getippt) .caption`, getippt = `${ANKUNFT}.getippt .caption`, wo = (s) => regeln.findIndex(([r]) => r === s);
  assert.deepEqual([zu(fall), zu(getippt)], [['opacity: 0; transition-duration: 0.4s;'], ['transition-duration: 0.6s;']]);
  assert.ok(schwerer(getippt, fall) && wo(getippt) > wo(fall), 'gleich schwer, also danach');
  assert.ok(schwerer(fall, '#story .caption') && schwerer(fall, '#story[data-mode="caption"] .caption'));
});
await test('Kopfzeile: Beim Fall aufs Brett und auf der Rückfahrt aus Menü und Übersicht geht und kommt ihr Schleier mit den Zeilen, nie allein', () => {
  const zeilen = '#hud > :not(#band, #rezept-vorlesen)', aus = ([s, a]) => /(^|[\s;])opacity: 0\s*(;|!|$)/.test(a) && s.startsWith('html');
  for (const klasse of ['im-fall', 'rueckfahrt']) {
    const weg = regeln.filter(aus).map(([s]) => s).filter((s) => new RegExp(`^html(?:\\.${klasse}|:is\\([^)]*\\.${klasse}\\b[^)]*\\)) `).test(s));
    assert.deepEqual([weg.some((s) => s.includes(zeilen)), weg.some((s) => s.endsWith(' #hud::before'))], [true, true], `${klasse}: unsichtbar`);
    const bewegt = [], teil = (was) => ({ animate: (bilder, zeit) => bewegt.push([was + (zeit.pseudoElement ?? ''), bilder[0].opacity, zeit.duration, zeit.delay ?? 0]) });
    const html = element();
    const story = mitNamen({ document: { documentElement: html, querySelectorAll: (wahl) => [teil(wahl)] }, FIXED_TIME: null, wenigerBewegung: () => false,
      ui: { hud: teil('#hud'), controls: teil('#controls') }, fuehrung: { anflugMitEbene() {} } }, `return { ${methode('imFall')} };`);
    story.imFall(true, false, klasse);
    assert.deepEqual([bewegt.length, html.classList.contains(klasse)], [0, true]);
    story.imFall(false, false, klasse);
    const kommt = (was) => bewegt.find(([w]) => w === was);
    assert.deepEqual([kommt(zeilen), kommt('#hud::before')], [[zeilen, 0, 560, 0], ['#hud::before', 0, 560, 0]], `${klasse}: zusammen`);
  }
});
const HIMMEL = ['forest', 'beach', 'desert', 'volcano', 'solar', 'milky'];
/** Was fillCaption braucht: der Himmel jeder Welt, hell sind Meer und Wüste */
const WELTEN = { ui: { sternGezeigt: () => false }, hellerHimmel: (id) => ['beach', 'desert'].includes(id), STORY_CHAPTERS: HIMMEL.map((sky) => ({ sky })) };
await test('Ankunft unter hellem Himmel (Meer, Wüste): .hell am Untertitel, sonst nie', () => {
  const story = mitNamen(WELTEN, `return { ${methode('fillCaption')} };`), { story: el, cap } = untertitel();
  Object.assign(story, { el, fillPath() {} });
  const bei = (path) => { story.fillCaption(cap, { text: 'Satz', path }); return cap.classList.contains('hell'); };
  // 0: Dorf, 1 bis 6: die Welten, ohne Station: Finale; hin und zurück, sonst bliebe die Klasse hängen
  assert.deepEqual([2, 0, 3, 1, 2, 4, 3, 5, 2, 6, 3, undefined].map(bei), [true, false, true, false, true, false, true, false, true, false, true, false]);
});
await test('Schrift unter hellem Himmel: kräftigerer Schnitt und fünf Lagen Schatten für Kicker und Satz, schwerer als jede andere Regel dafür', () => {
  const eigene = regeln.filter(([s]) => s.includes('.caption.hell'));
  assert.deepEqual(eigene.map(([s]) => s), ['#story .caption.hell :is(.kicker, .text)']);
  const [[selektor, angaben]] = eigene;
  for (const [s, a] of regeln) if (s !== selektor && /\.(kicker|text)\b/.test(s) && /font-weight|text-shadow/.test(a)) {
    for (const teil of s.split(', ')) assert.ok(!schwerer(teil, selektor), `${teil} schlüge sie`);
  }
  // der Schnitt muss in der eingebundenen Schrift liegen, sonst zöge der Browser ihn künstlich fett
  const [von, bis] = lies('src/stil/grund.css').match(/font-weight: (\d+) (\d+);/).slice(1).map(Number), schnitt = +angaben.match(/font-weight: (\d+);/)[1];
  assert.ok(schnitt === 400 && von <= schnitt && schnitt <= bis, `${schnitt} in ${von} bis ${bis}`);
  // Halbmesser in px und Deckkraft: damit sind die Kontraste gemessen; weniger trägt nicht, zehn Lagen sieht man als Fleck
  const lagen = [...angaben.match(/text-shadow: ([^;]+);/)[1].matchAll(/0 0 (\d+)px rgba\(2, 2, 8, ([\d.]+)\)/g)].map((m) => [+m[1], +m[2]]);
  assert.deepEqual(lagen, [[2, 0.9], [6, 0.9], [12, 0.9], [24, 0.9], [36, 0.8]]);
});
await test('Kein Wort allein in der letzten Zeile: Untertitel, Tafeln der Bühne und Band, je eine Regel', () => {
  const band = lies('src/stil/oberflaeche.css').replace(/\/\*[\s\S]*?\*\//g, ''), umbruch = (css) => [...css.matchAll(/([^{}]+)\{([^{}]*text-wrap[^{}]*)\}/g)].map((r) => [r[1].trim(), r[2].match(/text-wrap: (\w+)/)[1]]);
  assert.deepEqual(umbruch(stil), [['#story .caption .text', 'balance'], ['#story .scene .line', 'balance']]);
  assert.deepEqual(umbruch(band), [['#band .band-satz', 'pretty'], ['#band.mit-weiter .band-satz', 'balance']], 'linksbündig über die ganze Breite füllt pretty nur die letzte Zeile auf');
});
await test('«Menü» im Spiel: Der Kopf des Menüs wartet 0,2 s, bis die Kopfzeile des Levels weg ist; mit fester Uhr (?t=) kommt er gleich', () => {
  for (const [fest, erwartet] of [[null, [['#menue .menue-kopf', [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, {}], 400]]], [3, []]]) {
    const tat = [], dokument = { querySelector: (wahl) => ({ animate: (bilder, ms) => tat.push([wahl, bilder, ms]) }) };
    const story = mitNamen({ FIXED_TIME: fest, performance, document: dokument }, `return { ${methode('toMenu')} };`);
    let offen = 0;
    Object.assign(story, { darfHoch: () => true, openMenu() { offen++; }, grade: 'leicht' }).toMenu();
    assert.deepEqual([offen, tat], [1, erwartet], fest === null ? 'im Spiel' : 'feste Uhr');
  }
});
await test('«Tippen» bei der Ankunft: so hell wie der Satz und mit Schatten (kein Oval dahinter)', () => {
  const [tippen, ...mehr] = zu('#story .caption.mitte .tap');
  assert.ok(!mehr.length && /color: var\(--ink\);\s+text-shadow: /.test(tippen));
});
await test('Kicker über dem Untertitel: 11 px, 0,3 em, nicht auf der Bühne', () => {
  const eigene = regeln.filter(([s, a]) => s.includes('.kicker') && a.includes('font-size: 11px'));
  assert.deepEqual(eigene.map(([s]) => s), ['#story .caption .kicker'], 'nur im Untertitel, nicht .scene');
  assert.match(eigene[0][1], /font-size: 11px; letter-spacing: 0\.3em; padding-left: 0\.3em; font-weight: 300; color: rgba\(232, 230, 240, 0\.86\)/);
});
await test('Scheiben der Leiste: durchscheinend mit einem Rand von 1 px auf jeder Grösse', () => {
  const eigene = regeln.filter(([s]) => /\.scheibe$/.test(s));
  assert.deepEqual(eigene.map(([s]) => s), ['#story .path .scheibe']);
  assert.match(eigene[0][1], /fill: rgba\(8, 8, 16, 0\.55\); stroke: rgba\(232, 230, 240, 0\.2\); stroke-width: 1px; vector-effect: non-scaling-stroke/);
});
await test('#story behält .mitte (Ausblenden) und .getippt, bis der nächste Untertitel kommt; die Kopie zum Messen ändert daran nichts', () => {
  const story = mitNamen(WELTEN, `return { ${methode('fillCaption')} };`);
  const { story: el, cap, kopie } = untertitel(), mitte = () => [el, cap].map((e) => e.classList.contains('mitte'));
  Object.assign(story, { el, fillPath() {} });
  story.fillCaption(cap, { kicker: 'Kapitel 1', text: 'Ankunft', path: 1 });
  assert.deepEqual(mitte(), [true, true]);
  el.classList.add('getippt');
  el.classList.add('hidden');
  story.fillCaption(kopie, { text: 'Finale' });
  assert.deepEqual([...mitte(), el.classList.contains('getippt')], [true, true, true], 'die Kopie von captionVorab');
  story.fillCaption(cap, { text: 'Finale' });
  assert.deepEqual([...mitte(), el.classList.contains('getippt')], [false, false, false], 'sonst bliebe der nächste Satz unsichtbar');
  story.fillCaption(cap, () => ({ text: 'Dorf', path: 0 }));
  assert.deepEqual(mitte(), [true, true], 'das Dorf ist Station 0');
});
