// Zeitplan des Levelwechsels: reine Rechnung ohne Szene und Dokument (tests/wechselplan.test.mjs). Beim Abbau versinken
// die Elemente eines Bretts als Diagonale, beim Aufbau wachsen sie in Rollen: zuerst die Lampen, zuletzt die Kristalle.
// Zeiten in Sekunden ab dem Beginn des Abschnitts, Anteile 0 … 1.
import { isRotatable } from './logik.js';

/** Werte bis Welle 1, noch der Standard (levelfluss.js, FLOW): eine Diagonale ohne Rollen. */
const WECHSEL_ALT = { abbau: 0.4, wachsen: 0.6, diagonale: 0.035, gruppe: 0 };
/**
 * Werte mit ?wechsel=…: Dauer je Element, Versatz je Diagonalschritt (x + z) und je Gruppe. anlauf: Anteil des Abbaus,
 * in dem das Element auf das anlaufGroesse-Fache wächst, bevor es versinkt (40 ms, in der Dauer enthalten).
 */
const WECHSEL = { abbau: 0.25, wachsen: 0.45, diagonale: 0.018, gruppe: 0.06, anlauf: 0.16, anlaufGroesse: 1.04 };
/** Rollen im Aufbau, der Reihe nach. Eine Rolle, die auf dem Brett fehlt, belegt keinen Platz. */
const ROLLEN = [['source', 'blocker'], ['mirror'], ['prism'], ['filter'], ['combiner'], ['target']];
/** Stufe «voll»: am Scheitel des Wachsens hoch und schmal; der Stein eines Kristalls fällt aus fall (Welteinheiten). */
const VOLL = { hoch: 1.12, schmal: 0.94, fall: 0.4, fallAb: 0.25 };

/**
 * Plan über die Elemente eines Bretts: verzug (Element → Beginn), steht (Element → Ende), dauer (alles fertig), spielbar
 * (alle drehbaren fertig; ohne drehbare wie dauer) und erstes (das erste fertig). platz: Platz der Rolle je Element.
 * Der früheste Beginn ist 0, auch wenn die vordere Ecke leer ist: Die Antwort kommt immer im ersten Bild.
 */
function plan(elemente, dauerJe, werte, platz = () => 0) {
  const roh = elemente.map((el) => (el.x + el.z) * werte.diagonale + platz(el) * werte.gruppe);
  const frueh = roh.length ? Math.min(...roh) : 0;
  const verzug = new Map(elemente.map((el, i) => [el, roh[i] - frueh]));
  const steht = new Map(elemente.map((el) => [el, verzug.get(el) + dauerJe]));
  const ende = (liste) => Math.max(0, ...liste.map((el) => steht.get(el)));
  const drehbar = elemente.filter(isRotatable), dauer = ende(elemente);
  return { je: dauerJe, verzug, steht, dauer, spielbar: drehbar.length ? ende(drehbar) : dauer,
    erstes: elemente.length ? dauerJe : 0 };
}
const abbauplan = (elemente, werte = WECHSEL) => plan(elemente, werte.abbau, werte);
function aufbauplan(elemente, werte = WECHSEL) {
  const da = ROLLEN.filter((arten) => elemente.some((el) => arten.includes(el.type)));
  // eine unbekannte Art kommt mit der ersten Rolle
  return plan(elemente, werte.wachsen, werte, (el) => Math.max(0, da.findIndex((arten) => arten.includes(el.type))));
}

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
/** Stauchen und Strecken zum Anteil k des Wachsens: Faktoren { hoch, breit }, am Scheitel am grössten, am Ende genau 1. */
function strecken(k) {
  const halb = 1 - SCHEITEL, x = (k - SCHEITEL) / halb;
  const s = k < 1 && Math.abs(x) < 1 ? Math.cos(x * Math.PI / 2) ** 2 : 0;
  return { hoch: 1 + (VOLL.hoch - 1) * s, breit: 1 + (VOLL.schmal - 1) * s };
}
/** Höhe des Steins über seiner Schwebe zum Anteil k des Wachsens: fällt weich in die Schwebe, am Ende genau 0. */
function fallhoehe(k) {
  if (k >= 1) return 0;
  const q = Math.max(0, (k - VOLL.fallAb) / (1 - VOLL.fallAb));
  return VOLL.fall * (1 - q * q * (3 - 2 * q));
}

export {
  abbauplan, aufbauplan, easeOutBack, fallhoehe, ROLLEN, SCHEITEL, strecken, versinken, VOLL, WECHSEL, WECHSEL_ALT,
};
