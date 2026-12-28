// Reise und Schrift der Welle 3 (Ticket 20 von .scratch/aussehen/, Schalter ?w3=p9b): was mit dem Tippen am Untertitel der
// Ankunft geschieht und welche Regeln ihn einfärben. Die Methoden kommen aus dem Quelltext der Geschichte (wie hudText in
// logic.test.mjs) und laufen hier mit Attrappen, der Stil wird gelesen. Läuft in Node ohne Browser:
// node tests/reise.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lies = (pfad) => readFileSync(new URL(`../${pfad}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const geschichte = lies('src/seite/geschichte/geschichte.js'), stil = lies('src/stil/w3-p9b.css').replace(/\/\*[\s\S]*?\*\//g, '');
/** Eine Methode von story (samt async) als Text, bis zu ihrer schliessenden Klammer auf derselben Einrückung */
const methode = (name) => geschichte.match(new RegExp(`^  (?:async )?${name}\\([^\\n]*\\) \\{\\n[\\s\\S]*?^  \\},`, 'm'))?.[0]
  ?? assert.fail(`${name} nicht gefunden`);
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

/** story.anhalten mit einer Uhr zum Stellen: was wann am Untertitel geschah */
function halt(namen) {
  const { story: el, cap } = untertitel(), lauf = { zu: 0, uhr: 0 };
  cap.querySelector('.tap').textContent = 'Tippen';
  const story = mitNamen({ performance: { now: () => lauf.uhr }, camera: { position: 0 }, STORY_FLUG: { halt: 0.6 }, welle3: (n) => namen.includes(n) },
    `return { ${methode('anhalten')} };`);
  Object.assign(story, { el, flare: { position: { clone: () => ({ sub: () => 'Ort' }) } },
    untilTap() { return new Promise((weiter) => { this.waitTap = weiter; }); }, close() { lauf.zu++; } });
  const tippe = async (ms) => { lauf.uhr = ms; story.waitTap(); await new Promise(setImmediate); };
  return { story, cap, lauf, tippe };
}

console.log('Reise und Schrift (geschichte.js, w3-p9b.css)');
await test('Jede Regel hängt an html.w3-<name>, ohne :has() und ohne Geschwister', () => {
  assert.ok(regeln.length >= 1);
  for (const [s] of regeln) {
    for (const teil of s.split(/,(?![^(]*\))/)) assert.match(teil.trim(), /^html(?:\.w3-[a-z-]+|:is\(\.w3-[a-z-]+(?:, \.w3-[a-z-]+)*\))+ /);
    assert.ok(!/:has\(|[+~]/.test(s), s);
  }
});
await test('reisetext: Der Untertitel geht mit dem Tippen, das den Halt beendet, nicht vorher und nicht erst im Fall', async () => {
  const { story, cap, lauf, tippe } = halt(['reisetext']);
  let fertig = false;
  const ende = story.anhalten().then(() => { fertig = true; });
  assert.equal(story.halt, true);
  await tippe(500);
  assert.deepEqual([fertig, lauf.zu, story.halt], [false, 0, true], 'ein Tippen in den ersten 0,6 s gilt noch dem Flug');
  await tippe(700);
  await ende;
  assert.deepEqual([lauf.zu, story.halt], [1, false], 'nach dem Tippen ist er zu, bevor die Reise weiterwartet');
  assert.equal(cap.querySelector('.tap').textContent, 'Tippen', 'die Aufforderung verschwände vor dem Satz');
});
await test('Ohne reisetext wie bisher: nur die Aufforderung geht, der Untertitel bleibt bis zum Fall', async () => {
  const { story, cap, lauf, tippe } = halt(['landung', 'schleier']), ende = story.anhalten();
  await tippe(700);
  await ende;
  assert.deepEqual([lauf.zu, cap.querySelector('.tap').textContent], [0, '']);
});
await test('reisetext: 400 ms, auch wenn das Licht gleich fällt (im-fall kürzt sonst auf 0,3 s)', () => {
  const [selektor, angaben] = regeln.find(([s]) => s.startsWith('html.w3-reisetext #story'));
  assert.match(angaben, /transition-duration: 0\.4s/);
  assert.ok(schwerer(selektor, 'html.im-fall #story.hidden'), selektor);
  assert.match(selektor, /\.mitte\[data-mode="caption"\]\.hidden$/, 'nur der Untertitel der Ankunft, nicht die Bühne');
});
await test('#story trägt .mitte genau so lange wie sein Untertitel; die Kopie zum Messen ändert daran nichts', () => {
  const story = mitNamen({ ui: { sternGezeigt: () => false } }, `return { ${methode('fillCaption')} };`);
  const { story: el, cap, kopie } = untertitel(), mitte = () => [el, cap].map((e) => e.classList.contains('mitte'));
  Object.assign(story, { el, fillPath() {} });
  story.fillCaption(cap, { kicker: 'Kapitel 1', text: 'Ankunft', path: 1 });
  assert.deepEqual(mitte(), [true, true]);
  story.fillCaption(kopie, { text: 'Finale' });
  assert.deepEqual(mitte(), [true, true], 'die Kopie von captionVorab');
  story.fillCaption(cap, { text: 'Finale' });
  assert.deepEqual(mitte(), [false, false]);
  story.fillCaption(cap, () => ({ text: 'Dorf', path: 0 }));
  assert.deepEqual(mitte(), [true, true], 'das Dorf ist Station 0');
});
