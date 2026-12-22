// Feld: verbindet Spiellogik und 3D-Darstellung (game), Würfel, Laden, Drehen, Weigern (Ticket 04 von .scratch/umbau/,
// bis dahin in index.html).
import {
  COLOR_RGB, cubeToWorld, ELEMENT_FACTORIES, FIXED_EDGE, fixedBase, gridToWorld, MAT, placeInCube,
} from './elemente.js';
import { CELL, FIXED_TIME, wenigerBewegung } from '../konfiguration.ts';
import { arbeit, camera, LAYER_NO_REFLECT, markShadowsDirty, scene, sceneLoop, sliced } from '../szene.js';
import { shockUniforms } from './brett.js';
import { cameraRig } from '../kamera.js';
import { beamView, LICHT } from './strahlen.js';
import {
  animateEingabe, hitProxyGeometry, hitProxyMaterial, input, makeInteractive, rasteEin, roteWelle, setHovered,
  SHARED_GEOMETRIES,
} from '../eingabe.js';
import { audio } from '../ton.js';
import { haptik } from '../haptik.js';
import { celebration, flow, sprueh } from '../levelfluss.js';
import { fuehrung } from '../fuehrung.js';
import { ui } from '../oberflaeche/ui.js';
import { adaptiveResolution, sceneTime } from '../aufloesung.js';
import { createBoard, isRotatable, LEVELS, mod8, traceBeams } from '../../logik.js';
import { drehKurve, drehLage, ruettelWeg } from '../../drehkurve.js';
import { DREHWERTE, drehteil, SCHALTER } from '../../drehwerte.js';
import { EINSCHLAG, einschlagFrei } from '../../strahlzeit.js';
import { alsGlobal } from '../testschnittstelle.ts';

/* =====================================================================
   BOARD — verbindet Spiellogik und 3D-Darstellung
   ===================================================================== */

const boardGroup = new THREE.Group();
scene.add(boardGroup);

const game = {
  levelIndex: 0,
  board: null,
  objects: new Map(), // element.id → Object3D
  hitProxies: [],     // unsichtbare Trefferzylinder der drehbaren Elemente und der festen mit Sockel (Weigerung)
  targets: [],        // Modelle der Ziele
  result: null,
  // Statistik des laufenden Versuchs: die Zeit läuft ab der ersten Drehung
  stats: { turns: 0, startedAt: null, lastTurnAt: null },
};

const SHARED_MATERIALS = new Set(Object.values(MAT));

/** Gibt Geometrien und elementeigene Materialien eines entfernten Modells frei. */
function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry && !SHARED_GEOMETRIES.has(o.geometry)) o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
    for (const m of mats) if (!SHARED_MATERIALS.has(m) && m !== hitProxyMaterial) m.dispose();
  });
}

/* =====================================================================
   WÜRFEL — Hilfen für die Würfel-Level (Prototyp): Rahmen und Zellpunkte zeigen die Tiefe.
   ===================================================================== */

const CUBE = {
  frameColor: new THREE.Color(0.3, 0.34, 0.5),
  cameraZoom: 1.3,                                  // Abstand im Vergleich zum 2D-Feld (der Würfel ist höher)
  cameraZoomNarrow: 0.95,                           // … im Hochformat (dort begrenzt die Breite, der Würfel ist schmaler)
  cameraSize: 5,                                    // Kantenlänge, für die die Abstände gelten; andere Würfel im Verhältnis
  cameraTilt: 0.3,                                  // flacher als beim 2D-Feld: die Ebenen liegen sichtbar übereinander
  cameraTurn: 0.5,                                  // schräg: Strahlen zur Kamera hin liegen nicht hintereinander
  phiMin: 0.22, phiMax: 1.42,                       // Neigung: fast senkrecht von oben bis knapp über die Platte
};

const cubeView = {
  group: new THREE.Group(),
  size: 0,         // Kantenlänge der Grundfläche des aktuellen Würfels, 0 = 2D-Level
  height: 0,       // seine Zahl der Ebenen
  frameMat: null,  // Linien des Rahmens (leuchten beim Lösen auf, siehe glow)

  /** Neues Level: Hilfen auf- bzw. abbauen. */
  build(board) {
    this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    this.group.clear();
    this.frameMat = null;
    this.size = board.dim === 3 ? board.size : 0;
    this.height = board.dim === 3 ? board.height : 0;
    if (!this.size) return;
    const n = this.size, h = this.height, ext = n * CELL, extH = h * CELL, mid = (n - 1) / 2;
    const quiet = (o) => { o.raycast = () => {}; o.layers.set(LAYER_NO_REFLECT); return o; };
    const lineMat = (color, opacity) => new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: false });
    const dotMat = (color, opacity, size) => new THREE.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false, fog: false });

    const box = new THREE.BoxGeometry(ext, extH, ext);
    const frame = quiet(new THREE.LineSegments(new THREE.EdgesGeometry(box), this.frameMat = lineMat(CUBE.frameColor.clone(), 0.5)));
    box.dispose();
    // auf der Platte stehend, die Zellen mittig darin (siehe cubeToWorld)
    cubeToWorld(mid, 0, mid, n, frame.position).y = extH / 2 + 0.002;

    const p = [];
    for (let y = 0; y < h; y++) for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) p.push(...cubeToWorld(x, y, z, n).toArray());
    const cells = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const dots = quiet(new THREE.Points(cells, dotMat(CUBE.frameColor, 0.7, 0.045)));
    this.group.add(frame, dots);
  },
  /** Rahmen in der Farbe der Lichtwelle aufleuchten lassen (k = 0 … 1). */
  glow(k) {
    if (!this.frameMat) return;
    this.frameMat.color.copy(CUBE.frameColor).lerp(shockUniforms.uShockColor.value, k).multiplyScalar(1 + k * 5);
    this.frameMat.opacity = 0.5 + k * 0.5;
  },
};
boardGroup.add(cubeView.group);

/**
 * Die Elemente eines Felds bauen (Generator, yield je Element), noch nicht in der Szene: objects bekommt [el, obj],
 * proxies die Trefferflächen. Während eines Schritts gelten board und proxies als die des Spiels (inCube,
 * makeInteractive lesen sie), danach wieder die alten: So lässt sich das nächste Level bauen, während das alte noch steht.
 */
function* buildElements(board, objects, proxies) {
  for (const el of board.elements) {
    const factory = ELEMENT_FACTORIES[el.type];
    if (!factory) continue;
    const saved = [game.board, game.hitProxies];
    game.board = board;
    game.hitProxies = proxies;
    try {
      const obj = factory(el);
      if (board.dim === 3) placeInCube(obj, el, board.size);
      else gridToWorld(el.x, el.z, 0, obj.position);
      obj.userData.element = el;
      if (isRotatable(el)) makeInteractive(obj);
      else if (board.dim !== 3) makeRefusing(obj); // Würfel: Rahmen statt Sockel, keine Weigerung
      objects.push([el, obj]);
    } finally {
      [game.board, game.hitProxies] = saved;
    }
    yield;
  }
}

/**
 * Das nächste Level vorab bauen (Ticket 09 der Leistung): Beim Abstieg ins Level baute loadLevel alle Elemente in
 * einem Bild, das hielt es auf dem gedrosselten Handy 135 ms an (Poco rund 40 ms). Sobald feststeht, welches Level
 * kommt (changeLevel, Einstieg der Geschichte), entstehen sie in Häppchen an ruhigen Stellen (sliced, ruhe), während
 * das alte Feld versinkt oder der Blick im Himmel ist; loadLevel nimmt sie dann nur noch. Was bis dahin nicht fertig
 * ist, baut loadLevel wie bisher im selben Bild zu Ende. Mit ?t= (Tests, KI-Tester) nicht: Dort zieht Math.random eine
 * feste Folge, die Reihenfolge der Züge bliebe so wie bisher.
 */
const levelPrep = { level: null, board: null, objects: null, proxies: null, steps: null };
function prepareLevel(index) {
  const level = LEVELS[index];
  if (FIXED_TIME !== null || !level || levelPrep.level === level) return;
  dropPreparedLevel();
  try {
    levelPrep.board = createBoard(level);
  } catch { return; } // ein fehlerhaftes Level meldet loadLevel
  levelPrep.level = level;
  levelPrep.objects = [];
  levelPrep.proxies = [];
  const steps = levelPrep.steps = buildElements(levelPrep.board, levelPrep.objects, levelPrep.proxies);
  sliced(steps, true, 'Level vorab').catch((e) => { if (levelPrep.steps === steps) dropPreparedLevel(); console.warn(`Level vorab: ${e.message}`); });
}
function dropPreparedLevel() {
  for (const [, obj] of levelPrep.objects ?? []) disposeTree(obj);
  levelPrep.steps?.return();
  Object.assign(levelPrep, { level: null, board: null, objects: null, proxies: null, steps: null });
}

/**
 * Baut ein Level auf; beamDelay = Sekunden, bis die Strahlen von den Quellen aus loswachsen, oder eine Funktion, die sie
 * aus dem neuen Brett rechnet (enterLevel).
 */
function loadLevel(index, beamDelay = 0) {
  game.levelIndex = index;
  // vorab gebaut (prepareLevel): den Rest jetzt; sonst alles jetzt
  const prep = levelPrep.level === LEVELS[index] ? { ...levelPrep } : null;
  if (prep) Object.assign(levelPrep, { level: null, board: null, objects: null, proxies: null, steps: null });
  else dropPreparedLevel();
  const board = prep?.board ?? createBoard(LEVELS[index]);
  const objects = prep?.objects ?? [], proxies = prep?.proxies ?? [];
  const steps = prep?.steps ?? buildElements(board, objects, proxies);
  arbeit.tue(prep ? 'Level: Rest aufbauen' : 'Level aufbauen', () => { for (let r = steps.next(); !r.done; r = steps.next()); });
  game.board = board;
  game.stats = { turns: 0, startedAt: null, lastTurnAt: null };
  // das alte Feld: aus der Szene, freigeben erst in den nächsten Bildern (sliced; es kostete das Bild des Abstiegs
  // auf dem gedrosselten Handy weitere 14 ms)
  const old = [...game.objects.values()];
  for (const obj of old) boardGroup.remove(obj);
  if (old.length) sliced((function* () { for (const obj of old) { disposeTree(obj); yield; } })(), false, 'Level freigeben');
  game.objects.clear();
  game.hitProxies = proxies;
  setHovered(null);
  clearTimeout(input.longPressTimer);
  if (input.pointer) input.pointer.el = input.pointer.fest = null;
  for (const [el, obj] of objects) {
    boardGroup.add(obj);
    game.objects.set(el.id, obj);
  }
  game.targets = [...game.objects.values()].filter(o => o.userData.element.type === 'target');
  cubeView.build(game.board);
  cameraRig.cube = game.board.dim === 3 ? game.board.size : 0;
  cameraRig.cubeHeight = game.board.dim === 3 ? game.board.height : 0;
  // Staub im ganzen Würfel, nicht nur knapp über der Platte (Teilchen liegen zwischen 0.12 und 0.84)
  beamView.dust.scale.y = cameraRig.cube ? cameraRig.cubeHeight * CELL / 0.84 : 1;
  markShadowsDirty();
  // Schonfrist für die adaptive Auflösung (neue Shader kompilieren beim ersten Frame)
  requestAnimationFrame(() => adaptiveResolution.hold()); // im nächsten Frame: beim ersten Aufruf noch nicht definiert
  beamView.reset(); // Strahlen des alten Felds nicht über dem neuen ausblenden
  recomputeBeams(false, typeof beamDelay === 'function' ? beamDelay(board) : beamDelay);
}

function recomputeBeams(instant = false, delay = 0) {
  sceneLoop.wake(); // Strahlen wachsen, Elemente drehen sich (auch hinter der Bühne fertig)
  // Ruhte die Schleife (geweckt, auch eben durch wake oben, aber noch kein Schritt seither: last null), steht
  // beamView.time noch beim letzten Schritt: Neue Strahlen wären sonst schon gewachsen, entfallene schon ausgeblendet
  // (Geburt und Tod zählen ab time). Darum erst wecken, dann prüfen.
  if (sceneLoop.started && sceneLoop.last === null && FIXED_TIME === null) beamView.time = sceneTime.at();
  game.result = traceBeams(game.board);
  beamView.update(game.result, instant, delay);
  // LICHT.abfluss: Was noch abfliesst, hält Kristall und Elemente am Leuchten, bis sein Ende sie verlässt (revealed)
  const nochDa = beamView.dyingEvents.filter(r => r.tempo !== undefined);
  // Ein Ziel leuchtet erst auf, wenn der letzte seiner Strahlen sichtbar angekommen ist.
  for (const el of game.board.elements) {
    if (el.type !== 'target') continue;
    const u = game.objects.get(el.id).userData;
    u.satisfied = game.result.satisfied.has(el.id);
    u.arrivals = beamView.eventRecords.filter(r => r.ev.kind === 'hit' && r.ev.target === el.id);
    abfliessende.set(u, nochDa.filter(r => r.ev.kind === 'hit' && r.ev.target === el.id));
    // Altes Licht hält den Kristall hell, löst aber nie: Gelöst (updateFlow, u.hit über 0,85, noch vor updateTargetGoals)
    // zählt erst mit der Ankunft des neuen
    if (LICHT.abfluss && game.result.solved && !u.arrivals.every(r => beamView.revealed(r, r.worldDist))) {
      u.hitGoal = 0;
      u.hit = Math.min(u.hit, 0.85);
    }
    // falsches Licht: eine Farbe, die das Ziel nicht enthält (0 = nichts Falsches). Eine erst halb fertige Mischung
    // (z. B. nur Rot auf Magenta) ist der richtige Weg und zählt nicht.
    const mix = game.result.hits.get(el.id) || 0;
    u.wrongMix = mix & ~el.color ? mix : 0;
  }
  // Prisma, Filter, Kombinator: welche Strahlen kommen an (für ihr Aufleuchten)
  for (const el of game.board.elements) {
    if (el.type !== 'prism' && el.type !== 'filter' && el.type !== 'combiner') continue;
    const u = game.objects.get(el.id).userData;
    // nur Ereignisse, bei denen Licht weitergeht (ein Prisma ohne Austritt bleibt dunkel)
    u.events = beamView.eventRecords.concat(nochDa).filter(r => r.ev.element === el.id && r.ev.kind !== 'absorb');
    if (el.type === 'combiner') u.mix = game.result.mixes.get(el.id) || 0;
  }
}

const abfliessende = new WeakMap(); // userData eines Kristalls -> Treffer, deren Licht noch abfliesst (recomputeBeams)
const einschlaege = new WeakMap(); // Modell eines Kristalls -> Zeit seines letzten Einschlags (beamView.time)
/**
 * Einschlag (LICHT.blitze): Der Kristall antwortet, wenn das richtige Licht sichtbar ankommt. Er federt mit einem Ring auf
 * dem Sockel (u.stoss, unter der Führung ohne Ring), Funken fliegen in Richtung des Strahls weiter, der ihn zuletzt
 * erreichte (ob sie dürfen, entscheidet sprueh).
 */
function einschlag(obj) {
  const u = obj.userData, jetzt = beamView.time;
  if (!einschlagFrei(einschlaege.get(obj), jetzt)) return;
  einschlaege.set(obj, jetzt);
  if (fuehrung.fuehrt(game.levelIndex)) u.stoss(1, { ring: false });
  else u.stoss(1);
  const letzter = u.arrivals.reduce((a, b) => (beamView.ankunft(b) > beamView.ankunft(a) ? b : a));
  if (letzter.dir) sprueh(letzter.pos.clone(), letzter.dir.clone(), u.element.color, EINSCHLAG.funken, 0);
}

function updateTargetGoals() {
  let lit = 0, total = 0;
  for (const obj of game.objects.values()) {
    const u = obj.userData;
    if (u.element.type !== 'target') continue;
    const arrived = u.arrivals.length > 0 && u.arrivals.every(r => beamView.revealed(r, r.worldDist));
    let seen = 0;
    for (const r of u.arrivals) if (beamView.revealed(r, r.worldDist)) seen |= r.ev.color;
    // Abfliessendes Licht (LICHT.abfluss; ohne tempo blendet es nur noch aus) hält den Zustand nur, es löst nichts aus; ab der Lösung nicht mehr, sonst
    // begänne die Feier vor dem letzten Treffer
    let alt = 0;
    for (const r of abfliessende.get(u) ?? []) if (r.tempo !== undefined && beamView.revealed(r, r.worldDist)) alt |= r.ev.color;
    if (alt && game.result.solved) alt = 0;
    seen |= alt;
    const goal = (u.satisfied && arrived) || (alt && u.hitGoal && seen === u.element.color) ? 1 : 0;
    if (goal && !u.hitGoal) { // sobald das Licht sichtbar ankommt
      audio.hit(u.element.color);
      haptik.treffer();
      if (LICHT.blitze) einschlag(obj);
    }
    u.hitGoal = goal;
    const falsch = u.wrongMix && arrived;
    u.wrongGoal = falsch || (alt && u.wrongGoal && seen & ~u.element.color) ? 1 : 0;
    if (falsch) u.wrongColor.copy(COLOR_RGB[u.wrongMix]); // erst wenn das Licht sichtbar ankommt
    // Farbring: je Strahl, sobald er sichtbar ankommt (ein schon liegender Bogen blendet nicht ab, während ein
    // weiterer Strahl noch wächst)
    for (const seg of u.ringSegs) seg.userData.arriveGoal = seen & seg.userData.primary ? 1 : 0;
    total++;
    lit += goal;
  }
  if (flow.state === 'play' || flow.state === 'in') ui.showGoal(lit, total);
}

/**
 * Schutz des Lösungsmoments (Schalter schutz, Entscheid des Nutzers vom 21.12.2026): gesperrt ab der Drehung, mit der die
 * Logik gelöst meldet, bis die Tafel «Gelöst» dieses Bretts steht; mit schutz=zu, solange das Level gelöst ist (bis
 * «Weiter» oder Neustart). Ein Zustand, keine Zeit, und ohne eigenen Speicher.
 */
const geschuetzt = () => !!SCHALTER.schutz && !!game.result?.solved
  && (SCHALTER.schutz === 'zu' || !(flow.solved && celebration.panelShown));

/**
 * Was das Feld mit einer Eingabe tut, mit el für dieses Element: 'frei' (Drehen, Weigerung), 'antwortet' (ein drehbares
 * zeigt nur den Druckzustand: im geschützten Lösungsmoment, und mit dem Schalter drehen im Aufbau, sobald es zu wachsen
 * begonnen hat) oder 'zu' (Levelwechsel, Geschichte). Ohne el: das Beste, was irgendein Element tut. Die eine Stelle für
 * diese Sperre; die der Führung (fuehrung.darf) gilt zusätzlich. Neustart, Menü und «Überspringen» fragen hier nicht.
 */
function eingabeStand(el) {
  if (flow.bedienbar(el)) return el && isRotatable(el) && geschuetzt() ? 'antwortet' : 'frei';
  if (flow.state !== 'in' || !drehteil('druck')) return 'zu';
  if (!el) return 'antwortet';
  return isRotatable(el) && game.objects.get(el.id)?.scale.x > 2e-3 ? 'antwortet' : 'zu'; // 1e-3: wächst noch nicht
}
/** Nimmt das Feld Eingaben an (Drehen, Weigerung), mit el für dieses Element? */
const eingabeFrei = (el) => eingabeStand(el) === 'frei';
/**
 * Bleibt ein gelöstes Level gelöst, wenn weitergedreht wird (updateFlow, Zweig «wieder verdreht»)? Mit schutz=frei: Tafel
 * und «Weiter» bleiben stehen.
 */
const loesungBleibt = () => SCHALTER.schutz === 'frei';

// Ohne Schalter drehen (und in Würfel-Leveln); mit Gewicht gilt DREHWERTE (src/drehwerte.js)
const ROTATE = {
  duration: 0.26,   // Sekunden
  beamDelay: 0.17,  // neuer Strahl wächst, wenn die Drehung fast fertig ist
};
const stoesse = []; // s bis zum Stoss des Geräts (Haptik), je Klick einer: u.einrasten ersetzt ein Folgeklick
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
/** Dreht das Brett mit Gewicht (drehKurve, Schalter drehen)? Würfel-Level drehen wie bisher. */
const mitFeder = () => drehteil('feder') && game.board.dim !== 3;

/**
 * Dreht ein Element um ±45°: die Logik sofort, das Modell weich (Easing). Mehrere schnelle
 * Klicks addieren sich zum Zielwinkel, ohne Sprung. Alle drei drehbaren Typen drehen bei +1
 * ihren Pivot um −π/4 (siehe orient: Spiegel/Kombinator −a, Prisma −π/2 − a).
 * Mit Gewicht (mitFeder) nach der Zeitleiste in .scratch/aussehen/spec.md: Ein Folgeklick übernimmt Winkel und
 * Geschwindigkeit der laufenden Drehung, so schwingt nur das Ende einer Folge über. zeiger: pointerType der Eingabe
 * (unter dem Finger läuft der Ring weiter aus). Ohne Angabe (__prismaDebug.loese, Proben) wie die Maus, und der Schutz des
 * Lösungsmoments gilt nicht: Er sperrt nur die Eingabe.
 */
function rotateElement(el, delta, zeiger = null) {
  if (!el || !isRotatable(el) || game.board.elements[el.id] !== el) return; // z. B. Element eines alten Levels
  if (!(zeiger ? eingabeFrei(el) : flow.bedienbar(el))) return; // während eines Levelwechsels nicht drehen
  const feder = mitFeder(), rast = feder ? DREHWERTE.einrasten : ROTATE.beamDelay; // rast: s bis zum Einrasten
  if (drehteil('ton')) audio.drehpaar(delta > 0, rast, fuehrung.fuehrt(game.levelIndex) ? DREHWERTE.dorf : 1);
  else audio.rotate();
  const now = performance.now();
  game.stats.turns++;
  game.stats.startedAt ??= now;
  game.stats.lastTurnAt = now;
  // Der Kombinator dreht seine Ausgangsrichtung, Spiegel und Prisma ihren Winkel
  if (el.type === 'combiner') el.dir = mod8(el.dir + delta);
  else el.rot = mod8(el.rot + delta);
  const u = game.objects.get(el.id).userData;
  const current = u.pivot.rotation.y;
  const goal = (u.rotation ? u.rotation.to : current) - delta * Math.PI / 4;
  // t: Anteil der Dauer (0 … 1), mit kurve Sekunden seit dem Klick
  const kurve = feder ? drehKurve(current, goal, {
    tempo: u.rotation?.kurve ? drehLage(u.rotation.kurve, u.rotation.t).tempo : 0,
    ueber: wenigerBewegung() ? 0 : SCHALTER.ueber * Math.PI / 180,
  }) : null;
  u.rotation = { from: current, to: goal, t: 0, kurve };
  if (drehteil('einrasten') && game.board.dim !== 3) u.einrasten = { in: rast, zeiger: zeiger ?? 'mouse' };
  if (drehteil('haptik')) stoesse.push(rast);
  sceneLoop.wake(); // auch ohne Eingabe (__prismaDebug.loese)
  const verzug = flow.strahlVerzug(); // dreht es schon im Aufbau: die Strahlen wachsen erst, wenn das Brett steht
  if (verzug > 0) beamView.reset();
  recomputeBeams(false, verzug > 0 ? verzug : rast);
  fuehrung.gedreht(el, delta);
}

/** Einrasten: der eine Lichtakzent einer Drehung (rasteEin), sobald das Drehteil zum ersten Mal im Ziel ist. */
function animateEinrasten(obj, dt) {
  const u = obj.userData, e = u.einrasten;
  e.in -= dt;
  if (e.in > 1e-9) return;
  u.einrasten = null;
  rasteEin(obj, e.zeiger, fuehrung.fuehrt(game.levelIndex) ? DREHWERTE.dorf : 1, dt, -e.in);
}

/** Weiche Drehungen fortschreiben (pro Frame), samt Einrasten und auslaufenden Ringen. */
function animateRotations(dt) {
  animateEingabe(dt);
  for (let i = stoesse.length - 1; i >= 0; i--) {
    if ((stoesse[i] -= dt) <= 1e-9) { stoesse.splice(i, 1); haptik.einrasten(); }
  }
  for (const obj of game.objects.values()) {
    const u = obj.userData;
    if (u.einrasten) animateEinrasten(obj, dt);
    if (!u.rotation) continue;
    const r = u.rotation;
    markShadowsDirty();
    if (r.kurve) {
      r.t += dt;
      u.pivot.rotation.y = drehLage(r.kurve, r.t).winkel;
      if (r.t >= r.kurve.ende) u.rotation = null;
      continue;
    }
    r.t = Math.min(1, r.t + dt / ROTATE.duration);
    u.pivot.rotation.y = r.from + (r.to - r.from) * easeOutCubic(r.t);
    if (r.t >= 1) u.rotation = null;
  }
}

/**
 * Weigerung (Ticket 02 von .scratch/tutorial-fuehrung/): Ein festes Element mit eckigem Sockel wackelt beim Antippen
 * kurz um die senkrechte Achse, sein roter Rand blitzt auf. Ohne Text, ohne Zug, Strahlen und Speicherstand bleiben,
 * wie sie sind. dauer in s, winkel in rad, schwingungen: ganze Hin-und-her-Bewegungen, blitz: Faktor der Helligkeit
 * des Rands auf dem Höhepunkt.
 * Schalter weigern (Ticket 04 von .scratch/aussehen/): wackeln schlägt weiter aus, ruetteln versetzt das Modell statt
 * dessen kurz seitlich (ruettelRichtung); in beiden dazu ein Schlag und unter dem Finger eine rote Welle am Boden, beides
 * nur mit dem Blitz und nicht unter der Führung. Der Blitz bleibt.
 */
const WEIGERN = { dauer: 0.42, winkel: 0.1, schwingungen: 2, blitz: 4 };
const weigernde = new Set(); // Modelle, die gerade wackeln (leer: keine Arbeit je Bild)

/** Rüstet ein festes Element mit Sockel mit einem Trefferzylinder aus (ohne Sockel: nichts, es reagiert nicht). */
function makeRefusing(obj) {
  let rand = null;
  obj.traverse((m) => { if (m.userData.sockelRand) rand = m; });
  if (!rand) return;
  const proxy = new THREE.Mesh(hitProxyGeometry, hitProxyMaterial);
  proxy.position.y = 0.375;
  proxy.userData.element = obj.userData.element;
  obj.add(proxy);
  game.hitProxies.push(proxy);
  obj.userData.sockelRand = rand;
}

/**
 * Das feste Element el weigert sich (erneut angetippt: von vorn). Unter der Sperre der Führung (fuehrung.darf) auch
 * ein drehbares: Es wackelt ebenso, ohne Blitz (sein runder Sockel hat keinen roten Rand). blitz false: Ein Kristall
 * antwortet mit seinem Rezept (rezept.js); er wackelt, weil er fest steht, aber der rote Rand hiesse «geht nicht».
 * zeiger: pointerType der Eingabe.
 */
function weigern(el, blitz = true, zeiger = 'mouse') {
  if (!el || (isRotatable(el) && fuehrung.darf(el)) || game.board.elements[el.id] !== el) return; // z. B. altes Level
  if (!eingabeFrei(el)) return;
  const obj = game.objects.get(el.id), u = obj?.userData;
  if (!u || (!u.sockelRand && !isRotatable(el))) return;
  fuehrung.angetippt(el); // ein Schritt kann auf die Weigerung warten (festes Element antippen)
  if (SCHALTER.weigern && blitz && !fuehrung.fuehrt(game.levelIndex)) {
    audio.weigern();
    haptik.weigerung();
    if (zeiger !== 'mouse') roteWelle(obj, FIXED_EDGE.color);
  }
  if (u.weigern) { u.weigern.t = 0; return; }
  // eigenes Material nur für die Dauer: das geteilte (edgeMat) liesse alle Sockel aufblitzen
  const mat = (blitz && u.sockelRand?.material.clone()) || null;
  if (mat) u.sockelRand.material = mat;
  u.weigern = { t: 0, mat, rotY: obj.rotation.y, x: obj.position.x, z: obj.position.z };
  if (SCHALTER.weigern) {
    const ruhig = wenigerBewegung(), ruettelt = SCHALTER.weigern === 'ruetteln';
    u.weigern.winkel = ruhig || ruettelt ? 0 : DREHWERTE.wackelnWinkel;
    u.weigern.richtung = !ruhig && ruettelt ? ruettelRichtung(el) : null;
  }
  weigernde.add(obj);
  sceneLoop.wake();
}

/** Wohin el rüttelt, [x, z]: die Lampe längs ihres Strahls (er verdeckt den Versatz), alles andere quer zum Blick. */
function ruettelRichtung(el) {
  if (el.type === 'source') return [Math.cos(el.dir * Math.PI / 4), Math.sin(el.dir * Math.PI / 4)];
  const [x, , z] = camera.matrixWorld.elements, l = Math.hypot(x, z); // rechts im Bild
  return [x / l, z / l];
}

/** Wackeln und Blitz fortschreiben (pro Frame, nur solange eines wackelt). */
function animateWeigern(dt) {
  for (const obj of weigernde) {
    const u = obj.userData, w = u.weigern;
    w.t = Math.min(1, w.t + dt / WEIGERN.dauer);
    obj.rotation.y = w.rotY + (w.winkel ?? WEIGERN.winkel) * Math.sin(2 * Math.PI * WEIGERN.schwingungen * w.t) * (1 - w.t);
    if (w.richtung) {
      const weg = ruettelWeg(w.t * WEIGERN.dauer);
      obj.position.x = w.x + w.richtung[0] * weg;
      obj.position.z = w.z + w.richtung[1] * weg;
    }
    // Blitz: schnell hell (Höhepunkt bei einem Viertel), langsam zurück
    w.mat?.color.copy(FIXED_EDGE.color).multiplyScalar(1 + WEIGERN.blitz * Math.sin(Math.PI * Math.sqrt(w.t)));
    markShadowsDirty();
    if (w.t >= 1 || !obj.parent) { // fertig oder das Level ist gewechselt
      obj.rotation.y = w.rotY;
      if (w.richtung) { obj.position.x = w.x; obj.position.z = w.z; }
      if (w.mat) { u.sockelRand.material = fixedBase().edgeMat; w.mat.dispose(); }
      u.weigern = null;
      weigernde.delete(obj);
    }
  }
}

// Testschnittstelle: Diese Namen lesen Proben als globale Namen (src/seite/testschnittstelle.ts)
alsGlobal({
  animateWeigern: () => animateWeigern, game: () => game, loadLevel: () => loadLevel,
  rotateElement: () => rotateElement, weigernde: () => weigernde,
});

export {
  animateRotations, animateWeigern, boardGroup, CUBE, cubeView, eingabeFrei, eingabeStand, game, loadLevel, loesungBleibt,
  prepareLevel, recomputeBeams, rotateElement, SHARED_MATERIALS, updateTargetGoals, weigern, weigernde,
};
