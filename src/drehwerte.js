// Drehen mit Gewicht (Ticket 04 von .scratch/aussehen/): alle Werte an einer Stelle, ohne Szene und Dokument
// (tests/drehkurve.test.mjs). Daneben gelten INPUT (eingabe.js), WEIGERN und für Würfel-Level ROTATE (brett/feld.js).

/**
 * Die W-Nummern sind die Zeilen der Wertetabelle im Ticket. Zeiten in Sekunden, Winkel in Grad, sonst Welteinheiten;
 * px: Pixel der Oberfläche. Die Stufen des Strichrings sind Vielfache seiner Ruhe (W1).
 */
const DREHWERTE = {
  // Strichring (W1 bis W5)
  stufeRuhe: 1, stufeSchweben: 1.4, stufeDruecken: 1.8, stufeEinrasten: 2.5, stufePuls: 1.8,
  blitzDauer: 0.12,
  blitzVoll: 0.5,            // so lange (Anteil) steht der Blitz ganz hell, dann fällt er weich auf den Rest
  // Teller (W6 bis W9)
  hebenHoehe: 0.04, hebenDauer: 0.12, senkenDauer: 0.06, abbruchDauer: 0.12,
  // Langes Drücken (W10: INPUT.longPressMs) und sein Füllring (W11, W12, W14; Strich W13 im Stil). Er beginnt erst, wenn ein
  // üblicher Tipp vorbei ist (mit 0,12 s blitzte bei fast jedem Tipp ein Bogen auf), blendet weich ein und steht noch so
  // lange geschlossen (zu), bevor der Stein dreht
  fuellringPx: 36, fuellringAb: 0.18, fuellringEin: 0.06, fuellringZu: 0.05, fuellringAus: 0.12,
  // Drehung (W15 bis W18)
  einrasten: 0.07, scheitel: 0.09, ueberschwingen: 5, ruhe: 0.34,
  // Ring, der am Boden ausläuft (W19, W20): Halbmesser von, bis; W21: Blitz und Ring je Element höchstens so oft
  ringMaus: { von: 0.5, bis: 0.8, dauer: 0.2 }, ringFinger: { von: 0.5, bis: 1.1, dauer: 0.35 },
  // Ringe der Weigerung auf hellem Grund und des Tippens am gelösten Brett; mit deckt liegen sie als Farbe auf dem Grund
  // (Deckkraft, mal 0,55 der Textur; voll: s in ganzer Stärke)
  ringWeigernHell: { von: 0.7, bis: 1.1, dauer: 0.55, voll: 0.15, deckt: 1.6 },
  // Der rote Ring endet mit seinem Schein an der Kante des Bretts (?w3=wellenrand, ringBisKante)
  ringRand: 0.74, ringMindest: 0.15,
  // «Nein» als Doppelschlag (?w3=nein-doppelt) im Takt des Wackelns (WEIGERN: zwei Schwingungen in 0,42 s); ab: s Verzug
  ringeNein: [{ von: 0.5, bis: 0.85, dauer: 0.21, ab: 0 }, { von: 0.5, bis: 1.1, dauer: 0.3, ab: 0.21 }],
  ringeNeinHell: [{ von: 0.5, bis: 0.85, dauer: 0.21, ab: 0, voll: 0.08, deckt: 1.6 },
    { von: 0.5, bis: 1.1, dauer: 0.3, ab: 0.21, voll: 0.08, deckt: 1.6 }],
  ringGeloest: { von: 0.6, bis: 0.95, dauer: 0.5 },
  ringGeloestHell: { von: 0.6, bis: 0.95, dauer: 0.5, voll: 0.15, deckt: 1.1 },
  // Grössenstoss beim Einrasten: Faktor, so lange ganz, so lange zurück
  stoss: 1.12, stossVoll: 0.05, stossZurueck: 0.15,
  folgeAbstand: 0.2,
  dorf: 0.5,                 // W32: so stark ist das Einrasten unter der Führung
};

export { DREHWERTE };
