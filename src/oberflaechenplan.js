// Masse und Takte der Oberfläche als reine Rechnung ohne Szene und Dokument (tests/oberflaechenplan.test.mjs): der Name
// am Stern der laufenden Welt in der Sternkarte des Menüs, die Takte am Abschluss einer Welt. Was davon im Stil steht
// (src/stil/w3-p11.css), vergleicht der Test mit diesen Werten.

/**
 * Sternkarte des Menüs (karteBild), in px der Oberfläche; s: px je Einheit der Form des Wagens. Der Ring um den Stern der
 * laufenden Welt ist mindestens ringMin gross und atmet bis auf das atmen-Fache; der Ansatz des Namens liegt mindestens
 * luft weiter draussen. Unter ihm steht über dem Stern noch die Zahl, ihr Schrägstrich reicht 3,6 px tiefer: So
 * bleiben ihm auch am Scheitel 3 px zum Ring.
 */
const STERNKARTE = { ringMin: 7, ring: 2.2, atmen: 1.12, luft: 8.5 };
const ringRadius = (s) => Math.max(STERNKARTE.ringMin, STERNKARTE.ring * s);
/** Abstand der Namen von ihren Sternen; frei: mit Rücksicht auf den Ring (Schalter menuekarte). */
function etikettAbstand(s, frei = true) {
  const abstand = Math.min(20, Math.max(11, 2 * s + 8));
  return frei ? Math.max(abstand, ringRadius(s) * STERNKARTE.atmen + STERNKARTE.luft) : abstand;
}

/**
 * Abschluss einer Welt, gestaffelt (ms ab dem ersten Bild der Karte): Die Zahlen blenden ab zahlen ein und zählen
 * zaehlen lang; der Wagen kommt ab wagen Stern für Stern, je stern später, jeder in blende; ab blitz zieht sich die Linie
 * des neuen Sterns, er blitzt (am hellsten scheitel später), sein Hof leuchtet bis hof danach; aufbau: Ende des Aufbaus.
 */
const ABSCHLUSS = { zahlen: 120, zaehlen: 300, wagen: 420, stern: 60, blende: 120, blitz: 900, scheitel: 240, hof: 1100,
  aufbau: 1300 };
/** Verzug (ms) je Stern 1 … anzahl des Wagens, als Liste: die wachen zuerst, der eben erwachte als ihr letzter. */
function wagenTakte(anzahl, wach) {
  const alle = Array.from({ length: anzahl }, (_, i) => i + 1);
  const reihe = [...alle.filter((k) => wach.includes(k)), ...alle.filter((k) => !wach.includes(k))];
  return alle.map((k) => ABSCHLUSS.wagen + ABSCHLUSS.stern * reihe.indexOf(k));
}

export { ABSCHLUSS, etikettAbstand, ringRadius, STERNKARTE, wagenTakte };
