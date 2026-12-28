// Die Drehung als geschlossene Kurve über die Zeit und der Takt ihrer Lichtakzente: reine Rechnung ohne Szene und Dokument
// (tests/drehkurve.test.mjs). Weil jede Lage allein aus der Zeit folgt, stimmt sie auch bei Schritten von 50 ms, und am
// Ende steht sie genau auf dem Ziel.
import { DREHWERTE as W } from './drehwerte.js';

/**
 * Eine Drehung von from nach to (rad). tempo: Geschwindigkeit am Anfang (rad/s, aus einer unterbrochenen Drehung),
 * ueber: Überschwingen in rad, ein fester Betrag für jeden Weg (nur bei winzigen Wegen, etwa hin und gleich zurück,
 * höchstens der halbe Weg). 0 («weniger Bewegung»): ohne Scheitel, sie bleibt beim ersten Durchgang stehen.
 */
function drehKurve(from, to, { tempo = 0, ueber = 0 } = {}) {
  const weg = to - from;
  const h = Math.sign(weg) * Math.min(ueber, Math.abs(weg) / 2);
  // im Ziel gerade so schnell, dass sie gleichmässig gebremst im Scheitel steht
  return { from, to, tempo, h, tempoZiel: 2 * h / (W.scheitel - W.einrasten), ende: h ? W.ruhe : W.einrasten };
}

/** Lage und Geschwindigkeit der Drehung k zur Zeit t (s seit dem Klick): { winkel, tempo }. */
function drehLage(k, t) {
  if (t >= k.ende) return { winkel: k.to, tempo: 0 };
  if (t < W.einrasten) { // zum Ziel: Kurve dritten Grades mit den Geschwindigkeiten an beiden Enden
    const T = W.einrasten, s = Math.max(0, t) / T, weg = k.to - k.from, a = k.tempo * T, b = k.tempoZiel * T;
    return {
      winkel: k.from + weg * s * s * (3 - 2 * s) + a * s * (1 - s) * (1 - s) - b * s * s * (1 - s),
      tempo: (weg * 6 * s * (1 - s) + a * (1 - s) * (1 - 3 * s) + b * s * (3 * s - 2)) / T,
    };
  }
  if (t < W.scheitel) {
    const T = W.scheitel - W.einrasten, r = 1 - (t - W.einrasten) / T;
    return { winkel: k.to + k.h * (1 - r * r), tempo: k.h * 2 * r / T };
  }
  // zurück: gleich los, dann immer sanfter
  const T = W.ruhe - W.scheitel, s = (t - W.scheitel) / T, r = 1 - s;
  return { winkel: k.to + k.h * r * r * r * (1 + 3 * s), tempo: -k.h * 12 * s * r * r / T };
}

/** Helligkeit eines Ringblitzes zur Zeit t seit seinem Beginn, 0 … 1: gleich ganz hell, am Ende weich auf 0. */
function blitzHelle(t) {
  if (t < 0 || t >= W.blitzDauer) return 0;
  const s = Math.max(0, (t / W.blitzDauer - W.blitzVoll) / (1 - W.blitzVoll));
  return 1 - s * s * (3 - 2 * s);
}

/** Stärke eines deckenden Rings zur Zeit t, 0 … 1: form.voll Sekunden ganz, dann weich auf 0 bei form.dauer. */
function ringHelle(t, { voll = 0, dauer }) {
  const s = Math.min(1, Math.max(0, (t - voll) / (dauer - voll)));
  return 1 - s * s * (3 - 2 * s);
}

/**
 * Ein auslaufender Ring, dessen Schein nicht über die Kante hinausgeht: form mit höchstens so grossem bis. abstand: von
 * der Mitte bis zur Kante; W.ringRand: Halbmesser des Rings durch den seines Scheins. Ein wenig läuft er immer aus.
 */
function ringBisKante(form, abstand) {
  return { ...form, bis: Math.min(form.bis, Math.max(form.von + W.ringMindest, abstand * W.ringRand)) };
}

/** Grösse des Elements beim Einrasten, t Sekunden danach: gleich W.stoss, stossVoll lang, dann weich auf genau 1. */
function stossGroesse(t) {
  return 1 + (W.stoss - 1) * ringHelle(t, { voll: W.stossVoll, dauer: W.stossVoll + W.stossZurueck });
}

/**
 * Takt der Lichtakzente des Einrastens je Element: höchstens einer alle folgeAbstand Sekunden, aber der letzte einer Folge
 * geht nicht verloren. seit: s seit dem letzten Akzent, wartet: der unterdrückte, der noch nachkommt (höchstens einer).
 */
const akzentTakt = () => ({ seit: Infinity, wartet: null });
/** Es rastet ein: der Akzent, wenn er jetzt gilt, sonst null (er wartet und ersetzt einen, der schon wartet). */
function akzentRast(takt, akzent) {
  const jetzt = takt.seit >= W.folgeAbstand;
  takt.wartet = jetzt ? null : akzent;
  if (jetzt) takt.seit = 0;
  return jetzt ? akzent : null;
}
/**
 * dt Sekunden weiter: der wartende Akzent, sobald der Abstand um ist, sonst null. dreht: Das nächste Einrasten steht schon
 * an; dann wartet er darauf (es ersetzt ihn), statt mitten in der Drehung zu blitzen.
 */
function akzentWeiter(takt, dt, dreht) {
  takt.seit += dt;
  if (!takt.wartet || dreht || takt.seit < W.folgeAbstand - 1e-9) return null;
  const akzent = takt.wartet;
  takt.wartet = null;
  takt.seit = 0;
  return akzent;
}

export { akzentRast, akzentTakt, akzentWeiter, blitzHelle, drehKurve, drehLage, ringBisKante, ringHelle, stossGroesse };
