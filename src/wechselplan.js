// Zeitplan des Levelwechsels: reine Rechnung ohne Szene und Dokument (tests/wechselplan.test.mjs). Beim Abbau versinken
// die Elemente eines Bretts als Diagonale, beim Aufbau wachsen sie in Rollen: zuerst die Lampen, zuletzt die Kristalle.
// Zeiten in Sekunden ab dem Beginn des Abschnitts, Anteile 0 … 1.
import { isRotatable } from './logik.js';

/**
 * Dauer je Element, Versatz je Diagonalschritt (x + z) und je Gruppe. anlauf: Anteil des Abbaus, in dem das
 * Element auf das anlaufGroesse-Fache wächst, bevor es versinkt (40 ms, in der Dauer enthalten).
 */
const WECHSEL = { abbau: 0.25, wachsen: 0.45, diagonale: 0.018, gruppe: 0.06, anlauf: 0.16, anlaufGroesse: 1.04 };
/**
 * Naht zwischen zwei Brettern (?w3=naht): In keinem Bild ist das Brett leer. Der Abbau endet, sobald das letzte Element kleiner
 * als klein ist, und der Aufbau, der im selben Bild folgt, beginnt mit vorsprung s: Die erste Lampe steht schon bei gut
 * einem Viertel.
 */
const NAHT = { klein: 0.1, vorsprung: 0.03 };
/** Rollen im Aufbau, der Reihe nach. Eine Rolle, die auf dem Brett fehlt, belegt keinen Platz. */
const ROLLEN = [['source', 'blocker'], ['mirror'], ['prism'], ['filter'], ['combiner'], ['target']];
/** Am Scheitel des Wachsens ist ein Element hoch und schmal; der Stein eines Kristalls fällt aus fall (Welteinheiten). */
const FORM = { hoch: 1.12, schmal: 0.94, fall: 0.4, fallAb: 0.25 };

/**
 * Plan über die Elemente eines Bretts: verzug (Element → Beginn), steht (Element → Ende), dauer (alles fertig), spielbar
 * (alle drehbaren fertig; ohne drehbare wie dauer) und erstes (das erste fertig). platz: Platz der Rolle je Element.
 * Der früheste Beginn ist 0, auch wenn die vordere Ecke leer ist: Die Antwort kommt immer im ersten Bild.
 */
function plan(elemente, dauerJe, platz = () => 0) {
  const roh = elemente.map((el) => (el.x + el.z) * WECHSEL.diagonale + platz(el) * WECHSEL.gruppe);
  const frueh = roh.length ? Math.min(...roh) : 0;
  const verzug = new Map(elemente.map((el, i) => [el, roh[i] - frueh]));
  const steht = new Map(elemente.map((el) => [el, verzug.get(el) + dauerJe]));
  const ende = (liste) => Math.max(0, ...liste.map((el) => steht.get(el)));
  const drehbar = elemente.filter(isRotatable), dauer = ende(elemente);
  return { je: dauerJe, verzug, steht, dauer, spielbar: drehbar.length ? ende(drehbar) : dauer,
    erstes: elemente.length ? dauerJe : 0 };
}
/** naht: { anlauf } endet schon mit dem letzten Rest (NAHT.klein; anlauf wie bei versinken), sonst mit dem letzten Element. */
function abbauplan(elemente, naht = null) {
  const p = plan(elemente, WECHSEL.abbau);
  if (naht && elemente.length) p.dauer -= (1 - versunkenAb(NAHT.klein, naht.anlauf)) * p.je;
  return p;
}
function aufbauplan(elemente) {
  const da = ROLLEN.filter((arten) => elemente.some((el) => arten.includes(el.type)));
  // eine unbekannte Art kommt mit der ersten Rolle
  return plan(elemente, WECHSEL.wachsen, (el) => Math.max(0, da.findIndex((arten) => arten.includes(el.type))));
}

/**
 * Verzug eines Elements im Aufbau, wenn das Licht auf dem Brett landet (?w3=landung): von der Mitte nach aussen, je
 * Zelle Abstand 0,05 s, in den Ecken 0,21 s (sonst dort höchstens 0,42 s, als Diagonale). size: Zellen je Seite.
 */
const vonDerMitte = (el, size = 7) => Math.hypot(el.x - (size - 1) / 2, el.z - (size - 1) / 2) * 0.05;

/** Kurve des Wachsens: schiesst über 1 hinaus und kommt zurück; ihr Scheitel liegt bei SCHEITEL. */
const UEBER = 1.6;
const easeOutBack = (x) => 1 + (UEBER + 1) * Math.pow(x - 1, 3) + UEBER * Math.pow(x - 1, 2);
const SCHEITEL = 1 - 2 * UEBER / (3 * (UEBER + 1));

/** Grösse beim Versinken zum Anteil k: kurz grösser, dann hinunter; ohne anlauf («weniger Bewegung») gleich hinunter. */
function versinken(k, anlauf = true) {
  if (!anlauf) return 1 - Math.pow(k, 1.5);
  const a = WECHSEL.anlauf, g = WECHSEL.anlaufGroesse;
  if (k < a) return 1 + (g - 1) * Math.sin(k / a * Math.PI / 2);
  return g * (1 - Math.pow((k - a) / (1 - a), 2));
}
/** Anteil k, ab dem ein Element beim Versinken kleiner als rest ist (Umkehrung von versinken nach dem Anlauf). */
function versunkenAb(rest, anlauf = true) {
  if (!anlauf) return Math.pow(1 - rest, 1 / 1.5);
  return WECHSEL.anlauf + (1 - WECHSEL.anlauf) * Math.sqrt(1 - rest / WECHSEL.anlaufGroesse);
}
/** Stauchen und Strecken zum Anteil k des Wachsens: Faktoren { hoch, breit }, am Scheitel am grössten, am Ende genau 1. */
function strecken(k) {
  const halb = 1 - SCHEITEL, x = (k - SCHEITEL) / halb;
  const s = k < 1 && Math.abs(x) < 1 ? Math.cos(x * Math.PI / 2) ** 2 : 0;
  return { hoch: 1 + (FORM.hoch - 1) * s, breit: 1 + (FORM.schmal - 1) * s };
}
/** Höhe des Steins über seiner Schwebe zum Anteil k des Wachsens: fällt weich in die Schwebe, am Ende genau 0. */
function fallhoehe(k) {
  if (k >= 1) return 0;
  const q = Math.max(0, (k - FORM.fallAb) / (1 - FORM.fallAb));
  return FORM.fall * (1 - q * q * (3 - 2 * q));
}

export { abbauplan, aufbauplan, easeOutBack, fallhoehe, NAHT, ROLLEN, SCHEITEL, strecken, versinken, versunkenAb, vonDerMitte, WECHSEL };
