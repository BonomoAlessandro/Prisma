// Modelle der Skyboxen (backgrounds/, gepackt von tools/blender/pack.mjs): keine Flächen, die um die Tiefe streiten.
// Zwei Prüfungen. Erstens keine verkehrt zerlegten Flächen: Blender gibt Vielecke aus, der Export zerlegt sie als Fächer ab der ersten Ecke; an einer einspringenden Ecke liegt dabei ein
// Dreieck verkehrt herum deckungsgleich in seinem Nachbarn. Von beiden Seiten gezeichnet streiten die zwei um die
// Tiefe, und die Stelle flackert mit jedem Schwanken der Kamera (Wald, Ticket 07 von .scratch/skybox-wald/).
// Gezählt werden in allen Welten zwei aufeinanderfolgende Dreiecke (p0, p1, p2), (p0, p2, p3) eines Fächers, die in
// derselben Ebene liegen (FLACH) und in entgegengesetzte Richtungen schauen: dann liegen sie ineinander. Scharf
// gefaltete Nachbarflächen (Moospolster im Wald: Kosinus −0,6) gehören nicht dazu. Gesucht wird in den Netzen (pos16
// mit idx16 oder idx32, auch bakedMesh) und in den Blättern und Fiedern (prims), entpackt wie in unpackModel
// (src/seite/himmel/skybox.js). Röhren (tubes) baut das Spiel selbst.
// Zweitens keine zwei Dreiecke eines Netzes, die in derselben Ebene liegen und sich überdecken (deckungsgleich), gleich
// wie sie zustande kamen: zwei Formen auf gleicher Höhe, eine überlappende Zerlegung. Gerechnet wird in Schritten der
// gepackten Ecken (ganze Zahlen; bei den Netzen mit Massstab 12 sind das 1,5 mm), nur in den Netzen mit idx. IST hält
// fest, was andere Welten heute haben: kein Massstab für neue Welten, aber mehr darf es nicht werden.
// Aufruf: node tests/himmelsmodelle.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSkies, runCode } from '../tools/sky-schema.mjs';

const FLACH = 0.99; // Kosinus zwischen den Normalen (die verkehrten Stellen im Wald hatten alle unter −0,99)
const DICHT = 1.5, AB = 100; // deckungsgleich: näher als so viele Schritte, mehr Überdeckung als so viele Quadratschritte
const IST = {
  village: { 'base/house': 66, 'base/neighbors': 292 },
  beach: { 'base/flora/models/2': 2, 'base/flora/models/3': 2, 'base/rocks': 3 },
};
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

/** Zahl der Paare von Dreiecken, die in derselben Ebene liegen und sich überdecken; P, I wie oben */
function deckungsgleich(P, I) {
  const ab = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const flaeche = (S) => S.reduce((s, p, k) => { const r = S[(k + 1) % S.length]; return s + p[0] * r[1] - r[0] * p[1]; }, 0) / 2;
  const T = [];
  for (let t = 0; t < I.length; t += 3) {
    const p = [0, 1, 2].map((e) => [0, 1, 2].map((a) => P[I[t + e] * 3 + a]));
    const u = ab(p[1], p[0]), v = ab(p[2], p[0]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    if (l < 2 * AB) continue;
    T.push({ p, n: n.map((x) => x / l), lo: [0, 1, 2].map((a) => Math.min(...p.map((q) => q[a])) - DICHT), hi: [0, 1, 2].map((a) => Math.max(...p.map((q) => q[a]))) });
  }
  T.sort((a, b) => a.lo[0] - b.lo[0]);
  let paare = 0;
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length && T[j].lo[0] < T[i].hi[0]; j++) {
    const A = T[i], B = T[j];
    if (A.lo[1] > B.hi[1] || B.lo[1] > A.hi[1] || A.lo[2] > B.hi[2] || B.lo[2] > A.hi[2]) continue;
    if (Math.abs(punkt(A.n, B.n)) < 0.999 || !B.p.every((q) => Math.abs(punkt(ab(q, A.p[0]), A.n)) < DICHT)) continue;
    // in die Ebene der kleineren Achsen gelegt und A auf B beschnitten
    const weg = [0, 1, 2].reduce((m, a) => (Math.abs(A.n[a]) > Math.abs(A.n[m]) ? a : m), 0), achsen = [0, 1, 2].filter((a) => a !== weg);
    const rund = (p) => { const S = p.map((v) => achsen.map((a) => v[a])); return flaeche(S) < 0 ? S.reverse() : S; };
    const K = rund(B.p);
    let S = rund(A.p);
    for (let k = 0; k < 3 && S.length; k++) {
      const a = K[k], b = K[(k + 1) % 3], s = S.map((p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])), N = [];
      S.forEach((p, m) => {
        const n = (m + 1) % S.length, f = s[m] / (s[m] - s[n]);
        if (s[m] >= 0) N.push(p);
        if (s[m] * s[n] < 0) N.push([p[0] + (S[n][0] - p[0]) * f, p[1] + (S[n][1] - p[1]) * f]);
      });
      S = N;
    }
    if (S.length > 2 && flaeche(S) / Math.abs(A.n[weg]) > AB) paare++;
  }
  return paare;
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

/** Alle Netze in den Daten einer Skybox: [Pfad, Zahl der verkehrten Dreiecke, Zahl der deckungsgleichen Paare] */
function netze(o, pfad, out = []) {
  if (typeof o.pos16 === 'string') {
    const netz = (o.idx16 || o.idx32) && [feld(Int16Array, o.pos16), o.idx16 ? feld(Uint16Array, o.idx16) : feld(Uint32Array, o.idx32)];
    let n = netz ? verkehrt(...netz) : 0;
    for (const p of o.prims ?? []) n += prims(p);
    out.push([pfad, n, netz ? deckungsgleich(...netz) : 0]);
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

test('zwei Flächen in derselben Ebene werden erkannt', () => {
  const P = [0, 0, 0, 1000, 0, 0, 0, 1000, 0, 200, 200, 0, 1200, 200, 0, 200, 1200, 0];
  assert.equal(deckungsgleich(P, [0, 1, 2, 3, 4, 5]), 1, 'überdeckt');
  assert.equal(deckungsgleich(P, [0, 1, 2, 5, 4, 3]), 1, 'überdeckt, verkehrt herum');
  assert.equal(deckungsgleich(P, [0, 1, 2, 1, 4, 2]), 0, 'Nachbarn mit gemeinsamer Kante');
  P[11] = P[14] = P[17] = 8;
  assert.equal(deckungsgleich(P, [0, 1, 2, 3, 4, 5]), 0, 'darüber');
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
  test(`${sky.id}: keine deckungsgleichen Flächen${IST[sky.id] ? ' über den bekannten' : ''}`, () => {
    assert.deepEqual(Object.fromEntries(alle.filter(([, , n]) => n).map(([pfad, , n]) => [pfad, n])), IST[sky.id] ?? {});
  });
}
test('Modelle gefunden', () => assert.ok(gesamt > 10, `nur ${gesamt} Netze`));
