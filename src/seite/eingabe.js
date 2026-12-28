// Eingabe: Maus, Finger, Mausrad, Hover (Ticket 04 von .scratch/umbau/, bis dahin in index.html).
import './brett/strahlen.js';
import { camera, LAYER_NO_REFLECT, markShadowsDirty, renderer, scene, sceneLoop } from './szene.js';
import { cameraGoHome, cameraRig, drag, haltSchwung, kameraLos, wickleTheta } from './kamera.js';
import { BEAM_Y, CUBE_MOUNT, inCube } from './brett/elemente.js';
import { CUBE, eingabeFrei, eingabeStand, game, rotateElement, weigern } from './brett/feld.js';
import { FUEHRUNG, fuehrung } from './fuehrung.js';
import { rezept } from './rezept.js';
import { flow } from './levelfluss.js';
import { PLATE, wenigerBewegung } from './konfiguration.ts';
import { haptik } from './haptik.js';
import { ui } from './oberflaeche/ui.js';
import { weltwerte } from './brett/brett.js';
import { story } from './geschichte/geschichte.js';
import { welle3 } from './welle3.js';
import { adaptiveResolution } from './aufloesung.js';
import { isRotatable, pickTapped } from '../logik.js';
import { DREHWERTE } from '../drehwerte.js';
import { KAMERAWERTE, untenZwischen, verdreht } from '../kamerawerte.js';
import { beiSprachwechsel, t } from '../texte/sprache.js';
import { akzentRast, akzentTakt, akzentWeiter, blitzHelle, ringBisKante, ringHelle, stossGroesse } from '../drehkurve.js';
import { alsGlobal } from './testschnittstelle.ts';
import { welle3 } from './welle3.js';
import { nachlesewerte } from '../nachlesewerte.js';

const NACHLESE = nachlesewerte(welle3); // ?w3=, Paket P10

/* =====================================================================
   INTERAKTION — Klick/Tap dreht +45°, Rechtsklick/langes Drücken −45°,
   Ziehen dreht die Kamera, Mausrad/zwei Finger zoomen. Hover: sanfter Lichtrand + Lichtkreis am Boden.
   ===================================================================== */

const INPUT = {
  pulseDuration: 1.1, // Sekunden: Aufleuchten der drehbaren Elemente zu Levelbeginn
  dragThresholdMouse: 5,    // px, ab hier ist es ein Ziehen statt eines Klicks
  dragThresholdTouch: 10,
  longPressMs: 450,
  touchSlop: 26,            // px: so weit daneben darf ein Finger tippen und trifft trotzdem
  hoverFade: 0.0008,        // Glättung des Hover-Leuchtens (pro Sekunde verbleibender Anteil)
  wheelZoom: 0.001,         // Zoom je Pixel Mausrad (ein Raster ≈ 100 px ≈ 10 %), gedeckelt auf wheelStep je Ereignis
  wheelStep: 100,
};

const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
// pinch: zweiter Finger, solange zwei Finger zoomen ({ id, x, y, d: letzter Abstand der Finger })
// schwebtMaus: über hovered schwebt eine Maus; zeigt: der Kristall unter der Maus, der sein Rezept zeigen würde
const input = { pointer: null, pinch: null, hovered: null, longPressTimer: 0, schwebtMaus: false, zeigt: null };

const _pickPos = new THREE.Vector3();
/**
 * Element unter einem Bildschirmpunkt, über die Trefferzylinder: drehbare und feste mit Sockel (Weigerung), Drehbares
 * im Toleranzbereich gewinnt immer (pickTapped). slop (px): verfehlt der Strahl die Zylinder, zählt auch ein Element,
 * dessen Mitte höchstens so weit entfernt liegt (Finger sind ungenau).
 */
function pickElement(clientX, clientY, slop = 0) {
  if (eingabeStand() === 'zu') return null; // während eines Levelwechsels nichts anwählen
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNdc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  const cands = raycaster.intersectObjects(game.hitProxies, false)
    .map((h) => ({ el: h.object.userData.element, hit: h.distance, px: Infinity }));
  if (slop > 0) {
    for (const proxy of game.hitProxies) { // Abstände hier in Pixeln des Layouts (clientX, Rechteck)
      proxy.getWorldPosition(_pickPos).project(camera);
      const px = Math.hypot((_pickPos.x + 1) / 2 * rect.width + rect.left - clientX,
        (1 - _pickPos.y) / 2 * rect.height + rect.top - clientY);
      cands.push({ el: proxy.userData.element, hit: null, px });
    }
  }
  return pickTapped(cands.filter((c) => eingabeStand(c.el) !== 'zu'), slop * SEITE, fuehrung.vorrang());
}

/**
 * Nur drehbare Elemente, die drehen dürfen (Hover, Lichtrand, Drehen): Feste reagieren allein aufs Antippen, unter der
 * Sperre der Führung weigern sich auch drehbare ausser den markierten (fuehrung.darf).
 */
const rotatableOnly = (el) => (el && isRotatable(el) && fuehrung.darf(el) ? el : null);

/** maus: der Zeiger ist eine Maus, die schwebt (Heben des Tellers; ein Finger hebt nichts). */
function setHovered(el, maus = false) {
  input.schwebtMaus = maus && !!el;
  if (input.hovered === el) return;
  input.hovered = el;
  sceneLoop.wake(); // Hover blendet weich ein und aus
  renderer.domElement.style.cursor = el || input.zeigt ? 'pointer' : '';
}

/** Antwortete der Kristall el auf ein Tippen mit seinem Rezept (dieselben Bedingungen wie rezept.getippt)? */
const zeigtRezept = (el) => el?.type === 'target' && flow.state === 'play' && !flow.solved
  && game.board.elements[el.id] === el && fuehrung.darf(el);

/** Der Kristall unter der Maus (u.zeigt), mit der Hand als Mauszeiger. */
function setZeigt(el) {
  if (input.zeigt === el) return;
  input.zeigt = el;
  sceneLoop.wake();
  renderer.domElement.style.cursor = el || input.hovered ? 'pointer' : '';
}

/** Die Maus schwebt an diesem Punkt über dem Brett: Drehbares hebt sich, ein Kristall zeigt, dass er antwortet. */
function schwebe(e) {
  const picked = flow.state === 'play' ? pickElement(e.clientX, e.clientY) : null; // nicht im Aufbau
  setHovered(rotatableOnly(picked), true);
  setZeigt(zeigtRezept(picked) ? picked : null);
}

/**
 * Druckzustand (Ticket 04 von .scratch/aussehen/): Liegt der Zeiger gerade auf el und hat noch nichts
 * ausgelöst? Aus dem Zeiger gelesen statt gemerkt: So endet er von selbst beim Loslassen, beim Auslösen des langen
 * Drückens und bei jedem Abbruch (Ziehen, zweiter Finger, Abbruch durch den Browser, Levelwechsel). nur: ein Element,
 * das gerade bloss antwortet (eingabeStand).
 */
function gedrueckt(el) {
  const p = input.pointer;
  return !!p && !p.moved && !p.consumed && (p.el === el || (p.nur === el && eingabeStand(el) !== 'zu'));
}

/** Fresnel-Lichtrand: additiv über den Flächen eines Elements, nur wenn es gehovert wird. */
const RIM_VERTEX = `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vV = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;
const RIM_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.6);
    gl_FragColor = vec4(uColor * f * uIntensity, 1.0);
  }`;

function createHoverRingTexture(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const h = size / 2;
  const g = ctx.createRadialGradient(h, h, 0, h, h, h);
  g.addColorStop(0.0, 'rgba(255,255,255,0)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.02)');
  g.addColorStop(0.74, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.8, 'rgba(255,255,255,0.18)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}
const hoverRingTexture = createHoverRingTexture(256);
const hoverRingGeometry = new THREE.PlaneGeometry(1.15, 1.15);
// Höhe ≈ Modellhöhe: höhere Zylinder fingen bei schrägem Blick Klicks auf das dahinterliegende Element ab
const hitProxyGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.75, 12);
const hitProxyMaterial = new THREE.MeshBasicMaterial({ visible: false });
const SHARED_GEOMETRIES = new Set([hoverRingGeometry, hitProxyGeometry]);

/** Gestrichelter Ring (Torus-Bögen) als eine Geometrie: count Striche, gap = Anteil der Lücke. */
function dashedRingGeometry(radius, count, gap, tube) {
  const step = Math.PI * 2 / count;
  const parts = [];
  for (let i = 0; i < count; i++) {
    const g = new THREE.TorusGeometry(radius, tube, 6, 10, step * (1 - gap));
    g.rotateZ(i * step);
    parts.push(g);
  }
  return mergeGeometries(parts);
}

/** Fügt indizierte Geometrien zu einer zusammen (ein Draw-Call); gibt die Teile frei. */
function mergeGeometries(parts) {
  const pos = [], nor = [], uv = [], idx = [];
  let offset = 0;
  for (const g of parts) {
    pos.push(...g.attributes.position.array);
    nor.push(...g.attributes.normal.array);
    if (g.attributes.uv) uv.push(...g.attributes.uv.array);
    for (const k of g.index.array) idx.push(k + offset);
    offset += g.attributes.position.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  if (uv.length === offset * 2) out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  out.setIndex(idx);
  return out;
}

/**
 * Ringe, die am Boden auslaufen: Antwort auf einen angenommenen Zug (rasteEin), in Rot auf
 * eine Weigerung unter dem Finger (roteWelle). Netze an der Szene, nicht am Element (disposeTree gäbe sie beim
 * Levelwechsel frei), mit der Materialart des Lichtkreises, also ohne neues Programm; sichtbar nur, solange sie laufen.
 */
const LICHTKREIS = { farbe: new THREE.Color(0.55, 0.62, 0.85), hell: 1.3, radius: DREHWERTE.ringRand * 1.15 / 2 }; // radius: sein hellster Kreis
const ringe = []; // { mesh, t, form, farbe, obj }; t null: frei, negativ: wartet
function neuerRing() {
  const mesh = new THREE.Mesh(hoverRingGeometry, new THREE.MeshBasicMaterial({
    map: hoverRingTexture, transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, fog: false, color: new THREE.Color(0, 0, 0),
  }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.006;
  mesh.raycast = () => {};
  mesh.visible = false;
  mesh.layers.set(LAYER_NO_REFLECT);
  mesh.userData.auslauf = true;
  scene.add(mesh);
  const ring = { mesh, t: null, form: null, farbe: new THREE.Color(), obj: null };
  ringe.push(ring);
  return ring;
}
for (let i = 0; i < 3; i++) neuerRing(); // vorgewärmt; mehr zugleich nur, wenn viele auf einmal drehen

function zeichneRing(r) {
  const { von, bis, dauer } = r.form, k = Math.min(1, r.t / dauer), rest = 1 - k;
  const wartet = r.t < -1e-6;
  r.mesh.visible = k < 1 && !wartet;
  if (wartet) return;
  if (k >= 1) { r.t = null; return; }
  r.mesh.scale.setScalar((von + (bis - von) * (1 - rest * rest * rest)) / LICHTKREIS.radius);
  if (r.form.deckt) {
    r.mesh.material.color.copy(r.farbe);
    r.mesh.material.opacity = r.form.deckt * ringHelle(r.t, r.form);
  } else r.mesh.material.color.copy(r.farbe).multiplyScalar(rest);
}
/** Liegt das Brett auf hellem Grund (Sand)? Additives Licht geht dort unter. */
const hellerGrund = () => weltwerte.uWeltHell.value > 0.5;
/**
 * Ein Ring läuft um das Modell obj aus: form { von, bis, dauer }, farbe am Anfang (Color), seit t Sekunden. Mit form.deckt
 * liegt er als Farbe auf dem Grund (so deckend), statt als Licht dazuzukommen, und steht form.voll Sekunden ganz da.
 */
function starteRing(obj, form, farbe, hell, t = 0) {
  const r = ringe.find((q) => q.t === null) ?? neuerRing();
  Object.assign(r, { t, form });
  r.mesh.material.blending = form.deckt ? THREE.NormalBlending : THREE.AdditiveBlending;
  r.mesh.material.opacity = 1;
  r.farbe.copy(farbe).multiplyScalar(hell);
  r.obj = obj;
  r.mesh.position.x = obj.position.x;
  r.mesh.position.z = obj.position.z;
  zeichneRing(r);
}
/**
 * Weigerung unter dem Finger: dieselbe Welle in Rot, so hell wie der Lichtkreis, je Element höchstens alle folgeAbstand s.
 * Auf hellem Grund liegt sie als dunkles Rot auf dem Sand (WEIGERN_HELL), sonst ginge sie dort unter. Mit
 * ?w3=nein-doppelt sind es zwei kurze Ringe nacheinander: So ist «Nein» auch ohne die Farbe nicht das «Ja» (ein Ring).
 */
function roteWelle(obj, farbe) {
  if (ringe.some((r) => r.t !== null && r.obj === obj && r.t < DREHWERTE.folgeAbstand)) return;
  const W = DREHWERTE, hell = hellerGrund(), doppelt = welle3('nein-doppelt');
  const kante = PLATE / 2 - Math.max(Math.abs(obj.position.x), Math.abs(obj.position.z)); // auch das Beet im Dorf endet dort
  for (const form of hell ? doppelt ? W.ringeNeinHell : [W.ringWeigernHell] : doppelt ? W.ringeNein : [W.ringFinger]) {
    starteRing(obj, welle3('wellenrand') ? ringBisKante(form, kante) : form, hell ? WEIGERN_HELL : farbe, hell ? 1 : LICHTKREIS.hell * LICHTKREIS.farbe.b / farbe.r, -(form.ab ?? 0));
  }
}
const WEIGERN_HELL = new THREE.Color(0.42, 0.004, 0.004);
/** Antwort auf ein Tippen am gelösten Brett: ein heller Ring um das Element, ohne Zug, Rot und Wackeln. */
const GELOEST = { hell: new THREE.Color(1.8, 1.6, 1.2), dunkel: new THREE.Color(1.7, 1.3, 0.7) };
function geloestRing(el) {
  const obj = game.objects.get(el.id);
  if (!obj || ringe.some((r) => r.t !== null && r.obj === obj && r.t < DREHWERTE.folgeAbstand)) return;
  const hell = hellerGrund();
  starteRing(obj, hell ? DREHWERTE.ringGeloestHell : DREHWERTE.ringGeloest, hell ? GELOEST.hell : GELOEST.dunkel, 1);
  obj.userData.ringblitz();
}
/**
 * Füllring beim langen Drücken (Finger, Stift): Ein Ring um das Element füllt sich gegen den
 * Uhrzeigersinn; ist er voll, steht er noch kurz geschlossen (fuellringZu), dann dreht es zurück. Eine Ebene über dem
 * Canvas wie #fuehrung (#halten). Er geht mit dem Druckzustand, also auch bei jedem Abbruch, und blendet so aus, wie
 * weit er war.
 */
const halten = {
  svg: null, kreis: null, // Ebene, Gruppe mit dem Ring
  bahn: null, // ?w3=aufsetzring: der ganze feine Kreis, auf dem er sich füllt; er steht ab dem Aufsetzen
  lauf: null, ein: null, blende: null, // Animationen: Füllen, Einblenden (am Ring), Ausblenden (an der Ebene)
  obj: null, // das Modell, um das er gerade läuft
  vor: null, // die Animation, solange er sich nur zum Vorzeigen füllt (zeige), ohne Finger
  an(el) {
    this.vor = null;
    this.zustand('drueckt'); // die Hand der Führung weicht solange, ihr Ring gleich (CSS)
    this.obj = game.objects.get(el.id);
    this.blende?.cancel();
    this.lauf?.cancel();
    this.ein?.cancel();
    const ab = DREHWERTE.fuellringAb * 1000, ring = this.kreis.firstElementChild;
    this.lauf = ring.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }],
      { delay: ab, duration: INPUT.longPressMs - DREHWERTE.fuellringZu * 1000 - ab, fill: 'both' });
    this.ein = ring.animate([{ opacity: 0 }, { opacity: 1 }],
      { delay: ab, duration: DREHWERTE.fuellringEin * 1000, easing: 'ease-in-out', fill: 'both' });
    const bahnEin = this.bahn?.animate([{ opacity: 0 }, {}], { duration: DREHWERTE.fuellringEin * 1000, easing: 'ease-in-out' });
    // gezählt ab jetzt wie der Zeitgeber des langen Drückens: Von selbst begönnen sie erst mit dem nächsten Bild
    for (const a of [this.lauf, this.ein, bahnEin]) if (a) a.startTime = performance.now();
    this.svg.style.opacity = 1;
    this.platziere();
  },
  /** Vorzeigen (die Antwort der Führung auf blosses Tippen): Er füllt sich einmal um el, so lange wie das lange Drücken. */
  zeige(el) {
    this.an(el);
    this.zustand('zeigt'); // die Hand der Führung bleibt, nur ihr Ring fehlt solange (CSS)
    const lauf = this.vor = this.lauf;
    if (this.bahn) lauf.effect.updateTiming({ endDelay: DREHWERTE.fuellringZu * 1000 }); // so, wie er wirklich läuft
    else {
      for (const a of [this.lauf, this.ein]) a.effect.updateTiming({ delay: 0 });
      lauf.effect.updateTiming({ duration: INPUT.longPressMs });
    }
    lauf.finished.then(() => { if (this.vor === lauf && this.obj) this.aus(); }, () => {}); // abgebrochen: neu begonnen
  },
  aus() {
    this.obj = this.vor = null;
    this.zustand(null);
    this.lauf.pause();
    this.ein.pause();
    this.svg.style.opacity = 0;
    this.blende = this.svg.animate([{ opacity: 1 }, { opacity: 0 }], DREHWERTE.fuellringAus * 1000);
  },
  /** drueckt, zeigt oder null als Klasse, auch an der Ebene der Führung (sie liegt darunter, steht also davor im Dokument). */
  zustand(name) {
    for (const el of [this.svg, fuehrung.bild]) for (const k of ['drueckt', 'zeigt']) el?.classList.toggle(k, k === name);
  },
  /** Das Vorzeigen bricht ab (Menü, Neustart, «Dorf überspringen»). Drückt gerade ein Finger, bleibt es bei seinem Ring. */
  vorbei() { if (this.vor) this.aus(); },
  baue() {
    const tmp = document.createElement('div');
    tmp.innerHTML = `<svg id="halten" aria-hidden="true"><g><circle r="${DREHWERTE.fuellringPx}" pathLength="100" transform="scale(-1 1) rotate(-90)"/></g></svg>`;
    this.svg = tmp.firstElementChild;
    this.kreis = this.svg.firstElementChild;
    if (welle3('aufsetzring')) {
      this.bahn = this.kreis.firstElementChild.cloneNode();
      this.bahn.setAttribute('class', 'bahn');
      this.kreis.append(this.bahn);
    }
    document.body.insertBefore(this.svg, document.getElementById('hud')); // unter Kopfzeile, Band, Knöpfen und Tafel
  },
  /** Je Bild an die Bildschirmlage des Elements, nicht des Fingers (die Kamera schwebt oder schwingt noch aus). */
  platziere() {
    if (!this.obj) return;
    if (this.vor ? game.objects.get(this.obj.userData.element.id) !== this.obj : !gedrueckt(this.obj.userData.element)) { this.aus(); return; }
    const p = fuehrung.bildpunkt(this.obj, 0.3);
    this.kreis.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
  },
};

// Schon beim Laden einmal zeichnen, fast durchsichtig: Ebene und Schatten kosteten sonst beim ersten Drücken zwei Bilder
halten.baue();
halten.svg.animate([{ opacity: 0.01 }, { opacity: 0.01 }], 500);

const KASTEN = 0.6; // so tief reicht das Beet im Dorf unter die Fläche (BED.depth in brett.js)
/**
 * «Sicht zurück» (Welle 3, ?w3=sicht): ein runder Knopf aus Glas neben der Kapsel, solange die Kamera von Hand verdreht ist
 * (kamerawerte.js, sichtAb); er fliegt sie zurück (cameraGoHome). Geprüft wird beim Ziehen, am Ende von Schwung und Rückflug,
 * nicht je Bild. Im Dorf stösst er am Handy an «Dorf überspringen»: Der weicht solange. Mit ?w3=sicht-band steht er dort
 * stattdessen als Zeile über dem Band, am Platz des Hinweises zur Kamera (der ist mit dem ersten Ziehen weg), wo sie dort
 * nicht auf dem Brett liegt (waehle).
 */
const sicht = {
  knopf: null, zeile: null, // zeile: nur mit sicht-band
  an: false, // die Kamera ist verdreht
  da: null,  // was davon gerade zu sehen ist: knopf oder zeile
  ruftNoch: false, // rufe
  baue() {
    const bild = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.75v2.5M12 17.75v2.5M3.75 12h2.5M17.75 12h2.5"/></svg>';
    const neu = (id, klasse) => {
      const b = document.createElement('button');
      Object.assign(b, { id, type: 'button', className: klasse, innerHTML: bild, inert: true });
      b.addEventListener('click', () => { cameraGoHome(); this.pruefe(); });
      return b;
    };
    this.knopf = neu('btn-sicht', 'k-rund glas');
    document.getElementById('controls').prepend(this.knopf); // ui gibt es beim Laden noch nicht
    if (welle3('sicht-band')) {
      this.zeile = neu('sicht-zeile', '');
      this.zeile.append(document.createElement('span'));
      document.getElementById('band').prepend(this.zeile);
    }
    this.beschrifte();
    beiSprachwechsel(() => this.beschrifte());
    // «Dorf überspringen» kommt und geht von selbst (story.update), im Hoch- und Querformat steht es woanders
    new MutationObserver(() => this.ordne()).observe(document.getElementById('btn-skip'), { attributeFilter: ['class', 'inert'] });
    window.addEventListener('resize', () => this.ordne());
  },
  beschrifte() {
    this.knopf.title = t('steuerung.sicht.titel');
    this.knopf.setAttribute('aria-label', t('steuerung.sicht.name'));
    if (!this.zeile) return;
    this.zeile.title = this.knopf.title;
    this.zeile.lastElementChild.textContent = t('steuerung.sicht.name');
  },
  /** Zeigen oder verbergen, je nach der Lage, zu der die Kamera unterwegs ist. */
  pruefe() {
    if (!this.knopf) return;
    this.an = !cameraRig.homing && verdreht({ theta: cameraRig.goalTheta, phi: cameraRig.goalPhi });
    if (!this.an) this.ruftNoch = false;
    if (!this.an || !this.zeile) this.zeige(this.an ? this.knopf : null);
  },
  /**
   * Knopf oder Zeile (je Bild, nur mit sicht-band)? Die Zeile gibt es im Dorf, solange das Band da ist und sie unter dem
   * Brett Platz hat. Gewählt wird, wenn die Kamera steht; dreht man weiter und käme das Brett darunter, geht sie gleich.
   */
  waehle(steht) {
    if (!this.zeile || !this.an) return;
    if (!story.inDorf || document.getElementById('band').classList.contains('aus')) { this.zeige(this.knopf); return; }
    const z = this.zeile.getBoundingClientRect(), w = canvasEl.clientWidth, h = canvasEl.clientHeight, a = PLATE / 2;
    const ecken = [-a, a].flatMap((x) => [-a, a].flatMap((q) => [0, -KASTEN].map((y) => {
      const p = new THREE.Vector3(x, y, q).project(camera);
      return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h };
    })));
    const frei = z.top / SEITE - untenZwischen(ecken, z.left / SEITE, z.right / SEITE);
    if (steht) this.zeige(frei >= (this.da === this.zeile ? KAMERAWERTE.zeileNah : KAMERAWERTE.zeileFrei) ? this.zeile : this.knopf);
    else if (this.da === this.zeile && frei < KAMERAWERTE.zeileNah) this.zeige(null);
  },
  zeige(da) {
    if (da === this.da) return;
    this.da = da;
    for (const el of [this.knopf, this.zeile]) {
      el?.classList.toggle('an', el === da);
      if (el) el.inert = el !== da;
    }
    this.ordne();
    if (da && this.ruftNoch) this.rufe();
  },
  /**
   * Er macht auf sich aufmerksam wie «Weiter» (nach dem Schritt «Sicht drehen», ?w3=kameraschritt). Solange der Finger noch
   * zieht, sähe man es kaum: Dann ruft er beim Loslassen (endPointer), die Zeile, sobald sie da ist (zeige).
   */
  rufe() {
    this.ruftNoch = drag.active || !this.da;
    if (!this.ruftNoch) fuehrung.rufe(this.da, { ...FUEHRUNG.weiter, ...FUEHRUNG.weiterKarte });
  },
  /** «Dorf überspringen» weicht, solange der Knopf darauf läge. */
  ordne() {
    const skip = document.getElementById('btn-skip'), verborgen = skip.classList.contains('hidden');
    const a = this.knopf.getBoundingClientRect(), b = skip.getBoundingClientRect();
    const weicht = !verborgen && this.knopf.classList.contains('an')
      && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    if (weicht !== skip.classList.contains('weicht')) skip.classList.toggle('weicht', weicht);
    if (skip.inert !== (weicht || verborgen)) skip.inert = weicht || verborgen;
  },
};
if (welle3('sicht')) sicht.baue();

/** Antworten der Eingabe fortschreiben, die nicht an einem drehbaren Element hängen (pro Frame, animateRotations). */
function animateEingabe(dt) {
  if (input.zeigt && !zeigtRezept(input.zeigt)) setZeigt(null); // gelöst, anderes Brett, Schritt der Führung
  for (const { userData: u } of game.targets) {
    const ziel = input.zeigt === u.element ? 1 : 0;
    if (u.zeigt === ziel) continue;
    u.zeigt += (ziel - u.zeigt) * (1 - Math.pow(INPUT.hoverFade, dt));
    if (Math.abs(ziel - u.zeigt) < 0.002) u.zeigt = ziel;
  }
  for (const r of ringe) if (r.t !== null) { r.t += dt; zeichneRing(r); }
  halten.platziere();
}

/**
 * Das Drehteil von obj rastet ein: Der Strichring blitzt, am Boden läuft ein Ring aus, beides je Element höchstens alle
 * folgeAbstand Sekunden; der letzte einer schnellen Folge kommt sonst nach (akzentTakt). staerke: im Dorf halb. seit: so
 * lange ist es her (Bruchteil des Bilds), dt: das Bild dazu. Ohne «weniger Bewegung» wird das Element dabei kurz grösser
 * (u.stoss, stossGroesse).
 */
function rasteEin(obj, zeiger, staerke, dt, seit) {
  if (akzentRast(obj.userData.akzente, { zeiger, staerke })) zeigeAkzent(obj, zeiger, staerke, dt, seit);
}
function zeigeAkzent(obj, zeiger, staerke, dt, seit) {
  const u = obj.userData, W = DREHWERTE;
  u.blitze.push({ t: seit - dt, stufe: W.stufeRuhe + (W.stufeEinrasten - W.stufeRuhe) * staerke }); // updateHover zählt dt noch dazu
  starteRing(obj, zeiger === 'mouse' ? W.ringMaus : W.ringFinger, LICHTKREIS.farbe, LICHTKREIS.hell * staerke, seit);
  if (!wenigerBewegung()) u.stoss = { t: seit - dt, staerke };
}

const RING_RUHE = 0.85; // Helligkeit des Strichrings in Ruhe: Stufe 1 der Leiter (DREHWERTE.stufe…)

/** Rüstet ein drehbares Element mit Trefferzylinder, Lichtrand, Boden-Lichtkreis und Leuchtring aus. */
function makeInteractive(obj) {
  const u = obj.userData;

  const proxy = new THREE.Mesh(hitProxyGeometry, hitProxyMaterial);
  proxy.position.y = inCube() ? BEAM_Y : 0.375;
  if (inCube()) proxy.scale.set(1.2, 1.35, 1.2); // Würfel: Ring mit Marken (0.58) und Achszapfen (±0.475) einschliessen
  proxy.userData.element = u.element;
  obj.add(proxy);
  game.hitProxies.push(proxy);

  const rimMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(0.75, 0.82, 1.0) }, uIntensity: { value: 0 } },
    vertexShader: RIM_VERTEX,
    fragmentShader: RIM_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    fog: false,
  });
  const overlays = [];
  const solids = [];
  obj.traverse((m) => {
    if (!m.isMesh || m === proxy || !m.material || m.material.blending === THREE.AdditiveBlending) return;
    if (m.material.side === THREE.BackSide) return; // Rückseite eines Glaskörpers (Prisma): Der Rand der Vorderseite genügt
    solids.push(m);
  });
  for (const m of solids) {
    const o = new THREE.Mesh(m.geometry, rimMat);
    o.renderOrder = 7;
    o.raycast = () => {};
    o.visible = false;
    o.layers.set(LAYER_NO_REFLECT);
    m.add(o);
    overlays.push(o);
  }

  const ringMat = new THREE.MeshBasicMaterial({
    map: hoverRingTexture, transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, fog: false, color: new THREE.Color(0, 0, 0),
  });
  const ring = new THREE.Mesh(hoverRingGeometry, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = inCube() ? BEAM_Y : 0.006;
  ring.raycast = () => {};
  ring.visible = false;
  ring.layers.set(LAYER_NO_REFLECT);
  obj.add(ring);

  // Leuchtring auf dem Drehteller: dauerhaftes Zeichen "drehbar" (alles Feste steht auf einem eckigen Sockel
  // mit rotem Leuchtrand, siehe makeFixedBase).
  // Grundhelligkeit unter der Bloom-Schwelle, damit er ruhig bleibt; zu Levelbeginn pulsiert er einmal.
  const turnR = inCube() ? CUBE_MOUNT.ring : u.tellerRadius - 0.03;
  const turnMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  // gestrichelt (6 grobe Striche, halbe Lücken): Filter haben einen durchgehenden Ring in ihrer Farbe, Ziele drei
  // farbige Bögen auf eckigem Sockel – so ist "drehbar" eine eigene Form. Alle Striche in einer Geometrie
  // (ein Draw-Call je Element).
  const turnRing = new THREE.Mesh(dashedRingGeometry(turnR, 6, 0.5, 0.017), turnMat);
  turnRing.rotation.x = Math.PI / 2;
  turnRing.position.y = inCube() ? BEAM_Y : 0.064;
  turnRing.raycast = () => {};
  turnRing.layers.set(LAYER_NO_REFLECT);
  obj.add(turnRing);

  const W = DREHWERTE;
  // Heben unter der Maus, Senken beim Drücken: Teller, Drehteil und Strichring gemeinsam um dieselbe Höhe über ihrer Lage
  // vom Bau. Eigene Kurve mit festem Ende (u.hover braucht fast 1 s bis zur Ruhe)
  const gehoben = u.teller ? [u.teller, u.pivot, turnRing].map((o) => ({ o, y: o.position.y })) : null;
  const heben = { h: 0, von: 0, nach: 0, t: 1, dauer: 1 };
  const hebeZiel = () => (input.schwebtMaus && input.hovered === u.element && !gedrueckt(u.element) ? W.hebenHoehe : 0);
  const hebe = (dt) => {
    const ziel = hebeZiel();
    if (ziel !== heben.nach) {
      Object.assign(heben, { von: heben.h, nach: ziel, t: 0,
        dauer: ziel ? W.hebenDauer : gedrueckt(u.element) ? W.senkenDauer : W.abbruchDauer });
    }
    if (heben.t >= 1) return;
    heben.t = Math.min(1, heben.t + dt / heben.dauer);
    heben.h = heben.t < 1 ? heben.nach + (heben.von - heben.nach) * Math.pow(1 - heben.t, 3) : heben.nach;
    for (const { o, y } of gehoben) o.position.y = y + heben.h;
    markShadowsDirty();
  };
  u.hover = 0;
  u.druck = 0; // 1: gedrückt (im selben Bild), danach in abbruchDauer auf 0
  u.pulseT = -1000; // Zeit seit Beginn des Pulses (negativ: Verzögerung; -1000: kein Puls)
  u.startPulse = (delay = 0) => { u.pulseT = -delay; sceneLoop.wake(); };
  u.blitze = [];         // laufende und wartende Blitze des Strichrings { t: s seit Beginn (negativ: wartet), stufe }
  u.akzente = akzentTakt(); // Lichtakzente des Einrastens
  u.ringblitz = (verzug = 0) => { u.blitze.push({ t: -verzug, stufe: W.stufePuls }); sceneLoop.wake(); };
  u.updateHover = (dt) => {
    const goal = input.hovered === u.element ? 1 : 0;
    u.hover += (goal - u.hover) * (1 - Math.pow(INPUT.hoverFade, dt));
    if (u.hover < 0.002 && goal === 0) u.hover = 0;
    let pulse = 0;
    if (u.pulseT > -100) {
      u.pulseT += dt;
      if (u.pulseT >= INPUT.pulseDuration) u.pulseT = -1000; // fertig
      else if (u.pulseT > 0) pulse = Math.sin(Math.PI * u.pulseT / INPUT.pulseDuration);
    }
    // Startpuls auf hellem Grund (?w3=startpuls): Der Lichtrand der Flächen machte Teller und Glas dort milchig. Dafür leuchtet
    // der Lichthof um den Teller auf wie unter der Maus, dazu der Strichring so hell wie beim Einrasten
    const nurRing = NACHLESE.startpuls && hellerGrund(), hof = Math.max(u.hover, nurRing ? pulse * NACHLESE.startpuls : 0);
    const lit = Math.max(u.hover, nurRing ? 0 : pulse * 0.8);
    const on = lit > 0;
    rimMat.uniforms.uIntensity.value = lit * 0.6;
    for (const o of overlays) o.visible = on;
    ring.visible = hof > 0;
    ringMat.color.setRGB(0.55, 0.62, 0.85).multiplyScalar(hof * 1.3);
    if (gehoben) hebe(dt);
    u.druck = gedrueckt(u.element) ? 1 : Math.max(0, u.druck - dt / W.abbruchDauer);
    let stufe = RING_RUHE * (W.stufeRuhe + u.hover * (W.stufeSchweben - W.stufeRuhe));
    stufe += nurRing ? Math.max(0, RING_RUHE * W.stufeEinrasten - stufe) * pulse : pulse * 2.2;
    stufe += Math.max(0, RING_RUHE * W.stufeDruecken - stufe) * u.druck;
    const nach = akzentWeiter(u.akzente, dt, !!u.einrasten);
    if (nach) zeigeAkzent(obj, nach.zeiger, nach.staerke, dt, 0);
    if (u.blitze.length) {
      for (const b of u.blitze) {
        b.t += dt;
        stufe += Math.max(0, RING_RUHE * b.stufe - stufe) * blitzHelle(b.t);
      }
      u.blitze = u.blitze.filter((b) => b.t < W.blitzDauer);
    }
    turnMat.color.setRGB(0.66, 0.7, 0.8).multiplyScalar(stufe); // kühles Weiss, so hell wie zuvor das Eisblau
    if (u.stoss) {
      u.stoss.t += dt;
      const g = 1 + (stossGroesse(u.stoss.t) - 1) * u.stoss.staerke;
      for (const { o } of gehoben ?? []) o.scale.setScalar(g);
      markShadowsDirty();
      if (g === 1) u.stoss = null;
    }
  };
  /** Steht noch eine Antwort auf den Druck aus (Weckstelle «Druck»)? */
  u.druckLaeuft = () => u.druck !== (gedrueckt(u.element) ? 1 : 0)
    || (!!gehoben && (heben.t < 1 || heben.nach !== hebeZiel()));
  u.warmup = (on) => { for (const o of overlays) o.visible = on; ring.visible = on; }; // siehe warmupShaders
}

sceneLoop.weckstelle('Druck', () => {
  for (const obj of game.objects.values()) if (obj.userData.druckLaeuft?.()) return true;
  return false;
});

sceneLoop.weckstelle('Zeigt', () => game.targets.some(({ userData: u }) => u.zeigt !== (input.zeigt === u.element ? 1 : 0)));
sceneLoop.weckstelle('Einrasten', () => {
  if (ringe.some((r) => r.t !== null)) return 'Ring';
  for (const { userData: u } of game.objects.values()) {
    // u.stoss.t: Am Kristall ist u.stoss die Funktion, die ihn anstösst (elemente.js), kein laufender Stoss. Seinen meldet
    // die Weckstelle «Stoss»
    if (u.einrasten || u.blitze?.length || u.akzente?.wartet || u.stoss?.t !== undefined) return 'Blitz';
  }
  return false;
});

/* ---------- Zeiger-Ereignisse ---------- */

/** dx, dy in Pixeln der Oberfläche (SEITE). Zurück der Weg { theta, phi }, den die Kamera davon nimmt. */
function dragCamera(dx, dy) {
  const s = 2.4 / Math.max(window.innerWidth / SEITE, 600);
  cameraRig.homing = null;
  cameraRig.goalTheta -= dx * s;
  wickleTheta();
  const { up, down } = phiLimits(), phi = cameraRig.goalPhi;
  cameraRig.goalPhi = THREE.MathUtils.clamp(cameraRig.goalPhi - dy * s, -up, down);
  sicht.pruefe();
  fuehrung.kamera();
  return { theta: -dx * s, phi: cameraRig.goalPhi - phi };
}

/**
 * Grenzen der Neigung gegen basePhi (nach oben, nach unten). Würfel: deutlich freier – von oben in die Schächte, von
 * der Seite auf die Ebenen.
 */
function phiLimits() {
  const base = cameraRig.basePhi + CUBE.cameraTilt;
  return cameraRig.cube ? { up: base - CUBE.phiMin, down: CUBE.phiMax - base }
    : { up: cameraRig.limitsPhiUp, down: cameraRig.phiMax - cameraRig.basePhi };
}

/** Zoom um den Faktor f (> 1: weiter weg), in den Grenzen von cameraRig. */
function zoomCamera(f) {
  if (cameraRig.homing) { cameraRig.homing = null; sicht.pruefe(); }
  fuehrung.kamera();
  cameraRig.goalZoom = THREE.MathUtils.clamp(cameraRig.goalZoom * f, cameraRig.zoomMin, cameraRig.zoomMax);
}

function endPointer() {
  clearTimeout(input.longPressTimer);
  if (input.pointer?.el || input.pointer?.nur) sceneLoop.wake(); // der Druckzustand klingt ab
  if (input.pointer && input.pointer.type !== 'mouse') setHovered(null);
  input.pointer = null;
  halten.platziere(); // der Füllring hält sofort an, nicht erst im nächsten Bild
  input.pinch = null;
  if (drag.active) {
    drag.active = false;
    if (sicht.ruftNoch) sicht.rufe();
    adaptiveResolution.hold(1);
  }
}

const canvasEl = renderer.domElement;

// iOS Safari ignoriert user-scalable=no: Pinch-Zoom der Seite (statt des Spiels) explizit unterbinden
document.addEventListener('gesturestart', (e) => e.preventDefault());

canvasEl.addEventListener('pointerdown', (e) => {
  // Eine Maus kann nicht zweimal drücken, ohne loszulassen: verlorenes pointerup aufräumen
  if (input.pointer && e.pointerType === 'mouse') endPointer();
  const first = input.pointer;
  if (first && !input.pinch && first.type !== 'mouse' && e.pointerType !== 'mouse') {
    // Zweiter Finger: zoomen statt tippen oder drehen
    clearTimeout(input.longPressTimer);
    first.consumed = true;
    halten.platziere(); // der Füllring hält sofort an
    input.pinch = { id: e.pointerId, x: e.clientX, y: e.clientY, d: Math.hypot(e.clientX - first.cx, e.clientY - first.cy) };
    try { canvasEl.setPointerCapture(e.pointerId); } catch { /* z. B. synthetische Zeiger */ }
    drag.active = true;
    setHovered(null);
    return;
  }
  if (input.pointer || e.button === 1) return; // sonst ein Zeiger zur Zeit; Mittelklick ignorieren
  // Läuft noch ein Schwung, hält das Aufsetzen ihn nur an, wie beim Scrollen: kein Tipp (nichts getroffen, gleich consumed)
  const hielt = haltSchwung();
  const picked = hielt ? null : pickElement(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0 : INPUT.touchSlop);
  const nur = rotatableOnly(picked) && !eingabeFrei(picked) ? picked : null; // zeigt den Druck, sonst geschieht nichts
  const el = nur ? null : rotatableOnly(picked);
  // x, y: zuletzt fürs Drehen ausgewertet; cx, cy: wo der Zeiger gerade ist (für den Abstand beim Zoomen);
  // done: nach dem Zoomen mit zwei Fingern dreht der verbliebene nicht mehr (ein neuer zweiter zoomt wieder);
  // fest: angetipptes festes Element, es weigert sich beim Loslassen
  input.pointer = {
    id: e.pointerId, type: e.pointerType, button: e.button,
    x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY,
    el, nur, fest: el || nur ? null : picked, moved: false, consumed: hielt, done: false,
    hielt, spur: [{ t: e.timeStamp, theta: 0, phi: 0 }], // hielt: den Schwung an; spur: Wege der gezogenen Kamera (kameraLos)
  };
  try { canvasEl.setPointerCapture(e.pointerId); } catch { /* z. B. synthetische Zeiger */ }
  if (el) setHovered(el, e.pointerType === 'mouse');
  if (el || nur) sceneLoop.wake(); // wecken: Mit der Maus schwebt der Zeiger schon darauf
  // Langes Drücken (v. a. Touch): Gegenrichtung. Dreht im Schritt der Führung nur das (nurLang), gilt es auch mit der
  // linken Maustaste: Auf einem Tablet mit Maus sagt das Band «Drücke lang»
  if (el && e.button === 0 && (e.pointerType !== 'mouse' || fuehrung.nurLang())) {
    halten.an(el);
    input.longPressTimer = setTimeout(() => {
      const p = input.pointer;
      if (!p || p.moved || p.consumed) return;
      p.consumed = true;
      rezept.getippt(null); // es geht, ausser die Führung hält es offen
      if (fuehrung.beantworte(p.el, -1)) return;
      if (!fuehrung.darf(p.el)) { weigern(p.el, true, p.type); return; } // der Schritt wechselte während des Drückens
      rotateElement(p.el, -1, p.type);
      if (!haptik.geraet && navigator.vibrate) navigator.vibrate(12); // im Browser; in der App stösst das Einrasten (haptik.js)
    }, INPUT.longPressMs);
  }
});

canvasEl.addEventListener('pointermove', (e) => {
  const p = input.pointer;
  if (!p) {
    if (e.pointerType === 'mouse') schwebe(e);
    return;
  }
  const q = input.pinch;
  if (e.pointerId === p.id) { p.cx = e.clientX; p.cy = e.clientY; }
  else if (q && e.pointerId === q.id) { q.x = e.clientX; q.y = e.clientY; }
  else return;
  if (q) {
    const d = Math.hypot(q.x - p.cx, q.y - p.cy);
    if (d > 0 && q.d > 0) zoomCamera(q.d / d); // auseinander: näher heran
    q.d = d;
    return;
  }
  if (p.done) return;
  if (!p.moved) {
    const threshold = p.type === 'mouse' ? INPUT.dragThresholdMouse : INPUT.dragThresholdTouch;
    if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) / SEITE < threshold) return;
    p.moved = true;
    halten.platziere(); // der Füllring hält sofort an
    clearTimeout(input.longPressTimer);
    drag.active = true;
    setHovered(null);
    setZeigt(null);
  }
  p.spur.push({ t: e.timeStamp, ...dragCamera((e.clientX - p.x) / SEITE, (e.clientY - p.y) / SEITE) });
  if (p.spur.length > 40) p.spur.splice(0, 20); // mehr als das Fenster des Schwungs, auch bei 240 Hz
  p.x = e.clientX;
  p.y = e.clientY;
});

/** Zweiter Finger losgelassen: Zoomen fertig, der erste dreht bis zum Loslassen nicht mehr. */
function endPinch(e) {
  if (!input.pinch || e.pointerId !== input.pinch.id) return false;
  input.pinch = null;
  input.pointer.done = true;
  return true;
}

canvasEl.addEventListener('pointerup', (e) => {
  if (endPinch(e)) return;
  const p = input.pointer;
  if (!p || e.pointerId !== p.id) return;
  if (!p.moved && !p.consumed) {
    const el = p.fest ?? p.el, antwort = rezept.getippt(el); // ein Kristall zeigt sein Rezept, jedes andere Tippen beendet es
    // die Sperre noch einmal: Zwischen Drücken und Loslassen kann der Schritt gewechselt haben
    if (fuehrung.beantworte(el, p.button === 2 ? -1 : 1)) { /* die Führung hat geantwortet */ }
    else if (p.el && fuehrung.darf(p.el)) rotateElement(p.el, p.button === 2 ? -1 : 1, p.type);
    else if (el) weigern(el, !antwort, p.type);
    else if (p.nur && flow.state === 'play' && game.result?.solved) geloestRing(p.nur);
    ui.weiterLeuchte(); // nur, solange «Gelöst» steht
  }
  if ((p.moved || p.hielt) && !p.done) kameraLos(p.spur, e.timeStamp);
  endPointer();
  if (e.pointerType === 'mouse') schwebe(e);
});
canvasEl.addEventListener('pointercancel', (e) => { if (!endPinch(e) && input.pointer && e.pointerId === input.pointer.id) endPointer(); });
canvasEl.addEventListener('lostpointercapture', (e) => { if (!endPinch(e) && input.pointer && e.pointerId === input.pointer.id) endPointer(); });
// Mausrad; die Zwei-Finger-Geste des Touchpads kommt als Rad mit ctrlKey (feiner, darum stärker gewichtet) und
// skalierte sonst die ganze Seite
canvasEl.addEventListener('wheel', (e) => {
  e.preventDefault();
  const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight / SEITE : 1) * (e.ctrlKey ? 10 : 1);
  zoomCamera(Math.exp(THREE.MathUtils.clamp(px, -INPUT.wheelStep, INPUT.wheelStep) * INPUT.wheelZoom));
  adaptiveResolution.hold(1); // wie beim Ziehen: währenddessen die Auflösung nicht umbauen
}, { passive: false });
window.addEventListener('blur', () => { if (input.pointer) endPointer(); });
// Mittelklick: kein Autoscroll
canvasEl.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); });
canvasEl.addEventListener('pointerleave', (e) => { if (!input.pointer && e.pointerType === 'mouse') { setHovered(null); setZeigt(null); } });

// Testschnittstelle: Diese Namen lesen Proben als globale Namen (src/seite/testschnittstelle.ts)
alsGlobal({
  DREHWERTE: () => DREHWERTE, input: () => input, INPUT: () => INPUT, phiLimits: () => phiLimits,
});

export {
  animateEingabe, canvasEl, halten, hitProxyGeometry, hitProxyMaterial, input, makeInteractive, mergeGeometries, phiLimits,
  rasteEin, roteWelle, setHovered, SHARED_GEOMETRIES, sicht,
};
