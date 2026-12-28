// Testet die reine Spiellogik (das Modul src/logik.js, bis Ticket 03 von .scratch/umbau/ der Bereich LOGIC in
// index.html) und Teile der Seite. Was er aus der Seite liest, liest er aus index.html und allen Modulen unter src/
// (spielQuelltext in tools/seitenmodule.mjs, seit Ticket 04 ist das Spiel Module), also aus dem Code, der im Spiel
// läuft. Im Block «Module» prüft er die Form der Module.
// Die Level, an denen sie die Strahlregel und den Löser prüft (Lösung, Eindeutigkeit, Würfel, Vergleiche), kommen aus
// Spiel und Vorrat (ALLE im gemeinsamen Lader tools/lader.mjs, Spec .scratch/noa-geschichte/); das Tutorial aus dem
// Spiel.
// Im Block «Offline» baut er das Spiel einmal (wie npm run build, in einen eigenen Ordner) und prüft den Build und den
// Dev-Server (Ticket 02 von .scratch/umbau/; braucht npm install).
// Aufruf: node tests/logic.test.mjs
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { loadSkies, checkSkies, layerTypes, boardTypes, codeSkies, orphans, runCode } from '../tools/sky-schema.mjs';
import { baue } from '../tools/spielserver.mjs';
import { module, spielQuelltext, zerlege } from '../tools/seitenmodule.mjs';
import * as L from '../src/logik.js';
import { REISE as REISE_DATEN, UEBUNGEN as UEBUNGEN_DATEN } from '../src/daten/level.js';
import { sprachen } from '../tools/texte.mjs';
import { uebersetzer } from '../src/texte/uebersetzung.js';
import { huelle, stuetzpunkte } from '../src/umriss.js';
import { KAMERAWERTE, verdreht } from '../src/kamerawerte.js';
import * as WALD from '../src/waldhilfe.js';
import * as WUERMCHEN from '../src/wuermchen.js';

/** Deutsche Texte der Übersetzungsschicht (Schritte der Führung sind seit Ticket 07 Schlüssel). */
const deutsch = uebersetzer(sprachen(), 'de');

const quelle = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');
const html = spielQuelltext(); // index.html und alle Module, der Code des Spiels

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ', name); }
  catch (e) { console.error('  FAIL', name, '\n      ', e.message); process.exitCode = 1; }
}

const level = (elements, name = 'test') => L.createBoard({ name, elements });
const pathOf = (res) => res.segments.map(s => `${s.x0},${s.z0}>${s.x1},${s.z1}`).join(' | ');

console.log('Spiegel');
test('Diagonaler Spiegel lenkt Ost nach Süd', () => assert.equal(L.reflectOnMirror(0, 1), 2));
test('Gegendiagonale lenkt Ost nach Nord', () => assert.equal(L.reflectOnMirror(0, 3), 6));
test('Senkrechter Einfall wirft zurück', () => assert.equal(L.reflectOnMirror(2, 0), 6));
test('Parallel: keine Ablenkung', () => assert.equal(L.reflectOnMirror(0, 0), 0));
test('rot und rot+4 sind gleichwertig', () => {
  for (let d = 0; d < 8; d++) for (let r = 0; r < 4; r++) assert.equal(L.reflectOnMirror(d, r), L.reflectOnMirror(d, r + 4));
});
test('Diagonaler Strahl an waagrechtem Spiegel', () => assert.equal(L.reflectOnMirror(1, 0), 7));

console.log('Strahlverfolgung');
test('Gerader Strahl trifft Ziel', () => {
  const r = L.traceBeams(level([{ type: 'source', x: 0, z: 3, dir: 0 }, { type: 'target', x: 5, z: 3 }]));
  assert.equal(r.segments.length, 1);
  assert.equal(r.solved, true);
  assert.deepEqual([r.segments[0].x1, r.segments[0].z1], [5, 3]);
});
test('Strahl ohne Hindernis läuft hinter der Feldkante aus', () => {
  const r = L.traceBeams(level([{ type: 'source', x: 0, z: 3, dir: 0 }, { type: 'target', x: 0, z: 0 }]));
  assert.equal(r.segments[0].x1, 6.5 + L.EDGE_RUN);
  assert.equal(r.events.at(-1).kind, 'edge');
  assert.equal(r.solved, false);
});
test('Spiegel lenkt um 90° auf das Ziel', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0 },
    { type: 'mirror', x: 3, z: 3, rot: 1 },
    { type: 'target', x: 3, z: 6 },
  ]));
  assert.equal(r.solved, true, pathOf(r));
  assert.equal(r.segments.length, 2);
  assert.equal(r.events[0].kind, 'reflect');
  assert.equal(r.segments[1].dist0, 3);
});
test('Parallel stehender Spiegel schluckt das Licht an der Kante', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0 },
    { type: 'mirror', x: 3, z: 3, rot: 0 },
    { type: 'target', x: 6, z: 3 },
  ]));
  assert.equal(r.solved, false, pathOf(r));
  assert.equal(r.events.at(-1).kind, 'absorb');
  assert.ok(Math.abs(r.segments.at(-1).x1 - (3 - L.MIRROR_HALF_WIDTH)) < 1e-9, pathOf(r));
});
test('Diagonaler Strahl parallel zum Diagonalspiegel endet an der Rahmenkante', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 0, dir: 1 },
    { type: 'mirror', x: 3, z: 3, rot: 1 },
  ]));
  const last = r.events.at(-1), seg = r.segments.at(-1);
  assert.equal(last.kind, 'absorb', pathOf(r));
  assert.equal(last.element, 1);
  const end = 3 - L.MIRROR_HALF_WIDTH / Math.SQRT2;
  assert.ok(Math.abs(seg.x1 - end) < 1e-9 && Math.abs(seg.z1 - end) < 1e-9, pathOf(r));
  assert.equal(seg.fade, undefined);
});
test('Nur Strahlen über die Feldkante laufen aus', () => {
  const r = L.traceBeams(level([{ type: 'source', x: 0, z: 3, dir: 0 }, { type: 'target', x: 5, z: 3 }]));
  assert.equal(r.solved, true);
  assert.ok(r.segments.every(s => s.fade === undefined));
});
test('Quelle schluckt auftreffendes Licht', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0 },
    { type: 'mirror', x: 4, z: 3, rot: 2 }, // wirft zurück
  ]));
  assert.equal(r.events.at(-1).kind, 'absorb');
  assert.ok(r.segments.length <= 3);
});
test('Geschlossene Schleife zwischen Spiegeln endet ohne Abbruch', () => {
  // Vier Spiegel bilden ein geschlossenes Rechteck. Mit Quellen allein ist so eine Schleife
  // nicht erreichbar (Spiegelabbildung ist umkehrbar, Quellen schlucken) – daher Strahl direkt einsetzen.
  const board = level([
    { type: 'mirror', x: 1, z: 1, rot: 3 }, // Nord → Ost
    { type: 'mirror', x: 5, z: 1, rot: 1 }, // Ost → Süd
    { type: 'mirror', x: 5, z: 5, rot: 3 }, // Süd → West
    { type: 'mirror', x: 1, z: 5, rot: 1 }, // West → Nord
  ]);
  const r = L.traceBeams(board, [{ x: 3, z: 1, dir: 0, color: 7 }]);
  // Ein Strahl, der schon unterwegs ist, wird nicht ein zweites Mal verfolgt – die Schleife ist exakt
  assert.equal(r.truncated, false);
  assert.ok(r.segments.length >= 4 && r.segments.length <= 6, 'Segmente: ' + r.segments.length);
  assert.ok(r.events.every(e => e.kind === 'reflect'), 'Strahl hat die Schleife verlassen: ' + pathOf(r));
});
test('Diagonaler Strahl läuft über die Feldecke hinaus aus', () => {
  const r = L.traceBeams(level([{ type: 'source', x: 0, z: 0, dir: 1 }]));
  const run = 6.5 + L.EDGE_RUN / Math.SQRT2;
  assert.ok(Math.abs(r.segments[0].x1 - run) < 1e-9 && Math.abs(r.segments[0].z1 - run) < 1e-9);
});
test('Quelle am Rand, die nach aussen zeigt', () => {
  const r = L.traceBeams(level([{ type: 'source', x: 0, z: 3, dir: 4 }]));
  assert.equal(r.segments.length, 1);
  assert.equal(r.segments[0].x1, -0.5 - L.EDGE_RUN); // läuft über die Kante hinaus aus
  assert.equal(r.segments[0].fade, L.EDGE_RUN);
});
test('Diagonaler Treffer auf ein Ziel', () => {
  const r = L.traceBeams(level([{ type: 'source', x: 0, z: 6, dir: 7 }, { type: 'target', x: 4, z: 2 }]));
  assert.equal(r.solved, true);
});
test('Ziel verdeckt dahinterliegenden Spiegel', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0 },
    { type: 'target', x: 2, z: 3 },
    { type: 'mirror', x: 4, z: 3, rot: 1 },
  ]));
  assert.equal(r.segments.length, 1);
  assert.ok(!r.events.some(e => e.kind === 'reflect'));
});
test('Diagonaler Strahl an Spiegel rot 1 (parallel) und rot 3 (Rückwurf)', () => {
  assert.equal(L.reflectOnMirror(1, 1), 1);
  assert.equal(L.reflectOnMirror(1, 3), 5);
});
test('Mischfarbe am Ziel: Rot + Blau = Magenta', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0, color: 'red' },
    { type: 'source', x: 3, z: 0, dir: 2, color: 'blue' },
    { type: 'target', x: 3, z: 3, color: 'magenta' },
  ]));
  assert.equal(r.hits.get(2), 5);
  assert.equal(r.solved, true);
});
test('Zusätzlicher falscher Strahl verdirbt das Ziel', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0, color: 'red' },
    { type: 'source', x: 3, z: 0, dir: 2, color: 'blue' },
    { type: 'target', x: 3, z: 3, color: 'red' },
  ]));
  assert.equal(r.solved, false);
});
test('Level ohne Ziele ist nie gelöst', () => {
  assert.equal(L.traceBeams(level([{ type: 'source', x: 0, z: 0 }])).solved, false);
});
test('fixed-Spiegel ist nicht drehbar, Ziele und Quellen nie', () => {
  const b = level([
    { type: 'mirror', x: 0, z: 0 }, { type: 'mirror', x: 1, z: 0, fixed: true },
    { type: 'source', x: 2, z: 0 }, { type: 'target', x: 3, z: 0 },
  ]);
  assert.deepEqual(b.elements.map(L.isRotatable), [true, false, false, false]);
});
test('Koordinaten ausserhalb und unbekannte Typen/Farben werfen Fehler', () => {
  assert.throws(() => level([{ type: 'mirror', x: 7, z: 0 }]));
  assert.throws(() => level([{ type: 'portal', x: 1, z: 1 }]));
  assert.throws(() => level([{ type: 'target', x: 1, z: 1, color: 'pink' }]));
});
test('dirToRotationY passt zu den Rasterrichtungen', () => {
  // three.js: Rotation um Y bildet (1,0,0) auf (cos θ, 0, −sin θ) ab
  for (let d = 0; d < 8; d++) {
    const th = L.dirToRotationY(d);
    const [dx, dz] = L.DIRS[d];
    const n = Math.hypot(dx, dz);
    assert.ok(Math.abs(Math.cos(th) - dx / n) < 1e-9 && Math.abs(-Math.sin(th) - dz / n) < 1e-9, 'Richtung ' + d);
  }
});
test('Weglänge ist über Reflexionen fortlaufend', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 0, dir: 1 },
    { type: 'mirror', x: 3, z: 3, rot: 2 },
    { type: 'target', x: 6, z: 6 },
  ]));
  for (let i = 1; i < r.segments.length; i++) {
    const p = r.segments[i - 1];
    assert.ok(Math.abs(p.dist0 + p.length - r.segments[i].dist0) < 1e-9);
  }
});
test('Doppelt belegte Zelle wirft Fehler', () => {
  assert.throws(() => level([{ type: 'source', x: 1, z: 1 }, { type: 'target', x: 1, z: 1 }]));
});
test('Ziel mit falscher Farbe zählt nicht', () => {
  const r = L.traceBeams(level([{ type: 'source', x: 0, z: 3, dir: 0, color: 'red' }, { type: 'target', x: 5, z: 3, color: 'blue' }]));
  assert.equal(r.solved, false);
  assert.equal(r.hits.get(1), L.COLORS.red);
});

console.log('Schnittnormalen');
test('Spiegelnormale zeigt zum einfallenden Strahl', () => {
  for (let r = 0; r < 8; r++) for (let d = 0; d < 8; d++) {
    if (L.reflectOnMirror(d, r) === d) continue; // parallel: kein Treffer
    const [nx, nz] = L.mirrorFrontNormal(r, d);
    const [dx, dz] = L.DIRS[d];
    assert.ok(nx * dx + nz * dz < 0, `rot ${r}, dir ${d}`);
    // reflektierter Strahl verlässt auf derselben Seite
    const [ox, oz] = L.DIRS[L.reflectOnMirror(d, r)];
    assert.ok(nx * ox + nz * oz > 0, `ausgang rot ${r}, dir ${d}`);
  }
});
test('Segmente tragen Schnittnormalen (Spiegel: Fläche, sonst senkrecht)', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0 },
    { type: 'mirror', x: 3, z: 3, rot: 1 },
    { type: 'target', x: 3, z: 6 },
  ]));
  const [a, b] = r.segments;
  assert.deepEqual(a.n0, [1, 0]);                       // Quelle: nach vorn
  assert.deepEqual(a.n1.map(v => +v.toFixed(3)), [-0.707, 0.707]); // Spiegelfläche, Einfallsseite
  assert.deepEqual(b.n0, a.n1);
  assert.deepEqual(b.n1.map(v => +v.toFixed(3) + 0), [0, -1]);  // Ziel: senkrecht zum Strahl
  assert.deepEqual(r.events[0].normal, a.n1);
});

console.log('Prisma, Filter, Kombinator, Blocker');
const colorsAt = (r, kind) => r.events.filter(e => e.kind === kind).map(e => e.color).sort();
test('Prisma: jede Stellung nach vorn bewirkt etwas anderes', () => {
  // Licht von Westen (dir 0); rot = Fächerrichtung, Rot links (−1), Blau rechts (+1)
  assert.deepEqual(L.refractInPrism(0, 7, 0), [{ dir: 7, color: 1 }, { dir: 0, color: 2 }, { dir: 1, color: 4 }]);
  assert.deepEqual(L.refractInPrism(0, 7, 1), [{ dir: 0, color: 1 }, { dir: 1, color: 2 }, { dir: 2, color: 4 }]);
  assert.deepEqual(L.refractInPrism(0, 7, 2), [{ dir: 1, color: 1 }, { dir: 2, color: 2 }, { dir: 3, color: 4 }]);
  assert.deepEqual(L.refractInPrism(0, 7, 7), [{ dir: 6, color: 1 }, { dir: 7, color: 2 }, { dir: 0, color: 4 }]);
  assert.deepEqual(L.refractInPrism(0, 7, 6), [{ dir: 5, color: 1 }, { dir: 6, color: 2 }, { dir: 7, color: 4 }]);
  const all = [0, 1, 2, 6, 7].map(r => JSON.stringify(L.refractInPrism(0, 7, r)));
  assert.equal(new Set(all).size, 5);
});
test('Prisma bei schrägem Einfall', () => {
  // Licht nach Südost (dir 1)
  assert.deepEqual(L.refractInPrism(1, 7, 3), [{ dir: 2, color: 1 }, { dir: 3, color: 2 }, { dir: 4, color: 4 }]); // +90°
  assert.deepEqual(L.refractInPrism(1, 7, 7), [{ dir: 6, color: 1 }, { dir: 7, color: 2 }, { dir: 0, color: 4 }]); // −90°
  assert.deepEqual(L.refractInPrism(1, 7, 5), []); // nach hinten
});
test('Prisma nach hinten gedreht: kein Austritt', () => {
  for (const r of [3, 4, 5]) assert.deepEqual(L.refractInPrism(0, 7, r), []);
});
test('Grundfarbe läuft auf ihrer Fächerbahn, Mischfarbe zerfällt', () => {
  assert.deepEqual(L.refractInPrism(0, 1, 1), [{ dir: 0, color: 1 }]);
  assert.deepEqual(L.refractInPrism(0, 3, 0), [{ dir: 7, color: 1 }, { dir: 0, color: 2 }]);
});
test('Prisma ohne Austritt schluckt das Licht im Feld', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0 },
    { type: 'prism', x: 2, z: 3, rot: 4 },
  ]));
  assert.equal(r.segments.length, 1);
  assert.equal(r.events.at(-1).kind, 'absorb');
});
test('Prisma im Feld: drei farbige Ziele', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0 },
    { type: 'prism', x: 2, z: 3, rot: 0 },
    { type: 'target', x: 5, z: 0, color: 'red' },
    { type: 'target', x: 6, z: 3, color: 'green' },
    { type: 'target', x: 5, z: 6, color: 'blue' },
  ]));
  assert.equal(r.solved, true, pathOf(r));
  assert.equal(r.events.filter(e => e.kind === 'refract').length, 1);
});
test('Filter lässt nur seine Farbe durch', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0 },
    { type: 'filter', x: 2, z: 3, color: 'yellow' },
    { type: 'target', x: 5, z: 3, color: 'yellow' },
  ]));
  assert.equal(r.solved, true);
  assert.equal(r.segments.at(-1).color, 3);
});
test('Filter ohne passende Farbe schluckt das Licht', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0, color: 'red' },
    { type: 'filter', x: 2, z: 3, color: 'blue' },
    { type: 'target', x: 5, z: 3, color: 'red' },
  ]));
  assert.equal(r.solved, false);
  assert.equal(r.segments.length, 1);
  assert.equal(r.events.at(-1).kind, 'absorb');
});
test('Kombinator mischt additiv und strahlt in seine Richtung ab', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0, color: 'red' },
    { type: 'source', x: 3, z: 6, dir: 6, color: 'blue' },
    { type: 'combiner', x: 3, z: 3, dir: 6 },
    { type: 'target', x: 3, z: 0, color: 'magenta' },
  ]));
  assert.equal(r.solved, true, pathOf(r));
  assert.equal(r.mixes.get(2), 5);
  // Ausgang setzt die Weglänge des spätesten Eingangs fort
  const out = r.segments.find(s => s.x0 === 3 && s.z0 === 3);
  assert.equal(out.dist0, 3);
});
test('Kombinator-Kette: zweiter Kombinator bekommt die Mischung des ersten', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 1, dir: 0, color: 'red' },
    { type: 'source', x: 2, z: 6, dir: 6, color: 'green' },
    { type: 'combiner', x: 2, z: 1, dir: 2 },  // Rot (+ später Grün von unten?) → Süd
    { type: 'combiner', x: 2, z: 4, dir: 0 },  // erhält Grün von unten und die Ausgabe des ersten
    { type: 'source', x: 6, z: 1, dir: 4, color: 'blue' },
    { type: 'target', x: 6, z: 4, color: 'white' },
  ]));
  // Kombinator 1: Rot + Blau = Magenta → Süd → Kombinator 2: + Grün = Weiss → Ost → Ziel
  assert.equal(r.mixes.get(2), 5);
  assert.equal(r.mixes.get(3), 7);
  assert.equal(r.solved, true, pathOf(r));
});
test('Rückkopplung über Spiegel endet im Fixpunkt', () => {
  // Ausgabe des Kombinators läuft über zwei Spiegel in ihn zurück
  const r = L.traceBeams(level([
    { type: 'source', x: 3, z: 6, dir: 6, color: 'red' },
    { type: 'combiner', x: 3, z: 3, dir: 6 },
    { type: 'mirror', x: 3, z: 1, rot: 1 },   // Nord → West
    { type: 'mirror', x: 1, z: 1, rot: 3 },   // West → Süd
    { type: 'mirror', x: 1, z: 3, rot: 1 },   // Süd → Ost → zurück in den Kombinator
  ]));
  assert.equal(r.mixes.get(1), 1);
  assert.ok(r.segments.length < 20);
});
test('Zwei Kombinatoren speisen sich gegenseitig ohne Quelle: kein Licht', () => {
  const r = L.traceBeams(level([
    { type: 'combiner', x: 1, z: 3, dir: 0 },
    { type: 'combiner', x: 5, z: 3, dir: 4 },
  ]));
  assert.equal(r.mixes.size, 0);
  assert.equal(r.segments.length, 0);
});
test('Lange Kombinator-Kette (> 8) wird vollständig durchgerechnet', () => {
  const els = [{ type: 'source', x: 0, z: 0, dir: 0, color: 'red' }];
  // Schlangenlinie durch das Feld: 12 Kombinatoren
  const path = [[1, 0, 2], [1, 1, 0], [2, 1, 0], [3, 1, 0], [4, 1, 2], [4, 2, 4], [3, 2, 4], [2, 2, 4], [1, 2, 2], [1, 3, 0], [2, 3, 0], [3, 3, 0]];
  for (const [x, z, dir] of path) els.push({ type: 'combiner', x, z, dir });
  els.push({ type: 'target', x: 6, z: 3, color: 'red' });
  const r = L.traceBeams(level(els));
  assert.equal(r.solved, true, pathOf(r));
  assert.equal(r.truncated, false);
  assert.equal(r.mixes.size, 12);
});
test('Rückkopplung verzögert den Kombinator-Ausgang nicht', () => {
  // Rot und Blau kommen bei 3 an; die Ausgabe läuft über drei Spiegel zurück in den Kombinator
  const r = L.traceBeams(level([
    { type: 'source', x: 6, z: 3, dir: 4, color: 'red' },
    { type: 'source', x: 3, z: 6, dir: 6, color: 'blue' },
    { type: 'combiner', x: 3, z: 3, dir: 6 },
    { type: 'mirror', x: 3, z: 1, rot: 1 },   // Nord → West
    { type: 'mirror', x: 1, z: 1, rot: 3 },   // West → Süd
    { type: 'mirror', x: 1, z: 3, rot: 1 },   // Süd → Ost → zurück
  ]));
  assert.equal(r.mixes.get(2), 5, pathOf(r));
  const out = r.segments.find(s => s.x0 === 3 && s.z0 === 3);
  assert.equal(out.dist0, 3);
});
test('Filter: Weiss → Magenta, Cyan durch Gelb → Grün', () => {
  const a = L.traceBeams(level([{ type: 'source', x: 0, z: 3, dir: 0 }, { type: 'filter', x: 2, z: 3, color: 'magenta' }]));
  assert.equal(a.segments.at(-1).color, 5);
  const b = L.traceBeams(level([{ type: 'source', x: 0, z: 3, dir: 0, color: 'cyan' }, { type: 'filter', x: 2, z: 3, color: 'yellow' }]));
  assert.equal(b.segments.at(-1).color, 2);
});
test('Prisma-Ausgänge: Feldkante, zweites Prisma, Blocker', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 1, dir: 0 },
    { type: 'prism', x: 1, z: 1, rot: 0 },      // Fächer geradeaus: Rot NO → Kante, Grün O, Blau SO
    { type: 'prism', x: 4, z: 1, rot: 0 },      // Grün läuft in Fächerrichtung weiter
    { type: 'blocker', x: 3, z: 3 },            // Blau SO über (2,2) auf (3,3)
  ]));
  assert.ok(r.events.some(e => e.kind === 'edge'));
  assert.equal(r.events.filter(e => e.kind === 'refract').length, 2);
  assert.ok(r.events.some(e => e.kind === 'absorb' && e.color === 4), pathOf(r));
});
test('Kombinator-Ausgang zurück zur Quelle wird dort geschluckt', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0, color: 'green' },
    { type: 'combiner', x: 4, z: 3, dir: 4 },
  ]));
  assert.equal(r.mixes.get(1), 2);
  assert.equal(r.events.at(-1).kind, 'absorb');
});
test('Blocker schluckt das Licht', () => {
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0 },
    { type: 'blocker', x: 3, z: 3 },
    { type: 'target', x: 6, z: 3 },
  ]));
  assert.equal(r.solved, false);
  assert.equal(r.events.at(-1).kind, 'absorb');
});
test('Prisma und Kombinator sind drehbar, Filter und Blocker nicht', () => {
  const b = level([
    { type: 'prism', x: 0, z: 0 }, { type: 'combiner', x: 1, z: 0 },
    { type: 'filter', x: 2, z: 0, color: 'red' }, { type: 'blocker', x: 3, z: 0 },
  ]);
  assert.deepEqual(b.elements.map(L.isRotatable), [true, true, false, false]);
});

console.log('Antippen (Weigerung)');
{
  // Kandidaten wie in pickElement: hit = Abstand des Strahls zum Trefferzylinder (oder null), px = Abstand der Mitte
  const spiegel = { type: 'mirror', x: 3, z: 3 }, prisma = { type: 'prism', x: 4, z: 3 };
  const quelle = { type: 'source', x: 3, z: 4 }, festerSpiegel = { type: 'mirror', x: 2, z: 3, fixed: true };
  const c = (el, hit, px = Infinity) => ({ el, hit, px });
  test('Festes Element allein getroffen: es ist gemeint', () => {
    assert.equal(L.pickTapped([c(quelle, 5)]), quelle);
    assert.equal(L.pickTapped([c(festerSpiegel, 5)], 26), festerSpiegel);
  });
  test('Drehbares getroffen gewinnt gegen ein festes davor', () => {
    assert.equal(L.pickTapped([c(quelle, 4), c(spiegel, 6)]), spiegel);
    assert.equal(L.pickTapped([c(festerSpiegel, 4), c(spiegel, 6)], 26), spiegel);
  });
  test('Drehbares im Toleranzbereich gewinnt gegen ein getroffenes festes (Handy, touchSlop)', () => {
    assert.equal(L.pickTapped([c(quelle, 5), c(quelle, null, 3), c(spiegel, null, 20)], 26), spiegel);
  });
  test('Drehbares ausserhalb des Toleranzbereichs: das feste ist gemeint', () => {
    assert.equal(L.pickTapped([c(quelle, 5), c(quelle, null, 3), c(spiegel, null, 30)], 26), quelle);
    assert.equal(L.pickTapped([c(quelle, 5), c(spiegel, null, 20)], 0), quelle); // Maus: ohne Toleranz
  });
  test('Unter Drehbaren: das vorderste getroffene, sonst das nächste', () => {
    assert.equal(L.pickTapped([c(spiegel, 7), c(prisma, 5)]), prisma);
    assert.equal(L.pickTapped([c(spiegel, 7), c(prisma, null, 2)], 26), spiegel);
    assert.equal(L.pickTapped([c(spiegel, null, 12), c(prisma, null, 9)], 26), prisma);
  });
  test('Nichts in Reichweite: keines', () => {
    assert.equal(L.pickTapped([]), null);
    assert.equal(L.pickTapped([c(quelle, null, 40), c(spiegel, null, 30)], 26), null);
  });
  // Sperre der Führung (.scratch/tutorial-neu/): die Elemente des Schritts gewinnen, auch ein festes vor einem drehbaren
  test('Sperre: das Element des Schritts gewinnt, auch ein festes gegen ein drehbares im Toleranzbereich', () => {
    const schritt = { weiter: 'antippen', bei: '2,3' }, vorrang = (el) => L.schrittErlaubt(schritt, el);
    assert.equal(L.pickTapped([c(festerSpiegel, 5), c(spiegel, null, 20)], 26, vorrang), festerSpiegel);
    assert.equal(L.pickTapped([c(festerSpiegel, null, 20), c(spiegel, 4)], 26, vorrang), festerSpiegel);
    assert.equal(L.pickTapped([c(festerSpiegel, null, 30), c(spiegel, 4)], 26, vorrang), spiegel); // ausser Reichweite
    assert.equal(L.pickTapped([c(festerSpiegel, 5), c(spiegel, null, 20)], 26), spiegel); // ohne Führung wie immer
  });
  test('Sperre: nur die Elemente eines Handlungsschritts dürfen reagieren, bei einer Erklärung keines', () => {
    assert.ok(L.schrittErlaubt({ weiter: 'drehen', bei: ['3,3', '4,3'] }, prisma));
    assert.ok(!L.schrittErlaubt({ weiter: 'drehen', bei: '4,3' }, spiegel));
    assert.ok(!L.schrittErlaubt({ weiter: 'erklaerung', bei: '3,3' }, spiegel));
    assert.ok(L.schrittErlaubt({ weiter: 'strahl', bei: '3,3', trifft: '4,3' }, spiegel));
    assert.ok(!L.schrittErlaubt({ weiter: 'strahl', bei: '3,3', trifft: '4,3' }, prisma), 'trifft ist nicht zu drehen');
    assert.ok(!L.schrittErlaubt(null, spiegel));
  });
}

console.log('Level');
// Löser aus tools/solver.mjs: folgt den Strahlen und probiert nur Elemente durch, die Licht bekommen.
const S = await import('../tools/solver.mjs');
// Alle Level aus Spiel und Vorrat (siehe Kopf)
const { ALLE } = await import('../tools/lader.mjs');
// Modus unique (nur die Eindeutigkeit gefragt): Bei höchstens einer Lösung liefert er dasselbe wie dieselbe Suche ohne
// ihn (ref), sonst hält er bei der zweiten Lösung an: mit den ersten Lösungen von ref und höchstens so vielen Knoten.
// Rückgabe: gesparte Knoten.
function checkUnique(lvl, bf, ref, opts, name) {
  const u = S.solve(lvl, { ...opts, unique: true });
  if (bf.count <= 1) { assert.deepEqual(u, ref, name); return 0; }
  assert.deepEqual(u.solutions, ref.solutions.slice(0, ref.solutions[0].free ? 1 : 2), name);
  assert.ok(u.count >= 2 && u.count <= bf.count && u.nodes <= ref.nodes && !u.aborted, `${name}: ${u.count} Lösungen, ${u.nodes} Knoten`);
  return ref.nodes - u.nodes;
}
// Der Löser lässt die Verfolgung am offenen Element weitermachen, statt von vorn zu beginnen. Jedes Blatt muss genau das
// Strahlbild liefern, das eine Verfolgung von vorn auf derselben Stellung ergibt.
const sameAsFresh = (name) => (r, board) => assert.deepStrictEqual(r, L.traceBeams(board), name + ' (Blatt wie von vorn)');
/** Anzahl Gesamtstellungen der drehbaren Elemente. */
const spaceOf = (lvl) => L.createBoard(lvl).elements.filter(L.isRotatable).reduce((m, el) => m * S.period(el), 1);
test('Löser stimmt mit stumpfem Durchprobieren überein (Lösungen und Fast-Lösungen, auch im Modus unique)', () => {
  for (const lvl of ALLE.LEVELS) {
    if (spaceOf(lvl) > 1 << 14) continue; // grosse Level nur mit dem schlauen Löser
    const bf = S.bruteForce(lvl), full = S.solve(lvl, { prune: false, onLeaf: sameAsFresh(lvl.name) }), cut = S.solve(lvl);
    assert.equal(full.count, bf.count, lvl.name);
    assert.equal(full.near, bf.near, lvl.name);
    assert.equal(cut.count, bf.count, lvl.name + ' (mit Abschneiden)');
    checkUnique(lvl, bf, cut, {}, lvl.name + ' (Modus unique)');
    checkUnique(lvl, bf, full, { prune: false }, lvl.name + ' (Modus unique ohne Abschneiden)');
  }
});
/**
 * Zufällige kleine Felder mit allen Elementtypen, auch drehbaren Kombinatoren (Rückkopplung); fester Seed.
 * combiners: [min, max] zusätzliche Kombinatoren, drehbar oder fest (mehrere Durchläufe der Verfolgung).
 */
function* randomFields(seed, count, combiners = null) {
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const colors = ['red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'];
  for (let n = 0; n < count; n++) {
    const size = int(4, 6), used = new Set(), els = [];
    const free = () => { for (;;) { const x = int(0, size - 1), z = int(0, size - 1); if (!used.has(x + ',' + z)) { used.add(x + ',' + z); return [x, z]; } } };
    const add = (e) => { const [x, z] = free(); els.push({ ...e, x, z }); };
    for (let i = int(1, 2); i > 0; i--) add({ type: 'source', dir: int(0, 7), color: rnd() < 0.7 ? 'white' : colors[int(0, 6)] });
    for (let i = int(1, 4); i > 0; i--) add({ type: 'mirror', rot: int(0, 3), fixed: rnd() < 0.2 });
    if (rnd() < 0.5) add({ type: 'prism', rot: int(0, 7) });
    if (rnd() < 0.4) add({ type: 'filter', color: colors[int(0, 5)] });
    if (rnd() < 0.4) add({ type: 'combiner', dir: int(0, 7) });
    for (let i = combiners ? int(...combiners) : 0; i > 0; i--) add({ type: 'combiner', dir: int(0, 7), fixed: rnd() < 0.5 });
    if (rnd() < 0.3) add({ type: 'blocker' });
    for (let i = int(1, 2); i > 0; i--) add({ type: 'target', color: colors[int(0, 6)] });
    yield { name: 'zufall ' + n, size, elements: els };
  }
}
/** Löser (mit und ohne Abschneiden, auch im Modus unique) gegen das Durchprobieren; Rückgabe: Lösungen, gesparte Knoten. */
function compareWithBruteForce(lvl) {
  const bf = S.bruteForce(lvl);
  const cut = S.solve(lvl);
  assert.equal(cut.count, bf.count, lvl.name + ' (mit Abschneiden)');
  const full = S.solve(lvl, { prune: false, onLeaf: sameAsFresh(lvl.name) });
  assert.equal(full.count, bf.count, lvl.name);
  assert.equal(full.near, bf.near, lvl.name + ' (Fast-Lösungen)');
  const saved = checkUnique(lvl, bf, cut, {}, lvl.name + ' (Modus unique)')
    + checkUnique(lvl, bf, full, { prune: false }, lvl.name + ' (Modus unique ohne Abschneiden)');
  return { count: bf.count, saved };
}
test('Löser stimmt auf 300 zufälligen kleinen Feldern mit dem Durchprobieren überein (auch im Modus unique)', () => {
  let checked = 0;
  for (const lvl of randomFields(12345, 300)) {
    if (spaceOf(lvl) > 4096) continue;
    compareWithBruteForce(lvl);
    checked++;
  }
  assert.ok(checked > 200, 'zu wenige Felder geprüft: ' + checked);
});
test('Löser stimmt auf Zufallsfeldern mit mehreren Kombinatoren mit dem Durchprobieren überein, Blätter wie von vorn', () => {
  // Mehrere Kombinatoren, drehbar und fest: Die Verfolgung hält auch beim Abschicken der Startstrahlen und in späteren
  // Durchläufen an und macht dort weiter.
  let checked = 0;
  for (const lvl of randomFields(2468, 300, [2, 3])) {
    if (spaceOf(lvl) > 4096) continue;
    compareWithBruteForce(lvl);
    checked++;
  }
  assert.ok(checked > 100, 'zu wenige Felder geprüft: ' + checked);
});
test('Löser: Weitermachen, wenn ein Kombinator vor und nach dem Anhalten Licht bekommt', () => {
  // Rot erreicht den Kombinator, bevor Grün am offenen Spiegel (3,5) anhält; mit Stellung 1 lenkt der Spiegel Grün in
  // denselben Kombinator. Die Geschwister mit Stellung 2 und 3 dürfen davon nichts sehen. Im zweiten Durchlauf hält die
  // Verfolgung beim Abschicken am drehbaren Kombinator an. Nach Norden läuft sein Ausgang über drei feste Spiegel in ihn
  // zurück: Eine verfälschte Mischung hielte sich dort, statt im nächsten Durchlauf zu verschwinden.
  const lvl = { name: 'Kombinator vor und nach dem Anhalten', elements: [
    { type: 'source', x: 0, z: 3, dir: 0, color: 'red' },
    { type: 'source', x: 6, z: 5, dir: 4, color: 'green' },
    { type: 'combiner', x: 3, z: 3, dir: 0 },
    { type: 'mirror', x: 3, z: 5, rot: 0 },
    { type: 'mirror', x: 3, z: 1, rot: 3, fixed: true },
    { type: 'mirror', x: 5, z: 1, rot: 1, fixed: true },
    { type: 'mirror', x: 5, z: 3, rot: 3, fixed: true },
  ] };
  const r = S.solve(lvl, { prune: false, onLeaf: sameAsFresh(lvl.name) });
  assert.equal(r.leaves, 32);
});
test('Löser stimmt auf zufälligen lösbaren Feldern mit dem Durchprobieren überein (auch im Modus unique)', () => {
  // Fast alle Zufallsfelder oben sind unlösbar. Hier bekommen die Ziele die Farbe, die in der zufälligen Startstellung
  // ankommt (Ziele ohne Licht fallen weg): Diese Stellung löst das Feld. Drehbare Elemente ohne Licht vervielfachen die
  // Lösungen; ein Feld mit solchen wird auch ohne sie geprüft (dann meist nur eine Lösung).
  let one = 0, several = 0, saved = 0;
  for (const field of randomFields(54321, 300)) {
    const b = L.createBoard(field), start = L.traceBeams(b), lit = S.litCells(start, b);
    const dark = (e, i) => L.isRotatable(b.elements[i]) && !lit.has(e.x + ',' + e.z);
    for (const withDark of field.elements.some(dark) ? [true, false] : [true]) {
      const elements = [];
      field.elements.forEach((e, i) => {
        if (!withDark && dark(e, i)) return;
        if (e.type !== 'target') elements.push(e);
        else if (start.hits.get(i)) elements.push({ ...e, color: L.COLOR_NAMES[start.hits.get(i)] });
      });
      const lvl = { ...field, elements };
      if (!elements.some(e => e.type === 'target') || spaceOf(lvl) > 4096) continue;
      const r = compareWithBruteForce(lvl);
      saved += r.saved;
      if (r.count === 1) one++;
      if (r.count > 1) several++;
    }
  }
  assert.ok(one > 20 && several > 20 && saved > 0, `${one} Felder mit einer Lösung, ${several} mit mehreren, ${saved} Knoten gespart`);
});
test('Zusammenlaufende Strahlen sind kein Abbruch', () => {
  // Zwei Strahlen treffen dasselbe Prisma aus verschiedenen Richtungen; ihre Farbanteile verlassen es
  // in denselben Richtungen. Der zweite wird nicht doppelt verfolgt – kein Abbruch, das Ergebnis ist exakt.
  const r = L.traceBeams(level([
    { type: 'source', x: 0, z: 3, dir: 0 },  // nach Ost
    { type: 'source', x: 3, z: 0, dir: 2 },  // nach Süd
    { type: 'prism', x: 3, z: 3, rot: 0 },   // Fächer nach Ost – für beide Einfallsrichtungen gleich
    { type: 'target', x: 6, z: 3, color: 'green' },
  ]));
  assert.ok(r.events.filter(e => e.kind === 'refract').length === 2, 'beide Strahlen treffen das Prisma');
  assert.equal(r.truncated, false);
  assert.equal(r.solved, true, pathOf(r));
});
test('Löser zählt Elemente ohne Licht als frei (mehrere Lösungen)', () => {
  const lvl = { name: 'frei', elements: [
    { type: 'source', x: 0, z: 3, dir: 0 },
    { type: 'target', x: 6, z: 3, color: 'white' },
    { type: 'mirror', x: 3, z: 0, rot: 1 }, // liegt abseits des Strahls
  ] };
  const r = S.solve(lvl);
  assert.equal(r.count, 4);
  assert.equal(r.solutions[0].free, 1);
});
test('Tutorial: steht am Anfang, 3–10 Level (eine Seite), jedes mit Schritten statt Hinweis', () => {
  assert.ok(L.TUTORIAL_COUNT >= 3 && L.TUTORIAL_COUNT <= 10, 'Tutorial-Level: ' + L.TUTORIAL_COUNT);
  L.LEVELS.forEach((l, i) => assert.equal(!!l.tutorial, i < L.TUTORIAL_COUNT, `Level ${i + 1} "${l.name}"`));
  // seit Ticket 03 der Führung: jede Übung hat Schritte, keine einen Hinweis
  for (const l of L.LEVELS.slice(0, L.TUTORIAL_COUNT)) {
    assert.ok(l.hint === undefined && l.schritte?.length > 0, l.name + ': Schritte statt Hinweis');
  }
});
test('Tutorial: führt alle Elementarten ein', () => {
  const kinds = new Set(L.LEVELS.slice(0, L.TUTORIAL_COUNT).flatMap(l => l.elements.map(e => e.type + (e.fixed ? ':fest' : ''))));
  for (const k of ['mirror', 'mirror:fest', 'blocker', 'prism', 'filter', 'combiner']) assert.ok(kinds.has(k), k);
  assert.ok(L.LEVELS.slice(0, L.TUTORIAL_COUNT).some(l => l.elements.some(e => e.type === 'source' && e.color && e.color !== 'white')), 'farbige Quelle');
});
// seit Ticket 07 von .scratch/umbau/ ist der Satz ein Schlüssel der Übersetzungsschicht; Platzhalter, Länge und Zahl
// der Sätze prüft tests/texte.test.mjs je Sprache
test('Tutorial-Schritte: jeder Satz ist ein Schlüssel der deutschen Texte', () => {
  for (const l of L.LEVELS.filter(q => q.tutorial)) {
    for (const s of l.schritte) assert.ok(s.text.startsWith('fuehrung.schritt.') && deutsch(s.text) !== s.text, `${l.name}: ${s.text}`);
  }
});

console.log('Führung im Dorf (Schritte)');
{
  const gefuehrt = L.LEVELS.slice(0, L.TUTORIAL_COUNT).filter(l => l.schritte);
  const am = (l, z) => l.elements.find(e => `${e.x},${e.z}` === z);
  test('Schritte: alle Übungen geführt', () => assert.equal(gefuehrt.length, L.TUTORIAL_COUNT));
  // seit .scratch/tutorial-neu/ höchstens vier (bisher drei); Länge und Sätze je Sprache: tests/texte.test.mjs
  test('Schritte: höchstens vier', () => {
    assert.equal(L.SCHRITTE_MAX, 4);
    for (const l of gefuehrt) {
      assert.ok(l.schritte.length >= 1 && l.schritte.length <= L.SCHRITTE_MAX, `${l.name}: ${l.schritte.length} Schritte`);
    }
  });
  test('Schritte: was weiterschaltet ist bekannt, das Element dazu steht auf dem Brett', () => {
    for (const l of gefuehrt) for (const s of l.schritte) {
      assert.ok(L.SCHRITT_WEITER.includes(s.weiter), `${l.name}: weiter «${s.weiter}»`);
      const zellen = s.bei === undefined ? [] : [].concat(s.bei);
      if (s.weiter !== 'erklaerung') assert.ok(zellen.length > 0, `${l.name}: «${s.text}» ohne Element`);
      for (const z of zellen) assert.ok(am(l, z), `${l.name}: kein Element bei ${z}`);
      if (s.weiter === 'drehen') for (const z of zellen) assert.ok(L.isRotatable(am(l, z)), `${l.name}: ${z} nicht drehbar`);
      // richtung: bei «drehen» die Richtung, bei «strahl» mit trifft nur die Geste der Hand
      if (s.richtung !== undefined) {
        assert.ok((s.weiter === 'drehen' || s.trifft) && [1, -1].includes(s.richtung), `${l.name}: richtung`);
      }
      // trifft: nur bei «strahl», eine Zelle auf dem Brett; bei ist dann das drehbare Element, das dafür zu drehen ist
      if (s.trifft !== undefined) {
        assert.ok(s.weiter === 'strahl' && typeof s.trifft === 'string' && am(l, s.trifft), `${l.name}: trifft ${s.trifft}`);
        for (const z of zellen) assert.ok(L.isRotatable(am(l, z)), `${l.name}: ${z} nicht drehbar`);
      }
      // farbe: nur bei «strahl», eine Farbe aus COLORS («Mischung» wartet auf Gelb am Kristall)
      if (s.farbe !== undefined) {
        assert.ok(s.weiter === 'strahl' && s.farbe in L.COLORS, `${l.name}: farbe ${s.farbe}`);
        // lichtBei kennt Farben nur am Kombinator (Mischung) und am Ziel (Treffer); sonst schaltete der Schritt nie
        for (const z of s.trifft === undefined ? zellen : [s.trifft]) {
          assert.ok(['combiner', 'target'].includes(am(l, z).type), `${l.name}: farbe an ${z} (${am(l, z).type})`);
        }
      }
      // ziel: wohin das Licht nach dem Satz soll, nie das Element im Lichtkegel
      for (const z of L.schrittZiele(s)) {
        assert.ok(['target', 'prism'].includes(am(l, z)?.type) && !zellen.includes(z), `${l.name}: ziel ${z}`);
      }
      // rezept: eine Erklärung an einem Kristall
      if (s.rezept !== undefined) {
        assert.ok(s.rezept === true && s.weiter === 'erklaerung' && zellen.length === 1 && am(l, zellen[0]).type === 'target', `${l.name}: rezept`);
      }
      // rezeptBleibt (?w3=rezept-bleibt): der Kristall, den der Schritt davor antippen lässt und der danach erklärt
      if (s.rezeptBleibt !== undefined) {
        const k = l.schritte.indexOf(s), davor = l.schritte[k - 1], danach = l.schritte[k + 1];
        assert.ok(davor.weiter === 'antippen' && davor.bei === s.rezeptBleibt && danach.rezept && danach.bei === s.rezeptBleibt, `${l.name}: rezeptBleibt`);
      }
    }
  });
  test('Schritte vorab (Vergleich ?w3=sicht,kameraschritt): nur in «Brechung» einer, die Kamera, ohne Element und mit bekanntem Satz', () => {
    assert.deepEqual(gefuehrt.map(l => (l.vorab ?? []).map(s => Object.entries(s).join(' '))),
      [[], ['text,fuehrung.nebenbei.kamera weiter,kamera'], [], []]);
    const s = gefuehrt[1].vorab[0];
    assert.ok(deutsch(s.text) !== s.text && L.SCHRITT_WEITER.includes(s.weiter) && L.schrittGeste(s) === null);
    assert.ok(L.schrittErfuellt(s, { art: 'kamera' }) && !L.schrittErfuellt(s, { art: 'weiter' }));
    for (const el of gefuehrt[1].elements) assert.ok(!L.schrittErlaubt(s, el), 'das Brett antwortet nicht');
    for (const l of gefuehrt) assert.ok(l.schritte.every(q => q.weiter !== 'kamera') && (l.vorab ?? []).length + l.schritte.length <= L.SCHRITTE_MAX);
  });
  test('Schritte: ein Ziel nennt der Satz, und wartet er auf den Strahl zu einem Kristall oder Prisma, ist es das', () => {
    assert.deepEqual(gefuehrt.map(l => l.schritte.map(s => L.schrittZiele(s).join(' '))),
      [['5,4', '', ''], ['4,4', '4,1 6,2 6,4'], ['', '4,0', '4,4'], ['', '3,3', '', '6,2']]);
    for (const l of gefuehrt) for (const s of l.schritte.filter(q => q.trifft)) {
      if (['target', 'prism'].includes(am(l, s.trifft).type)) assert.deepEqual(L.schrittZiele(s), [s.trifft], l.name);
    }
    for (const l of gefuehrt) { // im letzten Schritt alle Kristalle, die noch auf ihr Licht warten könnten, sonst keiner doppelt
      for (const s of l.schritte) assert.equal(new Set(L.schrittZiele(s)).size, L.schrittZiele(s).length, l.name);
    }
    assert.deepEqual(gefuehrt.flatMap(l => l.schritte.filter(s => s.rezept).map(s => s.text)), ['fuehrung.schritt.mischung.3']);
  });
  test('Schritte: ein festes Element zum Antippen hat kein drehbares im Nachbarfeld (Handy: das drehbare gewönne)', () => {
    for (const l of gefuehrt) for (const s of l.schritte.filter(q => q.weiter === 'antippen')) {
      for (const z of [].concat(s.bei)) {
        const f = am(l, z);
        if (!f.fixed) continue;
        const nah = l.elements.filter(e => e !== f && !e.fixed && ['mirror', 'prism', 'combiner'].includes(e.type)
          && Math.max(Math.abs(e.x - f.x), Math.abs(e.z - f.z)) <= 1);
        assert.deepEqual(nah.map(e => `${e.x},${e.z}`), [], `${l.name}: neben ${z}`);
      }
    }
  });
  // seit Ticket 02 von .scratch/tutorial-neu/ vier Übungen (Spec «Vier Übungen statt neun»), je ein neues Brett
  test('Schritte: die Inhalte je Übung (Spec .scratch/tutorial-neu/, «Vier Übungen statt neun»)', () => {
    const u = (n) => L.LEVELS.slice(0, L.TUTORIAL_COUNT).find(q => q.name === n);
    const art = (n) => u(n).schritte.map(s => s.weiter + (s.richtung === -1 ? '-zurück' : '')).join(' ');
    const typ = (n, z) => am(u(n), z).type, zelle = (q) => `${q.x},${q.z}`;
    assert.deepEqual(L.LEVELS.slice(0, L.TUTORIAL_COUNT).map(q => q.name),
      ['Erstes Licht', 'Brechung', 'Farbenlehre', 'Mischung']);
    // Erstes Licht: Tippen dreht (bis das Licht den festen Spiegel trifft), den festen Spiegel antippen (er wackelt),
    // rund gegen eckig und zurückdrehen: Der hintere Spiegel steht eine Stufe zu weit, einmal zurück löst die Übung
    const e = u('Erstes Licht'), es = e.schritte;
    assert.equal(art('Erstes Licht'), 'strahl antippen drehen-zurück');
    assert.ok(/Kristall/.test(deutsch(es[0].text)), 'der erste Satz nennt das Ziel');
    assert.ok(am(e, es[0].bei).type === 'mirror' && L.isRotatable(am(e, es[0].bei)) && es[0].trifft === es[1].bei);
    assert.ok(am(e, es[1].bei).type === 'mirror' && am(e, es[1].bei).fixed, 'fester Spiegel zum Antippen');
    assert.ok(/eckig/.test(deutsch(es[1].text)) && /[Ee]ckige.*runde/.test(deutsch(es[2].text)), 'rund gegen eckig');
    assert.equal(L.mod8(am(e, es[2].bei).rot - 1) % 4, e.solution[es[2].bei] % 4, 'eine Stufe zu weit');
    assert.deepEqual(Object.keys(e.solution).sort(), [es[0].bei, es[2].bei].sort(), 'genau die beiden runden Spiegel');
    // Brechung: den Spiegel drehen, bis das Licht das Prisma trifft (zu Beginn fällt es auf den Block, der Satz nennt
    // ihn), dann das Prisma bis zur Lösung
    const b = u('Brechung'), bs = b.schritte, bb = L.createBoard(b);
    assert.equal(art('Brechung'), 'strahl drehen');
    assert.ok(L.strahlTrifft(L.traceBeams(bb), bb.elements.find(q => q.type === 'blocker')) && /Block/.test(deutsch(bs[0].text)),
      'zu Beginn fällt das Licht auf den Block');
    assert.ok(typ('Brechung', bs[0].bei) === 'mirror' && typ('Brechung', bs[0].trifft) === 'prism');
    assert.ok(bs[1].bei === bs[0].trifft && /Prisma/.test(deutsch(bs[1].text)), 'Drehung am Prisma');
    // Farbenlehre: der Ring am Kristall (zu Beginn flackert dort eine falsche Farbe), das Grün aus dem Filter an seinen
    // Platz, dann der Spiegel der roten Lampe
    const f = u('Farbenlehre'), fs = f.schritte, fb = L.createBoard(f), fr = L.traceBeams(fb);
    assert.equal(art('Farbenlehre'), 'erklaerung strahl drehen');
    const ring = fb.elements.find(q => zelle(q) === fs[0].bei), hit = fr.hits.get(ring.id) ?? 0;
    assert.ok(ring.type === 'target' && hit && hit !== ring.color, 'zu Beginn eine falsche Farbe in seinem Ring');
    assert.ok(f.elements.some(q => q.type === 'filter') && /Filter/.test(deutsch(fs[1].text)), 'der Filter');
    assert.ok(f.elements.some(q => q.type === 'source' && q.color && q.color !== 'white'), 'farbige Lampe');
    assert.ok(typ('Farbenlehre', fs[1].bei) === 'mirror' && typ('Farbenlehre', fs[2].bei) === 'mirror');
    // Mischung: den Kristall antippen (er zeigt sein Rezept), der Spiegel, bis Rot und Grün ihn zusammen treffen, eine
    // Erklärung dazu, der Kombinator bis zur Lösung
    const m = u('Mischung'), ms = m.schritte;
    assert.equal(art('Mischung'), 'antippen strahl erklaerung drehen');
    assert.ok(typ('Mischung', ms[0].bei) === 'target' && ms[1].trifft === ms[0].bei && ms[1].farbe === 'yellow');
    assert.ok(ms[2].bei === ms[0].bei && typ('Mischung', ms[3].bei) === 'combiner');
    // Hinweise nebenbei: die Kamera nur in «Brechung», bis man sie einmal gedreht hat (fuehrung.kameraBenutzt)
    assert.deepEqual(gefuehrt.map(q => q.nebenbei), [undefined, ['kamera'], undefined, undefined]);
    // die Elemente der Lehrinhalte stehen im Lichtkegel eines Schritts
    const beleuchtet = (n, t) => u(n).schritte.some(s => [].concat(s.bei ?? []).some(z => typ(n, z) === t));
    for (const [n, t] of [['Brechung', 'prism'], ['Farbenlehre', 'target'], ['Mischung', 'target'], ['Mischung', 'combiner']]) {
      assert.ok(beleuchtet(n, t), `${n}: ${t}`);
    }
  });
  // Ticket 01 von .scratch/tutorial-neu/: Auf dem Handy quer und bei 360 × 640 deckt das Band die unterste Reihe und
  // reicht in die zweitletzte; dort steht kein Element einer Übung
  test('Schritte: die beiden untersten Reihen jeder Übung sind leer (dort liegt das Band)', () => {
    for (const l of gefuehrt) {
      const size = l.size || 7;
      assert.deepEqual(l.elements.filter(e => e.z >= size - 2).map(e => `${e.type} ${e.x},${e.z}`), [], l.name);
    }
  });
  test('Schritte: der letzte ist eine Handlung (er endet erst mit dem Lösen), jede Handlung hat ein Element, das reagiert', () => {
    for (const l of gefuehrt) {
      assert.notEqual(l.schritte.at(-1).weiter, 'erklaerung', `${l.name}: letzter Schritt`);
      for (const s of l.schritte.filter(q => q.weiter !== 'erklaerung')) {
        const reagiert = [].concat(s.bei).map(z => am(l, z)).filter(el => L.isRotatable(el) || ((el.fixed || el.type === 'target') && s.weiter === 'antippen'));
        assert.ok(reagiert.length > 0, `${l.name}: «${s.text}» ohne Element, das unter der Sperre reagiert`);
      }
    }
  });
  // seit .scratch/tutorial-neu/ unter der Sperre: Die Suche dreht nur die Elemente des laufenden Schritts (auch
  // mehrmals) und tippt nur sie an; der letzte Schritt endet erst mit dem Lösen, also muss er mit seinen Elementen lösbar
  // sein (sonst steckte der Spieler fest)
  test('Schritte: wer unter der Sperre jedem Schritt mit der kürzesten Handlung folgt, löst erst im letzten, und dort sicher', () => {
    // wie fuehrung: nach jeder Drehung zuerst gelöst, dann der Schritt (Drehung oder Strahl), Strahl-Schritte, die
    // schon erfüllt sind, entfallen (nie der letzte); Erklärungen mit «Weiter»
    const kopie = (b) => {
      const elements = b.elements.map(e => ({ ...e })), grid = new Array(b.size * b.size).fill(null);
      for (const e of elements) grid[e.z * b.size + e.x] = e;
      return { ...b, elements, grid };
    };
    const steckt = [];
    for (const l of gefuehrt) {
      const s = l.schritte, letzter = s.length - 1;
      let b = L.createBoard(l), k = 0;
      const ueberspringe = () => {
        const r = L.traceBeams(b);
        while (k < letzter && s[k].weiter === 'strahl' && L.schrittErfuellt(s[k], { art: 'strahl', board: b, result: r })) k++;
      };
      ueberspringe();
      for (;;) {
        if (s[k].weiter === 'erklaerung') { k++; ueberspringe(); continue; }
        // Breitensuche über Drehungen (und Antippen fester Elemente und Kristalle) der Elemente des Schritts bis zum Weiterschalten,
        // im letzten Schritt bis zum Lösen
        const seen = new Set(), q = [[b, 0]];
        let weiter = null;
        while (q.length && !weiter) {
          const [bb, n] = q.shift();
          for (const [i, el] of bb.elements.entries()) {
            if (!L.schrittErlaubt(s[k], el)) continue; // die Sperre
            for (const d of L.isRotatable(el) ? [1, -1] : (el.fixed || el.type === 'target') && s[k].weiter === 'antippen' ? [0] : []) {
              const nb = kopie(bb), ne = nb.elements[i];
              if (d) { if (ne.type === 'combiner') ne.dir = L.mod8(ne.dir + d); else ne.rot = L.mod8(ne.rot + d); }
              const r = L.traceBeams(nb);
              const e = d ? { art: 'gedreht', el: ne, delta: d } : { art: 'angetippt', el: ne };
              if (d && r.solved) { weiter = { nb, geloest: true }; break; }
              if (k < letzter && (L.schrittErfuellt(s[k], e) || L.schrittErfuellt(s[k], { art: 'strahl', board: nb, result: r }))) {
                weiter = { nb, geloest: false }; break;
              }
              const key = nb.elements.map(x => x.rot + ':' + x.dir).join();
              if (d && n < 10 && !seen.has(key)) { seen.add(key); q.push([nb, n + 1]); }
            }
            if (weiter) break;
          }
        }
        if (!weiter) { steckt.push(`${l.name}: Schritt ${k + 1} ${k === letzter ? 'löst nicht' : 'nicht erfüllbar'}`); break; }
        assert.ok(!weiter.geloest || k === letzter, `${l.name}: gelöst schon in Schritt ${k + 1}`);
        b = weiter.nb;
        if (weiter.geloest) break;
        k++;
        ueberspringe();
      }
    }
    assert.deepEqual(steckt, [], 'unter der Sperre nicht lösbar');
  });
  // Review Ticket 01 von .scratch/tutorial-neu/: Der Test davor folgt nur dem kürzesten Weg. Ein Spieler darf die
  // markierten Elemente aber beliebig drehen (zurück statt vor, mehrmals) und schaltet damit weiter; danach sind sie
  // gesperrt. Kein so erreichbarer Stand darf eine Sackgasse sein, aus der nur noch der Neustart hilft
  // Im Schritt «langes Drücken» dreht nur zurück (fuehrung.nurLang). Ein blosser Tipp zählt nur mit, ab dem dritten
  // bleibt die Hand in der Schleife stehen; auch aus ihr heraus bringt langes Drücken weiter. Neustart, Verlassen und
  // Wiederkommen führen auf den Anfang oder denselben Stand
  // (mit Zähler 0), brauchen also keine eigenen Kanten
  // schritt(rots, k, tipps): die Stände, in die eine Handlung führt, statt der Rechnung hier (die Führung des Spiels, der
  // nächste Test); zurück: je Übung ihr Graph
  // vorab: mit den Schritten davor (?w3=sicht,kameraschritt); die Kamera dreht man immer weit genug, wie «Weiter»
  const schritteVon = (l, vorab) => (vorab ? [...(l.vorab ?? []), ...l.schritte] : l.schritte);
  const ohneSackgasse = (nachfolger = null, vorab = false) => {
    let staende = 0, schleifen = 0;
    const graphen = new Map();
    for (const l of gefuehrt) {
      const s = schritteVon(l, vorab), letzter = s.length - 1, b0 = L.createBoard(l);
      const drehbar = b0.elements.map((e, i) => i).filter(i => L.isRotatable(b0.elements[i]));
      const stell = (el) => (el.type === 'combiner' ? el.dir : el.rot);
      const brett = (rots) => {
        const b = L.createBoard(l);
        drehbar.forEach((i, j) => { if (b.elements[i].type === 'combiner') b.elements[i].dir = rots[j]; else b.elements[i].rot = rots[j]; });
        return b;
      };
      const ueberspringe = (b, k) => {
        const r = L.traceBeams(b);
        while (k < letzter && s[k].weiter === 'strahl' && L.schrittErfuellt(s[k], { art: 'strahl', board: b, result: r })) k++;
        return k;
      };
      const schluessel = ([rots, k, tipps]) => rots.join() + '|' + k + '|' + tipps;
      // alle erreichbaren Stände (Stellungen, Schritt, vergebliche Tipps) mit ihren Nachfolgern; geloest: eine Handlung löst
      const graph = new Map(), start = [drehbar.map(i => stell(b0.elements[i])), ueberspringe(b0, 0), 0], offen = [start];
      graph.set(schluessel(start), null);
      while (offen.length) {
        const [rots, k, tipps] = offen.pop(), b = brett(rots), nach = [], schleife = L.schrittHandBleibt(s[k], tipps);
        let geloest = false, lang = false; // lang: langes Drücken löst oder schaltet weiter
        if (nachfolger) ({ geloest, lang } = nachfolger(l, b, k, tipps, (z) => nach.push([drehbar.map(j => stell(z.board.elements[j])), z.schritt, Math.min(z.vergeblich, L.SCHRITT_GEDULD)])));
        else if (['erklaerung', 'kamera'].includes(s[k].weiter)) nach.push([rots, ueberspringe(b, k + 1), 0]);
        else for (const [i, el] of b.elements.entries()) {
          if (!L.schrittErlaubt(s[k], el)) continue;
          for (const d of L.isRotatable(el) ? [1, -1] : el.fixed || el.type === 'target' ? [0] : []) {
            if (d && !L.schrittRichtungErlaubt(s[k], d)) {
              nach.push([rots, k, Math.min(tipps + 1, L.SCHRITT_GEDULD)]);
              continue;
            }
            const nb = brett(rots), ne = nb.elements[i];
            if (d) { if (ne.type === 'combiner') ne.dir = L.mod8(ne.dir + d); else ne.rot = L.mod8(ne.rot + d); }
            const r = L.traceBeams(nb);
            if (d && r.solved) { geloest = true; lang ||= d < 0; continue; }
            const e = d ? { art: 'gedreht', el: ne, delta: d } : { art: 'angetippt', el: ne };
            const weiter = k < letzter && (L.schrittErfuellt(s[k], e) || L.schrittErfuellt(s[k], { art: 'strahl', board: nb, result: r }));
            lang ||= weiter && d < 0;
            nach.push([drehbar.map(j => stell(nb.elements[j])), weiter ? ueberspringe(nb, k + 1) : k, 0]);
          }
        }
        if (schleife) {
          assert.ok(lang, `${l.name}, Schritt ${k + 1}: Aus der Schleife der Hand heraus bringt langes Drücken nicht weiter`);
          schleifen++;
        }
        graph.set(schluessel([rots, k, tipps]), { geloest, nach: nach.map(schluessel) });
        for (const n of nach) if (!graph.has(schluessel(n))) { graph.set(schluessel(n), null); offen.push(n); }
        assert.ok(graph.size <= 200, `${l.name}: mehr als 200 Stände, die Suche läuft davon (zuletzt ${schluessel(nach.at(-1))})`); // es sind höchstens einige Dutzend
      }
      // rückwärts: von wo aus lässt sich die Übung noch lösen?
      const gut = new Set();
      for (let neu = true; neu;) {
        neu = false;
        for (const [key, v] of graph) {
          if (!gut.has(key) && (v.geloest || v.nach.some(n => gut.has(n)))) { gut.add(key); neu = true; }
        }
      }
      const sackgassen = [...graph.keys()].filter(key => !gut.has(key));
      assert.deepEqual(sackgassen, [], `${l.name}: Sackgassen (Stellungen | Schritt | vergebliche Tipps)`);
      staende += graph.size;
      graphen.set(l.name, graph);
    }
    assert.ok(schleifen > 0, 'die Schleife der Hand kommt vor');
    return { graphen, staende, schleifen };
  };
  test('Schritte: unter der Sperre führt keine erlaubte Handlung in eine Sackgasse', () => {
    const { graphen, staende, schleifen } = ohneSackgasse();
    for (const [name, graph] of graphen) console.log(`    ${name}: ${graph.size} Stände`);
    console.log(`    zusammen ${staende} Stände, keine Sackgasse; ${schleifen} davon in der Schleife der Hand`);
  });
  // Die Führung des Spiels (src/seite/fuehrung.js) und das Rezept (rezept.js) in Node, für die beiden nächsten Tests. Von
  // Attrappen kommt, was sie von der übrigen Seite brauchen; das Band und die Grösse des Rezepts fehlen ganz
  const nichts = () => {};
  const code = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
    .replace(/^import [^;]*;/gm, '').replace(/^export (?=const)/gm, '').replace(/^export \{[^}]*\};/gm, '');
  const werte = (p, name, umwelt) => new Function(...Object.keys(umwelt), `${code(p)}\nreturn ${name};`)(...Object.values(umwelt));
  const baueFuehrung = (dazu, schalter = []) => {
    const game = { board: null, result: null, objects: new Map() }, cameraRig = { goalTheta: 0, goalPhi: 0 };
    const welle3 = (name) => schalter.includes(name);
    const umwelt = { ...L, ...WALD, game, huelle, stuetzpunkte, IS_TOUCH: true, FIXED_TIME: null, flow: { state: 'play', solved: false },
      story: { drives: () => true, inDorf: true, choosing: false, running: false }, sceneLoop: { wake: nichts }, wenigerBewegung: () => false,
      halten: { zeige: nichts, vorbei: nichts }, wuermchen: null, audio: { schritt: nichts }, beiSprachwechsel: nichts, alsGlobal: nichts, t: (x) => x,
      welle3, cameraRig, KAMERAWERTE, verdreht, sicht: { rufe: nichts }, ...dazu };
    let f;
    const rezept = werte('src/seite/rezept.js', 'rezept', { ...umwelt, fuehrung: { darf: (el) => f.darf(el) } });
    Object.assign(rezept, { texte: nichts, messe: nichts, platziere: nichts });
    f = werte('src/seite/fuehrung.js', 'fuehrung', { ...umwelt, rezept });
    Object.assign(f, { zeichneBand: nichts, zeigeWeiter: nichts, bandTeile: () => ({ satz: { getAnimations: () => [], animate: nichts } }) });
    // die Sicht von Hand um so viel drehen (dragCamera) und zurück
    const drehSicht = (rad) => { cameraRig.goalTheta = rad; f.kamera(); cameraRig.goalTheta = 0; };
    // weigern aus feld.js: rot sammelt, was dabei rot wird
    const rot = [], feld = code('src/seite/brett/feld.js'), stueck = (re) => feld.match(re)?.[0] ?? assert.fail(`${re} nicht gefunden`);
    const weigern = new Function('fuehrung', 'game', 'welle3', 'isRotatable', 'rot', 'umwelt', `const { audio, haptik, sceneLoop, wenigerBewegung } = umwelt;
      const eingabeFrei = () => true, weigernde = new Set(), FIXED_EDGE = { color: 'rot' }, roteWelle = (obj) => rot.push(['Welle', obj.zelle]);
      ${stueck(/^const WEIGERN = .*$/m)}
      ${stueck(/^function weigern\([\s\S]*?^\}/m)}
      return (el) => {
        const u = { sockelRand: isRotatable(el) ? null : { material: { clone: () => 'rot' } } }, obj = { userData: u, rotation: { y: 0 }, zelle: el.x + ',' + el.z };
        const echt = game.objects;
        game.objects = { get: (id) => (id === el.id ? obj : echt.get(id)) };
        weigern(el, true, 'touch');
        game.objects = echt;
        if (u.weigern?.mat) rot.push(['Rand', obj.zelle, u.weigern.blitz]);
      };`)(f, game, welle3, L.isRotatable, rot, { ...umwelt, audio: { schritt: nichts, weigern: nichts, ...umwelt.audio }, haptik: { weigerung: nichts } });
    return { f, game, rezept, drehSicht, weigern, rot };
  };
  const P9A_DORF = [[], ['jetztnicht'], ['nein-voll'], ['sicht'], ['kameraschritt'], ['sicht', 'kameraschritt'], ['sicht', 'kameraschritt', 'jetztnicht', 'nein-voll']];
  // Welle 3, Ticket 17: was Führung, Rezept und feld.js davon lesen, je einzeln und zusammen
  const P7C_DORF = ['nachwackeln', 'rezept-bleibt', 'waldsatz', 'waldhand'].map((n) => [n]), P7C_ALLE = P7C_DORF.flat();
  const mitKamera = (schalter) => schalter.includes('sicht') && schalter.includes('kameraschritt');
  // Dieselbe Suche mit den Regeln der Führung des Spiels (Sperre, Weiterschalten, vergebliche Tipps) und denen der Eingabe
  // (eingabe.js, pointerup und langes Drücken): in jedem Stand jedes Element antippen, die freien lang drücken, «Weiter».
  // Nur die Regeln: Es wird nichts gezeichnet (zeichneBild, pulse, gibFrei tun nichts), und die Uhren laufen nie; das prüft
  // der nächste Test
  for (const schalter of [...P9A_DORF, ...P7C_DORF, P7C_ALLE]) test(`Schritte: die Regeln der Führung im Spiel (ohne Bild und Uhren) führen in genau dieselben Stände, ohne Sackgasse${schalter.length ? ` (?w3=${schalter})` : ''}`, () => {
    const vorab = mitKamera(schalter), ohne = ohneSackgasse(null, vorab);
    let antworten = 0, gewischt = 0;
    const { f, game, drehSicht, weigern } = baueFuehrung({ THREE: { Vector3: class {} }, setTimeout: () => 0, clearTimeout: nichts }, schalter);
    Object.assign(f, { zeigeWisch: () => { gewischt++; }, zeichneBild: nichts, pulse: nichts, gibFrei: () => { antworten++; }, handEl: { getAnimations: () => [] } });
    const nachfolger = (l, brett, k, tipps, neu) => {
      const erg = { geloest: false, lang: false };
      const handle = (tun) => { // eine Handlung im Stand (Stellungen, Schritt k, vergebliche Tipps)
        const board = { ...brett, elements: brett.elements.map(e => ({ ...e })) }; // eigene Kopie, das Raster dazu
        board.grid = new Array(board.size * board.size).fill(null);
        for (const e of board.elements) board.grid[e.z * board.size + e.x] = e;
        Object.assign(game, { board, result: L.traceBeams(board), levelIndex: L.LEVELS.indexOf(l) });
        f.neu(game.levelIndex);
        f.los = f.sichtbar = true;
        Object.assign(f, { schritt: k, vergeblich: tipps });
        tun(board);
        if (f.fertig) { erg.geloest = true; return 'geloest'; }
        assert.ok(f.schritt < schritteVon(l, vorab).length, `${l.name}, Schritt ${k + 1}: Die Führung schaltet über den letzten Schritt hinaus`);
        neu(f);
        return f.schritt > k ? 'weiter' : 'bleibt';
      };
      const drehe = (el, d) => { // rotateElement
        if (el.type === 'combiner') el.dir = L.mod8(el.dir + d); else el.rot = L.mod8(el.rot + d);
        game.result = L.traceBeams(game.board);
        f.gedreht(el, d);
      };
      for (const i of brett.elements.keys()) {
        handle((b) => { // antippen (pointerup)
          const el = b.elements[i], ziehen = f.aktuell()?.weiter === 'kamera', bis = gewischt;
          const antwort = f.beantworte(el, 1);
          assert.deepEqual([antwort || !ziehen, gewischt - bis], [true, ziehen ? 1 : 0], 'im Schritt «Sicht drehen» zeigt die Hand das Ziehen, sonst geschieht nichts');
          if (antwort) return;
          if (L.isRotatable(el) && f.darf(el)) drehe(el, 1);
          else weigern(el);
        });
        if (!L.isRotatable(brett.elements[i])) continue;
        const lang = handle((b) => { // lang drücken: nur, was frei ist; sonst ist das Loslassen ein Antippen
          const el = b.elements[i];
          if (f.darf(el)) { if (!f.beantworte(el, -1)) drehe(el, -1); } else if (!f.beantworte(el, 1)) weigern(el);
        });
        erg.lang ||= lang !== 'bleibt';
      }
      handle(() => f.beantworte(null, 1)); // daneben
      handle(() => f.weiter());
      handle(() => drehSicht(0.36));
      assert.equal(handle(() => drehSicht(0.34)), 'bleibt', 'unter 20 Grad');
      return erg;
    };
    const mit = ohneSackgasse(nachfolger, vorab);
    for (const [name, graph] of ohne.graphen) {
      assert.deepEqual([...mit.graphen.get(name).keys()].sort(), [...graph.keys()].sort(), `${name}: andere Stände`);
      for (const [key, v] of graph) {
        const g = mit.graphen.get(name).get(key), anders = (q) => [...new Set(q.nach.filter(n => n !== key))].sort(); // ohne die Handlungen, die nichts ändern
        assert.deepEqual([g.geloest, anders(g)], [v.geloest, anders(v)], `${name}: anders weiter ab ${key}`);
      }
    }
    assert.ok(antworten > 0, 'die Antwort auf einen Stein, der nicht dran ist');
    // der Hinweis zur Kamera nur in der zweiten Übung, und ob die Hand das lange Drücken von Anfang an in Schleife zeigt
    const kamera = gefuehrt.map(l => { f.neu(L.LEVELS.indexOf(l)); return f.nebenbei.length; });
    assert.deepEqual(kamera, [0, vorab ? 0 : 1, 0, 0], 'Hinweis zur Kamera');
    const schleife = [0, 2].map((k) => { f.neu(0); Object.assign(f, { schritt: k, hand: true }); return f.schleift(); });
    assert.deepEqual(schleife, [false, true], 'Schleife der Hand');
    console.log(`    ${ohne.staende} Stände`);
  });
  // Und jede Übung einmal von vorn bis zum Lösen, wie ein Spieler, der vor jedem Schritt noch einen falschen Stein antippt:
  // hier mit dem Code, der zeichnet (Lichtkegel, Ziele, Puls, Hand, Rezept offen halten), und mit laufenden Uhren, auf
  // einem Dokument aus Attrappen und Modellen aus Kästen (three rechnet echt). Geprüft: Nichts wirft; je Schritt stehen
  // Kegel, Ziele und Rezept, wo sie sollen; das Licht holt den Kegel sofort an den Kristall; mit «Weiter» ist das Rezept
  // zu; nach dem Lösen bleibt nichts übrig. Wie es aussieht, prüft der Test nicht (geschichte-probe.mjs --dorf)
  for (const schalter of [[], P9A_DORF.at(-1), ...P7C_DORF, P7C_ALLE]) test(`Schritte: die Führung des Spiels zeichnet jede Übung bis zum Lösen durch (Dokument aus Attrappen)${schalter.length ? ` (?w3=${schalter})` : ''}`, () => {
    const THREE = createRequire(import.meta.url)('../vendor/three-0.147.0/three.min.js');
    const zelle = (el) => `${el.x},${el.z}`;
    // Uhren: setTimeout und das Ende der Animationen, in der Reihenfolge ihrer Zeit
    let jetzt = 0, nummer = 0;
    const uhren = new Map(), setze = (tun, ms = 0) => { uhren.set(++nummer, { wann: jetzt + ms, tun }); return nummer; };
    const loesche = (id) => uhren.delete(id);
    class Teil { // ein Element im Dokument
      constructor(klasse = '') {
        Object.assign(this, { kinder: [], oben: null, attr: { class: klasse }, style: {}, dataset: {} });
        const klassen = (tun) => { const k = new Set(this.attr.class.split(' ').filter(Boolean)); tun(k); this.attr.class = [...k].join(' '); };
        this.classList = { contains: (k) => this.attr.class.split(' ').includes(k), add: (...n) => klassen((k) => n.forEach((q) => k.add(q))),
          remove: (...n) => klassen((k) => n.forEach((q) => k.delete(q))),
          toggle: (n, an = !this.classList.contains(n)) => klassen((k) => (an ? k.add(n) : k.delete(n))) };
      }
      get children() { return this.kinder; }
      get firstElementChild() { return this.kinder[0] ?? null; }
      append(...teile) { for (const q of teile) { q.remove(); q.oben = this; this.kinder.push(q); } }
      remove() { if (this.oben) this.oben.kinder = this.oben.kinder.filter((q) => q !== this); this.oben = null; }
      querySelector(s) { for (const q of this.kinder) { const da = q.classList.contains(s.slice(1)) ? q : q.querySelector(s); if (da) return da; } return null; }
      setAttribute(n, wert) { this.attr[n] = String(wert); }
      getAttribute(n) { return this.attr[n] ?? null; }
      getBoundingClientRect() { return {}; }
      cloneNode(tief) {
        const q = new Teil();
        Object.assign(q, { attr: { ...this.attr }, style: { ...this.style }, dataset: { ...this.dataset } });
        if (tief) q.append(...this.kinder.map((k) => k.cloneNode(true)));
        return q;
      }
      getAnimations() { return []; }
      animate(bilder, zeit) { const a = {}, id = setze(() => a.onfinish?.(), zeit.duration ?? zeit); a.cancel = () => loesche(id); return a; }
    }
    const camera = new THREE.PerspectiveCamera(40, 393 / 873, 0.1, 100);
    camera.position.set(0, 14, 9);
    camera.lookAt(0, 0, 0);
    let gerufen = 0;
    const { f, game, rezept, drehSicht } = baueFuehrung({ THREE, camera, sicht: { rufe: () => { gerufen++; } }, canvasEl: { clientWidth: 393, clientHeight: 873 },
      document: { createElementNS: () => new Teil() }, getComputedStyle: () => ({ opacity: '1' }), setTimeout: setze, clearTimeout: loesche }, schalter);
    Object.assign(rezept, { el: new Teil(), vorlesen: {} });
    f.baueBild = function () { // im Spiel aus HTML
      const teile = ['fz-loecher', 'fz-scheine', 'fz-hand'].map((k) => new Teil(k));
      this.bild = new Teil();
      this.bild.append(...teile);
      this.handEl = teile[2];
      this.handEl.style.display = 'none';
      const hand = new Teil('fz-tippen');
      hand.append(new Teil('fz-welle'), new Teil('fz-finger'));
      this.handEl.append(hand);
    };
    const kasten = (b, h) => new THREE.Mesh(new THREE.BoxGeometry(b, h, b), new THREE.MeshBasicMaterial());
    let antworten = 0;
    for (const l of gefuehrt) {
      const board = L.createBoard(l), hell = new Set();
      Object.assign(game, { board, result: L.traceBeams(board), levelIndex: L.LEVELS.indexOf(l), objects: new Map(board.elements.map((element) => {
        const obj = new THREE.Group(), pivot = new THREE.Group(), gem = element.type === 'target' ? kasten(0.4, 0.5) : null;
        pivot.add(kasten(0.6, 0.6));
        obj.add(kasten(0.8, 0.2), pivot, ...(gem ? [gem] : []));
        obj.position.set((element.x - 3) * 1.2, 0, (element.z - 3) * 1.2);
        obj.userData = { element, pivot, gem };
        return [element.id, obj];
      })) });
      const wo = (was) => `${l.name}, Schritt ${f.schritt + 1}: ${was}`;
      const laufe = (ms) => { // die Schleife des Spiels: Uhren, dann platziere
        for (const ende = jetzt + ms; jetzt < ende;) {
          jetzt += 50;
          for (let dran; (dran = [...uhren].filter(([, u]) => u.wann <= jetzt).sort(([, a], [, b]) => a.wann - b.wann)[0]);) { uhren.delete(dran[0]); dran[1].tun(); }
          if (f.sichtbar) f.platziere();
        }
      };
      const licht = () => { // updateTargetGoals: Das Licht ist angekommen
        for (const el of board.elements.filter((e) => e.type === 'target')) {
          if (game.result.hits.get(el.id) !== el.color) hell.delete(el);
          else if (!hell.has(el)) { hell.add(el); f.licht(el); }
        }
      };
      const tippe = (el, d = 1) => { // pointerup, langes Drücken
        rezept.getippt(d > 0 ? el : null);
        if (f.beantworte(el, d) || !el) return;
        if (!L.isRotatable(el) || !f.darf(el)) { antworten += f.nichtDran(el); f.angetippt(el); return; }
        if (el.type === 'combiner') el.dir = L.mod8(el.dir + d); else el.rot = L.mod8(el.rot + d);
        game.result = L.traceBeams(board);
        f.gedreht(el, d);
      };
      f.neu(game.levelIndex);
      licht();
      f.start();
      for (let n = 0; !f.fertig; n++) {
        assert.ok(n < 30, wo('kommt nicht weiter'));
        laufe(1000);
        const s = f.aktuell(), k = f.schritt, zellen = L.schrittZellen(s), offen = () => (rezept.ziel ? zelle(rezept.ziel) : null);
        assert.deepEqual(f.kegel.map((q) => zelle(q.el)), zellen, wo('Lichtkegel'));
        const ziele = [...L.schrittZiele(s), ...L.schrittZiele(f.schritte[k - 1]).filter((z) => zellen.includes(z))];
        assert.deepEqual(f.ziele.map((q) => zelle(q.el)), ziele, wo('Ziele'));
        assert.ok(f.ziele.every((q) => /^M.*Z$/.test(q.loch.firstElementChild.getAttribute('d'))), wo('Umriss der Ziele'));
        // Die Bewegung des langen Drückens hängt an .schleife: Ohne die Klasse käme die Hand mitten im Füllen des Rings
        const geste = L.schrittGeste(s), hand = [f.handEl.dataset.art, f.handEl.classList.contains('schleife')];
        if (geste) assert.deepEqual(hand, geste === 'tippen' ? ['tippen', false] : ['halten', true], wo('Hand'));
        tippe(board.elements.find((el) => !f.darf(el) && (L.isRotatable(el) || el.fixed)));
        assert.equal(f.schritt, k, wo('Ein falscher Stein schaltet weiter'));
        const dunkel = () => f.bild.classList.contains('dunkel');
        assert.equal(dunkel(), s.weiter !== 'kamera', wo('Abdunkeln'));
        const wischt = () => f.bild.kinder.filter((q) => q.querySelector('.fz-wischen')).map((q) => [q.style.display, !!q.querySelector('.fz-finger'), !!q.querySelector('.fz-welle')]);
        if (s.weiter === 'kamera') {
          assert.deepEqual(wischt(), [['', true, false]], wo('Nach dem Tipp zieht eine Hand übers Brett'));
          assert.equal(f.wisch.attr.transform, 'translate(196.5 436.5)', wo('von der Mitte des Bretts aus'));
          tippe(null);
          assert.equal(wischt().length, 1, wo('Ein zweiter Tipp beginnt von vorn'));
          laufe(1300);
          assert.equal(wischt().length, 0, wo('danach ist sie weg'));
          tippe(null);
          drehSicht(0.1);
          assert.deepEqual([wischt().length, f.schritt], [0, k], wo('Zieht man, geht sie'));
          drehSicht(0.36);
          assert.deepEqual([f.schritt, gerufen, dunkel()], [k + 1, 1, false], wo('Sicht gedreht'));
        } else if (s.weiter === 'erklaerung') {
          laufe(6000);
          assert.equal(offen(), s.rezept ? zellen[0] : null, wo('Rezept zur Erklärung'));
          f.weiter();
          assert.equal(offen(), null, wo('Rezept nach «Weiter»'));
        } else {
          // ein Rezept geht von selbst zu; mit ?w3=rezept-bleibt bleibt das von «Mischung» von Schritt 1 bis «Weiter» offen
          const gehalten = () => (schalter.includes('rezept-bleibt') && l.name === 'Mischung' && [1, 2].includes(f.schritt) ? '3,3' : null);
          const erster = l.name === 'Mischung' && k === 1; // gleich nach dem Antippen des Kristalls
          laufe(erster ? 5000 : 100);
          if (erster || gehalten()) assert.equal(offen(), gehalten(), wo('Rezept, während man dreht'));
          if (erster) { f.vorzeigen = true; f.zeigeHand(); f.zeichneBild(); } // sie ging inzwischen in ihre Pause
          tippe(board.elements.find((el) => zelle(el) === zellen[0]), s.richtung ?? 1);
          laufe(150);
          if (gehalten()) assert.equal(rezept.gehalten && zelle(rezept.gehalten), gehalten(), wo('Rezept, während es wechselt'));
          licht();
          const am = f.aktuell() && L.schrittZellen(f.aktuell()), kristall = [...hell].map(zelle).includes(am?.[0]);
          if (f.schritt > k && kristall) assert.deepEqual([f.wechselt, zelle(f.kegel[0].el)], [false, am[0]], wo('Der Kegel wandert mit dem Licht'));
        }
      }
      laufe(2000);
      const reste = ['.fz-loecher', '.fz-scheine'].map((q) => f.bild.querySelector(q).children.length);
      assert.deepEqual([reste, f.gehende.length, f.handEl.style.display, f.bild.style.display, rezept.gehalten], [[0, 0], 0, 'none', 'none', null], wo('Reste nach dem Lösen'));
    }
    assert.ok(antworten > 0, 'Antwort auf einen Stein, der nicht dran ist');
    assert.equal(gerufen, mitKamera(schalter) ? 1 : 0, '«Sicht zurück» ruft einmal');
  });
  // Rot im Dorf (weigern in feld.js): was beim Antippen jedes Steins rot wird, Schritt für Schritt
  test('«Nein» im Dorf: wer rot antwortet, ohne Schalter, mit ?w3=jetztnicht (nur noch, was fest steht) und mit nein-voll (auch die Lektion)', () => {
    const rotIn = (uebung, schritt, schalter) => {
      const { f, game, weigern, rot } = baueFuehrung({ THREE: { Vector3: class {} }, setTimeout: () => 0, clearTimeout: nichts }, schalter);
      const board = L.createBoard(L.LEVELS[uebung]);
      Object.assign(game, { board, result: L.traceBeams(board), levelIndex: uebung });
      Object.assign(f, { zeichneBild: nichts, pulse: nichts, gibFrei: nichts, nimmSchein: nichts, handEl: { getAnimations: () => [] } });
      const art = (el) => `${{ mirror: el.fixed ? 'fester Spiegel' : 'Spiegel', target: 'Kristall', source: 'Lampe' }[el.type] ?? el.type}`, aus = {};
      for (const el of board.elements) {
        f.neu(uebung);
        Object.assign(f, { los: true, sichtbar: true, schritt });
        if (L.isRotatable(el) && f.darf(el)) continue; // er dreht
        rot.length = 0;
        weigern(el);
        aus[art(el)] = rot.map(([was, , blitz]) => was + (blitz ? ` ${blitz}` : '')).join(', ') || '–';
      }
      return aus;
    };
    const heute = { Lampe: 'Welle, Rand 4', Spiegel: 'Welle', 'fester Spiegel': 'Welle, Rand 4', Kristall: 'Welle, Rand 4' };
    // Schritt 1: der vordere Spiegel ist dran, der hintere nicht; Schritt 2 (die Lektion): der feste Spiegel ist dran
    assert.deepEqual(rotIn(0, 0, []), heute);
    assert.deepEqual(rotIn(0, 1, []), { ...heute, 'fester Spiegel': 'Rand 4' });
    for (const k of [0, 1]) assert.deepEqual(rotIn(0, k, ['jetztnicht']), { ...rotIn(0, k, []), Spiegel: '–', Kristall: '–' });
    assert.deepEqual(rotIn(0, 0, ['nein-voll']), { Lampe: 'Welle, Rand 1', Spiegel: 'Welle', 'fester Spiegel': 'Welle, Rand 1', Kristall: 'Welle, Rand 1' });
    assert.deepEqual(rotIn(0, 1, ['nein-voll']), rotIn(0, 0, ['nein-voll']), 'auch die Lektion');
    const wald = L.LEVELS.findIndex((l) => !l.tutorial && !l.dim && ['mirror', 'target'].every((art) => l.elements.some((e) => e.type === art && (e.fixed || art === 'target'))));
    assert.deepEqual(rotIn(wald, 0, ['nein-voll', 'jetztnicht']), rotIn(wald, 0, []), 'ausserhalb des Dorfs wie immer');
    assert.equal(rotIn(wald, 0, []).Kristall, 'Welle, Rand 4');
    assert.deepEqual(rotIn(0, 1, ['nein-voll', 'jetztnicht']), { Lampe: 'Welle, Rand 1', Spiegel: '–', 'fester Spiegel': 'Welle, Rand 1', Kristall: '–' });
  });
  test('Töne der Lektion: ohne Schalter nur der des Schritts, mit ?w3=nein-voll,nein-schlag zuerst der Schlag, der andere 0,42 s später', () => {
    const toene = (schalter) => {
      const folge = [];
      let jetzt = 0;
      const { f, game, weigern } = baueFuehrung({ THREE: { Vector3: class {} }, clearTimeout: nichts,
        setTimeout: (tun, ms) => { const alt = jetzt; jetzt = ms / 1000; tun(); jetzt = alt; return 0; },
        audio: { schritt: () => folge.push(['Schritt', jetzt]), weigern: () => folge.push(['Schlag', jetzt]) } }, schalter);
      const board = L.createBoard(L.LEVELS[0]);
      Object.assign(game, { board, result: L.traceBeams(board), levelIndex: 0 });
      f.neu(0);
      Object.assign(f, { zeichneBild: nichts, beginneSchritt: nichts, nimmSchein: nichts, los: true, sichtbar: true, schritt: 1 });
      weigern(board.elements.find((el) => el.fixed));
      return folge;
    };
    for (const schalter of [[], ['nein-voll'], ['nein-schlag']]) assert.deepEqual(toene(schalter), [['Schritt', 0]], `${schalter}`);
    assert.deepEqual(toene(['nein-voll', 'nein-schlag']), [['Schlag', 0], ['Schritt', 0.42]]);
  });
  // Welle 3, Ticket 17 (F1, F4): Jedes Mal, wenn die Hand kommt, beginnen ihr Anflug und ihre Bewegung von vorn
  test('Hand: wer geht, verliert zuerst seine Form, der Stil wird gerechnet, dann erst ist er verborgen; ihr Anflug wartet auf die Ebene', () => {
    const { f } = baueFuehrung({ THREE: { Vector3: class {} }, setTimeout: () => 0, clearTimeout: nichts }), log = [], stil = { display: '' }, daten = { art: 'tippen' };
    f.handEl = { getBoundingClientRect: () => log.push('Stil'),
      style: { get display() { return stil.display; }, set display(v) { stil.display = v; log.push(`display ${v}`); } },
      dataset: { get art() { return daten.art; }, set art(v) { daten.art = v; log.push(`Form ${v}`); } } };
    f.wechsleHand(null, '', true);
    assert.deepEqual(log.splice(0), ['Form ', 'Stil', 'display none'], 'sonst liefe die alte Bewegung unter der verborgenen Hand weiter');
    f.wechsleHand(null, '', true);
    assert.ok(!log.splice(0).includes('Stil'), 'schon weg: nichts zu rechnen');
    f.wechsleHand({}, 'tippen', false);
    assert.deepEqual(log.splice(0), ['Form tippen', 'display ']);
    const ebene = (delay, currentTime = 0, id = 'ebene') => ({ id, currentTime, effect: { getTiming: () => ({ delay }) } });
    const anflug = (hand, ...animationen) => {
      const zeiten = [{ currentTime: 40 }, { currentTime: 40 }];
      f.handEl.getAnimations = () => zeiten;
      Object.assign(f, { hand, bild: { getAnimations: () => animationen } });
      f.anflugMitEbene();
      return zeiten.map((a) => a.currentTime);
    };
    assert.deepEqual([anflug(true, ebene(200)), anflug(true), anflug(false, ebene(200))], [[-200, -200], [40, 40], [40, 40]]);
    assert.deepEqual([anflug(true, ebene(200, 150)), anflug(true, ebene(200, 260))], [[-50, -50], [40, 40]], 'nur der Rest des Verzugs; blendet die Ebene schon ein, läuft die Hand weiter');
    assert.deepEqual([anflug(true, ebene(900, 0, '')), anflug(true, ebene(900, 0, ''), ebene(200)), anflug(true, ebene(200, 260), ebene(200))],
      [[40, 40], [-200, -200], [-200, -200]], 'nur die Animation aus imFall, die letzte gilt');
    // Menü oder Übersicht zu, die Kopfzeile ist wieder da (zeigen): erst kommt die Hand, dann wartet ihr Anflug auf die Ebene
    const kommt = [{ currentTime: 40 }];
    f.handEl.getAnimations = () => [];
    Object.assign(f, { hand: false, bild: { getAnimations: () => [ebene(200)] },
      zeigeHand() { this.hand = true; }, zeichneBild() { if (this.hand) this.handEl.getAnimations = () => kommt; } });
    f.zeigen();
    assert.equal(kommt[0].currentTime, -200, 'zeigen: der Anflug beginnt mit der Ebene');
    const imFall = code('src/seite/geschichte/geschichte.js').match(/^  imFall\([\s\S]*?^  \},/m)[0];
    assert.match(imFall, /#fuehrung'[\s\S]*id: 'ebene', duration: 300, delay: 200[\s\S]*fuehrung\.anflugMitEbene\(\);/, 'nach dem Fall auch, sobald die Ebene ihren Verzug hat');
  });
  // Welle 3, Ticket 17, nachwackeln: Der Satz nach dem festen Spiegel wartet, bis dieser ausgewackelt hat
  test('Satz im Band: mit ?w3=nachwackeln erst nach dem Wackeln (480 ms), nur in «Erstes Licht», Schritt 2; sonst nach 120 ms', () => {
    const sek = +code('src/seite/brett/feld.js').match(/^const WEIGERN = \{ dauer: ([\d.]+),/m)[1];
    // je Schritt ausser dem letzten: ihn schaffen, dann die Zeiten (ms), zu denen das Band den alten Satz ausblendet (aus),
    // den neuen zeigt (satz) und der Schritt gewechselt ist (kegel)
    const zeiten = (schalter) => gefuehrt.map((l) => l.schritte.slice(0, -1).map((s, k) => {
      let jetzt = 0;
      const uhren = [], { f, game } = baueFuehrung({ THREE: { Vector3: class {} }, clearTimeout: (id) => { if (id) uhren[id - 1] = null; },
        setTimeout: (tun, ms) => uhren.push({ wann: jetzt + ms, tun }) }, schalter);
      const board = L.createBoard(l), el = board.elements.find((e) => `${e.x},${e.z}` === L.schrittZellen(s)[0]), aus = {};
      Object.assign(game, { board, result: L.traceBeams(board), levelIndex: L.LEVELS.indexOf(l) });
      f.neu(game.levelIndex);
      Object.assign(f, { los: true, sichtbar: true, schritt: k, zeichneBild: nichts, nimmSchein: nichts, zeigeHand: nichts });
      f.zeichneBand = () => {
        if (f.satzWechselt && !f.satzHaelt) aus.aus ??= jetzt;
        if (aus.aus !== undefined && !f.satzWechselt) aus.satz ??= jetzt;
        if (!f.wechselt) aus.kegel ??= jetzt;
      };
      const e = { erklaerung: { art: 'weiter' }, antippen: { art: 'angetippt', el } }[s.weiter] ?? { art: 'strahl', board, result: { solved: false } };
      if (e.art === 'strahl') f.geschafft(s), f.schritt++, f.beginneSchritt(true); // der Strahl traf
      else assert.ok(f.ereignis(e), `${l.name}, Schritt ${k + 1}`);
      for (; jetzt <= 700; jetzt += 10) uhren.forEach((u, i) => { if (u?.wann <= jetzt) { uhren[i] = null; u.tun(); } });
      return [aus.aus, aus.satz, aus.kegel].join(' ');
    }));
    const immer = '0 120 600', nach = `${sek * 1000 - 60} ${sek * 1000 + 60} 600`;
    assert.deepEqual(zeiten([]), gefuehrt.map((l) => l.schritte.slice(1).map(() => immer)));
    assert.deepEqual(zeiten(['nachwackeln']), [[immer, nach], [immer], [immer, immer], [immer, immer, immer]]);
    assert.deepEqual(zeiten(['nachwackeln', 'nein-voll']), zeiten(['nachwackeln']));
  });
  // Welle 3, Ticket 17, wuermchen: das Objekt aus brett.js mit einer Uhr der Lichtwelle (uShockT, 99: Ruhe)
  test('wuermchen: zwölf über den Kräutern hinten und an den Seiten, die langsam schweben und glimmen', () => {
    const { WUERMCHEN: w, wuermchenPlaetze, wuermchenBild } = WUERMCHEN, halb = 4.2, innen = halb + 0.2, aussen = halb + 0.7 - 0.13;
    const plaetze = wuermchenPlaetze((innen + aussen) / 2), streifen = (x) => Math.abs(x) >= innen - 0.05 && Math.abs(x) <= aussen + 0.05;
    assert.equal(plaetze.length, 12);
    const seiten = { hinten: 0, links: 0, rechts: 0 };
    for (const p of plaetze) {
      const hinten = p.z < 0 && streifen(p.z);
      seiten[hinten ? 'hinten' : p.x < 0 ? 'links' : 'rechts']++;
      assert.ok(hinten ? Math.abs(p.x) < aussen : streifen(p.x) && p.z < halb / 2, `nicht über dem Feld und nicht vorn: ${p.x}, ${p.z}`);
      assert.ok(p.y >= 0.25 && p.y <= 0.6);
      let weit = 0, hell = [], hoch = [];
      for (let t = 0; t < 40; t += 0.05) {
        const a = wuermchenBild(p, t), b = wuermchenBild(p, t + 0.05), c = wuermchenBild(p, t + 0.1);
        weit = Math.max(weit, Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / 0.05);
        hell.push(a.hell);
        if (b.hell > a.hell && b.hell >= c.hell) hoch.push(t);
        assert.ok(Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z) < 0.1, 'bleibt an seinem Platz');
      }
      const takt = (hoch.at(-1) - hoch[0]) / (hoch.length - 1);
      assert.ok(weit > 0.02 && weit <= 0.05, `${weit} je Sekunde`);
      assert.ok(takt >= 2.35 && takt <= 4.05, `glimmt alle ${takt} s`);
      assert.ok(Math.max(...hell) <= w.hell && Math.max(...hell) > 0.4 && Math.min(...hell) > 0.08);
    }
    assert.deepEqual(seiten, { hinten: 6, links: 3, rechts: 3 });
    assert.deepEqual(wuermchenPlaetze(4.585), wuermchenPlaetze(4.585), 'immer dieselben');
  });
  test('wuermchen: vor der ersten gelösten Übung keine, nach ihrer Lichtwelle bleiben sie bis zum Bergwald; das Dorf von vorn: wieder keine', () => {
    const text = code('src/seite/brett/brett.js').match(/^const wuermchen = [\s\S]*?^\} : null;/m)[0], shockUniforms = { uShockT: { value: 99 } };
    let jetzt = 0;
    const da = new Function('welle3', 'shockUniforms', 'SHOCK_REST_S', 'BED', 'FIXED_TIME', 'performance', 'wuermchenPlaetze', 'wuermchenBild',
      `${text}\nreturn wuermchen;`);
    const baue = (schalter, fest = null) => da((n) => schalter.includes(n), shockUniforms, 8, { herbs: [4.4, 4.77] }, fest, { now: () => jetzt },
      WUERMCHEN.wuermchenPlaetze, WUERMCHEN.wuermchenBild);
    assert.equal(baue([]), null);
    const wuermchen = baue(['wuermchen']), feld = () => ({ setXYZ: nichts, setX: nichts }), netz = { geometry: { attributes: { position: feld(), aHell: feld() } } };
    const story = { drives: () => true, inDorf: true, choosing: false, running: false, grade: 'leicht', steps: [{ c: 0 }], step: 0, stand: { geloest: [], gesehen: [] } };
    const { f, game } = baueFuehrung({ THREE: { Vector3: class {} }, setTimeout: () => 0, clearTimeout: nichts, wuermchen, story }, ['wuermchen']);
    f.zeichneBild = nichts;
    const neu = (i) => { Object.assign(game, { board: L.createBoard(L.LEVELS[i]), levelIndex: i }); f.neu(i); };
    const bild = (ms, welle = 99) => { shockUniforms.uShockT.value = welle; for (const bis = jetzt + ms; jetzt < bis;) { jetzt += 20; wuermchen.bild(netz); } return +wuermchen.staerke.toFixed(2); };
    neu(0);
    assert.deepEqual([bild(3000), netz.visible], [0, false]);
    f.neustart();
    neu(0);
    assert.equal(bild(1000), 0, 'Neustart vor dem Lösen');
    f.beenden();
    assert.deepEqual([bild(1000), bild(500, 0.5), bild(500, 1.3)], [0, 0, 0], 'vor und mit der Lichtwelle noch nicht');
    const halb = bild(600, 1.5);
    assert.ok(halb > 0.4 && halb < 0.6 && netz.visible, `dahinter blenden sie ein (${halb})`);
    assert.equal(bild(1000), 1);
    f.neustart();
    neu(0);
    assert.equal(bild(20), 1, 'Neustart der gelösten Übung');
    neu(1);
    assert.equal(bild(20), 1);
    f.beenden();
    assert.equal(bild(20, 0.3), 1, 'die nächste Lichtwelle lässt sie sitzen');
    neu(3);
    assert.equal(bild(20), 1);
    neu(0);
    assert.deepEqual([bild(2000), netz.visible], [0, false], 'von vorn');
    neu(2);
    assert.equal(bild(20), 1, 'aus der Übersicht');
    story.inDorf = false;
    neu(L.TUTORIAL_COUNT);
    assert.equal(bild(20), 0, 'im Bergwald');
    const fest = baue(['wuermchen'], 4);
    assert.deepEqual(fest.jetzt(), fest.jetzt(), '?t=');
    // Unter dem Abdunkeln der Führung bleiben sie im Bild so hell wie ohne
    const hell = [], ort = { setXYZ: nichts }, imBild = (w, deckt) => { hell.length = 0; w.bild({ geometry: { attributes: { position: ort, aHell: { setX: (i, h) => hell.push(h) } } } });
      return hell.map((h) => h * (1 - deckt)); };
    fest.sitzen(true);
    const ohne = imBild(fest, 0);
    fest.hinter(0.52);
    imBild(fest, 0.52).forEach((h, i) => assert.ok(Math.abs(h - ohne[i]) < 1e-9 && hell[i] < 1.2, `${h} statt ${ohne[i]}`));
    wuermchen.sitzen(true);
    wuermchen.hinter(0.52);
    bild(240);
    assert.ok(wuermchen.unter > 0.2 && wuermchen.unter < 0.32, `mit der Ebene, in 0,5 s (${wuermchen.unter})`);
    bild(300);
    assert.ok(Math.abs(wuermchen.unter - 0.52) < 1e-9);
    assert.ok(code('src/stil/oberflaeche.css').includes('#fuehrung .fz-dunkel { fill: rgb(3, 3, 8); opacity: 0; transition: opacity 0.5s ease; }'), 'die Ebene blendet in 0,5 s');
  });
  // Welle 3, Ticket 17: Hilfe in den ersten Leveln des Bergwalds. Ein Durchgang im Grad grad, beim Level platz; das Band
  // selbst fehlt (wald.steht: der Satz ist zu sehen), die Uhren laufen mit laufe
  const imWald = (schalter, { grad = 'leicht', platz = 0, geloest = [], gesehen = ['prolog', 'angebot', 'wald'], dorf, replay = false } = {}) => {
    let jetzt = 0;
    const uhren = [], byName = new Map(L.LEVELS.map((l, i) => [l.name, i])), gesagt = [];
    const steps = L.STORY_LEVELS[grad].flatMap((namen, c) => namen.map((n) => ({ c, index: byName.get(n) })));
    const story = { drives: (i) => steps[platz].index === i, inDorf: false, choosing: false, running: false, grade: grad, steps, step: platz, replay,
      stand: { geloest, gesehen: [...gesehen], dorf }, see(m) { this.stand.gesehen.push(m); } };
    const flow = { state: 'in', solved: false };
    const { f, game } = baueFuehrung({ THREE: { Vector3: class {} }, story, flow, clearTimeout: (id) => { if (id) uhren[id - 1] = null; },
      setTimeout: (tun, ms) => uhren.push({ wann: jetzt + ms, tun }) }, schalter);
    const hand = []; // was die Hand zeigt: [ms, Zelle, Geste, in Schleife]
    let schleife = false;
    Object.assign(f, { nimmSchein: nichts, zeichneBand() { gesagt.push(this.wald?.steht ? this.wald.satz.text : null); }, bild: { style: {} }, platziere: nichts,
      handEl: { classList: { remove: () => { schleife = false; }, toggle: (k, an) => { schleife = an; } } },
      wechsleHand: (el, art) => hand.push([jetzt, `${el.x},${el.z}`, art, schleife]),
      zeichneBild() { if (hand.length && !this.hand && hand.at(-1)[1]) hand.push([jetzt, null]); } });
    const index = steps[platz].index, board = L.createBoard(L.LEVELS[index]);
    Object.assign(game, { board, result: L.traceBeams(board), levelIndex: index });
    f.neu(index);
    const laufe = (ms) => { for (const ende = jetzt + ms; jetzt < ende;) { jetzt += 10; uhren.forEach((u, i) => { if (u?.wann <= jetzt) { uhren[i] = null; u.tun(); } }); } };
    return { f, story, flow, board, laufe, hand, satz: () => (f.wald?.steht ? f.wald.satz.text : null), gesagt, steht: () => { flow.state = 'play'; f.start(); } };
  };
  test('waldsatz: je ein Satz in den ersten zwei Leveln von «Leicht», im Durchgang und nur bis zum Lösen; ohne Schalter keiner', () => {
    const namen = L.STORY_LEVELS.leicht.flat(), nach = (schalter, o) => { const w = imWald(schalter, o); w.steht(); w.laufe(1000); return w.satz(); };
    assert.deepEqual([0, 1, 2, 10].map((platz) => nach(['waldsatz'], { platz })), ['fuehrung.wald.1', 'fuehrung.wald.2', null, null]);
    assert.deepEqual(namen.slice(0, 2), ['Wasserfarbe', 'Lichtblick']);
    for (const o of [{ replay: true }, { geloest: ['Wasserfarbe'] }, { grad: 'mittel' }, { grad: 'schwer' }]) assert.equal(nach(['waldsatz'], o), null, JSON.stringify(o));
    assert.equal(nach(['waldsatz'], { platz: 1, geloest: ['Wasserfarbe'] }), 'fuehrung.wald.2');
    assert.equal(nach([]), null);
  });
  test('waldsatz: unten; deckte er die Platte, oben, aber nie über den hinteren Steinen (quer bleibt er unten)', () => {
    const lage = (kasten, oben, unten, kopf = 60) => WALD.satzLage({ kasten: { oben: kasten, hoehe: 44 }, platte: { oben, unten }, kopf, abstand: 8 });
    assert.equal(lage(500, 200, 480), 'unten', '20 px unter der Platte');
    assert.deepEqual([lage(488, 200, 480), lage(487, 200, 480)], ['unten', 'oben'], 'unter 8 px Abstand');
    assert.deepEqual([lage(338, 120, 398), lage(338, 119, 398)], ['oben', 'unten'], 'oben mit 8 px Luft zu beiden Seiten');
    assert.equal(lage(338, 62, 398, 48), 'unten', 'quer');
  });
  test('waldsatz: 0,6 s nachdem das Brett steht, ohne Sperre; weg mit der ersten Drehung, der zweite auch mit dem ersten Kristall', () => {
    for (const platz of [0, 1]) {
      const w = imWald(['waldsatz'], { platz }), dreh = w.board.elements.find((e) => L.isRotatable(e)), kristall = w.board.elements.find((e) => e.type === 'target');
      w.laufe(2000);
      assert.equal(w.satz(), null, 'das Brett wächst noch');
      w.steht();
      w.laufe(590);
      assert.equal(w.satz(), null);
      w.laufe(10);
      assert.equal(w.satz(), `fuehrung.wald.${platz + 1}`);
      assert.ok(!w.f.aktiv() && !w.f.hand && w.board.elements.every((e) => w.f.darf(e)) && !w.f.beantworte(kristall, 1), 'nichts ist gesperrt');
      w.f.angetippt(w.board.elements.find((e) => e.type === 'source'));
      assert.ok(w.satz(), 'eine Lampe antippen: er bleibt');
      w.f.angetippt(kristall);
      assert.equal(w.satz(), platz ? null : 'fuehrung.wald.1', 'ein Kristall');
      w.f.gedreht(dreh, 1);
      assert.deepEqual([w.satz(), w.gesagt.at(-1)], [null, null], 'gedreht');
      w.f.zeigen();
      w.laufe(3000);
      assert.equal(w.satz(), null, 'er kommt auf diesem Brett nicht wieder');
    }
    // schon im Aufbau gedreht: kein Satz mehr; unter dem Menü wartet er
    const w = imWald(['waldsatz']);
    w.f.gedreht(w.board.elements.find((e) => L.isRotatable(e)), 1);
    w.steht();
    w.laufe(2000);
    assert.equal(w.satz(), null);
    const m = imWald(['waldsatz']);
    m.story.choosing = true;
    m.steht();
    m.laufe(2000);
    assert.equal(m.satz(), null, 'unter dem Menü');
    m.story.choosing = false;
    m.f.zeigen();
    m.laufe(600);
    assert.equal(m.satz(), 'fuehrung.wald.1');
  });
  test('waldhand: im ersten Level des Bergwalds einmal Tippen und langes Drücken am ersten Stein der Lösung, wenn das Dorf nicht gespielt ist', () => {
    const ganz = [[1000, '2,3', 'tippen', false], [3600, '2,3', 'halten', true], [5400, null]];
    const w = imWald(['waldhand']), dreh = w.board.elements.find((e) => L.isRotatable(e));
    assert.equal(Object.keys(L.LEVELS.find((l) => l.name === 'Wasserfarbe').solution)[0], '2,3');
    w.steht();
    w.laufe(900);
    assert.ok(!w.story.stand.gesehen.includes('waldhand'), 'gesehen ist sie erst, wenn sie kommt');
    w.laufe(9000);
    assert.deepEqual([w.hand, w.f.hand, w.satz(), w.gesagt.some(Boolean)], [ganz, false, null, false]);
    assert.ok(!w.f.aktiv() && w.board.elements.every((e) => w.f.darf(e)), 'nichts ist gesperrt');
    assert.deepEqual(w.story.stand.gesehen.filter((m) => m === 'waldhand'), ['waldhand']);
    const nach = (schalter, o) => { const x = imWald(schalter, o); x.steht(); x.laufe(9000); return x.hand; };
    for (const dorf of [undefined, { ende: null }, { ende: 'uebersprungen' }]) assert.deepEqual(nach(['waldhand'], { dorf }), ganz, JSON.stringify(dorf));
    for (const o of [{ dorf: { ende: 'gespielt' } }, { platz: 1 }, { replay: true }, { gesehen: ['waldhand'] }]) assert.deepEqual(nach(['waldhand'], o), [], JSON.stringify(o));
    for (const schalter of [[], ['waldsatz']]) assert.deepEqual(nach(schalter), []);
    // sie geht mit der Drehung, in jeder ihrer Gesten und schon vorher
    for (const [ms, bisher] of [[500, []], [2000, ganz.slice(0, 1)], [4000, ganz.slice(0, 2)]]) {
      const x = imWald(['waldhand', 'waldsatz']);
      x.steht();
      x.laufe(ms);
      x.f.gedreht(dreh, 1);
      x.laufe(9000);
      assert.deepEqual([x.hand, x.f.hand, x.satz()], [[...bisher, ...(bisher.length ? [[ms, null]] : [])], false, null], `${ms} ms`);
    }
  });
  test('Schritte: Hinweise nebenbei nur aus NEBENBEI, einmal je Übung', () => {
    for (const l of gefuehrt) {
      const n = l.nebenbei ?? [];
      assert.ok(n.every(k => k in L.NEBENBEI) && new Set(n).size === n.length, `${l.name}: ${n}`);
    }
    // der Satz: ein Schlüssel der Übersetzungsschicht (Länge je Sprache: tests/texte.test.mjs)
    for (const [k, { text }] of Object.entries(L.NEBENBEI)) assert.ok(deutsch(text) !== text, `${k}: ${text}`);
  });
  test('Schritte: 3, 2, 3 und 4, zwei mit «Weiter», einer mit langem Drücken, Zahl der Tipps je Schritt', () => {
    assert.deepEqual(gefuehrt.map(l => l.schritte.length), [3, 2, 3, 4]);
    const alle = gefuehrt.flatMap(l => l.schritte);
    assert.equal(alle.filter(s => s.weiter === 'erklaerung').length, 2);
    assert.deepEqual(alle.filter(s => s.richtung === -1).map(s => s.text), ['fuehrung.schritt.erstesLicht.3']);
    // wie ein Spieler, der jedem Satz folgt: so oft tippen (bzw. lang drücken), bis der Schritt weiterschaltet oder löst
    const tipps = gefuehrt.map(l => {
      const b = L.createBoard(l);
      return l.schritte.map((s, k) => {
        if (s.weiter === 'erklaerung' || s.weiter === 'antippen') return 1;
        const el = b.elements.find(e => `${e.x},${e.z}` === s.bei), letzter = k === l.schritte.length - 1;
        for (let n = 1; n <= 8; n++) {
          if (el.type === 'combiner') el.dir = L.mod8(el.dir + (s.richtung ?? 1)); else el.rot = L.mod8(el.rot + (s.richtung ?? 1));
          const result = L.traceBeams(b);
          assert.ok(!result.solved || letzter, `${l.name}: gelöst in Schritt ${k + 1}`);
          if (letzter ? result.solved : L.schrittErfuellt(s, { art: 'strahl', board: b, result })) return n;
        }
        return Infinity;
      });
    });
    assert.deepEqual(tipps, [[1, 1, 1], [2, 1], [1, 2, 2], [1, 2, 1, 1]]);
  });
  test('schrittHandBleibt: ab dem dritten vergeblichen Tipp, nur in einem Schritt mit richtung', () => {
    const s = { weiter: 'drehen', bei: '5,1', richtung: -1 };
    assert.deepEqual([0, 1, 2, 3, 4].map(n => L.schrittHandBleibt(s, n)), [false, false, false, true, true]);
    assert.ok(!L.schrittHandBleibt({ weiter: 'drehen', bei: '5,1' }, 9) && !L.schrittHandBleibt(null, 9));
  });
  test('schrittRichtungErlaubt: nur ein Schritt mit richtung schränkt ein', () => {
    const s = { weiter: 'drehen', bei: '5,1', richtung: -1 };
    assert.ok(L.schrittRichtungErlaubt(s, -1) && !L.schrittRichtungErlaubt(s, 1));
    for (const frei of [null, { weiter: 'drehen', bei: '5,1' }]) for (const d of [1, -1]) assert.ok(L.schrittRichtungErlaubt(frei, d));
  });
  test('Was weiterschaltet: Erklärung nur «Weiter», antippen auch fest, drehen mit Richtung, Strahl', () => {
    const l = L.LEVELS.find(q => q.name === 'Erstes Licht'), b = L.createBoard(l);
    const fest = b.elements.find(e => e.fixed), dreh = b.elements.find(e => L.isRotatable(e));
    const zelle = (e) => `${e.x},${e.z}`;
    assert.ok(L.schrittErfuellt({ weiter: 'erklaerung' }, { art: 'weiter' }));
    assert.ok(!L.schrittErfuellt({ weiter: 'erklaerung' }, { art: 'gedreht', el: dreh, delta: 1 }), 'Drehung schaltet keine Erklärung');
    assert.ok(L.schrittErfuellt({ weiter: 'antippen', bei: zelle(fest) }, { art: 'angetippt', el: fest }), 'Weigerung');
    assert.ok(!L.schrittErfuellt({ weiter: 'antippen', bei: zelle(fest) }, { art: 'angetippt', el: b.elements[0] }), 'anderes Element');
    assert.ok(L.schrittErfuellt({ weiter: 'antippen', bei: zelle(dreh) }, { art: 'gedreht', el: dreh, delta: 1 }), 'drehbares antippen');
    assert.ok(L.schrittErfuellt({ weiter: 'drehen', bei: [zelle(dreh)] }, { art: 'gedreht', el: dreh, delta: -1 }));
    assert.ok(!L.schrittErfuellt({ weiter: 'drehen', bei: zelle(dreh), richtung: -1 }, { art: 'gedreht', el: dreh, delta: 1 }), 'falsche Richtung');
    assert.ok(L.schrittErfuellt({ weiter: 'drehen', bei: zelle(dreh), richtung: -1 }, { art: 'gedreht', el: dreh, delta: -1 }));
    assert.equal(L.schrittGeste({ weiter: 'drehen', richtung: -1 }), 'zurueck');
    assert.equal(L.schrittGeste({ weiter: 'antippen' }), 'tippen');
    assert.equal(L.schrittGeste({ weiter: 'erklaerung' }), null);
    // Strahl: Die Quelle von «Erstes Licht» trifft den vorderen Spiegel, das Ziel erst gelöst
    const e = L.LEVELS[0], eb = L.createBoard(e), ziel = eb.elements.find(q => q.type === 'target');
    const sp = eb.elements.find(q => L.isRotatable(q));
    let r = L.traceBeams(eb);
    assert.ok(L.strahlTrifft(r, sp) && !L.strahlTrifft(r, ziel));
    assert.ok(!L.schrittErfuellt({ weiter: 'strahl', bei: zelle(ziel) }, { art: 'strahl', board: eb, result: r }));
    for (const q of eb.elements) if (L.isRotatable(q)) q.rot = e.solution[zelle(q)];
    r = L.traceBeams(eb);
    assert.ok(L.schrittErfuellt({ weiter: 'strahl', bei: zelle(ziel) }, { art: 'strahl', board: eb, result: r }));
    // Strahl mit trifft: Lichtkegel und Hand am Spiegel, weiter erst, wenn das Licht das Ziel trifft
    const mit = { weiter: 'strahl', bei: zelle(sp), trifft: zelle(ziel), richtung: -1 };
    assert.ok(L.schrittErfuellt(mit, { art: 'strahl', board: eb, result: r }));
    sp.rot = 2;
    assert.ok(!L.schrittErfuellt(mit, { art: 'strahl', board: eb, result: L.traceBeams(eb) }), 'trifft nur den Spiegel');
    assert.equal(L.schrittGeste(mit), 'zurueck');
    assert.equal(L.schrittGeste({ weiter: 'strahl', bei: zelle(sp), trifft: zelle(ziel) }), 'tippen');
    assert.equal(L.schrittGeste({ weiter: 'strahl', bei: zelle(ziel) }), null);
    // Strahl mit farbe («Mischung», seit Ticket 02 von .scratch/tutorial-neu/ am Ziel): Grün allein am Kristall schaltet
    // nicht, erst Rot und Grün zusammen (Gelb); der Kombinator mischt schon zu Beginn beide
    const m = L.LEVELS.find(q => q.name === 'Mischung'), mb = L.createBoard(m), s2 = m.schritte[1];
    const kristall = mb.elements.find(q => zelle(q) === s2.trifft), spiegel = mb.elements.find(q => zelle(q) === s2.bei);
    const kombi = mb.elements.find(q => q.type === 'combiner');
    let mr = L.traceBeams(mb);
    assert.ok(L.strahlTrifft(mr, kristall) && mr.hits.get(kristall.id) === L.COLORS.green, 'Start: Grün am Kristall');
    assert.equal(mr.mixes.get(kombi.id), L.COLORS.yellow, 'Start: der Kombinator mischt Rot und Grün');
    assert.ok(!L.schrittErfuellt(s2, { art: 'strahl', board: mb, result: mr }), 'Grün schaltet nicht');
    assert.ok(L.schrittErfuellt({ ...s2, farbe: undefined }, { art: 'strahl', board: mb, result: mr }), 'ohne farbe schon');
    spiegel.rot = L.mod8(spiegel.rot + 1); // ein Tippen: das Rot verschwindet am Spiegel
    assert.ok(!L.schrittErfuellt(s2, { art: 'strahl', board: mb, result: L.traceBeams(mb) }), 'ein Tippen schaltet nicht');
    spiegel.rot = L.mod8(spiegel.rot + 1); // zwei Tippen: Rot und Grün
    mr = L.traceBeams(mb);
    assert.ok(mr.hits.get(kristall.id) === L.COLORS.yellow && L.schrittErfuellt(s2, { art: 'strahl', board: mb, result: mr }));
  });
  // der späte Fingerzeig (fingerzeigZiel, FUEHRUNG.fingerzeig) fällt mit .scratch/tutorial-neu/ weg: Die Hand zeigt
  // sofort, die Sperre lässt nur das Markierte reagieren
  test('Später Fingerzeig: entfallen', () => {
    assert.ok(!/fingerzeigZiel|FUEHRUNG\.fingerzeig|vorspulen/.test(html), 'Reste des späten Fingerzeigs');
  });
}
test('Namen: alle Level eindeutig', () => {
  const names = ALLE.LEVELS.map(l => l.name);
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], 'doppelte Namen');
});
// Lösung und Eindeutigkeit jedes Levels. Die Tests der Reihenfolge, der Grade, der Duldungsliste und der Namen
// (Nahtstelle 3) stehen in tests/levelliste.test.mjs; sie ersetzen seit Ticket 15 die Tests zu Markierung, gehärteten
// Leveln, Härte-Abnahme und Auswahlliste, seit Ticket 21 auch die Tests der vorgesehenen Namen (NAMES in profiles.mjs)
// und der fremden Filterfarbe (oddFilters in quality.mjs).
ALLE.LEVELS.forEach((lvl, i) => {
  const tag = `Level ${i + 1} "${lvl.name}"`;
  test(`${tag}: Startstellung ist nicht gelöst`, () => {
    assert.equal(L.traceBeams(L.createBoard(lvl)).solved, false);
  });
  test(`${tag}: notierte Lösung löst das Level`, () => {
    const b = L.createBoard(lvl);
    const rot = b.elements.filter(L.isRotatable);
    assert.deepEqual(rot.map(el => el.x + ',' + el.z).sort(), Object.keys(lvl.solution).sort(), 'Lösung nennt nicht genau die drehbaren Elemente');
    for (const el of rot) S.setRot(el, lvl.solution[el.x + ',' + el.z]);
    const r = L.traceBeams(b);
    assert.equal(r.solved, true, pathOf(r));
  });
  test(`${tag}: Lösung ist eindeutig`, () => {
    const r = S.solve(lvl);
    assert.equal(r.aborted, false, 'Suche abgebrochen');
    assert.equal(r.count, 1, `${r.count} Lösungen`);
    const norm = (sol) => Object.fromEntries(Object.entries(sol).map(([k, v]) => {
      const el = L.createBoard(lvl).elements.find(e => e.x + ',' + e.z === k);
      return [k, v % S.period(el)];
    }));
    assert.deepEqual(norm(r.solutions[0].set), norm(lvl.solution));
  });
});

console.log('Würfel (dim: 3)');
{
  const cube = (elements, size = 5) => L.createBoard({ name: 'test3', dim: 3, size, elements });
  const vec = (d) => JSON.stringify(d);
  test('Achse y verhält sich wie die 2D-Ebene (Spiegel und Prisma)', () => {
    for (let rot = 0; rot < 8; rot++) for (let dir = 0; dir < 8; dir++) {
      const nd = L.reflectOnMirror(dir, rot);
      assert.equal(vec(L.reflect3(L.planeDir('y', dir), 'y', rot)), vec(nd === dir ? null : L.planeDir('y', nd)));
      const outs = L.refractInPrism3(L.planeDir('y', dir), 7, 'y', rot).map(o => vec(o.d));
      assert.deepEqual(outs, L.refractInPrism(dir, 7, rot).map(o => vec(L.planeDir('y', o.dir))));
    }
  });
  test('Spiegelungen bleiben in den 18 Richtungen (keine Raumdiagonalen)', () => {
    const all = [];
    for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) for (const dz of [-1, 0, 1]) {
      const n = dx * dx + dy * dy + dz * dz;
      if (n === 1 || n === 2) all.push([dx, dy, dz]);
    }
    assert.equal(all.length, 18);
    const ok = new Set(all.map(vec));
    for (const axis of Object.keys(L.AXES)) for (let rot = 0; rot < 8; rot++) for (const d of all) {
      const r = L.reflect3(d, axis, rot);
      if (r) assert.ok(ok.has(vec(r)), `${axis} ${rot} ${vec(d)} → ${vec(r)}`);
    }
  });
  test('Spiegel im Würfel: Regel der Drehebene (reflectOnMirror) gleich der Vektorformel d − 2 (d·n) / (n·n) · n', () => {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (const axis of Object.keys(L.AXES)) for (let rot = 0; rot < 8; rot++) {
      for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) for (const dz of [-1, 0, 1]) {
        const d = [dx, dy, dz], q = dot(d, d);
        if (q !== 1 && q !== 2) continue;
        const n = L.planeDir(axis, rot + 2), k = dot(d, n), f = 2 * k / dot(n, n);
        const expected = k === 0 ? null : d.map((c, i) => c - f * n[i]);
        assert.equal(vec(L.reflect3(d, axis, rot)), vec(expected), `${axis} ${rot} ${vec(d)}`);
      }
    }
  });
  test('Spiegel mit Achse z lenkt Ost nach oben', () => assert.equal(vec(L.reflect3([1, 0, 0], 'z', 3)), vec([0, 1, 0])));
  test('Strahl längs der Drehachse endet am Spiegelrand', () => {
    const r = L.traceBeams(cube([{ type: 'source', x: 2, y: 0, z: 2, axis: 'z', dir: 6 }, { type: 'mirror', x: 2, y: 3, z: 2, rot: 1 }]));
    assert.equal(r.events.at(-1).kind, 'absorb');
    assert.ok(Math.abs(r.segments[0].y1 - (3 - L.MIRROR_HALF_HEIGHT)) < 1e-9);
  });
  test('Strahl nach unten endet auf der Plattform, nach oben läuft er aus (PLAN 2.2)', () => {
    for (let dir = 0; dir < 8; dir++) {
      const [dx, dy, dz] = L.planeDir('z', dir), tag = `${dir} ${vec([dx, dy, dz])}`;
      const r = L.traceBeams(cube([{ type: 'source', x: 2, y: 2, z: 2, axis: 'z', dir }]));
      const last = r.events.at(-1), s = r.segments.at(-1);
      if (dy < 0) {
        assert.deepEqual([last.kind, last.x, last.y, last.z], ['floor', 2 + dx * 2.5, -0.5, 2 + dz * 2.5], tag);
        assert.deepEqual([s.x1, s.y1, s.z1, s.fade], [last.x, last.y, last.z, undefined], tag);
      } else assert.equal(last.kind, 'edge', tag);
    }
  });
  test('Quader 7 × 7 × 5 (height): Brett, Rand oben nach height, ohne height ein Würfel', () => {
    const quader = (elements) => L.createBoard({ name: 'quader', dim: 3, size: 7, height: 5, elements });
    assert.deepEqual([cube([]).size, cube([]).height], [5, 5]);
    const b = quader([{ type: 'source', x: 3, y: 0, z: 3, axis: 'z', dir: 6 }]);
    assert.deepEqual([b.size, b.height, b.grid.length], [7, 5, 7 * 7 * 5]);
    assert.throws(() => quader([{ type: 'target', x: 3, y: 5, z: 3 }]), /ausserhalb/);
    assert.doesNotThrow(() => quader([{ type: 'target', x: 6, y: 4, z: 6 }]));
    // nach oben (Achse z, dir 6) läuft der Strahl über der Ebene 4 aus, nicht erst über 6
    const r = L.traceBeams(b), last = r.events.at(-1);
    assert.equal(last.kind, 'edge');
    assert.ok(last.y > 4 && r.segments.every(s => Math.min(s.y0, s.y1) < 5), JSON.stringify(last));
    // ein Ziel ganz oben wird getroffen
    const t = L.traceBeams(quader([{ type: 'source', x: 3, y: 0, z: 3, axis: 'z', dir: 6 }, { type: 'target', x: 3, y: 4, z: 3 }]));
    assert.equal(t.solved, true);
  });
  test('Diagonale in der Spiegelfläche endet an der ersten Rahmenkante', () => {
    // Achse z, rot 0: Fläche x-z; Strahl (1, 0, 1) läuft in ihr und erreicht zuerst die Ober-/Unterkante (in z)
    const r = L.traceBeams(cube([{ type: 'source', x: 0, y: 2, z: 0, dir: 1 }, { type: 'mirror', x: 2, y: 2, z: 2, axis: 'z', rot: 0 }]));
    assert.equal(r.events.at(-1).kind, 'absorb');
    const s = r.segments[0];
    assert.ok(Math.abs(Math.hypot(2 - s.x1, 2 - s.z1) - L.MIRROR_HALF_HEIGHT * Math.SQRT2) < 1e-9);
  });
  test('Spiegelnormale zeigt zum einfallenden Strahl und steht senkrecht zur Achse (alle Achsen)', () => {
    for (const axis of Object.keys(L.AXES)) for (let rot = 0; rot < 8; rot++) for (let k = 0; k < 8; k++) {
      const d = L.planeDir(axis, k), n = L.mirrorFrontNormal3(axis, rot, d);
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      assert.ok(Math.abs(dot(n, L.AXES[axis].a)) < 1e-12);
      assert.ok(dot(n, d) <= 1e-12, `${axis} ${rot} ${k}`);
    }
  });
  test('Verfolgung im Würfel: Spiegelnormale wie mirrorFrontNormal3, auch für Strahlen mit Anteil längs der Achse', () => {
    let checked = 0;
    for (const axis of Object.keys(L.AXES)) for (let rot = 0; rot < 8; rot++) {
      for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) for (const dz of [-1, 0, 1]) {
        const d = [dx, dy, dz], q = dx * dx + dy * dy + dz * dz, tag = `${axis} ${rot} ${vec(d)}`;
        if (q !== 1 && q !== 2) continue;
        const b = cube([{ type: 'mirror', x: 2, y: 2, z: 2, axis, rot }]);
        const r = L.traceBeams(b, [{ x: 2 - dx, y: 2 - dy, z: 2 - dz, d, color: 7 }]);
        if (L.reflect3(d, axis, rot) === null) { assert.equal(r.events[0].kind, 'absorb', tag); continue; }
        assert.equal(r.events[0].kind, 'reflect', tag);
        const n = L.mirrorFrontNormal3(axis, rot, d);
        assert.deepEqual(r.events[0].normal, n, tag);
        assert.deepEqual([r.segments[0].n1, r.segments[1].n0], [n, n], tag);
        checked++;
      }
    }
    assert.equal(checked, 288);
  });
  test('Würfel: Richtung ausserhalb der 18 (Raumdiagonale, Nullvektor) wird gemeldet', () => {
    const b = cube([{ type: 'target', x: 4, y: 4, z: 4 }]);
    for (const d of [[1, 1, 1], [0, 0, 0], [2, 0, 0]]) {
      assert.throws(() => L.traceBeams(b, [{ x: 0, y: 0, z: 0, d, color: 7 }]), /Startstrahl mit ungültiger Richtung/);
      assert.throws(() => L.reflect3(d, 'x', 1), /Spiegelung mit ungültiger Richtung/);
      assert.throws(() => L.mirrorFrontNormal3('z', 1, d), /Spiegelnormale mit ungültiger Richtung/);
    }
  });
  test('Prisma mit Achse z fächert senkrecht (Ebene x-y): Rot schräg hinauf, Blau schräg hinab', () => {
    const outs = L.refractInPrism3([1, 0, 0], 7, 'z', 0).map(o => [o.color, vec(o.d)]);
    assert.deepEqual(outs, [[1, vec([1, 1, 0])], [2, vec([1, 0, 0])], [4, vec([1, -1, 0])]]);
  });
  test('Prisma: Licht schräg zur Drehebene tritt nicht aus', () => {
    const r = L.traceBeams(cube([{ type: 'source', x: 0, y: 2, z: 2, dir: 0 }, { type: 'prism', x: 2, y: 2, z: 2, axis: 'x' }]));
    assert.equal(r.events.at(-1).kind, 'absorb');
  });
  test('Würfel: Zelle ausserhalb und doppelt belegt werden gemeldet', () => {
    assert.throws(() => cube([{ type: 'target', x: 0, y: 5, z: 0 }]), /ausserhalb/);
    assert.throws(() => cube([{ type: 'target', x: 1, y: 1, z: 1 }, { type: 'blocker', x: 1, y: 1, z: 1 }]), /doppelt/);
    assert.throws(() => cube([{ type: 'mirror', x: 1, y: 1, z: 1, axis: 'w' }]), /Achse/);
  });
  ALLE.LEVELS_3D.forEach((lvl) => {
    const tag = `Würfel "${lvl.name}"`;
    test(`${tag}: Start ungelöst, notierte Lösung löst, Lösung eindeutig`, () => {
      assert.equal(L.traceBeams(L.createBoard(lvl)).solved, false);
      const b = L.createBoard(lvl);
      const rot = b.elements.filter(L.isRotatable);
      assert.deepEqual(rot.map(S.keyOf).sort(), Object.keys(lvl.solution).sort(), 'Lösung nennt nicht genau die drehbaren Elemente');
      for (const el of rot) S.setRot(el, lvl.solution[S.keyOf(el)]);
      assert.equal(L.traceBeams(b).solved, true);
      const r = S.solve(lvl);
      assert.equal(r.aborted, false, 'Suche abgebrochen');
      assert.equal(r.count, 1, `${r.count} Lösungen`);
      const period = Object.fromEntries(rot.map(el => [S.keyOf(el), S.period(el)]));
      const norm = (sol) => Object.fromEntries(Object.entries(sol).map(([k, v]) => [k, v % period[k]]));
      assert.deepEqual(norm(r.solutions[0].set), norm(lvl.solution));
    });
  });
  test('Würfel-Level: Löser stimmt mit dem Durchprobieren überein, Blätter wie von vorn', () => {
    for (const lvl of ALLE.LEVELS_3D) {
      if (spaceOf(lvl) <= 1 << 14) compareWithBruteForce(lvl); // grosse Level nur mit dem schlauen Löser
    }
  });
  test('Löser auf zufälligen Würfeln mit Kombinatoren wie das Durchprobieren, Blätter wie von vorn', () => {
    // Alle drei Achsen, drehbare und feste Kombinatoren: Die Verfolgung hält im Würfel wie im flachen Feld beim
    // Abschicken der Startstrahlen und im Strahl an und macht dort weiter.
    let seed = 1357, checked = 0;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const colors = ['red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'];
    for (let n = 0; n < 200; n++) {
      const size = int(3, 4), used = new Set(), elements = [];
      const add = (e) => {
        for (;;) {
          const x = int(0, size - 1), y = int(0, size - 1), z = int(0, size - 1), key = x + ',' + y + ',' + z;
          if (!used.has(key)) { used.add(key); elements.push({ ...e, x, y, z, axis: 'xyz'[int(0, 2)] }); return; }
        }
      };
      for (let i = int(1, 2); i > 0; i--) add({ type: 'source', dir: int(0, 7), color: colors[int(0, 6)] });
      for (let i = int(1, 3); i > 0; i--) add({ type: 'mirror', rot: int(0, 3), fixed: rnd() < 0.2 });
      if (rnd() < 0.5) add({ type: 'prism', rot: int(0, 7) });
      for (let i = int(1, 2); i > 0; i--) add({ type: 'combiner', dir: int(0, 7), fixed: rnd() < 0.5 });
      for (let i = int(1, 2); i > 0; i--) add({ type: 'target', color: colors[int(0, 6)] });
      const lvl = { name: 'würfel ' + n, dim: 3, size, elements };
      if (spaceOf(lvl) > 4096) continue;
      compareWithBruteForce(lvl);
      checked++;
    }
    assert.ok(checked > 100, 'zu wenige Felder geprüft: ' + checked);
  });
  // Ein flaches Level als Würfel mit einer Ebene (y = 0, Drehachse überall y): Beide laufen durch denselben Durchlauf
  // (tracePass, ADR 0003), der Würfel über die Tabellen der Drehebene und mit y in der Ausgabe. Kommazahlen dürfen um
  // Rundungsreste abweichen, alles andere nicht.
  const asCube = (lvl) => ({
    ...lvl, dim: 3, size: lvl.size || 7, elements: lvl.elements.map(e => ({ ...e, y: 0 })),
    solution: Object.fromEntries(Object.entries(lvl.solution || {}).map(([k, v]) => [k.replace(',', ',0,'), v])),
  });
  // Würfel-Ergebnis flach lesen: y, y0 und y1 fallen weg, wenn sie 0 sind, Normalen [nx, 0, nz] werden [nx, nz]
  const NORMALS = ['n0', 'n1', 'normal'];
  const flatten = (v, key) => {
    if (v instanceof Map || v instanceof Set) return [...v].map(x => flatten(x));
    if (NORMALS.includes(key) && v.length === 3 && v[1] === 0) return [v[0], v[2]];
    if (Array.isArray(v)) return v.map(x => flatten(x));
    if (!v || typeof v !== 'object') return v;
    const out = {};
    for (const [k, x] of Object.entries(v)) if (!(['y', 'y0', 'y1'].includes(k) && x === 0)) out[k] = flatten(x, k);
    return out;
  };
  const FLOAT = new Set(['x', 'z', 'x0', 'z0', 'x1', 'z1', 'n0', 'n1', 'normal', 'length', 'fade', 'dist', 'dist0']);
  const near = (a, b, path, float = false) => {
    if (float && typeof a === 'number' && typeof b === 'number') {
      return assert.ok(Math.abs(a - b) <= 1e-9, `${path}: ${a} gegen ${b}`);
    }
    if (!a || !b || typeof a !== 'object') return assert.equal(b, a, path);
    assert.deepEqual(Object.keys(b), Object.keys(a), path);
    for (const k of Object.keys(a)) near(a[k], b[k], path + '.' + k, float || FLOAT.has(k));
  };
  test('Flaches Level als Würfel mit einer Ebene: gleiche Strahlbilder in Start- und Lösungsstellung', () => {
    for (const lvl of ALLE.LEVELS) {
      const cube = asCube(lvl);
      for (const solved of [false, true]) {
        const b2 = L.createBoard(lvl), b3 = L.createBoard(cube);
        if (solved) {
          for (const el of b2.elements) if (S.keyOf(el) in lvl.solution) S.setRot(el, lvl.solution[S.keyOf(el)]);
          for (const el of b3.elements) if (S.keyOf(el) in cube.solution) S.setRot(el, cube.solution[S.keyOf(el)]);
        }
        near(flatten(L.traceBeams(b2)), flatten(L.traceBeams(b3)), `${lvl.name}${solved ? ' (gelöst)' : ''}`);
      }
    }
  });
  test('Flaches Level als Würfel mit einer Ebene: gleicher Löser, Blätter wie von vorn', () => {
    let checked = 0;
    for (const lvl of ALLE.LEVELS) {
      if (spaceOf(lvl) > 1 << 14) continue;
      const cube = asCube(lvl);
      for (const opts of [{}, { prune: false }]) {
        const r2 = S.solve(lvl, opts), r3 = S.solve(cube, { ...opts, onLeaf: sameAsFresh(cube.name) });
        const flatKeys = (set) => Object.fromEntries(Object.entries(set).map(([k, v]) => [k.replace(',0,', ','), v]));
        for (const sol of r3.solutions) sol.set = flatKeys(sol.set);
        assert.deepEqual(r3, r2, lvl.name + ' ' + JSON.stringify(opts));
      }
      checked++;
    }
    assert.ok(checked > 50, 'zu wenige Level geprüft: ' + checked);
  });
  test('Würfel-Level haben eigene Namen (Fortschritt wird nach Namen gespeichert)', () => {
    const names = ALLE.LEVELS.concat(ALLE.LEVELS_3D).map(l => l.name);
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
  });
}

console.log('Bildrate (Ruhe-Bildrate, ?ruhetakt)');
{
  // Lage wie frameRate.jetzt: im Level, nichts verdeckt; ruheFps aus ?ruhetakt (null: aus, ?ruhetakt=aus)
  const lage = (z = {}) => ({ verdeckt: false, geschichte: false, himmel: false, menue: false, ruht: false,
    spielFps: 60, storyFps: 60, skyFps: 10, ruheFps: null, ...z });
  const wahl = (z) => [L.bildrate(lage(z)), L.bildrateGrund(lage(z))];
  test('?ruhetakt: ohne Schalter 30 (Standard seit Ticket 02), Zahl ab 20, aus mit «aus» oder ab dem Takt des Spiels', () => {
    assert.equal(L.RUHE_FPS, 30);
    assert.equal(L.ruhetaktAus(null, 60), 30, 'Standard');
    assert.equal(L.ruhetaktAus('', 60), 30);
    assert.equal(L.ruhetaktAus('abc', 60), 30, 'unbrauchbar: Standard');
    assert.equal(L.ruhetaktAus('0', 60), 30);
    assert.equal(L.ruhetaktAus('-30', 60), 30);
    assert.equal(L.ruhetaktAus('aus', 60), null);
    assert.equal(L.ruhetaktAus(' AUS ', 60), null);
    assert.equal(L.ruhetaktAus(null, 30), null, '?takt=30 zeichnet ohnehin 30');
    assert.equal(L.ruhetaktAus('30', 60), 30);
    assert.equal(L.ruhetaktAus('40', 60), 40);
    assert.equal(L.ruhetaktAus('20', 60), 20);
    assert.equal(L.ruhetaktAus('10', 60), L.RUHE_MIN_FPS, 'unter 20 liefen Animationen langsamer (MAX_DT)');
    assert.equal(L.ruhetaktAus('60', 60), null);
    assert.equal(L.ruhetaktAus('90', 60), null);
    assert.equal(L.ruhetaktAus('30', 30), null, '?takt=30 zeichnet ohnehin 30');
    assert.equal(L.ruhetaktAus('20', 30), 20);
  });
  test('Ruhe erst nach RUHE_NACH_MS ohne Eingabe, im Level, ohne Bewegung, nicht mit ?ruhetakt=aus', () => {
    const z = (o) => ({ ruheFps: 30, spiel: true, seitAnstoss: L.RUHE_NACH_MS, bewegt: false, ...o });
    assert.equal(L.ruhtJetzt(z()), true);
    assert.equal(L.ruhtJetzt(z({ seitAnstoss: L.RUHE_NACH_MS - 1 })), false);
    assert.equal(L.ruhtJetzt(z({ bewegt: 'Drehen oder Puls' })), false);
    assert.equal(L.ruhtJetzt(z({ spiel: false })), false);
    assert.equal(L.ruhtJetzt(z({ ruheFps: null })), false);
    assert.ok(L.RUHE_NACH_MS >= 1000 && L.RUHE_NACH_MS <= 2000);
  });
  test('Ruhe-Bildrate aus (?ruhetakt=aus): Spiel stetig 60 (mit ?takt=30: 30), Menü, Himmel, Geschichte, hinter der Bühne', () => {
    assert.deepEqual(wahl({}), [60, 'Spiel (Ruhe aus)']);
    assert.deepEqual(wahl({ ruht: true }), [60, 'Spiel (Ruhe aus)'], 'ruht ohne ruheFps gibt es nicht, wirkt aber auch nicht');
    assert.deepEqual(wahl({ spielFps: 30 }), [30, 'Spiel'], '?takt=30: stetig 30, die Ruhe-Bildrate ist unnötig, nicht aus');
    assert.deepEqual(wahl({ menue: true }), [60, 'Menü']);
    assert.deepEqual(wahl({ menue: true, himmel: true }), [10, 'Himmel (Menü)']);
    assert.deepEqual(wahl({ geschichte: true }), [60, 'Geschichte']);
    assert.deepEqual(wahl({ geschichte: true, spielFps: 30 }), [60, 'Geschichte']);
    assert.deepEqual(wahl({ verdeckt: true }), [30, 'hinter der Bühne']);
  });
  test('Standard (ruheFps 30) oder ?ruhetakt=<n>: in Ruhe ruheFps, sonst wie aus; Geschichte bleibt 60, Menü 10/60, Bühne 30', () => {
    assert.deepEqual(wahl({ ruheFps: 30 }), [60, 'Spiel']);
    assert.deepEqual(wahl({ ruheFps: 30, ruht: true }), [30, 'Ruhe']);
    assert.deepEqual(wahl({ ruheFps: 20, ruht: true }), [20, 'Ruhe']);
    assert.deepEqual(wahl({ ruheFps: 20, ruht: true, spielFps: 30 }), [20, 'Ruhe']);
    assert.deepEqual(wahl({ ruheFps: 30, ruht: true, geschichte: true }), [60, 'Geschichte']);
    assert.deepEqual(wahl({ ruheFps: 30, ruht: true, menue: true }), [60, 'Menü']);
    assert.deepEqual(wahl({ ruheFps: 30, ruht: true, menue: true, himmel: true }), [10, 'Himmel (Menü)']);
    assert.deepEqual(wahl({ ruheFps: 30, ruht: true, verdeckt: true }), [30, 'hinter der Bühne']);
  });
}

console.log('Module (Tickets 03 und 04 von .scratch/umbau/)');
{
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const { parseAst } = await import('vite');
  const lies = (p) => readFileSync(join(root, p), 'utf8');
  test('index.html: nur das Gerüst, das Spiel ein Modul (src/main.ts), keine Marken und kein Code mehr', () => {
    const skripte = [...quelle.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
    assert.deepEqual(skripte.filter((s) => /type="module"/.test(s[1])).map((s) => s[1].trim()),
      ['type="module" src="src/main.ts"']);
    // ausser three.js und dem Register nur die zwei kleinen Skripte im Kopf (Manifest/Service Worker, Massstab)
    const eingebettet = skripte.filter((s) => !/\bsrc=/.test(s[1]));
    assert.equal(eingebettet.length, 2);
    assert.ok(eingebettet.every((s) => s[2].split('\n').length < 80), 'ein Skript in index.html ist gross geworden');
    assert.ok(!/<style\b/.test(quelle) && !/MODUL src\//.test(quelle), '<style> oder Marken übrig');
    assert.ok(!/LOGIC:BEGIN|LOGIC:END|HALL:BEGIN|HALL:END/.test(html), 'alte Bereiche');
  });
  test('src/seite/: jedes Modul importiert zuerst das vorherige, src/main.ts das letzte (Reihenfolge beim Laden)', () => {
    // die Reihenfolge der Teile aus src/main.ts rückwärts: je erste import-Zeile
    const erstes = (p) => {
      const m = lies(p).match(/^import (?:\{[^}]*\} from )?'(\.[^']+)';/m);
      return m ? posix.join(posix.dirname(p), m[1]) : null;
    };
    const kette = [];
    for (let p = erstes('src/main.ts'); p?.startsWith('src/seite/') && !kette.includes(p); p = erstes(p)) kette.unshift(p);
    // alle Teile ausser den zwei Hilfen, die jeder Teil importieren darf
    const hilfen = ['src/seite/aufgabe.ts', 'src/seite/testschnittstelle.ts'];
    const teile = module('src/seite').filter((p) => !hilfen.includes(p));
    assert.deepEqual([...kette].sort(), teile, 'nicht alle Teile in der Kette');
    assert.equal(kette[0], 'src/seite/konfiguration.ts');
    for (const h of hilfen) assert.ok(!/^import /m.test(lies(h)), `${h} importiert etwas (darf nur importiert werden)`);
  });
  test('hudText (Kopfzeile in zwei Stufen): in einer Welt ihr Name, im Dorf dazu die Übung', () => {
    const methode = html.match(/^  hudText\(index\) \{[\s\S]*?^  \},/m)?.[0] ?? assert.fail('hudText nicht gefunden');
    const teile = (stand, index) => Object.assign(new Function('STORY_DORF', 'STORY_CHAPTERS', 'TUTORIAL_COUNT', 't', 'levelTitel', 'LEVELS',
      `return { ${methode} };`)({ title: 'Dorf' }, [{ title: 'Welt 0' }, { title: 'Welt 1' }], 4,
      (k, w) => `${k} ${w.kapitel} ${w.n}/${w.N}`, (l) => `Titel ${l}`, ['a', 'b', 'c']), stand).hudText(index);
    assert.deepEqual(teile({ inDorf: false, step: 1, steps: [{ c: 0 }, { c: 1 }] }, 2), { kicker: 'Welt 1', titel: 'Titel c' });
    assert.deepEqual(teile({ inDorf: true, uebung: 1 }, 1), { kicker: 'kopf.dorfKicker Dorf 2/4', titel: 'Titel b' });
  });
  test('solvedText (Karte «Gelöst»): Level, Abschluss mit und ohne neuen Stern, letzte Welt, Dorf', () => {
    const methode = html.match(/^  solvedText\(\) \{[\s\S]*?^  \},/m)?.[0] ?? assert.fail('solvedText nicht gefunden');
    const stufe = (stand) => {
      const story = new Function('STORY_DORF', 'STORY_CHAPTERS', 'TUTORIAL_COUNT', 't',
        `return { ${methode} };`)({ done: 'Dorf fertig', next: 'In den Wald' },
        [0, 1].map((c) => ({ done: `Welt ${c} fertig`, next: `weiter ${c}` })), 4, (k) => k);
      return Object.assign(story, { inDorf: false, replay: false, dorfLaeuft: () => true, stand: { geschafft: false },
        steps: [{ c: 0 }, { c: 0 }, { c: 1 }], wagenStand: () => ({ wach: [1], linien: [], naechster: 2 }) }, stand).solvedText();
    };
    const wagen = (neu) => ({ wach: [1], linien: [], neu });
    assert.deepEqual(stufe({ step: 0 }), { stufe: 'level', satz: 'geloest.kurz', weiter: 'geloest.weiter', wagen: null });
    assert.deepEqual(stufe({ step: 1 }), { stufe: 'abschluss', satz: 'Welt 0 fertig', weiter: 'weiter 0', wagen: wagen(1) });
    assert.deepEqual(stufe({ step: 1, replay: true }).wagen, wagen(null), 'beim Wiederholen kein neuer Stern');
    assert.deepEqual(stufe({ step: 2 }), { stufe: 'abschluss', satz: 'Welt 1 fertig', weiter: 'weiter 1', wagen: wagen(2) });
    assert.equal(stufe({ step: 2, replay: true, stand: { geschafft: true } }).weiter, 'geloest.zurUebersicht');
    const dorf = (uebung, stand) => { const s = stufe({ inDorf: true, uebung, ...stand }); return [s.stufe, s.satz, s.weiter, s.wagen]; };
    for (const n of [1, 2, 3]) assert.deepEqual(dorf(n - 1), ['dorf', `geschichte.dorf.geloest.${n}`, 'geloest.weiter', null]);
    assert.deepEqual(dorf(3), ['dorf', 'Dorf fertig', 'In den Wald', null]);
    assert.deepEqual(dorf(3, { replay: true, dorfLaeuft: () => false }), ['dorf', 'Dorf fertig', 'geloest.zurUebersicht', null]);
  });
  const feste = ['src/zufall.js', 'src/logik.js', 'src/hall.js', 'src/daten/level.js'];
  for (const pfad of feste) {
    test(`${pfad}: der export-Block nennt genau die Deklarationen auf oberster Ebene`, () => {
      const text = readFileSync(join(root, pfad), 'utf8');
      const deklariert = parseAst(text).body.flatMap((n) => (n.type === 'VariableDeclaration'
        ? n.declarations.map((d) => d.id.name)
        : ['FunctionDeclaration', 'ClassDeclaration'].includes(n.type) ? [n.id.name] : []));
      assert.deepEqual([...zerlege(text, pfad).namen].sort(), deklariert.sort());
    });
  }
  test('src/logik.js: der Import liefert dieselben Namen wie die Seite (export-Block)', () => {
    const text = readFileSync(join(root, 'src/logik.js'), 'utf8');
    assert.deepEqual(Object.keys(L).sort(), [...zerlege(text, 'logik').namen].sort());
  });
  test('zerlege: anderes import oder export, kein export-Block: Fehler; import-Zeilen und export-Block', () => {
    assert.throws(() => zerlege('const a = 1;\nexport const b = 2;\nexport { a };\n', 'x'), /export const b/);
    assert.throws(() => zerlege('const a = 1;\n', 'x'), /export-Block/);
    assert.throws(() => zerlege("const a = 1;\nimport b from './b.js';\nexport { a };\n", 'x'), /import b/);
    assert.deepEqual(zerlege("import { a } from './a.js';\nconst b = a;\nexport { b };\n", 'x'),
      { importe: [{ namen: ['a'], von: 'src/a.js' }], code: 'const b = a;', namen: ['b'] });
    // seit Ticket 06: ein Kommentarblock davor (der Kopf der Logik) und die Leveldaten unter daten/
    assert.deepEqual(zerlege("/* Kopf\n   mehr */\nimport { a, c } from './daten/level.js';\nconst b = a;\nexport { b };\n",
      'x'), { importe: [{ namen: ['a', 'c'], von: 'src/daten/level.js' }], code: '/* Kopf\n   mehr */\nconst b = a;',
      namen: ['b'] });
    assert.throws(() => zerlege("const z = 0;\nimport { a } from './daten/level.js';\nexport { z };\n", 'x'), /import/);
  });
  test('src/logik.js: die Level und die Reise kommen aus src/daten/level.js (Ticket 06), keine Markierungen', () => {
    const text = readFileSync(join(root, 'src/logik.js'), 'utf8');
    assert.deepEqual(zerlege(text, 'src/logik.js').importe,
      [{ namen: ['FLACH', 'REISE', 'UEBUNGEN', 'WUERFEL'], von: 'src/daten/level.js' }]);
    assert.deepEqual(spielQuelltext().match(/(LEVELS|WUERFEL|GESCHICHTE|VORRAT):(BEGIN|END) \*\//g), null, 'Markierung im Code');
    assert.deepEqual(L.LEVELS.slice(0, L.TUTORIAL_COUNT), [...UEBUNGEN_DATEN]);
    assert.equal(L.STORY_LEVELS, REISE_DATEN);
  });
  test('src/daten/level.js: nur Daten (kein import, je Name ein const mit Literalen, kein Code; Review 06)', () => {
    // erlaubt: Felder und Listen aus Zahlen, Texten, true/false, auch negativ; dazu das Gerüst und der export-Block
    const ERLAUBT = new Set(['Program', 'VariableDeclaration', 'VariableDeclarator', 'Identifier', 'ArrayExpression',
      'ObjectExpression', 'Property', 'Literal', 'UnaryExpression', 'ExportNamedDeclaration', 'ExportSpecifier']);
    const fremd = (text) => {
      const gefunden = new Set();
      const geh = (n) => {
        if (Array.isArray(n)) { n.forEach(geh); return; }
        if (!n || typeof n !== 'object' || typeof n.type !== 'string') return;
        if (!ERLAUBT.has(n.type) || (n.type === 'VariableDeclaration' && n.kind !== 'const')
          || (n.type === 'Property' && (n.computed || n.method || n.kind !== 'init'))
          || (n.type === 'UnaryExpression' && n.operator !== '-')) gefunden.add(n.type);
        for (const [k, v] of Object.entries(n)) if (k !== 'type') geh(v);
      };
      geh(parseAst(text));
      return [...gefunden];
    };
    const text = readFileSync(join(root, 'src/daten/level.js'), 'utf8');
    assert.deepEqual(zerlege(text, 'src/daten/level.js').importe, []);
    assert.deepEqual(fremd(text), []);
    // Gegenproben: Code in den Daten fällt auf
    for (const [code, art] of [['const A = [f()];', 'CallExpression'], ['let A = [];', 'VariableDeclaration'],
      ['const A = { b: () => 1 };', 'ArrowFunctionExpression'], ['const A = [...B];', 'SpreadElement']]) {
      assert.ok(fremd(`${code}\nexport { A };\n`).includes(art), code);
    }
  });
}

console.log('Schnittstellen für Welle 1 (Ticket 01 von .scratch/aussehen/)');
{
  const fn = (name) => html.match(new RegExp(`^function ${name}\\([\\s\\S]*?^\\}`, 'm'))?.[0] ?? assert.fail(`${name} nicht gefunden`);
  test('Register der Weckstellen: der Name der ersten, bei der etwas ansteht, mit ihrem Text; sonst false', () => {
    const anstehend = new Function(`${fn('anstehendeWeckstelle')}\nreturn anstehendeWeckstelle;`)();
    const stelle = (name, wert) => ({ name, pruef: () => wert });
    assert.equal(anstehend([]), false);
    assert.equal(anstehend([stelle('A', false), stelle('B', 0), stelle('C', undefined)]), false);
    assert.equal(anstehend([stelle('A', false), stelle('B', true), stelle('C', true)]), 'B');
    assert.equal(anstehend([stelle('A', 'Puls'), stelle('B', true)]), 'A (Puls)');
  });
  // u.stoss heisst zweierlei: am Kristall die Funktion, die ihn anstösst (elemente.js), am drehbaren Stein der laufende
  // Grössenstoss beim Einrasten (eingabe.js). Vom 23. bis 28.12.2026 hielt so jeder Kristall, also jedes Level, 60 Bilder/s
  test('Ruhe-Bildrate mit Kristallen: Steht alles, ruht das Level; ein laufender Stoss (Stein oder Kristall) hält es wach', () => {
    const lies = (p) => readFileSync(new URL(`../src/seite/${p}`, import.meta.url), 'utf8');
    const elemente = lies('brett/elemente.js'), stellen = [], game = { objects: new Map(), targets: [] };
    const code = [lies('eingabe.js'), elemente].flatMap((s) => s.match(/^sceneLoop\.weckstelle\((?:.*\);$|[\s\S]*?^\}\);)/gm));
    new Function('sceneLoop', 'game', 'input', 'ringe', code.join('\n'))({ weckstelle: (name, pruef) => stellen.push({ name, pruef }) },
      game, { zeigt: null }, [{ t: null }]);
    assert.deepEqual(stellen.map((s) => s.name).sort(), ['Druck', 'Einrasten', 'Stoss', 'Zeigt']);
    const anfang = elemente.match(/^ *root\.userData\.stoss\w* = .*$/gm).join('\n');
    const kristall = () => { const root = { userData: { element: {}, zeigt: 0 } }; new Function('root', 'stosse', anfang)(root, () => {}); return root; };
    const stein = { userData: { element: {}, einrasten: null, blitze: [], akzente: { wartet: null }, druckLaeuft: () => false } };
    const ruht = () => L.ruhtJetzt({ ruheFps: 30, spiel: true, seitAnstoss: L.RUHE_NACH_MS, bewegt: steht(stellen) });
    const steht = new Function(`${fn('anstehendeWeckstelle')}\nreturn anstehendeWeckstelle;`)();
    for (const l of L.LEVELS) {
      game.targets = l.elements.filter((el) => el.type === 'target').map(kristall);
      assert.ok(game.targets.length > 0 && game.targets.every((o) => typeof o.userData.stoss === 'function'), l.name);
      game.objects = new Map([stein, ...game.targets].map((o, i) => [i, o]));
      assert.ok(ruht(), `${l.name}: ${steht(stellen)}`);
    }
    stein.userData.stoss = { t: -0.01, staerke: 1 }; // im Bild des Einrastens beginnt er vor 0
    assert.deepEqual([steht(stellen), ruht()], ['Einrasten (Blitz)', false]);
    stein.userData.stoss = null;
    game.targets[0].userData.stossT = 0;
    assert.deepEqual([steht(stellen), ruht()], ['Stoss', false]);
    game.targets[0].userData.stossT = -1;
    assert.ok(ruht());
  });
  test('Weltwerte: gemischt nach den Stücken der Bretter, auch umgelenkt, aus dem Nichts und ohne Brett', () => {
    class Color {
      constructor(r, g, b) { Object.assign(this, { r, g, b, isColor: true }); }
      lerp(c, k) { for (const x of 'rgb') this[x] += (c[x] - this[x]) * k; return this; }
    }
    const src = html.match(/^const weltSatz = [\s\S]*?^const weltwerte = \{[\s\S]*?^\};/m)?.[0] ?? assert.fail('Weltwerte nicht gefunden');
    const { folge, saetze, werte, satz } = new Function('THREE', `${src}\n${fn('weltwerteFolgen')}
      return { folge: weltwerteFolgen, saetze: WELT_SAETZE, werte: weltwerte, satz: weltSatz };`)({ Color });
    for (const k of Object.keys(saetze)) delete saetze[k];
    Object.assign(saetze, { a: satz(), b: satz({ boden: [1, 0, 0], hell: 1, all: 1 }), c: satz({ hell: 0.5, anteil: 1 }) });
    const pruefe = (hell, boden, ...args) => {
      folge(...args);
      assert.ok(Math.abs(werte.uWeltHell.value - hell) < 1e-9, `hell ${werte.uWeltHell.value} statt ${hell}`);
      assert.ok(Math.abs(werte.uWeltBoden.value.r - boden) < 1e-9, `boden ${werte.uWeltBoden.value.r} statt ${boden}`);
    };
    const b = { sky: 'b', bis: 0.4 }, a = { sky: 'a', bis: 1 };
    pruefe(0.4, 0.4, { sky: 'b' }, 0.4, [a], 'b');
    pruefe(0.4, 0.4, { sky: 'c' }, 0, [b, a], 'c'); // umgelenkt: beginnt, wo das vorige stand
    pruefe(0.3, 0.2, { sky: 'c' }, 0.2, [b, a], 'c');
    assert.ok(Math.abs(werte.uWeltAnteil.value - 0.2) < 1e-9 && Math.abs(werte.uWeltAll.value - 0.2) < 1e-9, 'Anteil und All');
    pruefe(0.5, 0, { sky: 'c' }, 1, [], 'c');
    pruefe(1, 1, { sky: 'b' }, 0, [], 'b');
    pruefe(0.5, 0, null, 1, [], 'c');
    pruefe(0, 0, { sky: 'unbekannt' }, 1, [], 'unbekannt'); // neutral
  });
}

console.log('Offline');
{
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  // Seit Ticket 02 von .scratch/umbau/ entstehen die Listen von sw.js beim Build: einmal bauen (wie npm run build, in
  // einen eigenen Ordner), dann das erzeugte sw.js so ausführen, wie der Browser es tut, und die Listen lesen
  const aus = mkdtempSync(join(tmpdir(), 'prisma-bau-'));
  process.on('exit', () => rmSync(aus, { recursive: true, force: true }));
  baue(aus);
  const distHtml = readFileSync(join(aus, 'index.html'), 'utf8');
  const sw = vm.createContext({ URL, location: new URL('http://prisma.test/sw.js'), addEventListener() {} });
  sw.self = sw;
  vm.runInContext(readFileSync(join(aus, 'sw.js'), 'utf8'), sw);
  const { swFiles, swLazy } = vm.runInContext('({ swFiles: FILES, swLazy: LAZY })', sw);
  const skies = loadSkies(root);
  const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).appVersion;
  // alles, was die gebaute Seite lädt: <script src>, <link href> (auch das per Skript eingefügte Manifest), CSS url()
  // in der Seite und in den Stilen (seit Ticket 04 eine Datei unter assets/, url() relativ zu ihr), dazu die Icons aus
  // dem Manifest
  const urls = (text, ordner = '') => [...text.matchAll(/url\(\s*["']?([^"')]+)/g)].map(m => m[1])
    .filter(u => !u.startsWith('#') && !u.startsWith('data:')).map((u) => posix.join(ordner, u));
  const stile = [...distHtml.matchAll(/<link rel="stylesheet"[^>]*?\bhref="\.\/([^"]+\.css)"/g)].map(m => m[1]);
  const refs = new Set([
    ...[...distHtml.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map(m => m[1]),
    ...urls(distHtml),
    ...stile.flatMap((s) => urls(readFileSync(join(aus, s), 'utf8'), posix.dirname(s))),
    ...JSON.parse(readFileSync(join(aus, 'manifest.webmanifest'), 'utf8')).icons.map(i => i.src),
  ].map((r) => r.replace(/^\.\//, '')));
  // existiert genau so geschrieben? (Windows ignoriert Gross-/Kleinschreibung, der Webserver nicht)
  const existsExactly = (path, ordner = aus) => path.split('/').every((part, i, parts) => {
    const dir = join(ordner, ...parts.slice(0, i));
    return existsSync(dir) && readdirSync(dir).includes(part);
  });
  const imBau = (unter = '') => readdirSync(join(aus, unter), { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? imBau(`${unter}${e.name}/`) : [`${unter}${e.name}`]));
  test('Offline: index.html lädt nichts von fremden Servern (keine http(s)-Adresse, auch nicht per Skript)', () => {
    // ausser dem Link «Datenschutz» der Android-App (Ticket 10): ein Link, der den Browser öffnet, lädt nichts
    const link = /^https:\/\/bonomoalessandro\.github\.io\/Prisma\/datenschutz\.html'?$/;
    assert.deepEqual((html.match(/https?:\/\/\S*/g) ?? []).filter((u) => !link.test(u)), []);
  });
  test('Offline: sw.js (Build) speichert alles, was index.html und das Manifest laden', () => {
    assert.ok(swFiles.length > 0, 'Liste FILES im gebauten sw.js leer');
    assert.deepEqual([...refs].filter(r => !swFiles.includes(r)), []);
  });
  test('Offline: jede Datei aus sw.js existiert im Build genau so geschrieben, keine doppelt', () => {
    const all = [...swFiles, ...swLazy];
    assert.deepEqual(all.filter(f => !existsExactly(f)), []);
    assert.deepEqual(all.filter((f, i) => all.indexOf(f) !== i), []);
  });
  test('Offline: sw.js kennt jede Datei des Builds (ausser sich selbst, den Lizenztexten und den Source-Maps), Hash-Namen nur unter assets/', () => {
    const all = new Set([...swFiles, ...swLazy]);
    assert.deepEqual(imBau().filter((f) => !all.has(f) && !/^sw\.js$|(^|\/)(LICENSE|[^/]*\.txt)$|\.map$/.test(f)), []);
    assert.deepEqual([...all].filter((f) => f.endsWith('.map')), [], 'Source-Maps im Speicher');
    assert.ok(imBau().includes('vendor/three-0.147.0/LICENSE') && imBau().includes('vendor/jost/OFL.txt'), 'Lizenztexte fehlen im Build');
    assert.deepEqual(imBau().filter((f) => f.startsWith('assets/') && !/-[\w-]{8}\.\w+(\.map)?$/.test(f)), []);
  });
  test('Offline: sw.js nimmt auch unbekannte Dateien unter assets/ und vendor/ in den Speicher (eine neuere Seite unter dem alten Service Worker), andere nicht', () => {
    const key = (p) => vm.runInContext(`cacheKey(${JSON.stringify(`http://prisma.test/${p}`)})`, sw);
    assert.equal(key('assets/neu-AbCd1234.js?x'), 'http://prisma.test/assets/neu-AbCd1234.js');
    assert.equal(key('vendor/three-0.148.0/three.min.js'), 'http://prisma.test/vendor/three-0.148.0/three.min.js');
    assert.equal(key('?noadapt'), 'http://prisma.test/index.html');
    assert.equal(key('fremd.js'), null);
    assert.ok(vm.runInContext("fixed('http://prisma.test/assets/neu-AbCd1234.js') && !fixed('http://prisma.test/index.html')", sw));
  });
  test('Build: statische Dateien (vendor/, icons/, Skyboxen, Manifest, Icon) Byte für Byte wie in der Quelle', () => {
    const anders = [...swFiles, ...swLazy].filter((f) => f !== 'index.html' && !f.startsWith('assets/'))
      .filter((f) => !existsExactly(f, root) || !readFileSync(join(aus, f)).equals(readFileSync(join(root, f))));
    assert.deepEqual(anders, []);
  });
  const skripte = [...distHtml.matchAll(/<script type="module" crossorigin src="\.\/(assets\/index-[\w-]+\.js)"><\/script>/g)]
    .map((m) => m[1]);
  test('Build: index.html wie die Quelle bis auf vite-ignore, den Stil und das Spiel unter assets/', () => {
    const schrift = [...refs].find((r) => /^assets\/jost-latin-[\w-]+\.woff2$/.test(r));
    assert.ok(schrift, 'Schrift Jost nicht unter assets/');
    assert.equal(stile.length, 1, 'Stil nicht genau eine Datei');
    assert.match(stile[0], /^assets\/index-[\w-]+\.css$/);
    assert.equal(skripte.length, 1, 'Spiel nicht genau ein Modul unter assets/');
    // der Stil an seiner Stelle in der Quelle (vor dem Skript des Massstabs, vite.config.mjs: stilZurueck), das Modul
    // im Kopf (Vite; ein Modul läuft ohnehin erst nach dem Lesen der Seite)
    const zeilen = (t) => t.replaceAll('\r\n', '\n');
    const erwartet = zeilen(quelle).replaceAll(' vite-ignore>', ' >')
      .replace('<link rel="stylesheet" href="src/stil/index.css">', `<link rel="stylesheet" crossorigin href="./${stile[0]}">`)
      .replace('<script type="module" src="src/main.ts"></script>\n', '')
      .replace('</head>', `  <script type="module" crossorigin src="./${skripte[0]}"></script>\n</head>`);
    assert.ok(zeilen(distHtml) === erwartet, 'index.html im Build weicht ab');
    assert.ok(!/vite-ignore|src="src\/main\.ts"|__APP_VERSION__/.test(distHtml), 'Build: vite-ignore oder Quelle übrig');
  });
  test('Build: das Spiel ein verkleinertes Modul mit Source-Map (auf die Module unter src/), APP_VERSION und Worker', () => {
    const js = readFileSync(join(aus, skripte[0]), 'utf8');
    assert.ok(js.includes(`'${version}'`) || js.includes(`"${version}"`) || js.includes(`\`${version}\``), 'APP_VERSION fehlt');
    assert.ok(!js.includes('__APP_VERSION__'), 'Platzhalter der Version übrig');
    const groesse = module().reduce((s, p) => s + readFileSync(join(root, p)).length, 0);
    assert.ok(js.length < 0.75 * groesse, `nicht verkleinert (${js.length} Bytes, Module ${groesse})`);
    // Namen verkürzt (mangle, seit Ticket 05 wieder an): Kein Worker kommt mehr aus einem Blob mit dem Text von
    // Funktionen des Spiels, alle sind eigene Module (Hall seit Ticket 03, Skyboxen und Bretter seit Ticket 05): je eine
    // Datei unter assets/, im Speicher des Service Workers, das Spiel nennt sie
    assert.ok(!/text\/javascript/.test(js) && !/\.name\}\(data\)/.test(js), 'Worker aus einem Blob');
    assert.ok(!/function boardTextures\(specs,/.test(js), 'nicht umbenannt (mangle aus?)');
    for (const name of ['hall-worker', 'himmelbild-worker', 'brettdaten-worker']) {
      const worker = imBau().filter((f) => new RegExp(`^assets/${name}-[\\w-]+\\.js$`).test(f));
      assert.equal(worker.length, 1, `${name} nicht genau einmal unter assets/`);
      assert.ok(js.includes(posix.basename(worker[0])), `Pfad von ${name} fehlt im Spiel`);
      assert.ok(swFiles.includes(worker[0]), `${name} nicht in FILES`);
    }
    assert.ok(js.trimEnd().endsWith(`//# sourceMappingURL=${posix.basename(skripte[0])}.map`), 'Verweis auf die Source-Map');
    const karte = JSON.parse(readFileSync(join(aus, `${skripte[0]}.map`), 'utf8'));
    // Pfade relativ zum Ausgabeordner (hier ein temporärer Ordner); src/main.ts hat keinen eigenen Code
    const quellen = karte.sources.map((s) => s.replaceAll('\\', '/'));
    for (const m of ['src/logik.js', ...module('src/seite')]) {
      assert.ok(quellen.some((q) => q.endsWith(`/${m}`)), `${m} fehlt in der Source-Map`);
    }
  });
  test('Build: der Stil enthält die Teile aus src/stil/ in der Reihenfolge von index.css, sonst nichts', () => {
    const quelleStil = readFileSync(join(root, 'src/stil/index.css'), 'utf8');
    const teile = [...quelleStil.matchAll(/^@import "\.\/([\w-]+\.css)";/gm)].map((m) => m[1]);
    assert.ok(teile.length >= 2, 'index.css ohne @import');
    const norm = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*jost[^)]*\)/g, 'url(JOST)')
      .replace(/\s+/g, ' ').trim();
    const zusammen = teile.map((t) => readFileSync(join(root, 'src/stil', t), 'utf8')).join('\n');
    assert.equal(norm(readFileSync(join(aus, stile[0]), 'utf8')), norm(zusammen));
  });
  test('Build: der Worker des Halls, ein ES-Modul ohne import, bitgleich (an der Prüfsumme, auch verkleinert)', () => {
    // verkleinert wird etwa Math.pow(…, 3.2) zu ** 3.2: nach ECMAScript dieselbe Operation (Number::exponentiate);
    // die Prüfsumme zeigt, dass die Werte gleich bleiben
    const datei = imBau().find((f) => /^assets\/hall-worker-[\w-]+\.js$/.test(f));
    const w = readFileSync(join(aus, datei), 'utf8');
    assert.ok(swFiles.includes(datei), 'Worker nicht in FILES');
    assert.ok(!/^\s*import\b/m.test(w) && !/\bimport\s*\(/.test(w), 'Worker lädt weitere Module');
    // so ausgeführt, wie ihn die Seite benutzt: Abtastrate hin, [links, rechts] zurück, bitgleich (tests/hall.test.mjs)
    const ctx = vm.createContext({ Float32Array, Math, close() { ctx.zu = true; } });
    ctx.postMessage = (daten, uebertragen) => { ctx.antwort = { daten, uebertragen }; };
    vm.runInContext(w, ctx);
    ctx.onmessage({ data: 48000 });
    const { daten, uebertragen } = ctx.antwort, h = createHash('sha256');
    for (const d of daten) h.update(new Uint8Array(d.buffer));
    assert.equal(h.digest('hex'), 'ba341507dc2e45d5cd5c13451af52e0266a4c566c0c6b4e15908557beab439dd');
    assert.deepEqual(uebertragen, daten.map((d) => d.buffer));
    assert.ok(ctx.zu, 'Worker schliesst sich nicht');
  });
  // GitHub Pages (Ticket 09 von .scratch/umbau/): dieselbe Ausgabe unter dem Unterpfad /Prisma/ und unter /
  test('Pages: alle Pfade relativ (Seite, Stil, Manifest), Service Worker und Manifest mit dem Bereich des Ordners', () => {
    const absolut = [...distHtml.matchAll(/\b(?:src|href)="(\/[^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(absolut, [], 'index.html im Build mit absoluten Pfaden');
    assert.deepEqual(stile.flatMap((s) => urls(readFileSync(join(aus, s), 'utf8'))).filter((u) => u.startsWith('/')), []);
    const manifest = JSON.parse(readFileSync(join(aus, 'manifest.webmanifest'), 'utf8'));
    assert.equal(manifest.scope, './');
    assert.equal(manifest.start_url, 'index.html');
    assert.deepEqual(manifest.icons.map((i) => i.src).filter((s) => s.startsWith('/') || /^https?:/.test(s)), []);
    assert.match(quelle, /navigator\.serviceWorker\.register\('sw\.js'/, 'sw.js nicht relativ registriert');
    // sw.js unter /Prisma/ ausgeführt: die Seite und ihre Dateien, nichts ausserhalb des Ordners
    const g = 'https://bonomoalessandro.github.io';
    const unter = vm.createContext({ URL, location: new URL(`${g}/Prisma/sw.js`), addEventListener() {} });
    unter.self = unter;
    vm.runInContext(readFileSync(join(aus, 'sw.js'), 'utf8'), unter);
    const key = (u) => vm.runInContext(`cacheKey(${JSON.stringify(u)})`, unter);
    assert.equal(key(`${g}/Prisma/?noadapt`), `${g}/Prisma/index.html`);
    assert.equal(key(`${g}/Prisma/index.html`), `${g}/Prisma/index.html`);
    assert.equal(key(`${g}/Prisma/${skripte[0]}`), `${g}/Prisma/${skripte[0]}`);
    assert.equal(key(`${g}/Prisma/datenschutz.html`), `${g}/Prisma/datenschutz.html`);
    assert.equal(key(`${g}/index.html`), null);
    assert.equal(key(`${g}/anderes/assets/x-AbCd1234.js`), null);
  });
  test('Pages: Service Worker erst nach load und nach der Enthüllung (src/main.ts, Ereignis prisma-ruhig, Review 04)', () => {
    const kopf = quelle.slice(0, quelle.indexOf('</head>'));
    assert.match(kopf, /Promise\.all\(\['load', 'prisma-ruhig'\]\.map\(/, 'Registrierung wartet nicht auf beide');
    assert.ok(!/addEventListener\('load', \(\) => navigator\.serviceWorker/.test(kopf), 'noch die alte Registrierung bei load');
    const main = readFileSync(join(root, 'src/main.ts'), 'utf8').replace(/^\s*\/\/.*$/gm, '').split(/\r?\n/)
      .map((z) => z.trim()).filter(Boolean);
    assert.deepEqual(main, ["import './seite/schleife.js';", "import { introCalm } from './seite/oberflaeche/ui.js';",
      "introCalm.then(() => dispatchEvent(new Event('prisma-ruhig')));"], 'src/main.ts: nach den Teilen genau das Ereignis');
    const js = readFileSync(join(aus, skripte[0]), 'utf8').replace(/\/\/# sourceMappingURL=\S+\s*$/, '').trimEnd();
    assert.match(js.slice(-160), /\.then\(\(\) => dispatchEvent\(new Event\([`"']prisma-ruhig[`"']\)\)\);?$|\.then\(\(\)=>dispatchEvent\(new Event\([`"']prisma-ruhig[`"']\)\)\);?$/,
      'Ereignis nicht am Ende des Spiels im Build');
  });
  test('Pages: Datenschutzerklärung (PLAN 4.9) im Build und im Speicher, Deutsch und Englisch, lädt nichts', () => {
    assert.ok(readFileSync(join(aus, 'datenschutz.html')).equals(readFileSync(join(root, 'datenschutz.html'))), 'nicht wie die Quelle');
    const text = readFileSync(join(aus, 'datenschutz.html'), 'utf8');
    assert.ok(swFiles.includes('datenschutz.html'), 'datenschutz.html nicht in FILES');
    assert.match(text, /<section id="de" lang="de">/);
    assert.match(text, /<section id="en" lang="en">/);
    assert.ok(!/<script\b/i.test(text), 'Skript in der Datenschutzerklärung');
    // laden darf sie nur das Icon daneben; Adressen draussen nur als Verweis (<a href>)
    const geladen = [...text.matchAll(/<(?!a\b)\w+\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(geladen, ['favicon.svg']);
    assert.deepEqual(text.match(/url\(|@import/g) ?? [], []);
  });
  test('Pages: Workflow nur bei Push auf main und von Hand, Tests, Build, offizielle Actions mit fester Hauptversion', () => {
    const wf = readFileSync(join(root, '.github/workflows/pages.yml'), 'utf8').replaceAll('\r\n', '\n');
    assert.match(wf, /^on:\n {2}push:\n {4}branches: \[main\]\n {2}workflow_dispatch:/m);
    assert.ok(!/pull_request|schedule:/.test(wf), 'weitere Auslöser');
    const uses = [...wf.matchAll(/uses: ([\w/-]+)@(\S+)/g)];
    assert.deepEqual(uses.map((u) => u[1]).sort(), ['actions/checkout', 'actions/configure-pages', 'actions/deploy-pages',
      'actions/setup-node', 'actions/upload-pages-artifact']);
    assert.deepEqual(uses.filter((u) => !/^v\d+$/.test(u[2])).map((u) => u[0]), [], 'Version nicht fest auf eine Hauptversion');
    assert.match(wf, /run: npm ci$/m);
    assert.match(wf, /run: npm run build$/m);
    assert.match(wf, /path: dist$/m);
    // die Tests: nur Namen aus tests/alle.mjs, nicht leise (nur unter Windows)
    const namen = wf.match(/run: node tests\/alle\.mjs ([\w -]+)$/m)?.[1].trim().split(/\s+/) ?? [];
    const alle = [...readFileSync(join(root, 'tests/alle.mjs'), 'utf8').replaceAll('\r\n', '\n').matchAll(/^\s+'?([\w-]+)'?: '[\w.-]+\.mjs',$/gm)].map((m) => m[1]);
    assert.ok(alle.length > 10 && namen.length >= 5, 'keine Tests im Workflow');
    assert.deepEqual(namen.filter((n) => !alle.includes(n)), [], 'unbekannte Tests im Workflow');
    assert.ok(!namen.includes('leise'), 'leise läuft nur unter Windows');
    // wuerfelliste sucht die Commits der Herkunft («Stand …») in der Geschichte: checkout holt sonst nur einen Commit
    if (namen.includes('wuerfelliste')) {
      assert.match(wf, /uses: actions\/checkout@v\d+\n {8}with:\n {10}fetch-depth: 0$/m, 'checkout ohne fetch-depth: 0');
    }
  });
  // Dev-Server (npm run dev): Version eingesetzt, kein Service Worker, vendor/ und backgrounds/ roh
  const { createServer } = await import('vite');
  const dev = await createServer({ root, configFile: join(root, 'vite.config.mjs'), logLevel: 'silent',
    server: { port: 0, hmr: false } });
  await dev.listen();
  const devUrl = dev.resolvedUrls.local[0], holen = async (p) => (await fetch(devUrl + p)).text();
  const devHtml = await holen(''), devSw = await holen('sw.js'), devWorker = await holen('src/hall-worker.ts');
  const devKonfig = await holen('src/seite/konfiguration.ts'), devMain = await holen('src/main.ts');
  const devSpiel = await holen((module('src/seite').find((p) => /^import \{[^}]*\bhallImpulse\b/m.test(readFileSync(join(root, p), 'utf8')))));
  const roh = {};
  for (const f of ['vendor/three-0.147.0/three.min.js', 'backgrounds/skies.js']) {
    roh[f] = Buffer.from(await (await fetch(devUrl + f, { headers: { 'sec-fetch-dest': 'script' } })).arrayBuffer());
  }
  await dev.close();
  test('Dev-Server: Version eingesetzt, PRISMA_DEV vor der Registrierung, sw.js meldet sich nur ab', () => {
    assert.ok(devKonfig.includes(version) && !devKonfig.includes('__APP_VERSION__'), 'APP_VERSION fehlt');
    const flag = devHtml.indexOf('window.PRISMA_DEV = true'), reg = devHtml.indexOf('navigator.serviceWorker.register');
    assert.ok(flag > 0 && reg > flag, 'PRISMA_DEV fehlt oder steht nach der Registrierung');
    assert.match(devHtml, /'serviceWorker' in navigator && !window\.PRISMA_DEV\)/);
    assert.ok(devSw.includes('unregister()') && !devSw.includes('FILES'), 'sw.js im Dev-Server ist nicht der, der sich abmeldet');
  });
  test('Dev-Server: die Module einzeln (src/main.ts von Vite übersetzt), der Worker des Halls aus src/hall-worker.ts', () => {
    assert.match(devHtml, /<script type="module" src="\/?src\/main\.ts"><\/script>/);
    assert.ok(/^import .*seite\//m.test(devMain), 'src/main.ts lädt die Teile nicht');
    assert.ok(/new Worker\(new URL\([^)]*hall-worker\.ts[^)]*\)/.test(devSpiel), 'Pfad des Workers');
    assert.ok(/^import .*hall\.js/m.test(devWorker) && !/: MessageEvent/.test(devWorker), 'Worker nicht übersetzt');
  });
  test('Dev-Server: vendor/ und backgrounds/ Byte für Byte wie die Quelle (ohne Source-Map)', () => {
    for (const [f, b] of Object.entries(roh)) assert.ok(b.equals(readFileSync(join(root, f))), f);
  });
  test('Skyboxen: Register backgrounds/skies.js gültig, Teile vorhanden, Budget eingehalten (tools/sky-schema.mjs)', () => {
    assert.ok(skies.length > 0, 'keine Skybox im Register');
    assert.ok(codeSkies(html).length >= 2, 'Hintergründe aus dem Code (SKY_ENTRIES) nicht gefunden: Format geändert?');
    assert.deepEqual(checkSkies(skies, { root, types: layerTypes(html), boards: boardTypes(html), reserved: codeSkies(html) }), []);
  });
  // Brett je Himmel (Spec .scratch/brett-je-himmel/): Arten im Spielcode, Brett-Angabe im Register
  test('Bretter: Arten im Spielcode gefunden (BOARD_TYPES in index.html), darunter das Steinbrett', () => {
    assert.ok(boardTypes(html).includes('stone'), 'Zeile const BOARD_TYPES = { … }; nicht gefunden oder ohne stone: Format geändert?');
  });
  test('Bretter: die fünf Himmel aus Blender haben eine gültige Brett-Angabe, im Register wie in skybox.json', () => {
    for (const id of ['beach', 'desert', 'forest', 'village', 'volcano']) {
      const sky = skies.find((s) => s.id === id) ?? assert.fail(`Skybox ${id} fehlt im Register`);
      assert.ok(boardTypes(html).includes(sky.board?.type), `${id}: Brett-Angabe fehlt oder Art unbekannt`);
      const author = JSON.parse(readFileSync(join(root, 'tools', 'blender', 'szenen', id, 'skybox.json'), 'utf8'));
      // das Register läuft in einem eigenen Kontext (runCode): über JSON vergleichen, nicht seine Objekte
      assert.deepEqual(JSON.parse(JSON.stringify(sky.board)), author.board,
        `${id}: Brett im Register nicht wie in skybox.json (node tools/blender/pack.mjs --brett ${id})`);
    }
  });
  test('Bretter: die Eishöhle hat vorerst das Steinbrett (PLAN 1.8: eigenes Brett offen)', () => {
    const cave = skies.find((s) => s.id === 'icecave') ?? assert.fail('Skybox icecave fehlt im Register');
    assert.equal(cave.board, undefined, 'icecave hat jetzt ein eigenes Brett: in die Tests der Blender-Himmel aufnehmen');
  });
  test('Bretter: feste Bretter, keiner der fünf Blender-Himmel hat das Steinbrett, Milchstrasse und Sonnensystem schon', () => {
    const arten = ['beach', 'desert', 'forest', 'village', 'volcano'].map((id) => skies.find((s) => s.id === id)?.board?.type);
    for (const art of arten) assert.notEqual(art ?? 'stone', 'stone', `ein Blender-Himmel mit dem Steinbrett: ${arten}`);
    assert.equal(new Set(arten).size, arten.length, `zwei Himmel mit derselben Art: ${arten}`);
    // die Hintergründe aus dem Code haben keine Brett-Angabe (Rückfall Steinbrett)
    assert.deepEqual(codeSkies(html).map((s) => s.id).sort(), ['milky', 'solar']);
    const code = html.match(/^const SKY_ENTRIES = \(\(\) => \{\s*const code = \[([\s\S]*?)\];/m)?.[1];
    assert.ok(code?.includes("id: 'milky'"), 'SKY_ENTRIES: Liste code nicht gefunden, Format geändert?');
    assert.ok(!/\bboard\s*:/.test(code), 'Milchstrasse oder Sonnensystem mit Brett-Angabe');
  });
  test('Bretter: Prüfung lehnt eine unbekannte Art und unbekannte Werte ab', () => {
    const beach = skies.find((s) => s.id === 'beach') ?? assert.fail('Skybox beach fehlt im Register');
    const errorsWith = (board) => checkSkies([{ ...beach, board }], { types: layerTypes(html), boards: boardTypes(html) });
    assert.deepEqual(errorsWith({ type: 'stone' }), []);
    assert.deepEqual(errorsWith(undefined), [], 'ohne Brett-Angabe (Steinbrett)');
    assert.ok(errorsWith({ type: 'treibholz' }).some((e) => /treibholz/.test(e)), 'unbekannte Art');
    assert.ok(errorsWith({ type: 'stone', farbe: [0.8, 0.7, 0.5] }).some((e) => /farbe/.test(e)), 'unbekannter Wert');
    assert.ok(errorsWith({}).some((e) => /board/.test(e)), 'ohne Art');
    assert.ok(errorsWith('stone').some((e) => /board/.test(e)), 'kein Objekt');
  });
  test('Bretter: Prüfung lehnt ungültige Werte des Gezeitenbeckens ab (Farben, Lage der Rinne, fehlende Werte)', () => {
    const beach = skies.find((s) => s.id === 'beach') ?? assert.fail('Skybox beach fehlt im Register');
    assert.equal(beach.board?.type, 'tidePool', 'der Strand hat das Gezeitenbecken');
    const errorsWith = (change) => checkSkies([{ ...beach, board: { ...beach.board, ...change } }],
      { types: layerTypes(html), boards: boardTypes(html) });
    assert.deepEqual(errorsWith({}), []);
    const fehler = (change, wert, was) => assert.ok(errorsWith(change).some((e) => e.includes(`tidePool: ${wert}`)), was);
    fehler({ stone: [[0.82, 0.7, 0.56]] }, 'stone', 'nur eine Farbe');
    fehler({ water: [[0.33, 0.6, 0.58], [1.2, 0.7, 0.64]] }, 'water', 'Kanal über 1 (sRGB)');
    fehler({ rock: [[0.62, 0.46], [0.48, 0.38, 0.38]] }, 'rock', 'Farbe mit zwei Kanälen');
    fehler({ channel: [4.1, 4.7] }, 'channel', 'Rinne im 7×7-Feld');
    fehler({ channel: [4.4, 4.45] }, 'channel', 'Rinne schmaler als 10 cm');
    fehler({ channel: [4.32, 4.88] }, 'channel', 'keine Felslippe mehr');
    fehler({ channel: [4.77, 4.32] }, 'channel', 'innen und aussen vertauscht');
    fehler({ water: undefined }, 'water', 'fehlender Wert');
    fehler({ glanz: 0.5 }, 'Wert glanz unbekannt', 'unbekannter Wert');
  });
  test('Bretter: Wüste mit der Lehmterrasse (clay); die Prüfung lehnt ungültige und fehlende Farben ab', () => {
    const desert = skies.find((s) => s.id === 'desert') ?? assert.fail('Skybox desert fehlt im Register');
    const board = JSON.parse(JSON.stringify(desert.board));
    assert.equal(board.type, 'clay', 'die Wüste hat die Lehmterrasse');
    const errorsWith = (change) => checkSkies([{ ...desert, board: { ...board, ...change } }],
      { types: layerTypes(html), boards: boardTypes(html) });
    assert.deepEqual(errorsWith({}), []);
    assert.ok(errorsWith({ sand: [1.2, 0.8, 0.5] }).some((e) => /sand/.test(e)), 'Farbe über 1 (sRGB)');
    assert.ok(errorsWith({ inlay: [0.9, 0.8] }).some((e) => /inlay/.test(e)), 'Farbe mit zwei Werten');
    assert.ok(errorsWith({ wood: [0.5, -0.1, 0.3] }).some((e) => /wood/.test(e)), 'Farbe unter 0');
    assert.ok(errorsWith({ plaster: [0.83, 0.6, 0.42] }).some((e) => /plaster/.test(e)), 'Putz ohne zwei Töne');
    assert.ok(errorsWith({ brick: [board.brick[0], board.brick[1], board.brick[0]] }).some((e) => /brick/.test(e)),
      'Ziegel mit drei Tönen');
    assert.ok(errorsWith({ gully: undefined }).some((e) => /gully/.test(e)), 'fehlende Farbe');
    assert.ok(errorsWith({ dach: [0.8, 0.7, 0.5] }).some((e) => /dach/.test(e)), 'unbekannter Wert');
  });
  test('Bretter: Dorf mit dem Hochbeet (raisedBed); die Prüfung lehnt ungültige und fehlende Farben ab', () => {
    const village = skies.find((s) => s.id === 'village') ?? assert.fail('Skybox village fehlt im Register');
    const board = JSON.parse(JSON.stringify(village.board));
    assert.equal(board.type, 'raisedBed', 'das Dorf hat das Hochbeet');
    const errorsWith = (change) => checkSkies([{ ...village, board: { ...board, ...change } }],
      { types: layerTypes(html), boards: boardTypes(html) });
    assert.deepEqual(errorsWith({}), []);
    assert.ok(errorsWith({ cord: [1.2, 0.8, 0.7] }).some((e) => /cord/.test(e)), 'Farbe über 1 (sRGB)');
    assert.ok(errorsWith({ pebble: [0.7, 0.6] }).some((e) => /pebble/.test(e)), 'Farbe mit zwei Werten');
    assert.ok(errorsWith({ firefly: [0.9, -0.1, 0.6] }).some((e) => /firefly/.test(e)), 'Farbe unter 0');
    assert.ok(errorsWith({ soil: [0.17, 0.12, 0.085] }).some((e) => /soil/.test(e)), 'Erde ohne zwei Töne');
    assert.ok(errorsWith({ larch: [board.larch[0], board.larch[1], board.larch[0]] }).some((e) => /larch/.test(e)),
      'Bohlen mit drei Tönen');
    assert.ok(errorsWith({ sprout: undefined }).some((e) => /sprout/.test(e)), 'fehlende Farbe');
    assert.ok(errorsWith({ tomate: [0.8, 0.2, 0.1] }).some((e) => /tomate/.test(e)), 'unbekannter Wert');
    assert.ok(errorsWith({ moonRim: undefined }).some((e) => /raisedBed: moonRim /.test(e)), 'Mondkante fehlt');
    assert.ok(errorsWith({ grass: [0.06, 0.15, 0.13] }).some((e) => /raisedBed: grass /.test(e)), 'Wiese ohne zwei Töne');
    assert.ok(errorsWith({ daisy: undefined }).some((e) => /raisedBed: daisy /.test(e)), 'Gänseblümchen fehlen');
    assert.ok(errorsWith({ moon: [0.3, 0.36] }).some((e) => /raisedBed: moon /.test(e)), 'Mondlicht mit zwei Werten');
  });
  test('Bretter: Bergwald mit dem Moospolster (moss); die Prüfung lehnt ungültige und fehlende Farben ab', () => {
    const forest = skies.find((s) => s.id === 'forest') ?? assert.fail('Skybox forest fehlt im Register');
    const board = JSON.parse(JSON.stringify(forest.board));
    assert.equal(board.type, 'moss', 'der Bergwald hat das Moospolster');
    const errorsWith = (change) => checkSkies([{ ...forest, board: { ...board, ...change } }],
      { types: layerTypes(html), boards: boardTypes(html) });
    assert.deepEqual(errorsWith({}), []);
    assert.ok(errorsWith({ glow: [1.2, 0.8, 0.6] }).some((e) => /glow/.test(e)), 'Farbe über 1 (sRGB)');
    assert.ok(errorsWith({ cap: [0.8, 0.85] }).some((e) => /cap/.test(e)), 'Farbe mit zwei Werten');
    assert.ok(errorsWith({ pebble: [0.4, -0.1, 0.4] }).some((e) => /pebble/.test(e)), 'Farbe unter 0');
    assert.ok(errorsWith({ moss: [0.24, 0.36, 0.17] }).some((e) => /moss: moss/.test(e)), 'Moos ohne zwei Töne');
    assert.ok(errorsWith({ fern: [board.fern[0], board.fern[1], board.fern[0]] }).some((e) => /fern/.test(e)),
      'Farn mit drei Tönen');
    assert.ok(errorsWith({ flower: undefined }).some((e) => /flower/.test(e)), 'fehlende Farbe');
    assert.ok(errorsWith({ pilz: [0.8, 0.7, 0.5] }).some((e) => /pilz/.test(e)), 'unbekannter Wert');
    assert.ok(errorsWith({ moonRim: undefined }).some((e) => /moss: moonRim /.test(e)), 'Mondkante fehlt');
    assert.ok(errorsWith({ moon: [0.3, 0.36] }).some((e) => /moss: moon /.test(e)), 'Mondlicht mit zwei Werten');
  });
  test('Bretter: Moospolster und Hochbeet liegen im Mondlicht aus der Richtung des Monds (light.dir als lightDir)', () => {
    // Das Spiel gibt der Brett-Angabe light.dir des Himmels mit (SKY_ENTRIES), boardMoonlight verlangt es
    assert.match(html, /lightDir: m\.light\.dir/, 'SKY_ENTRIES gibt light.dir als lightDir weiter');
    assert.match(html, /if \(!v\.lightDir\) throw/, 'boardMoonlight verlangt die Richtung');
    for (const [id, type] of [['forest', 'moss'], ['village', 'raisedBed']]) {
      const s = skies.find((x) => x.id === id) ?? assert.fail(`Skybox ${id} fehlt im Register`);
      assert.equal(s.board.type, type);
      assert.ok(Array.isArray(s.light?.dir) && s.light.dir.length === 3 && s.light.dir.every(Number.isFinite),
        `${id}: light.dir fehlt`);
      assert.ok(s.light.dir[1] > 0, `${id}: der Mond steht über dem Horizont`);
    }
  });
  test('Bretter: Vulkan mit den Basaltsäulen (basalt); die Prüfung lehnt ungültige und fehlende Farben ab', () => {
    const volcano = skies.find((s) => s.id === 'volcano') ?? assert.fail('Skybox volcano fehlt im Register');
    const board = JSON.parse(JSON.stringify(volcano.board));
    assert.equal(board.type, 'basalt', 'der Vulkan hat die Basaltsäulen');
    const errorsWith = (change) => checkSkies([{ ...volcano, board: { ...board, ...change } }],
      { types: layerTypes(html), boards: boardTypes(html) });
    assert.deepEqual(errorsWith({}), []);
    const fehler = (change, wert, was) => assert.ok(errorsWith(change).some((e) => e.includes(`basalt: ${wert}`)), was);
    fehler({ glow: [1.4, 0.665, 0.349] }, 'glow', 'Glut über 1 (sRGB)');
    fehler({ joint: [0.035, -0.01, 0.03] }, 'joint', 'Farbe unter 0');
    fehler({ line: [0.63, 0.62] }, 'line', 'Farbe mit zwei Werten');
    fehler({ basalt: [0.2, 0.19, 0.18] }, 'basalt', 'Säulen des Felds ohne zwei Töne');
    fehler({ column: [board.column[0], board.column[1], board.column[0]] }, 'column', 'Säulen mit drei Tönen');
    fehler({ rise: undefined }, 'rise', 'fehlende Farbe');
    fehler({ lava: [1, 0.4, 0.1] }, 'Wert lava unbekannt', 'unbekannter Wert');
  });
  test('Version: APP_VERSION nur in package.json (appVersion), der Build setzt sie im Spiel (src/seite/konfiguration.ts) und in sw.js ein (Messwerkzeug, .scratch/leistung/ Ticket 01)', () => {
    assert.ok(typeof version === 'string' && version.length > 0, 'appVersion in package.json fehlt');
    assert.equal(html.split('__APP_VERSION__').length - 1, 1, 'Platzhalter im Spiel nicht genau einmal');
    assert.match(readFileSync(join(root, 'src/seite/konfiguration.ts'), 'utf8'), /^const APP_VERSION = '__APP_VERSION__';$/m,
      'Platzhalter in src/seite/konfiguration.ts (Quelle) fehlt');
    assert.match(readFileSync(join(root, 'sw.js'), 'utf8'), /^const APP_VERSION = '__APP_VERSION__';$/m, 'Platzhalter in sw.js (Quelle) fehlt');
    assert.ok(readFileSync(join(aus, skripte[0]), 'utf8').includes(version), 'Version fehlt im gebauten Spiel');
    assert.equal(vm.runInContext('APP_VERSION', sw), version);
  });
  test('Skyboxen: sw.js nennt den Stand des Registers (pack.mjs; ein neues Register löst so in jedem Browser ein Update aus)', () => {
    const registry = readFileSync(join(root, 'backgrounds', 'skies.js'));
    assert.equal(vm.runInContext('SKIES', sw), createHash('sha256').update(registry).digest('hex').slice(0, 8));
  });
  test('Skyboxen: sw.js speichert jeden Teil (vorab oder beim ersten Gebrauch)', () => {
    for (const s of skies) for (const p of s.parts) {
      assert.ok((p.precache ? swFiles : swLazy).includes(`backgrounds/${p.file}`), `${p.file} fehlt in sw.js`);
    }
  });
  test('Skyboxen: nichts Verwaistes in backgrounds/ (alte Stände räumt pack.mjs weg)', () => {
    assert.deepEqual(orphans(root, skies), []);
  });
  test('Skyboxen: Wasser am Strand kennt die nahen Felsen (waterSurface.rocks)', () => {
    const beach = skies.find((s) => s.id === 'beach') ?? assert.fail('Skybox beach fehlt im Register');
    const water = beach.layers.find((l) => l.type === 'waterSurface') ?? assert.fail('beach ohne Ebene waterSurface');
    assert.equal(water.rocks?.data, beach.layers.find((l) => l.type === 'bakedMesh')?.data, 'Wasser am Fels: Daten der Felsen');
    // alle Ebenen des Strands (die Pinsel-Einstellung verlangt ihre Ebene mit brush), nur das Wasser geändert
    const errorsWith = (change) => checkSkies([{ ...beach, layers: beach.layers.map((l) => (l === water ? { ...water, ...change } : l)) }], { types: layerTypes(html), boards: boardTypes(html) });
    assert.deepEqual(errorsWith({}), []);
    assert.deepEqual(errorsWith({ rocks: undefined }), [], 'Wasser am Fels ist freiwillig');
    assert.ok(errorsWith({ rocks: { ...water.rocks, heights: [] } }).some((e) => /rocks/.test(e)), 'ohne Höhen');
    assert.ok(errorsWith({ rocks: { ...water.rocks, reach: 0 } }).some((e) => /rocks/.test(e)), 'ohne Reichweite');
    assert.ok(errorsWith({ calm: true }).some((e) => /rocks nur ohne calm/.test(e)), 'ruhiges Wasser mit Felsen');
    assert.ok(checkSkies([{ ...beach, layers: beach.layers.map((l) => (l === water ? { ...water, rocks: { ...water.rocks, data: 'fehlt' } } : l)) }], { root, types: layerTypes(html) })
      .some((e) => /rocks\.data/.test(e)), 'Daten fehlen in base');
  });
  test('Skyboxen: Ebenen des Vulkans – Prüfung lehnt grelle Lava, zu breiten Rand, fehlende Blasen und falsche Bereiche ab', () => {
    const volcano = skies.find((s) => s.id === 'volcano');
    assert.ok(volcano, 'Skybox volcano fehlt im Register');
    const pool = volcano.layers.find((l) => l.type === 'lavaPool') ?? assert.fail('volcano ohne Ebene lavaPool');
    assert.ok(volcano.layers.some((l) => l.type === 'bakedMesh'), 'volcano ohne Felsbrocken (bakedMesh)');
    const errorsWith = (change) => checkSkies([{ ...volcano, layers: [{ ...pool, ...change }] }], { types: layerTypes(html), boards: boardTypes(html) });
    assert.deepEqual(errorsWith({}), []);
    assert.ok(errorsWith({ heat: [[1.2, 0.8, 0.2], pool.heat[1], pool.heat[2]] }).some((e) => /heat/.test(e)), 'Bloom See');
    assert.ok(errorsWith({ spatter: { ...pool.spatter, color: [1.0, 0.9, 0.5] } }).some((e) => /spatter/.test(e)), 'Bloom Spritzer');
    assert.ok(errorsWith({ fade: pool.radius }).some((e) => /fade/.test(e)), 'Rand');
    assert.ok(errorsWith({ bursts: undefined }).some((e) => /bursts/.test(e)), 'Blasen');
    assert.ok(errorsWith({ plates: { ...pool.plates, crack: 0.7 } }).some((e) => /plates/.test(e)), 'Risse');
    assert.ok(errorsWith({ bursts: { ...pool.bursts, ring: [20, 10] } }).some((e) => /bursts/.test(e)), 'Blasenring');
    // Lava am Fels: die Felsbrocken aus bakedMesh, Stau, Saum und wegtreibende Glut innerhalb der Karte, Widerschein bis 1
    assert.equal(pool.shore?.data, volcano.layers.find((l) => l.type === 'bakedMesh').data, 'Lava am Fels: Daten der Felsbrocken');
    assert.deepEqual(errorsWith({ shore: undefined }), [], 'Lava am Fels ist freiwillig');
    assert.ok(errorsWith({ shore: { ...pool.shore, seam: [1.0, 0.4] } }).some((e) => /shore/.test(e)), 'Saum vertauscht');
    assert.ok(errorsWith({ shore: { ...pool.shore, well: [0.1, pool.shore.reach] } }).some((e) => /shore/.test(e)), 'Glut über die Karte hinaus');
    assert.ok(errorsWith({ shore: { ...pool.shore, jam: [pool.shore.jam[0], pool.shore.reach] } }).some((e) => /shore/.test(e)), 'Stau über die Karte hinaus');
    assert.ok(errorsWith({ shore: { ...pool.shore, under: 1.5 } }).some((e) => /shore/.test(e)), 'Widerschein über 1');
    assert.ok(checkSkies([{ ...volcano, layers: [{ ...pool, shore: { ...pool.shore, data: 'fehlt' } }] }], { root, types: layerTypes(html) })
      .some((e) => /shore\.data/.test(e)), 'Daten fehlen in base');
    // Sterne erst über dem Kraterrand (die obere Wand liegt weiter weg als die Sterne)
    assert.ok(volcano.sky.starsFrom > 0 && volcano.sky.starsAboveHorizon, 'volcano: Sterne ab einer Höhe über dem Rand');
    const skyErrors = (sky) => checkSkies([{ ...volcano, sky: { ...volcano.sky, ...sky } }], { types: layerTypes(html) });
    assert.ok(skyErrors({ starsFrom: 75 }).some((e) => /starsFrom/.test(e)), 'starsFrom zu hoch');
    assert.ok(skyErrors({ starsAboveHorizon: false }).some((e) => /starsFrom/.test(e)), 'starsFrom ohne starsAboveHorizon');
  });
  test('Skyboxen: Feuernester des Vulkans – das Spiel zeichnet die Flammen (fireNests), die Prüfung lehnt grelle Farben, falsche Stufen und Deckung ab', () => {
    const volcano = skies.find((s) => s.id === 'volcano') ?? assert.fail('Skybox volcano fehlt im Register');
    const fire = volcano.layers.find((l) => l.type === 'fireNests') ?? assert.fail('volcano ohne Ebene fireNests');
    const others = volcano.layers.filter((l) => l !== fire);
    const errorsWith = (change) => checkSkies([{ ...volcano, layers: [...others, { ...fire, ...change }] }],
      { types: layerTypes(html), boards: boardTypes(html) });
    assert.deepEqual(errorsWith({}), []);
    assert.ok(errorsWith({ core: [1.2, 0.9, 0.5] }).some((e) => /core/.test(e)), 'Bloom Kern');
    assert.ok(errorsWith({ bands: [0.25, 0.55] }).some((e) => /bands/.test(e)), 'Stufen vertauscht');
    assert.ok(errorsWith({ cover: 1.5 }).some((e) => /cover/.test(e)), 'Deckung über 1');
    assert.ok(errorsWith({ data: undefined }).some((e) => /data/.test(e)), 'ohne Daten');
  });
  test('Skyboxen: Strand – die Kamera hält vor den Palmen (camera.stops), die Felsen gehen am Rand ins Panorama über (bakedMesh ground [0, 0])', () => {
    const beach = skies.find((s) => s.id === 'beach') ?? assert.fail('Skybox beach fehlt im Register');
    assert.ok(beach.camera?.stops?.some(([dx, dz, weit]) => dx === 0 && dz < 0 && weit > 9 && weit < 15),
      'beach: Halt zum Land hin (−z), vor den Palmen');
    const rocks = beach.layers.find((l) => l.type === 'bakedMesh') ?? assert.fail('beach ohne nahe Felsen (bakedMesh)');
    assert.deepEqual([...rocks.ground ?? []], [0, 0], 'Felsen: Farbe des Panoramas genau an der Stelle');
    const errorsWith = (change) => checkSkies([{ ...beach, ...change }], { types: layerTypes(html), boards: boardTypes(html) });
    assert.deepEqual(errorsWith({}), []);
    assert.ok(errorsWith({ camera: { stops: [[0, 0, 13]] } }).some((e) => /camera/.test(e)), 'Richtung 0');
    assert.ok(errorsWith({ camera: { stops: [[0, -1, -2]] } }).some((e) => /camera/.test(e)), 'weit nicht positiv');
    assert.ok(errorsWith({ camera: { stops: [] } }).some((e) => /camera/.test(e)), 'keine Grenze');
    assert.ok(errorsWith({ camera: { halt: 13 } }).some((e) => /camera/.test(e)), 'unbekanntes Feld');
    assert.deepEqual(errorsWith({ camera: { top: 34 } }), [], 'nur eine Decke');
    assert.deepEqual(errorsWith({ camera: { stops: [[0, -1, 13]], top: 34 } }), [], 'Grenze und Decke');
    assert.ok(errorsWith({ camera: { top: 0 } }).some((e) => /camera/.test(e)), 'Decke nicht positiv');
    assert.ok(errorsWith({ camera: {} }).some((e) => /camera/.test(e)), 'weder Grenze noch Decke');
  });
  test('Skyboxen: Eishöhle – die Kamera bleibt unter dem Gewölbe (camera.top)', () => {
    const cave = skies.find((s) => s.id === 'icecave') ?? assert.fail('Skybox icecave fehlt im Register');
    // Decke über dem Brett 38 m über der Platte (szene.py WATER + H_CAVE), Beulen bis gut 2 m tiefer; zur Wand hin senkt
    // sich das Gewölbe: Mit 32 stiess die Kamera am Handy im Würfel 36 m von der Mitte hinein, mit 28 bleiben mindestens
    // 2,6 m (gemessen am Netz entlang der ganzen Bahn: kamera_abstand() in szenen/icecave/szene.py)
    assert.ok(cave.camera?.top > 20 && cave.camera.top <= 28, `icecave: Kamera unter dem Gewölbe (top ${cave.camera?.top})`);
  });
  test('Skyboxen: Eishöhle – ruhiges Wasser des Spiels (waterSurface calm), damit die Spiegelung zur Kamera passt', () => {
    const cave = skies.find((s) => s.id === 'icecave') ?? assert.fail('Skybox icecave fehlt im Register');
    const water = cave.layers.find((l) => l.type === 'waterSurface') ?? assert.fail('icecave ohne waterSurface');
    assert.equal(water.calm, true, 'icecave: Wasser ruhig (calm)');
    assert.ok(water.ripple > 0 && water.ripple < 1, `icecave: Kräuselung schwächer als am Strand (ripple ${water.ripple})`);
    assert.deepEqual([...water.sun], [0, 0, 0], 'icecave: kein Glitzern zur Sonne (sie steht draussen)');
    const errorsWith = (change) => checkSkies([{ ...cave, layers: [{ ...water, ...change }] }],
      { types: layerTypes(html), boards: boardTypes(html) });
    assert.deepEqual(errorsWith({}), []);
    assert.ok(errorsWith({ calm: 'ja' }).some((e) => /calm/.test(e)), 'calm kein Wahrheitswert');
    assert.ok(errorsWith({ ripple: 1.5 }).some((e) => /ripple/.test(e)), 'ripple über 1');
    assert.ok(errorsWith({ calm: undefined }).some((e) => /ripple/.test(e)), 'ripple ohne calm');
    // der Shader kennt den ruhigen Modus: ohne Dünung, Auflaufen und Schaum – nur in den Blöcken für CALM, der Strand
    // (ohne CALM) rechnet wie zuvor
    const src = html.match(/function\* waterSurface\([\s\S]*?\n\}\r?\n/)?.[0] ?? assert.fail('waterSurface nicht gefunden');
    assert.match(src, /opt\.calm \? \{ CALM: '' \}/, 'Kennzeichen CALM aus opt.calm');
    const calmBlocks = [...src.matchAll(/#ifdef CALM([\s\S]*?)#(?:else|endif)/g)].map((m) => m[1]).join('\n');
    const outside = src.replace(/#ifdef CALM[\s\S]*?#(?:else|endif)/g, '');
    for (const what of ['s = vec2(0.0);', 'wp.y = LEVEL;', 'float thick = bedD;', 'discard;', 'breaking = 0.0;',
      'dens = 0.0;', 'lace = 0.0;', 'swell = 0.0;', 'const float WIND']) {
      assert.ok(calmBlocks.includes(what), `ruhiges Wasser: ${what} fehlt in den Blöcken für CALM`);
    }
    for (const what of ['s = vec2(0.0);', 'breaking = 0.0;', 'dens = 0.0;', 'lace = 0.0;', 'swell = 0.0;']) {
      assert.ok(!outside.includes(what), `${what} wirkt ausserhalb von CALM (auch am Strand)`);
    }
  });
  test('Kamera: Halt vor dem Land (cameraStop) rückt nur heran, wo sie über die Grenze käme', () => {
    const src = html.match(/function cameraStop\([\s\S]*?\n\}\r?\n/)?.[0] ?? assert.fail('function cameraStop nicht gefunden');
    const cameraStop = new Function(`${src}; return cameraStop;`)();
    const t = { x: 0, z: 0.35 }, dir = (theta, phi) => ({ x: Math.sin(phi) * Math.sin(theta), z: Math.sin(phi) * Math.cos(theta) });
    const stops = [[0, -1, 13]];
    assert.equal(cameraStop(stops, t, dir(0, 1.4), 30), 1, 'zum Meer hin frei');
    assert.equal(cameraStop(undefined, t, dir(Math.PI, 1.4), 30), 1, 'ohne Grenzen frei');
    const d = dir(Math.PI, 1.4), k = cameraStop(stops, t, d, 30);
    assert.ok(Math.abs(-(t.z + d.z * 30 * k) - 13) < 1e-9, `zum Land hin genau an der Grenze (k ${k})`);
    assert.equal(cameraStop(stops, t, d, 10), 1, 'nah genug: frei');
    const s = dir(-Math.PI / 2, 1.4), zwei = cameraStop([[0, -1, 13], [-1, 0, 5]], t, s, 30);
    assert.ok(Math.abs(-(s.x * 30 * zwei) - 5) < 1e-9, `mehrere Grenzen: die engste (k ${zwei})`);
    // Decke (camera.top): steil von oben rückt die Kamera heran, bis sie auf der Höhe top steht
    const up = (theta, phi) => ({ ...dir(theta, phi), y: Math.cos(phi) }), ty = { ...t, y: 4.2 };
    const steil = up(0, 0.22), kt = cameraStop(undefined, ty, steil, 45, 34);
    assert.ok(Math.abs(ty.y + steil.y * 45 * kt - 34) < 1e-9, `Decke: genau auf ihrer Höhe (k ${kt})`);
    assert.equal(cameraStop(undefined, ty, steil, 20, 34), 1, 'Decke: tief genug, frei');
    assert.equal(cameraStop(undefined, ty, { x: 0, y: 0, z: 1 }, 45, 34), 1, 'Decke: waagrecht nie');
    const beide = cameraStop(stops, ty, up(Math.PI, 1.4), 30, 34);
    assert.equal(beide, cameraStop(stops, t, d, 30), 'Decke und Grenze: die engere (hier die Grenze)');
    // beide greifen, die Decke ist enger: steiler zum Land hin, weit weg, tiefe Decke
    const schraeg = up(Math.PI, 0.6), nurDecke = cameraStop(undefined, ty, schraeg, 45, 20);
    const nurGrenze = cameraStop(stops, ty, schraeg, 45), beideEng = cameraStop(stops, ty, schraeg, 45, 20);
    assert.ok(nurDecke < 1 && nurGrenze < 1, `beide greifen (Decke ${nurDecke}, Grenze ${nurGrenze})`);
    assert.ok(beideEng === nurDecke && beideEng < nurGrenze, `Decke und Grenze: die engere (hier die Decke, k ${beideEng})`);
  });
  test('Kamera: updateCamera gibt die Decke der Skybox (camera.top) an cameraStop weiter', () => {
    assert.match(html, /cameraStop\(e\.camera\.stops, cameraRig\.target, _stopDir, r, e\.camera\.top\)/,
      'Aufruf von cameraStop in updateCamera ohne e.camera.top');
  });
  test('Skyboxen: index.html lädt Hintergründe nur über das Register', () => {
    const named = [...html.matchAll(/["'`](backgrounds\/[^"'`$]*)["'`]/g)].map(m => m[1]);
    assert.deepEqual(named.filter(f => f !== 'backgrounds/skies.js'), []);
  });
}

console.log('Fische');
{
  // Schwarmsimulation aus index.html (ohne three.js) mit der echten Wasserkarte jeder Skybox, die Fische hat
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const fn = (name) => html.match(new RegExp(`^function ${name}\\([\\s\\S]*?^\\}`, 'm'))[0];
  const { fishField, createFishSim } = new Function(['mulberry32', 'fishField', 'createFishSim'].map(fn).join('\n')
    + '\nreturn { fishField, createFishSim };')();
  const { PLATE } = new Function(['GRID', 'CELL', 'BOARD', 'PLATE'].map((k) => html.match(new RegExp(`^const ${k} = [^;]+;`, 'm'))[0])
    .join('\n') + '\nreturn { PLATE };')();
  // PNG (8 Bit, ohne Interlace) zu Bytes je Pixel – wie das Spiel die Karte über ein Canvas liest
  const readPng = (buf) => {
    let p = 8, w, h, ch, idat = [];
    while (p < buf.length) {
      const len = buf.readUInt32BE(p), type = buf.toString('latin1', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
      if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ch = { 0: 1, 2: 3, 4: 2, 6: 4 }[d[9]]; assert.ok(d[8] === 8 && !d[12], 'nur 8 Bit ohne Interlace'); }
      if (type === 'IDAT') idat.push(d);
      p += 12 + len;
    }
    const raw = inflateSync(Buffer.concat(idat)), st = w * ch, out = new Uint8Array(w * h * ch);
    for (let y = 0; y < h; y++) {
      const f = raw[y * (st + 1)];
      for (let x = 0; x < st; x++) {
        const a = x >= ch ? out[y * st + x - ch] : 0, b = y ? out[(y - 1) * st + x] : 0, c = x >= ch && y ? out[(y - 1) * st + x - ch] : 0;
        let v = raw[y * (st + 1) + 1 + x];
        if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
        else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
        out[y * st + x] = v & 255;
      }
    }
    return { w, h, ch, px: out };
  };
  for (const sky of loadSkies(root)) for (const layer of (sky.layers ?? []).filter((l) => l.type === 'fishSchools')) {
    const base = sky.parts.find((p) => p.role === 'base');
    const w = runCode(readFileSync(join(root, 'backgrounds', base.file), 'utf8'), base.file).PRISMA_SKY_PARTS[`${sky.id}/base`].data[layer.data];
    const img = readPng(Buffer.from(w.map.split(',')[1], 'base64')), m = img.w * img.h, [d0, d1] = w.depthRange;
    const depth = new Float32Array(m), rock = new Float32Array(m);
    for (let i = 0; i < m; i++) {
      depth[i] = d0 + ((d1 - d0) * (img.px[i * img.ch] * 256 + img.px[i * img.ch + 1])) / 65535;
      rock[i] = img.px[i * img.ch + 2] / 255;
    }
    // Wasser an nahen Felsen (waterSurface.rocks): die Karte mit dem Sand unter ihnen, mit den echten Karten und Felsen
    const water = sky.layers.find((l) => l.type === 'waterSurface' && l.rocks);
    if (water) test(`Wasser am Fels (${sky.id}): Sand statt Fels um nahe Felsen, abgeschirmt dahinter, sonst dieselbe Karte`, () => {
      const all = runCode(readFileSync(join(root, 'backgrounds', base.file), 'utf8'), base.file).PRISMA_SKY_PARTS[`${sky.id}/base`].data;
      const rgba = ({ w: n, px, ch }) => ({ width: n, px: Uint8Array.from({ length: n * n * 4 }, (_, i) => (i % 4 === 3 ? 255 : px[(i >> 2) * ch + (i % 4)])) });
      const map = rgba(img), shore = rgba(readPng(Buffer.from(w.shore.split(',')[1], 'base64')));
      const set = all[water.rocks.data], bytes = (s) => Uint8Array.from(Buffer.from(s, 'base64')).buffer;
      const rocks = { pos: Float32Array.from(new Int16Array(bytes(set.pos16)), (v) => v / set.scale),
        idx: set.idx16 ? new Uint16Array(bytes(set.idx16)) : new Uint32Array(bytes(set.idx32)) };
      const gen = new Function('imagePixels', `${html.match(/^function\* sandAtRocks\([\s\S]*?^\}/m)[0]}\nreturn sandAtRocks;`)((i) => i.px)(w, map, shore, rocks);
      let r = gen.next();
      while (!r.done) r = gen.next();
      const { data, n } = r.value, cell = (2 * w.extent) / n;
      assert.equal(n, img.w);
      const out = (o) => 4 * ((n - 1 - ((o / n) | 0)) * n + (o % n)); // Zeile 0 der Ausgabe bei z = +extent
      const high = (px, k) => -(d0 + ((d1 - d0) * (px[k] * 256 + px[k + 1])) / 65535);
      let changed = 0, step = 0;
      for (let o = 0; o < n * n; o++) {
        const near = shore.px[4 * o + 2] > 127, k = out(o);
        if (!near) {
          assert.deepEqual([...data.subarray(k, k + 4)], [map.px[4 * o], map.px[4 * o + 1], map.px[4 * o + 2], 0], `Zelle ${o} ohne nahe Felsen verändert`);
          continue;
        }
        assert.equal(data[k + 2], 0, `Zelle ${o} bei nahen Felsen gilt noch als Fels`);
        if (data[k] !== map.px[4 * o] || data[k + 1] !== map.px[4 * o + 1]) changed++;
        if ((o % n) + 1 < n && shore.px[4 * (o + 1) + 2] > 127) step = Math.max(step, Math.abs(high(data, k) - high(data, k + 4)));
      }
      assert.ok(changed > 300, `nur ${changed} Zellen mit neuer Höhe`);
      assert.ok(step < 0.5, `Stufe von ${step.toFixed(2)} m im Sand (Fels noch darin?)`);
      // die Stelle aus bilder/Strand.png: Sand neben dem Brocken, der in der Karte Fels hiess
      const at = (x, z) => Math.floor((z + w.extent) / cell) * n + Math.floor((x + w.extent) / cell);
      const spot = at(-11.9, -10.5), sand = high(data, out(spot));
      assert.ok(map.px[4 * spot + 2] > 127, 'in der Karte Fels');
      assert.ok(sand > 0.05 && sand < 0.35, `Sand ${sand.toFixed(2)} m über dem Wasser`);
      let lee = 0;
      for (let o = 0; o < n * n; o++) lee = Math.max(lee, data[out(o) + 3]);
      assert.ok(lee > 128, `hinter Felsen höchstens ${lee} / 255 abgeschirmt`);
    });
    const field = fishField(depth, rock, img.w, w.extent, layer.minDepth);
    // wie fishSchools in index.html
    const newSim = (f = field) => { const s = createFishSim({ ...layer, keepOut: PLATE / 2 + 0.3 }); s.setField(f); return s; };
    const all = (sim, t) => {
      const a = sim.advance(t), o = new Float64Array(10);
      return Array.from({ length: sim.count }, (_, k) => [...sim.sample(k, a, o)]);
    };
    test(`Fische (${sky.id}): zwei Minuten nie flacher als minDepth, nie unter dem Brett`, () => {
      const sim = newSim();
      let shallowest = Infinity, under = 0;
      for (let t = 0; t <= 120; t += 1 / 15) {
        for (const [x, z] of all(sim, t)) {
          shallowest = Math.min(shallowest, field.depth(x, z));
          if (Math.abs(x) < PLATE / 2 && Math.abs(z) < PLATE / 2) under++;
        }
      }
      // Toleranz: depth liest bilinear, das Abstandsfeld je Zelle
      assert.ok(shallowest >= layer.minDepth - 0.05, `flachste Stelle ${shallowest.toFixed(2)} m`);
      assert.equal(under, 0, 'Fische unter dem Brett');
    });
    test(`Fische (${sky.id}): Ergebnis hängt nur von t ab (?t= bleibt pixelgleich)`, () => {
      const a = newSim(), b = newSim(), fresh = all(a, 47.3);
      assert.deepEqual(all(b, 47.3), fresh);
      all(b, 60); // Zeit zurück: neu begonnen
      assert.deepEqual(all(b, 47.3), fresh);
      // beim Aufbau vorweggenommen (warm, in Häppchen): dasselbe erste Bild
      const c = newSim();
      for (const _ of c.warm(47.3));
      assert.deepEqual(all(c, 47.3), fresh);
    });
    test(`Fische (${sky.id}): nach einer Pause vom letzten Stand weiter, wenige Schritte je Bild (Ticket 09)`, () => {
      let n = 0;
      const counted = { sdf: (x, z) => { n++; return field.sdf(x, z); }, depth: field.depth };
      const sim = newSim(counted);
      for (const _ of sim.warm(10));
      const before = all(sim, 10);
      n = 0;
      sim.advance(10 + 1 / 30);
      const one = n;
      n = 0;
      const after = all(sim, 70); // eine Minute ausgeblendet
      assert.ok(n <= 10 * one, `${n} Abfragen nach der Pause, ${one} für einen Schritt`);
      // weiter vom letzten Stand: kein Fisch springt
      const jump = Math.max(...after.map((f, k) => Math.hypot(f[0] - before[k][0], f[1] - before[k][1])));
      assert.ok(jump < 2, `Sprung ${jump.toFixed(2)} m`);
    });
    test(`Fische (${sky.id}): erstes Bild etwas vor dem Ende von warm: kein Neubeginn`, () => {
      // warm nach der Uhr, das erste Bild nach dem Zeitstempel des Bilds (Ticket 17), der bis zu einem Bild früher liegt
      let n = 0;
      const counted = { sdf: (x, z) => { n++; return field.sdf(x, z); }, depth: field.depth };
      const sim = newSim(counted);
      for (const _ of sim.warm(10));
      n = 0;
      assert.equal(sim.advance(10 - 0.05), 0);
      assert.equal(n, 0, `${n} Abfragen: neu eingeschwommen`);
    });
    test(`Fische (${sky.id}): Abstandsfeld in Häppchen gleich wie in einem Stück`, () => {
      const steps = fishField(depth, rock, img.w, w.extent, layer.minDepth, true);
      let r, yields = 0;
      while (!(r = steps.next()).done) yields++;
      assert.ok(yields >= img.w, `${yields} Häppchen`);
      for (const [x, z] of [[0, 0], [7.3, -4.1], [-12.5, 9.9], [20, 3]]) {
        assert.equal(r.value.sdf(x, z), field.sdf(x, z));
        assert.equal(r.value.depth(x, z), field.depth(x, z));
      }
    });
    test(`Fische (${sky.id}): erstes Bild rechnet gleich viel, egal wie spät der Strand gewählt wird`, () => {
      // vorher wurde ab Sekunde 0 nachgerechnet: nach 2 Minuten 3600 Schritte in einem Bild
      const cost = (t) => {
        let n = 0;
        const counted = { sdf: (x, z) => { n++; return field.sdf(x, z); }, depth: field.depth };
        newSim(counted).advance(t);
        return n;
      };
      assert.ok(cost(119) <= 1.5 * cost(6), `${cost(119)} statt etwa ${cost(6)} Abfragen`);
    });
  }
}

console.log(`\n${passed} Tests bestanden${process.exitCode ? ', es gibt Fehler' : ''}.`);
