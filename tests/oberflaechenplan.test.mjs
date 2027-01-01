// Masse und Takte der Oberfläche (src/oberflaechenplan.js): der Name am Stern der laufenden Welt in der Sternkarte des
// Menüs bleibt frei vom Ring, auch am Scheitel des Atmens; die Takte am Abschluss einer Welt folgen aufeinander. Dazu
// der Stil (src/stil/menue.css, oberflaeche.css, uebersicht.css), der dieselben Zahlen trägt. Läuft in Node ohne Browser:
// node tests/oberflaechenplan.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ABSCHLUSS, etikettAbstand, ringRadius, STERNKARTE, wagenTakte } from '../src/oberflaechenplan.js';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const stil = (datei) => readFileSync(new URL(`../src/stil/${datei}.css`, import.meta.url), 'utf8').replace(/\r/g, '');
const css = stil('oberflaeche');
/** Angaben der Regeln, deren Selektor genau mit teil endet (alle zusammen). */
const regel = (teil) => {
  const treffer = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, s]) => s.replace(/\/\*[^]*?\*\//g, '').trim().endsWith(teil));
  assert.ok(treffer.length, `keine Regel ${teil}`);
  return treffer.map(([, , a]) => a).join(';');
};
const S = Array.from({ length: 53 }, (_, i) => 0.8 + i / 10); // px je Einheit der Form des Wagens: 0,8 … 6

const atmen = +stil('menue').match(/@keyframes menue-atmen \{ 50% \{ transform: scale\(([\d.]+)\); \} \}/)[1];
test('Sternkarte: zwischen Ring am Scheitel und Name bleiben in jeder Grösse mindestens 3 px, auch unter der Zahl', () => {
  // Name über dem Stern, am schrägsten der Vulkan ([0.35, −1]): Die Zahl (11 px) steht 0,15 em unter seinem Ansatz
  // (karteBild), ihr Schrägstrich reicht noch 2 px tiefer; der Strich des Rings steht 0,5 px über
  const hoch = 1 / Math.hypot(0.35, 1), tiefer = 0.15 * 11 + 2;
  for (const s of S) {
    const frei = hoch * etikettAbstand(s) - tiefer - (ringRadius(s) * atmen + 0.5);
    assert.ok(frei >= 3, `s ${s.toFixed(1)}: ${frei.toFixed(2)} px`);
  }
});
test('Sternkarte: Der Name rückt nur nach aussen, höchstens so weit, wie der Ring es braucht', () => {
  for (const s of S) {
    const abstand = etikettAbstand(s), ohneRing = Math.min(20, 2 * s + 8);
    assert.ok(abstand >= ohneRing, `s ${s}`);
    assert.ok(abstand === ohneRing || Math.abs(abstand - (ringRadius(s) * STERNKARTE.atmen + STERNKARTE.luft)) < 1e-9, `s ${s}`);
  }
});
test('Sternkarte: Der Ring atmet im Stil so weit, wie die Rechnung annimmt', () => {
  assert.equal(atmen, STERNKARTE.atmen);
});
test('Übersicht: Die Grundlinie der Namen am Himmel rechnet in jedem Format mit der Schrift, die der Stil setzt', () => {
  const js = readFileSync(new URL('../src/seite/oberflaeche/uebersicht.js', import.meta.url), 'utf8').replace(/\r/g, '');
  const teil = (re) => js.match(re)?.[0] ?? assert.fail(`uebersicht.js: ${re} fehlt`);
  const schrift = (gilt) => new Function('matchMedia', 'seiteMedia', `${teil(/const QUER = .*;/)} ${teil(/const HIMMEL = \{[^]*?\n {2}\};/)}
    ${teil(/const schrift = .*;/)} return schrift;`)((media) => ({ matches: media === gilt }), (media) => media);
  teil(/1\.15 \* schrift\)/); // so rechnet grund
  // Medienabfragen des Stils, die .ueb-h-name eine Grösse geben ('' ohne Abfrage)
  const uebersicht = stil('uebersicht'), bloecke = /^@media ([^{]+) \{\n([^]*?)^\}/gm;
  const groessen = [['', uebersicht.replace(bloecke, '')], ...[...uebersicht.matchAll(bloecke)].map(([, media, regeln]) => [media, regeln])]
    .flatMap(([media, regeln]) => [...regeln.matchAll(/^ *\.ueb-h-name \{ font-size: ([\d.]+)px/gm)].map(([, px]) => [media, +px]));
  assert.deepEqual(groessen.map(([media]) => media), ['', '(max-width: 600px) and (orientation: portrait)', '(max-height: 500px)']);
  for (const [media, px] of groessen) assert.equal(schrift(media), px, media || 'ohne Medienabfrage');
});
test('Abschluss: Zahlen, dann Wagen, dann Linie und Blitz, dann erst endet der Aufbau', () => {
  const { zahlen, zaehlen, wagen, blende, blitz, scheitel, hof, aufbau } = ABSCHLUSS;
  assert.ok(zahlen > 0 && zahlen + zaehlen <= wagen, 'gezählt, bevor der Wagen kommt');
  for (let neu = 1; neu <= 7; neu++) { // ein bis sieben wache Sterne
    const takte = wagenTakte(7, Array.from({ length: neu }, (_, i) => i + 1));
    assert.ok(Math.max(...takte) + blende <= blitz, `Blitz nach dem letzten Stern (${Math.max(...takte)} + ${blende})`);
  }
  assert.ok(aufbau >= blitz + scheitel && aufbau <= 1300, 'Aufbau nach dem Blitz, höchstens 1,3 s');
  assert.ok(Math.abs(blitz + hof - 2000) <= 100, 'Hof bis rund 2,0 s');
});
test('Abschluss: Stern für Stern, die wachen zuerst, der neue als ihr letzter, jeder Takt einmal', () => {
  const takte = wagenTakte(7, [3, 1, 7]);
  assert.deepEqual([...takte].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6].map((i) => ABSCHLUSS.wagen + i * ABSCHLUSS.stern));
  assert.deepEqual([1, 3, 7].map((k) => takte[k - 1]), [420, 480, 540]);
  assert.ok([2, 4, 5, 6].every((k) => takte[k - 1] > 540));
});
test('Abschluss: Der Stil trägt dieselben Zeiten', () => {
  const { zahlen, blende, blitz, hof } = ABSCHLUSS;
  assert.match(regel('#solved.auftritt .stats'), new RegExp(`karte-da \\d+ms ease-out ${zahlen}ms backwards`));
  assert.match(regel(':is(circle, line)'), new RegExp(`karte-da ${blende}ms ease-out var\\(--d\\) backwards`));
  assert.match(regel('line.neu'), new RegExp(`karte-linie \\d+ms ease ${blitz}ms backwards`));
  assert.match(regel('circle.neu'), new RegExp(`karte-schlaf calc\\(${blitz}ms - var\\(--d\\)\\) linear var\\(--d\\) backwards, karte-stern \\d+ms ease-in-out ${blitz}ms`));
  assert.match(regel('#solved-wagen .hof'), new RegExp(`karte-hof ${hof}ms ease-out ${blitz}ms backwards`));
});
