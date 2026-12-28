// Spielelemente: 3D-Modelle für Quelle, Spiegel, Prisma, Filter, Vereiniger, Blocker und Ziel (Ticket 04 von
// .scratch/umbau/, bis dahin in index.html).
import '../kamera.js';
import { weltwerte } from './brett.js';
import { CELL, GRID, phasenZufall, wenigerBewegung } from '../konfiguration.ts';
import { skyTheme } from '../himmel/skybox.js';
import { camera, LAYER_NO_REFLECT, sceneLoop } from '../szene.js';
import { createBrushedTexture, makeMirrorStreakTexture } from '../texturen.js';
import { game, SHARED_MATERIALS } from './feld.js';
import { beamView, spotTexture } from './strahlen.js';
import { mergeGeometries, SHARED_GEOMETRIES } from '../eingabe.js';
import { AXES, dirToRotationY, MIRROR_HALF_WIDTH } from '../../logik.js';
import { alsGlobal } from '../testschnittstelle.ts';
import { welle3 } from '../welle3.js';
import { nachlesewerte } from '../../nachlesewerte.js';

const NACHLESE = nachlesewerte(welle3); // ?w3=, Paket P10

/* =====================================================================
   VERTRAG DER FELDER AM MODELL — was andere Module und Proben in userData eines Elementmodells (game.objects) lesen
   oder schreiben. Wer ein Feld umbenennt, seine Art ändert oder eines dazunimmt, führt es hier nach. Nicht genannte
   Felder (phase, glow, litTame, veil …) gehören dieser Datei allein.

   Jedes Element
   - element      Element der Logik (board.elements). Setzt: feld.js (buildElements), schleife.js (Vorwärmen). Liest:
                  fast jeder (feld, eingabe, levelfluss, aufloesung, szene, geschichte, Proben). Auch am Trefferzylinder
                  (game.hitProxies): eingabe.js (makeInteractive), feld.js (makeRefusing); liest: pickElement, Proben.
   - update       (t, dt) => …, je Bild, oder fehlt. Setzt: elemente.js. Ruft: schleife.js (animate).
   - appearFrom   Zahl, Grösse beim Beginn des Versinkens. Setzt und liest: levelfluss.js.
   Drehbare Elemente (Spiegel, Prisma, Kombinator)
   - pivot        Object3D, dreht um y (auch an festen). Setzt: elemente.js. Dreht: feld.js (rotateElement,
                  animateRotations). Liest: interaction-probe.
   - orient       (el) => …, stellt pivot ohne Animation auf die Richtung von el (auch an festen). Setzt: elemente.js;
                  ausserhalb ruft es heute niemand.
   - teller       Object3D: Gruppe des Drehtellers: Scheibe samt Fase; pivot und Leuchtring
                  hängen am Modell. Null im Würfel und an festen. Was auf dem Teller liegt und nicht mitdreht, gehört
                  hinein. Setzt: elemente.js (stelleAufSockel). Bewegt: später das Drehen, es hebt und senkt teller,
                  pivot und den Leuchtring gemeinsam um denselben Betrag.
   - tellerRadius Zahl: Radius der Scheibe oben, in 2D an jedem drehbaren Element gesetzt; sonst null wie teller. Setzt:
                  elemente.js. Liest: eingabe.js (makeInteractive, Leuchtring).
   - rotation     { from, to, t } während einer Drehung, sonst null oder fehlt. Setzt: feld.js. Liest: szene.js (pending),
                  interaction-probe, ruhetakt-probe.
   - hover        0 … 1, Leuchten unter dem Zeiger. Setzt: eingabe.js. Liest: szene.js, bildvergleich.
   - pulseT       Sekunden seit Beginn des Pulses (negativ: wartet, -1000: keiner). Setzt: eingabe.js. Liest: szene.js,
                  bildvergleich.
   - startPulse   (Verzögerung) => …, einmal aufleuchten. Setzt: eingabe.js. Ruft: levelfluss.js (updateFlow).
   - ringblitz    (verzug = 0) => …, nach verzug Sekunden blitzt der Leuchtring einmal kurz. Noch leer. Setzt: eingabe.js
                  (C füllt). Ruft: levelfluss.js (D: mit der Lichtwelle und nach «Weiter»). Feste Elemente haben das
                  Feld nicht.
   - updateHover  (dt) => …, je Bild. Setzt: eingabe.js. Ruft: schleife.js (animate).
   - warmup       (an) => …, Lichtrand und Lichtkreis zum Übersetzen zeigen. Setzt: eingabe.js. Ruft: levelfluss.js.
   Weigerung (feste mit eckigem Sockel; unter der Sperre der Führung auch drehbare)
   - sockelRand   am Modell das Mesh der roten Randleiste, an diesem Mesh selbst true. Setzt: elemente.js (Mesh), feld.js
                  (Modell, makeRefusing). Liest: feld.js (weigern), wackel-probe.
   - weigern      { t, mat, rotY } solange es wackelt, sonst null oder fehlt. Setzt: feld.js. Liest: wackel-probe,
                  geschichte-probe.
   Quelle
   - lens         Mesh der Linse, eigenes Material. Setzt: elemente.js (Farbe: faerbeLampe, auch für die Taste C);
                  aufloesung.js dämpft sie in der Spiegelung und stellt sie danach zurück.
   - lensKern     Mesh des weissen Kerns der Linse, eigenes Material; unsichtbar an der weissen Lampe, fehlt im Würfel.
                  Setzt: elemente.js. aufloesung.js dämpft es ebenso.
   - lensSave     { lens, kern }, die Farben vor dem Dämpfen. Setzt und liest: aufloesung.js.
   Prisma, Filter, Kombinator
   - events       Datensätze der Ereignisse (beamView.eventRecords), bei denen Licht weitergeht. Setzt: feld.js
                  (recomputeBeams), leert: levelfluss.js (changeLevel). Liest: elemente.js (activeColorOf).
   - mix          Farbmaske der Mischung im Kombinator (0: keine). Setzt: feld.js; liest heute niemand.
   Kristall (Ziel)
   - gem          Mesh des Steins (MeshPhysicalMaterial). Setzt: elemente.js. Liest: levelfluss.js, geschichte.js (Ort);
                  aufloesung.js dämpft emissiveIntensity in der Spiegelung, begrenzt dort den Glanz (uGlanz)
                  und stellt beides danach zurück.
   - core         Mesh des Leuchtkerns (MeshBasicMaterial). Setzt: elemente.js. aufloesung.js dämpft die Farbe ebenso.
   - reflectSave  { core, emissive, glanz, innen }, die Werte vor dem Dämpfen. Setzt und liest: aufloesung.js.
   - halo         Mesh des Lichthofs auf dem Sockel. Setzt und liest: elemente.js.
   - ringSegs     drei Meshes, die Bögen des Farbrings, je mit userData { primary: Grundfarbe 1 | 2 | 4, on: gebraucht,
                  color, partial, arrive: 0 … 1 animiert, arriveGoal: 0 | 1 }. Setzt: elemente.js, arriveGoal feld.js
                  (updateTargetGoals). Liest: szene.js (pending).
   - satisfied    die Logik meldet das Ziel erfüllt. Setzt: feld.js (recomputeBeams), levelfluss.js. Liest: feld.js.
   - arrivals     Datensätze der Treffer (beamView.eventRecords). Setzt: feld.js, leert: levelfluss.js. Liest: feld.js.
   - hitGoal      0 | 1, Licht sichtbar angekommen. Setzt: feld.js (updateTargetGoals). Liest: elemente.js, szene.js (sein
                  Vorhandensein unterscheidet dort Ziele von den übrigen).
   - hit          0 … 1, hitGoal nachgeführt. Setzt: elemente.js. Liest: levelfluss.js (gelöst ab 0,85), szene.js,
                  bildvergleich.
   - wrongMix     Farbmaske des falschen Lichts (0: keines). Setzt und liest: feld.js.
   - wrongColor   Color dazu. Setzt: feld.js. Liest: elemente.js.
   - wrongGoal    0 | 1, falsches Licht sichtbar angekommen. Setzt: feld.js. Liest: elemente.js, szene.js.
   - wrong        0 … 1, wrongGoal nachgeführt. Setzt: elemente.js. Liest: szene.js, bildvergleich.
   - flash        1 → 0, Aufblitzen: Licht und Grösse; nach einem Aufruf von stoss nur noch Licht. Setzt auf 1: levelfluss.js (Feier), geschichte.js; klingt in elemente.js ab. Liest:
                  szene.js, bildvergleich.
   - stoss        (staerke = 1, { ring = true, antwort = false } = {}) => …: ohne antwort ein Treffer (Federung, mit ring
                  der Sockelring), mit antwort die Antwort im Lösungsmoment (ohne Ring). Weckt die Schleife (Weckstelle
                  «Stoss»); mit «weniger Bewegung» bleibt die Grösse. Keine Sperrzeit. Setzt: elemente.js. Ruft: feld.js (updateTargetGoals, B) für den Treffer, levelfluss.js (D) für die Antwort.
   - zeigt        0 … 1, der Zeiger schwebt über dem Kristall: Der Farbring wird heller. Schreibt: eingabe.js (C). Liest:
                  elemente.js (A).
   - fall         Zahl ab 0, Welteinheiten über der Schwebe (0: wie immer). Setzt: levelfluss.js (D, Fall der Kristalle im
                  Aufbau). Liest: elemente.js (updateTarget).
   ===================================================================== */

/* =====================================================================
   SPIELELEMENTE — 3D-Modelle für Quelle, Spiegel und Ziel
   ===================================================================== */

const BEAM_Y = 0.42; // Höhe, auf der die Strahlen über der Platte laufen
const HALF_GRID = (GRID - 1) / 2;

/** Rasterkoordinate → Weltposition (Zellmitte auf der Platte). */
function gridToWorld(x, z, y = 0, target = new THREE.Vector3()) {
  return target.set((x - HALF_GRID) * CELL, y, (z - HALF_GRID) * CELL);
}

/**
 * Würfel-Level: Rasterpunkt (auch Zwischenpunkte von Strahlen) → Welt. Die Zellen liegen mittig im Würfel, der auf
 * der Platte steht: die unterste Zellmitte eine halbe Zelle über der Platte (CUBE_FLOOR), jede weitere eine Zelle
 * höher – so passen auch senkrechte Ringe der untersten Ebene (Radius mit Marken 0.58) über die Platte.
 * Waagrecht mittig wie das 2D-Feld.
 */
const CUBE_FLOOR = CELL / 2;
function cubeToWorld(x, y, z, size, target = new THREE.Vector3()) {
  const half = (size - 1) / 2;
  return target.set((x - half) * CELL, CUBE_FLOOR + y * CELL, (z - half) * CELL);
}

/** Strahlpunkt eines Abschnitts oder Ereignisses in Weltkoordinaten (2D: auf Strahlhöhe). */
function beamPointToWorld(x, y, z, target) {
  return y === undefined ? gridToWorld(x, z, BEAM_Y, target) : cubeToWorld(x, y, z, game.board.size, target);
}

/** Normale aus der Logik als Weltvektor (2D: [nx, nz], Würfel: [nx, ny, nz]). */
const normalToWorld = (n, target = new THREE.Vector3()) => (n.length === 3 ? target.fromArray(n) : target.set(n[0], 0, n[1]));

/**
 * Würfel-Level: Lage eines Elementmodells. Die Modelle sind für die 2D-Platte gebaut (Sockel unten, Optik auf
 * Strahlhöhe, Drehung um ihr lokales y). Die Basis (u, a, v) der Drehachse (AXES) dreht lokales x, y, z in die
 * Drehebene; der Ursprung liegt so, dass die Optik in der Zellmitte sitzt.
 */
const _axisBasis = new THREE.Matrix4();
function placeInCube(obj, el, size) {
  const { u, a, v } = AXES[el.axis];
  _axisBasis.makeBasis(new THREE.Vector3(...u), new THREE.Vector3(...a), new THREE.Vector3(...v));
  obj.quaternion.setFromRotationMatrix(_axisBasis);
  cubeToWorld(el.x, el.y, el.z, size, obj.position).addScaledVector(new THREE.Vector3(...a), -BEAM_Y);
}

/**
 * 0 … 1: wie stark eine Farbe gedämpft werden soll, weil sie hell ist. Helle Farben (Weiss, Gelb,
 * Cyan, Grün) überschreiten die Bloom-Schwelle viel stärker als Rot, Blau oder Magenta.
 */
function brightTame(c) {
  const lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  return THREE.MathUtils.smoothstep(lum, 0.35, 0.95);
}

// Linear (THREE.Color), satt: Nebenkanäle nahe 0. Früher lagen sie bei 0.2 (im Bild Mint, Lachs, Lavendel), und es war
// schwer zu sehen, welche Farbe wohin muss (Wunsch 10.11.2026). Cyan liegt näher bei Blau (G 0.55): mit mehr Grün
// bleichte die Tonwertabbildung (ACES) seinen Kern fast weiss. Gleich dick wirken die Strahlen über BEAM_EVEN.
const COLOR_RGB = {
  1: new THREE.Color(1.0, 0.035, 0.02),  // Rot
  2: new THREE.Color(0.04, 1.0, 0.07),   // Grün
  3: new THREE.Color(1.0, 0.7, 0.0),     // Gelb
  4: new THREE.Color(0.03, 0.13, 1.0),   // Blau
  5: new THREE.Color(1.0, 0.03, 0.9),    // Magenta
  6: new THREE.Color(0.0, 0.55, 1.0),    // Cyan
  7: new THREE.Color(1.0, 0.97, 0.92),   // Weiss (minimal warm)
};

const brushedTex = createBrushedTexture(256);
brushedTex.repeat.set(2, 2);

const MAT = {
  metalDark: new THREE.MeshStandardMaterial({
    // brünierter Stahl. Mit mattem Anteil zeichnet das Hauptlicht die Form, statt dass sie schwarz bleibt
    color: 0x4a4e5a, metalness: 0.35, roughness: 0.5, roughnessMap: brushedTex, envMapIntensity: 1.1,
  }),
  metalBright: new THREE.MeshStandardMaterial({
    color: 0xb9bac4, metalness: 1, roughness: 0.3, roughnessMap: brushedTex, envMapIntensity: 1.25,
  }),
  mirror: new THREE.MeshStandardMaterial({
    color: 0xf2f4ff, metalness: 1, roughness: 0.03, envMap: null, envMapIntensity: 1.7, // envMap: seitenstart
    emissive: 0xdfe6ff, emissiveIntensity: 0.22, emissiveMap: makeMirrorStreakTexture(),
  }),
  // Rahmen des Spiegels: schwarz lackiert, leichter Glanz
  frameBlack: new THREE.MeshStandardMaterial({ color: 0x0a0a0d, metalness: 0.3, roughness: 0.32, envMapIntensity: 0.9 }),
  stone: new THREE.MeshStandardMaterial({ color: 0x34373f, metalness: 0, roughness: 0.6, envMapIntensity: 0.7 }),
  // satiniertes Silber: Kappe und Band des Blockers. Zur Hälfte matt: Mit Metallwert 1 spiegelt eine
  // Fläche nach oben den dunklen Raum (schwarz), eine geneigte die Deckenleuchte (blüht)
  satin: new THREE.MeshStandardMaterial({ color: 0xb9bac4, metalness: 0.5, roughness: 0.55, envMapIntensity: 0.45 }),
  // Fase an Teller und Sockel: dunkler als satin, sonst wird aus dem Teller eine helle Scheibe, und der Strichring geht unter
  fase: new THREE.MeshStandardMaterial({ color: 0x7e828e, metalness: 0.4, roughness: 0.7, envMapIntensity: 0.35 }),
  // Kante des Spiegels (Kopfschiene und Rahmenfase): halb so hell wie fase, damit sie ruhiger ist als die Kanten an
  // Teller und Sockel und am Spiegel Glas und Streifen das Helle bleiben
  spiegelkante: new THREE.MeshStandardMaterial({ color: 0x5a5d66, metalness: 0.4, roughness: 0.7, envMapIntensity: 0.35 }),
  // Stein des Blockers, flache Facetten
  blockerStone: new THREE.MeshStandardMaterial({ color: 0x4b4f5a, roughness: 0.75, metalness: 0, envMapIntensity: 0.6, flatShading: true }),
  // Streifen in der Kopfschiene drehbarer Spiegel: Farbe und Helligkeit des Leuchtrings (makeInteractive) in Ruhe
  turnStripe: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.66, 0.7, 0.8).multiplyScalar(0.85), fog: false }),
  lens: new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.97, 0.92).multiplyScalar(5.5) }),
};

/**
 * Licht der Welt: drei Farben je Himmel (weltwerte in brett.js) kommen zum Raum dazu, mit der Formel des
 * Raums (buildEnvironment): matt nach der Höhe der Flächennormale, im Glanz nach der Spiegelrichtung. Flächen, die nach
 * oben zeigen, bekommen nichts: Die Oberseiten von Teller und Sockel bleiben so dunkel, dass Strichring und rote Linie
 * darauf stehen. Das Licht vom Boden (Sand, Glut) trifft nur, was nach unten zeigt, und den untersten Rand senkrechter
 * Flächen; sonst färbte es Stützen und Füsse ganz ein, und Metall läse sich wie Holz. uWeltOben
 * dunkelt die Oberseiten von Teller und Sockel ab. Ein Text für alle Stein-Materialien (ein Programm je Art).
 */
function steinShader(shader) {
  for (const name of ['uWeltBoden', 'uWeltHorizont', 'uWeltZenit', 'uWeltAnteil', 'uWeltOben']) shader.uniforms[name] = weltwerte[name];
  shader.fragmentShader = shader.fragmentShader.replace('void main() {', `
    uniform vec3 uWeltBoden, uWeltHorizont, uWeltZenit;
    uniform float uWeltAnteil, uWeltOben;
    vec3 weltLicht(float h, float boden) {
      float unten = 1.0 - smoothstep(-0.6, 0.0, h);
      return ((1.0 - unten) * mix(uWeltHorizont, uWeltZenit, smoothstep(-0.2, 0.9, h)) + unten * boden * uWeltBoden) * uWeltAnteil;
    }
    void main() {`).replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      float weltHoch = inverseTransformDirection(geometry.normal, viewMatrix).y;
      float weltTeil = 1.0 - smoothstep(0.75, 0.95, weltHoch);
      float weltY = (vec4(-vViewPosition, 0.0) * viewMatrix).y + cameraPosition.y; // Höhe über dem Brett
      float weltBoden = max(smoothstep(0.2, 0.8, -weltHoch), 1.0 - smoothstep(0.0, 0.045, weltY));
      iblIrradiance += PI * weltTeil * weltLicht(weltHoch - 0.3, weltBoden);
      radiance += weltTeil * weltLicht(inverseTransformDirection(normalize(mix(reflect(-geometry.viewDir, geometry.normal),
        geometry.normal, material.roughness * material.roughness)), viewMatrix).y, weltBoden);
      float weltOben = mix(1.0, uWeltOben, (1.0 - weltTeil) * (1.0 - smoothstep(0.08, 0.12, weltY))); // nur Teller und Sockel
      material.diffuseColor *= weltOben;
      reflectedLight.directDiffuse *= weltOben;`);
}
for (const m of [MAT.metalDark, MAT.metalBright, MAT.stone, MAT.satin, MAT.fase, MAT.spiegelkante, MAT.blockerStone]) m.onBeforeCompile = steinShader;

/**
 * Glas des Spiegels. Die Streifen gleiten waagrecht mit dem Blick (gleiten × Blickrichtung · Spiegelachse) und
 * blitzen während einer Drehung kurz auf spitze: Zwischen zwei 45°-Stellungen ist sin²(4 · Winkel) grösser als null, in
 * jeder Stellung null; das braucht keinen Wert je Spiegel. Dazu höchstens zenit der Zenitfarbe der Welt, nie dunkler als
 * ohne sie und unter grenze (sonst blühte das Glas).
 */
const SPIEGELGLAS = { gleiten: 0.35, spitze: 0.6, zenit: NACHLESE.zenit, grenze: 0.45 };
function spiegelShader(shader) {
  const s = SPIEGELGLAS, f = (x) => x.toFixed(4);
  shader.uniforms.uWeltZenit = weltwerte.uWeltZenit;
  shader.uniforms.uWeltAnteil = weltwerte.uWeltAnteil;
  shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying float vGleit, vSpitze;\nvoid main() {')
    .replace('#include <project_vertex>', `#include <project_vertex>
      vGleit = ${f(s.gleiten)} * dot(normalize(-mvPosition.xyz), normalize((modelViewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz));
      vec3 achse = normalize((modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
      achse *= achse;
      vSpitze = 4.0 * dot(achse, achse) - 3.0; // cos(4 · Winkel) in jeder Drehebene
      vSpitze = 1.0 - vSpitze * vSpitze;`);
  shader.fragmentShader = shader.fragmentShader.replace('void main() {', `uniform vec3 uWeltZenit;
    uniform float uWeltAnteil;
    varying float vGleit, vSpitze;
    void main() {`).replace('#include <emissivemap_fragment>', `
      totalEmissiveRadiance *= texture2D(emissiveMap, vec2((vUv.x + 0.5 - vGleit) * 0.5, vUv.y)).rgb
        * mix(1.0, ${f(s.spitze / MAT.mirror.emissiveIntensity)}, vSpitze);`)
    .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      radiance = max(radiance, min(mix(radiance, uWeltZenit * envMapIntensity, ${f(s.zenit)} * uWeltAnteil),
        vec3(${f(s.grenze)} * envMapIntensity)));`);
}
MAT.mirror.onBeforeCompile = spiegelShader;

/**
 * Phase, mit der Kristalle und Filter atmen (0..1). Das Vorwärm-Brett (ohnePhasen) zieht nicht aus der
 * Folge: Mit ?t= hinge die Drehung der Steine sonst davon ab, was es zeigt.
 */
let phasenFest = false;
const phase = () => (phasenFest ? 0.5 : phasenZufall());
function ohnePhasen(baue) {
  phasenFest = true;
  try { baue(); } finally { phasenFest = false; }
}

/** Einmal gebaute Geometrien, geteilt von allen Elementen (SHARED_GEOMETRIES: disposeTree lässt sie stehen). */
const geteilt = new Map();
function geteilteGeometrie(name, baue) {
  let geo = geteilt.get(name);
  if (!geo) {
    geteilt.set(name, geo = baue());
    SHARED_GEOMETRIES.add(geo);
  }
  return geo;
}
/** Kantig: eine Normale je Fläche statt der gerundeten (Zylinder mit wenigen Seiten); bleibt indiziert (mergeGeometries). */
function kantig(geo) {
  const flach = geo.toNonIndexed();
  geo.dispose();
  flach.clearGroups();
  flach.computeVertexNormals();
  flach.setIndex([...Array(flach.attributes.position.count).keys()]);
  return flach;
}

/**
 * Senkrechter Körper über einem konvexen Umriss ([x, z], …) von unten bis oben, die Kanten der beiden Deckflächen unter
 * 45° gefast (Breite der Fase). Flache Normalen, indiziert. uv.x: 1 auf den Schliffkanten (Fasen und Flächen des
 * Umrisses, die schmaler sind als zwei Fasen), sonst 0 (glasShader).
 */
function gefast(umriss, unten, oben, fase) {
  const n = umriss.length, d = fase * Math.SQRT1_2, mitte = [0, 1].map((k) => umriss.reduce((s, p) => s + p[k], 0) / n);
  const kante = (i) => { // Gerade der Kante i, um d nach innen: Normale (nach innen) und Abstand
    const [ax, az] = umriss[i], [bx, bz] = umriss[(i + 1) % n], l = Math.hypot(bx - ax, bz - az);
    let nx = (az - bz) / l, nz = (bx - ax) / l;
    if (nx * (mitte[0] - ax) + nz * (mitte[1] - az) < 0) { nx = -nx; nz = -nz; }
    return [nx, nz, nx * ax + nz * az + d];
  };
  const innen = umriss.map((_, i) => { // Schnitt der beiden versetzten Kanten an der Ecke i
    const [a, b, c] = kante((i + n - 1) % n), [e, f, g] = kante(i), det = a * f - b * e;
    return [(c * f - b * g) / det, (a * g - c * e) / det];
  });
  const ringe = [[innen, unten], [umriss, unten + d], [umriss, oben - d], [innen, oben]]
    .map(([p, y]) => p.map(([x, z]) => new THREE.Vector3(x, y, z)));
  const m = new THREE.Vector3(mitte[0], (unten + oben) / 2, mitte[1]), pos = [], uv = [];
  const ab = new THREE.Vector3(), ac = new THREE.Vector3();
  const dreieck = (a, b, c, schliff = 0) => { // Umlauf so, dass die Normale nach aussen zeigt
    const aussen = ab.subVectors(b, a).cross(ac.subVectors(c, a)).dot(ac.copy(a).sub(m)) > 0;
    for (const p of aussen ? [a, b, c] : [a, c, b]) { pos.push(p.x, p.y, p.z); uv.push(schliff, 0); }
  };
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, schliff = k !== 1 || ringe[1][i].distanceTo(ringe[1][j]) < 2 * fase ? 1 : 0;
    dreieck(ringe[k][i], ringe[k][j], ringe[k + 1][j], schliff);
    dreieck(ringe[k][i], ringe[k + 1][j], ringe[k + 1][i], schliff);
  }
  for (const r of [ringe[0], ringe[3]]) for (let i = 1; i < n - 1; i++) dreieck(r[0], r[i], r[i + 1]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  geo.setIndex([...Array(pos.length / 3).keys()]);
  return geo;
}

function shadowed(mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Würfel-Level (Prototyp): Die Elemente schweben, Sockel passen dort nicht. Statt des Drehtellers liegt ein Ring in
 * der Drehebene um das Element (mit 45°-Marken), zwei Achszapfen zeigen die Drehachse auch dann, wenn man den Ring
 * von der Kante sieht. Feste Elemente haben statt des eckigen Sockels einen eckigen Rahmen mit rotem Rand.
 * Alles in lokalen Koordinaten des 2D-Modells (lokal y = Drehachse, Optik auf BEAM_Y).
 */
const CUBE_MOUNT = { ring: 0.52, tube: 0.011, tick: 0.06, pin: [0.27, 0.44], frame: 0.98, bar: 0.03 };
const inCube = () => game.board?.dim === 3;

function makeCubeRing() {
  const g = new THREE.Group();
  const R = CUBE_MOUNT.ring;
  const ring = shadowed(new THREE.Mesh(new THREE.TorusGeometry(R, CUBE_MOUNT.tube, 8, 96), MAT.metalBright));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = BEAM_Y;
  g.add(ring);
  for (let i = 0; i < 8; i++) { // 45°-Marken, nach aussen
    const a = i * Math.PI / 4;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(CUBE_MOUNT.tick, 0.014, 0.014), MAT.metalBright);
    tick.position.set(Math.cos(a) * (R + CUBE_MOUNT.tick / 2), BEAM_Y, Math.sin(a) * (R + CUBE_MOUNT.tick / 2));
    tick.rotation.y = -a;
    g.add(tick);
  }
  const [p0, p1] = CUBE_MOUNT.pin;
  for (const s of [-1, 1]) { // Achszapfen über und unter dem Element
    const pin = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, p1 - p0, 12), MAT.metalBright));
    pin.position.y = BEAM_Y + s * (p0 + p1) / 2;
    const knob = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 10), MAT.metalBright));
    knob.position.y = BEAM_Y + s * p1;
    g.add(pin, knob);
  }
  return g;
}

function makeCubeFrame() {
  const g = new THREE.Group();
  const s = CUBE_MOUNT.frame, t = CUBE_MOUNT.bar, e = s / 2 - t / 2, w = FIXED_EDGE.wuerfel;
  const { edgeMat } = fixedBase();
  for (const [bw, bd, x, z, along] of [[s, t, 0, -e, 'x'], [s, t, 0, e, 'x'], [t, s - 2 * t, -e, 0, 'z'], [t, s - 2 * t, e, 0, 'z']]) {
    const bar = shadowed(new THREE.Mesh(new THREE.BoxGeometry(bw, t, bd), MAT.metalDark));
    bar.position.set(x, BEAM_Y, z);
    // roter Rand: schmaler Streifen mitten im Profil, schaut oben und unten knapp heraus
    const edge = new THREE.Mesh(along === 'x' ? new THREE.BoxGeometry(bw, t + 0.006, w) : new THREE.BoxGeometry(w, t + 0.006, bd), edgeMat);
    edge.position.copy(bar.position);
    edge.raycast = () => {};
    edge.layers.set(LAYER_NO_REFLECT);
    g.add(bar, edge);
  }
  return g;
}

/**
 * Helle Kante an Drehteller und festem Sockel: 45°, breit in der Draufsicht. Sie liegt aussen: Oben
 * behält der Körper seine Grösse, so bleiben Strichring und rote Linie, wo sie sind; unten wird er um die Fase breiter.
 */
const FASE = 0.03;

/** Runder Metallsockel (Drehteller), auf dem jedes drehbare Element steht. */
function makePedestal(radius = 0.34) {
  if (inCube()) return makeCubeRing();
  const g = new THREE.Group();
  const hoehe = 0.06;
  g.add(shadowed(new THREE.Mesh(geteilteGeometrie(`teller-${radius}`, () => mergeGeometries([
    new THREE.CylinderGeometry(radius, radius, hoehe, 64).translate(0, hoehe / 2, 0),
    new THREE.CylinderGeometry(radius + FASE, radius + FASE, hoehe - FASE, 64).translate(0, (hoehe - FASE) / 2, 0),
  ])), MAT.metalDark)));
  g.add(shadowed(new THREE.Mesh(geteilteGeometrie(`teller-fase-${radius}`, () =>
    new THREE.CylinderGeometry(radius, radius + FASE, FASE, 64, 1, true).translate(0, hoehe - FASE / 2, 0)), MAT.fase)));
  return g;
}

/**
 * Stellt ein Element mit Richtung auf seinen Sockel: drehbar auf den Drehteller (radius), fest auf den Steinblock. Setzt
 * u.teller und u.tellerRadius (Vertrag oben): null, wo kein Drehteller ist (fest, Würfel).
 */
function stelleAufSockel(root, el, radius) {
  const sockel = el.fixed ? makeFixedBase() : makePedestal(radius);
  const drehteller = !el.fixed && !inCube();
  root.add(sockel);
  root.userData.teller = drehteller ? sockel : null;
  root.userData.tellerRadius = drehteller ? radius : null;
}

/**
 * Fester Sockel für alles, was sich nicht drehen lässt (Quelle, Ziel, Filter, fester Spiegel; auch ein festes Prisma
 * oder ein fester Kombinator): eckiger, dunkler Steinblock mit schmalem rot leuchtendem Rand – kein Drehteller.
 * Formensprache: rund mit weissem Leuchtring = drehbar, eckig mit rotem Rand = fest (auf dem Handy waren die feinen
 * Drehmarken unsichtbar).
 */
const FIXED_BASE_SIZE = 0.66;
const FIXED_BASE_TOP = 0.07;  // Oberkante des Steinblocks (Teller: 0.06) – Ringe und Lichthöfe liegen knapp darüber
/**
 * Randleiste: feine Linie, flach knapp über dem Block; Oberkante 0.079 – knapp über dem Lichthof des Ziels
 * (FIXED_BASE_TOP + 0.008), sonst flimmert sein Rand. width: unter 0,026 zerfällt eine Linie am Handy; wuerfel: der
 * Streifen im Rahmen der Würfel-Level. Rot weit unter der Bloom-Schwelle: ruhig und unaufdringlich. Wenig Grün- und
 * Blauanteil – das ACES im finalPass zieht helles Rot sonst ins Orange. Auf hellem Grund (uWeltHell) ist es satter (dunkel,
 * hell), und die Silberkante des Sockels tritt zurück (kante: Faktor). color: die Farbe von jetzt, festNachWelt führt sie
 * nach; in Würfel-Levels, ohne Sockel, bleibt sie stehen.
 */
const FIXED_EDGE = {
  width: 0.028, wuerfel: 0.017, height: 0.010, inset: 0.012, color: new THREE.Color(0.42, 0.06, 0.07),
  dunkel: new THREE.Color(0.36, 0.05, 0.06), hell: new THREE.Color(0.8, 0.02, 0.03), kante: 0.6,
};
/** Farben von Randleiste und Silberkante nach dem Grund, vor dem Zeichnen gesetzt, geteilt von allen festen Sockeln. */
function festNachWelt() {
  const hell = weltwerte.uWeltHell.value, { edgeMat, faseMat } = fixedBase();
  edgeMat.color.lerpColors(FIXED_EDGE.dunkel, FIXED_EDGE.hell, hell);
  FIXED_EDGE.color.copy(edgeMat.color); // die Weigerung (feld.js) geht von ihr aus
  faseMat.color.copy(MAT.fase.color).multiplyScalar(1 + (FIXED_EDGE.kante - 1) * hell);
}
// Randleiste (Geometrie, Material) und Material der Silberkante, geteilt von allen festen Sockeln (beim ersten Gebrauch gebaut)
let fixedBaseParts = null;
function fixedBase() {
  if (fixedBaseParts) return fixedBaseParts;
  const size = FIXED_BASE_SIZE, { width: t, height: h, inset } = FIXED_EDGE;
  // eckiger Rand oben, knapp innerhalb der Blockkante: macht die Form "eckig = fest" auch auf dem dunklen Boden lesbar
  const outer = size - 2 * inset, e = outer / 2 - t / 2, y = FIXED_BASE_TOP - 0.001 + h / 2;
  const edgeGeo = mergeGeometries([[outer, t, 0, -e], [outer, t, 0, e], [t, outer - 2 * t, -e, 0], [t, outer - 2 * t, e, 0]]
    .map(([w, d, x, z]) => new THREE.BoxGeometry(w, h, d).translate(x, y, z)));
  const edgeMat = new THREE.MeshBasicMaterial({ color: FIXED_EDGE.color, fog: false });
  SHARED_GEOMETRIES.add(edgeGeo);
  SHARED_MATERIALS.add(edgeMat);
  const faseMat = MAT.fase.clone();
  faseMat.onBeforeCompile = steinShader; // clone lässt es weg; dasselbe Programm wie MAT.fase
  SHARED_MATERIALS.add(faseMat);
  return fixedBaseParts = { edgeGeo, edgeMat, faseMat };
}
/** Drei Draw-Calls: Block, Fase, Randleiste (alle Geometrien geteilt). */
function makeFixedBase() {
  if (inCube()) return makeCubeFrame();
  const { edgeGeo, edgeMat, faseMat } = fixedBase();
  const g = new THREE.Group();
  const unten = FIXED_BASE_SIZE + 2 * FASE, hoehe = FIXED_BASE_TOP - FASE;
  g.add(shadowed(new THREE.Mesh(geteilteGeometrie('sockel', () => mergeGeometries([
    new THREE.BoxGeometry(FIXED_BASE_SIZE, FIXED_BASE_TOP, FIXED_BASE_SIZE).translate(0, FIXED_BASE_TOP / 2, 0),
    new THREE.BoxGeometry(unten, hoehe, unten).translate(0, hoehe / 2, 0),
  ])), MAT.stone)));
  g.add(shadowed(new THREE.Mesh(geteilteGeometrie('sockel-fase', () => kantig(
    new THREE.CylinderGeometry(FIXED_BASE_SIZE * Math.SQRT1_2, unten * Math.SQRT1_2, FASE, 4, 1, true)
      .rotateY(Math.PI / 4).translate(0, FIXED_BASE_TOP - FASE / 2, 0))), faseMat)));
  g.children[0].onBeforeRender = festNachWelt; // der Block kommt vor Fase und Leiste
  // Leuchtrand nicht in der Bodenspiegelung (wie der Leuchtring der drehbaren Elemente)
  const edge = new THREE.Mesh(edgeGeo, edgeMat);
  edge.raycast = () => {};
  edge.layers.set(LAYER_NO_REFLECT);
  edge.userData.sockelRand = true; // makeRefusing: das Element weigert sich beim Antippen
  g.add(edge);
  return g;
}

/** Lichtquelle: schlanker Scheinwerfer auf einer Säule, Linse strahlt in +x. */
function makeSource(el) {
  const root = new THREE.Group();
  root.add(makeFixedBase());

  const head = new THREE.Group();
  head.rotation.y = dirToRotationY(el.dir);
  root.add(head);

  if (inCube()) wuerfelLampe(root, head);
  else lampeMitFarbe(root, head, el.color);
  return root;
}

/** Lampe der Würfel-Level: ohne Säule, die Linse weiss. Setzt u.lens. */
function wuerfelLampe(root, head) {
  const housing = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.15, 0.5, 40), MAT.metalDark));
  housing.rotation.z = Math.PI / 2;
  housing.position.set(-0.04, BEAM_Y, 0);
  head.add(housing);

  // Kühlrippen
  for (let i = 0; i < 4; i++) {
    const fin = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 8, 40), MAT.metalBright));
    fin.rotation.y = Math.PI / 2;
    fin.position.set(-0.24 + i * 0.07, BEAM_Y, 0);
    head.add(fin);
  }

  const bezel = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 12, 48), MAT.metalBright));
  bezel.rotation.y = Math.PI / 2;
  bezel.position.set(0.21, BEAM_Y, 0);
  head.add(bezel);

  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.11, 40), MAT.lens.clone());
  lens.rotation.y = Math.PI / 2;
  lens.position.set(0.212, BEAM_Y, 0);
  head.add(lens);

  root.userData.lens = lens;
}

/**
 * Linse in der Strahlfarbe: stark ist die Helligkeit je Farbe (mit mehr kippt Rot ins Orange, Cyan ins Weisse), helle
 * Farben sind dazu bis zu daempfung schwächer (brightTame), weiss der Weissanteil. Kern: weisse Scheibe in der Mitte,
 * damit die Lampe brennt. Die weisse Lampe hat keinen: Ihre ganze Linse brennt weiss (MAT.lens).
 */
const LINSE = { stark: { 1: 2, 2: 2.6, 3: 3, 4: 4, 5: 2.6, 6: 3 }, daempfung: 0.45, weiss: 0.01, kernRadius: 0.04, kern: 5.5 };
/** Lampe mit farbiger Linse. Alles helle Metall ist ein Netz; das macht Platz für den Kern. Setzt u.lens, u.lensKern, u.schauglas. */
function lampeMitFarbe(root, head, maske) {
  // Schauglas: die Farbe auch von hinten; Scheibe mit Dicke, damit sie von oben als Streifen zu sehen ist
  const glas = root.userData.schauglas = new THREE.Mesh(geteilteGeometrie('schauglas', () => new THREE.CylinderGeometry(0.06, 0.06, 0.05, 24)
    .rotateZ(Math.PI / 2).translate(-0.3, BEAM_Y, 0)), new THREE.MeshBasicMaterial());
  head.add(glas);
  head.add(shadowed(new THREE.Mesh(geteilteGeometrie('lampe-hell', () => {
    const teile = [0, 1, 2, 3].map((i) => new THREE.TorusGeometry(0.15, 0.012, 8, 40).rotateY(Math.PI / 2).translate(-0.24 + i * 0.07, BEAM_Y, 0));
    teile.push(new THREE.TorusGeometry(0.13, 0.022, 12, 48).rotateY(Math.PI / 2).translate(0.21, BEAM_Y, 0));
    teile.push(new THREE.CylinderGeometry(0.05, 0.065, BEAM_Y - 0.05, 24).translate(0, 0.06 + (BEAM_Y - 0.05) / 2 - 0.02, 0));
    return mergeGeometries(teile);
  }), MAT.metalBright)));
  head.add(shadowed(new THREE.Mesh(geteilteGeometrie('lampe-gehaeuse', () => new THREE.CylinderGeometry(0.135, 0.15, 0.5, 40)
    .rotateZ(Math.PI / 2).translate(-0.04, BEAM_Y, 0)), MAT.metalDark)));
  const scheibe = (radius, x, mat) => {
    const mesh = new THREE.Mesh(geteilteGeometrie(`lampe-scheibe-${radius}`, () => new THREE.CircleGeometry(radius, 40).rotateY(Math.PI / 2)), mat);
    mesh.position.set(x, BEAM_Y, 0);
    head.add(mesh);
    return mesh;
  };
  root.userData.lens = scheibe(0.11, 0.212, MAT.lens.clone());
  root.userData.lensKern = scheibe(LINSE.kernRadius, 0.215, new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(LINSE.kern) }));
  faerbeLampe(root, maske);
}
/** Linse, Kern und Schauglas der Lampe auf die Farbe maske (Aufbau, Taste C); im Würfel nur die Linse. */
function faerbeLampe(root, maske) {
  const { lens, lensKern, schauglas } = root.userData, farbe = COLOR_RGB[maske];
  if (!lensKern) { lens.material.color.copy(farbe).multiplyScalar(LINSE.kern); return; }
  schauglas.material.color.copy(farbe).multiplyScalar(0.9);
  lensKern.visible = maske !== 7;
  if (maske === 7) lens.material.color.copy(MAT.lens.color);
  else lens.material.color.copy(farbe).lerp(_weiss, LINSE.weiss).multiplyScalar(LINSE.stark[maske] * (1 - LINSE.daempfung * brightTame(farbe)));
}
const _weiss = new THREE.Color(1, 1, 1);

/** Spiegel: schmaler schwarzer Rahmen, silbrige Fläche mit Lichtstreifen, auf Drehteller (fest: Steinblock). */
function makeMirror(el) {
  const root = new THREE.Group();
  stelleAufSockel(root, el, 0.4);

  const pivot = new THREE.Group();
  pivot.rotation.y = dirToRotationY(el.rot);
  root.add(pivot);
  if (inCube()) wuerfelSpiegel(pivot);
  else flacherSpiegel(pivot, !el.fixed);

  root.userData.pivot = pivot;
  root.userData.orient = (e) => { pivot.rotation.y = dirToRotationY(e.rot); };
  return root;
}

const SPIEGEL = { W: MIRROR_HALF_WIDTH * 2 * CELL, H: 0.6, P: 0.034, bottom: BEAM_Y - 0.3 }; // Breite, Höhe, Profil des Rahmens, Unterkante

/** Spiegel der Würfel-Level: Rahmen aus vier Leisten und Glas, ohne Stützen und Kopfschiene. */
function wuerfelSpiegel(pivot) {
  const { W, H, P, bottom } = SPIEGEL;
  const bar = (w, h, x, y) => {
    const m = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), MAT.frameBlack));
    m.position.set(x, y, 0);
    pivot.add(m);
  };
  bar(W, P, 0, bottom + P / 2);
  bar(W, P, 0, bottom + H - P / 2);
  bar(P, H, -W / 2 + P / 2, bottom + H / 2);
  bar(P, H, W / 2 - P / 2, bottom + H / 2);
  const glass = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W - P * 1.4, H - P * 1.4, 0.012), MAT.mirror));
  glass.position.y = bottom + H / 2;
  pivot.add(glass);
}

/**
 * Kopfschiene: Die Kamera steht über dem Stein, von oben ist der Spiegel sonst ein Haarstrich. T-Profil auf der Oberkante,
 * bündig mit dem Rahmen; auf drehbaren Spiegeln darin ein leuchtender Streifen (rand: Abstand von den Enden). Abgestimmt
 * am Handy: Eine Linie unter 0,026 zerfällt dort.
 */
const SCHIENE = { breit: 0.06, hoch: 0.02, streifen: 0.026, rand: 0.03 };
/**
 * Fase aussen am Rahmen, beidseits unter 45°: tief ist ihr Mass in Tiefe und Breite, schräg gemessen so breit wie
 * die des Sockels. Der Rahmen wird dafür um rand grösser; das Glas behält seine Grösse. halb: halbe Tiefe des Rahmens,
 * tiefer als die Schiene breit ist: Von der Kante sähe man sonst nur sie.
 */
const RAHMENFASE = { tief: FASE * Math.SQRT1_2, halb: 0.042, rand: 0.012 };
/** Vier schräge Flächen je Seite um ein Rechteck b × h (Mitte auf Höhe y), aussen in z = 0. */
function rahmenFase(b, h, y) {
  const { tief: t, halb } = RAHMENFASE, pos = [], uv = [];
  const ecke = (k, e, z) => [[-1, -1], [1, -1], [1, 1], [-1, 1]][k % 4].map((v, i) => v * ((i ? h : b) / 2 - e) + (i ? y : 0)).concat(z);
  for (const z of [1, -1]) for (let k = 0; k < 4; k++) {
    const [a, c, d, e] = [ecke(k, 0, 0), ecke(k + 1, 0, 0), ecke(k + 1, t, z * halb), ecke(k, t, z * halb)];
    for (const p of z > 0 ? [a, c, d, a, d, e] : [a, d, c, a, e, d]) { pos.push(...p); uv.push(p[0], p[1]); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  geo.setIndex([...Array(pos.length / 3).keys()]);
  return geo;
}
/**
 * Rahmen samt Stützen, Glas, Kante (Fase und Schiene), Streifen: je ein Netz im Drehkörper. Die Kante ist matt und dunkler
 * als das Glas: Hell am Spiegel sind nur Glas und Streifen.
 */
function flacherSpiegel(pivot, drehbar) {
  const { W, H, P, bottom } = SPIEGEL, oben = bottom + H, mitte = bottom + H / 2, s = SCHIENE, { tief, halb, rand } = RAHMENFASE;
  // schwarze Leisten: aussen bis zum Beginn der Fase
  const b = W + 2 * (rand - tief), h = H + 2 * (rand - tief), p = P + rand - tief;
  const aussen = W + 2 * rand;
  pivot.add(shadowed(new THREE.Mesh(geteilteGeometrie('spiegel-rahmen', () => mergeGeometries([
    ...[[b, p, 0, mitte - h / 2 + p / 2], [b, p, 0, mitte + h / 2 - p / 2], [p, h, -b / 2 + p / 2, mitte], [p, h, b / 2 - p / 2, mitte]]
      .map(([w, hoch, x, y]) => new THREE.BoxGeometry(w, hoch, 2 * halb).translate(x, y, 0)),
    ...[-0.22, 0.22].map((x) => new THREE.CylinderGeometry(...NACHLESE.fuss, bottom - 0.06, 12).translate(x, 0.06 + (bottom - 0.06) / 2, 0)),
  ])), MAT.frameBlack)));
  const glass = shadowed(new THREE.Mesh(geteilteGeometrie('spiegel-glas', () => new THREE.BoxGeometry(W - P * 1.4, H - P * 1.4, 0.012)), MAT.mirror));
  glass.position.y = mitte;
  pivot.add(glass);
  pivot.add(shadowed(new THREE.Mesh(geteilteGeometrie('spiegel-kante', () => mergeGeometries([
    new THREE.BoxGeometry(aussen, s.hoch, s.breit).translate(0, oben + s.hoch / 2, 0), rahmenFase(aussen, H + 2 * rand, mitte),
    ...(NACHLESE.knauf ? [-1, 1].map((k) => new THREE.SphereGeometry(NACHLESE.knauf, 16, 12).translate(k * aussen / 2, oben + s.hoch / 2, 0)) : []),
  ])), MAT.spiegelkante)));
  if (!drehbar) return;
  const streifen = new THREE.Mesh(geteilteGeometrie('spiegel-streifen', () => new THREE.PlaneGeometry(aussen - 2 * s.rand, s.streifen)
    .rotateX(-Math.PI / 2).translate(0, oben + s.hoch + 0.002, 0)), MAT.turnStripe);
  streifen.raycast = () => {};
  streifen.layers.set(LAYER_NO_REFLECT); // wie der Leuchtring
  pivot.add(streifen);
}

/** Brillantschliff als Lathe-Profil (unten Spitze, oben Tafel), facettiert durch flatShading. */
function makeGemGeometry(radius, profil) {
  const geo = new THREE.LatheGeometry(profil.map(([x, y]) => new THREE.Vector2(x, y).multiplyScalar(radius)), 8);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Kristall: Ein Edelstein wirkt satt, weil er überwiegend dunkel-farbig ist und nur kleine
 * Flächen blitzen. profil: Tafel 55 % des Radius, hohe Krone; koerper: Anteil der reinen Strahlfarbe; leuchten und
 * treffer: Eigenleuchten wartend und Zuwachs getroffen; glanz: siehe kristallShader. Würfel-Level haben einen flacheren,
 * helleren Stein (WUERFELKRISTALL) ohne Licht im Stein.
 */
const KRISTALL = {
  profil: [[0, -0.95], [0.62, -0.28], [1, 0], [1, 0.08], [0.55, 0.5], [0, 0.5]],
  koerper: 0.4, leuchten: 0.14, treffer: 0.5, glanz: [0.1, 0.5],
};
/**
 * Licht im Stein: Es steht hinter der Tafel, statt ihn auszubleichen. Wartend ist er dunkel und satt; halb erfüllt leuchtet
 * dort die Farbe, die schon ankommt (halb); getroffen seine eigene (voll), helle Farben leuchten selbst etwas mehr
 * (aufhellen), und der Glanz bleibt begrenzt (glanz: Zuwachs). kern: Leuchtkern auf hellem Grund.
 * schliff: wie stark die Facetten sich unterscheiden (Farbe, Weiss), schatten: ihre dunkle Seite. weiss: Glas statt Kreide,
 * Körperfarbe, Deckkraft und Glanzlicht des weissen Steins.
 */
const STEINLICHT = {
  halb: 1.1, voll: 1.15, aufhellen: 0.45, glanz: 0.15, kern: 0.4, schliff: [0.5, 1], schatten: [0.35, 0.42, 0.58],
  weiss: { farbe: new THREE.Color(0.86, 0.92, 1), deckung: 0.85, glanz: 0.35, koerper: 0.55 },
};
const WUERFELKRISTALL = {
  profil: [[0, -0.95], [0.62, -0.28], [1, 0], [1, 0.08], [0.62, 0.42], [0, 0.42]], leuchten: 0.15, treffer: 1.3,
};
/**
 * Glanz des wartenden Kristalls. Die steile Krone spiegelt alle 3,1 s (ein Achtel seiner Drehung) das
 * Hauptlicht mit einer ganzen Facette in die Kamera: weiss und mit Lichthof, wie ein Treffer. Was über uGlanz.x liegt,
 * kommt darum in der Farbe des Steins und höchstens mit uGlanz.y dazu. Getroffen liegt die Grenze höher (lichtImStein),
 * ausser im Spiegelbild am Boden (renderReflection). Dazu das Licht im Stein (STEINLICHT): uInnen Farbe und Stärke hinter der
 * Tafel, uSchliff, wie stark sich die Facetten unterscheiden.
 */
function kristallShader(shader) {
  for (const name of ['uGlanz', 'uInnen', 'uSchliff']) shader.uniforms[name] = this.userData[name];
  shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying float vMitte;\nvoid main() {\n  vMitte = length(position.xz) / 0.26;');
  shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'uniform vec2 uGlanz;\nuniform vec4 uInnen;\nuniform float uSchliff;\nvarying float vMitte;\nvoid main() {')
    .replace('#include <output_fragment>', `
      vec3 glanz = outgoingLight - totalDiffuse - totalEmissiveRadiance;
      float facette = smoothstep(-0.1, 0.95, dot(inverseTransformDirection(geometry.normal, viewMatrix), vec3(-0.5, 0.75, 0.43)));
      float innen = 1.0 - smoothstep(0.25, 0.8, vMitte), stark = max(uInnen.r, max(uInnen.g, uInnen.b));
      vec3 matt = (1.0 - innen * min(stark, 0.9)) * (totalDiffuse + totalEmissiveRadiance)
        * mix(vec3(1.0), mix(vec3(${STEINLICHT.schatten.map((x) => x.toFixed(3))}), vec3(1.15), facette), uSchliff)
        + uInnen.rgb * uInnen.w * innen;
      outgoingLight = matt + glanz;
      float glanzStark = max(glanz.r, max(glanz.g, glanz.b));
      if (glanzStark > uGlanz.x) outgoingLight = matt + glanz * (uGlanz.x / glanzStark) + diffuse * min(glanzStark - uGlanz.x, uGlanz.y);
      #include <output_fragment>`);
}

/** Ziel: schwebender Edelstein in seiner Zielfarbe, mit Leuchtkern und glimmendem Ring. */
function makeTarget(el) {
  const wuerfel = inCube(), art = wuerfel ? WUERFELKRISTALL : KRISTALL;
  const root = new THREE.Group();
  root.add(makeFixedBase());
  const col = COLOR_RGB[el.color];
  const mask = el.color; // Farbmaske: Rot 1, Grün 2, Blau 4
  // Etwas sattere Variante der Strahlfarbe für den Stein (bei den satten Farben seit 10.11.2026 kaum ein Unterschied)
  const deep = new THREE.Color(col.r * col.r, col.g * col.g, col.b * col.b).lerp(col, 0.85);
  // Dunkle Farben (Blau, Rot) verwässern schnell: Mit viel Weiss und Schillern im Glas liest sich Blau neben
  // Weiss nur als „Weiss mit Blaustich“. Helle Farben vertragen mehr (und werden getroffen gedämpft, siehe litTame).
  const bt = brightTame(col);

  // Ring aus drei Bögen, ein fester Platz je Grundfarbe (Rot links, Grün rechts, Blau vorne; hinten offen, dort
  // verdeckt ihn der Stein). Es leuchten die Grundfarben, aus denen die Zielfarbe besteht: Blau ein Bogen, Cyan
  // zwei, Weiss drei. So ist die Farbe auch ohne Farbunterscheidung lesbar, und man sieht, woraus sie gemischt
  // wird. Kommt Licht an, zeigt jeder Bogen seine Grundfarbe: gebraucht und da = heller, fehlt = ruhig,
  // nicht gebraucht und da = flackert im leeren Platz (falsches Licht).
  const ringSegs = [];
  for (const p of [1, 2, 4]) {
    const on = (mask & p) !== 0;
    const seg = new THREE.Mesh(targetArcGeometry(), new THREE.MeshBasicMaterial({
      color: on ? COLOR_RGB[p].clone().multiplyScalar(TARGET_IDLE.ring) : TARGET_RING.offColor, toneMapped: false,
    }));
    // Bogen in der xy-Ebene drehen, dann flach legen: Winkel 90° zeigt zur Kamera (+z)
    seg.rotation.set(Math.PI / 2, 0, THREE.MathUtils.degToRad(TARGET_RING.slots[p] - TARGET_RING.arc / 2));
    seg.position.y = FIXED_BASE_TOP + 0.006;
    if (wuerfel) { seg.position.y = BEAM_Y; seg.scale.setScalar(1.4); } // Würfel: um den Stein statt auf dem Sockel
    // In der Bodenspiegelung verdeckt ihn ohnehin das Spiegelbild des Sockels: dort nicht zeichnen
    seg.layers.set(LAYER_NO_REFLECT);
    root.add(seg);
    // arrive: Grundfarbe kommt sichtbar an (animiert 0..1). partial: Zusatzhelligkeit, wenn sie ankommt –
    // bei hellen Farben (Grün) gedämpft, sonst überstrahlt der Bogen schon vor dem Treffer.
    const partial = TARGET_RING.partial * (1 - 0.6 * brightTame(COLOR_RGB[p]));
    Object.assign(seg.userData, { primary: p, on, color: COLOR_RGB[p], partial, arrive: 0, arriveGoal: 0 });
    ringSegs.push(seg);
  }

  // Farbiger Lichthof auf dem Sockel: zeigt schon vor dem Treffer, welche Farbe das Ziel erwartet.
  const haloMat = new THREE.MeshBasicMaterial({
    map: spotTexture, color: col.clone().multiplyScalar(TARGET_IDLE.halo), transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), haloMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = wuerfel ? BEAM_Y : FIXED_BASE_TOP + 0.008;
  halo.raycast = () => {};
  root.add(halo);

  // Bewusst ohne echte Transmission: die würde jedes Frame die ganze Szene ein zweites Mal rendern
  // (≈ ein Drittel der Frame-Zeit). Transparenz + Clearcoat + Leuchtkern wirken fast gleich.
  const gemMat = new THREE.MeshPhysicalMaterial({
    metalness: 0, roughness: 0.04, ior: 2.0, specularIntensity: 1, transparent: true, clearcoat: 1, clearcoatRoughness: 0.02,
    iridescenceIOR: 1.8, emissive: deep.clone(), emissiveIntensity: art.leuchten, flatShading: true,
    ...(wuerfel ? {
      color: deep.clone().lerp(new THREE.Color(1, 1, 1), THREE.MathUtils.lerp(0.06, 0.3, bt)), opacity: 0.84, // getönt, aber noch Glas
      iridescence: THREE.MathUtils.lerp(0.15, 0.45, bt), envMapIntensity: 1.8, // Schillern hellt dunkle Farben auf
    } : { color: deep.clone().multiplyScalar(KRISTALL.koerper), opacity: 0.92, iridescence: 0, envMapIntensity: 0.8 }),
  });
  if (!wuerfel) {
    gemMat.userData.uGlanz = { value: new THREE.Vector2(...KRISTALL.glanz) };
    gemMat.onBeforeCompile = kristallShader;
    const weiss = mask === 7, w = STEINLICHT.weiss;
    gemMat.userData.uInnen = { value: new THREE.Vector4(0, 0, 0, 1) };
    gemMat.userData.uSchliff = { value: STEINLICHT.schliff[+weiss] };
    if (weiss) {
      gemMat.color.copy(w.farbe).multiplyScalar(w.koerper);
      gemMat.emissive.copy(w.farbe);
      gemMat.opacity = w.deckung;
    }
  }
  // Kein Schattenwurf: der Stein dreht und schwebt, die Shadow-Map wird aber nur bei Änderungen
  // neu berechnet – und Transparenz kennt die Shadow-Map nicht (voll dunkler Schatten).
  const gem = new THREE.Mesh(makeGemGeometry(0.26, art.profil), gemMat);
  gem.position.y = BEAM_Y;
  root.add(gem);

  // Opaker Leuchtkern: scheint durch den transparenten Stein.
  const coreMat = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(TARGET_IDLE.core) });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 0), coreMat);
  gem.add(core);

  if (!wuerfel) {
    const stern = root.userData.stern = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sternTextur(), color: 0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false,
    }));
    SHARED_GEOMETRIES.add(stern.geometry); // eine für alle Sprites in three: disposeTree gäbe sie je Level frei
    stern.raycast = () => {};
    stern.layers.set(LAYER_NO_REFLECT);
    stern.visible = false;
    gem.add(stern);
  }

  root.userData.art = art;
  root.userData.gem = gem;
  root.userData.core = core;
  root.userData.ringSegs = ringSegs;
  root.userData.halo = halo;
  root.userData.color = col;
  // Dunkle Farben (v. a. Blau) gehen sonst in den hellen Glanzlichtern unter: stärker selbst leuchten lassen.
  const lum = 0.2126 * col.r + 0.7152 * col.g + 0.0722 * col.b;
  // Helle Farben überschreiten die Bloom-Schwelle viel stärker: getroffen gedämpfter leuchten,
  // sonst wird der ganze Edelstein (v. a. Weiss) zum facettenlosen Fleck
  root.userData.litTame = 1 - 0.4 * bt;
  root.userData.emissiveTame = 1 - 0.65 * bt;
  root.userData.glowBoost = THREE.MathUtils.clamp(0.35 / Math.max(lum, 0.01), 1, 1.2);
  root.userData.hit = 0;        // animierter Zustand 0..1
  root.userData.hitGoal = 0;
  root.userData.wrong = 0;      // falsches Licht kommt an: animiert 0..1
  root.userData.wrongGoal = 0;
  root.userData.wrongMix = 0;
  root.userData.wrongColor = new THREE.Color();
  root.userData.flash = 0;      // kurzes Aufblitzen im Lösungsmoment (1 → 0)
  root.userData.zeigt = 0;      // Zeiger schwebt über dem Kristall, 0..1
  root.userData.stossT = root.userData.ringT = -1; // s seit Beginn von Stoss und Sockelring (-1: keiner)
  root.userData.stossNurLicht = false; // seit dem letzten Stoss: flash trägt nur Licht, die Grösse bestimmt der Stoss
  root.userData.stoss = (staerke, opt) => stosse(root, staerke, opt);
  if (!wuerfel) root.userData.schein = makeSchein(root);
  root.userData.fall = 0;       // Höhe über der Schwebe (Welteinheiten)
  root.userData.phase = phase() * Math.PI * 2;
  root.userData.update = (t, dt) => updateTarget(root, t, dt);
  return root;
}

/** Leuchtstärken eines noch nicht getroffenen Ziels (getroffen kommt jeweils hit × … dazu). */
// Unter der Bloom-Schwelle bleiben, sonst kippt die Farbe im Tone Mapping ins Weisse.
const TARGET_IDLE = { core: 0.8, ring: 0.7, halo: 0.12 };
/**
 * Farbring der Ziele: Radius (ausserhalb des Steins, Radius 0.26 – er schwebt höher und verdeckt von oben sonst die
 * Bögen; innerhalb des roten Sockelrands bei 0.30), Bogenmitte je Grundfarbe in Grad (0 = +x, 90 = zur Kamera; Rot
 * und Grün leicht nach vorne, damit sie auch im Hochformat neben dem Stein sichtbar bleiben), Bogenlänge, Dicke,
 * Farbe leerer Plätze, Zusatzhelligkeit eines gebrauchten Bogens, dessen Farbe schon ankommt (partial), und Zuwachs,
 * solange der Zeiger über dem Kristall schwebt (zeigt).
 */
const TARGET_RING = {
  radius: 0.27, slots: { 1: 190, 2: 350, 4: 90 }, arc: 90, tube: 0.017,
  offColor: new THREE.Color(0.05, 0.05, 0.06), partial: 1.0, zeigt: 0.3,
};
let targetArcGeo = null;
/** Ein Bogen des Farbrings (geteilt von allen Zielen). */
function targetArcGeometry() {
  if (!targetArcGeo) {
    targetArcGeo = new THREE.TorusGeometry(TARGET_RING.radius, TARGET_RING.tube, 8, 32, THREE.MathUtils.degToRad(TARGET_RING.arc));
    SHARED_GEOMETRIES.add(targetArcGeo);
  }
  return targetArcGeo;
}

/**
 * Stoss des Kristalls (u.stoss, Vertrag oben). treffer: federt um hub hoch und zurück; antwort: staucht sich, streckt
 * sich, federt aus (Dauer in s, Höhe und Breite als Faktor); ring: läuft vom Sockel aus (Halbmesser) und verblasst.
 */
const STOSS = {
  treffer: { dauer: 0.28, hub: 0.14 },
  antwort: { stauchen: 0.06, strecken: 0.09, ausfedern: 0.25, flach: 0.85, breit: 1.1, hoch: 1.35 },
  ring: { von: 0.3, bis: 0.75, dauer: 0.4, stark: 0.9 },
  anschluss: 0.08, // so lange geht die Grösse bei Beginn in die neue Bewegung über
};
function stosse(obj, staerke = 1, { ring = true, antwort = false } = {}) {
  const u = obj.userData, still = wenigerBewegung();
  if (!antwort && u.stossT >= 0 && u.stossAntwort) return; // eine laufende Antwort geht vor
  // beginnt bei der Grösse, die der Stein gerade hat (ein laufender Stoss, das Aufblitzen), sonst spränge er
  u.stossVonHoch = still ? 0 : u.gem.scale.y - 1;
  u.stossVonBreit = still ? 0 : u.gem.scale.x - 1;
  u.stossNurLicht = true;
  u.stossT = 0;
  u.stossAntwort = antwort;
  u.stossStaerke = still ? 0 : staerke;
  if (ring && !antwort) {
    u.ringT = 0;
    if (!u.sockelring) { // erst beim ersten Treffer; Art des Materials wie der Lichthof (kein neues Programm)
      u.sockelring = new THREE.Mesh(sockelringGeometry(), u.halo.material.clone());
      u.sockelring.rotation.x = -Math.PI / 2;
      u.sockelring.position.y = inCube() ? BEAM_Y : FIXED_BASE_TOP + 0.013; // über der roten Randleiste
      u.sockelring.raycast = () => {};
      u.sockelring.layers.set(LAYER_NO_REFLECT);
      obj.add(u.sockelring);
      if (!inCube()) {
        const r = u.ringHell = new THREE.Mesh(breiterRing(), toenendesMaterial(u.halo.material));
        r.material.color.copy(toenung(u.color, RING_HELL.lum));
        r.rotation.x = -Math.PI / 2;
        r.position.y = u.sockelring.position.y;
        r.renderOrder = -0.1; // unter dem additiven
        r.raycast = () => {};
        r.layers.set(LAYER_NO_REFLECT);
        obj.add(r);
      }
    }
    zeigeSockelring(u); // schon das erste Bild zeigt den Anfang: updateStoss läuft erst im nächsten
  }
  sceneLoop.wake();
}
/** Ring mit Halbmesser 1, innen und aussen weich: Der Lichtfleck (spotTexture) liegt quer über seiner Breite. */
function sockelringGeometry() {
  return geteilteGeometrie('sockelring', () => {
    const geo = new THREE.RingGeometry(0.8, 1.2, 48, 2), pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - 0.8) / 0.4, 0.5);
    return geo;
  });
}
/**
 * Material wie der Lichthof (kein neues Programm), das den Grund zur Farbe hin tönt statt aufzuhellen: Auf Sand geht
 * additives Licht unter. Deckkraft bis 1; das Alpha des Bilds bleibt (0 markiert den Himmel).
 */
function toenendesMaterial(vorlage) {
  const m = vorlage.clone();
  Object.assign(m, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, opacity: 0 });
  return m;
}
/**
 * Farbe eines Rings oder Scheins auf hellem Grund: die Farbe des Lichts, helle auf die Helligkeit lum abgedunkelt (sie gleichen
 * dem Sand), Gelb weniger (sonst wird es Oliv). Weiss bleibt weiss: abgedunkelt wäre es Grau und läse sich als Schatten.
 */
const toenung = (farbe, lum) => {
  if (Math.min(farbe.r, farbe.g, farbe.b) > 0.8) return farbe.clone();
  const l = 0.2126 * farbe.r + 0.7152 * farbe.g + 0.0722 * farbe.b, gelb = Math.min(farbe.r, farbe.g) > 0.6;
  return farbe.clone().multiplyScalar(Math.min(1, lum * (gelb ? 2 : 1) / l));
};
/**
 * Auf hellem Grund liegt unter dem Sockelring ein zweiter, der ihn in der Farbe des Lichts tönt (deckt), und beide laufen
 * weiter und länger. Auf dunklem Grund und im Würfel gilt STOSS.ring. Um einen erfüllten Kristall ist der helle Grund
 * getönt (SCHEIN_HELL), von innen (am Sockel) nach aussen auslaufend.
 */
const RING_HELL = { von: 0.3, bis: 0.95, dauer: 0.45, stark: 0.35, deckt: 0.95, lum: 0.2 };
const SCHEIN_HELL = { innen: 0.35, aussen: 0.95, deckt: 0.9, lum: 0.22 };
/** Wie sockelringGeometry, mit einem breiteren Band. */
function breiterRing() {
  return geteilteGeometrie('breiterring', () => {
    const geo = new THREE.RingGeometry(0.7, 1.3, 48, 6), pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5 + (Math.hypot(pos.getX(i), pos.getY(i)) - 1), 0.5);
    return geo;
  });
}
/** Der getönte Schein am Boden um einen Kristall; updateTarget stellt seine Deckkraft. */
function makeSchein(root) {
  const m = new THREE.Mesh(geteilteGeometrie('schein', () => {
    const { innen, aussen } = SCHEIN_HELL, geo = new THREE.RingGeometry(innen, aussen, 48, 6), pos = geo.attributes.position, uv = geo.attributes.uv;
    // Lichtfleck (spotTexture) von seinem hellen Teil bis zum Rand quer über die Breite
    for (let i = 0; i < pos.count; i++) {
      const k = (Math.hypot(pos.getX(i), pos.getY(i)) - innen) / (aussen - innen);
      uv.setXY(i, 0.55 + 0.45 * Math.max(0, k) ** 2, 0.5);
    }
    return geo;
  }), toenendesMaterial(root.userData.halo.material));
  m.material.color.copy(toenung(root.userData.color, SCHEIN_HELL.lum));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.005;
  m.raycast = () => {};
  m.layers.set(LAYER_NO_REFLECT);
  m.visible = false;
  root.add(m);
  return m;
}
const ringForm = () => (!inCube() && weltwerte.uWeltHell.value > 0.5 ? RING_HELL : STOSS.ring);
function zeigeSockelring(u) {
  const r = ringForm(), k = Math.max(0, u.ringT / r.dauer), weit = 1 - (1 - k) * (1 - k);
  u.sockelring.visible = u.ringT >= 0;
  u.sockelring.scale.setScalar(THREE.MathUtils.lerp(r.von, r.bis, weit));
  u.sockelring.material.color.copy(u.color).multiplyScalar(r.stark * (1 - k));
  if (u.ringHell) {
    u.ringHell.visible = u.ringT >= 0 && r === RING_HELL;
    u.ringHell.scale.copy(u.sockelring.scale);
    u.ringHell.material.opacity = r.deckt * (1 - k * k) * weltwerte.uWeltHell.value;
  }
}
/** Grösse des Steins und Sockelring einen Schritt weiter (updateTarget, nur nach einem Stoss). */
function updateStoss(u, dt) {
  let hoch = 0, breit = 0, neu = 1; // Zuwachs in der Höhe und in der Breite; Anteil der neuen Bewegung
  if (u.stossT >= 0) {
    const t = u.stossT += dt, a = STOSS.antwort, dauer = u.stossAntwort ? a.stauchen + a.strecken + a.ausfedern : STOSS.treffer.dauer;
    neu = THREE.MathUtils.smoothstep(t / STOSS.anschluss, 0, 1);
    if (t >= dauer) { u.stossT = -1; neu = 1; }
    else if (!u.stossAntwort) hoch = breit = STOSS.treffer.hub * Math.sin(Math.PI * Math.pow(t / dauer, 0.7)); // schnell hoch, langsamer zurück
    else if (t < a.stauchen) {
      const k = Math.sin(t / a.stauchen * Math.PI / 2);
      hoch = (a.flach - 1) * k; breit = (a.breit - 1) * k;
    } else if (t < a.stauchen + a.strecken) {
      const k = THREE.MathUtils.smoothstep((t - a.stauchen) / a.strecken, 0, 1);
      hoch = THREE.MathUtils.lerp(a.flach, a.hoch, k) - 1; breit = (a.breit - 1) * (1 - k);
    } else {
      const k = (t - a.stauchen - a.strecken) / a.ausfedern;
      hoch = (a.hoch - 1) * Math.cos(1.5 * Math.PI * k) * (1 - k) * (1 - k);
    }
  }
  hoch = THREE.MathUtils.lerp(u.stossVonHoch, hoch * u.stossStaerke, neu);
  breit = THREE.MathUtils.lerp(u.stossVonBreit, breit * u.stossStaerke, neu);
  u.gem.scale.set(1 + breit, 1 + hoch, 1 + breit);
  if (u.sockelring) {
    if (u.ringT >= 0) u.ringT += dt;
    if (u.ringT >= ringForm().dauer) u.ringT = -1;
    zeigeSockelring(u);
  }
  if (u.stossT < 0 && u.ringT < 0 && u.flash < 0.002) u.stossNurLicht = false;
}
sceneLoop.weckstelle('Stoss', () => game.targets.some(({ userData: u }) => u.stossT >= 0 || u.ringT >= 0));

/** Kleiner Stern mit vier Strahlen (updateGlitzern). */
let sternTex = null;
function sternTextur() {
  if (sternTex) return sternTex;
  const c = document.createElement('canvas'), n = 64, h = n / 2;
  c.width = c.height = n;
  const ctx = c.getContext('2d'), daten = ctx.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const x = Math.abs((i % n) + 0.5 - h) / h, y = Math.abs(Math.floor(i / n) + 0.5 - h) / h, r = Math.hypot(x, y);
    const a = Math.max(0, 1 - r) ** 2 * (Math.exp(-r * r * 30) + Math.exp(-x * 14) + Math.exp(-y * 14)); // Mitte, zwei Balken
    daten.data.set([255, 255, 255, Math.min(255, a * 255)], i * 4);
  }
  ctx.putImageData(daten, 0, 0);
  return sternTex = new THREE.CanvasTexture(c);
}
/**
 * Sternblitz: Ein wartender Kristall blitzt alle 2,5 bis 4 s kurz an einer Kronenfacette auf der Seite der
 * Kamera. Schmuck: aus der Zeit gerechnet, steht nicht in der Weckliste.
 */
const STERN = { abstand: [2.5, 4], dauer: 0.25, groesse: 0.12, stark: 0.8 };
function updateGlitzern(obj, t) {
  const u = obj.userData, zufall = u.phase / (Math.PI * 2);
  const takt = THREE.MathUtils.lerp(...STERN.abstand, zufall), n = Math.floor(t / takt + zufall);
  const k = ((t / takt + zufall) - n) * takt / STERN.dauer;
  u.stern.visible = k < 1 && u.hit < 0.1;
  if (!u.stern.visible) return;
  const seite = Math.atan2(camera.position.x - obj.position.x, camera.position.z - obj.position.z) - u.gem.rotation.y;
  const a = seite + Math.sin(n * 2.4) * 0.9; // jedes Mal eine andere Facette
  u.stern.position.set(Math.sin(a) * 0.21, 0.09, Math.cos(a) * 0.21);
  const hell = Math.sin(Math.PI * k);
  u.stern.scale.setScalar(STERN.groesse * (0.5 + 0.5 * hell));
  u.stern.material.color.setScalar(STERN.stark * hell);
}

/** Licht hinter der Tafel und Grenze des Glanzes (updateTarget; STEINLICHT). */
function lichtImStein(u, h, flicker) {
  const n = STEINLICHT, { uInnen, uGlanz } = u.gem.material.userData, weiss = u.element.color === 7;
  uGlanz.value.x = (weiss ? n.weiss.glanz : KRISTALL.glanz[0]) + h * n.glanz;
  u.gem.material.emissiveIntensity += h * n.aufhellen * (1 - u.emissiveTame);
  _innen.copy(u.color).multiplyScalar(n.voll * h * u.litTame);
  for (const { userData: s } of u.ringSegs) if (s.on) _innen.add(_teil.copy(s.color).multiplyScalar(n.halb * s.arrive * (1 - h)));
  uInnen.value.set(_innen.r, _innen.g, _innen.b, flicker);
  u.core.material.color.multiplyScalar(1 + (n.kern - 1) * h * weltwerte.uWeltHell.value);
}
const _innen = new THREE.Color(), _teil = new THREE.Color();

/** Ziel-Zustand weich nachführen (Glimmen ↔ hell leuchtend). */
function updateTarget(obj, t, dt) {
  const u = obj.userData;
  u.hit += (u.hitGoal - u.hit) * (1 - Math.pow(0.0005, dt));
  u.wrong += (u.wrongGoal - u.wrong) * (1 - Math.pow(0.002, dt));
  const h = u.hit, hl = h * u.litTame;
  u.flash *= Math.pow(0.04, dt);
  const f = u.flash;
  if (u.stossNurLicht) updateStoss(u, dt);
  else u.gem.scale.setScalar(1 + f * 0.28);
  u.gem.rotation.y = t * (0.25 + h * 0.6) + u.phase;
  u.gem.position.y = BEAM_Y + Math.sin(t * 1.1 + u.phase) * 0.018 + u.fall;
  if (u.stern) updateGlitzern(obj, t);
  const flicker = 1 + Math.sin(t * 13.0 + u.phase) * 0.03 * h;
  // Wartend atmet das Ziel langsam in seiner Farbe – es "fragt" nach Licht.
  const breathe = (1 - h) * (0.5 + 0.5 * Math.sin(t * 1.8 + u.phase));
  u.core.material.color.copy(u.color).multiplyScalar((TARGET_IDLE.core + breathe * 0.15 + hl * 6.9 + f * 14 * u.litTame) * flicker);
  u.gem.material.emissiveIntensity = (u.art.leuchten + breathe * 0.05) * u.glowBoost + h * u.art.treffer * u.emissiveTame;
  if (u.art === KRISTALL) lichtImStein(u, h, flicker);
  u.halo.material.color.copy(u.color).multiplyScalar(TARGET_IDLE.halo + breathe * 0.05 + hl * 0.6 + f * 1.4);
  if (u.schein) {
    u.schein.material.opacity = SCHEIN_HELL.deckt * h * weltwerte.uWeltHell.value;
    u.schein.visible = u.schein.material.opacity > 0.004;
  }
  // Farbring: je Grundfarbe ein Bogen. Gebraucht: leuchtet, heller sobald seine Farbe ankommt (danach trägt hit).
  // Nicht gebraucht, kommt aber an: flackert unruhig im leeren Platz – z. B. "hier kommt zu viel Blau an".
  const ringLevel = TARGET_IDLE.ring + breathe * 0.1 + hl * 2.9 + f * 5;
  const unrest = 0.65 + 0.35 * Math.sin(t * 7.0 + u.phase) * Math.sin(t * 2.3);
  for (const seg of u.ringSegs) {
    const s = seg.userData;
    s.arrive += (s.arriveGoal - s.arrive) * (1 - Math.pow(0.002, dt));
    if (s.on) seg.material.color.copy(s.color).multiplyScalar(ringLevel + s.arrive * (1 - h) * s.partial);
    else seg.material.color.copy(TARGET_RING.offColor).lerp(_wrongTint.copy(s.color).multiplyScalar(TARGET_WRONG.ring * unrest), s.arrive);
    if (u.zeigt > 0) seg.material.color.multiplyScalar(1 + TARGET_RING.zeigt * u.zeigt);
  }
  // Falsche Farbe: Der Lichtfleck flackert zusätzlich in der Mischung, die ankommt; Stein und gebrauchte Bögen
  // zeigen weiter, welche Farbe gesucht ist.
  if (u.wrong > 0.002) u.halo.material.color.lerp(_wrongTint.copy(u.wrongColor).multiplyScalar(TARGET_WRONG.halo * unrest), u.wrong);
}
/** Ziel mit Licht der falschen Farbe: leerer Platz im Farbring und Lichtfleck (unter der Bloom-Schwelle). */
const TARGET_WRONG = { ring: 0.9, halo: 0.6 };
const _wrongTint = new THREE.Color();

/* ---------- Phase 4: Prisma, Farbfilter, Kombinator, Blocker ---------- */

/** Geschliffenes Glas ohne Transmission (zu teuer, siehe Edelstein); tiefen-neutral, damit Strahlen im Glas sichtbar bleiben. */
function makeGlassMaterial(color, opts = {}) {
  return new THREE.MeshPhysicalMaterial(Object.assign({
    color, metalness: 0, roughness: 0.03, ior: 1.5, specularIntensity: 1,
    transparent: true, opacity: 0.42, depthWrite: false,
    clearcoat: 1, clearcoatRoughness: 0.02,
    iridescence: 0.7, iridescenceIOR: 1.35, iridescenceThicknessRange: [120, 700],
    flatShading: true, envMapIntensity: 2.2,
  }, opts));
}

/**
 * Glas des gefasten Prismas: durchsichtig, wo man gerade hineinschaut (mitte), dicht am Rand (rand). Die
 * Spiegelung kommt dazu, statt mit der Deckkraft zu verblassen, höchstens bis glanz (die Deckenleuchte machte aus dem
 * Deckel sonst weisses Papier). schliff: Farbe und Deckkraft der Schliffkanten (gefast). Ein Text für alle
 * Gläser, die Werte je Material.
 */
function glasShader(shader) {
  Object.assign(shader.uniforms, this.userData.glas);
  shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying float vSchliff;\nvoid main() {\n  vSchliff = uv.x;');
  shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'uniform vec2 uDeckung;\nuniform float uGlanz;\nuniform vec4 uSchliff;\nvarying float vSchliff;\nvoid main() {')
    .replace('#include <output_fragment>', `
      float deckung = mix(uDeckung.x, uDeckung.y, pow(1.0 - abs(dot(geometry.normal, geometry.viewDir)), 3.0));
      vec3 matt = totalDiffuse + totalEmissiveRadiance;
      vec4 glas = vec4(matt + min(max(outgoingLight - matt, 0.0), vec3(uGlanz)) / deckung, deckung);
      gl_FragColor = mix(glas, vec4(uSchliff.rgb, max(deckung, uSchliff.a)), step(0.5, vSchliff));`);
}
function prismenglas({ mitte, rand, glanz, schliff }, side) {
  const mat = makeGlassMaterial(PRISMENGLAS.farbe, { iridescence: 0, side });
  mat.userData.glas = { uDeckung: { value: new THREE.Vector2(mitte, rand) }, uGlanz: { value: glanz }, uSchliff: { value: new THREE.Vector4(...schliff) } };
  mat.onBeforeCompile = glasShader;
  return mat;
}
/**
 * Glas des Prismas: kühles Blaugrau wie die Spiegelfläche, dunkler als Sand und heller als ein dunkles Brett. hinten: die
 * Rückseite des Körpers, durch das Glas gesehen; ihre Schliffkanten machen aus drei Flächen einen Körper.
 */
const PRISMENGLAS = {
  farbe: new THREE.Color(0.11, 0.17, 0.28),
  vorn: { mitte: 0.5, rand: 0.85, glanz: 0.05, schliff: [0.62, 0.7, 0.82, 0.75] },
  hinten: { mitte: 0.12, rand: 0.3, glanz: 0, schliff: [0.5, 0.58, 0.7, 0.4] },
};

/** Feine, helle Glaskanten: lassen den Schliff auch vor dunklem Grund erkennen. */
function glassEdges(geometry, opacity = 0.28) {
  const lines = new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry, 20),
    new THREE.LineBasicMaterial({ color: 0xdfe6ff, transparent: true, opacity, depthWrite: false })
  );
  lines.renderOrder = 6; // nach dem Glas (renderOrder 5), sonst deckt es die Kanten ab
  lines.raycast = () => {};
  lines.layers.set(LAYER_NO_REFLECT); // zerfallen in der kleinen Spiegeltextur zu Treppen
  return lines;
}

/** Weicher Regenbogenverlauf (für das Spektralfenster des Prismas). */
function createSpectrumTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 32;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  ['#ff2a1e', '#ffb21e', '#f4ff3a', '#30ff6a', '#2ad8ff', '#3a5bff', '#a43aff'].forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 32);
  // vertikal weich ausblenden
  const v = ctx.createLinearGradient(0, 0, 0, 32);
  v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 256, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}
const spectrumTexture = createSpectrumTexture();

/** Leuchtzustand eines Elements weich nachführen: aktiv, sobald die Strahlfront es erreicht. */
function activeColorOf(u) {
  let color = 0;
  for (const r of u.events || []) if (beamView.revealed(r, r.worldDist)) color |= r.ev.color;
  return color;
}
function easeToward(current, goal, dt, speed = 0.0005) {
  return current + (goal - current) * (1 - Math.pow(speed, dt));
}

/**
 * Zeichen des Prismas auf seinem Sockel (PLAN 1.3): hinten ein weisser Strich (Eingang), vorn drei Pfeilspitzen in Rot,
 * Grün und Blau, jede in Richtung ihres Strahls (refractInPrism: Rot rot − 1, Grün rot, Blau rot + 1; lokal liegt der
 * Austritt bei −z und Rot auf der Seite −x). Sie drehen mit und zeigen auch ohne Licht, wohin das Prisma die Farben
 * wirft; tritt eine Farbe aus, leuchtet ihr Pfeil heller (unter der Bloom-Schwelle). Die Pfeile liegen vor der
 * Bodenplatte des Prismas, sonst verdeckte diese sie von oben. Auf dem eckigen Steinsockel eines festen Prismas ist
 * weniger Platz als auf dem Drehteller (Radius 0.38): Dort sind sie kleiner und näher.
 */
const PRISM_MARKS = {
  fan: [{ color: 1, offset: -1 }, { color: 2, offset: 0 }, { color: 4, offset: 1 }],
  arrowAt: 0.3, arrowAtFixed: 0.27, arrowScaleFixed: 0.75,
  barAt: 0.35, barAtFixed: 0.31,
  plateY: 0.078, // über dem Drehteller samt Leuchtring (Oberkante 0.07)
  arrowIdle: 1.1, arrowLit: 0.8, barIdle: 0.75, barLit: 0.4,
};
let prismMarkParts = null; // Geometrien, geteilt von allen Prismen (beim ersten Gebrauch gebaut)
function prismMarkGeometries() {
  if (prismMarkParts) return prismMarkParts;
  const arrow = new THREE.ShapeGeometry(new THREE.Shape(
    [[0, 0.075], [0.075, -0.045], [0, -0.018], [-0.075, -0.045]].map(([x, y]) => new THREE.Vector2(x, y))
  )).rotateX(-Math.PI / 2); // Spitze nach −z
  const bar = new THREE.BoxGeometry(0.16, 0.008, 0.04);
  for (const geo of [arrow, bar]) SHARED_GEOMETRIES.add(geo);
  prismMarkParts = { arrow, bar };
  return prismMarkParts;
}
/** Gruppe der Zeichen (lokal wie das Prisma) und update(Farben, die austreten; Leuchten des Prismas; dt). */
function makePrismMarks(fixed) {
  const { arrow, bar } = prismMarkGeometries();
  const m = PRISM_MARKS;
  const y = fixed ? FIXED_BASE_TOP + 0.012 : m.plateY; // Steinsockel: über der Randleiste (Oberkante 0.079)
  const group = new THREE.Group();
  const flat = (geo, mat) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.raycast = () => {};
    mesh.layers.set(LAYER_NO_REFLECT); // wie die Leuchtränder nicht in der Bodenspiegelung
    group.add(mesh);
    return mesh;
  };
  const arrows = m.fan.map(({ color, offset }) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0, side: THREE.DoubleSide });
    const mesh = flat(arrow, mat);
    const a = offset * Math.PI / 4, r = fixed ? m.arrowAtFixed : m.arrowAt;
    mesh.position.set(Math.sin(a) * r, y, -Math.cos(a) * r);
    mesh.rotation.y = -a; // Spitze −z → (sin a, −cos a)
    if (fixed) mesh.scale.setScalar(m.arrowScaleFixed);
    // Helle Farben (Grün) gedämpft, sonst überstrahlen sie Rot und Blau
    return { color, mat, glow: 0, tame: 1 - 0.5 * brightTame(COLOR_RGB[color]) };
  });
  const barMat = new THREE.MeshBasicMaterial({ color: 0 });
  flat(bar, barMat).position.set(0, y, fixed ? m.barAtFixed : m.barAt);
  return {
    group,
    update(color, glow, dt) {
      for (const a of arrows) {
        a.glow = easeToward(a.glow, color & a.color ? 1 : 0, dt);
        a.mat.color.copy(COLOR_RGB[a.color]).multiplyScalar((m.arrowIdle + a.glow * m.arrowLit) * a.tame);
      }
      barMat.color.setScalar(m.barIdle + glow * m.barLit);
    },
  };
}

/**
 * Fächer im Glas (nicht im Würfel): flacher Keil auf Strahlhöhe von der Glasmitte zur Austrittsfläche, füllt die 90° zwischen
 * rotem und blauem Austritt mit dem Regenbogen. Es leuchten nur die Farben, die austreten: Jede Ecke trägt den Anteil
 * jeder Grundfarbe an ihrem Winkel, die Farbe je Ecke wird nur neu gerechnet, wenn sich die Mischung ändert. Bleibt
 * unter der Bloom-Schwelle; ruhe: ohne Licht, der ganze Regenbogen kaum sichtbar.
 */
const FAECHER = { teile: 12, licht: 0.9, ruhe: 0.08 };
function makeFaecher(R) {
  const n = FAECHER.teile, flaeche = R * 0.5 - 0.004, pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) { // je Strahl des Fächers eine Ecke in der Mitte (weich, v = 0) und eine an der Fläche
    const u = i / n, a = (u - 0.5) * Math.PI / 2;
    pos.push(0, 0, 0, Math.tan(a) * flaeche, 0, -flaeche);
    uv.push(u, 0, u, 0.5);
    if (i < n) idx.push(2 * i, 2 * i + 1, 2 * i + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const farbe = new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3);
  geo.setAttribute('color', farbe);
  geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({
    map: spectrumTexture, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    side: THREE.DoubleSide, fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = BEAM_Y;
  mesh.renderOrder = 5.5; // nach dem Glas, sonst deckt es ihn zu
  mesh.raycast = () => {};
  mesh.layers.set(LAYER_NO_REFLECT);
  let gezeigt = 0;
  const zeige = (maske) => {
    if (maske === gezeigt) return;
    gezeigt = maske;
    for (let i = 0; i <= n; i++) {
      const w = [0, 1, 2].map((k) => (maske & (1 << k) ? Math.max(0, 1 - Math.abs(i / n * 2 - k)) : 0)); // Rot, Grün, Blau
      const max = Math.max(...w, 0.5); // zwischen zwei Nachbarn gleich hell wie an ihnen
      for (const j of [2 * i, 2 * i + 1]) farbe.setXYZ(j, w[0] / max, w[1] / max, w[2] / max);
    }
    farbe.needsUpdate = true;
  };
  zeige(7);
  return {
    mesh,
    update(maske, glow) {
      if (maske) zeige(maske); else if (glow < 0.01) zeige(7);
      mat.color.setScalar(FAECHER.ruhe + glow * (FAECHER.licht - FAECHER.ruhe));
    },
  };
}

/**
 * Prisma: dreiseitig, Austrittsfläche (lokal −z) in Richtung rot·45°, auf dem Sockel seine Zeichen (makePrismMarks). Flach
 * der gefaste Körper mit Fächer (gefastesPrisma, makeFaecher), im Würfel ein Glas zwischen zwei Platten mit Spektralfenster.
 */
function makePrism(el) {
  const root = new THREE.Group();
  stelleAufSockel(root, el, 0.38);
  const pivot = new THREE.Group();
  root.add(pivot);

  const H = 0.5;
  const R = 0.33;
  const u = root.userData, wuerfel = inCube();
  if (!wuerfel) gefastesPrisma(pivot, R, H);
  const licht = wuerfel ? wuerfelPrisma(pivot, R, H) : makeFaecher(R), marks = makePrismMarks(el.fixed);
  pivot.add(licht.mesh, marks.group);

  u.pivot = pivot;
  u.glow = 0;
  // Austrittsfläche lokal −z → Rasterrichtung (cos a, sin a): rotation.y = −π/2 − a
  u.orient = (e) => { pivot.rotation.y = -Math.PI / 2 - e.rot * Math.PI / 4; };
  u.orient(el);
  u.update = (t, dt) => {
    const color = activeColorOf(u);
    u.glow = easeToward(u.glow, color ? 1 : 0, dt);
    licht.update(color, u.glow);
    marks.update(color, u.glow, dt);
  };
  return root;
}

/**
 * Prisma der Würfel-Level: Glas zwischen zwei Metallplatten. Gibt das Spektralfenster auf der Austrittsfläche zurück
 * (Vertrag wie makeFaecher): Es zeigt die Fächerrichtung und leuchtet, wenn Licht austritt; bei Blick von aussen liegt
 * Rot auf der Seite, zu der der rote Strahl abgelenkt wird.
 */
function wuerfelPrisma(pivot, R, H) {
  const geo = new THREE.CylinderGeometry(R, R, H, 3, 1); // Ecke lokal bei +z, gegenüber die Fläche bei −z
  const glass = new THREE.Mesh(geo, makeGlassMaterial(new THREE.Color(0.86, 0.9, 1.0), { iridescence: 1.0 }));
  glass.position.y = BEAM_Y;
  glass.renderOrder = 5;
  const edges = glassEdges(geo, 0.32);
  edges.position.y = BEAM_Y;
  pivot.add(glass, edges);
  for (const y of [BEAM_Y - H / 2 - 0.012, BEAM_Y + H / 2 + 0.012]) {
    const cap = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.024, 3), MAT.metalBright));
    cap.position.y = y;
    pivot.add(cap);
  }
  const mat = new THREE.MeshBasicMaterial({
    map: spectrumTexture, transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide, fog: false, opacity: 1,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(R * Math.sqrt(3) * 0.8, H * 0.82), mat);
  mesh.position.set(0, BEAM_Y, -(R * 0.5 + 0.004));
  mesh.raycast = () => {};
  return { mesh, update: (maske, glow) => mat.color.setScalar(0.08 + glow * 1.1) };
}

/**
 * Gefastes Prisma: dreiseitig (Ecke lokal bei +z), alle Kanten 0,037 breit gefast; die Fasen sind die
 * hellen Schliffkanten. Fassung unten (ein Netz mit dem Fuss): flaches, dunkles Dreieck mit drei Krallen an den Ecken.
 */
function gefastesPrisma(pivot, R, H) {
  const fase = 0.037, unten = BEAM_Y - H / 2, richtung = [0, 1, 2].map((k) => k * 2 * Math.PI / 3);
  const geo = geteilteGeometrie('prisma', () => {
    const ecken = richtung.map((a) => [Math.sin(a) * R, Math.cos(a) * R]), seite = R * Math.sqrt(3);
    const zu = ([ax, az], [bx, bz]) => [ax + (bx - ax) * fase / seite, az + (bz - az) * fase / seite];
    return gefast(ecken.flatMap((e, k) => [zu(e, ecken[(k + 2) % 3]), zu(e, ecken[(k + 1) % 3])]), unten, BEAM_Y + H / 2, fase);
  });
  for (const [werte, side, reihe] of [[PRISMENGLAS.hinten, THREE.BackSide, 4.9], [PRISMENGLAS.vorn, THREE.FrontSide, 5]]) {
    const glas = new THREE.Mesh(geo, prismenglas(werte, side));
    glas.renderOrder = reihe;
    if (side === THREE.BackSide) glas.raycast = () => {};
    pivot.add(glas);
  }
  pivot.add(shadowed(new THREE.Mesh(geteilteGeometrie('prisma-fassung', () => mergeGeometries([
    kantig(new THREE.CylinderGeometry(0.35, 0.35, 0.02, 3).translate(0, unten - 0.015, 0)), // etwas unter dem Glas, sonst flimmert dessen Boden
    ...richtung.map((a) => new THREE.BoxGeometry(0.06, 0.05, 0.03).translate(0, unten + 0.025, 0.31).rotateY(a)),
    new THREE.CylinderGeometry(0.03, 0.04, unten - 0.07, 12).translate(0, 0.06 + (unten - 0.07) / 2, 0),
  ])), MAT.metalDark)));
}

/**
 * Das Glas eines Filters auf hellem Grund: Auf Sand, Meer und im Dorf legte sich sonst der helle Himmel als weisse
 * Spiegelung darauf und wüsche die Farbe aus. Dort ist es tief gefärbt und dichter, spiegelt und schillert kaum noch und
 * hat Kanten in seiner Farbe. farbe: so viel der Durchlassfarbe, dunkle und helle Farben (brightTame); glas: Werte des Materials
 * (schillern über 0, sonst übersetzt es den Shader neu); kante: Weiss und Deckkraft; strahl: Leuchten im Licht. satt()
 * folgt dem Überblenden der Welten (0 … 1), auf dunklen Brettern 0.
 */
const FILTER_SATT = {
  farbe: [0.5, 0.25], kante: [0.2, 0.4], strahl: 0.35,
  glas: { opacity: 0.9, envMapIntensity: 0.5, clearcoat: 0.6, specularIntensity: 0.6, iridescence: 0.001, ...NACHLESE.filterglas },
  satt: () => Math.max(weltwerte.uWeltHell.value, skyTheme.weight.village ?? 0),
};

/** Führt Glas und Kanten eines Filters mit FILTER_SATT.satt() nach (in jedem Bild gerufen); gibt den Wert zurück. */
function filterSatt(glas, kanten, tint, col, bt) {
  const lerp = THREE.MathUtils.lerp, weiss = new THREE.Color(1, 1, 1), ziel = FILTER_SATT, kante = kanten.color.clone(), deckt = kanten.opacity;
  const farbe = col.clone().multiplyScalar(lerp(...ziel.farbe, bt)), kanteSatt = col.clone().lerp(weiss, ziel.kante[0]);
  const werte = Object.entries(ziel.glas).map(([name, neu]) => [name, glas[name], neu]);
  let satt = 0;
  return () => {
    if (satt === ziel.satt()) return satt;
    satt = ziel.satt();
    glas.color.lerpColors(tint, farbe, satt);
    for (const [name, alt, neu] of werte) glas[name] = lerp(alt, neu, satt);
    kanten.color.lerpColors(kante, kanteSatt, satt);
    kanten.opacity = lerp(deckt, ziel.kante[1], satt);
    return satt;
  };
}

/**
 * Glanzpunkt des Filters (?w3=filterglas): Von oben gesehen verfehlt der Spot die ebenen Flächen um rund 25 Grad, das Glas
 * allein glänzt also nie. Ein weicher Lichtfleck liegt darum auf der Fläche der oberen Kuppe, die dem Spot am nächsten
 * steht (licht: sein Azimut von der Kamera aus, er kreist mit ihr); dreht sich der Kristall, schwillt er an, verklingt und
 * springt auf die nächste. Material wie der Lichthof des Kristalls (kein neues Programm). Die Funktion, die zurückkommt,
 * stellt ihn je Bild nach satt (FILTER_SATT.satt), auf dunklen Brettern ist er aus.
 */
const GLANZPUNKT = { gross: 0.13, auf: 0.42, licht: Math.atan2(2.5, 6), stark: NACHLESE.glanzpunkt };
function makeGlanzpunkt(crystal) {
  const SECHSTEL = Math.PI / 3, G = GLANZPUNKT;
  const fleck = new THREE.Mesh(geteilteGeometrie('glanzpunkt', () => {
    const innen = 0.18 * Math.cos(SECHSTEL / 2), hoch = 0.18; // Kuppe des Kristalls: Kranz 0,18 bei y 0,16, Spitze bei 0,34
    return new THREE.PlaneGeometry(G.gross, G.gross).translate(0, 0, 0.004).rotateX(-Math.atan2(innen, hoch))
      .translate(0, 0.16 + hoch * G.auf, innen * (1 - G.auf));
  }), new THREE.MeshBasicMaterial({
    map: spotTexture, color: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }));
  fleck.renderOrder = 6;
  fleck.raycast = () => {};
  fleck.layers.set(LAYER_NO_REFLECT);
  crystal.add(fleck);
  return (satt) => {
    fleck.visible = satt > 0;
    if (!fleck.visible) return;
    const licht = Math.atan2(camera.position.x, camera.position.z) + G.licht;
    const weg = (licht - crystal.rotation.y) / SECHSTEL - 0.5, naechste = Math.round(weg);
    fleck.rotation.y = (naechste + 0.5) * SECHSTEL;
    fleck.material.color.setScalar(satt * G.stark * Math.cos((weg - naechste) * Math.PI)); // an der Kante 0
  };
}

/** Farbfilter: schwebender, sechseckig geschliffener Kristall in seiner Durchlassfarbe. */
function makeFilter(el) {
  const root = new THREE.Group();
  root.add(makeFixedBase());
  const col = COLOR_RGB[el.color];

  const pts = [[0, -0.34], [0.16, -0.2], [0.18, 0.16], [0, 0.34]].map(([x, y]) => new THREE.Vector2(x, y));
  const geo = new THREE.LatheGeometry(pts, 6);
  // Wie beim Zielkristall: Dunkle Farben (Blau, Rot) mit weniger Weiss und Schillern, etwas deckender und mit mehr
  // Eigenleuchten – sonst wirkt ein Blaufilter blasslila.
  const bt = brightTame(col);
  const idleGlow = THREE.MathUtils.lerp(0.3, 0.18, bt);
  const tint = col.clone().lerp(new THREE.Color(1, 1, 1), THREE.MathUtils.lerp(0.05, 0.25, bt));
  const crystal = new THREE.Mesh(geo, makeGlassMaterial(tint, {
    opacity: THREE.MathUtils.lerp(0.72, 0.62, bt), emissive: col.clone(), emissiveIntensity: idleGlow,
    iridescence: THREE.MathUtils.lerp(0.1, 0.3, bt),
  }));
  crystal.position.y = BEAM_Y;
  crystal.renderOrder = 5;
  root.add(crystal);
  const edges = glassEdges(geo, 0.22);
  crystal.add(edges);
  const saettige = filterSatt(crystal.material, edges.material, tint, col, bt);
  const glaenze = GLANZPUNKT.stark && !inCube() ? makeGlanzpunkt(crystal) : null;

  const coreMat = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(0.5) });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), coreMat);
  crystal.add(core);

  const ringMat = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(0.5) });
  const band = inCube() ? null : NACHLESE.filterband; // flach, sichtbar von oben (der Ring liegt mit rotation.x = 90°)
  const ring = new THREE.Mesh(band ? new THREE.RingGeometry(0.19 - band / 2, 0.19 + band / 2, 64).rotateX(Math.PI)
    : new THREE.TorusGeometry(0.19, 0.008, 8, 48), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = FIXED_BASE_TOP + 0.006;
  if (inCube()) { ring.position.y = BEAM_Y; ring.scale.setScalar(1.5); }
  root.add(ring);

  const u = root.userData;
  u.glow = 0;
  u.phase = phase() * Math.PI * 2;
  u.update = (t, dt) => {
    u.glow = easeToward(u.glow, activeColorOf(u) ? 1 : 0, dt);
    crystal.rotation.y = t * 0.3 + u.phase;
    crystal.position.y = BEAM_Y + Math.sin(t * 0.9 + u.phase) * 0.012;
    coreMat.color.copy(col).multiplyScalar(0.5 + u.glow * 4.5);
    ringMat.color.copy(col).multiplyScalar(0.5 + u.glow * 2.0);
    crystal.material.emissiveIntensity = idleGlow + u.glow * THREE.MathUtils.lerp(0.8, FILTER_SATT.strahl, saettige());
    glaenze?.(saettige());
  };
  return root;
}

/** Kombinator: Glaskugel in einer kardanischen Fassung, Austrittsdüse zeigt in Richtung dir. */
function makeCombiner(el) {
  const root = new THREE.Group();
  stelleAufSockel(root, el, 0.38);
  const pivot = new THREE.Group();
  root.add(pivot);

  const wuerfel = inCube(), pfeil = wuerfel ? null : makePfeil(pivot, el.fixed);
  const orbGeo = new THREE.IcosahedronGeometry(0.2, 1);
  const orb = new THREE.Mesh(orbGeo, makeGlassMaterial(new THREE.Color(0.9, 0.92, 1.0), { opacity: 0.38 }));
  orb.position.y = BEAM_Y;
  orb.renderOrder = 5;
  pivot.add(orb);
  orb.add(glassEdges(orbGeo, 0.18));

  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.15, 0.15, 0.17) });
  // flach: grosser Kern in der Mischfarbe, unter der Bloom-Schwelle; im Würfel ein kleiner, der blüht
  const core = new THREE.Mesh(new THREE.SphereGeometry(wuerfel ? 0.065 : 0.1, 20, 14), coreMat);
  core.position.y = BEAM_Y;
  // nach dem Glas zeichnen (renderOrder 5, ohne Tiefe), sonst bleicht es die Mischfarbe
  if (!wuerfel) { coreMat.transparent = true; core.renderOrder = 5.5; }
  pivot.add(core);

  // Kardanische Ringe
  const gimbal = new THREE.Group();
  gimbal.position.y = BEAM_Y;
  pivot.add(gimbal);
  // kein Schattenwurf: die Ringe drehen sich, die Shadow-Map wird nur bei Änderungen erneuert
  gimbal.add(new THREE.Mesh(geteilteGeometrie('kardan', () => mergeGeometries([Math.PI / 2, 0]
    .map((rx) => new THREE.TorusGeometry(0.26, NACHLESE.kardan, 8, 64).rotateX(rx)))), MAT.metalBright));

  // Austrittsdüse (lokal +x) mit Linse in der Mischfarbe. Hell und mit schwach leuchtender Linse, damit die
  // Richtung auch ohne Licht und auf dem Handy erkennbar ist; die Linse ist eine flache Scheibe statt einer
  // Kreisfläche, damit sie auch von oben als Streifen zu sehen ist.
  // Im Würfel ohne Fuss, und die Düse wird zur Linse hin weiter statt enger.
  pivot.add(shadowed(new THREE.Mesh(geteilteGeometrie(wuerfel ? 'duese-wuerfel' : 'duese', () => {
    const duese = new THREE.CylinderGeometry(0.07, 0.085, 0.14, 24).rotateZ(wuerfel ? Math.PI / 2 : -Math.PI / 2).translate(0.31, BEAM_Y, 0);
    const h = BEAM_Y - 0.33 - (NACHLESE.kardan - 0.01); // bis unter den Kardanring
    const fuss = () => new THREE.CylinderGeometry(0.03, 0.04, h, 12).translate(0, 0.06 + h / 2, 0);
    return wuerfel ? duese : mergeGeometries([fuss(), duese]);
  }), MAT.metalBright)));
  const lensMat = new THREE.MeshBasicMaterial({ color: COMBINER_LENS_IDLE.clone() });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.02, 24), lensMat);
  lens.rotation.z = Math.PI / 2;
  lens.position.set(0.39, BEAM_Y, 0);
  pivot.add(lens);

  const u = root.userData;
  u.pivot = pivot;
  u.glow = 0;
  u.mix = 0;
  u.orient = (e) => { pivot.rotation.y = dirToRotationY(e.dir); };
  u.orient(el);
  const tmp = new THREE.Color();
  let shown = 7;
  u.update = (t, dt) => {
    const arrived = activeColorOf(u); // nur Farben, deren Strahl schon sichtbar angekommen ist
    if (arrived) shown = arrived;
    u.glow = easeToward(u.glow, arrived ? 1 : 0, dt);
    gimbal.rotation.y = t * 0.35;
    gimbal.rotation.x = Math.sin(t * 0.4) * 0.25;
    const tame = 1 - 0.45 * brightTame(COLOR_RGB[shown]); // weisse Mischung sonst eine weisse Scheibe
    tmp.copy(COLOR_RGB[shown]).multiplyScalar(wuerfel ? 2.6 * tame : 0.9);
    coreMat.color.setRGB(0.15, 0.15, 0.17).lerp(tmp, u.glow);
    tmp.copy(COLOR_RGB[shown]).multiplyScalar(4.0 * tame);
    lensMat.color.copy(COMBINER_LENS_IDLE).lerp(tmp, u.glow);
    pfeil?.color.setScalar(PRISM_MARKS.barIdle).lerp(tmp.copy(COLOR_RGB[shown]).multiplyScalar(0.95), u.glow);
  };
  return root;
}
/**
 * Pfeilspitze auf dem Teller in Austrittsrichtung (lokal +x), Form und Regel der Prismenpfeile: Sie dreht mit, weiss ohne
 * Licht, sonst in der Mischfarbe unter der Bloom-Schwelle. Gibt ihr Material zurück.
 */
function makePfeil(pivot, fixed) {
  const m = PRISM_MARKS, mat = new THREE.MeshBasicMaterial({ color: 0, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(prismMarkGeometries().arrow, mat);
  const p = NACHLESE.pfeil ?? { gross: 1, bei: m.arrowAt, grossFest: m.arrowScaleFixed, beiFest: m.arrowAtFixed };
  mesh.position.set(fixed ? p.beiFest : p.bei, fixed ? FIXED_BASE_TOP + 0.012 : m.plateY, 0);
  mesh.rotation.y = -Math.PI / 2; // Spitze −z → +x
  mesh.scale.setScalar(fixed ? p.grossFest : p.gross);
  mesh.raycast = () => {};
  mesh.layers.set(LAYER_NO_REFLECT);
  pivot.add(mesh);
  return mat;
}
/** Linse des Kombinators ohne Licht: schwach leuchtend (unter der Bloom-Schwelle), zeigt die Austrittsrichtung. */
const COMBINER_LENS_IDLE = new THREE.Color(0.55, 0.57, 0.66);

/** Blocker: Säule in Stein, Kappe und Band in Silber: im All sichtbar, von oben ein helles Sechseck. */
function makeBlocker() {
  const root = new THREE.Group();
  if (inCube()) { wuerfelBlocker(root); return root; }
  const sechseck = (oben, unten, h, y) => kantig(new THREE.CylinderGeometry(oben, unten, h, 6).rotateY(Math.PI / 6).translate(0, y, 0));
  root.add(shadowed(new THREE.Mesh(geteilteGeometrie('blocker-saeule', () => sechseck(0.27, 0.33, 0.92, 0.46)), MAT.blockerStone)));
  root.add(shadowed(new THREE.Mesh(geteilteGeometrie('blocker-silber', () => mergeGeometries([
    sechseck(0.2, 0.27, 0.06, 0.95), sechseck(0.335, 0.34, 0.035, 0.1),
  ])), MAT.satin)));
  return root;
}
/** Blocker der Würfel-Level: dunkle Steinsäule mit Metallband. */
function wuerfelBlocker(root) {
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x0c0c10, roughness: 0.62, metalness: 0, envMapIntensity: 0.6, flatShading: true,
  });
  const column = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.33, 0.92, 6), stoneMat));
  column.position.y = 0.46;
  column.rotation.y = Math.PI / 6;
  root.add(column);
  const top = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.06, 6), stoneMat));
  top.position.y = 0.95;
  top.rotation.y = Math.PI / 6;
  root.add(top);
  const band = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.34, 0.035, 6), MAT.metalDark));
  band.position.y = 0.1;
  band.rotation.y = Math.PI / 6;
  root.add(band);
}

const ELEMENT_FACTORIES = {
  source: makeSource,
  mirror: makeMirror,
  prism: makePrism,
  filter: makeFilter,
  combiner: makeCombiner,
  blocker: makeBlocker,
  target: makeTarget,
};

// Testschnittstelle: Diese Namen lesen Proben als globale Namen (src/seite/testschnittstelle.ts)
alsGlobal({
  BEAM_Y: () => BEAM_Y, cubeToWorld: () => cubeToWorld, fixedBase: () => fixedBase, gridToWorld: () => gridToWorld,
});

export {
  BEAM_Y, beamPointToWorld, COLOR_RGB, CUBE_FLOOR, CUBE_MOUNT, cubeToWorld, ELEMENT_FACTORIES, faerbeLampe, FIXED_EDGE,
  fixedBase, gridToWorld, inCube, MAT, normalToWorld, ohnePhasen, placeInCube,
};
