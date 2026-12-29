// Reise und Schrift der Welle 3 (Ticket 20 von .scratch/aussehen/, Schalter ?w3=p9b): was mit dem Tippen am Untertitel der
// Ankunft geschieht und welche Regeln ihn einfärben. Die Methoden kommen aus dem Quelltext der Geschichte (wie hudText in
// logic.test.mjs) und laufen hier mit Attrappen, der Stil wird gelesen. Läuft in Node ohne Browser:
// node tests/reise.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { STERN_HZ } from '../src/klangwerte.js';
import { easeOutBack, vonDerMitte } from '../src/wechselplan.js';

const THREE = createRequire(import.meta.url)('../vendor/three-0.147.0/three.min.js');
const lies = (pfad) => readFileSync(new URL(`../${pfad}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const geschichte = lies('src/seite/geschichte/geschichte.js'), levelfluss = lies('src/seite/levelfluss.js'), stil = lies('src/stil/w3-p9b.css').replace(/\/\*[\s\S]*?\*\//g, '');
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
function halt(namen) {
  const { story: el, cap } = untertitel(), lauf = { uhr: 0 };
  cap.querySelector('.tap').textContent = 'Tippen';
  const story = mitNamen({ performance: { now: () => lauf.uhr }, camera: { position: 0 }, STORY_FLUG: { halt: 0.6 }, welle3: (n) => namen.includes(n), audio: { rotate() {} } },
    `return { ${methode('anhalten')} ${methode('tap')} };`);
  Object.assign(story, { el, flare: { position: { clone: () => ({ sub: () => 'Ort' }) } },
    untilTap() { return new Promise((weiter) => { this.waitTap = weiter; }); }, close() { el.classList.add('hidden'); } });
  /** Der Finger trifft #story nur, solange es offen ist (.hidden: pointer-events none, grund.css), sonst das Brett */
  const tippe = async (ms) => { lauf.uhr = ms; if (!el.classList.contains('hidden')) story.tap(); await new Promise(setImmediate); };
  return { story, cap, tippe, klassen: () => ['getippt', 'hidden'].filter((k) => el.classList.contains(k)) };
}

/**
 * story.fall mit diesen Schaltern in Schritten von 1/280 (10 ms) durchrechnen, Kamera und Vektoren echt. Zurück: je
 * Schritt Ort, Grösse und Deckkraft des Lichts, dazu Beginn des Aufbaus und des Lichtkreises (Anteil der Zeit) und des
 * Lichtkreises Form.
 */
async function falle(namen, { ruhig = false, fest = null, hell = 0, inDorf = false } = {}) {
  const camera = new THREE.PerspectiveCamera(44, 393 / 873, 0.1, 200);
  camera.position.set(0, 14, 9);
  const lauf = { bild: [], aufbau: null, ringe: [], toene: [], t: 0 };
  const story = mitNamen({ THREE, camera, BEAM_Y: 0.42, FIXED_TIME: fest, wenigerBewegung: () => ruhig, welle3: (n) => namen.includes(n),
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
    LEVELS: { 5: board }, loadLevel: (index, je) => { strahlen = je(board); }, mitPlan: () => false, NACHLESE: { naht: true }, wenigerBewegung: () => false,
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

console.log('Reise und Schrift (geschichte.js, levelfluss.js, w3-p9b.css)');
await test('Jede Regel hängt an html.w3-<name>, ohne :has() und ohne Geschwister', () => {
  assert.ok(regeln.length >= 1);
  for (const [s] of regeln) {
    for (const teil of s.split(/,(?![^(]*\))/)) assert.match(teil.trim(), /^html(?:\.w3-[a-z0-9-]+|:is\(\.w3-[a-z0-9-]+(?:, \.w3-[a-z0-9-]+)*\))+ /);
    assert.ok(!/:has\(|[+~]/.test(s), s);
  }
});
await test('reisetext: Der Untertitel geht mit dem Tippen, das den Halt beendet, nicht vorher und nicht erst im Fall', async () => {
  const { story, cap, klassen, tippe } = halt(['reisetext']);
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
await test('Im Schweben nach dem Tippen fängt #story weiter die Finger: Ein zweites Tippen macht es schneller, mit und ohne reisetext', async () => {
  for (const namen of [[], ['reisetext'], ['reisetext', 'schleier']]) {
    const { story, klassen, tippe } = halt(namen), ende = story.anhalten();
    await tippe(700);
    await ende;
    assert.deepEqual([story.fast, klassen().includes('hidden')], [1, false], 'geschlossen wird erst im Fall');
    await tippe(1200);
    assert.equal(story.fast, 3, namen.join() || 'ohne Schalter');
  }
  assert.match(lies('src/stil/grund.css'), /^\.hidden \{[^}]*pointer-events: none/m);
  for (const [s, a] of regeln) assert.ok(!/pointer-events|visibility|display/.test(a), `${s}: unsichtbar, aber zu treffen`);
});
await test('Ohne reisetext wie bisher: nur die Aufforderung geht, der Untertitel bleibt bis zum Fall', async () => {
  const { story, cap, klassen, tippe } = halt(['landung', 'schleier']), ende = story.anhalten();
  await tippe(700);
  await ende;
  assert.deepEqual([klassen(), cap.querySelector('.tap').textContent], [[], '']);
});
await test('Fall ohne Schalter wie bisher: Licht weg bei 0,95, Aufbau ab 0,6 als Diagonale, kein Lichtkreis', async () => {
  const { bild, aufbau, ringe } = await falle(['reisetext', 'schleier']);
  for (const [i, b] of bild.entries()) assert.ok(Math.abs(b[4] - (1 - smoothstep(weg(i / 280), 0.72, 0.95))) < 1e-9, `Deckkraft bei ${i / 280}`);
  assert.ok(weg(aufbau.t) > 0.6 && weg(aufbau.t - 1 / 280) <= 0.6);
  assert.deepEqual([aufbau.wie, ringe], [[7, false, false], []]);
});
await test('landung: dieselbe Bahn und Grösse, das Licht bleibt bis zum Brett', async () => {
  const alt = await falle([]), neu = await falle(['landung']);
  assert.deepEqual(neu.bild.map((b) => b.slice(0, 4)), alt.bild.map((b) => b.slice(0, 4)));
  for (const [i, b] of neu.bild.entries()) assert.ok(Math.abs(b[4] - (1 - smoothstep(weg(i / 280), 0.85, 1))) < 1e-9, `Deckkraft bei ${i / 280}`);
});
await test('landung: ein Lichtkreis, während das Licht ankommt, auf hellem Grund deckend', async () => {
  for (const hell of [0, 1]) {
    const { ringe } = await falle(['landung'], { hell }), [[t, ort, form, farbe]] = ringe;
    assert.equal(ringe.length, 1);
    assert.ok(weg(t) >= 0.85 && t < 1, `bei ${t}`);
    assert.deepEqual([ort.position.x, ort.position.z, form.von, form.bis, form.dauer, !!form.deckt], [0, 0, 0.6, 2.4, 0.3, !!hell]);
    assert.ok(farbe.b > farbe.r && (hell ? farbe.r > 1 : farbe.b < 0.7), 'auf hellem Grund überstrahltes Weiss, sonst ein bläuliches Licht');
  }
});
await test('landung: Das Level wächst aus der Mitte, ist nicht später spielbar, und seine Strahlen beginnen nach dem Aufglühen', async () => {
  const alt = await falle([]), neu = await falle(['landung']);
  assert.deepEqual(neu.aufbau.wie, [7, false, true]);
  const spielbar = neu.aufbau.t * 2.8 + 0.6 + vonDerMitte({ x: 0, z: 0 }), vorher = alt.aufbau.t * 2.8 + 0.6 + 12 * 0.035;
  assert.ok(spielbar <= vorher, `${spielbar.toFixed(3)} s statt ${vorher.toFixed(3)} s`);
  assert.ok(spielbar > neu.ringe[0][0] * 2.8);
});
await test('landung mit «weniger Bewegung» und mit ?t=: kein Lichtkreis, Aufbau wie bisher', async () => {
  for (const wie of [{ ruhig: true }, { fest: 12 }]) {
    const { aufbau, ringe } = await falle(['landung'], wie);
    assert.deepEqual([aufbau.wie, ringe, weg(aufbau.t - 1 / 280) <= 0.6], [[7, false, false], [], true]);
  }
});
await test('landeton: beim Aufglühen einmal der Stern dieser Welt, eine Oktave tiefer; nur mit landung, im Dorf keiner', async () => {
  const toene = async (...wie) => (await falle(...wie)).toene;
  assert.deepEqual(await toene(['landung', 'landeton']), [[2, 0, { gain: 0.04, oktave: 0.5 }]]);
  assert.deepEqual([await toene(['landung']), await toene(['landeton']), await toene(['landung', 'landeton'], { inDorf: true })], [[], [], []]);
  const ton = mitNamen({ wagen: { polarstern: 7 }, POLAR_HZ: [[880, 1]], STERN_HZ },
    `return { ${lies('src/seite/ton.js').match(/^  stern\([\s\S]*?^  \},/m)[0]} };`), glocken = [];
  ton._bell = (hz, { gain }) => glocken.push([hz, gain]);
  ton.stern(1, 0, { gain: 0.04, oktave: 0.5 }); ton.stern(6, 0, { gain: 0.04, oktave: 0.5 }); ton.stern(1);
  assert.deepEqual(glocken, [[220, 0.04], [440, 0.04], [440, 0.05]]);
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
await test('reisetext: 400 ms, auch wenn das Licht gleich fällt (im-fall kürzt sonst auf 0,3 s)', () => {
  const [selektor, angaben] = regeln.find(([s]) => s.startsWith('html.w3-reisetext #story'));
  assert.match(angaben, /^opacity: 0; transition-duration: 0\.4s/);
  assert.ok(schwerer(selektor, 'html.im-fall #story.hidden'), selektor);
  assert.match(selektor, /\.mitte\[data-mode="caption"\]\.getippt$/, 'nur der Untertitel der Ankunft, nicht die Bühne');
});
await test('schleier: gleichmässig über dem ganzen Bild, nur hinter der Ankunft, geht in 0,6 s, der Untertitel vorher', () => {
  const von = (re) => regeln.filter(([s]) => re.test(s));
  const gruende = regeln.filter(([, a]) => a.includes('background-color: rgba'));
  assert.deepEqual(gruende.map(([s, a]) => [s.includes('.w3-schleier,'), a.match(/background-color: ([^;]+);/)[1]]), [[true, 'rgba(3, 3, 8, 0.22)'], [false, 'rgba(3, 3, 8, 0.32)']]);
  // die Bühne ([data-mode="scene"], deckend) und die Untertitel des Finales (ohne .mitte) bekommen ihn nie, ein geschlossener auch nicht
  for (const [s] of gruende) assert.match(s, /#story\.mitte\[data-mode="caption"\]:not\(\.hidden, \.getippt\)$/);
  const story = von(/schleier-dicht\) #story\S*:is\(\.hidden, \.getippt\)$/).at(-1), cap = von(/\.(?:hidden, \.)?getippt\)? \.caption$/);
  assert.match(story[1], /transition: opacity 0\.6s ease, background-color 0s 0\.6s/);
  assert.ok(regeln.indexOf(story) > regeln.findIndex(([s]) => s.startsWith('html.w3-reisetext #story')), 'gleich schwer wie reisetext, also danach');
  assert.ok(schwerer(story[0], 'html.im-fall #story.hidden'));
  assert.deepEqual(cap.map(([s, a]) => [s.includes('w3-reisetext'), a.match(/transition-duration: ([\d.]+)s/)[1]]), [[false, '0.4'], [true, '0.6']]);
  const tippen = von(/\.caption\.mitte \.tap$/);
  assert.ok(tippen.length === 1 && /color: var\(--ink\); text-shadow: /.test(tippen[0][1]), '«Tippen» braucht ohne das Oval einen Schatten');
  const oval = von(/\.caption\.mitte::before$/);
  assert.ok(oval.length === 1 && !/radial/.test(oval[0][1]) && /linear-gradient\(to top, rgba\(3, 3, 8, 0\.6\)/.test(oval[0][1]));
});
await test('kicker: 11 px, 0,3 em, nur über dem Untertitel, nicht auf der Bühne', () => {
  const [[selektor, angaben], ...mehr] = regeln.filter(([s]) => s.includes('.kicker'));
  assert.equal(mehr.length, 0);
  assert.match(selektor, / \.caption \.kicker$/, 'schwerer als #story .scene .kicker, darum nur im Untertitel');
  assert.match(angaben, /font-size: 11px; letter-spacing: 0\.3em; padding-left: 0\.3em; font-weight: 300; color: rgba\(232, 230, 240, 0\.86\)/);
});
await test('scheiben: durchscheinend mit einem Rand von 1 px auf jeder Grösse der Leiste', () => {
  const [[selektor, angaben], ...mehr] = regeln.filter(([s]) => s.includes('.scheibe'));
  assert.equal(mehr.length, 0);
  assert.ok(schwerer(selektor, '#story .path .scheibe') && selektor.startsWith('html.w3-scheiben '));
  assert.match(angaben, /fill: rgba\(8, 8, 16, 0\.55\); stroke: rgba\(232, 230, 240, 0\.2\); stroke-width: 1px; vector-effect: non-scaling-stroke/);
});
await test('vignette: nur in den hellen Welten leichter, dazwischen gleitend; ohne Schalter fasst sie niemand an', () => {
  const schritte = lies('src/seite/bildschritte.js'), setzt = schritte.match(/^    if \(VIGNETTE_HELL !== null\) \{\n[\s\S]*?^    \}/m)[0];
  const staerke = (namen, uWeltHell) => mitNamen({ welle3: (n) => namen.includes(n), LOOK: { vignette: 0.55 }, weltwerte: { uWeltHell: { value: uWeltHell } } },
    `${oben(schritte, 'const VIGNETTE_HELL =')}\nconst finalPass = { uniforms: { uVignette: { value: 'unberührt' } } };\n${setzt}\nreturn finalPass.uniforms.uVignette.value;`);
  assert.deepEqual([staerke([], 1), staerke(['schleier'], 0)], ['unberührt', 'unberührt']);
  for (const [namen, hell] of [[['vignette'], 0.35], [['vignette-leicht'], 0.2], [['vignette', 'vignette-leicht'], 0.2]]) {
    assert.equal(staerke(namen, 0), 0.55, 'Bergwald, Vulkan, Planeten, Sterne und Dorf bleiben bis aufs Bit');
    assert.ok(Math.abs(staerke(namen, 1) - hell) < 1e-12);
    assert.ok(Math.abs(staerke(namen, 0.5) - (0.55 + hell) / 2) < 1e-12);
  }
  assert.equal(schritte.split('uVignette.value').length, 2, 'sonst setzt sie niemand');
});
await test('#story behält .mitte (Ausblenden) und .getippt, bis der nächste Untertitel kommt; die Kopie zum Messen ändert daran nichts', () => {
  const story = mitNamen({ ui: { sternGezeigt: () => false } }, `return { ${methode('fillCaption')} };`);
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
