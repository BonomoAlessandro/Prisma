// Klänge der Welle 3 als reine Werte (Ticket 22 von .scratch/aussehen/, Schalter ?w3=toene): der Stoffklang der Lichtwelle
// je Welt und die Töne des Levelwechsels. Ohne Dokument und ohne AudioContext (tests/klangwerte.test.mjs); die Knoten
// baut src/seite/ton.js. Alle tragenden Anteile liegen über 400 Hz (der Lautsprecher eines Handys gibt darunter kaum
// etwas wieder), alles Gestimmte in A-Dur wie die Töne der Ziele.
import { mulberry32 } from './zufall.js';
import { ROLLEN, SCHEITEL } from './wechselplan.js';

// Glockentöne der Sterne 1–6 des Kleinen Wagens (audio.stern, Ticket 05 von .scratch/kleiner-wagen/): A4 … A5 in der
// Pentatonik der Zieltöne, Stern 1 der tiefste; über dem Akkord der Strahlen, unter dem Glitzern
const STERN_HZ = [440, 493.88, 554.37, 659.26, 739.99, 880];

/** Puffer mit weissem Rauschen: so lang (s), mit diesem Samen. */
const RAUSCHEN = { dauer: 2, samen: 22 };
function rauschwerte(rate) {
  const rand = mulberry32(RAUSCHEN.samen), werte = new Float32Array(Math.floor(rate * RAUSCHEN.dauer));
  for (let i = 0; i < werte.length; i++) werte[i] = rand() * 2 - 1;
  return werte;
}

/**
 * Anteil der Leistung weissen Rauschens, den eine Filterkette durchlässt. filter: [{ art, hz: [[Zeit, Hz], …], guete }];
 * eine wandernde Mitte zählt mit ihrem geometrischen Mittel. Bandpass (Scheitel 0 dB, wie im BiquadFilterNode):
 * alpha / (1 + alpha) mit alpha = sin(w) / (2 · Güte), genau. Hochpass: alles über seiner Grenze.
 */
function durchlass(filter, rate) {
  let anteil = 1;
  for (const f of filter) {
    const hz = Math.exp(f.hz.reduce((s, [, x]) => s + Math.log(x), 0) / f.hz.length);
    const alpha = Math.sin(2 * Math.PI * hz / rate) / (2 * f.guete);
    anteil *= f.art === 'bandpass' ? alpha / (1 + alpha) : 1 - hz / (rate / 2);
  }
  return anteil;
}
/**
 * Faktor, mit dem gefiltertes Rauschen so stark ist wie ein Sinus der Amplitude 1 (gleicher Effektivwert: Rauschen
 * zwischen −1 und 1 hat 1/3 Leistung, der Sinus 1/2). So heissen die Pegel hier dasselbe wie gain bei audio._bell; ohne
 * den Ausgleich wäre ein Hauch durch ein schmales Band nur ein Fünftel so stark wie ein Ton mit derselben Zahl.
 */
const rauschAusgleich = (filter, rate) => Math.sqrt(1.5 / durchlass(filter, rate));

/** Hüllkurve aus einzelnen Schlägen [Beginn, Anteil], je mit Einsatz ein und Ende aus (s nach dem Beginn). */
const schlaege = (liste, ein, aus) => liste.flatMap(([t, a]) => [[t, 0], [t + ein, a], [t + aus, 0]]);

/** Klicks der Glut: n, am Anfang dichter und kräftiger, der letzte bei ende; Lage, Stärke und Band aus festem Zufall. */
function klicks(n, ende, [von, bis], samen) {
  const rand = mulberry32(samen);
  const liste = Array.from({ length: n }, (_, i) => ({ t: (i + 0.7 * rand()) ** 1.5,
    anteil: (1 - 0.5 * i / (n - 1)) * (0.7 + 0.3 * rand()), hz: von * (bis / von) ** rand() }));
  return liste.map((k) => ({ ...k, t: k.t * ende / liste.at(-1).t }));
}
const GLUT = klicks(10, 1.25, [1800, 3500], 4);

/** Sternenstaub: sieben Glöckchen im Abstand 0,1 s auf drei Stimmen reihum; das letzte klingt aus. */
const STAUB = [5, 3, 4, 2, 3, 1, 0].map((i, k) => ({ t: k * 0.1, hz: STERN_HZ[i] * 4 }));
const staubStimme = (s) => {
  const toene = STAUB.filter((_, k) => k % 3 === s);
  return { hz: toene.map(({ t, hz }) => [t, hz]), stufen: true, pegel: 0.008,
    verlauf: toene.flatMap(({ t }) => [[t, 0], [t + 0.004, 1], [t === STAUB.at(-1).t ? 1.5 : t + 0.29, 0]]) };
};

/**
 * Stoffklänge der Lichtwelle, je Himmel (skyTheme) einer; Beginn mit dem Akkord. hall: Anteil über den Hall. Jede Schicht:
 * mit filter Rauschen (ein bis zwei Filter in Reihe), sonst ein Sinus; hz: [[Zeit, Hz], …], dazwischen gleitend oder mit
 * stufen springend; pegel: Amplitude eines gleich starken Sinus (rauschAusgleich); verlauf: [[Zeit, Anteil am Pegel], …],
 * steigend gerade, fallend wie ein Ausklang, 0 heisst still (LEISE). Der Ring läuft in den ersten 0,75 s über das Brett.
 */
const LEISE = 0.003; // −50 dB
const KLAENGE = {
  // ein Hauch geht durchs Laub
  'klang-wald': { himmel: 'forest', hall: 0.3, schichten: [
    { filter: [{ art: 'bandpass', hz: [[0, 600], [0.7, 1600]], guete: 1.2 }], pegel: 0.03,
      verlauf: [[0, 0], [0.06, 1], [0.7, 0.7], [1.4, 0]] }] },
  // eine kleine Welle läuft aus
  'klang-meer': { himmel: 'beach', hall: 0.3, schichten: [
    { filter: [{ art: 'bandpass', hz: [[0, 2400], [1, 700]], guete: 0.8 }], pegel: 0.035,
      verlauf: [[0, 0], [0.15, 1], [1, 0.5], [1.8, 0]] }] },
  // Sand rieselt: sechs Schübe, dazwischen nie ganz still, dann verrieselt es
  'klang-wueste': { himmel: 'desert', hall: 0.2, schichten: [
    { filter: [{ art: 'highpass', hz: [[0, 2500]], guete: 0.7 }], pegel: 0.025,
      verlauf: [[0, 0], ...[1, 0.85, 0.72, 0.6, 0.5, 0.42].flatMap((a, i) => [[i * 0.11 + 0.012, a], [i * 0.11 + 0.09, a * 0.12]]), [1.8, 0]] }] },
  // Glut knistert auf Stein: zehn Klicks und ein Schlag
  'klang-vulkan': { himmel: 'volcano', hall: 0.25, schichten: [
    { filter: [{ art: 'bandpass', hz: GLUT.map(({ t, hz }) => [t, hz]), stufen: true, guete: 2.5 }], pegel: 0.03,
      verlauf: schlaege(GLUT.map(({ t, anteil }) => [t, anteil]), 0.001, 0.008) },
    { filter: [{ art: 'bandpass', hz: [[0, 450]], guete: 3 }, { art: 'highpass', hz: [[0, 400]], guete: 0.7 }], pegel: 0.03,
      verlauf: [[0, 0], [0.004, 1], [0.12, 0]] }] },
  // der Stein singt: Grundton und Quinte, darüber ein Hauch
  'klang-planeten': { himmel: 'solar', hall: 0.6, schichten: [
    ...[[880, 0.02], [1318.5, 0.012]].map(([hz, pegel]) => ({ hz: [[0, hz]], pegel, verlauf: [[0, 0], [0.2, 1], [0.75, 0.6], [2, 0]] })),
    { filter: [{ art: 'bandpass', hz: [[0, 4000]], guete: 3 }], pegel: 0.004, verlauf: [[0, 0], [0.2, 1], [0.75, 0.6], [2, 0]] }] },
  // Sternenstaub
  'klang-sterne': { himmel: 'milky', hall: 0.7, schichten: [0, 1, 2].map(staubStimme) },
  // Holz antwortet: drei gedämpfte Schläge, der letzte verhallt im Holz
  'klang-dorf': { himmel: 'village', hall: 0.2, schichten: [
    { filter: [{ art: 'bandpass', hz: [[0, 850]], guete: 1.4 }], pegel: 0.03, verlauf: schlaege([[0, 1], [0.18, 0.9], [0.36, 0.8]], 0.002, 0.04) },
    { hz: [[0, STERN_HZ[0]], [0.18, STERN_HZ[2]], [0.36, STERN_HZ[3]]], stufen: true, pegel: 0.03,
      verlauf: [...schlaege([[0, 1], [0.18, 0.9]], 0.003, 0.12), [0.36, 0], [0.363, 0.8], [0.48, 0.08], [1.7, 0]] }] },
};
const STOFF_JE_HIMMEL = Object.fromEntries(Object.entries(KLAENGE).map(([name, k]) => [k.himmel, name]));

/**
 * Töne des Levelwechsels. abbau: absteigend nach dem Tipp auf «Weiter», [Zeit s, Hz]; hoch eine Oktave über dem
 * Tastenton (E5), der bei 0 s bleibt, tief in seiner Lage und darum ohne den ersten Ton. ticks: je Rolle im Aufbau einer.
 */
const WECHSELTON = {
  abbau: { hoch: [[0.06, STERN_HZ[3] * 2], [0.16, STERN_HZ[2] * 2], [0.26, STERN_HZ[0] * 2]], tief: [[0.12, STERN_HZ[2]], [0.24, STERN_HZ[0]]],
    glocke: { gain: 0.012, attack: 0.002, decay: 0.14, wet: 0.4 } },
  ticks: { hz: STERN_HZ.map((hz) => hz * 2), pegel: 0.012, kristall: 0.016, abstand: 0.04,
    glocke: { attack: 0.002, decay: 0.085, wet: 0.3 },
    trocken: { pegel: 0.014, filter: [{ art: 'bandpass', hz: [[0, 3000]], guete: 4 }], verlauf: [[0, 0], [0.001, 1], [0.006, 0]] } },
};
const KRISTALL = ROLLEN.length - 1;

/**
 * Ticks zu einem Aufbau (plan: aufbauplan aus src/wechselplan.js): je Rolle auf dem Brett einer, sobald ihr erstes Element
 * am Scheitel des Wachsens ist (moment, s ab Beginn des Aufbaus), nach der Zeit geordnet. Wegen der Diagonale kommt
 * eine spätere Rolle manchmal vor einer früheren; die Tonhöhen der vorhandenen Rollen steigen darum mit der Zeit und
 * hängen nicht an der Rolle. Zwei Ticks liegen mindestens abstand auseinander: zeit rückt nach hinten, nie vor moment.
 */
function tickzeiten(plan) {
  const { hz, pegel, kristall, abstand } = WECHSELTON.ticks, da = [];
  ROLLEN.forEach((arten, rolle) => {
    const ab = [...plan.verzug].filter(([el]) => arten.includes(el.type)).map(([, verzug]) => verzug);
    if (ab.length) da.push({ rolle, moment: Math.min(...ab) + SCHEITEL * plan.je });
  });
  const hoehen = da.map(({ rolle }) => hz[rolle]);
  let frei = 0;
  return da.sort((a, b) => a.moment - b.moment || a.rolle - b.rolle).map(({ rolle, moment }, i) => {
    const zeit = Math.max(moment, frei);
    frei = zeit + abstand;
    return { rolle, moment, zeit, hz: hoehen[i], pegel: rolle === KRISTALL ? kristall : pegel };
  });
}

/** Die Namen in ?w3=, deren Klang aus diesen Werten entsteht (nein-schlag und landeton sind Töne von audio) */
const KLANGNAMEN = [...Object.keys(KLAENGE), 'ticks', 'ticks-trocken', 'abbautoene', 'abbautoene-tief'];
/** Braucht der Klang name (wie in ?w3=) den Puffer mit Rauschen? */
const brauchtRauschen = (name) => name === 'ticks-trocken' || !!KLAENGE[name]?.schichten.some((s) => s.filter);

export {
  brauchtRauschen, durchlass, KLAENGE, KLANGNAMEN, LEISE, RAUSCHEN, rauschAusgleich, rauschwerte, STERN_HZ, STOFF_JE_HIMMEL,
  tickzeiten, WECHSELTON,
};
