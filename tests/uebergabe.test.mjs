// Vom Dorf in den Bergwald (story.dorfEnde, uebergabe, enter, fall, land): der Ablauf der Geschichte
// (src/seite/geschichte/geschichte.js) mit einer eigenen Uhr, rund 60 Bilder je Sekunde, und Attrappen für die übrige Seite;
// three rechnet echt. Ein Spieler tippt 0,4 s nach jeder Aufforderung. Läuft in Node ohne Browser:
// node tests/uebergabe.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as L from '../src/logik.js';
import { abflug, wuermchenBild, wuermchenPlaetze } from '../src/wuermchen.js';
import { mulberry32 } from '../src/zufall.js';

const THREE = createRequire(import.meta.url)('../vendor/three-0.147.0/three.min.js');
let passed = 0;
async function test(name, fn) {
  try { await fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const text = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const stuecke = (p, muster) => { const t = text(p); return muster.map((re) => t.match(re)?.[0] ?? assert.fail(`${re} nicht gefunden`)).join('\n'); };
const DATEN = stuecke('src/seite/geschichte/daten.js', [/^const STORY_UP = [\d.]+;/m, /^const STORY_CARRIERS = \{[\s\S]*?^\};/m,
  /^const STORY_FLUG = \{[\s\S]*?^\};/m, /^const STORY_UEBERGABE = \{[\s\S]*?^\};/m, /^const STORY_SKIP_RUHE = .*$/m]);
const ABLAUF = stuecke('src/seite/geschichte/geschichte.js', [/^const storyEase = .*$/m, /^const storyLinear = .*$/m,
  /^const storyRampe = [\s\S]*?^\};/m, /^const storyFall = .*$/m, /^const LANDUNG = \{[\s\S]*?^\};/m, /^const DORF_SEITE = .*$/m, /^const storySleep = .*$/m,
  /^const story = \{[\s\S]*?^\};/m, /^const _storyDir = .*$/m]);
const UEBERGABE = new Function(`${DATEN}\nreturn STORY_UEBERGABE;`)();
/** Das Kapitel «Im Dorf» aus dem Spiel; statt der Texte stehen ihre Schlüssel. */
const STORY_DORF = new Function('t', `${stuecke('src/seite/geschichte/daten.js', [/^const STORY_DORF = \{[\s\S]*?\};$/m])}\nreturn STORY_DORF;`)((k) => k);

/** s, bis ein schon geladener Himmel da ist (skyTheme.ready): Er blendet in fadeTime (skyOf) über, danach schärft er sich */
const GELADEN = (fadeTime) => fadeTime + +text('src/seite/himmel/skybox.js').match(/^  appear: ([\d.]+),/m)[1];

const nichts = () => {}, gleich = () => new Promise((r) => setImmediate(r));
const klassen = (...k) => {
  const s = new Set(k);
  return { contains: (x) => s.has(x), add: (...x) => x.forEach((y) => s.add(y)), remove: (...x) => x.forEach((y) => s.delete(y)),
    toggle: (x, an = !s.has(x)) => { if (an) s.add(x); else s.delete(x); } };
};
const SATZ = { dorf: 'geschichte.dorf.ende', uebersprungen: 'geschichte.dorf.endeUebersprungen', wald: 'Ankunft im Bergwald' };
const HOCH = { [SATZ.dorf]: 0.44, [SATZ.uebersprungen]: 0.44, [SATZ.wald]: 0.38 };

/**
 * Das Ende des Dorfs von «In den Bergwald» bzw. «Dorf überspringen» an. himmel: s, bis der Himmel des Bergwalds da ist
 * (null: so schnell der Code ihn überblendet, wenn er schon geladen ist, siehe GELADEN);
 * sinkt: s, bis das alte Brett versunken ist; theta: So weit ist das Brett von Hand gedreht; tun(bild): je Bild, vor dem Spieler (t in s);
 * n3: Namen des Schalters ?n3=. Zurück, was geschah.
 */
async function abschied({ geloest = true, ruhig = false, himmel = 2.6, theta = 0, tippt = true, tun = nichts, sitzen = false, sinkt = 0.5, n3 = [] } = {}) {
  let jetzt = 0, nummer = 0, gewaehlt = -Infinity, versunken = Infinity;
  const uhren = new Map(), log = [], bilder = [], zeit = () => jetzt / 1000, melde = (was, mehr = {}) => log.push({ t: zeit(), was, ...mehr });
  const board = L.createBoard(L.LEVELS[L.TUTORIAL_COUNT - 1]), camera = new THREE.PerspectiveCamera(40, 393 / 873, 0.1, 200);
  const cameraRig = { target: new THREE.Vector3(), userTheta: theta, goalTheta: theta, homing: null };
  const flow = { state: 'play', solved: geloest }, zeilen = {}, teil = (s) => (zeilen[s] ??= { textContent: '', classList: klassen(), replaceChildren: nichts });
  const cap = { classList: klassen(), offsetWidth: 0, querySelector: teil };
  const el = { classList: klassen('hidden'), dataset: {}, contains: () => false, querySelector: () => cap };
  const skyTheme = { current: 'village', fadeTime: 1, byId: new Map(['village', 'forest'].map((id) => [id, { sky: {} }])),
    set(id) { if (id !== this.current) { this.current = id; gewaehlt = jetzt; melde('Himmel'); } }, get ready() { return jetzt >= gewaehlt + 1000 * (himmel ?? GELADEN(this.fadeTime)); } };
  const wald = L.LEVELS.findIndex((l) => l.name === 'Wasserfarbe');
  const wuermchen = { da: sitzen, plaetze: wuermchenPlaetze(4.585), jetzt() { return this.plaetze.map((p) => wuermchenBild(p, 3)); }, sitzen(da) { this.da = da; } };
  const umwelt = { THREE, camera, cameraRig, flow, skyTheme, wuermchen, nachlese3: (name) => n3.includes(name), abflug, mulberry32, Y_AXIS: new THREE.Vector3(0, 1, 0), _gazeLook: new THREE.Vector3(),
    FIXED_TIME: null, BOARD: 8.4, PLATE: 9.8, LAYER_NO_REFLECT: 1, BEAM_Y: 0.42, innerHeight: 873, urlSky: null,
    wenigerBewegung: () => ruhig, $: () => el, t: (k) => k, gridToWorld: (x, z, y, v) => v.set((x - 3) * 1.2, y, (z - 3) * 1.2),
    renderer: { getPixelRatio: () => 1 }, ruhe: { lade: (p) => p }, scene: { add: nichts }, sceneLoop: { wake: nichts }, game: { board },
    prepareLevel: nichts, setHovered: nichts, audio: { rotate: nichts, stern: nichts }, celebration: { active: false }, leistung: { waehrend: (n, p) => p },
    himmelsWagen: { richtung: (k, z) => z.set((k - 4) * 0.08, 0.75 + 0.03 * (k % 2), -1).normalize() }, wagen: { form: Array(7) }, progress: { save: nichts }, LEVELS: L.LEVELS, STORY_LEVELS: L.STORY_LEVELS, TUTORIAL_COUNT: L.TUTORIAL_COUNT, IS_TOUCH: true,
    ui: { hideSolved: nichts, hideHud: nichts, sternGezeigt: () => false }, document: { activeElement: null }, getComputedStyle: () => ({ opacity: '1' }),
    setShown: (e, an) => e?.classList?.toggle('hidden', !an), ladeZeichen: { warte: (an) => { if (an && !(log.at(-1)?.was === 'Ladezeichen')) melde('Ladezeichen'); } },
    STORY_CHAPTERS: [{ station: 1, sky: 'forest', title: 'Bergwald', travel: SATZ.wald, carrier: 'glow' }], storyChapterId: () => 'wald',
    STORY_DORF,
    changeLevel(i) { // das Brett versinkt, eine gedrehte Kamera fliegt heim (cameraGoHome, updateCamera)
      melde('versinkt');
      versunken = jetzt + sinkt * 1000;
      if (cameraRig.goalTheta) cameraRig.homing = { theta: cameraRig.goalTheta, t: 0, duration: 0.8 + 0.25 * Math.abs(cameraRig.goalTheta) };
    },
    weltwerte: { uWeltHell: { value: 0 } }, hellerHimmel: () => false, starteRing: () => melde('Lichtkreis'),
    enterLevel(i) { melde('Brett', { index: i }); flow.state = 'in'; flow.solved = false; },
    performance: { now: () => jetzt }, setTimeout: (tun, ms = 0) => { uhren.set(++nummer, { wann: jetzt + ms, tun }); return nummer; }, clearTimeout: (id) => uhren.delete(id) };
  const story = new Function(...Object.keys(umwelt), `${DATEN}\n${ABLAUF}\nreturn story;`)(...Object.values(umwelt));
  const stand = { platz: 0, geloest: [], gesehen: ['prolog', 'angebot', 'dorf'], dorf: { ende: null } };
  const flare = Object.assign(new THREE.Object3D(), { material: { opacity: 0 }, visible: false }), punkte = [];
  Object.assign(story, { grade: 'leicht', stand, steps: [{ c: 0, index: wald }], step: 0, inDorf: true, uebung: L.TUTORIAL_COUNT - 1, skipBtn: { classList: klassen('hidden') },
    flare, imFall: nichts, keepFocus: nichts, himmelStand: nichts, fillPath: (e, now) => melde('Leiste', { now }), zucke: (k) => melde('zuckt', { k }),
    lichtFuer: (i) => HOCH[(typeof i === 'function' ? i() : i).text], lichtHoch: () => HOCH[zeilen['.text'].textContent] ?? 0.3 });
  umwelt.scene.add = (p) => punkte.push(p);
  story.carrier = story.makeCarrier(96);
  const kamera = () => {
    const h = cameraRig.homing;
    if (h) {
      h.t = Math.min(1, h.t + 1 / 60 / h.duration);
      cameraRig.goalTheta = h.theta * (1 - (h.t < 0.5 ? 4 * h.t ** 3 : 1 - (2 - 2 * h.t) ** 3 / 2));
      if (h.t >= 1) cameraRig.homing = null;
    }
    cameraRig.userTheta += (cameraRig.goalTheta - cameraRig.userTheta) * (1 - 0.00002 ** (1 / 60));
    const th = cameraRig.userTheta + Math.sin(zeit() * 0.13) * 0.035, phi = 0.46 + Math.sin(zeit() * 0.21 + 1.3) * 0.018; // sie schwebt
    camera.position.set(Math.sin(phi) * Math.sin(th), Math.cos(phi), Math.sin(phi) * Math.cos(th)).multiplyScalar(26);
    camera.lookAt(0, 0, 0);
    if (story.gaze > 0) camera.lookAt(camera.position.clone().negate().normalize().lerp(story.gazeDir, story.gaze).normalize().add(camera.position));
    camera.updateMatrixWorld();
  };
  kamera();
  let tipps = 0, wartet = 0, fertig = false;
  const tippe = () => { tipps++; melde('Tipp'); story.tap(); };
  if (geloest) story.advanceDorf(); else story.skip();
  const spiel = { story, flow, stand, tippe, zeit, log };
  for (let n = 0; !fertig && n < 60 * 40; n++) {
    const dt = (1 + 0.12 * Math.sin(n * 2.3)) / 60; // Bilder sind nie genau gleich lang
    jetzt += dt * 1000;
    kamera();
    for (const [id, u] of [...uhren]) if (u.wann <= jetzt) { uhren.delete(id); u.tun(); }
    if (jetzt >= versunken) { versunken = Infinity; story.sunk(); }
    await gleich();
    story.update(dt);
    await gleich();
    const im = flare.position.clone().project(camera), sichtbar = !el.classList.contains('hidden') && !cap.classList.contains('swap');
    const P = punkte[0].geometry.attributes, K = story.carrier.kind;
    bilder.push({ t: zeit(), gaze: story.gaze, licht: flare.visible ? flare.material.opacity * 1 : 0, x: im.x, y: im.y, r: flare.position.distanceTo(camera.position), gross: flare.scale.x,
      satz: sichtbar ? zeilen['.text']?.textContent : null, halt: story.halt, punkte: K ? Array.from({ length: K.count }, (_, i) => [...P.position.array.slice(i * 3, i * 3 + 3), P.aAlpha.array[i], P.aSize.array[i]]) : null });
    tun({ ...spiel, bild: bilder.at(-1) });
    wartet = story.waitTap ? wartet + 1 / 60 : 0;
    if (tippt && wartet >= 0.4) { wartet = 0; tippe(); }
    fertig = !story.running;
  }
  assert.ok(fertig, `kommt in 40 s nicht an: ${JSON.stringify(log.slice(-4))}`);
  const erst = (was) => log.find((x) => x.was === was)?.t;
  return { ...spiel, tipps, bilder, erst, wald, wuermchen, kristalle: board.elements.filter((e) => e.type === 'target') };
}
const saetze = (r) => { const s = []; for (const b of r.bilder) if (b.satz && b.satz !== s.at(-1)?.satz) s.push({ satz: b.satz, von: b.t }); return s.map((x, i) => ({ ...x, bis: r.bilder.findLast((b) => b.satz === x.satz).t })); };
const ankunft = (r, was = '') => {
  assert.deepEqual(r.log.filter((x) => x.was === 'Brett').map((x) => x.index), [r.wald], `${was}: genau einmal wächst Level 1 des Bergwalds`);
  assert.ok(r.stand.gesehen.includes('wald') && !r.story.entering && !r.story.haltAuf && r.story.gaze === 0 && !r.story.flare.visible, `${was}: Einstieg gesehen, nichts bleibt`);
};

await test('genau ein Tipp, zwei Sätze mit Leiste, der erste steht 2,6 s ganz da', async () => {
  const r = await abschied({ himmel: 1.5 }), lesen = 2.6, [dorf, wald, ...mehr] = saetze(r);
  assert.deepEqual([r.tipps, r.stand.dorf.ende, dorf.satz, wald.satz, mehr.length], [1, 'gespielt', SATZ.dorf, SATZ.wald, 0]);
  assert.deepEqual(r.log.filter((x) => x.was === 'Leiste').map((x) => x.now), [0, 1], 'beide in der Gestalt der Ankunft');
  assert.deepEqual(r.log.filter((x) => x.was === 'zuckt').map((x) => x.k), [1]);
  assert.ok(Math.abs(dorf.von - UEBERGABE.satz) < 0.05, `der Satz kommt nach ${dorf.von} s`);
  const voll = dorf.von + 0.8;
  assert.ok(dorf.bis - voll >= lesen - 0.05 && dorf.bis - voll < lesen + 0.4, `${(dorf.bis - voll).toFixed(2)} s ganz da`);
  assert.ok(r.erst('versinkt') >= UEBERGABE.steigen - 0.02, 'das Brett versinkt erst, wenn der Blick oben ist');
  assert.equal(r.erst('Ladezeichen'), undefined);
  // vom ersten Licht an ist immer etwas da: der Lichtpunkt oder ein Satz, höchstens 0,1 s nicht
  let leer = 0, laengste = 0;
  for (const b of r.bilder.filter((q) => q.t > UEBERGABE.licht[0] + 0.1 && q.t < r.erst('Brett'))) { leer = b.licht > 0.05 || b.satz ? 0 : leer + 1 / 60; laengste = Math.max(laengste, leer); }
  assert.ok(laengste <= 0.1, `${laengste} s leerer Himmel`);
  ankunft(r);
});
await test('?n3=satz-spaet: Der Satz beginnt erst über Dach und Schneebergen, steht gleich lang ganz da, und mit einem Tipp wächst Level 1 höchstens 0,3 s später', async () => {
  const spaet = UEBERGABE.satzSpaet;
  assert.deepEqual([UEBERGABE.satz, spaet], [0.6, 1.4], 'an Bildern gewählt');
  assert.ok(spaet < UEBERGABE.steigen);
  for (const himmel of [null, 3.1, 4.5]) { // schon geladen: so schnell, wie der Code überblendet; auf dem Laptop 3,2 (gespielt) und 4,5 (übersprungen)
    const [alt, neu] = [await abschied({ himmel }), await abschied({ himmel, n3: ['satz-spaet'] })], [a, b] = [alt, neu].map((r) => saetze(r)[0]);
    assert.ok(Math.abs(a.von - UEBERGABE.satz) < 0.05 && Math.abs(b.von - spaet) < 0.05, `${a.von} s, ${b.von} s`);
    assert.ok(b.bis - b.von - 0.8 >= UEBERGABE.lesen - 0.05, `${(b.bis - b.von - 0.8).toFixed(2)} s ganz da`);
    assert.deepEqual([neu.tipps, neu.log.filter((x) => x.was === 'Leiste').length], [1, 2]);
    const mehr = neu.erst('Brett') - alt.erst('Brett');
    assert.ok(mehr < 0.3, `Himmel nach ${himmel ? `${himmel} s` : 'der Blende'}: ${mehr.toFixed(2)} s später`);
    console.log(`    Himmel nach ${himmel ? `${himmel} s` : 'der Blende'}: Satz ab ${a.von.toFixed(2)} → ${b.von.toFixed(2)} s, Level 1 wächst nach ${alt.erst('Brett').toFixed(2)} → ${neu.erst('Brett').toFixed(2)} s`);
    ankunft(neu);
  }
  // Das trägt nur, solange der Himmel länger braucht als der spätere Satz: ab 2,7 s hält das Ziel, mit 2,6 s nicht mehr.
  // Wird die Blende (fadeTime in skyOf, appear) kürzer als das, wird oben der Himmel «null» rot.
  const mehrBei = async (himmel) => (await abschied({ himmel, n3: ['satz-spaet'] })).erst('Brett') - (await abschied({ himmel })).erst('Brett');
  const [haelt, reisst] = [await mehrBei(2.7), await mehrBei(2.6)];
  assert.ok(haelt <= 0.3 && reisst > 0.3, `Himmel nach 2,7 s: ${haelt.toFixed(2)} s später, nach 2,6 s: ${reisst.toFixed(2)} s`);
  const ruhig = await abschied({ ruhig: true, n3: ['satz-spaet'] });
  for (const b of ruhig.bilder.filter((q) => q.t < spaet)) assert.ok(b.licht === 0 && !b.satz, 'mit «weniger Bewegung» kommen Licht und Satz weiter zusammen');
});
await test('ein Tipp beim Lesen kürzt die Mindestzeit, aber nicht den Himmel; danach wartet das Licht trotzdem auf den Tipp', async () => {
  const mitTipp = (himmel) => { let getippt = false; return abschied({ himmel, tun: ({ zeit, tippe }) => { if (!getippt && zeit() > 2) { getippt = true; tippe(); } } }); };
  const kurz = await mitTipp(0.3), lang = await mitTipp(5), wechsel = (r) => saetze(r)[0].bis;
  assert.deepEqual([kurz.tipps, lang.tipps], [2, 2], 'einer zum Kürzen, einer zum Fallen');
  assert.ok(wechsel(kurz) < 2.2, `nach ${wechsel(kurz)} s`);
  assert.ok(wechsel(lang) > 6.7 && wechsel(lang) < 7.2, `der Himmel kommt nach 6,8 s, der Wechsel nach ${wechsel(lang)} s`);
  assert.equal(lang.erst('Ladezeichen'), undefined, 'solange Satz und Licht stehen, kein Ladezeichen');
  ankunft(kurz);
  ankunft(lang);
});
await test('der Himmel kommt nicht: nach 8 s geht es weiter, mit dem Ladezeichen', async () => {
  const r = await abschied({ himmel: 12 });
  assert.ok(r.erst('Ladezeichen') > 9 && r.erst('Ladezeichen') < 12, `${r.erst('Ladezeichen')} s`);
  assert.equal(r.tipps, 1);
  ankunft(r);
});
await test('das Licht entsteht über den Kristallen, steigt im Bild gerade auf und ist dort immer gleich gross; kein Punkt springt', async () => {
  for (const sitzen of [false, true]) {
    const r = await abschied({ sitzen }), auf = r.bilder.filter((b) => b.t <= UEBERGABE.steigen + 0.02), oben = r.bilder.filter((b) => b.t > UEBERGABE.steigen + 0.1 && b.satz === SATZ.dorf);
    assert.ok(auf[0].r < 30 && Math.abs(oben[0].r - 60) < 0.01);
    for (const b of auf) assert.ok(Math.abs(b.gross / b.r - 5 / 60) < 1e-3, 'scheinbar so gross wie im Einstieg');
    for (const b of oben) assert.ok(Math.abs(b.x) < 0.02 && Math.abs(b.y - HOCH[SATZ.dorf]) < 0.02, `steht nicht über dem Satz: ${b.x}, ${b.y}`);
    const [a, z] = [auf[0], auf.at(-1)];
    for (const b of auf) assert.ok(Math.abs((b.x - a.x) * (z.y - a.y) - (b.y - a.y) * (z.x - a.x)) < 0.02, 'gerade');
    // Sprung: So weit liegt ein Punkt neben der Fortsetzung seiner Bewegung (Welt, auf den Abstand des Bretts umgerechnet)
    let sprung = 0;
    for (let n = 2; n < r.bilder.length && r.bilder[n].t < 4; n++) {
      const [p, q, s] = [r.bilder[n - 2], r.bilder[n - 1], r.bilder[n]], f = (s.t - q.t) / (q.t - p.t);
      if (!p.punkte) continue;
      s.punkte.forEach((x, i) => { sprung = Math.max(sprung, Math.hypot(...[0, 1, 2].map((k) => x[k] - q.punkte[i][k] - (q.punkte[i][k] - p.punkte[i][k]) * f)) * 26 / s.r); });
    }
    assert.ok(sprung < 0.3, `ein Punkt springt um ${sprung.toFixed(2)}`);
    console.log(`    grösster Sprung ${sprung.toFixed(3)}`);
    // zu Beginn liegen alle am Rand des Bretts, mit Sitzenden die ersten zwölf genau dort und hell
    const start = r.bilder.find((b) => b.punkte).punkte;
    assert.ok(start.every(([x, , zz]) => Math.max(Math.abs(x), Math.abs(zz)) > 4.2 && Math.max(Math.abs(x), Math.abs(zz)) < 4.95), 'am Brettrand');
    if (sitzen) {
      const orte = r.wuermchen.jetzt();
      orte.forEach((o, i) => assert.ok(Math.hypot(start[i][0] - o.x, start[i][1] - o.y, start[i][2] - o.z) < 0.05 && start[i][3] > 0.1, `Glühwürmchen ${i + 1}`));
      assert.equal(r.wuermchen.da, false, 'sie sind fort');
    } else assert.ok(start.every((p) => p[3] < 0.05), 'sie tauchen erst auf');
  }
});
await test('«Dorf überspringen» in Übung 4 nimmt denselben Weg, von der Mitte des Bretts aus', async () => {
  const r = await abschied({ geloest: false }), a = r.bilder[0];
  assert.deepEqual([r.tipps, r.stand.dorf.ende], [1, 'uebersprungen']);
  assert.ok(Math.abs(a.x) < 0.02 && Math.abs(a.y) < 0.12, `${a.x}, ${a.y}`);
  ankunft(r);
});
await test('Wer das Dorf überspringt, liest nur den zweiten Satz: Den Dreh hat Noa nur nach den Übungen raus; sonst gleich', async () => {
  const [gespielt, uebersprungen] = [await abschied(), await abschied({ geloest: false })].map(saetze);
  assert.deepEqual(uebersprungen.map((s) => s.satz), [SATZ.uebersprungen, SATZ.wald]);
  assert.deepEqual(uebersprungen.map((s) => [s.von, s.bis]), gespielt.map((s) => [s.von, s.bis]), 'zu denselben Zeiten');
  for (const sprache of ['de', 'en']) {
    const { ende, endeUebersprungen } = JSON.parse(text(`src/texte/${sprache}.json`)).geschichte.dorf;
    assert.equal(ende.replace(/^.*?\. /, ''), endeUebersprungen, sprache);
  }
});
await test('Esc: landet weich im selben Level, wann immer es kommt, ohne Tipp', async () => {
  for (const wann of [0.2, 1.2, 2.5, 4.3, 5.2]) {
    let weg = false;
    const r = await abschied({ tippt: false, tun: ({ zeit, story }) => { if (!weg && zeit() > wann) { weg = true; story.skip(true); } } });
    assert.equal(r.tipps, 0);
    ankunft(r, `nach ${wann} s`);
  }
});
await test('gedrehtes Brett: Die Kamera fliegt heim, das Licht bleibt vor ihr, und es fällt geradeaus', async () => {
  // eilig: Der Himmel ist gleich da, und ein Tipp kürzt das Lesen, bevor die Kamera daheim ist
  for (const [theta, eilig] of [[1.2, false], [-2.6, false], [-2.6, true]]) {
    let getippt = !eilig;
    const r = await abschied({ theta, himmel: eilig ? 0.1 : 2.6, tun: ({ zeit, tippe }) => { if (!getippt && zeit() > 2) { getippt = true; tippe(); } } }), stehend = r.bilder.filter((b) => b.t > 1.9 && b.t < r.log.findLast((x) => x.was === 'Tipp').t);
    for (const b of stehend) assert.ok(Math.abs(b.x) < 0.02 && b.y > 0.3 && b.y < 0.5, `${theta}: ${b.x.toFixed(3)}, ${b.y.toFixed(3)} nach ${b.t.toFixed(2)} s`);
    const winkel = r.story.gazeDir.x / Math.hypot(r.story.gazeDir.x, r.story.gazeDir.z);
    assert.ok(Math.abs(winkel) < 0.1, `Blick ${winkel}`);
    ankunft(r);
  }
});
await test('Das Licht fällt erst, wenn das alte Brett versunken ist, auch wenn längst getippt ist', async () => {
  const sinkt = 16, r = await abschied({ sinkt }), frei = r.erst('versinkt') + sinkt, getippt = r.log.findLast((x) => x.was === 'Tipp').t;
  assert.ok(getippt < frei - 3, `der letzte Tipp kommt vorher (${getippt}, versunken nach ${frei} s)`);
  const oben = r.bilder.filter((b) => b.t > getippt && b.t < frei - 0.02);
  assert.ok(oben.length > 100 && oben.every((b) => b.gaze === 1), 'der Blick senkt sich vor dem Versinken');
  assert.ok(r.erst('Brett') > frei, `das neue Brett wächst nach ${r.erst('Brett')} s, das alte versinkt bis ${frei} s`);
  ankunft(r);
});
await test('«weniger Bewegung»: nichts fliegt, Licht und Träger blenden an ihrem Platz mit dem Satz ein', async () => {
  const r = await abschied({ ruhig: true });
  assert.equal(r.story.carrier.von, null);
  for (const b of r.bilder.filter((q) => q.t < 4)) {
    assert.ok(Math.abs(b.x) < 0.03 && Math.abs(b.y - HOCH[SATZ.dorf]) < 0.03, `${b.x}, ${b.y}`);
    if (b.t < UEBERGABE.satz) assert.ok(b.licht === 0 && (b.punkte ?? []).every((p) => p[3] === 0), 'noch nichts');
  }
  assert.equal(r.tipps, 1);
  ankunft(r);
});
await test('Nach der letzten gelösten Übung gibt es nichts mehr zu überspringen, davor schon', async () => {
  for (const [uebung, solved, darf] of [[0, false, true], [0, true, true], [3, false, true], [3, true, false]]) {
    let gesehen = null;
    await abschied({ tun: ({ story, flow, stand }) => {
      if (gesehen !== null) return;
      const alt = { inDorf: story.inDorf, uebung: story.uebung, solved: flow.solved, ende: stand.dorf.ende, entering: story.entering, running: story.running };
      Object.assign(story, { inDorf: true, uebung, entering: null, running: false });
      flow.solved = solved;
      stand.dorf.ende = null;
      let endet = null;
      const echt = story.dorfEnde;
      story.dorfEnde = (art) => { endet = art; };
      gesehen = story.skippable();
      story.skip();
      assert.equal(endet, darf ? 'uebersprungen' : null, `Übung ${uebung + 1}`);
      story.dorfEnde = echt;
      Object.assign(story, { inDorf: alt.inDorf, uebung: alt.uebung, entering: alt.entering, running: alt.running });
      flow.solved = alt.solved;
      stand.dorf.ende = alt.ende;
    } });
    assert.equal(gesehen, darf, `Übung ${uebung + 1}, gelöst ${solved}`);
  }
});
await test('Karte der letzten Übung: Der Bergwald lädt schon, davor nicht; ebenso an der Weltgrenze die nächste Welt', () => {
  const laedt = ({ inDorf = true, uebung = L.TUTORIAL_COUNT - 1, step = 0, weg = false } = {}) => {
    const geladen = [], umwelt = { THREE, $: () => null, himmelsWagen: {}, TUTORIAL_COUNT: L.TUTORIAL_COUNT, game: { levelIndex: 3 }, setTimeout: (tun) => tun(),
      STORY_CHAPTERS: [{ sky: 'forest' }, { sky: 'beach' }], ui: { solvedVisible: () => !weg }, skyTheme: { preload: (id) => geladen.push(id) } };
    const story = new Function(...Object.keys(umwelt), `${DATEN}\n${ABLAUF}\nreturn story;`)(...Object.values(umwelt));
    Object.assign(story, { inDorf, uebung, step, steps: [{ c: 0 }, { c: 0 }, { c: 1 }], choosing: false, running: false }).preloadNext();
    return geladen.join();
  };
  assert.deepEqual([laedt(), laedt({ uebung: 2 }), laedt({ weg: true })], ['forest', '', '']);
  assert.deepEqual([0, 1, 2].map((step) => laedt({ inDorf: false, step })), ['', 'beach', '']);
});
await test('Himmelswechsel: Steht der Horizont im Bild (uebergabe), bleibt die Vorschau auf der Kugel aus, sonst blendet sie', async () => {
  const vorschau = async (entering) => {
    const himmel = (hell) => ({ sky: { rings: Array.from({ length: 9 }, () => [hell, hell, hell]), stars: 1, starsAboveHorizon: true } }), werte = [], uniform = (value) => ({ value });
    const skyTheme = { current: 'village', fadeTime: 1, byId: new Map([['village', himmel(0)], ['forest', himmel(1)]]), weight: { village: 1, forest: 0 }, set(id) { this.current = id; }, get ready() { return this.weight.forest === 1; } };
    const bg = { uPano: uniform(1), uRings: uniform(Array.from({ length: 9 }, () => new THREE.Vector3())), uPreviewOn: uniform(1) };
    const umwelt = { THREE, $: () => null, himmelsWagen: {}, skyTheme, urlSky: null, starsFromSin: () => 0, ladeZeichen: { warte: nichts }, performance: { now: () => 0 },
      background: { material: { uniforms: bg } }, stars: { material: { uniforms: { uFade: uniform(1), uHorizon: uniform(1), uFrom: uniform(0) } } } };
    const story = new Function(...Object.keys(umwelt), `${DATEN}\n${ABLAUF}\nreturn story;`)(...Object.values(umwelt));
    Object.assign(story, { entering, ersterHimmel: false, wait: async () => {
      const w = skyTheme.weight;
      if (w.village > 0) w.village = Math.max(0, w.village - 0.25); else w.forest = Math.min(1, w.forest + 0.25);
      bg.uPreviewOn.value = 1; // skyTheme.update
      story.blendSky();
      werte.push([bg.uPreviewOn.value, bg.uRings.value[4].x]);
    } });
    await story.skyOf({ sky: 'forest' });
    assert.equal(story.blend, null);
    assert.ok(werte.every(([, farbe], i) => !i || farbe > werte[i - 1][1]) && werte.at(-1)[1] === 1, 'die Farben gleiten von der alten Welt zur neuen');
    return werte.map(([an]) => an);
  };
  assert.deepEqual([...new Set(await vorschau({ skip: false, traegt: true }))], [0]);
  for (const entering of [null, { skip: false }]) assert.ok(Math.max(...await vorschau(entering)) === 1, 'sonst');
});
// Die Bühne geht zweimal aus: vor dem Ladezeichen ohne die Glühwürmchen, vor der Blende in den Einstieg alles
await test('Bühne: Der zweite Aufruf von himmelWeg lässt den Stern aus und nimmt nur noch die Glühwürmchen, der dritte nichts', () => {
  const [glatt, dauer, noch, weg] = [/^  const smooth01 = .*$/m, /^  const HIMMEL_AUS_MS = \d+;/m, /^ +const noch = \(seit\) => .*?;/m, /^    himmelWeg\(wuermer = true\) \{[\s\S]*?^    \},/m]
    .map((re) => stuecke('src/seite/geschichte/buehne.js', [re]));
  let jetzt = 1000;
  const { scene, hell } = new Function('performance', 'storySleep', `${glatt}\n${dauer}\nconst scene = { himmelAus: Infinity, wuermerAus: Infinity,\n${weg}\n};
    return { scene, hell: (ts) => { ${noch.trim()} return [noch(scene.himmelAus), noch(scene.wuermerAus)]; } };`)({ now: () => jetzt }, () => null);
  assert.deepEqual(hell(jetzt), [1, 1]);
  scene.himmelWeg(false);
  assert.deepEqual([hell(1075), hell(1150), hell(4000)], [[0.5, 1], [0, 1], [0, 1]], 'Polarstern und Wagen in 150 ms aus, die Glühwürmchen bleiben');
  jetzt = 4000;
  scene.himmelWeg();
  assert.deepEqual([hell(4000), hell(4075), hell(4150)], [[0, 1], [0, 0.5], [0, 0]], 'der Stern blitzt nicht wieder auf');
  jetzt = 5000;
  scene.himmelWeg();
  assert.deepEqual([hell(5000), hell(5075)], [[0, 0], [0, 0]], 'was aus ist, bleibt aus');
});
// Das Angebot nach dem Prolog (story.offer): Der Himmel der gewählten Welt fehlt noch, die Bühne wartet auf ihn
await test('Warten auf den Wald: Polarstern und Wagen der Bühne gehen einmal, bevor das Ladezeichen da ist, die Glühwürmchen bleiben', async () => {
  const warte = async (fehlt, ueben = false) => {
    let jetzt = 0;
    const log = [], sc = { laeuft: false, hint: nichts, kicker: nichts, leere: nichts, knoepfeWeg: nichts, ruheNachHalt: 0, el: { querySelector: () => null },
      say: async (text, o) => o?.umbau(null), actions: ([[, ja], [, nein]]) => (ueben ? ja : nein)(), himmelWeg: (w) => log.push(['weg', jetzt, w]) };
    const umwelt = { THREE, $: () => null, himmelsWagen: {}, STORY_DORF: { sky: 'village', warte: 8000, angebot: {} }, STORY_CHAPTERS: [{ sky: 'forest' }], sceneLoop: { wake: nichts }, setTimeout: (tun, ms = 0) => { jetzt += ms; tun(); },
      performance: { now: () => jetzt }, skyTheme: { get ready() { return jetzt >= fehlt; } }, ladeZeichen: { warte: (an, buehne) => log.push([an ? 'Ladezeichen' : 'fertig', jetzt, buehne]) } };
    const story = new Function(...Object.keys(umwelt), `${DATEN}\n${ABLAUF}\nreturn story;`)(...Object.values(umwelt));
    Object.assign(story, { see: nichts, setSky: nichts, keepFocus: nichts, stand: {} });
    assert.equal(await story.offer(sc), ueben);
    return log;
  };
  const lang = await warte(3000), weg = lang.filter(([was]) => was === 'weg'), an = lang.find(([was]) => was === 'Ladezeichen')[1];
  assert.equal(weg.length, 1);
  assert.ok(weg[0][1] - an >= 200 && weg[0][1] - an + 150 <= 400, `${weg[0][1] - an} ms nach dem Beginn; das Zeichen blendet nach 400 ms ein`);
  assert.equal(weg[0][2], false, 'die Glühwürmchen bleiben');
  assert.equal((await warte(3000, true)).filter(([was]) => was === 'weg').length, 1, 'auch vor dem Dorf');
  for (const fehlt of [0, 150]) assert.equal((await warte(fehlt)).filter(([was]) => was === 'weg').length, 0, `der Himmel kommt nach ${fehlt} ms: nichts geht aus`);
});
