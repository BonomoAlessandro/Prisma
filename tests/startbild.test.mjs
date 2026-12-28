// Startbild der Welle 3 (Ticket 19 von .scratch/aussehen/, Schalter ?w3=startbild) am gebauten Spiel, ohne Browser: Das
// feste Markup in index.html bleibt ohne den Schalter unsichtbar (jede Regel seines Stils hängt an einer Klasse), das
// Skript im Kopf setzt w3-startbild genau dann, wenn src/seite/welle3.js es auch tut, und nach der Enthüllung laufen
// höchstens 14 Elemente weiter. Aufruf: node tests/startbild.test.mjs
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { baue } from '../tools/spielserver.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let fehler = 0;
const test = (name, fn) => {
  try { fn(); console.log(`  ok  ${name}`); } catch (e) { fehler++; console.log(`  FEHLER  ${name}\n    ${e.message.replaceAll('\n', '\n    ')}`); }
};

const aus = mkdtempSync(join(tmpdir(), 'prisma-startbild-'));
let html, stil;
try {
  baue(aus);
  html = readFileSync(join(aus, 'index.html'), 'utf8');
  stil = readdirSync(join(aus, 'assets')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(aus, 'assets', f), 'utf8')).join('\n');
} finally { rmSync(aus, { recursive: true, force: true }); }
const quelle = readFileSync(join(root, 'src/stil/w3-p7b.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const nacht = html.match(/<!-- Startbild [\s\S]*?-->\s*(<div class="nacht">[\s\S]*?)<!-- \/Startbild -->/)?.[1] ?? '';

/** Das Skript aus dem Kopf des gebauten index.html mit dieser Adresse ausführen: Welche Klassen setzt es auf <html>? */
const kopf = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).filter((s) => s.includes('w3-startbild'));
const element = (klassen) => ({ classList: { add: (...n) => klassen.push(...n), toggle: () => {} }, style: { setProperty: () => {} }, setAttribute: () => {} });
const imKopf = (search) => {
  const klassen = [];
  const document = { documentElement: element(klassen), styleSheets: [], querySelector: () => element([]), addEventListener: () => {} };
  const seite = { location: { search }, document, navigator: { userAgent: '' }, URLSearchParams, devicePixelRatio: 1,
    screen: { width: 393, height: 873 }, innerWidth: 393, innerHeight: 873, matchMedia: () => ({ matches: false, addEventListener: () => {} }), addEventListener: () => {} };
  vm.runInNewContext(kopf[0], Object.assign(seite, { window: seite }));
  return klassen;
};
/** Dasselbe für src/seite/welle3.js (ohne sein import) */
const modul = readFileSync(join(root, 'src/seite/welle3.js'), 'utf8').replace(/^import .*$/gm, '').replace(/^export /gm, '');
const imModul = (search) => {
  const klassen = [];
  vm.runInNewContext(modul, { location: { search }, document: { documentElement: element(klassen) }, URLSearchParams });
  return klassen;
};

console.log('Startbild (index.html, w3-p7b.css)');
test('Das Markup steht einmal im Startbildschirm, ohne Skript und ohne Filter', () => {
  assert.equal(html.split('class="nacht"').length, 2);
  assert.ok(html.indexOf('id="intro"') < html.indexOf('class="nacht"'));
  assert.ok(nacht.length > 5000, 'Block zwischen <!-- Startbild … --> und <!-- /Startbild --> fehlt');
  assert.ok(!/<script|<filter|<image|url\((?!#nacht-(hof|licht)\))/.test(nacht));
  assert.ok(!/filter:|animation-timeline/.test(quelle), 'Filter im Stil');
});
test('Ohne den Schalter ist es unsichtbar: display: none im gebauten Stil, keine Regel ohne Klasse w3-', () => {
  assert.ok(/html:not\(\.w3-startbild\) #intro \.nacht\s*\{\s*display:\s*none;?\s*\}/.test(stil), 'die Regel fehlt im gebauten Stil');
  const ohneNamen = quelle.replace(/@keyframes [\w-]+ \{(?:[^{}]*\{[^}]*\})*[^{}]*\}/g, '').replace(/@media [^{]+\{/g, '');
  const selektoren = [...ohneNamen.matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap((m) => m[1].split(',')).map((s) => s.trim()).filter(Boolean);
  assert.ok(selektoren.length > 20);
  assert.deepEqual(selektoren.filter((s) => !/^html\.w3-[a-z-]+ /.test(s)), ['html:not(.w3-startbild) #intro .nacht']);
});
test('Keine Animation des Startbilds heisst wie eine andere im Stil', () => {
  const namen = [...quelle.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]);
  assert.ok(namen.length >= 9);
  for (const n of namen) assert.equal(stil.split(new RegExp(`@keyframes ${n}\\b(?!-)`)).length, 2, n);
});
test('Nach der Enthüllung laufen höchstens 14 Elemente weiter (Sterne, Dorf, Polarstern, Hinweis)', () => {
  const endlos = [...quelle.matchAll(/html\.w3-startbild #intro ([^{},]+)\{[^}]*\binfinite\b[^}]*\}/g)].map((m) => m[1].trim());
  assert.deepEqual(endlos, ['.funkelt', '.dorf', '.polar svg']);
  assert.equal(nacht.split('class="dorf"').length + nacht.split('class="polar"').length, 4);
  assert.ok(nacht.split('class="funkelt"').length - 1 + 3 <= 14, `${nacht.split('class="funkelt"').length - 1} Sterne funkeln`);
});

console.log('Schalter im Kopf (gebautes index.html gegen src/seite/welle3.js)');
test('Genau ein Skript im Kopf setzt die Klasse', () => assert.equal(kopf.length, 1));
test('Ja für neu, p7b und startbild, auch in einer Liste', () => {
  for (const s of ['?w3=neu', '?w3=p7b', '?w3=startbild', '?w3=fein,startbild', '?w3=p7b,strahl-kurz', '?debug&w3=neu', '?w3=startbild&t=2', '?w3=p9a%2Cp7b']) {
    assert.deepEqual(imKopf(s), ['w3-startbild'], s);
  }
});
test('Nein ohne w3, leer, für andere Namen und dasselbe Wort in einem anderen Parameter', () => {
  for (const s of ['', '?', '?w3', '?w3=', '?w3=,', '?w3=startbildx', '?w3=xstartbild', '?w3=start', '?w3=strahl-kurz', '?w3=tippantwort,ein-titel', '?w2=neu',
    '?nach=startbild', '?t=p7b', '?startbild', '?xw3=neu', '?w3=NEU', '?w3=neu%20', '?w3=p7b;neu', '#w3=neu']) assert.deepEqual(imKopf(s), [], s);
});
test('Für jeden Namen und Kurznamen dasselbe wie welle3.js', () => {
  const namen = [...modul.matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]).concat(['neu', 'toene', 'p9a', 'p7c', 'p10', 'p7b', 'p9b', 'p11', 'startbildx']);
  assert.ok(namen.length > 60);
  for (const n of namen) assert.equal(imKopf(`?w3=${n}`).includes('w3-startbild'), imModul(`?w3=${n}`).includes('w3-startbild'), n);
});

console.log(fehler ? `\n${fehler} Fehler` : '\nAlles ok');
process.exit(fehler ? 1 : 0);
