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
  assert.ok(schnitt === 400 && von <= schnitt && schnitt <= bis, `${schnitt} in ${von} bis ${bis}`);
  // fünf Lagen (Halbmesser in px, Deckkraft): damit sind die Kontraste gemessen; weniger trägt nicht, zehn sieht man als Fleck
  const lagen = [...css.match(/--reise-schatten: ([^;]+);/)[1].matchAll(/0 0 (\d+)px rgba\(2, 2, 8, ([\d.]+)\)/g)].map((m) => [+m[1], +m[2]]);
  assert.deepEqual(lagen, [[2, 0.9], [6, 0.9], [12, 0.9], [24, 0.9], [36, 0.8]]);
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
/**
 * Das Menü mit eigener Uhr: show, decke und hide aus dem Quelltext. Der Übergang der Wurzel und die Animationen laufen
 * geradlinig zwischen ihren Eckwerten; laufe(ms, je) geht in Bildern (1/60 s) weiter und gibt je Bild sicht(): so weit
 * sind Grund, Rand und Teile zu sehen (mal Deckkraft der Wurzel), dazu wurzel und zu (ganz weg).
 */
function menueModell() {
  const AUS_MS = +menue.match(/ AUS_MS = (\d+)/)[1], leer = () => {};
  let jetzt = 0, nummer = 0, u = { von: 0, ziel: 0, ab: 0, ms: 1 };
  const uhren = new Map(), wurzel = () => u.von + (u.ziel - u.von) * Math.min(1, (jetzt - u.ab) / u.ms);
  const element = () => ({ an: [], animate(bilder, { duration, pseudoElement }) {
    const ab = jetzt, B = bilder.map((b, i) => ({ o: b.opacity, t: (b.offset ?? (i ? 1 : 0)) * duration }));
    const a = { pseudoElement, weg: false, cancel() { this.weg = true; }, get currentTime() { return Math.min(jetzt - ab, duration); }, get playState() { return jetzt - ab < duration ? 'running' : 'finished'; },
      get wert() { const ms = jetzt - ab, i = B.findIndex((b) => b.t >= ms); return i <= 0 ? B[0].o : B[i - 1].o + (B[i].o - B[i - 1].o) * (ms - B[i - 1].t) / (B[i].t - B[i - 1].t); } };
    this.an.push(a);
    return a;
  } });
  const nach = (ziel) => { u = { von: wurzel(), ziel, ab: jetzt, ms: parseFloat(root.style.transitionDuration) || AUS_MS }; };
  const root = Object.assign(element(), { hidden: true, inert: true, offsetWidth: 0, contains: () => false,
    classList: { add: () => nach(0), remove: () => nach(1) },
    style: { transitionDuration: '', setProperty(name, wert) { this[name] = wert; }, set transition(wert) { this.transitionDuration = ''; if (wert === 'none') u = { von: u.ziel, ziel: u.ziel, ab: jetzt, ms: 1 }; } } });
  const teile = Object.fromEntries(GRUND.inhalt.map(([wahl]) => [wahl, element()])), lebend = () => [root, ...Object.values(teile)].flatMap((e) => e.an.filter((a) => !a.weg));
  const deckkraft = (el, pseudo) => el.an.findLast((a) => !a.weg && a.pseudoElement === pseudo && a.playState === 'running')?.wert ?? (el === root && !pseudo ? wurzel() : pseudo === '::after' ? 0 : 1);
  const umwelt = { GRUND, AUS_MS, root, STILL: '', inhalt: { querySelectorAll: (wahl) => [teile[wahl]] }, getComputedStyle: (el, pseudo) => ({ opacity: String(deckkraft(el, pseudo)) }),
    setTimeout: (tun, ms) => { uhren.set(++nummer, { wann: jetzt + ms, tun }); return nummer; }, clearTimeout: (id) => uhren.delete(id), cancelAnimationFrame: leer, matchMedia: () => ({ matches: false }),
    document: { activeElement: null }, knopf: { classList: { toggle: leer } }, sprachliste: { schliessen: leer }, beobachter: null, karte: null, uebersicht: null,
    ...Object.fromEntries(['lies', 'schliesseFrage', 'beendeFahrt', 'startWahl', 'render', 'zeichne', 'fokussiere', 'startFokus'].map((n) => [n, leer])) };
  const helfer = ['schichten', 'deckkraft', 'brichAb'].map((n) => menue.match(new RegExp(`^    const ${n} = [\\s\\S]*?;$(?=\\n(?:    (?:const|/\\*)|\\n))`, 'm'))[0]).join('\n');
  const m = mitNamen(umwelt, `let offen = false, gesperrt, frage, wisch, momentBis = 0, daten, stand0, wahlId, zeitAus = 0, plan = 0, grund = [];\n${helfer}\nreturn { ${['show', 'decke', 'hide'].map((n) => methode(menue, n, '      ')).join('\n')} };`);
  const sicht = () => { const w = root.hidden ? 0 : wurzel(); return { wurzel: w, zu: root.hidden, grund: w * deckkraft(root, '::after'), rand: w * deckkraft(root, '::before'), teile: Object.values(teile).map((t) => w * deckkraft(t)) }; };
  const laufe = (ms) => { const bilder = [], ende = jetzt + ms; while (jetzt < ende - 1e-6) { jetzt = Math.min(ende, jetzt + 1000 / 60); for (const [id, uhr] of [...uhren]) if (uhr.wann <= jetzt) { uhren.delete(id); uhr.tun(); } bilder.push(sicht()); } return bilder; };
  return { AUS_MS, root, lebend, sicht, laufe, zu: () => m.hide(), auf: (decke = true) => { m.show(); if (decke) m.decke('desert'); } };
}
const kommt = (a, b) => b.teile.some((t, i) => t > a.teile[i] + 1e-6); // von Bild a zu Bild b blendet ein Teil ein
/** Der grösste Sprung einer Schicht von Bild zu Bild; die schnellste Bewegung (der alte Inhalt geht in 120 ms) macht 0,14 */
const sprung = (bilder) => Math.max(...bilder.slice(1).flatMap((b, i) => [b.grund - bilder[i].grund, b.rand - bilder[i].rand, ...b.teile.map((t, k) => t - bilder[i].teile[k])].map(Math.abs)));
await test('menue-grund: nie Text, solange der Grund nicht deckt; auch beim zweiten Mal, und kein Rest vom letzten', () => {
  const m = menueModell();
  for (let mal = 0; mal < 2; mal++) {
    m.auf();
    assert.equal(m.root.style['--grund'], `linear-gradient(${GRUND.farben.desert})`);
    assert.deepEqual(m.sicht(), { wurzel: 1, zu: false, grund: 0, rand: 0, teile: GRUND.inhalt.map(() => 0) }, 'das Menü steht sofort, noch leer');
    const b = m.laufe(GRUND.auf[0]);
    for (const x of b) assert.ok(x.grund > 0.99 || x.teile.every((t) => t === 0), 'Text ohne Grund');
    assert.ok(b.at(-1).teile.every((t) => t === 1) && b.at(-1).grund === 1);
    const ende = m.laufe(GRUND.auf[1]).at(-1);
    assert.ok(ende.grund === 0 && ende.rand === 1 && ende.teile.every((t) => t === 1));
    m.zu(); // steht es ganz da, blendet es aus wie bisher
    const aus = m.laufe(m.AUS_MS + 20);
    assert.ok(Math.abs(aus[23].wurzel - 0.5) < 0.01 && aus.at(-1).zu && aus.every((x) => x.grund === 0));
    assert.deepEqual([m.lebend().length, m.root.style.transitionDuration], [0, '']);
  }
});
await test('menue-grund: Mitten im Öffnen geschlossen, blendet nichts mehr ein, und es geht so schnell, wie es kam', () => {
  for (const nach of [50, 200, 350, 600, 900, 1200]) {
    const m = menueModell();
    m.auf();
    m.laufe(nach);
    const vorher = m.sicht(), dauer = Math.min(nach, m.AUS_MS);
    m.zu();
    const b = [vorher, ...m.laufe(dauer + 20)];
    assert.ok(b.slice(1).every((x, i) => !kommt(b[i], x) && x.grund <= b[i].grund + 1e-6), `nach ${nach} ms geschlossen: etwas kommt noch`);
    const weg = b.findIndex((x) => x.zu) * 1000 / 60;
    assert.ok(weg > dauer - 1 && weg < dauer + 17, `nach ${nach} ms geschlossen: in ${weg.toFixed(0)} statt ${dauer} ms weg`);
    assert.ok(sprung(b) < 0.36, `nach ${nach} ms: ${sprung(b)}`); // 50 ms: in drei Bildern weg
    assert.deepEqual([m.lebend().length, m.root.style.transitionDuration], [0, ''], 'nichts bleibt hängen');
  }
});
await test('menue-grund: Mitten im Schliessen wieder geöffnet, springen weder Grund noch Teile, und Text kommt erst über dem Grund', () => {
  for (const nach of [200, 350, 600, 1200, 2000]) for (const wieder of [34, 100, 190, 400]) for (const decke of [true, false]) { // ohne decke: aus der Übersicht zurück
    const m = menueModell(), wo = `zu nach ${nach} ms, auf ${wieder} ms später${decke ? '' : ' (Übersicht)'}`;
    m.auf();
    m.laufe(nach);
    m.zu();
    const b = [m.sicht(), ...m.laufe(wieder)];
    m.auf(decke);
    b.push(m.sicht());
    assert.ok(sprung(b.slice(-2)) < 1e-6, `${wo}: Sprung um ${sprung(b.slice(-2)).toFixed(2)}`);
    const c = [b.at(-1), ...m.laufe(2000)];
    assert.ok(sprung(c) < 0.15, `${wo}: ${sprung(c).toFixed(2)} in einem Bild`);
    if (decke) assert.ok(c.slice(1).every((x, i) => x.grund > 0.99 || i > 60 || !kommt(c[i], x)), `${wo}: Text kommt ohne Grund`);
    assert.ok(c.at(-1).wurzel === 1 && c.at(-1).grund === 0 && c.at(-1).teile.every((t) => t === 1), wo);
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
