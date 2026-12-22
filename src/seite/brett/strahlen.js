// Strahlen, Lichtschein, Staub und Lichtblitze (Ticket 04 von .scratch/umbau/, bis dahin in index.html).
import { boardGroup } from './feld.js';
import { BOARD, CELL, IS_MOBILE, phasenZufall, PLATE, PLATE_RIM } from '../konfiguration.ts';
import { camera, LAYER_NO_REFLECT, renderer, sceneLoop } from '../szene.js';
import { beamPointToWorld, COLOR_RGB, CUBE_FLOOR, normalToWorld } from './elemente.js';
import { weltwerte } from './brett.js';
import {
  abbrechen, ABFLUSS, abfliessen, ankunftAt, endeAt, fadeAt, FRONT, frontAt, revealedAt, stossDauer, stossLaenge, vorbeiAt,
  vorbeiZeit,
} from '../../strahlzeit.js';
import { mulberry32 } from '../../zufall.js';
import { alsGlobal } from '../testschnittstelle.ts';

/* =====================================================================
   STRAHLEN — Kern + Glow als Billboard-Kapseln (ein Draw-Call für alle),
   Lichtschein auf dem Boden, Staub im Strahl, Lichtblitze an Ereignissen.

   Jeder Abschnitt trägt seine eigene Wachstumsfront (Startweg + Geburtszeit)
   und ggf. eine Sterbezeit als Vertex-Attribut. Dadurch wachsen halb
   gewachsene Strahlen bei schnellen Folgeänderungen nahtlos weiter, und
   entfernte Abschnitte frieren ein und blenden aus – ohne Material-Klone.
   Annahme: Die Gruppen der Strahlen bleiben unbewegt oder werden über
   modelMatrix korrekt mitgeführt.
   ===================================================================== */

/**
 * Schalter in der Adresse für das neue Licht (Ticket 03 von .scratch/aussehen/), einmal beim Laden gelesen; ohne sie und
 * bei unbekanntem Wert gilt «alt». ?licht=neu schaltet alles ein, ein einzelner Schalter geht vor.
 * - saum: 0 der dunkle Saum (10.11.2026), 1 (?saum=farbig) dazu ein schmaler farbiger Anteil, 2 (?saum=boden) dazu der
 *   getönte Bodenschein; 1 und 2 wirken nur auf hellen Brettern (uWeltHell)
 * - komet: ein heller Kopf an der Wachstumsfront (KOMET)
 * - blitze: Lichtblitze in der Farbe des Lichts, der Stern am Kristall tritt nach dem Aufblühen zurück, der Kombinator
 *   zeigt die Mischfarbe (FLARE_STYLE), der Kristall antwortet auf das Licht (einschlag in feld.js)
 * - abfluss: Entfallenes Licht fliesst vom Schnittort her ab, statt überall zugleich auszublenden (abfliessen in
 *   src/strahlzeit.js); beim Levelwechsel (kein Licht mehr) blendet es aus wie ohne
 */
const LICHT = (() => {
  const q = new URLSearchParams(location.search), alles = q.get('licht') === 'neu';
  const stufe = { farbig: 1, boden: 2 };
  const neu = (name) => (q.has(name) ? q.get(name) === 'neu' : alles);
  return {
    saum: q.has('saum') ? stufe[q.get('saum')] ?? 0 : alles ? 2 : 0,
    komet: neu('komet'),
    blitze: neu('blitze'),
    abfluss: neu('abfluss'),
  };
})();

/**
 * Komet an der Front (LICHT.komet): Vorn steigt er über anstieg an, dahinter klingt er exponentiell ab (auf 1/e nach
 * schweif Welteinheiten). So überlappen sich die Köpfe aufeinanderfolgender Bilder, auch bei 30 Bildern je Sekunde, wo die
 * Front je Bild eine Einheit weit springt. hof: Breite des Leuchtens am Kopf, kern: Helligkeit des Kerns (mehr kippt bei
 * Rot und Blau ins Weisse, siehe BEAM.coreWhite), je als Faktor. rund: So weit (mal Abstand zur Mitte im Quadrat) bleibt
 * der Rand der Front zurück, sonst endete der breite Hof wie abgeschnitten.
 */
const KOMET = { anstieg: 0.15, schweif: 0.75, hof: 1.6, kern: 1.4, rund: 6 };

/**
 * Komet und Lichtstoss auf hellem Grund (uWeltHell): Heller geht dort nicht, Sand ist schon fast weiss. Darum trägt sie der
 * Saum statt des Lichts: Unter ihnen ist er dunkler (nicht breiter, das läse sich als Schatten), sein farbiger Anteil
 * (LICHT.saum) satter und viel breiter, je als Zuschlag bei voller Stärke; der Kern wird nicht heller.
 */
const KOPF_HELL = { saum: 0.35, farbe: 0.25, breiteKomet: 1.3, breiteStoss: 1.9 };

const BEAM = {
  coreWidth: 0.011,
  glowWidth: 0.054,
  glowGain: 1.15,      // farbiges Leuchten (Weiss bleibt bei 1)
  coreWhite: 0.06,     // Weissanteil im Kern farbiger Strahlen (früher 0.32: der Kern wirkte fast weiss)
  shade: 0.4,          // dunkler Saum ums Leuchten (beamShadeMaterial), Deckkraft in der Mitte
  shadeWidth: 0.13,
  tint: 0.8,           // farbiger Anteil des Saums (LICHT.saum) auf hellem Grund, Stärke in der Mitte
  tintWidth: 0.05,
  tintLum: 0.35,       // Helligkeit seiner Tönung (beamTint)
  tintNeutral: 0.4,    // neutraler Anteil der Tönung bei Gelb und Weiss
  floorTint: 0.25,     // getönter Bodenschein auf hellem Grund, Stärke in der Mitte
  quadWidth: 0.34,     // halbe Breite der Billboard-Fläche (Halo und Saum laufen an ihrem Rand auf null aus)
  floorWidth: 0.75,
  dustCount: IS_MOBILE ? 700 : 1600,
  // 2 vec4 pro Segment + Palette + Matrizen müssen unter MAX_VERTEX_UNIFORM_VECTORS bleiben (WebGL1: min. 128)
  maxDustSegments: renderer.capabilities.maxVertexUniforms >= 160 ? 48 : 32,
};

// Weglänge gehört zum Schlüssel: derselbe Abschnitt über einen neuen Weg ist ein neuer Abschnitt.
// Würfel-Level: mit Ebene y (im 2D-Feld undefined und damit gleich für alle)
const segmentKey = (s) => `${s.x0},${s.y0},${s.z0},${s.x1},${s.y1},${s.z1},${s.color},${s.dist0.toFixed(3)}`;
const ortKey = (x, y, z) => [x, y, z].map((v) => Math.round((v || 0) * 1e3) + 0).join();
// Anfang und Richtung eines Abschnitts, ohne Farbe und Länge
const wegKey = (s) => [s.x0, s.y0, s.z0, ...[s.x1 - s.x0, (s.y1 - s.y0) || 0, s.z1 - s.z0].map((v) => Math.round(v / s.length * 1e3) + 0)].join();
/** Pfad und Farbe eines Abschnitts. */
const strahlKey = (s) => `${wegKey(s)},${s.color}`;
const eventKey = (e) => `${e.kind},${e.x},${e.y},${e.z},${e.color},${e.dist.toFixed(3)}`;

/*
 * Ausgleich je Farbe [Breite, Leuchten, Kern], damit alle Strahlen gleich dick wirken (Wunsch 10.11.2026: Blau wirkte
 * viel dünner als Grün). Bei gleicher Breite im Shader wirken dunkle Farben dünner: Ihr Leuchten fällt früher unter die
 * Sichtbarkeit, und ihr Kern bleibt unter der Bloom-Schwelle, während Grün und Gelb aufblühen. Breite wirkt auf Kern,
 * Leuchten und Saum, Leuchten auch auf den Schein auf dem Brett. Abgeglichen an sieben parallelen Strahlen vor
 * Milchstrasse, Strand und Dorf, Desktop und Handy (Breite quer zum Strahl, Perspektive herausgerechnet).
 */
const BEAM_EVEN = {
  1: [1.35, 1.18, 1.12], // Rot
  2: [1, 1, 1],          // Grün
  3: [1, 1, 1],          // Gelb
  4: [1.5, 1.3, 1.25],   // Blau
  5: [1.1, 1.03, 1],     // Magenta
  6: [1.05, 1.03, 1],    // Cyan
  7: [1, 1, 1],          // Weiss
};
/*
 * Dasselbe für LICHT.saum auf hellem Grund: Der farbige Anteil trägt dort Blau und Rot, mit dem Satz oben wirkten sie
 * dicker als Grün. Gemessen an sieben Strahlen auf Strand und Wüste, Desktop und Handy (Breite auf halber Farbstärke).
 * Der Shader mischt nach uWeltHell, dunkle Bretter behalten den Satz oben.
 */
const BEAM_EVEN_HELL = {
  1: [1.2, 1.18, 1.12], 2: [1, 1, 1], 3: [1, 1, 1], 4: [1.15, 1.3, 1.25], 5: [1.05, 1.03, 1], 6: [1.05, 1.03, 1], 7: [1, 1, 1],
};

/**
 * Tönung des Grunds unter einem Strahl (LICHT.saum): seine Farbe auf die Helligkeit BEAM.tintLum gebracht, helle Farben
 * abgedunkelt, dunkle (Rot, Blau, Magenta) mit Weiss gemischt. Gelb und Weiss liegen nahe an der Farbe des Sands und
 * dunkeln ihn erst mit einem neutralen Anteil ab.
 */
const beamTint = (color) => {
  const c = COLOR_RGB[color], lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, ziel = BEAM.tintLum;
  const tint = c.clone();
  if (lum > ziel) tint.multiplyScalar(ziel / lum);
  else tint.lerp(new THREE.Color(1, 1, 1), (ziel - lum) / (1 - lum));
  return color === 3 || color === 7 ? tint.lerp(new THREE.Color(ziel, ziel, ziel), BEAM.tintNeutral) : tint;
};
const BEAM_TINT = LICHT.saum ? Object.fromEntries(Object.keys(COLOR_RGB).map((c) => [c, beamTint(+c)])) : null;

const BEAM_VERTEX_COMMON = `
  attribute vec3 aStart;
  attribute vec3 aEnd;
  attribute vec2 aCorner;   // x: -1 Anfang / +1 Ende · y: Seite
  attribute vec3 aColor;
  attribute vec2 aDist;     // x: Weglänge ab Quelle am Anfang · y: Länge
${LICHT.abfluss ? `  // x: Startweg der Front · y: Geburtszeit · z: Sterbezeit (−1 = lebt) · w: −1e6; fliesst er ab: x: Ort der Front ·
  // y: Tempo des Endes, negativ: ohne Nachglimmen · z: Zeit, zu der es losläuft · w: Schnittort
  attribute vec4 aLife;` : `  attribute vec3 aLife;     // x: Startweg der Front · y: Geburtszeit · z: Sterbezeit (−1 = lebt)`}
  attribute vec3 aCap0;     // Schnittnormale am Anfang (im 2D-Feld waagrecht, im Würfel beliebig)
  attribute vec3 aCap1;     // … und am Ende
  attribute float aFade;    // Ausblendstrecke vor dem Ende (Welt, ab Plattenkante; 0 = hartes Ende)
  attribute vec3 aEven;     // Ausgleich der Farbe (BEAM_EVEN): Breite, Leuchten, Kern
  varying vec3 vEven;${LICHT.saum ? `
  attribute vec3 aTint;     // Tönung des Grunds (beamTint)
  attribute vec3 aEvenHell; // Ausgleich der Farbe auf hellem Grund (BEAM_EVEN_HELL)
  uniform float uWeltHell;
  varying vec3 vTint;` : ''}
  uniform float uHalfWidth;
  varying vec2 vLocal;      // x: entlang (Welt, 0..Länge, ausserhalb = Kappe) · y: quer
  varying vec3 vColor;
  varying vec2 vDist;
  varying ${LICHT.abfluss ? 'vec4' : 'vec3'} vLife;
  varying vec3 vWorld;
  varying vec2 vCut;        // Abstand vor den Schnittebenen an Anfang (x) und Ende (y)
  varying float vFade;
  void passCaps(vec3 s, vec3 e, vec3 p) {
    vWorld = p;
    vFade = aFade;
    vEven = aEven;${LICHT.saum ? `
    vTint = aTint;
    vEven = mix(aEven, aEvenHell, uWeltHell);` : ''}
    // Der Abstand zu einer Ebene ist linear in p – über die flache Kapsel interpoliert bleibt er exakt.
    vCut = vec2(dot(p - s, mat3(modelMatrix) * aCap0), dot(p - e, mat3(modelMatrix) * aCap1));
  }
`;

const BEAM_FRAGMENT_COMMON = `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uFadeOut;
  uniform vec2 uCapSoft;    // Übergangsbreite des Schnitts an den Enden
  varying vec2 vLocal;
  varying vec3 vColor;
  varying vec2 vDist;
  varying ${LICHT.abfluss ? 'vec4' : 'vec3'} vLife;
  varying vec3 vWorld;
  varying vec2 vCut;
  varying float vFade;
  varying vec3 vEven;

  float hash1(float n) { return fract(sin(n) * 43758.5453123); }
  float noise1(float x) {
    float i = floor(x), f = fract(x);
    return mix(hash1(i), hash1(i + 1.0), f * f * (3.0 - 2.0 * f));
  }
  // Abstand zur Kapsel, Weglänge am nächsten Punkt und Sichtbarkeit (Front + Ausblenden)
  float cutDist; // Abstand zur nächsten Schnittebene (Spiegelfläche, Strahlende)${LICHT.komet ? `
  float kopf;    // Komet an der Front, 0 … 1; entfallene Abschnitte haben keinen, ausgewachsene hat er verlassen` : ''}${LICHT.abfluss ? `
  float kernAnteil; // 0, wo hinter dem Ende eines abfliessenden Abschnitts nur noch der Hof nachglimmt` : ''}
  void beamDistance(out float d, out float pathDist, out float visible) {
    float along = clamp(vLocal.x, 0.0, vDist.y);
    d = length(vec2(vLocal.x - along, vLocal.y));
    pathDist = vDist.x + along;
    bool dying = vLife.z >= 0.0;
    float t = dying ? min(uTime, vLife.z) : uTime;
    float front = vLife.x + uSpeed * (t - vLife.y);${LICHT.abfluss ? `
    bool abfluss = vLife.w > -1e5;
    if (abfluss) front = vLife.x;` : ''}
    ${LICHT.komet ? `float rand = min(d, 0.34), rueck = front - pathDist - ${KOMET.rund.toFixed(3)} * rand * rand;
    visible = smoothstep(0.0, ${KOMET.anstieg.toFixed(3)}, rueck);
    kopf = dying ? 0.0 : visible * exp(-max(rueck - ${KOMET.anstieg.toFixed(3)}, 0.0) / ${KOMET.schweif.toFixed(3)});`
    : 'visible = 1.0 - smoothstep(front - 0.25, front, pathDist);'}
    // Schnitt an Anfang und Ende: hinter Spiegelfläche bzw. jenseits des Endpunkts kein Leuchten
    float k0 = vCut.x;
    float k1 = vCut.y;
    cutDist = min(k0, k1);
    visible *= smoothstep(uCapSoft.x, uCapSoft.y, k0) * smoothstep(uCapSoft.x, uCapSoft.y, k1);
    // Auslaufen in die Ferne: über die letzte Strecke weich auf null
    if (vFade > 0.0) {
      float f = smoothstep(0.0, vFade, vDist.y - along);
      visible *= f * f;
    }
    ${LICHT.abfluss ? `kernAnteil = 1.0;
    if (abfluss) {
      if (uTime > vLife.z) {
        float ende = vLife.w + abs(vLife.y) * (uTime - vLife.z);
        float rest = smoothstep(ende - ${ABFLUSS.kante.toFixed(3)}, ende, pathDist);
        float glimm = vLife.y < 0.0 ? 0.0 : clamp(1.0 - (ende - pathDist) / (vLife.y * ${ABFLUSS.glimmen.toFixed(3)}), 0.0, 1.0);
        float hof = max(rest, ${ABFLUSS.rest.toFixed(3)} * glimm * glimm);
        kernAnteil = rest / max(hof, 1e-4);
        visible *= hof;
      }
    } else ` : ''}if (dying) {
      float f = clamp(1.0 - (uTime - vLife.z) / uFadeOut, 0.0, 1.0);
      visible *= f * f;
    }
  }
`;

/**
 * Lichtstoss (beamView.puls) und Einatmen (beamView.atem) im Raum der Weglänge, wie die Wachstumsfront: So starten alle
 * Lampen gemeinsam, und der Ausgang eines Kombinators folgt der Weglänge der Logik. Im Paket ist das Leuchten STOSS_LICHT.hof
 * mal so stark und breite mal so breit, der Kern nur kern mal so hell (sonst kippen Rot und Blau ins Weisse). Das Einatmen
 * dämpft vor der Front, ab dem Paket gilt wieder die volle Helligkeit.
 */
const STOSS_LICHT = { hof: 1.8, breite: 1.5, kern: 1.3 };
const STOSS_AUS = -1e6; // Ort der Pulsfront ohne Puls: vor jeder Lampe
const stossUniforms = {
  uAtem: { value: 1 },
  uPuls: { value: new THREE.Vector2(STOSS_AUS, 1) }, // Weglänge der Front, Länge des Pakets
};
const STOSS_GLSL = `
  uniform float uAtem;
  uniform vec2 uPuls;
  float paket; // 0 … 1, Lichtpaket an dieser Weglänge
  float stossHelligkeit(float pathDist) {
    float x = (uPuls.x - pathDist) / uPuls.y;
    float da = smoothstep(0.0, 0.2, x);
    paket = da * (1.0 - smoothstep(0.4, 1.0, x));
    return mix(uAtem, 1.0, da);
  }
`;

const beamMaterialParams = (extraUniforms, vertexMain, fragment) => ({
  uniforms: Object.assign({
    uTime: { value: 0 },
    uSpeed: { value: FRONT.tempo },
    uFadeOut: { value: FRONT.ausblenden },
    uHalfWidth: { value: BEAM.quadWidth },
    uCapSoft: { value: new THREE.Vector2(-0.006, 0.01) },
    uWeltHell: weltwerte.uWeltHell,
  }, extraUniforms),
  vertexShader: BEAM_VERTEX_COMMON + vertexMain,
  fragmentShader: fragment,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide, // Wicklung der Billboards hängt von Strahl- und Blickrichtung ab
  fog: false,
  extensions: { derivatives: true }, // fwidth() für die Kantenglättung des Kerns (WebGL1; WebGL2 hat es immer)
});

// Billboard-Kapsel um den Strahl, zur Kamera gedreht (Strahl und dunkler Saum)
const BEAM_BILLBOARD_MAIN = `
  void main() {
    vec3 s = (modelMatrix * vec4(aStart, 1.0)).xyz;
    vec3 e = (modelMatrix * vec4(aEnd, 1.0)).xyz;
    vec3 axis = e - s;
    float len = max(length(axis), 1e-4);
    vec3 dir = axis / len;
    vec3 base = aCorner.x < 0.0 ? s : e;
    vec3 c = cross(dir, normalize(cameraPosition - base));
    // Absicherung, falls der Strahl genau auf die Kamera zeigt
    vec3 side = length(c) < 1e-4 ? normalize(vec3(-dir.z, 0.0, dir.x) + 1e-5) : normalize(c);
    vec3 p = base + dir * aCorner.x * uHalfWidth + side * aCorner.y * uHalfWidth;
    vLocal = vec2(aCorner.x < 0.0 ? -uHalfWidth : len + uHalfWidth, aCorner.y * uHalfWidth);
    vColor = aColor;
    vDist = aDist;
    vLife = aLife;
    passCaps(s, e, p);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }`;

const beamMaterial = new THREE.ShaderMaterial(beamMaterialParams(
  {
    ...stossUniforms,
    uCore: { value: BEAM.coreWidth },
    uGlow: { value: BEAM.glowWidth },
    uIntensity: { value: 1 },
    uCalm: { value: 0 }, // 1: ohne Fliessen und Energiepakete (Spiegelung, renderReflection)
  },
  BEAM_BILLBOARD_MAIN,
  BEAM_FRAGMENT_COMMON + STOSS_GLSL + `
  uniform float uCore;
  uniform float uGlow;
  uniform float uIntensity;
  uniform float uCalm;
  uniform float uHalfWidth;
  uniform float uWeltHell;
  void main() {
    // Pixelgrösse vor discard bestimmen (Ableitungen nur in einheitlichem Kontrollfluss verlässlich)
    float px = length(vec2(dFdx(vLocal.y), dFdy(vLocal.y)));
    float d, pathDist, visible;
    beamDistance(d, pathDist, visible);
    if (visible <= 0.001) discard;${LICHT.komet ? `
    kopf *= 1.0 - uCalm; // nicht in der Spiegelung` : ''}

    float stoss = stossHelligkeit(pathDist);

    // Fliessen: zwei gegenläufige Rauschbänder + seltene, wandernde Energiepakete
    float flow = 0.82
      + 0.12 * noise1(pathDist * 7.0 - uTime * 5.5)
      + 0.08 * noise1(pathDist * 19.0 + uTime * 3.1);
    // Pakete hellen nur den weichen Glow auf (der allein unter der Bloom-Schwelle bleibt; über dem Kern blüht es an
    // einem Paket so nur rund 10 % stärker): Früher hoben sie auch den Kern (bis 2,4fach) – der blühte an jedem
    // Paket zu einer Beule auf, und die wandernden Beulen liessen den Strahl wellig wirken, am stärksten bei flachem
    // Blick, wo die Pakete im Bild dicht aufeinander folgen.
    float packet = pow(max(0.0, sin(pathDist * 1.6 - uTime * 4.2)), 24.0) * 0.3;
    flow = mix(flow, 0.92, uCalm); // 0.92: Mittel des Fliessens
    packet *= 1.0 - uCalm;
    // Glow-Breite fest: Das frühere "Atmen" (Breite ±8 % entlang des Strahls, wandernd) wirkte auf scharfen
    // Bildschirmen wie Wellen – vor allem bei Strahlen quer zur Blickrichtung. Leicht schmaler als uGlow,
    // damit es im Mittel wie vorher aussieht.
    float gw = uGlow * 0.95 * vEven.x * (1.0 + ${(STOSS_LICHT.breite - 1).toFixed(3)} * paket)${LICHT.komet ? ` * (1.0 + ${(KOMET.hof - 1).toFixed(3)} * kopf)` : ''};

    // Kern nie schmaler als etwa ein Bildpunkt: Auf kleinen Schirmen (Handy) war er dünner als ein Pixel und
    // zerfiel je nach Winkel in Treppen und Lücken, die der Bloom noch verstärkte. Breiter heisst hier
    // gleich hell im Ganzen – die Spitze wird im selben Verhältnis gedämpft.
    // px (oben): Pixelgrösse aus der Querkoordinate vLocal.y (linear, ohne Knick) als echte Gradientenlänge.
    // fwidth(d) sprang an der Mittellinie (d = |y|) je 2×2-Pixelblock um bis zu das Doppelte – der Kern
    // pulsierte entlang schräger Strahlen und wirkte wellenförmig.
    float coreW = uCore * vEven.x;
    float cw = max(coreW, px * 1.5);
    float core = exp(-(d * d) / (cw * cw)) * (coreW / cw) * vEven.z * (1.0 + ${(STOSS_LICHT.kern - 1).toFixed(3)} * paket * (1.0 - uWeltHell))${LICHT.komet ? `
                 * (1.0 + ${(KOMET.kern - 1).toFixed(3)} * kopf * (1.0 - uWeltHell))` : ''};
    // Glow und Halo laufen vor Spiegelflächen und Enden aus: sonst legt sich der breite Saum
    // über die ganze Glasplatte bzw. den Edelstein und wirkt, als schiene Licht hindurch.
    // (den Lichtfleck auf der Glasfläche zeichnet beamView als eigenes, flaches Objekt)
    float nearCut = smoothstep(0.0, min(0.2, vDist.y * 0.3), cutDist);
    float glow = exp(-(d * d) / (gw * gw)) * mix(0.8, 1.0, nearCut);
    // am Rand der Billboard-Fläche auf null: Mit den breiteren dunklen Farben (BEAM_EVEN) bliebe sonst eine feine Kante
    float halo = exp(-d / (gw * 1.8)) * 0.05 * nearCut * smoothstep(uHalfWidth, uHalfWidth * 0.8, d);

    // Kern fast weiss nur bei weissem Licht; farbige Strahlen behalten einen satten Kern
    float whiteness = min(min(vColor.r, vColor.g), vColor.b);
    vec3 hot = mix(vColor, vec3(1.0), mix(${BEAM.coreWhite.toFixed(3)}, 0.6, whiteness));
    // Helle Farben (Weiss, Gelb, Grün; Cyan seit den satten Farben kaum noch) überschreiten die Bloom-Schwelle viel
    // stärker als Rot oder Blau – gedämpft, damit alle Strahlen gleich kräftig wirken.
    float bright = smoothstep(0.35, 0.95, dot(vColor, vec3(0.2126, 0.7152, 0.0722)));
    float gain = mix(${BEAM.glowGain.toFixed(3)}, 1.0, whiteness) * vEven.y; // Weiss bleibt, wie es ist
    vec3 col = vColor * (glow * mix(0.95, 0.75, whiteness) + halo) * flow * (1.0 + packet) * mix(1.0, 0.72, bright)
               * gain * (1.0 + ${(STOSS_LICHT.hof - 1).toFixed(3)} * paket)
             + hot * core * 3.0 * mix(1.0, 0.8, bright)${LICHT.abfluss ? ' * kernAnteil' : ''};
    col *= uIntensity * visible * stoss;
    gl_FragColor = vec4(col, 1.0);
  }`
));

// Dunkler Saum ums Leuchten, vor dem Strahl gezeichnet (Wunsch 10.11.2026, Variante «Dunkler Saum»). Additives Licht
// kann einen hellen Grund (Sand, Wiese) nur aufhellen, die Farbe geht dort im Weiss unter; der Saum dunkelt den Grund
// ums Leuchten ab (Ziel · (1 − a)), danach legt sich die Farbe darauf. Vor dunklem Himmel wirkt er kaum.
// LICHT.saum: Unter dem Kern multipliziert ein schmaler Anteil den hellen Grund mit der Strahlfarbe, wie Licht durch
// farbiges Glas (Ziel · Quellfarbe); der breite bleibt grau. Auf dunklen Brettern (uWeltHell 0) dasselbe Bild wie ohne.
const beamShadeMaterial = new THREE.ShaderMaterial(Object.assign(beamMaterialParams(
  { ...stossUniforms, uShade: { value: BEAM.shade }, uShadeWidth: { value: BEAM.shadeWidth } },
  BEAM_BILLBOARD_MAIN,
  BEAM_FRAGMENT_COMMON + STOSS_GLSL + `
  uniform float uShade;
  uniform float uShadeWidth;
  uniform float uHalfWidth;
  uniform float uWeltHell;${LICHT.saum ? `
  varying vec3 vTint;` : ''}
  void main() {
    float d, pathDist, visible;
    beamDistance(d, pathDist, visible);
    ${LICHT.abfluss ? 'visible *= kernAnteil;\n    ' : ''}if (visible <= 0.001) discard;
    float nearCut = smoothstep(0.0, min(0.2, vDist.y * 0.3), cutDist);
    stossHelligkeit(pathDist); // setzt paket
    float k = uWeltHell * ${LICHT.komet ? 'max(paket, kopf)' : 'paket'}; // KOPF_HELL
    float sw = uShadeWidth * vEven.x;
    // am Rand der Billboard-Fläche auf null (breiter Saum bei Blau, siehe BEAM_EVEN: sonst eine feine Kante)
    float a = uShade * (1.0 + ${KOPF_HELL.saum.toFixed(3)} * k) * exp(-(d * d) / (sw * sw)) * smoothstep(uHalfWidth, uHalfWidth * 0.8, d) * nearCut * visible;
    ${LICHT.saum ? `float tw = ${BEAM.tintWidth.toFixed(3)} * vEven.x * (1.0 + uWeltHell * ${LICHT.komet ? `max(${KOPF_HELL.breiteStoss.toFixed(3)} * paket, ${KOPF_HELL.breiteKomet.toFixed(3)} * kopf)` : `${KOPF_HELL.breiteStoss.toFixed(3)} * paket`});
    float tint = ${BEAM.tint.toFixed(3)} * (1.0 + ${KOPF_HELL.farbe.toFixed(3)} * k) * uWeltHell * exp(-(d * d) / (tw * tw)) * smoothstep(uHalfWidth, uHalfWidth * 0.8, d) * nearCut * visible;
    gl_FragColor = vec4((1.0 - a) * mix(vec3(1.0), vTint, tint), 1.0);` : 'gl_FragColor = vec4(0.0, 0.0, 0.0, a);'}
  }`
), {
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.ZeroFactor,
  blendDst: LICHT.saum ? THREE.SrcColorFactor : THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.ZeroFactor, // Alpha des Bildes bleibt (0 markiert den Himmel für die Aberration, BRUSH_MARK die
                                   // gemalten Ebenen)
  blendDstAlpha: THREE.OneFactor,
}));

// Bodenschein: flache Kapsel auf der Platte – das Licht "streift" den Stein.
// LICHT.saum 2: Auf hellen Brettern geht additives Licht im Sand unter, dort tönt der Schein den Grund (Ziel ·
// Quellfarbe). Dort liegt er im Bild genau hinter dem Strahl statt senkrecht darunter: Senkrecht darunter sah man ihn von
// schräg oben versetzt neben dem Strahl, und eine Tönung liest sich dort als fremder Streifen, nicht als Schein.
// Ein Zeichenaufruf kann nur eines von beiden: Bis zur halben Helligkeit des Grunds blendet der additive
// aus, darüber der tönende ein (bodenscheinFolgen wechselt dort, wo beide null sind, nur den Mischmodus, kein Programm).
const FLOOR_TINT = LICHT.saum === 2;
const floorGlowMaterial = new THREE.ShaderMaterial(Object.assign(beamMaterialParams(
  // breiter Schein → weicherer Schnitt, sonst harte Kante quer zum Strahl
  { uFloorWidth: { value: BEAM.floorWidth }, uCapSoft: { value: new THREE.Vector2(-0.05, 0.15) },
    ...stossUniforms },
  `
  uniform float uFloorWidth;
  varying float vLift;
  void main() {
    // Würfel: Strahlen höherer Ebenen werfen schwächeren Schein (Tiefenhinweis); im 2D-Feld negativ, wirkt nicht
    vLift = (aCorner.x < 0.0 ? aStart.y : aEnd.y) - ${CUBE_FLOOR.toFixed(4)}; // unterste Würfelebene: 0, 2D: < 0
    vec3 s = (modelMatrix * vec4(aStart, 1.0)).xyz;
    vec3 e = (modelMatrix * vec4(aEnd, 1.0)).xyz;
    vec3 axis = e - s;
    float len = max(length(axis), 1e-4);
    vec3 dir = axis / len;
    vec3 side = cross(dir, vec3(0.0, 1.0, 0.0));
    // senkrechter Strahl (Würfel): keine Querrichtung – die Kapsel fällt auf dem Boden zur Linie zusammen, kein Schein
    side = dot(side, side) < 1e-6 ? vec3(1.0, 0.0, 0.0) : normalize(side);
    vec3 base = aCorner.x < 0.0 ? s : e;
    vec3 p = base + dir * aCorner.x * uFloorWidth + side * aCorner.y * uFloorWidth;
    vLocal = vec2(aCorner.x < 0.0 ? -uFloorWidth : len + uFloorWidth, aCorner.y * uFloorWidth);
    vColor = aColor;
    vDist = aDist;
    vLife = aLife;
    passCaps(s, e, p); // Schnitt am Strahl selbst, vor dem Absenken (Würfel: Normalen mit Höhenanteil)
    ${FLOOR_TINT ? `// vom Auge durch den Strahl auf den Boden; nicht, wenn das Auge kaum höher liegt (Würfel)
    float ueber = cameraPosition.y - p.y;
    if (uWeltHell > 0.5 && ueber > 1.0) p = cameraPosition + (p - cameraPosition) * (cameraPosition.y - 0.004) / ueber;
    vWorld = p; // für die Plattenkante
    ` : ''}p.y = 0.004;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }`,
  BEAM_FRAGMENT_COMMON + STOSS_GLSL + `
  varying float vLift;${FLOOR_TINT ? `
  uniform float uWeltHell;
  varying vec3 vTint;` : ''}
  void main() {
    float d, pathDist, visible;
    beamDistance(d, pathDist, visible);
    ${LICHT.abfluss ? 'visible *= kernAnteil;\n    ' : ''}if (visible <= 0.001) discard;
    // nie über die Plattenkante hinaus
    float edge = ${(PLATE / 2).toFixed(4)} - max(abs(vWorld.x), abs(vWorld.z));
    visible *= smoothstep(0.0, 0.3, edge) * exp(-max(vLift, 0.0) * 0.45);
    visible *= stossHelligkeit(pathDist) * (1.0 + ${(STOSS_LICHT.hof - 1).toFixed(3)} * paket);
    float spill = exp(-(d * d) / 0.03) * 0.045 + exp(-d / 0.3) * 0.01;${FLOOR_TINT ? `
    if (uWeltHell > 0.5) {
      float tint = ${BEAM.floorTint.toFixed(3)} * (2.0 * uWeltHell - 1.0) * exp(-(d * d) / 0.05) * visible; // läuft vor dem Rand der Fläche weich aus
      gl_FragColor = vec4(mix(vec3(1.0), vTint, tint), 1.0);
      return;
    }
    spill *= 1.0 - 2.0 * uWeltHell;` : ''}
    spill *= mix(1.0, 0.75, smoothstep(0.35, 0.95, dot(vColor, vec3(0.2126, 0.7152, 0.0722)))); // wie beim Strahl
    spill *= vEven.y; // Ausgleich der Farbe (BEAM_EVEN): dunkle Farben scheinen sonst kaum aufs Brett
    gl_FragColor = vec4(vColor * spill * visible, 1.0);
  }`
), FLOOR_TINT && { // gelten nur mit CustomBlending (bodenscheinFolgen)
  blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
}));
/** Mischmodus des Bodenscheins nach der Helligkeit des Bretts (je Bild; nur Zustand der Grafik, kein neues Programm) */
function bodenscheinFolgen() {
  if (FLOOR_TINT) floorGlowMaterial.blending = weltwerte.uWeltHell.value > 0.5 ? THREE.CustomBlending : THREE.AdditiveBlending;
}

/** Baut die Kapsel-Geometrie für eine Liste von Abschnitts-Datensätzen. */
function buildBeamGeometry(records) {
  const n = records.length;
  const start = new Float32Array(n * 12), end = new Float32Array(n * 12);
  const corner = new Float32Array(n * 8), color = new Float32Array(n * 12);
  const lw = LICHT.abfluss ? 4 : 3; // Werte je Ecke in aLife
  const dist = new Float32Array(n * 8), life = new Float32Array(n * 4 * lw);
  const cap0 = new Float32Array(n * 12), cap1 = new Float32Array(n * 12), fade = new Float32Array(n * 4);
  const even = new Float32Array(n * 12), tint = LICHT.saum ? new Float32Array(n * 12) : null;
  const evenHell = tint && new Float32Array(n * 12);
  const c0 = new THREE.Vector3(), c1 = new THREE.Vector3();
  const index = new Uint16Array(n * 6); // max. 256 Abschnitte × 4 Ecken < 65536
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  records.forEach((r, i) => {
    const s = r.seg, c = COLOR_RGB[s.color], ev = BEAM_EVEN[s.color];
    // Erst jenseits der Platte ausblenden: Weg bis zur Plattenkante entlang des Strahls (diagonal länger)
    const axis = Math.max(Math.abs(s.x1 - s.x0), Math.abs(s.z1 - s.z0)) / s.length;
    // Würfel: kein Plattenrand ringsum (Strahlen verlassen ihn auch nach oben) – ab der Würfelkante ausblenden
    const fadeLen = !s.fade ? 0 : s.y0 === undefined ? s.fade * CELL - PLATE_RIM / axis : s.fade * CELL;
    normalToWorld(s.n0, c0);
    normalToWorld(s.n1, c1);
    for (let k = 0; k < 4; k++) {
      const v = i * 4 + k;
      start[v * 3] = r.a.x; start[v * 3 + 1] = r.a.y; start[v * 3 + 2] = r.a.z;
      end[v * 3] = r.b.x; end[v * 3 + 1] = r.b.y; end[v * 3 + 2] = r.b.z;
      corner[v * 2] = corners[k][0]; corner[v * 2 + 1] = corners[k][1];
      color[v * 3] = c.r; color[v * 3 + 1] = c.g; color[v * 3 + 2] = c.b;
      dist[v * 2] = s.dist0 * CELL; dist[v * 2 + 1] = s.length * CELL;
      const ab = r.tempo !== undefined; // fliesst ab
      life[v * lw] = ab ? r.stand : r.start; life[v * lw + 1] = ab ? (r.belegt ? -r.tempo : r.tempo) : r.birth; life[v * lw + 2] = r.death;
      if (LICHT.abfluss) life[v * lw + 3] = ab ? r.ende : -1e6;
      fade[v] = fadeLen;
      even[v * 3] = ev[0]; even[v * 3 + 1] = ev[1]; even[v * 3 + 2] = ev[2];
      if (tint) { BEAM_TINT[s.color].toArray(tint, v * 3); evenHell.set(BEAM_EVEN_HELL[s.color], v * 3); }
      c0.toArray(cap0, v * 3);
      c1.toArray(cap1, v * 3);
    }
    index.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  });
  const geo = new THREE.BufferGeometry();
  // "position" wird nur für Bounding-Volumes gebraucht; die echte Lage entsteht im Shader.
  geo.setAttribute('position', new THREE.BufferAttribute(start, 3));
  geo.setAttribute('aStart', new THREE.BufferAttribute(start, 3));
  geo.setAttribute('aEnd', new THREE.BufferAttribute(end, 3));
  geo.setAttribute('aCorner', new THREE.BufferAttribute(corner, 2));
  geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
  geo.setAttribute('aDist', new THREE.BufferAttribute(dist, 2));
  geo.setAttribute('aLife', new THREE.BufferAttribute(life, lw));
  geo.setAttribute('aCap0', new THREE.BufferAttribute(cap0, 3));
  geo.setAttribute('aCap1', new THREE.BufferAttribute(cap1, 3));
  geo.setAttribute('aFade', new THREE.BufferAttribute(fade, 1));
  geo.setAttribute('aEven', new THREE.BufferAttribute(even, 3));
  if (tint) {
    geo.setAttribute('aTint', new THREE.BufferAttribute(tint, 3));
    geo.setAttribute('aEvenHell', new THREE.BufferAttribute(evenHell, 3));
  }
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  return geo;
}

/* ---------- Lichtblitze ---------- */

/**
 * Stern eines Lichtblitzes; fein: seine Strahlen über einem weichen Hof, der erst um den Stein herum voll ist: Die Mitte
 * deckt höchstens zu FLARE_MITTE, damit der Stein sichtbar bleibt.
 */
const FLARE_MITTE = 0.35;
function createFlareTexture(size, fein = false) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const h = size / 2;
  const g = ctx.createRadialGradient(h, h, 0, h, h, h);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.08, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.22)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.04)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  if (fein) { // breiter als die Scheibe: Der Hof soll neben dem Stein stehen, nicht auf ihm
    g.addColorStop(0.4, 'rgba(255,255,255,0.2)');
    g.addColorStop(0.75, 'rgba(255,255,255,0.05)');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  // Feiner Stern: zwei lange Strahlen (Kreuz) und vier kurze diagonale
  ctx.globalCompositeOperation = 'lighter';
  const ray = (angle, len, width, alpha) => {
    ctx.save();
    ctx.translate(h, h);
    ctx.rotate(angle);
    const lg = ctx.createLinearGradient(-len, 0, len, 0);
    lg.addColorStop(0, 'rgba(255,255,255,0)');
    lg.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(-len, -width / 2, len * 2, width);
    ctx.restore();
  };
  ray(0, h * 0.98, size * 0.012, 0.9);
  ray(Math.PI / 2, h * 0.98, size * 0.012, 0.9);
  ray(Math.PI / 4, h * 0.7, size * 0.006, 0.45);
  ray(-Math.PI / 4, h * 0.7, size * 0.006, 0.45);
  if (fein) { // zur Mitte hin ausdünnen: dort liegen alle Strahlen übereinander
    ctx.globalCompositeOperation = 'destination-in';
    const m = ctx.createRadialGradient(h, h, 0, h, h, h);
    m.addColorStop(0, `rgba(255,255,255,${FLARE_MITTE})`);
    m.addColorStop(0.1, `rgba(255,255,255,${FLARE_MITTE})`);
    m.addColorStop(0.45, 'rgba(255,255,255,1)');
    ctx.fillStyle = m;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

const flareTexture = createFlareTexture(256);
const flareFeinTexture = LICHT.blitze ? createFlareTexture(256, true) : null;
if (flareFeinTexture) renderer.initTexture(flareFeinTexture); // sonst lüde sie der erste Treffer hoch

/** Weicher, runder Lichtfleck für den Auftreffpunkt auf einer Spiegelfläche. */
function createSpotTexture(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const h = size / 2;
  const g = ctx.createRadialGradient(h, h, 0, h, h, h);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.12, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.2)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.03)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}
const spotTexture = createSpotTexture(128);
const SPOT_SIZE = 0.34;      // liegt sicher innerhalb der Glasfläche (0.87 × 0.55)
const SPOT_OFFSET = 0.009;   // knapp vor der Glasoberfläche (Glas: ±0.006)
const _spotTarget = new THREE.Vector3(), _spotNormal = new THREE.Vector3();
const blitzZufall = mulberry32(5); // Phasen der Blitze, die es nur mit Schaltern gibt
const spotGeometry = new THREE.PlaneGeometry(SPOT_SIZE, SPOT_SIZE);
/**
 * Lichtblitze je Ereignis: Grösse und Helligkeit. weiss: Anteil Weiss (ohne: FLARE_WEISS). ruhe: Darauf tritt der Blitz
 * nach dem Aufblühen in dauer Sekunden zurück, gezeichnet mit flareFeinTexture (Strahlen und Hof um den Stein); so stark,
 * dass ein getroffener Kristall auch auf dem Handy auf einen Blick von einem wartenden zu unterscheiden ist. versatz: so weit vor dem Ort, in Richtung des Eintritts.
 */
const FLARE_STYLE = {
  reflect: { scale: 0.3, intensity: 2.2 },
  refract: { scale: 0.42, intensity: 2.4 },
  filter:  { scale: 0.3,  intensity: 1.8 },
  merge:   { scale: 0.45, intensity: 2.2 },
  hit:     { scale: 0.95, intensity: 3.2 },
  absorb:  { scale: 0.32, intensity: 1.0 },
  floor:   { scale: 0.32, intensity: 1.0 },
  edge:   { scale: 0.0,  intensity: 0.0 },
};
if (LICHT.blitze) Object.assign(FLARE_STYLE, {
  refract: { scale: 0.26, intensity: 1.6 },
  merge:   { scale: 0.16, intensity: 1.4, weiss: 0, versatz: 0.2 }, // je ankommende Farbe, rein, an ihrer Eintrittsseite
  mix:     { scale: 0.3,  intensity: 1.4, weiss: 0.1 },             // der Kombinator selbst, in der Mischfarbe (mischung)
  hit:     { scale: 0.95, intensity: 3.2, ruhe: { scale: 1.0, intensity: 2.6, dauer: 0.4 } },
});
const FLARE_WEISS = LICHT.blitze ? 0.12 : 0.35, SPOT_WEISS = LICHT.blitze ? 0.12 : 0.25;
const WHITE = new THREE.Color(1, 1, 1);

/** Das Ereignis der Mischung am Kombinator id: dort, wo seine Farben ankommen, sobald jede Grundfarbe erstmals da ist. */
function mischung(result, id, color) {
  const ankommend = result.events.filter((e) => e.kind === 'merge' && e.element === id);
  if (!ankommend.length) return null;
  const erste = (b) => Math.min(...ankommend.filter((e) => e.color & b).map((e) => e.dist));
  const { x, y, z } = ankommend[0];
  return { kind: 'mix', x, y, z, color, dist: Math.max(...[1, 2, 4].filter((b) => color & b).map(erste)) };
}
/** Treffern am Kristall und am Kombinator die Richtung ihres Strahls geben (dir): die des Abschnitts, der dort endet. */
function richtungen(events, segs) {
  const offen = new Set(segs);
  for (const r of events) {
    if (r.ev.kind !== 'merge' && r.ev.kind !== 'hit') continue;
    for (const s of offen) {
      if (s.seg.color !== r.ev.color || Math.abs(s.end - r.worldDist) > 1e-6 || s.b.distanceToSquared(r.pos) > 1e-6) continue;
      r.dir = s.b.clone().sub(s.a).normalize();
      offen.delete(s); // zwei gleiche Strahlen von verschiedenen Seiten: jeder seinen
      break;
    }
  }
}

/** Einen Abschnitt erst ab der Weglänge ab zeigen (Welteinheiten): Davor ist er schon abgeflossen. */
function abschneiden(r, ab) {
  if (ab <= r.anfang) return;
  const s = r.seg, f = (ab - r.anfang) / (r.end - r.anfang), auf = (a, b) => a + (b - a) * f;
  const seg = { ...s, x0: auf(s.x0, s.x1), z0: auf(s.z0, s.z1), dist0: ab / CELL, length: s.length * (1 - f) };
  if (s.y0 !== undefined) seg.y0 = auf(s.y0, s.y1);
  seg.n0 = (s.y0 === undefined ? [s.x1 - s.x0, s.z1 - s.z0] : [s.x1 - s.x0, s.y1 - s.y0, s.z1 - s.z0]).map((v) => v / s.length);
  Object.assign(r, { seg, anfang: ab, a: r.a.clone().lerp(r.b, f) });
}

/* ---------- Staub im Strahl ---------- */

function createDust(count) {
  const rand = mulberry32(11);
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rand() - 0.5) * BOARD;
    pos[i * 3 + 1] = 0.12 + rand() * 0.72;
    pos[i * 3 + 2] = (rand() - 0.5) * BOARD;
    seed[i * 4] = rand() * 6.283;
    seed[i * 4 + 1] = 0.3 + rand() * 0.7;
    seed[i * 4 + 2] = rand();
    seed[i * 4 + 3] = rand();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));

  const N = BEAM.maxDustSegments;
  const palette = Array.from({ length: 8 }, (_, i) => (COLOR_RGB[i] ? COLOR_RGB[i].clone() : new THREE.Color(0, 0, 0)));
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uCount: { value: 0 },
      uSegA: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, // xyz + Farbindex
      uSegB: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, // xyz + Gewicht (Ausblenden)
      uPalette: { value: palette },
    },
    vertexShader: `
      #define N ${N}
      attribute vec4 aSeed;
      uniform float uTime, uPixelRatio;
      uniform int uCount;
      uniform vec4 uSegA[N];
      uniform vec4 uSegB[N];
      uniform vec3 uPalette[8];
      varying vec3 vColor;
      void main() {
        float ph = aSeed.x, sp = aSeed.y;
        // langsames Schweben mit zyklischem Auftrieb
        vec3 p = position;
        p.x += sin(uTime * 0.21 * sp + ph) * 0.18 + sin(uTime * 0.53 + ph * 3.0) * 0.04;
        p.z += cos(uTime * 0.17 * sp + ph * 1.7) * 0.18;
        p.y = 0.12 + mod(position.y - 0.12 + uTime * 0.02 * sp, 0.72);
        p = (modelMatrix * vec4(p, 1.0)).xyz;

        vec3 light = vec3(0.0);
        for (int i = 0; i < N; i++) {
          if (i >= uCount) break;
          vec3 a = uSegA[i].xyz;
          vec3 ab = uSegB[i].xyz - a;
          float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-5), 0.0, 1.0);
          vec3 q = a + ab * t - p;
          // Palette per Schleife, da dynamische Indizes in GLSL ES 1.0 nur eingeschränkt erlaubt sind
          vec3 col = vec3(0.0);
          for (int k = 1; k < 8; k++) if (float(k) == uSegA[i].w) col = uPalette[k];
          light += col * uSegB[i].w * exp(-dot(q, q) / 0.012);
        }
        float twinkle = 0.55 + 0.45 * sin(uTime * (1.5 + aSeed.z * 3.0) + ph * 5.0);
        vColor = light * twinkle;
        float lum = max(max(light.r, light.g), light.b);

        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = lum < 0.01 ? 0.0 : (2.0 + aSeed.w * 2.6) * uPixelRatio * (20.0 / -mv.z);
      }`,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float a = smoothstep(0.5, 0.0, length(c));
        gl_FragColor = vec4(vColor * a * a * 3.0, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.layers.set(LAYER_NO_REFLECT); // in der Spiegelung kaum sichtbar, spart einen Pass
  points.raycast = () => {};
  return points;
}

/* ---------- Ansicht ---------- */

const beamView = {
  group: new THREE.Group(),
  beams: null,
  floor: null,
  shade: null,        // dunkler Saum (beamShadeMaterial)
  segRecords: [],     // lebende Abschnitte
  dyingSegs: [],      // ausblendende Abschnitte
  eventRecords: [],   // lebende Ereignisse
  dyingEvents: [],
  flares: [],
  phasen: [],         // Phasen der Blitze aus phasenZufall
  ohneSchalter: [],   // mit Schaltern: Sterbezeiten der Blitze, die ohne noch ausblendeten (siehe _syncFlares)
  spots: [],          // Lichtflecken auf Spiegelflächen
  dust: createDust(BEAM.dustCount),
  time: 0,
  settleAt: 0,        // Zeit, ab der keine Strahlen mehr wachsen oder ausblenden
  maxEnd: 0,          // Weglänge des längsten Wegs
  stoss: null,        // der laufende Lichtstoss { start, tempo, t (Sekunden seit dem Start) }
  stossWacht: false,  // Weckstelle «Lichtstoss» eingetragen
  _toCam: new THREE.Vector3(),

  init() {
    boardGroup.add(this.group);
    this.group.add(this.dust);
  },

  _mesh(geo, mat, noReflect) {
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    m.renderOrder = 10;
    m.raycast = () => {};
    if (noReflect) m.layers.set(LAYER_NO_REFLECT);
    this.group.add(m);
    return m;
  },

  _rebuild() {
    if (this.beams) { this.group.remove(this.beams, this.floor, this.shade); this.beams.geometry.dispose(); }
    const geo = buildBeamGeometry(this.segRecords.concat(this.dyingSegs));
    // der dunkle Saum vor dem Strahl (nicht in der Spiegelung), auch vor dem Glas (renderOrder 5, ohne Tiefe): Liegt
    // ein Strahl dahinter, dunkelt er so nur den Grund ab, nicht die Glanzlichter von Prisma, Filter und Kombinator
    this.shade = this._mesh(geo, beamShadeMaterial, true);
    this.shade.renderOrder = 4.5;
    this.beams = this._mesh(geo, beamMaterial, false);
    this.floor = this._mesh(geo, floorGlowMaterial, true);
  },

  /** Neues Strahlergebnis übernehmen. instant = ohne Wachstums-Animation; delay = späterer Start neuer Strahlen. */
  update(result, instant = false, delay = 0) {
    const now = this.time;
    const prevSegs = new Map(this.segRecords.map(r => [r.key, r]));
    const prevEvents = new Map(this.eventRecords.map(r => [r.key, r]));

    // Neue Abschnitte starten an der frühesten Änderung – aber nie vor einer noch
    // wachsenden Front, sonst würden sie sich vom Strahl lösen.
    let freshStart = Infinity;
    // LICHT.abfluss: Endet ein Abschnitt nur anderswo (Spiegel längs gedreht: an seiner Kante statt in der Mitte), ist er
    // dasselbe Licht und wächst nicht neu; sonst stünde alles dahinter, bis die Front ihn noch einmal durchlaufen hat.
    const gekuerzt = new Map(); // Schlüssel des Abschnitts -> derselbe vorher
    if (LICHT.abfluss && !instant) {
      const licht = (s) => `${strahlKey(s)},${s.dist0.toFixed(3)}`, vorher = new Map(this.segRecords.map(r => [licht(r.seg), r]));
      for (const s of result.segments) {
        const key = segmentKey(s), r = vorher.get(licht(s));
        if (!r || prevSegs.has(key)) continue;
        gekuerzt.set(key, r);
        freshStart = Math.min(freshStart, r.end, (s.dist0 + s.length) * CELL);
      }
    }
    for (const s of result.segments) {
      const key = segmentKey(s);
      if (!prevSegs.has(key) && !gekuerzt.has(key)) freshStart = Math.min(freshStart, s.dist0 * CELL);
    }
    for (const r of this.segRecords) {
      // Noch nicht geborene Abschnitte (Verzögerung) zählen mit ihrem Startpunkt, nicht mit einer
      // "negativen" Front – sonst summiert sich die Verzögerung bei schnellen Mehrfachklicks.
      const front = frontAt(r, Math.max(now, r.birth));
      if (front < (r.seg.dist0 + r.seg.length) * CELL) freshStart = Math.min(freshStart, front);
    }
    const freshLife = instant ? { start: 1e6, birth: now } : { start: freshStart, birth: now + delay };

    const carry = (prev, key) => {
      const old = prev.get(key);
      return old && !instant ? { start: old.start, birth: old.birth } : freshLife;
    };

    const nextSegs = result.segments.map((s) => {
      const key = segmentKey(s);
      const life = gekuerzt.get(key) ?? carry(prevSegs, key);
      return {
        seg: s, key, pfad: wegKey(s), strahl: strahlKey(s), farbe: s.color, von: ortKey(s.x0, s.y0, s.z0), nach: ortKey(s.x1, s.y1, s.z1), start: life.start, birth: life.birth, death: -1,
        a: beamPointToWorld(s.x0, s.y0, s.z0), b: beamPointToWorld(s.x1, s.y1, s.z1),
        anfang: s.dist0 * CELL, end: (s.dist0 + s.length) * CELL,
      };
    });
    const mix = LICHT.blitze ? [...result.mixes ?? []].map(([id, color]) => mischung(result, id, color)).filter(Boolean) : [];
    // Jeder Strahl der Logik gibt seinen Abschnitt und gleich danach sein Ereignis aus: So findet jedes seinen Abschnitt
    // (an derselben Stelle können mehrere enden); die Mischungen am Schluss haben keinen
    let k = 0;
    const nextEvents = result.events.concat(mix).map((e) => {
      const s = result.segments[k], seins = s && s.x1 === e.x && s.y1 === e.y && s.z1 === e.z && Math.abs(s.dist0 + s.length - e.dist) < 1e-6;
      if (seins) k++;
      const key = eventKey(e);
      const life = carry(prevEvents, key);
      return { ev: e, key, ort: ortKey(e.x, e.y, e.z), strahl: seins ? strahlKey(s) : null, farbe: e.color, start: life.start, birth: life.birth, death: -1, worldDist: e.dist * CELL, pos: beamPointToWorld(e.x, e.y, e.z) };
    });

    if (LICHT.blitze) richtungen(nextEvents, nextSegs);

    // Entfallene Datensätze sterben jetzt und blenden aus (bereits ausblendende laufen weiter). LICHT.abfluss: Sie fliessen
    // ab, sobald die neue Front loswächst: Folgt ihnen neues Licht, genau mit ihm, sonst sind sie nach ABFLUSS.frist fort.
    const nextSegKeys = new Set(nextSegs.map(r => r.key).concat([...gekuerzt.values()].map(r => r.key)));
    const nextEventKeys = new Set(nextEvents.map(r => r.key));
    const expire = (list) => list.filter(r => !vorbeiAt(r, now));
    const wegSegs = this.segRecords.filter(r => !nextSegKeys.has(r.key)), wegEvents = this.eventRecords.filter(r => !nextEventKeys.has(r.key));
    if (LICHT.blitze || LICHT.abfluss) {
      const sichtbar = wegEvents.filter(r => r.ev.kind !== 'mix' && FLARE_STYLE[r.ev.kind].scale > 0);
      this.ohneSchalter = instant ? [] : this.ohneSchalter.filter(t => now - t < FRONT.ausblenden).concat(sichtbar.map(() => now));
    }
    const sterben = (list) => list.map(r => ({ ...r, death: now }));
    let weg;
    if (LICHT.abfluss && nextSegs.length) {
      // Was noch steht (schnell weitergedreht, sein Ende lief noch nicht los), richtet sich nach dem jetzt neuen Licht
      const steht = (r) => r.tempo !== undefined && r.death > now, laeuft = (r) => !steht(r);
      weg = abfliessen(wegSegs.concat(this.dyingSegs.filter(steht)), wegEvents.concat(this.dyingEvents.filter(steht)), now, now + delay,
        nextSegs.filter(r => frontAt(r, now) <= r.anfang));
      this.dyingSegs = this.dyingSegs.filter(laeuft);
      this.dyingEvents = this.dyingEvents.filter(laeuft);
    } else {
      weg = { segs: sterben(wegSegs), events: sterben(wegEvents) };
      // Kein Licht mehr: Was schon abfliesst, blendet mit allen anderen aus (Datensätze ohne tempo bleiben, wie sie sind)
      for (const r of this.dyingSegs) abschneiden(r, abbrechen(r, now));
      for (const r of this.dyingEvents) abbrechen(r, now);
    }
    this.dyingSegs = instant ? [] : expire(this.dyingSegs).concat(weg.segs);
    this.dyingEvents = instant ? [] : expire(this.dyingEvents).concat(weg.events);

    this.segRecords = nextSegs;
    this.eventRecords = nextEvents;
    this.maxEnd = Math.max(0, ...nextSegs.map(r => r.end));
    // bis hierhin wachsen Strahlen oder blenden aus (so lange bleibt die Hauptschleife wach, siehe sceneLoop.pending)
    const grow = instant ? 0 : Math.max(0, this.maxEnd - Math.min(freshStart, this.maxEnd)) / FRONT.tempo;
    this.settleAt = Math.max(this.settleAt, now + delay + grow + FRONT.ausblenden);
    if (LICHT.abfluss) for (const r of this.dyingSegs.concat(this.dyingEvents)) this.settleAt = Math.max(this.settleAt, vorbeiZeit(r));
    this._rebuild();
    this._syncFlares();
  },

  /** Alles vergessen (Levelwechsel): neue Strahlen wachsen danach frisch von den Quellen aus. */
  reset() {
    this.segRecords = []; this.dyingSegs = [];
    this.eventRecords = []; this.dyingEvents = [];
    this.ohneSchalter = [];
  },

  /** Ist ein Datensatz (Abschnittsende oder Ereignis) von seiner Front schon erreicht und noch nicht abgeflossen? */
  revealed(rec, dist) {
    return revealedAt(rec, dist, this.time);
  },
  /** War seine Front schon da? Wie revealed, gilt aber weiter, wenn er abfliesst: Blitze blenden dann aus (fadeAt). */
  erreicht(rec) { return frontAt(rec, this.time) >= rec.worldDist; },
  /**
   * Zeit auf der Uhr beamView.time, zu der die Front rec erreicht (Abschnitt: sein Ende, Ereignis: sein Ort), auch wenn sie
   * vergangen ist: revealed(rec, …) gilt genau ab dann (auf die Rundung der Gleitkommazahlen genau).
   */
  ankunft(rec) { return ankunftAt(rec, rec.worldDist ?? rec.end); },
  /**
   * Helligkeit aller Strahlen mal k (1: wie ohne). Gilt bis zum nächsten Aufruf oder bis ein Puls ausläuft (dann 1);
   * dämpft nur vor der Pulsfront.
   */
  atem(k) { stossUniforms.uAtem.value = k; },
  /**
   * Ein Lichtstoss läuft die Strahlen entlang: Er beginnt jetzt bei der Weglänge start (Welteinheiten ab der Quelle, wie
   * die Wachstumsfront) und läuft mit tempo Einheiten je Sekunde. tempo > 0 startet, tempo ≤ 0 beendet sofort; endet von
   * selbst, sobald das Paket den längsten Weg verlassen hat (stossDauer in src/strahlzeit.js), und stellt dabei den Atem
   * auf 1; kein Rückgabewert.
   */
  puls(start, tempo) {
    this.stoss = tempo > 0 ? { start, tempo, t: 0 } : null;
    stossUniforms.uPuls.value.set(this.stoss ? start : STOSS_AUS, this.stoss ? stossLaenge(tempo) : 1);
    if (!this.stoss) return;
    if (!this.stossWacht) sceneLoop.weckstelle('Lichtstoss', () => this.stoss !== null);
    this.stossWacht = true;
    sceneLoop.wake();
  },
  /** Den Stoss um dt weiterführen (nach dt, nicht nach der Uhr: Mit ?t= steht sie, settle spult mit dt vor). */
  _tickStoss(dt) {
    const s = this.stoss;
    if (!s) return;
    s.t += dt;
    if (s.t < stossDauer(Math.max(0, this.maxEnd - s.start), s.tempo)) { stossUniforms.uPuls.value.x = s.start + s.tempo * s.t; return; }
    this.puls(0, 0);
    this.atem(1);
  },

  _syncFlares() {
    const all = this.eventRecords.concat(this.dyingEvents).filter(r => FLARE_STYLE[r.ev.kind].scale > 0);
    const sprite = (map) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({
        map, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false,
      }));
      s.renderOrder = 11;
      s.raycast = () => {};
      // Nicht in der Bodenspiegelung: Versatz und Sichtseite gelten für die Hauptkamera,
      // gespiegelt lägen die Blitze auf der falschen Seite des Spiegels.
      s.layers.set(LAYER_NO_REFLECT);
      this.group.add(s);
      return s;
    };
    // phasenZufall ziehen auch die Elemente: Mit Schaltern (mehr Blitze, andere Zeiten) so oft ziehen wie ohne, sonst
    // drehten sie sich mit ?t= anders. Überzählige Blitze ziehen aus ihrer eigenen Folge.
    const ohne = LICHT.blitze || LICHT.abfluss ? this.ohneSchalter.length
      + this.eventRecords.filter(r => r.ev.kind !== 'mix' && FLARE_STYLE[r.ev.kind].scale > 0).length : all.length;
    while (this.phasen.length < ohne) this.phasen.push(phasenZufall() * 10);
    while (this.flares.length < all.length) {
      const s = sprite(flareTexture);
      s.userData.phase = this.phasen[this.flares.length] ?? blitzZufall() * 10;
      s.userData.pop = 0;
      s.userData.ruhe = 0;    // so weit ist er zurückgetreten (FLARE_STYLE.ruhe), 0 … 1
      s.userData.fein = null; // seine Zeichnung danach, ein zweites Sprite
      this.flares.push(s);
    }
    // Zustand je Datensatz: Ein Blitz, der bei einer Änderung das Sprite wechselt, blüht und tritt weiter zurück
    const vorher = LICHT.blitze && new Map(this.flares.filter((s) => s.userData.rec)
      .map(({ userData: u }) => [u.rec.key, { pop: u.pop, ruhe: u.ruhe }]));
    const perPlace = new Map(); // Blitze am selben Ort (z. B. drei Farben in einen Kombinator)
    const placeKey = (ev) => ev.x + ',' + ev.y + ',' + ev.z + ',' + ev.kind;
    for (const r of all) { const k = placeKey(r.ev); perPlace.set(k, (perPlace.get(k) || 0) + 1); }
    this.flares.forEach((s, i) => {
      const rec = all[i], style = rec && FLARE_STYLE[rec.ev.kind];
      if (rec) s.userData.share = style.versatz ? 1 : 1 / Math.sqrt(perPlace.get(placeKey(rec.ev)));
      const prevKey = s.userData.rec && s.userData.rec.key;
      s.visible = !!rec;
      s.userData.rec = rec || null;
      // Gleicher Blitz an gleicher Stelle behält seinen Zustand, sonst neu aufblühen
      if (rec && prevKey !== rec.key) {
        const da = this.erreicht(rec) && rec.birth < this.time ? 1 : 0;
        s.userData.pop = da;
        s.userData.ruhe = da;
        if (vorher) Object.assign(s.userData, vorher.get(rec.key));
      }
      if (style?.ruhe) s.userData.fein ??= sprite(flareFeinTexture);
      if (s.userData.fein) s.userData.fein.visible = false; // tick zeigt es
    });

    // Auftreffpunkte: flach auf der getroffenen Seite der Spiegelfläche, nur von vorn sichtbar
    // und tiefengetestet – so wirkt das Glas angestrahlt, ohne dass Licht hindurchscheint.
    // Nur lebende Treffer: ein ausblendender Spot behielte nach einer Drehung die alte Ausrichtung. Abfliessende nur
    // hinter dem Schnittort: Der Spiegel dort dreht sich gerade.
    const hits = this.eventRecords.concat(this.dyingEvents.filter(r => r.tempo !== undefined && r.worldDist > r.ende + 1e-3))
      .filter(r => r.ev.kind === 'reflect');
    while (this.spots.length < hits.length) {
      const m = new THREE.Mesh(
        spotGeometry,
        new THREE.MeshBasicMaterial({
          map: spotTexture, blending: THREE.AdditiveBlending, transparent: true,
          depthWrite: false, fog: false, side: THREE.FrontSide,
        })
      );
      m.renderOrder = 11;
      m.raycast = () => {};
      m.layers.set(LAYER_NO_REFLECT); // gespiegelt wäre der Fleck heller als die weichen Spiegelstrahlen
      m.userData.pop = 0;
      this.group.add(m);
      this.spots.push(m);
    }
    this.spots.forEach((m, i) => {
      const rec = hits[i];
      const prevKey = m.userData.rec && m.userData.rec.key;
      m.visible = !!rec;
      m.userData.rec = rec || null;
      if (!rec) return;
      if (prevKey !== rec.key) m.userData.pop = this.erreicht(rec) && rec.birth < this.time ? 1 : 0;
      const n = normalToWorld(rec.ev.normal, _spotNormal);
      m.position.copy(rec.pos).addScaledVector(n, SPOT_OFFSET);
      // Blickt der Fleck senkrecht nach oben oder unten (Würfel), braucht lookAt ein anderes "oben"
      m.up.set(0, Math.abs(n.y) > 0.99 ? 0 : 1, Math.abs(n.y) > 0.99 ? 1 : 0);
      m.lookAt(_spotTarget.copy(m.position).add(n));
    });
  },

  tick(t, dt) {
    this.time = t;
    beamMaterial.uniforms.uTime.value = t;
    floorGlowMaterial.uniforms.uTime.value = t;
    beamShadeMaterial.uniforms.uTime.value = t;
    bodenscheinFolgen();
    this._tickStoss(dt);

    // Vollständig ausgeblendete Abschnitte/Blitze aufräumen
    if (this.dyingSegs.length && this.dyingSegs.every(r => vorbeiAt(r, t))) {
      this.dyingSegs = [];
      this._rebuild();
    }
    if (this.dyingEvents.length && this.dyingEvents.every(r => vorbeiAt(r, t))) {
      this.dyingEvents = [];
      this._syncFlares();
    }

    // Lichtblitze: erscheinen, wenn die Front sie erreicht, dann sanftes Flackern
    const toCam = this._toCam;
    for (const s of this.flares) {
      const rec = s.userData.rec;
      if (!rec) continue;
      const style = FLARE_STYLE[rec.ev.kind];
      const on = this.erreicht(rec);
      s.userData.pop = on ? Math.min(1, s.userData.pop + dt * 6) : 0;
      const p = s.userData.pop;
      const burst = p < 1 ? 1 + Math.sin(p * Math.PI) * 0.8 : 1; // kurzer Überschwinger
      const ph = s.userData.phase;
      const flicker = 0.88 + 0.08 * Math.sin(t * 9.1 + ph) + 0.04 * Math.sin(t * 23.7 + ph * 2.0);
      // Spiegel-Blitz nur von der getroffenen Seite sichtbar (nicht durch das Objekt hindurch)
      toCam.copy(camera.position).sub(rec.pos).normalize();
      const n = rec.ev.normal;
      // Ab einem deutlich frontalen Blick sichtbar; bei streifendem Blick würde der Blitz über
      // Rahmen und Stützen hinausragen (und beim Schweben der Kamera ein- und ausblenden).
      const side = n ? THREE.MathUtils.smoothstep(toCam.dot(normalToWorld(n, _spotNormal)), 0.3, 0.55) : 1;
      const fade = fadeAt(rec, t) * side;
      let gross = style.scale, hell = style.intensity, zurueck = 0;
      if (style.ruhe) {
        s.userData.ruhe = p < 1 ? 0 : Math.min(1, s.userData.ruhe + dt / style.ruhe.dauer);
        zurueck = THREE.MathUtils.smoothstep(s.userData.ruhe, 0, 1);
        gross = THREE.MathUtils.lerp(gross, style.ruhe.scale, zurueck);
        hell = THREE.MathUtils.lerp(hell, style.ruhe.intensity, zurueck);
      }
      const scale = gross * p * burst * flicker * (0.4 + 0.6 * fadeAt(rec, t)) * (0.55 + 0.45 * side);
      s.scale.set(scale, scale, 1);
      s.material.rotation = Math.sin(t * 0.3 + ph) * 0.15;
      s.material.color.copy(COLOR_RGB[rec.ev.color]).lerp(WHITE, style.weiss ?? FLARE_WEISS).multiplyScalar(hell * flicker * fade * s.userData.share);
      // Richtung Kamera versetzt, damit Spiegelfläche/Edelstein den Blitz nicht halbiert
      s.position.copy(rec.pos).addScaledVector(toCam, 0.06);
      if (style.versatz && rec.dir) s.position.addScaledVector(rec.dir, -style.versatz);
      if (style.ruhe) { // vom vollen Stern auf den feinen überblenden; danach ist nur noch einer zu zeichnen
        const f = s.userData.fein;
        f.scale.copy(s.scale);
        f.position.copy(s.position);
        f.material.rotation = s.material.rotation;
        f.material.color.copy(s.material.color).multiplyScalar(zurueck);
        s.material.color.multiplyScalar(1 - zurueck);
        f.visible = zurueck > 0;
        s.visible = zurueck < 1;
      }
    }

    for (const m of this.spots) {
      if (!m.visible) continue;
      const rec = m.userData.rec;
      m.userData.pop = this.erreicht(rec) ? Math.min(1, m.userData.pop + dt * 6) : 0;
      const flicker = 0.92 + 0.08 * Math.sin(t * 7.3 + rec.worldDist * 3.0);
      m.material.color.copy(COLOR_RGB[rec.ev.color]).lerp(WHITE, SPOT_WEISS)
        .multiplyScalar(1.6 * m.userData.pop * flicker * fadeAt(rec, t));
    }

    this._updateDust(t);
  },

  /** Staub sieht nur die bereits sichtbaren (ggf. gekürzten) Abschnitte. */
  _updateDust(t) {
    const u = this.dust.material.uniforms;
    u.uTime.value = t;
    u.uPixelRatio.value = renderer.getPixelRatio();
    let n = 0;
    const lists = [this.segRecords, this.dyingSegs];
    for (const list of lists) {
      for (const r of list) {
        if (n >= BEAM.maxDustSegments) break;
        const d0 = r.seg.dist0 * CELL, len = r.seg.length * CELL;
        const visibleLen = Math.min(len, frontAt(r, t) - d0);
        const von = Math.max(0, endeAt(r, t) - d0); // so viel ist schon abgeflossen
        const weight = fadeAt(r, t);
        if (visibleLen <= von || weight <= 0) continue;
        const f = visibleLen / len, g = von / len;
        u.uSegA.value[n].set(r.a.x + (r.b.x - r.a.x) * g, r.a.y, r.a.z + (r.b.z - r.a.z) * g, r.seg.color);
        u.uSegB.value[n].set(r.a.x + (r.b.x - r.a.x) * f, r.a.y, r.a.z + (r.b.z - r.a.z) * f, weight);
        n++;
      }
    }
    u.uCount.value = n;
  },
};
beamView.init();

// Testschnittstelle: Diese Namen lesen Proben als globale Namen (src/seite/testschnittstelle.ts)
alsGlobal({
  beamView: () => beamView,
});

export { beamMaterial, beamShadeMaterial, beamView, buildBeamGeometry, floorGlowMaterial, LICHT, spotTexture, STOSS_AUS, WHITE };
