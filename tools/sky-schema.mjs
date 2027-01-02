// Register der Skyboxen aus Blender (backgrounds/skies.js) und seine Teile prüfen; genutzt von
// tools/blender/pack.mjs (vor dem Schreiben) und tests/logic.test.mjs. Das Spiel liest dasselbe Register (skyTheme).
// Ein Eintrag (format 1):
//   { format, id, name, order, rev,
//     parts: [{ role: 'base' | 'bands', file: '<id>/<name>.<rev>.js', device: 'all' | 'desktop', precache, bytes, gpuMB }],
//     panorama: { center, depth: { log }, bands: [{ u, v }], peak },
//     light: { dir }, fog?: { top, soft, core }, air?: { haze, lit, density },
//     brush?: { size?, uniformity?, sharpness?, eccentricity?, mobile? }, camera?: { stops?, top? },
//     sky: { stars?, starsAboveHorizon?, starsFrom?, milkyWay?, rings }, layers?: [{ type, brush?, … }],
//     board?: { type, … } }
// starsFrom: nur mit starsAboveHorizon, Sterne erst ab dieser Höhe über dem Horizont (Grad, 0 … 60): Sie liegen 70 m um
// die Kamera, und das Netz eines Panoramas verdeckt nur, was näher liegt (Vulkan: der Rand des Trichters)
// board: die Brett-Angabe (Spec .scratch/brett-je-himmel/), das Brett dieses Himmels. type ist eine Art aus
// BOARD_TYPES in index.html (boardTypes), dazu kommen die Werte dieser Art (BOARD_PARAMS; stone hat keine, tidePool
// Farben und Lage der Rinne, clay die Farben der Lehmterrasse, raisedBed die des Hochbeets, moss die des Moospolsters,
// basalt die der Basaltsäulen, je in sRGB 0 … 1). Ohne Angabe zeigt das Spiel das Steinbrett (stone). Eine unbekannte
// Art und unbekannte, fehlende oder ungültige Werte sind Fehler. pack.mjs übernimmt sie unverändert aus skybox.json (mit
// --brett nur sie, ohne die Teile neu zu packen).
// camera.stops: Halt vor dem Land, Grenzen [dx, dz, weit] (Spielkoordinaten): In der waagrechten Richtung (dx, dz) steht
// die Kamera höchstens weit m von der Mitte des Bretts, sonst rückt sie heran und das Sichtfeld wird weiter
// (cameraStop in index.html; Strand: nicht hinter die Palmen). camera.top: ebenso eine Decke, die Kamera höchstens so
// viele m über der Platte (Eishöhle: nie über dem Gewölbe).
// brush: Pinselstriche über 3D-Ebenen wie Blenders Kuwahara-Filter in anime.py (createBrushPass in index.html), für
// jede Ebene mit brush: true (Standard aus). size Radius in Grad (anime.py: px_per_deg × 0.28), uniformity, sharpness
// (0 … 1), eccentricity (0 … 2) wie der Knoten im Kompositor; mobile: Stufe auf dem Handy (2 oder 3 Bildpixel je
// Filterpixel, 0 aus; sonst QUALITY.brush). Fehlende Felder: BRUSH_DEFAULT.
// Ein Teil setzt globalThis.PRISMA_SKY_PARTS['<id>/<role>'] = { rev, … }; base: full, depth, data, watermask?
// (Wassermaske für waterSurface); bands: bands, data? (ersetzt im Spiel gleichnamige Felder der Daten aus base).
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

export const SKY_FORMAT = 1;
export const BUDGET = {
  registryBytes: 30e3,       // backgrounds/skies.js
  baseBytes: 2e6, baseGpuMB: 64,     // was jedes Gerät lädt
  totalBytes: 8e6, totalGpuMB: 300,  // alle Teile einer Skybox
  // alle vorab gespeicherten Teile zusammen (sw.js); mit den Felsen des Strands (PLAN 2.36) und dem Vulkan (PLAN 1.2).
  // Jede weitere Skybox kostet rund 1–2 MB: vor der nächsten entscheiden, ob base aller Skyboxen vorab kommen muss
  precacheBytes: 4.5e6,
};
export const BLOOM_THRESHOLD = 1.0; // LOOK.bloomThreshold mit HDR: hellere Werte leuchten auf

/** Skript wie im Browser ausführen; liefert das globale Objekt danach */
export function runCode(code, file = 'skript', global = {}) {
  vm.runInNewContext(code, global, { filename: file });
  return global;
}

export function loadSkies(root) {
  const file = join(root, 'backgrounds', 'skies.js');
  return existsSync(file) ? runCode(readFileSync(file, 'utf8'), file).PRISMA_SKIES ?? [] : [];
}

/** Ebenentypen, die das Spiel kennt (Schlüssel von SKY_LAYERS); html: der Code des Spiels (seitenmodule.mjs: spielQuelltext) */
export function layerTypes(html) {
  const m = html.match(/^const SKY_LAYERS = \{([^}]*)\};/m);
  return m ? m[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
}

/** Arten von Brettern, die das Spiel kennt (Schlüssel von BOARD_TYPES) */
export function boardTypes(html) {
  const m = html.match(/^const BOARD_TYPES = \{([^}]*)\};/m);
  return m ? m[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
}

/** Hintergründe aus dem Code (SKY_ENTRIES in src/seite/himmel/skybox.js): ihre id und order darf keine Skybox haben */
export function codeSkies(html) {
  const block = html.match(/^const SKY_ENTRIES = [\s\S]*?^\}\)\(\);/m)?.[0] ?? '';
  return [...block.matchAll(/\{ id: '([a-z0-9-]+)', name: '[^']*', order: (\d+)/g)].map((m) => ({ id: m[1], order: +m[2] }));
}

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isVec = (v, n = 3) => Array.isArray(v) && v.length === n && v.every(isNum);
const isColor = (v) => isVec(v) && v.every((x) => x >= 0);
/** Licht der nahen Pflanzen (plant_light im Export des Strands): Lichtsonde, Grundlicht, Malen wie anime.py */
const isPlantLight = (v) => Array.isArray(v?.sh) && v.sh.length === 9 && v.sh.every((c) => isVec(c)) && isColor(v.sun)
  && isColor(v.emit) && isNum(v.translucent) && v.airDist > 0 && isNum(v.paint?.exposure) && isNum(v.paint?.saturation)
  && isColor(v.paint?.shadow) && isColor(v.paint?.light);
/** Zelltextur des Lavasees: [Kante in Texeln, Zellen je Kante] (Vorgabe wie lavaPool in src/seite/himmel/skybox.js) */
const lavaTile = (plates) => plates?.tile ?? [512, 8];
/**
 * Bytes im Grafikspeicher, die das Spiel für die Ebenen lavaPool selbst rechnet (src/lavamuster.js): Zelltextur mit
 * Mipmaps (1 Byte je Texel), Rauschen und Verzerrung je 256² und mit shore die Karte des Ufers (rockOutline, höchstens
 * 512²), diese RGBA
 */
export const lavaBytes = (layers = []) => layers.filter((l) => l.type === 'lavaPool')
  .reduce((s, l) => s + lavaTile(l.plates)[0] ** 2 * 4 / 3 + 2 * 256 ** 2 * 4 + (l.shore ? 512 ** 2 * 4 : 0), 0);
const isInt = (v) => Number.isInteger(v) && v > 0;
const isPos = (v) => isNum(v) && v > 0;
/** [von, bis] mit 0 < von <= bis */
const isRange = (v) => isVec(v, 2) && v[0] > 0 && v[1] >= v[0];
/** Farbe, die nicht aufblüht (jeder Kanal unter der Bloom-Schwelle); isGlow(n): n solche */
const isBright = (v) => isColor(v) && Math.max(...v) < BLOOM_THRESHOLD;
const isGlow = (n) => (v) => Array.isArray(v) && v.length === n && v.every(isBright);
/** Farbe in sRGB 0 … 1 (Farben eines Bretts); isSrgbPair: zwei Töne */
const isSrgb = (v) => isVec(v) && v.every((x) => x >= 0 && x <= 1);
const isSrgbPair = (v) => Array.isArray(v) && v.length === 2 && v.every(isSrgb);
/** Pinsel der Skybox (createBrushPass): Felder optional, in ihrem Bereich */
const BRUSH_RANGES = { size: [0.01, 2], uniformity: [0, 50], sharpness: [0, 1], eccentricity: [0, 2] };
const isBrush = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
  && Object.keys(v).every((k) => k in BRUSH_RANGES || k === 'mobile')
  && Object.entries(BRUSH_RANGES).every(([k, [lo, hi]]) => v[k] === undefined
    || (isNum(v[k]) && v[k] >= lo && v[k] <= hi))
  && (v.mobile === undefined || [0, 2, 3].includes(v.mobile));

// Parameter der Ebenentypen (SKY_LAYERS in index.html): Feld -> Prüfung
const LAYER_PARAMS = {
  toonInstances: {
    data: (v) => typeof v === 'string',
    palette: (v) => ['shadow', 'mid', 'lit', 'rim'].every((k) => isColor(v?.[k])),
    soft: (v) => v === undefined || (isNum(v) && v >= 0 && v <= 1),
  },
  paintedInstances: {
    data: (v) => typeof v === 'string',
    // optional: die Glut atmet und wandert (Vulkan; Modellfeld glut8): Tempo der Welle (rad/s), Ausschlag, Aufglimmen
    // flare [Tempo, Stärke], beide Anteile der Helligkeit
    pulse: (v) => v === undefined || (isPos(v?.speed) && isNum(v.amount) && v.amount >= 0 && v.amount <= 0.5
      && isVec(v.flare, 2) && v.flare[0] > 0 && v.flare[1] >= 0 && v.flare[1] <= 0.5),
  },
  glowParticles: {
    data: (v) => typeof v === 'string', count: isInt, seed: isNum, ring: (v) => isVec(v, 2), aboveFog: isNum,
    spread: isNum, lift: (v) => isVec(v, 2), yMax: isNum, ceiling: isNum, size: isNum, color: isColor, halo: isColor,
    on: (v) => v === undefined || (isNum(v) && v >= 0.1 && v <= 0.9), // optional: Anteil der Zeit, den sie leuchten
  },
  waterSurface: {
    data: (v) => typeof v === 'string', wave: (v) => isVec(v, 2), height: isNum, reach: isNum, lift: isNum,
    sun: isColor, foam: isColor, sediment: isColor, lip: isColor, crest: isColor,
    // optional: ruhiges Wasser (Eishöhle) ohne Dünung, Brandung, Schaum und Auflaufen; Kräuselwellen um ripple schwächer
    calm: (v) => v === undefined || typeof v === 'boolean', ripple: (v) => v === undefined || (isNum(v) && v >= 0 && v <= 1),
    // optional: nahe Felsen (Daten aus bakedMesh), ihr Umriss auf den Höhen heights (m über dem Wasser, im Bereich des
    // Auflaufens): Bis reach m schäumt das Wasser an ihnen auf, prallt ab und läuft dahinter nicht hinauf
    rocks: (v) => v === undefined || (typeof v?.data === 'string' && isPos(v.reach) && Array.isArray(v.heights)
      && v.heights.length > 0 && v.heights.every((h) => isNum(h) && h >= 0)),
  },
  fishSchools: {
    // Halbachsen von area, length, speed, depth > 0: createFishSim teilt durch sie oder rechnet mit ihnen weiter (ein
    // fehlender Wert machte den Schwarm still unsichtbar, NaN)
    data: (v) => typeof v === 'string', seed: isNum, area: (v) => isVec(v, 4) && v[2] > 0 && v[3] > 0, minDepth: isNum,
    shadow: isNum,
    schools: (v) => Array.isArray(v) && v.length > 0 && v.every((s) => isInt(s.count) && isNum(s.length) && s.length > 0
      && isVec(s.shape, 2) && isNum(s.speed) && s.speed > 0 && isNum(s.depth) && s.depth > 0
      && ['tang', 'bands', 'plain'].includes(s.pattern) && Array.isArray(s.colors) && s.colors.length === 3
      && s.colors.every(isColor)),
  },
  bakedMesh: {
    data: (v) => typeof v === 'string',
    // optional: Bereich in rock8 (0 … 1, aufsteigend), über den das Netz ins Panorama ausläuft
    fade: (v) => v === undefined || (isVec(v, 2) && v[0] >= 0 && v[1] > v[0] && v[1] <= 1),
    // optional mit fade: [sink, up] (m), rock8 · up ist die Höhe über dem Sand des Panoramas
    // [0, 0]: die Farbe des Panoramas genau an der Stelle (Strand: flaches Gelände der Felsgruppen)
    ground: (v) => v === undefined || (isVec(v, 2) && v[0] >= 0 && v[1] >= 0),
  },
  // Vulkan: Lavasee. Grössen > 0, Bereiche aufsteigend; leuchtende Farben unter der Bloom-Schwelle: Die Lava
  // liegt hinter den Strahlen, ein Schleier darüber verdeckte sie
  lavaPool: {
    level: isNum, lift: (v) => isNum(v) && v >= 0, radius: isPos, fade: isPos, seed: isNum,
    calm: (v) => isVec(v) && v[0] >= 0 && v[1] > v[0] && v[2] >= 0 && v[2] <= 1,
    // optional: tile [Kante der Zelltextur (Zweierpotenz bis 1024, kachelt auch in WebGL1), Zellen je Kante (bis 16), je
    // Zelle mindestens 32 Texel, die Risse breiter als ein Texel], bend [Frequenz 1/m, Ausschlag m, Tempo]: so verformen
    // sich die Platten; churn (früher das Wandern der Zellpunkte) darf noch stehen und wirkt nicht mehr
    plates: (v) => isPos(v?.scale) && isVec(v.drift, 2) && (v.churn === undefined || isNum(v.churn)) && isNum(v.crack)
      && v.crack > 0 && v.crack < 0.4 && isNum(v.fine) && v.fine >= 0 && v.fine <= 1
      && (v.tile === undefined || (isVec(v.tile, 2) && v.tile.every(isInt) && (v.tile[0] & (v.tile[0] - 1)) === 0
        && v.tile[0] <= 1024 && v.tile[1] <= 16 && v.tile[0] >= 32 * v.tile[1]))
      && v.crack * 0.8 > lavaTile(v)[1] / lavaTile(v)[0]
      && (v.bend === undefined || (isVec(v.bend) && v.bend[0] > 0 && v.bend[1] >= 0)),
    heat: isGlow(3), crust: (v) => Array.isArray(v) && v.length === 2 && v.every(isColor),
    bursts: (v) => isInt(v?.count) && v.count <= 32 && isRange(v.ring) && isRange(v.size) && isRange(v.period),
    spatter: (v) => Number.isInteger(v?.count) && v.count >= 0 && isPos(v.height) && isPos(v.size) && isBright(v.color),
    sparks: (v) => Number.isInteger(v?.count) && v.count >= 0 && isPos(v.height) && isPos(v.size) && isBright(v.color),
    // optional: Lava am Fels (Daten der Felsbrocken aus bakedMesh); Stau (bis 1,6 · jam[1]), Saum und wegtreibende Glut
    // enden vor 0,95 · reach (dort endet im Shader der Zweig am Fels, sonst eine harte Kante; so weit reicht die Karte).
    // Wärme der Kruste am Fels (warm) und Widerschein am Fels (under) 0 … 1: Anteile der Glut aus heat (dort isBright);
    // der Widerschein kommt zur gebackenen Farbe des Felsens dazu
    shore: (v) => v === undefined || (typeof v?.data === 'string' && isPos(v.reach) && isVec(v.jam, 2) && v.jam[0] >= 0
      && v.jam[1] > 0 && 1.6 * v.jam[1] <= 0.95 * v.reach && isRange(v.seam) && isVec(v.well, 2) && v.well.every(isPos)
      && v.seam[1] + v.well[1] <= 0.95 * v.reach
      && isNum(v.warm) && v.warm >= 0 && v.warm <= 1 && isRange(v.rise) && isNum(v.under) && v.under >= 0 && v.under <= 1),
  },
  // Vulkan: Flammen der Feuernester (Daten vom Export der Szene). Farben unter der Bloom-Schwelle, Stufen bands
  // absteigend (core über der ersten, mid über der zweiten, edge über der dritten, sonst deep), cover 0 … 1 (so viel
  // deckt eine Flamme den Grund ab), Funken embers je Nest
  fireNests: {
    data: (v) => typeof v === 'string', speed: isPos, lift: (v) => isNum(v) && v >= 0,
    core: isBright, mid: isBright, edge: isBright, deep: isBright, base: isBright, halo: isBright, glow: isBright,
    glowSize: isPos,
    bands: (v) => isVec(v, 3) && v[0] < 1 && v[0] > v[1] && v[1] > v[2] && v[2] > 0,
    cover: (v) => isNum(v) && v >= 0 && v <= 1, shape: (v) => isVec(v, 2) && v.every(isPos),
    embers: (v) => Number.isInteger(v?.count) && v.count >= 0 && isPos(v.height) && isPos(v.size) && isBright(v.color),
  },
  mistSheets: {
    sheets: (v) => Array.isArray(v) && v.length > 0 && v.every((s) => isVec(s)), radius: isNum, wind: (v) => isVec(v, 2),
    speed: isNum, scale: isNum, stretch: isNum, cover: (v) => isVec(v, 2), fade: (v) => isVec(v, 2),
  },
};

// Werte der Arten von Brettern (BOARD_TYPES in index.html): Feld -> Prüfung. Jede Art steht hier, auch ohne Werte;
// ein Feld, das hier fehlt, ist ein unbekannter Wert
const BOARD_FIELD = 4.2, BOARD_PLATE = 4.9; // halbe Kante des 7×7-Felds und des Umrisses (BOARD, PLATE in index.html)
/** zwei Farben in sRGB, je Kanal 0 … 1 (Texturen des Bretts) */
const isColorPair = (v) => Array.isArray(v) && v.length === 2 && v.every((c) => isVec(c) && c.every((x) => x >= 0 && x <= 1));
const BOARD_PARAMS = {
  stone: {},
  // Gezeitenbecken (Strand): Sandstein des Felds, Wasser in der Rinne (Grund), Fels der Lippe und Seiten, je [hell,
  // dunkel]; channel: Rinne von innen bis aussen (Kastenabstand von der Mitte, m), ausserhalb des Felds, mindestens 10 cm
  // breit, aussen mindestens 5 cm Felslippe
  tidePool: {
    stone: isColorPair, water: isColorPair, rock: isColorPair,
    channel: (v) => isVec(v, 2) && v[0] > BOARD_FIELD && v[1] - v[0] >= 0.1 && v[1] <= BOARD_PLATE - 0.05,
  },
  // Lehmterrasse der Wüste (clayBoard): Farben sRGB 0 … 1. plaster und brick je zwei Töne (Putz, Ziegel), straw
  // Strohhalme im Putz, joint Fugen, gully Regenrinnen in der Wand, inlay Kalklinie (Einlegelinie), wood Balken aus
  // Palmholz, sand Sandzungen der Lichtwelle
  clay: {
    plaster: isSrgbPair, straw: isSrgb, brick: isSrgbPair, joint: isSrgb, gully: isSrgb, inlay: isSrgb, wood: isSrgb,
    sand: isSrgb,
  },
  // Hochbeet des Dorfs (raisedBedBoard): Farben sRGB 0 … 1. soil und larch je zwei Töne [hell, dunkel] (Erde im Rand,
  // Lärchenbohlen), mulch Mulch im Rand; Blumenwiese im Feld: grass zwei Töne [dunkel, hell], grassTip Spitzen der Halme,
  // daisy Gänseblümchen, daisyHeart ihre Mitte, clover Klee; cord Pflanzschnüre (Raster), pebble Kiesel (Einlegelinie),
  // peg Pflöcke; Kräuter: chive Schnittlauch, thyme Thymian, lettuce Salat, marigold Ringelblumen, blossom Blüten von
  // Schnittlauch und Thymian; Lichtwelle: sprout Sämlinge, firefly Glühwürmchen; Mondlicht auf dem Brett aus der Richtung
  // des Monds (light.dir, boardMoonlight): moon Farbe und Stärke, moonRim die hellen Kanten auf der Mondseite
  raisedBed: {
    soil: isSrgbPair, mulch: isSrgb, grass: isSrgbPair, grassTip: isSrgb, daisy: isSrgb, daisyHeart: isSrgb,
    clover: isSrgb, cord: isSrgb, pebble: isSrgb, larch: isSrgbPair, peg: isSrgb, chive: isSrgb, thyme: isSrgb,
    lettuce: isSrgb, marigold: isSrgb, blossom: isSrgb, sprout: isSrgb, firefly: isSrgb, moon: isSrgb, moonRim: isSrgb,
  },
  // Moospolster des Bergwalds (mossBoard): Farben sRGB 0 … 1. moss zwei Töne des Mooses (dunkel, hell), tip helle Spitzen,
  // gold Flecken (im Katalog golden), silver Rasterlinien aus Silbermoos, litter Nadelstreu im Rand, soil zwei Töne des
  // Humus der Seiten, pebble Steine darin, thread Wurzelfäden darin, root zwei Töne der hängenden Wurzeln, fern Farn
  // (Blatt, Stiel), cap Hut der Helmlinge, glow ihr Leuchten, flower Blumen der Lichtwelle (Blütenblatt, Mitte);
  // Mondlicht auf dem Brett aus der Richtung des Monds (light.dir, boardMoonlight): moon Farbe und Stärke, moonRim die
  // hellen Kanten auf der Mondseite
  moss: {
    moss: isSrgbPair, tip: isSrgb, gold: isSrgb, silver: isSrgb, litter: isSrgb, soil: isSrgbPair, pebble: isSrgb,
    thread: isSrgb, root: isSrgbPair, fern: isSrgbPair, cap: isSrgb, glow: isSrgb, flower: isSrgbPair, moon: isSrgb,
    moonRim: isSrgb,
  },
  // Basaltsäulen des Vulkans (basaltBoard): Farben sRGB 0 … 1. basalt die geschliffenen Säulen des Felds [hell, dunkel],
  // tint ihre wolkige Tönung, lip ihr hell geschliffener Rand, joint die Fugen, line das Raster, inlay die Einlegelinie,
  // column die Säulen als Körper [hell, dunkel], rise die Säulen, die sich in der Lichtwelle heben, glow die Glut (Licht
  // der Lava von unten, Fugen, Flanken und Köpfe in der Lichtwelle)
  basalt: {
    basalt: isSrgbPair, tint: isSrgb, lip: isSrgb, joint: isSrgb, line: isSrgb, inlay: isSrgb, column: isSrgbPair,
    rise: isSrgb, glow: isSrgb,
  },
};

/** Fehler der Brett-Angabe board (Liste von Texten); boards: Arten des Spiels (boardTypes), ohne: nicht geprüft */
function boardErrors(board, boards) {
  if (typeof board !== 'object' || board === null || Array.isArray(board)) return ['board: { type, …Werte }'];
  const { type, ...values } = board;
  if (typeof type !== 'string' || !type) return ['board: type fehlt'];
  const errors = [];
  if (boards && !boards.includes(type)) errors.push(`board: Art ${type} im Spiel unbekannt`);
  const params = Object.hasOwn(BOARD_PARAMS, type) ? BOARD_PARAMS[type] : null;
  if (!params) return [...errors, `board: Art ${type} ohne Werte in BOARD_PARAMS (tools/sky-schema.mjs)`];
  for (const k of Object.keys(values)) if (!Object.hasOwn(params, k)) errors.push(`board ${type}: Wert ${k} unbekannt`);
  for (const [k, ok] of Object.entries(params)) if (!ok(values[k])) errors.push(`board ${type}: ${k} fehlt oder ungültig`);
  return errors;
}

/**
 * Fehler als Liste von Texten (leer = in Ordnung). root: Projektordner (Dateien prüfen); types: Ebenentypen des Spiels;
 * boards: Arten von Brettern im Spiel (boardTypes); reserved: Hintergründe aus dem Code ({ id, order }); pending:
 * Inhalt noch nicht geschriebener Teile (Datei -> Text)
 */
export function checkSkies(skies, { root, types, boards, reserved = [], pending = {} } = {}) {
  const errors = [];
  const ids = new Set(reserved.map((r) => r.id)), orders = new Set(reserved.map((r) => r.order));
  let precache = 0;
  const partCode = (file) => {
    if (file in pending) return pending[file];
    const path = join(root, 'backgrounds', file);
    return existsSync(path) ? readFileSync(path, 'utf8') : null;
  };
  for (const s of skies) {
    const at = `Skybox ${s?.id ?? '?'}`;
    const err = (msg) => errors.push(`${at}: ${msg}`);
    if (s?.format !== SKY_FORMAT) { err(`format ${s?.format}, erwartet ${SKY_FORMAT}`); continue; }
    if (!/^[a-z0-9-]+$/.test(s.id ?? '')) err('id nur aus a–z, 0–9 und -');
    if (ids.has(s.id)) err('id doppelt oder schon im Code vergeben');
    ids.add(s.id);
    if (typeof s.name !== 'string' || !s.name) err('name fehlt');
    if (!isNum(s.order) || orders.has(s.order)) err('order fehlt, doppelt oder schon im Code vergeben');
    orders.add(s.order);
    if (!/^[0-9a-f]{8}$/.test(s.rev ?? '')) err('rev: 8 Hex-Zeichen');

    const parts = Array.isArray(s.parts) ? s.parts : [];
    const base = parts.find((p) => p.role === 'base');
    if (!base) err('Teil base fehlt');
    let bytes = 0, gpu = 0, baseData = null;
    for (const p of parts) {
      const pat = `Teil ${p.role}`;
      if (!['base', 'bands'].includes(p.role)) err(`${pat}: unbekannte Rolle`);
      if (!['all', 'desktop'].includes(p.device)) err(`${pat}: device all oder desktop`);
      if (typeof p.precache !== 'boolean') err(`${pat}: precache fehlt`);
      if (typeof p.file !== 'string' || !p.file.startsWith(`${s.id}/`) || !p.file.endsWith(`.${s.rev}.js`)) err(`${pat}: Datei ${p.file} passt nicht zu id und rev`);
      if (!isNum(p.bytes) || !isNum(p.gpuMB)) err(`${pat}: bytes und gpuMB fehlen`);
      bytes += p.bytes || 0; gpu += p.gpuMB || 0;
      if (p.precache) precache += p.bytes || 0;
      if (root && typeof p.file === 'string') {
        const code = partCode(p.file);
        if (code === null) { err(`${pat}: ${p.file} fehlt`); continue; }
        if (Buffer.byteLength(code) !== p.bytes) err(`${pat}: ${p.file} hat ${Buffer.byteLength(code)} Bytes, im Register ${p.bytes}`);
        const got = runCode(code, p.file).PRISMA_SKY_PARTS?.[`${s.id}/${p.role}`];
        if (!got) err(`${pat}: ${p.file} setzt PRISMA_SKY_PARTS['${s.id}/${p.role}'] nicht`);
        else if (got.rev !== s.rev) err(`${pat}: Stand ${got.rev} statt ${s.rev}`);
        else if (p.role === 'base') {
          baseData = got.data ?? {};
          if (typeof got.full !== 'string' || typeof got.depth !== 'string') err('base: full oder depth fehlt');
        } else if (p.role === 'bands' && got.bands?.length !== s.panorama?.bands?.length) err('bands: Anzahl passt nicht zum Register');
      }
    }
    if (base && base.device !== 'all') err('base muss auf jedem Gerät laden');
    if (base && base.bytes > BUDGET.baseBytes) err(`base ${base.bytes} Bytes > ${BUDGET.baseBytes}`);
    if (base && base.gpuMB > BUDGET.baseGpuMB) err(`base ${base.gpuMB} MB Grafikspeicher > ${BUDGET.baseGpuMB}`);
    if (bytes > BUDGET.totalBytes) err(`zusammen ${bytes} Bytes > ${BUDGET.totalBytes}`);
    if (gpu > BUDGET.totalGpuMB) err(`zusammen ${gpu} MB Grafikspeicher > ${BUDGET.totalGpuMB}`);

    const pano = s.panorama ?? {};
    if (!isVec(pano.center)) err('panorama.center');
    if (!isVec(pano.depth?.log, 2) || !(pano.depth.log[0] > 0 && pano.depth.log[1] > pano.depth.log[0])) err('panorama.depth.log');
    if (pano.depth && 'blur' in pano.depth && !(isNum(pano.depth.blur) && pano.depth.blur >= 0 && pano.depth.blur <= 5)) {
      err('panorama.depth.blur: 0 … 5 (Grad)');
    }
    // Netz der Tiefe: Uint32-Indizes, aber jede Ecke kostet Zeit beim Laden (sliced) und Grafikspeicher
    if (pano.depth && 'mesh' in pano.depth && !(isVec(pano.depth.mesh, 2) && pano.depth.mesh.every((n) => isInt(n) && n <= 2048))) {
      err('panorama.depth.mesh: zwei ganze Zahlen bis 2048');
    }
    for (const b of pano.bands ?? []) {
      if (!isVec(b.u, 2) || !isVec(b.v, 2) || ![...b.u, ...b.v].every((x) => x >= 0 && x <= 1)) err('panorama.bands: u und v in 0 … 1');
    }
    if (!isNum(pano.peak) || pano.peak >= BLOOM_THRESHOLD) err(`panorama.peak ${pano.peak}: muss unter der Bloom-Schwelle ${BLOOM_THRESHOLD} liegen`);
    if (!isVec(s.light?.dir) || Math.abs(Math.hypot(...s.light.dir) - 1) > 1e-3) err('light.dir: Einheitsvektor zum Licht');
    if (s.fog && !(isNum(s.fog.top) && isVec(s.fog.soft) && isVec(s.fog.core))) err('fog: top, soft, core');
    if (s.air && !(isColor(s.air.haze) && isColor(s.air.lit) && isNum(s.air.density))) err('air: haze, lit, density');
    const cam = s.camera;
    if (cam !== undefined && !(typeof cam === 'object' && cam !== null && Object.keys(cam).length > 0
      && Object.keys(cam).every((k) => k === 'stops' || k === 'top')
      && (cam.stops === undefined || (Array.isArray(cam.stops) && cam.stops.length > 0
        && cam.stops.every((g) => isVec(g, 3) && Math.hypot(g[0], g[1]) > 0 && g[2] > 0)))
      && (cam.top === undefined || (isNum(cam.top) && cam.top > 0)))) {
      err('camera: { stops?: [[dx, dz, weit], …], top?: Höhe }, Richtung nicht 0, weit > 0, top > 0, eins davon');
    }
    if (s.brush !== undefined && !isBrush(s.brush)) {
      err('brush: { size 0.01 … 2, uniformity 0 … 50, sharpness 0 … 1, eccentricity 0 … 2, mobile 0 | 2 | 3 }, '
        + 'alle optional');
    }
    const painted = (s.layers ?? []).filter((l) => l.brush !== undefined);
    if (painted.some((l) => typeof l.brush !== 'boolean')) err('Ebene: brush nur true oder false');
    if (painted.some((l) => l.brush === true) !== (s.brush !== undefined)) {
      err('brush: Einstellungen der Skybox und Ebenen mit brush: true gehören zusammen');
    }
    const sky = s.sky ?? {};
    if (!Array.isArray(sky.rings) || sky.rings.length !== 9 || !sky.rings.every(isColor)) err('sky.rings: 9 Farben');
    for (const k of ['stars', 'milkyWay']) if (k in sky && !(isNum(sky[k]) && sky[k] >= 0 && sky[k] <= 1)) err(`sky.${k}: 0 … 1`);
    if ('starsFrom' in sky && !(isNum(sky.starsFrom) && sky.starsFrom >= 0 && sky.starsFrom <= 60 && sky.starsAboveHorizon)) {
      err('sky.starsFrom: 0 … 60 (Grad), nur mit starsAboveHorizon');
    }

    for (const l of s.layers ?? []) {
      if (types && !types.includes(l.type)) err(`Ebene ${l.type}: im Spiel unbekannt`);
      for (const [key, ok] of Object.entries(LAYER_PARAMS[l.type] ?? {})) if (!ok(l[key])) err(`Ebene ${l.type}: ${key} fehlt oder ungültig`);
      if (l.data && baseData && !(l.data in baseData)) err(`Ebene ${l.type}: Daten ${l.data} fehlen in base`);
      const airy = ['toonInstances', 'paintedInstances', 'mistSheets'];
      if (airy.includes(l.type) && !s.air) err(`Ebene ${l.type}: braucht air`);
      if (l.type === 'paintedInstances' && baseData && !isPlantLight(baseData[l.data]?.light)) {
        err(`Ebene paintedInstances: Daten ${l.data} ohne light (sh, sun, emit, translucent, airDist, paint)`);
      }
      if (l.type === 'paintedInstances' && l.pulse && baseData && !baseData[l.data]?.models?.some((m) => m.glut8)) {
        err(`Ebene paintedInstances: pulse ohne Glut (kein Modell von ${l.data} mit glut8)`);
      }
      if (l.type === 'mistSheets' && !s.fog) err('Ebene mistSheets: braucht fog');
      if (l.type === 'lavaPool' && !(l.fade < l.radius)) err('Ebene lavaPool: fade muss kleiner sein als radius');
      if (l.type === 'lavaPool' && l.shore && baseData && !baseData[l.shore.data]?.pos16) {
        err(`Ebene lavaPool: shore.data ${l.shore.data} fehlt in base (Felsbrocken wie bei bakedMesh)`);
      }
      if (l.type === 'waterSurface' && l.ripple !== undefined && l.calm !== true) err('Ebene waterSurface: ripple nur mit calm');
      if (l.type === 'waterSurface' && l.rocks && l.calm) err('Ebene waterSurface: rocks nur ohne calm (ruhiges Wasser schäumt nicht)');
      if (l.type === 'waterSurface' && l.rocks && baseData && !baseData[l.rocks.data]?.pos16) {
        err(`Ebene waterSurface: rocks.data ${l.rocks.data} fehlt in base (Felsen wie bei bakedMesh)`);
      }
      if (l.type === 'fishSchools' && !s.layers.slice(0, s.layers.indexOf(l)).some((x) => x.type === 'waterSurface')) {
        err('Ebene fishSchools: braucht davor waterSurface');
      }
    }
    if (s.board !== undefined) for (const e of boardErrors(s.board, boards)) err(e);
  }
  if (precache > BUDGET.precacheBytes) errors.push(`vorab gespeichert ${precache} Bytes > ${BUDGET.precacheBytes}`);
  return errors;
}

/** Dateien unter backgrounds/, die weder Register noch ein Teil davon sind */
export function orphans(root, skies) {
  const dir = join(root, 'backgrounds');
  if (!existsSync(dir)) return [];
  const known = new Set(['skies.js', ...skies.flatMap((s) => (s.parts ?? []).map((p) => p.file))]);
  const all = [];
  const walk = (rel) => {
    for (const f of readdirSync(join(dir, rel))) {
      const r = rel ? `${rel}/${f}` : f;
      if (statSync(join(dir, r)).isDirectory()) walk(r); else all.push(r);
    }
  };
  walk('');
  return all.filter((f) => !known.has(f));
}
