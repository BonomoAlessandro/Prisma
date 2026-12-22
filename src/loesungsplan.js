// Zeitplan des Lösungsmoments (?loesung=neu): reine Rechnung ohne Szene und Dokument (tests/loesungsplan.test.mjs). Was
// der Feier gehört: Antworten der Kristalle mit Tönen und Funken, Akkord, Tafel. Den Lichtstoss selbst rechnet
// src/strahlzeit.js. Zeiten in Sekunden ab T (der letzte Strahl erreicht den letzten Kristall).
import { stossAnkunft, stossTempo } from './strahlzeit.js';

const LOESUNG = {
  einatmen: 0.25,      // so lange sinken Strahlen und Bloom, dann startet der Lichtstoss
  strahlen: 0.7,       // Helligkeit der Strahlen am Ende des Einatmens
  bloom: 0.85,         // Bloom-Stärke am Ende des Einatmens, Anteil
  antwortBis: 0.65,    // später antwortet kein Kristall, und kein Ton beginnt mehr
  tonAbstand: 0.08,    // zwischen zwei Tönen mindestens
  akkordPause: 0.12,   // nach der letzten Antwort bis zum Akkord
  bloomStoss: 0.65,    // Bloom-Stärke steigt beim Akkord um diesen Faktor
  bloomRadius: 0.85,   // … und ihr Radius auf diesen Wert
  bloomRadiusZeit: 0.9, // … und in dieser Zeit weich zurück
  tafelNach: 0.9,      // nach dem Akkord bis «Gelöst»
  funken: 30,          // je Kristall höchstens
  funkenGesamt: 90,
  ruhe: 2.4,           // danach lebt kein Funke mehr
};

/**
 * wege: je Kristall die Weglänge bis zu ihm (Welteinheiten), laengsterWeg: der längste aller Strahlen. Zurück: tempo des
 * Lichtstosses, antworten nach der Zeit geordnet ({ kristall: Platz in wege, zeit, ton: Beginn oder null, funken }),
 * akkord und tafel. Kommen Ankünfte zu dicht, rückt der spätere Ton nach; was nicht mehr passt, entfällt (der Akkord
 * enthält seine Farbe). ruhig («weniger Bewegung»): kein Stoss (tempo 0), alle antworten nach dem Einatmen zugleich, ohne
 * Funken, die Tafel kommt mit dem Akkord.
 */
function loesungsplan(wege, laengsterWeg, { ruhig = false } = {}) {
  const L = LOESUNG, tempo = ruhig ? 0 : stossTempo(laengsterWeg);
  const funken = ruhig ? 0 : Math.min(L.funken, Math.floor(L.funkenGesamt / Math.max(1, wege.length)));
  const antworten = wege.map((weg, kristall) => ({ kristall, ton: null, funken,
    zeit: ruhig ? L.einatmen : Math.min(L.antwortBis, L.einatmen + stossAnkunft(weg, tempo)) }))
    .sort((a, b) => a.zeit - b.zeit || a.kristall - b.kristall);
  let frei = 0, letzte = L.einatmen;
  for (const a of antworten) {
    const ton = ruhig ? a.zeit : Math.max(a.zeit, frei);
    if (ton <= L.antwortBis + 1e-9) {
      a.ton = ton;
      frei = ton + L.tonAbstand;
    }
    letzte = Math.max(letzte, a.zeit, a.ton ?? 0);
  }
  const akkord = letzte + L.akkordPause;
  return { tempo, antworten, akkord, tafel: ruhig ? akkord : akkord + L.tafelNach };
}

export { LOESUNG, loesungsplan };
