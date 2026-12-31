// Vorschläge der Nachlese zu Welle 3 an der Oberfläche (Ticket 25, Schalter ?n3=): reise-schnitt, reise-schatten,
// menue-grund und umbruch, je Name mit der Gegenprobe ohne ihn; satz-spaet prüft uebergabe.test.mjs. Methoden und Werte
// kommen aus dem Quelltext und laufen hier mit Attrappen, der Stil wird gelesen. Läuft in Node ohne Browser:
// node tests/nachlese3-oberflaeche.test.mjs. Fällt mit dem Schalter weg (Gewähltes zieht zu den Tests seines Teils).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lies = (pfad) => readFileSync(new URL(`../${pfad}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const geschichte = lies('src/seite/geschichte/geschichte.js'), menue = lies('src/seite/oberflaeche/menue.js');
const stil = (name) => lies(`src/stil/${name}.css`).replace(/\/\*[\s\S]*?\*\//g, '');
const methode = (quelle, name, einzug) => quelle.match(new RegExp(`^${einzug}(?:async )?${name}\\([^\\n]*\\) \\{\\n[\\s\\S]*?^${einzug}\\},`, 'm'))?.[0]
  ?? assert.fail(`${name} nicht gefunden`);
const mitNamen = (namen, code) => new Function(...Object.keys(namen), code)(...Object.values(namen));

let passed = 0;
async function test(name, fn) {
  try { await fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}
process.on('exit', () => console.log(`\n${passed} Tests bestanden.`));

const klassen = () => { const s = new Set(); return { contains: (k) => s.has(k), add: (k) => s.add(k), remove: (k) => s.delete(k), toggle: (k, an) => (an ? s.add(k) : s.delete(k)) }; };
const element = (kinder = {}, parentElement = null) => ({ textContent: '', parentElement, classList: klassen(), querySelector: (wahl) => kinder[wahl] ?? null });
const HELL = ['beach', 'desert'], HIMMEL = ['forest', 'beach', 'desert', 'volcano', 'solar', 'milky'];

await test('reise-schnitt, reise-schatten: .hell bei der Ankunft unter hellem Himmel (Meer, Wüste), sonst und ohne Schalter nie', () => {
  for (const n3 of [['reise-schnitt'], ['reise-schatten'], ['umbruch'], []]) {
    const story = mitNamen({ ui: { sternGezeigt: () => false }, nachlese3: (n) => n3.includes(n), hellerHimmel: (id) => HELL.includes(id),
      STORY_CHAPTERS: HIMMEL.map((sky) => ({ sky })) }, `return { ${methode(geschichte, 'fillCaption', '  ')} };`);
    const teile = () => ({ '.kicker': element(), '.text': element(), '.path': element(), '.tap': element() }), cap = element(teile(), element());
    Object.assign(story, { el: { querySelector: () => cap }, fillPath() {} });
    const bei = (path) => { story.fillCaption(cap, { text: 'Satz', path }); return cap.classList.contains('hell'); };
    const an = n3.some((n) => n.startsWith('reise-'));
    // 0: Dorf, 1 bis 6: die Welten, ohne Station: Finale; hin und zurück, sonst bliebe die Klasse hängen
    assert.deepEqual([2, 0, 3, 1, 2, 4, 3, 5, 2, 6, 3, undefined].map(bei), [an, false, an, false, an, false, an, false, an, false, an, false], n3.join());
  }
});
await test('reise-schnitt, reise-schatten: jeder nur mit seinem Namen und nur an Kicker und Satz unter .hell, die Werte als Variablen', () => {
  const css = stil('geschichte');
  for (const [name, angabe] of [['reise-schnitt', 'font-weight'], ['reise-schatten', 'text-shadow']]) {
    const regeln = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2].trim()]).filter(([s, a]) => s.includes(`n3-${name}`) || a.includes(`var(--${name})`));
    assert.deepEqual(regeln, [[`.n3-${name} #story .caption.hell :is(.kicker, .text)`, `${angabe}: var(--${name});`]]);
    assert.match(css, new RegExp(`#story \\.caption\\.hell \\{[^}]*--${name}: `));
  }
  // der Schnitt muss in der eingebundenen Schrift liegen, sonst zöge der Browser ihn künstlich fett
  const [von, bis] = stil('grund').match(/font-weight: (\d+) (\d+);/).slice(1).map(Number), schnitt = +css.match(/--reise-schnitt: (\d+);/)[1];
  assert.ok(schnitt > 300 && von <= schnitt && schnitt <= bis, `${schnitt} in ${von} bis ${bis}`);
});
const GRUND = mitNamen({}, `${menue.match(/^  const GRUND = \{[\s\S]*?\};$/m)[0]}\nreturn GRUND;`);
await test('menue-grund: Der Inhalt beginnt erst, wenn der Grund deckt und die Kopfzeile des Levels weg ist, von oben nach unten, höchstens 0,15 s länger als bisher', () => {
  const teile = GRUND.inhalt.map(([, von, bis]) => [von, bis]);
  const kopfzeileWeg = 1000 * +stil('oberflaeche').match(/#hud\.hidden \{ transition-duration: ([\d.]+)s; \}/)[1];
  const bisher = 1000 * +stil('menue').match(/^\.menue \{[\s\S]*?transition: opacity ([\d.]+)s ease;/m)[1];
  assert.ok(teile.every(([von]) => von >= GRUND.zu[1] && von >= kopfzeileWeg), `${teile[0][0]} ms`);
  assert.ok(teile.every(([von, bis], i) => bis > von && (!i || von >= teile[i - 1][0])));
  assert.ok(Math.max(...teile.map(([, bis]) => bis)) <= bisher + 150);
  assert.ok(GRUND.auf[0] >= teile.at(-1)[1] && GRUND.auf[1] <= 1800, 'er löst sich danach auf, bis der Blick oben ist (lift: 1,8 s)');
  const alle = GRUND.inhalt.map(([wahl]) => wahl).join(), geruest = menue.match(/<div class="menue-inhalt">[\s\S]*?\n      <\/div>\n      <div class="menue-frage/)[0];
  for (const [, teil] of geruest.matchAll(/^        <\w+ (?:type="button" )?class="([\w-]+)"/gm)) assert.ok(alle.includes(`.${teil}`), `${teil} käme sofort`);
});
await test('menue-grund: Der Grund hat die Farben des Himmels jeder Welt, über Meer und Wüste ist er also hell (keine Schwarzblende)', () => {
  const welten = ['village', ...[...lies('src/seite/geschichte/daten.js').matchAll(/ sky: '(\w+)'/g)].map((m) => m[1])];
  assert.ok(HIMMEL.every((id) => welten.includes(id)));
  for (const id of welten) {
    const f = GRUND.farben[id]?.split(', ') ?? assert.fail(`${id} fehlt`);
    assert.ok(f.length === 5 && f.every((c) => /^#[\da-f]{6}$/.test(c)), id);
    const hell = f.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))).map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b);
    assert.equal(Math.min(...hell) > 60, HELL.includes(id), `${id}: ${hell.map(Math.round)}`);
  }
});
/** Ein Element, dessen Animationen sich abfragen lassen: wert(ms) ist die Deckkraft daraus (nur die Eckwerte, geradlinig dazwischen) */
function bewegt() {
  const an = [];
  return { an, style: { setProperty(name, wert) { this[name] = wert; } }, offsetWidth: 0, animate(bilder, zeit) {
    const a = { ...zeit, weg: false, cancel() { this.weg = true; }, wert(ms) {
      const B = bilder.map((b, i) => ({ o: b.opacity, t: (b.offset ?? (i ? 1 : 0)) * zeit.duration })), i = B.findIndex((b) => b.t >= ms);
      return i <= 0 ? B[0].o : B[i - 1].o + (B[i].o - B[i - 1].o) * (ms - B[i - 1].t) / (B[i].t - B[i - 1].t);
    } };
    an.push(a);
    return a;
  } };
}
await test('menue-grund: nie Text, solange der Grund nicht deckt; auch gleich nach dem Schliessen wieder geöffnet, und kein Rest vom letzten Mal', () => {
  const root = bewegt(), teile = Object.fromEntries(GRUND.inhalt.map(([wahl]) => [wahl, bewegt()]));
  let deckkraft = 0;
  const m = mitNamen({ GRUND, root, inhalt: { querySelectorAll: (wahl) => [teile[wahl]] }, getComputedStyle: () => ({ opacity: String(deckkraft) }) },
    `let grund = []; return { ${methode(menue, 'decke', '      ')} };`);
  for (const rest of [0, 0.6]) {
    deckkraft = rest;
    const alte = [root, ...Object.values(teile)].flatMap((e) => e.an);
    m.decke('desert');
    assert.equal(root.style['--grund'], `linear-gradient(${GRUND.farben.desert})`);
    assert.ok(alte.every((a) => a.weg), 'die Bewegungen des letzten Öffnens enden');
    const deckt = root.an.findLast((a) => a.pseudoElement === '::after'), text = Object.values(teile).map((e) => e.an.at(-1));
    for (let ms = rest ? 120 : 0; ms <= GRUND.auf[0]; ms += 10) if (deckt.wert(ms) < 0.99) assert.ok(text.every((a) => a.wert(ms) === 0), `Text nach ${ms} ms`);
    assert.ok(text.every((a) => a.wert(0) === rest && a.wert(950) === 1));
    assert.deepEqual([deckt.wert(deckt.duration), root.style.transition], [0, '']);
  }
});
await test('menue-grund: nur «Menü» im Spiel ruft ihn und nur mit dem Schalter, sonst wartet wie bisher der Kopf 0,2 s', () => {
  for (const [n3, fest, erwartet] of [[true, null, ['decke desert']], [false, null, ['Kopf 400']], [true, 3, []], [false, 3, []]]) {
    const tat = [], story = mitNamen({ FIXED_TIME: fest, performance, nachlese3: (n) => n3 && n === 'menue-grund', skyTheme: { current: 'desert' }, menu: { decke: (id) => tat.push(`decke ${id}`) },
      document: { querySelector: () => ({ animate: (b, ms) => tat.push(`Kopf ${ms}`) }) } }, `return { ${methode(geschichte, 'toMenu', '  ')} };`);
    Object.assign(story, { darfHoch: () => true, openMenu() {}, grade: 'leicht' }).toMenu();
    assert.deepEqual(tat, erwartet);
  }
  assert.equal(geschichte.match(/menu\.decke\(/g).length, 1, 'nach dem Startbild, dem Epilog und aus der Übersicht wie bisher');
  const regeln = [...stil('menue').matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((r) => /\.menue::after/.test(r[1]));
  assert.deepEqual(regeln.map((r) => r[1].trim()), ['.n3-menue-grund .menue::after']);
  assert.match(regeln[0][2], /z-index: -1; pointer-events: none;.*opacity: 0;/);
});
await test('umbruch: Band, Untertitel und Tafeln der Bühne, nur mit dem Schalter', () => {
  const mit = ['oberflaeche', 'geschichte'].flatMap((n) => [...stil(n).matchAll(/([^{}]+)\{([^{}]*text-wrap[^{}]*)\}/g)].map((r) => [r[1].trim(), r[2].match(/text-wrap: (\w+)/)[1]]));
  assert.deepEqual(mit, [['#band.mit-weiter .band-satz', 'balance'], ['.n3-umbruch #band:not(.mit-weiter) .band-satz', 'pretty'],
    ['.n3-umbruch #story :is(.caption .text, .scene .line)', 'balance'], ['#story .scene .line', 'pretty']]);
});
