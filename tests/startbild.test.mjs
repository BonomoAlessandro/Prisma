// Startbild «Sternbild über Noas Dorf» am gebauten Spiel, ohne Browser: Das feste Markup in index.html steht einmal und
// ohne Skript, daneben liegen nur Untertitel und Hinweis; der Hinweis hängt daran, dass ein Tipp gilt, und nach der
// Enthüllung laufen höchstens 14 Elemente weiter. Aufruf: node tests/startbild.test.mjs
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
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
const quelle = readFileSync(join(root, 'src/stil/start.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replaceAll('\r\n', '\n');
const nacht = html.match(/<!-- Startbild [\s\S]*?-->\s*(<div class="nacht">[\s\S]*?)<!-- \/Startbild -->/)?.[1] ?? '';

/** Die Elemente eines Stücks HTML der Reihe nach: [Tiefe, tag.klasse.klasse] (Kommentare und Inhalt von Skripten ausgenommen) */
const LEER = ['meta', 'link', 'br', 'img', 'input', 'hr'];
const elemente = (text) => {
  const liste = [];
  let tiefe = 0;
  for (const [, zu, tag, attribute, selbst] of text.replace(/<!--[\s\S]*?-->/g, '').replace(/(<(script|style)\b[^>]*>)[\s\S]*?(<\/\2>)/g, '$1$3')
    .matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*?)(\/?)>/g)) {
    if (zu) { tiefe--; continue; }
    liste.push([tiefe, [tag, ...(attribute.match(/\bclass="([^"]*)"/)?.[1].split(/\s+/) ?? [])].join('.')]);
    if (!selbst && !LEER.includes(tag)) tiefe++;
  }
  return liste;
};
/** Die Regeln des Stils ohne Keyframes und Medienabfragen: [Selektor, Inhalt], je Selektor einer Liste eine */
const regeln = [...quelle.replace(/@keyframes [\w-]+ \{(?:[^{}]*\{[^}]*\})*[^{}]*\}/g, '').replace(/@media [^{]+\{/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .flatMap(([, s, inhalt]) => s.split(/,(?![^()]*\))/).map((x) => [x.trim(), inhalt]));

console.log('Startbild (index.html, start.css)');
test('Das Markup steht einmal im Startbildschirm, ohne Skript und ohne Filter', () => {
  assert.equal(html.split('class="nacht"').length, 2);
  assert.ok(html.indexOf('id="intro"') < html.indexOf('class="nacht"'));
  assert.ok(nacht.length > 5000, 'Block zwischen <!-- Startbild … --> und <!-- /Startbild --> fehlt');
  assert.ok(!/<script|<filter|<image|url\((?!#nacht-(hof|licht)\))/.test(nacht));
  assert.ok(!/filter:|animation-timeline/.test(quelle), 'Filter im Stil');
});
test('Neben dem Bild stehen nur Untertitel und Hinweis, und seine Klassen heissen nirgends sonst so', () => {
  const intro = elemente(html.slice(html.indexOf('<div id="intro"'))), innen = intro.slice(1, intro.findIndex(([tiefe], i) => i > 0 && tiefe === 0));
  const block = innen.findIndex(([, name]) => name === 'div.nacht'), danach = innen.findIndex(([tiefe], i) => i > block && tiefe === 1);
  assert.deepEqual([...innen.slice(0, block), ...innen.slice(danach)].map(([tiefe, name]) => `${tiefe} ${name}`), ['1 div.sub', '1 button.start', '2 span']);
  assert.deepEqual(elemente(nacht).filter(([tiefe]) => tiefe === 0).map(([, name]) => name), ['div.nacht'], 'im Block Startbild');
  const klassen = new Set(elemente(nacht).map(([, name]) => name.split('.')[1]).filter(Boolean));
  assert.ok(klassen.size >= 11);
  assert.deepEqual(elemente(html.replace(nacht, '')).filter(([, name]) => name.split('.').slice(1).some((k) => klassen.has(k))), [], 'Klasse des Startbilds anderswo');
});
test('Jede Regel gilt nur im Startbildschirm', () => {
  assert.ok(regeln.length > 30);
  assert.deepEqual(regeln.map(([s]) => s).filter((s) => !/^#intro\b/.test(s)), []);
});
test('Keine Animation des Startbilds heisst wie eine andere im Stil', () => {
  const namen = [...quelle.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]);
  assert.ok(namen.length >= 9);
  for (const n of namen) assert.equal(stil.split(new RegExp(`@keyframes ${n}\\b(?!-)`)).length, 2, n);
});
test('Nach der Enthüllung laufen höchstens 14 Elemente weiter (Sterne, Dorf, Polarstern, Hinweis)', () => {
  const endlos = regeln.filter(([, inhalt]) => /\binfinite\b/.test(inhalt)).map(([s]) => s);
  assert.deepEqual(endlos, ['#intro .funkelt', '#intro .dorf', '#intro .polar svg', '#intro.ready:not(.steht) .start span']);
  assert.equal(nacht.split('class="dorf"').length + nacht.split('class="polar"').length, 4);
  assert.ok(nacht.split('class="funkelt"').length - 1 + 3 <= 14, `${nacht.split('class="funkelt"').length - 1} Sterne funkeln`);
});
test('Der Hinweis steht erst, wenn ein Tipp gilt, und der volle Strahl macht ihm vorher Platz', () => {
  const inhalt = (s) => regeln.filter(([r]) => r === s).map(([, x]) => x).join(' ');
  assert.match(inhalt('#intro:not(.ready) .start'), /opacity: 0; pointer-events: none/);
  assert.ok(!/animation/.test(inhalt('#intro .start')), 'eine Animation ab .go käme unter Last zu spät');
  assert.match(inhalt('#intro:not(.bald, .steht) .strahl'), /opacity: 1/);
  const ui = readFileSync(join(root, 'src/seite/oberflaeche/ui.js'), 'utf8'), ms = (n) => +ui.match(new RegExp(`const ${n} = (\\d+);`))[1];
  const reihe = ['BALD_MS', 'BEREIT_MS', 'INTRO_REVEAL_MS', 'RUHT_MS'].map(ms);
  assert.deepEqual(reihe, [...reihe].sort((a, b) => a - b), 'Platz, Tipp, Szene dahinter, Ruhe');
});

console.log(fehler ? `\n${fehler} Fehler` : '\nAlles ok');
process.exit(fehler ? 1 : 0);
