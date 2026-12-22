// Lösungsmoment und Levelfluss: Feier, Übergänge zwischen den Leveln (Ticket 04 von .scratch/umbau/, bis dahin in
// index.html). Den Speicherstand (progress) hält seit Ticket 05 src/spielstand.js.
import { haptik } from './haptik.js';
import { audio } from './ton.js';
import { BOARD, CELL, LOOK, PLATE, wenigerBewegung } from './konfiguration.ts';
import { arbeit, compileParallel, LAYER_NO_REFLECT, markShadowsDirty, renderer, scene, sceneLoop } from './szene.js';
import {
  boardTheme, SHOCK_MITTE_ARTEN, SHOCK_REST_S, SHOCK_SPEED, shockUniforms, steinwelle, weltwerte,
} from './brett/brett.js';
import { bloomPass } from './bildschritte.js';
import { cameraGoHome } from './kamera.js';
import { COLOR_RGB } from './brett/elemente.js';
import { boardGroup, cubeView, game, loadLevel, loesungBleibt, prepareLevel } from './brett/feld.js';
import { beamShadeMaterial, beamView, WHITE } from './brett/strahlen.js';
import { input, setHovered } from './eingabe.js';
import { fuehrung } from './fuehrung.js';
import { rezept } from './rezept.js';
import { ui } from './oberflaeche/ui.js';
import { story } from './geschichte/geschichte.js';
import { skyTheme } from './himmel/skybox.js';
import { adaptiveResolution } from './aufloesung.js';
import { mulberry32 } from '../zufall.js';
import { LOESUNG, loesungsplan } from '../loesungsplan.js';
import {
  abbauplan, aufbauplan, easeOutBack, fallhoehe, strecken, versinken, WECHSEL_ALT,
} from '../wechselplan.js';
import { LEVELS, LEVELS_3D } from '../logik.js';
import { t } from '../texte/sprache.js';
import { alsGlobal } from './testschnittstelle.ts';

/**
 * Schalter der Adresse für den Vergleich alt gegen neu (.scratch/aussehen/, Ticket 05), einmal beim Laden gelesen; ohne
 * Schalter oder mit unbekanntem Wert läuft alles wie bisher. wechsel=rollen: kürzerer Levelwechsel, der im ersten Bild
 * antwortet, der Aufbau in Rollen (src/wechselplan.js); wechsel=voll: dazu Stauchen, Strecken und der Fall der Kristalle.
 * loesung=neu: der Lösungsmoment nach der Zeitleiste in src/loesungsplan.js. ursprung=kristall: Die Lichtwelle entspringt am
 * Kristall, der zuletzt antwortet, statt in der Brettmitte (nur auf den Brettern in SHOCK_MITTE_ARTEN).
 */
const SCHALTER = (() => {
  const q = new URLSearchParams(location.search), wahl = (name, ...werte) => (werte.includes(q.get(name)) ? q.get(name) : null);
  return { wechsel: wahl('wechsel', 'rollen', 'voll'), loesung: wahl('loesung', 'neu'),
    ursprung: wahl('ursprung', 'kristall') };
})();

/* =====================================================================
   LÖSUNGSMOMENT — die Ziele leuchten nacheinander auf (mit ihren Tönen),
   dann erklingt der Akkord: Bloom pulsiert, eine Lichtwelle läuft über die
   Platte und es regnet Funken in den Zielfarben. Danach "Level gelöst".
   Im Würfel ist die Welle eine Kugelschale aus der Würfelmitte (der Rahmen
   leuchtet auf, wenn sie ihn durchquert) und die Funken sprühen aus den Zielen.
   Mit ?loesung=neu (nicht im Würfel) beginnt er, sobald der letzte Strahl ankommt (T):
   Strahlen und Bloom atmen ein, ein Lichtstoss läuft von den Lampen los, und jeder
   Kristall antwortet mit Ton und Funken, wenn der Stoss ihn erreicht. Dann Akkord und
   Lichtwelle wie bisher (celebration.plan, src/loesungsplan.js).
   ===================================================================== */

const CELEBRATE = {
  step: 0.2,          // Sekunden zwischen dem Aufleuchten zweier Ziele
  chordPause: 0.12,   // nach dem letzten Ziel bis zum Akkord
  panelDelay: 1.2,    // nach dem Akkord bis "Level gelöst"
  bloomBoost: 1.1,    // Bloom-Stärke steigt kurz um diesen Faktor
  shockSpeed: SHOCK_SPEED, // Welteinheiten pro Sekunde
  shockWidth: 0.16,
  shockReach: PLATE * 0.72, // läuft bis über die Plattenecken
  shellReach: 1.1,    // Würfel: Kugelschale bis 1.1 × Kantenlänge (über die Ecken bei 0.87)
  particles: 300,
};

/** Funken aus einem Kristall (spruehe): Tempo beim Start (Einheiten/s), Leben (s), Luftwiderstand (1/s), Grösse mal … */
const FUNKEN = { tempo: [2.5, 5], leben: [1.2, 1.8], luft: 1.8, groesse: 2.5, saumBreite: 1.7 };

/**
 * fn() bauen lassen, ohne die Zufallsfolge des Spiels zu verschieben: three zieht für jede Kennung (uuid) Zufallszahlen,
 * mit ?t= sähen Vergleichsbilder nach einem Objekt mehr anders aus.
 */
function ohneZufall(fn) {
  const random = Math.random;
  Math.random = mulberry32(5);
  try { return fn(); } finally { Math.random = random; }
}

/** Funkenregen: CPU-animierte Punkte, additiv; nur aktiv, solange Funken leben. */
function createSparkRain(count) {
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), alpha = new Float32Array(count);
  const size = new Float32Array(count), sizeGrund = new Float32Array(count); // sizeGrund: ohne spruehe
  const rand = mulberry32(23);
  for (let i = 0; i < count; i++) size[i] = sizeGrund[i] = 0.6 + rand() * 1.0;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uPixelRatio: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aAlpha;
      attribute float aSize;
      uniform float uPixelRatio;
      varying vec3 vColor;
      void main() {
        vColor = aColor * aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aAlpha <= 0.0 ? 0.0 : aSize * 2.6 * uPixelRatio * (20.0 / -mv.z);
      }`,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float a = smoothstep(0.5, 0.0, length(c));
        gl_FragColor = vec4(vColor * a * a, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.visible = false;
  points.layers.set(LAYER_NO_REFLECT);
  points.raycast = () => {};
  scene.add(points);
  // Dunkler Saum der Funken aus den Kristallen, damit sie auf hellem Grund (uWeltHell) zu sehen sind: dieselben Punkte,
  // etwas grösser, vor den Funken gezeichnet; dunkelt ab wie der Saum der Strahlen
  const saum = ohneZufall(() => new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: { uPixelRatio: mat.uniforms.uPixelRatio, uShade: beamShadeMaterial.uniforms.uShade, uWeltHell: weltwerte.uWeltHell },
    vertexShader: `
      attribute float aAlpha;
      attribute float aSize;
      uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aAlpha <= 0.0 ? 0.0 : aSize * ${(2.6 * FUNKEN.saumBreite).toFixed(3)} * uPixelRatio * (20.0 / -mv.z);
      }`,
    fragmentShader: `
      uniform float uShade;
      uniform float uWeltHell;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(0.0, 0.0, 0.0, uShade * uWeltHell * vAlpha * smoothstep(0.5, 0.15, d));
      }`,
    transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, // Alpha des Bilds bleibt (beamShadeMaterial)
  })));
  saum.frustumCulled = false;
  saum.visible = false;
  saum.renderOrder = -0.5;
  saum.layers.set(LAYER_NO_REFLECT);
  saum.raycast = () => {};
  scene.add(saum);
  const sparks = Array.from({ length: count }, () => ({ life: 1, max: 1, vx: 0, vy: 0, vz: 0, drag: 0 })); // life ≥ max: frei
  const _richtung = new THREE.Vector3();
  let ausKristall = false; // lebende Funken stammen aus spruehe (mit Saum)
  const zeigen = (an) => {
    points.visible = an;
    saum.visible = an && ausKristall && weltwerte.uWeltHell.value > 0;
  };
  /** burst und burstFrom setzen alle Funken neu: Grösse wie am Anfang, Luftwiderstand drag (1/s) für alle. */
  const alleNeu = (drag) => {
    for (const s of sparks) s.drag = drag;
    if (!ausKristall) return;
    ausKristall = false;
    size.set(sizeGrund);
    geo.attributes.aSize.needsUpdate = true;
  };
  return {
    points, sparks, alive: 0, rand,
    /** Zum Übersetzen der Shader alles zeigen (warmupShaders), danach wieder nur, was lebt. */
    vorwaermen(an) {
      if (an) points.visible = saum.visible = true;
      else zeigen(this.alive > 0);
    },
    /** Funken über dem Feld verteilen; sie starten gestaffelt (delay) und fallen sanft. */
    burst(colors) {
      alleNeu(0);
      const p = geo.attributes.position.array, cl = geo.attributes.aColor.array;
      for (let i = 0; i < count; i++) {
        const s = sparks[i], c = COLOR_RGB[colors[i % colors.length]];
        p[i * 3] = (rand() - 0.5) * BOARD * 1.05;
        p[i * 3 + 1] = 0.9 + rand() * 2.0; // knapp über dem Feld – höher wirkt es wie ein Sternenhimmel
        p[i * 3 + 2] = (rand() - 0.5) * BOARD * 1.05;
        s.vx = (rand() - 0.5) * 0.25; s.vz = (rand() - 0.5) * 0.25; s.vy = -(0.25 + rand() * 0.5);
        s.max = 2.0 + rand() * 1.6;
        s.life = -rand() * 0.9; // negativ = wartet noch
        const hot = 1.0 + rand() * 1.2; // HDR: die hellsten Funken blühen
        cl[i * 3] = c.r * hot; cl[i * 3 + 1] = c.g * hot; cl[i * 3 + 2] = c.b * hot;
      }
      geo.attributes.aColor.needsUpdate = true;
      this.alive = count;
      zeigen(true);
    },
    /**
     * Würfel: Feuerwerk – aus jedem Ziel (origins, Weltpositionen) sprühen Funken seiner Farbe in alle Richtungen,
     * werden von der Luft gebremst und sinken dann ab.
     */
    burstFrom(origins, colors) {
      alleNeu(1.8);
      const p = geo.attributes.position.array, cl = geo.attributes.aColor.array;
      for (let i = 0; i < count; i++) {
        const s = sparks[i], k = i % origins.length, o = origins[k], c = COLOR_RGB[colors[k]];
        const u = rand() * 2 - 1, phi = rand() * 2 * Math.PI, ring = Math.sqrt(1 - u * u), v = 2.5 + rand() * 3.0;
        s.vx = ring * Math.cos(phi) * v; s.vy = u * v + 0.5; s.vz = ring * Math.sin(phi) * v;
        p[i * 3] = o.x; p[i * 3 + 1] = o.y; p[i * 3 + 2] = o.z;
        s.max = 1.6 + rand() * 1.4;
        s.life = -rand() * 0.12;
        const hot = 1.0 + rand() * 1.2;
        cl[i * 3] = c.r * hot; cl[i * 3 + 1] = c.g * hot; cl[i * 3 + 2] = c.b * hot;
      }
      geo.attributes.aColor.needsUpdate = true;
      this.alive = count;
      zeigen(true);
    },
    update(dt, t) {
      if (!this.alive) return;
      const p = geo.attributes.position.array, a = geo.attributes.aAlpha.array;
      let alive = 0;
      for (let i = 0; i < count; i++) {
        const s = sparks[i];
        if (s.life >= s.max) { a[i] = 0; continue; }
        s.life += dt;
        alive++;
        if (s.life < 0) { a[i] = 0; continue; }
        if (s.drag) { const f = Math.exp(-s.drag * dt); s.vx *= f; s.vy *= f; s.vz *= f; }
        s.vy -= 0.35 * dt; // leichte Schwerkraft, die Luft bremst
        p[i * 3] += (s.vx + Math.sin(t * 1.3 + i) * 0.08) * dt;
        p[i * 3 + 1] += s.vy * dt;
        p[i * 3 + 2] += s.vz * dt;
        if (p[i * 3 + 1] < 0.03) { p[i * 3 + 1] = 0.03; s.vy = 0; s.vx *= 0.5; s.vz *= 0.5; } // am Boden verglühen
        const k = s.life / s.max;
        const twinkle = 0.75 + 0.25 * Math.sin(t * 17 + i * 3.1);
        a[i] = Math.min(1, s.life * 6) * (1 - k * k) * twinkle;
      }
      this.alive = alive;
      zeigen(alive > 0);
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aAlpha.needsUpdate = true;
      mat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
    },
    /**
     * Funken der Farbe farbe aus dem Punkt ort: in alle Richtungen oder um richtung (Einheitsvektor) herum, nach verzug s,
     * keiner lebt länger als hoechstens s. Nimmt nur freie Funken; sind weniger frei, sprühen weniger.
     */
    spruehe(ort, richtung, farbe, anzahl, verzug = 0, hoechstens = Infinity) {
      const p = geo.attributes.position.array, cl = geo.attributes.aColor.array, c = COLOR_RGB[farbe];
      const zwischen = ([von, bis]) => von + rand() * (bis - von);
      let n = 0;
      for (let i = 0; i < count && n < anzahl; i++) {
        const s = sparks[i];
        if (s.life < s.max) continue; // lebt oder wartet
        const u = rand() * 2 - 1, phi = rand() * 2 * Math.PI, ring = Math.sqrt(1 - u * u), v = zwischen(FUNKEN.tempo);
        const d = _richtung.set(ring * Math.cos(phi), u, ring * Math.sin(phi));
        if (richtung) d.multiplyScalar(0.6).add(richtung).normalize();
        s.vx = d.x * v; s.vy = d.y * v + 0.5; s.vz = d.z * v;
        s.drag = FUNKEN.luft;
        s.max = Math.min(zwischen(FUNKEN.leben), hoechstens);
        s.life = -verzug;
        p[i * 3] = ort.x; p[i * 3 + 1] = ort.y; p[i * 3 + 2] = ort.z;
        size[i] = sizeGrund[i] * FUNKEN.groesse;
        const hot = 1.0 + rand() * 1.2;
        cl[i * 3] = c.r * hot; cl[i * 3 + 1] = c.g * hot; cl[i * 3 + 2] = c.b * hot;
        n++;
      }
      if (!n) return;
      geo.attributes.aColor.needsUpdate = geo.attributes.aSize.needsUpdate = true;
      ausKristall = true;
      this.alive += n;
      zeigen(true);
      sceneLoop.wake();
    },
    stop() { for (const s of sparks) if (s.life < 0) s.life = s.max; }, // wartende Funken verwerfen
  };
}

/**
 * Würfel: Lichtwelle als Kugelschale aus der Würfelmitte. Leuchtet am Rand (Fresnel), innen kaum – so bleibt der
 * Würfel durch sie hindurch sichtbar. Wo sie die Platte schneidet, läuft der Bodenring der 2D-Welle mit.
 */
function createShockShell() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color() }, uStrength: { value: 0 } },
    vertexShader: `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = cameraPosition - wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uStrength;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float rim = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        gl_FragColor = vec4(uColor * pow(rim, 5.0) * 2.4 * uStrength, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), mat);
  shell.visible = false;
  shell.frustumCulled = false;
  shell.raycast = () => {};
  shell.layers.set(LAYER_NO_REFLECT);
  boardGroup.add(shell);
  return shell;
}

/**
 * ?steinwelle=kreis, über den Sternen: Der Ring läuft über den Rand des Steinbretts hinaus als feiner Lichtkreis im Raum
 * weiter und verblasst nach 2 Einheiten. Nach der Uhr der Lichtwelle (uShockT); uSteinGlut 0: nichts. Ohne den Schalter
 * null.
 */
function createRaumkreis() {
  const WEIT = 2, seite = PLATE + 2 * WEIT + 0.4;
  const mesh = ohneZufall(() => new THREE.Mesh(new THREE.PlaneGeometry(seite, seite).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { uShockT: shockUniforms.uShockT, uShockColor: shockUniforms.uShockColor, uShockMitte: shockUniforms.uShockMitte,
      uSteinGlut: steinwelle.uniforms.uSteinGlut },
    vertexShader: `
      varying vec2 vOrt;
      void main() {
        vOrt = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float uShockT, uSteinGlut;
      uniform vec3 uShockColor;
      uniform vec2 uShockMitte;
      varying vec2 vOrt;
      void main() {
        vec2 aussen = max(abs(vOrt) - ${(PLATE / 2).toFixed(4)}, 0.0);
        float weg = length(aussen); // ab dem Rand des Bretts
        if (weg <= 0.03) discard;
        float d = length(vOrt - uShockMitte) - uShockT * ${SHOCK_SPEED.toFixed(2)};
        float ring = exp(-d * d / 0.002) + 0.22 * exp(-d * d / 0.048);
        float blass = 1.0 - clamp(weg / ${WEIT.toFixed(1)}, 0.0, 1.0);
        gl_FragColor = vec4(uShockColor * ring * blass * blass * 1.6 * uSteinGlut, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  })));
  mesh.position.y = -0.01;
  mesh.visible = false;
  mesh.raycast = () => {};
  mesh.layers.set(LAYER_NO_REFLECT);
  scene.add(mesh);
  return mesh;
}
/** Dauer des Wegs eines Rings (s) mit der Reichweite reach */
const ringZeit = (reach) => reach / CELEBRATE.shockSpeed;

const celebration = {
  active: false,
  plan: null,         // Zeitplan mit ?loesung=neu (loesungsplan), null: alter Ablauf
  zeiten: { t0: null, stoss: null, akkord: null, tafel: null }, // Messpunkte der letzten Feier (performance.now)
  t: 0,
  chordAt: 0,
  reach: CELEBRATE.shockReach,      // der Lichtwelle (Bodenring)
  panelDelay: CELEBRATE.panelDelay, // nach dem Akkord bis «Gelöst»
  steps: [],          // [{ obj, at, done, funken }]
  chordDone: false,
  panelShown: false,
  colors: [],
  rain: createSparkRain(CELEBRATE.particles),
  shell: createShockShell(),
  raumkreis: steinwelle.stufe === 3 ? createRaumkreis() : null,

  start(targets) {
    // Reihenfolge: von links hinten nach rechts vorn – eine Welle wie beim Levelwechsel
    const order = [...targets].sort((a, b) => waveDelay(a.userData.element) - waveDelay(b.userData.element));
    this.plan = neueLoesung() ? loesungsplan(order.map((o) => Math.max(0, ...o.userData.arrivals.map((a) => a.worldDist))),
      beamView.maxEnd, { ruhig: wenigerBewegung() }) : null;
    if (this.plan) {
      const funken = !fuehrung.fuehrt(game.levelIndex); // im Dorf leiser
      this.steps = this.plan.antworten.map((a) => ({ obj: order[a.kristall], at: a.zeit, done: false, funken: funken ? a.funken : 0 }));
      this.chordAt = this.plan.akkord;
      this.panelDelay = this.plan.tafel - this.plan.akkord;
    } else {
      this.steps = order.map((obj, i) => ({ obj, at: i * CELEBRATE.step, done: false }));
      this.chordAt = (order.length - 1) * CELEBRATE.step + CELEBRATE.chordPause;
      this.panelDelay = CELEBRATE.panelDelay;
    }
    this.colors = this.steps.map(s => s.obj.userData.element.color);
    this.zeiten = { t0: performance.now(), stoss: null, akkord: null, tafel: null };
    this.t = 0;
    this.active = true;
    sceneLoop.wake();
    this.chordDone = this.panelShown = false;
    // Hell, etwas höher als beim Treffer: die Ziele "antworten" nacheinander
    // Eigener Ausgang: beim Abbrechen verstummen auch die schon geplanten Töne und der Akkord
    if (this.sound) this.sound.fadeOut();
    const out = this.sound = audio.bus();
    const ton = (color, at) => audio.hit(color, at, { octave: 2, gain: 0.04, out });
    if (!this.plan) this.steps.forEach((s) => ton(s.obj.userData.element.color, s.at));
    else if (this.plan.tempo) this.plan.antworten.forEach((a, i) => { if (a.ton !== null) ton(this.colors[i], a.ton); });
    else for (const color of new Set(this.colors)) ton(color, LOESUNG.einatmen); // alle zugleich: jede Farbe einmal
    audio.chord(this.colors, this.chordAt, out);
    adaptiveResolution.hold(this.chordAt + 3); // Funken und Bloom-Puls nicht als Leistungsproblem werten
  },

  cancel() {
    if (this.active && this.sound) { this.sound.fadeOut(); this.sound = null; }
    if (this.active && this.plan) { beamView.puls(0, 0); beamView.atem(1); }
    this.rain.stop();
    this.ende();
  },
  /** Alles zurück in Ruhe: Lichtwelle aus, Bloom wie sonst. */
  ende() {
    this.active = false;
    this.endWave();
    bloomPass.strength = LOOK.bloomStrength;
    bloomPass.radius = LOOK.bloomRadius;
  },
  /** Lichtwelle aus: Bodenring, Kugelschale und Leuchten des Würfelrahmens. */
  endWave() {
    shockUniforms.uShock.value.y = 0;
    this.reach = CELEBRATE.shockReach;
    this.shell.visible = false;
    steinwelle.uniforms.uSteinGlut.value = 0;
    if (this.raumkreis) this.raumkreis.visible = false;
    cubeView.glow(0);
  },

  /** ?loesung=neu, bis zum Akkord: Einatmen, dann startet der Lichtstoss, und der Bloom kommt bis zum Akkord zurück. */
  vorspiel() {
    const L = LOESUNG, ein = THREE.MathUtils.smoothstep(this.t, 0, L.einatmen);
    if (this.zeiten.stoss === null) {
      beamView.atem(1 - (1 - L.strahlen) * ein);
      if (this.t >= L.einatmen) {
        this.zeiten.stoss = performance.now();
        if (this.plan.tempo) beamView.puls(0, this.plan.tempo); // endet von selbst und stellt dabei den Atem auf 1
        else beamView.atem(1);
      }
    }
    const aus = THREE.MathUtils.smoothstep(this.t, L.einatmen, this.chordAt);
    bloomPass.strength = LOOK.bloomStrength * (1 - (1 - L.bloom) * (ein - aus));
  },
  /** Mittelpunkt der Lichtwelle zum Akkord: die Brettmitte, mit ?ursprung=kristall der Kristall, der zuletzt antwortet. */
  setzeUrsprung() {
    const mitte = shockUniforms.uShockMitte.value.set(0, 0);
    if (SCHALTER.ursprung && !cubeView.size && SHOCK_MITTE_ARTEN.includes(boardTheme.info().art)) {
      const { x, z } = this.steps.at(-1).obj.position;
      mitte.set(x, z);
    }
    this.reach = CELEBRATE.shockReach + mitte.length(); // auch die ferne Ecke
  },
  /**
   * Nach der Feier zurück zur Brettmitte: erst, wenn die Welle auf dem Brett nicht mehr nachwirkt (sonst spränge etwa der
   * verwehende Sand), spätestens mit dem Ring der Geschichte (story.shock), der wieder aus der Mitte kommt.
   */
  mitteZurueck() {
    const mitte = shockUniforms.uShockMitte.value;
    if ((mitte.x || mitte.y) && (shockUniforms.uShock.value.y > 0 || shockUniforms.uShockT.value >= SHOCK_REST_S)) mitte.set(0, 0);
  },
  /** ?loesung=neu: Der Lichtstoss erreicht einen Kristall. */
  antwort(s) {
    s.obj.userData.stoss?.(1, { antwort: true });
    if (s.funken) {
      this.rain.spruehe(s.obj.userData.gem.getWorldPosition(new THREE.Vector3()), null, s.obj.userData.element.color, s.funken, 0,
        LOESUNG.ruhe - this.t);
    }
  },

  update(dt, t) {
    this.rain.update(dt, t);
    if (!this.active) { this.mitteZurueck(); return; }
    this.t += dt;
    if (this.plan && !this.chordDone) this.vorspiel();
    for (const s of this.steps) {
      if (s.done || this.t < s.at) continue;
      s.done = true;
      s.obj.userData.flash = 1;
      if (this.plan) this.antwort(s);
    }
    if (!this.chordDone && this.t >= this.chordAt) {
      this.chordDone = true;
      this.zeiten.akkord = performance.now();
      arbeit.merke('Lichtwelle');
      haptik.geloest();
      this.setzeUrsprung();
      if (this.plan) { // die Ringe der drehbaren Elemente blitzen, wo die Welle ankommt
        const { x, y } = shockUniforms.uShockMitte.value;
        for (const obj of game.objects.values()) obj.userData.ringblitz?.(ringZeit(Math.hypot(obj.position.x - x, obj.position.z - y)));
      } else if (cubeView.size) this.rain.burstFrom(this.steps.map(s => s.obj.userData.gem.getWorldPosition(new THREE.Vector3())), this.colors);
      else this.rain.burst(this.colors);
      // Wellenfarbe: Mischung der Zielfarben, hell genug zum Blühen
      if (steinwelle.stufe && !cubeView.size) {
        steinwelle.uniforms.uSteinGlut.value = 1; // wirkt nur im All (uWeltAll)
        if (this.raumkreis) this.raumkreis.visible = skyTheme.current === 'milky';
      }
      const c = shockUniforms.uShockColor.value.setRGB(0, 0, 0);
      for (const k of this.colors) c.add(COLOR_RGB[k]);
      c.multiplyScalar(1 / this.colors.length).lerp(WHITE, 0.25).multiplyScalar(0.5);
    }
    const tc = this.t - this.chordAt;
    if (tc >= 0) {
      // Bloom: schneller Anstieg, weiches Abklingen
      const env = tc < 0.12 ? tc / 0.12 : Math.exp(-(tc - 0.12) * 2.0);
      bloomPass.strength = LOOK.bloomStrength * (1 + (this.plan ? LOESUNG.bloomStoss : CELEBRATE.bloomBoost) * env);
      if (this.plan) {
        const weit = tc < 0.12 ? tc / 0.12 : 1 - THREE.MathUtils.smoothstep(tc, 0.12, LOESUNG.bloomRadiusZeit);
        bloomPass.radius = LOOK.bloomRadius + (LOESUNG.bloomRadius - LOOK.bloomRadius) * weit;
      }
      const r = tc * CELEBRATE.shockSpeed;
      let fade;
      if (cubeView.size) {
        // Würfel: Kugelschale aus der Mitte bis über die Ecken; am Boden ihr Schnittkreis, der Rahmen leuchtet auf,
        // während sie ihn durchquert (Flächenmitten bei ext/2, Ecken bei ext·√3/2)
        const ext = cubeView.size * CELL, h = cubeView.height * CELL / 2;
        fade = Math.max(0, 1 - r / (ext * CELEBRATE.shellReach));
        this.shell.visible = fade > 0;
        this.shell.position.set(0, h, 0);
        this.shell.scale.setScalar(Math.max(r, 0.01));
        this.shell.material.uniforms.uColor.value.copy(shockUniforms.uShockColor.value);
        this.shell.material.uniforms.uStrength.value = fade * fade;
        const foot = r > h ? Math.sqrt(r * r - h * h) : 0;
        shockUniforms.uShock.value.set(foot, r > h ? fade * fade : 0, CELEBRATE.shockWidth * (1 + foot * 0.12));
        cubeView.glow(THREE.MathUtils.smoothstep(r, ext * 0.4, ext * 0.5) * (1 - THREE.MathUtils.smoothstep(r, ext * 0.6, ext * 0.95)));
      } else {
        fade = Math.max(0, 1 - r / this.reach);
        shockUniforms.uShock.value.set(r, fade * fade, CELEBRATE.shockWidth * (1 + r * 0.12));
      }
      if (!this.panelShown && tc >= this.panelDelay) {
        this.panelShown = true;
        this.zeiten.tafel = performance.now();
        ui.showSolved(game.levelIndex, flow.solveStats);
      }
      const nach = steinwelle.uniforms.uSteinGlut.value ? ringZeit(this.reach) + steinwelle.nach : 0; // Licht des Steinbretts am Rand
      if (fade <= 0 && env < 0.01 && this.panelShown && tc >= nach) this.ende();
    }
  },
};

/**
 * Funken aus einem Punkt sprühen (Einschlag am Kristall): ort Weltposition (Vector3), richtung Einheitsvektor oder null
 * (alle Richtungen), farbe Schlüssel von COLOR_RGB, anzahl Funken, verzug Sekunden bis zum Start. Aus den freien Funken
 * des Funkenregens (rain.spruehe; die Feier geht direkt dorthin).
 * Alle Regeln stehen hier, der Aufrufer prüft nichts: nichts unter der Führung (auch nach der lösenden Drehung, darum
 * fuehrt und nicht aktiv), nichts mit «weniger Bewegung», nichts im Würfel und nichts ab der lösenden Drehung: Dann
 * gehören die Funken der Feier.
 */
function sprueh(ort, richtung, farbe, anzahl, verzug = 0) {
  if (game.result?.solved || cubeView.size || fuehrung.fuehrt(game.levelIndex) || wenigerBewegung()) return;
  celebration.rain.spruehe(ort, richtung, farbe, anzahl, verzug);
}

/** Gilt für das gezeigte Brett der neue Lösungsmoment (?loesung=neu)? Im Würfel nie. */
const neueLoesung = () => !!SCHALTER.loesung && !cubeView.size;
/** T des neuen Lösungsmoments: Der letzte Strahl hat den letzten Kristall erreicht. */
const letzterStrahlDa = () => beamView.time >= Math.max(...game.targets.flatMap((o) => o.userData.arrivals.map((a) => beamView.ankunft(a))));

/* =====================================================================
   LEVELFLUSS — Übergänge zwischen den Leveln.
   Beim Wechsel versinken die Elemente als Welle (diagonal über das Feld) im
   Stein, das neue Feld wächst in derselben Welle heraus, dann wachsen die Strahlen.
   Mit ?wechsel=… gilt der Zeitplan aus src/wechselplan.js (flow.plan), für «Weiter»,
   Übung zu Übung und Neustart; in der Geschichte und im Würfel bleibt der alte Ablauf.
   ===================================================================== */

const FLOW = {
  outDuration: WECHSEL_ALT.abbau,  // Versinken eines Elements
  inDuration: WECHSEL_ALT.wachsen, // Herauswachsen eines Elements
  wave: WECHSEL_ALT.diagonale,     // Versatz je Diagonalschritt (x + z) der Welle
};
const easeInCubic = (x) => x * x * x;
const NO_LIGHT = { segments: [], events: [] }; // leeres Strahlergebnis: alles blendet aus
/**
 * Die Würfel-Level hängen im Spiel hinter den 2D-Leveln (seit Noas Geschichte liegen sie im Vorrat, tools/vorrat.mjs;
 * zurückgeholt zeigt sie die Testschnittstelle zeige). In src/logik.js bleibt LEVELS ohne sie – Tests, Golden-Test und
 * die Werkzeuge der Levelliste sehen nur die 2D-Level.
 */
const CUBE_START = LEVELS.length;
LEVELS.push(...LEVELS_3D);
/**
 * Anzeige der Grade (Feld grad in LEVELS): volle Punkte von GRAD_PUNKTE (●○○○ … ●●●●) und Text in der Kopfzeile, für
 * Screenreader als Text (das Menü hat dieselben Grade und Namen, createMenu). Das Tutorial hat keinen Grad und keine
 * Anzeige. Den Text holt ein Getter erst beim Lesen, in der aktuellen Sprache (Ticket 01 von .scratch/sprachwahl/).
 */
const GRAD_PUNKTE = 4;
const GRAD_ANZEIGE = {
  'leicht': { get label() { return t('grad.leicht'); }, punkte: 1 },
  'mittel': { get label() { return t('grad.mittel'); }, punkte: 2 },
  'schwer': { get label() { return t('grad.schwer'); }, punkte: 3 },
  'sehr schwer': { get label() { return t('grad.sehrSchwer'); }, punkte: 4 },
};
/** Füllt ein .tier-Element für ein Level mit Punkten und Text; ohne Grad (Tutorial) bleibt es leer und versteckt. */
function fillTier(el, lvl) {
  const d = GRAD_ANZEIGE[lvl.grad];
  el.hidden = !d;
  el.replaceChildren();
  if (!d) return;
  const pips = document.createElement('span'), label = document.createElement('span');
  pips.className = 'pips';
  pips.setAttribute('aria-hidden', 'true');
  for (let k = 0; k < GRAD_PUNKTE; k++) {
    const punkt = document.createElement('i');
    if (k < d.punkte) punkt.className = 'on';
    pips.appendChild(punkt);
  }
  label.className = 'label';
  label.textContent = d.label;
  el.append(pips, label);
}
const flow = {
  state: 'intro', // intro | play | out | in
  t: 0,           // Zeit seit Beginn des aktuellen Übergangs
  next: 0,        // Ziel-Level beim Versinken
  solved: false,  // Lösungsmoment für das aktuelle Feld schon ausgelöst
  record: null,   // neue Bestmarke beim Lösen ({ neueBestzeit, wenigerDrehungen }, story.markSolved) für «Gelöst»
  plan: null,     // Zeitplan des laufenden Übergangs (?wechsel=…, abbauplan oder aufbauplan), null: alter Ablauf
  ruhig: false,   // «weniger Bewegung» beim Beginn des Übergangs: ohne Anlauf, Strecken und Fall
  dauer: 0,       // des laufenden Übergangs (s)
  waechst: false, // ein Aufbau mit Zeitplan läuft
  reste: new Map(), // Objekt → { hoch, fall }: Strecken und Fall, mitten in denen der Abbau begann (auslaufen)
  zeiten: { weiter: null, spielbar: null, steht: null }, // Messpunkte des letzten Wechsels (performance.now)
  /**
   * Darf das Element el jetzt bedient werden (eingabeFrei; ohne el: irgendeines)? Alle, sobald alles steht; mit ?wechsel=…
   * jedes, sobald es selbst steht. Unter der Führung nie vor ihrem Beginn (fuehrung.start).
   */
  bedienbar(el) {
    if (this.state === 'play') return true;
    if (this.state !== 'in' || !this.plan || fuehrung.fuehrt(game.levelIndex)) return false;
    return this.t >= (el ? this.plan.steht.get(el) ?? Infinity : this.plan.erstes);
  },
  /** Sekunden, bis die Strahlen des Bretts wachsen dürfen, wenn ein Element schon im Aufbau dreht. */
  strahlVerzug() { return this.state === 'in' ? Math.max(0, this.dauer - this.t) : 0; },
};
const waveDelay = (el) => (el.x + el.z + (el.y || 0)) * FLOW.wave; // Würfel: die Welle steigt auch nach oben
/** Dauer der Welle über ein Feld (Level oder Board; Würfel: drei Achsen, in der Höhe so viele Ebenen wie height). */
const waveLength = (b = game.board) => (2 * ((b.size || 7) - 1)
  + (b.dim === 3 ? (b.height || b.size || 7) - 1 : 0)) * FLOW.wave;
/** Gilt der neue Wechsel (?wechsel=…) für das Brett oder Level b? Im Würfel nie. */
const neuerWechsel = (b) => !!SCHALTER.wechsel && b.dim !== 3;

/** Level wechseln: altes Feld versinkt, danach wächst das neue heraus. */
function changeLevel(index) {
  if (flow.state === 'intro' || index < 0 || index >= LEVELS.length) return;
  if (flow.state === 'story' && !story.holdEnter) return; // die Geschichte führt gerade (story.sinkTo darf)
  flow.next = index;
  prepareLevel(index); // die Elemente schon während des Versinkens bauen
  if (flow.state === 'out') return; // versinkt schon – nur das Ziel-Level ändert sich
  sceneLoop.wake();
  flow.state = 'out';
  flow.t = 0;
  flow.solved = false;
  // in der Geschichte (sinkTo) versinkt das Feld wie bisher: Reise und Einstieg bleiben, wie sie sind
  flow.plan = !story.holdEnter && neuerWechsel(game.board) && neuerWechsel(LEVELS[index]) ? abbauplan(game.board.elements) : null;
  flow.waechst = false;
  flow.ruhig = wenigerBewegung();
  flow.dauer = flow.plan?.dauer ?? FLOW.outDuration + waveLength();
  flow.zeiten = { weiter: performance.now(), spielbar: null, steht: null };
  cameraGoHome(); // das neue Feld erscheint wieder aus der Ausgangsansicht
  celebration.cancel();
  ui.hideSolved();
  ui.hideHud();
  // Elemente versinken aus ihrer aktuellen Höhe (auch mitten im Herauswachsen, dann gestreckt und mit dem Stein im Fall)
  flow.reste.clear();
  for (const obj of game.objects.values()) {
    const u = obj.userData;
    u.appearFrom = obj.scale.x;
    if (u.fall || obj.scale.y !== obj.scale.x) flow.reste.set(obj, { hoch: obj.scale.y / obj.scale.x, fall: u.fall ?? 0 });
    if (flow.plan) u.ringblitz?.(0); // das Brett antwortet im ersten Bild
  }
  setHovered(null);
  clearTimeout(input.longPressTimer);
  if (input.pointer) input.pointer.el = null;
  beamView.update(NO_LIGHT); // alle Strahlen blenden aus
  // Leuchtkörper erlöschen mit ihren Strahlen (sie hängen an den alten Ereignis-Datensätzen)
  for (const obj of game.objects.values()) {
    const u = obj.userData;
    if (u.element.type === 'target') { u.satisfied = false; u.arrivals = []; }
    if (u.events) u.events = [];
  }
  adaptiveResolution.hold(flow.dauer + 0.2); // Schatten-Updates jeden Frame
}

/** Level neu starten (Knopf, R); während des Versinkens zählt das bereits gewählte Ziel-Level. */
function restartLevel() {
  fuehrung.neustart();
  changeLevel(flow.state === 'out' ? flow.next : game.levelIndex);
}

/** Neues Level aufbauen und als Welle herauswachsen lassen; rollen: mit dem neuen Zeitplan (nur nach dem neuen Abbau). */
function enterLevel(index, rollen = false) {
  sceneLoop.wake();
  flow.state = 'in';
  flow.t = 0;
  flow.solved = false;
  flow.record = null;
  flow.plan = null;
  loadLevel(index, (board) => { // Strahlen erst, wenn alles steht
    if (rollen && neuerWechsel(board)) flow.plan = aufbauplan(board.elements);
    return flow.dauer = flow.plan?.dauer ?? FLOW.inDuration + waveLength(LEVELS[index]);
  });
  flow.waechst = !!flow.plan;
  flow.ruhig = wenigerBewegung();
  for (const obj of game.objects.values()) obj.scale.setScalar(1e-3);
  fuehrung.neu(index); // beim ersten Schritt (auch nach Neustart und Neuladen)
  ui.showHud(index);
}

/**
 * Einmalig: Shader, die erst später gebraucht werden (Hover-Lichtrand, Funkenregen), jetzt kompilieren.
 * Sonst stockt genau der erste Tipp bzw. der erste Lösungsmoment (auf Mobil-GPUs 10–50 ms).
 */
let shadersWarm = false;
function warmupShaders() {
  if (shadersWarm) return;
  shadersWarm = true;
  const obj = [...game.objects.values()].find(o => o.userData.warmup);
  // stösst in Häppchen an (übersetzt im Hintergrund; in einem Stück hielt es ein Bild auf dem gedrosselten Handy 95 ms
  // an, Ticket 09): der Zustand gilt nur je Häppchen, dazwischen ist er wie vorher
  const warm = () => {
    obj?.userData.warmup(true);
    celebration.rain.vorwaermen(true);
    const kreis = celebration.raumkreis, kreisAn = !!kreis?.visible;
    if (kreis) kreis.visible = true;
    return () => {
      obj?.userData.warmup(false);
      celebration.rain.vorwaermen(false);
      if (kreis) kreis.visible = kreisAn;
    };
  };
  compileParallel([scene], { variants: [warm], slices: true, was: 'Level: Shader' });
  // die unsichtbaren Vorwärm-Elemente jeder Art (am Ende, vor compileParallel) bleiben: Sonst übersetzte das erste
  // Level mit einer neuen Art seine Shader mitten im Fall des Lichts (ein Ruck)
}

/** Im Abbau laufen Strecken und Fall eines unterbrochenen Aufbaus mit w (1 … 0) aus. Zurück: Höhe zu Breite. */
function auslaufen(obj, w) {
  const rest = flow.reste.get(obj);
  if (!rest) return 1;
  if (rest.fall) obj.userData.fall = rest.fall * w;
  return 1 + (rest.hoch - 1) * w;
}

/** Ein Bild des neuen Wechsels (flow.plan): Grösse jedes Elements und, mit wechsel=voll, Strecken und Fall. */
function wechselBild(out) {
  const { verzug, je } = flow.plan, voll = SCHALTER.wechsel === 'voll' && !flow.ruhig;
  for (const obj of game.objects.values()) {
    const u = obj.userData, k = Math.min(1, Math.max(0, (flow.t - verzug.get(u.element)) / je));
    const sinkt = out ? versinken(k, !flow.ruhig) : 1;
    const s = Math.max(out ? u.appearFrom * sinkt : easeOutBack(k), 1e-3); // nie ganz 0, wie unten
    const { hoch, breit } = !out && voll ? strecken(k) : { hoch: out ? auslaufen(obj, Math.min(1, sinkt)) : 1, breit: 1 };
    obj.scale.set(s * breit, s * hoch, s * breit);
    if (!out && voll && u.element.type === 'target') u.fall = fallhoehe(k);
  }
}

/**
 * Mitten im Aufbau hat die Geschichte übernommen («Dorf überspringen»): Das Feld wächst fertig, während der Blick in den
 * Himmel geht; sonst bliebe ein Stein im Fall in der Luft stehen, bis das Feld versinkt.
 */
function zuEndeWachsen(dt) {
  flow.t += dt;
  wechselBild(false);
  markShadowsDirty();
  if (flow.t >= flow.dauer) flow.waechst = false;
}

/** Pro Frame: Übergänge animieren und den Lösungsmoment auslösen bzw. zurücknehmen. */
function updateFlow(dt) {
  if (flow.state === 'story' && flow.waechst) zuEndeWachsen(dt);
  if (flow.state === 'intro' || flow.state === 'story') return; // story: die Geschichte führt (Zwischenszene, Karte)
  if (flow.state === 'play') {
    const lit = game.result.solved && !flow.solved
      && (neueLoesung() ? letzterStrahlDa() : game.targets.every(o => o.userData.hit > 0.85));
    if (lit) {
      flow.solved = true;
      rezept.aus();
      // bis zur lösenden Drehung, nicht bis die Ziele sichtbar leuchten; Drehungen danach zählen nicht mehr
      const st = game.stats;
      flow.solveStats = { turns: st.turns, seconds: st.startedAt === null ? 0 : (st.lastTurnAt - st.startedAt) / 1000 };
      flow.record = story.markSolved(game.levelIndex, flow.solveStats); // neue Bestmarke für «Gelöst»
      celebration.start(game.targets);
    } else if (!game.result.solved && flow.solved && !loesungBleibt()) { // wieder verdreht
      flow.solved = false;
      celebration.cancel();
      ui.hideSolved();
    }
    return;
  }
  flow.t += dt;
  const out = flow.state === 'out';
  if (flow.plan) wechselBild(out);
  else {
    const dur = out ? FLOW.outDuration : FLOW.inDuration;
    for (const obj of game.objects.values()) {
      const k = Math.min(1, Math.max(0, (flow.t - waveDelay(obj.userData.element)) / dur));
      const s = out ? obj.userData.appearFrom * (1 - easeInCubic(k)) : easeOutBack(k);
      obj.scale.setScalar(Math.max(s, 1e-3)); // nie ganz 0: sonst entartete Normalenmatrix
      if (out) obj.scale.y *= auslaufen(obj, 1 - easeInCubic(k));
    }
  }
  markShadowsDirty();
  if (!out && flow.zeiten.spielbar === null && flow.t >= (flow.plan?.spielbar ?? flow.dauer)) flow.zeiten.spielbar = performance.now();
  if (flow.t >= flow.dauer) {
    if (out && story.holdEnter) story.sunk(); // Geschichte: das neue Level wächst erst nach ihrer Zwischenszene
    else if (out) enterLevel(flow.next, !!flow.plan);
    else {
      flow.state = 'play';
      flow.waechst = false;
      flow.zeiten.steht = performance.now();
      warmupShaders();
      fuehrung.start();
      // drehbare Elemente leuchten einmal kurz auf – als Welle wie beim Herauswachsen
      for (const obj of game.objects.values()) obj.userData.startPulse?.(waveDelay(obj.userData.element) * 1.5);
    }
  }
}

// Testschnittstelle: Diese Namen lesen Proben als globale Namen (src/seite/testschnittstelle.ts)
alsGlobal({
  celebration: () => celebration, changeLevel: () => changeLevel, enterLevel: () => enterLevel, flow: () => flow,
});

export {
  CELEBRATE, celebration, changeLevel, CUBE_START, enterLevel, fillTier, flow, restartLevel, sprueh, updateFlow,
};
