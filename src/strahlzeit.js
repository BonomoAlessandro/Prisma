// Zeitrechnung der Strahlen: reine Rechnung ohne Szene und Dokument (tests/strahlzeit.test.mjs). Der Lichtstoss im
// Lösungsmoment, damit Shader (brett/strahlen.js) und Zeitplan der Feier dieselben Zahlen haben. Wege in Welteinheiten ab
// der Quelle, Zeiten in Sekunden, Tempo in Einheiten je Sekunde.

/** tempoMin: so schnell läuft er mindestens; wegzeitMax: länger braucht er für keinen Weg; bilder: siehe stossLaenge. */
const STOSS = { tempoMin: 40, wegzeitMax: 0.4, bilder: 30 };

/** Tempo des Stosses, wenn der längste Weg eines Bretts laengsterWeg misst. */
const stossTempo = (laengsterWeg) => Math.max(STOSS.tempoMin, laengsterWeg / STOSS.wegzeitMax);
/** Länge des Lichtpakets: so weit, wie es in einem Dreissigstel einer Sekunde kommt. */
const stossLaenge = (tempo) => tempo / STOSS.bilder;
/** Zeit nach dem Start des Stosses, zu der er nach weg ankommt. */
const stossAnkunft = (weg, tempo) => weg / tempo;
/** Zeit nach dem Start, bis das Paket den längsten Weg ganz verlassen hat. */
const stossDauer = (laengsterWeg, tempo) => (laengsterWeg + stossLaenge(tempo)) / tempo;

export { STOSS, stossAnkunft, stossDauer, stossLaenge, stossTempo };
