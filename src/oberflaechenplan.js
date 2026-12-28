// Masse und Takte der Oberfläche als reine Rechnung ohne Szene und Dokument (tests/oberflaechenplan.test.mjs): der Name
// am Stern der laufenden Welt in der Sternkarte des Menüs. Was davon im Stil steht (src/stil/w3-p11.css), vergleicht
// der Test mit diesen Werten.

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

export { etikettAbstand, ringRadius, STERNKARTE };
