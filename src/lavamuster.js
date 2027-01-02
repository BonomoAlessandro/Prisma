// Kachelbare Muster für den Lavasee (Ebene lavaPool in src/seite/himmel/skybox.js, Ticket 04 von .scratch/skybox-vulkan/):
// Was der Shader früher je Bildpunkt rechnete (Zellgitter, Rauschen, Verzerrung), rechnen diese drei Funktionen einmal
// beim Laden. Ergebnis: Uint8Array (Zeile 0 bei v = 0) für Texturen mit Wiederholung. Reine Funktionen ohne THREE
// und ohne Seite, als Generatoren (sliced in src/seite/szene.js): yield nach wenigen Zeilen, kein Häppchen über 4 ms am
// Desktop. Gleiche Werte bei gleichem seed (geprüft in tests/logic.test.mjs).
import { mulberry32 } from './zufall.js';

/** So weit von der Zellgrenze (in Zellen) steht der Abstand auf 255 (cellTile) */
const CELL_REACH = 0.4;

const mod = (a, n) => ((a % n) + n) % n;

/**
 * Zellgitter (Platten der Kruste) auf size × size Texeln, cells × cells Zellen je Kachel, je ein Byte je Texel: dist
 * Abstand zur nächsten Zellgrenze (0 … CELL_REACH Zellen auf 0 … 255), cell Kennung der Zelle (bis 256 Zellen je Zelle
 * eine eigene). Jede Zelle hat einen Punkt im Abstand bis 0,4 um ihre Mitte; die Zellgrenzen liegen in der Mitte
 * zwischen zwei Punkten.
 */
function* cellTile(size, cells, seed) {
  const rand = mulberry32(seed), n = cells * cells;
  const ox = new Float64Array(n), oy = new Float64Array(n), id = Uint8Array.from({ length: n }, (_, c) => c * 256 / n);
  for (let c = 0; c < n; c++) {
    ox[c] = 0.5 + 0.4 * Math.sin(2 * Math.PI * rand());
    oy[c] = 0.5 + 0.4 * Math.sin(2 * Math.PI * rand());
  }
  for (let c = n - 1; c > 0; c--) { const o = Math.floor(rand() * (c + 1)), v = id[c]; id[c] = id[o]; id[o] = v; }
  // die Punkte der Kachel und drei Zellen darüber hinaus (so weit schaut ein Texel), Orte in Zellen
  const w = cells + 6, px = new Float64Array(w * w), py = new Float64Array(w * w), pid = new Uint8Array(w * w);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
    const c = mod(j - 3, cells) * cells + mod(i - 3, cells), k = j * w + i;
    px[k] = i - 3 + ox[c]; py[k] = j - 3 + oy[c]; pid[k] = id[c];
  }
  const dist = new Uint8Array(size * size), cell = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = (y + 0.5) / size * cells, row = (Math.floor(v) + 3) * w + 3;
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size * cells, k0 = row + Math.floor(u);
      // der nächste Punkt (k, Versatz mx, my) …
      let near = 8, mx = 0, my = 0, k = 0;
      for (let j = -w; j <= w; j += w) for (let c = k0 + j - 1; c <= k0 + j + 1; c++) {
        const rx = px[c] - u, ry = py[c] - v, d = rx * rx + ry * ry;
        if (d < near) { near = d; mx = rx; my = ry; k = c; }
      }
      // … und die nächste Mittelsenkrechte zu einem Nachbarn
      let edge = CELL_REACH;
      for (let j = -2 * w; j <= 2 * w; j += w) for (let c = k + j - 2; c <= k + j + 2; c++) {
        if (c === k) continue;
        const rx = px[c] - u, ry = py[c] - v, ex = rx - mx, ey = ry - my;
        const e = 0.5 * ((mx + rx) * ex + (my + ry) * ey) / Math.sqrt(ex * ex + ey * ey);
        if (e < edge) edge = e;
      }
      dist[y * size + x] = Math.round(Math.max(0, edge) / CELL_REACH * 255);
      cell[y * size + x] = pid[k];
    }
    yield; // je Zeile: Die ersten laufen, bevor der Browser den Code übersetzt hat, rund zehnmal so langsam
  }
  return { dist, cell };
}

/**
 * Zufall je Gitterpunkt auf size × size Texeln (RGBA): R Zufall, G derselbe um (37, 17) versetzt, B ein zweiter. Weich
 * abgetastet gibt ein Zugriff ein Rauschen in 3D (R und G sind zwei Nachbarn in z) oder zwei Felder in 2D (R und B).
 */
function* noiseTile(size, seed) {
  const rand = mulberry32(seed), a = new Uint8Array(size * size), b = new Uint8Array(size * size);
  for (let i = 0; i < a.length; i++) {
    a[i] = rand() * 256;
    b[i] = rand() * 256;
    if (i % 8192 === 8191) yield;
  }
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      data[i * 4] = a[i];
      data[i * 4 + 1] = a[mod(y + 17, size) * size + mod(x + 37, size)];
      data[i * 4 + 2] = b[i];
      data[i * 4 + 3] = 255;
    }
    if (y % 32 === 31) yield;
  }
  return data;
}

/**
 * Oktaven der Verzerrung: [Gitterzellen je Kachel, Gewicht], zusammen 1. Grob: die zwei ersten von fbm3 (GLSL_NOISE). Die
 * dritte rechnet der Shader aus noiseTile: Aus dieser Textur bekämen die Risse Knicke (zu wenige Texel je Gitterzelle).
 */
const WARP_ROUGH = [[8, 2 / 3], [16, 1 / 3]], WARP_SOFT = [[16, 1]];

/**
 * Verzerrung auf size × size Texeln (RGBA): R und G zwei unabhängige Felder aus zwei Oktaven Rauschen (8 und 16 Gitterzellen je
 * Kachel), B und A zwei mit einer Oktave (16), alle 0 … 255 um die Mitte 127,5.
 */
function* warpTile(size, seed) {
  const rand = mulberry32(seed), data = new Uint8Array(size * size * 4);
  // je Gitter und Texel (in x wie in y): die zwei Nachbarn und der weiche Anteil des zweiten
  const axis = (grid) => {
    const i0 = new Uint16Array(size), i1 = new Uint16Array(size), f = new Float64Array(size);
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size * grid, i = Math.floor(u), k = u - i;
      i0[x] = i; i1[x] = (i + 1) % grid; f[x] = k * k * (3 - 2 * k);
    }
    return { i0, i1, f };
  };
  const axes = new Map(WARP_ROUGH.map(([grid]) => [grid, axis(grid)])), sum = new Float64Array(size);
  for (let c = 0; c < 4; c++) {
    const fields = (c < 2 ? WARP_ROUGH : WARP_SOFT).map(([grid, weight]) => (
      { grid, weight, at: Float64Array.from({ length: grid * grid }, rand) }));
    for (let y = 0; y < size; y++) {
      sum.fill(0);
      for (const { grid, weight, at } of fields) {
        const { i0, i1, f } = axes.get(grid), j0 = i0[y] * grid, j1 = i1[y] * grid, fy = f[y];
        for (let x = 0; x < size; x++) {
          const a = i0[x], b = i1[x], fx = f[x];
          sum[x] += weight * ((at[j0 + a] * (1 - fx) + at[j0 + b] * fx) * (1 - fy) + (at[j1 + a] * (1 - fx) + at[j1 + b] * fx) * fy);
        }
      }
      for (let x = 0; x < size; x++) data[(y * size + x) * 4 + c] = Math.round(sum[x] * 255);
      if (y % 8 === 7) yield;
    }
  }
  return data;
}

export { CELL_REACH, cellTile, noiseTile, warpTile };
