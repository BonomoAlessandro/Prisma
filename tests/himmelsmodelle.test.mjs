// Modelle der Skyboxen (backgrounds/, gepackt von tools/blender/pack.mjs): keine verkehrt zerlegten Flächen. Blender
// gibt Vielecke aus, der Export zerlegt sie als Fächer ab der ersten Ecke; an einer einspringenden Ecke liegt dabei ein
// Dreieck verkehrt herum deckungsgleich in seinem Nachbarn. Von beiden Seiten gezeichnet streiten die zwei um die
// Tiefe, und die Stelle flackert mit jedem Schwanken der Kamera (Wald, Ticket 07 von .scratch/skybox-wald/).
// Gezählt werden in allen Welten zwei aufeinanderfolgende Dreiecke (p0, p1, p2), (p0, p2, p3) eines Fächers, die in
// derselben Ebene liegen (FLACH) und in entgegengesetzte Richtungen schauen: dann liegen sie ineinander. Scharf
// gefaltete Nachbarflächen (Moospolster im Wald: Kosinus −0,6) gehören nicht dazu. Gesucht wird in den Netzen (pos16
// mit idx16 oder idx32, auch bakedMesh) und in den Blättern und Fiedern (prims), entpackt wie in unpackModel
// (src/seite/himmel/skybox.js). Röhren (tubes) baut das Spiel selbst.
// Aufruf: node tests/himmelsmodelle.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSkies, runCode } from '../tools/sky-schema.mjs';

const FLACH = 0.99; // Kosinus zwischen den Normalen (die verkehrten Stellen im Wald hatten alle unter −0,99)
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Base64 als Feld vom Typ T */
function feld(T, text) {
  const b = Buffer.from(text, 'base64');
  return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
}

/** Zahl der verkehrten Fächerdreiecke; P: Ecken (x, y, z), I: Dreiecke */
function verkehrt(P, I) {
  const normale = (a, b, c) => {
    const [u, v] = [b, c].map((q) => [0, 1, 2].map((i) => P[q * 3 + i] - P[a * 3 + i]));
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1;
    return n.map((x) => x / l);
  };
  let n = 0;
  for (let t = 0; t + 5 < I.length; t += 3) {
    if (I[t] !== I[t + 3] || I[t + 2] !== I[t + 4]) continue; // kein Fächer
    const a = normale(I[t], I[t + 1], I[t + 2]), b = normale(I[t + 3], I[t + 4], I[t + 5]);
    if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < -FLACH) n++;
  }
  return n;
}

/** Blätter oder Fiedern einer Form (pack_prims) als Netz */
function prims({ base16, d8, dscale, tri, k, count }) {
  const base = feld(Int16Array, base16), d = feld(Int8Array, d8), P = [], I = [];
  for (let j = 0; j < count; j++) {
    for (let e = 0; e < k; e++) for (let a = 0; a < 3; a++) P.push(base[j * 3 + a] / 8192 + (e ? d[(j * (k - 1) + e - 1) * 3 + a] * dscale : 0));
    for (const e of tri) I.push(j * k + e);
  }
  return verkehrt(P, I);
}

/** Alle Netze in den Daten einer Skybox: [Pfad, Zahl der verkehrten Dreiecke] */
function netze(o, pfad, out = []) {
  if (typeof o.pos16 === 'string') {
    let n = o.idx16 || o.idx32 ? verkehrt(feld(Int16Array, o.pos16), o.idx16 ? feld(Uint16Array, o.idx16) : feld(Uint32Array, o.idx32)) : 0;
    for (const p of o.prims ?? []) n += prims(p);
    out.push([pfad, n]);
  }
  for (const [name, v] of Object.entries(o)) {
    if (v && typeof v === 'object' && typeof v[0] !== 'number') netze(v, `${pfad}/${name}`, out);
  }
  return out;
}

test('ein Fächer über eine einspringende Ecke wird erkannt', () => {
  const P = [0, 0, 0, 10, 0, 0, 7, 4, 0, 5, 10, 0]; // Asthälfte der Fichten: einspringende Ecke 2
  assert.equal(verkehrt(P, [0, 1, 2, 0, 2, 3]), 0, 'Diagonale durch die Kerbe');
  assert.equal(verkehrt(P, [3, 2, 1, 3, 1, 0]), 1, 'Diagonale an der Kerbe vorbei');
  P[11] = 8; // die letzte Ecke angehoben: zwei Flächen mit einer scharfen Falte
  assert.equal(verkehrt(P, [3, 2, 1, 3, 1, 0]), 0, 'Falte');
});

let gesamt = 0;
for (const sky of loadSkies(root)) {
  const alle = [...sky.parts].flatMap((p) => netze( // Kopie: Das Register kommt aus einem anderen Kontext (runCode)
    runCode(readFileSync(join(root, 'backgrounds', p.file), 'utf8'), p.file).PRISMA_SKY_PARTS[`${sky.id}/${p.role}`].data ?? {}, p.role));
  gesamt += alle.length;
  if (!alle.length) continue;
  test(`${sky.id}: keine verkehrten Dreiecke in ${alle.length} Netzen`, () => {
    assert.deepEqual(alle.filter(([, n]) => n), []);
  });
}
test('Modelle gefunden', () => assert.ok(gesamt > 10, `nur ${gesamt} Netze`));
