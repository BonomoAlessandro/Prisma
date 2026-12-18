// Platz für das Rezept eines Kristalls (rezept.js): reine Rechnung in Pixeln der Oberfläche, ohne Szene und Dokument
// (tests/rezept.test.mjs).

/**
 * Die Plätze neben dem Kristall, der liebste zuerst. versatz: bei oben und unten steht das Schild mittig (0) oder so
 * weit nach rechts (1) bzw. links (−1), dass der Kristall nahe an seinem Ende liegt.
 */
const PLAETZE = [
  { seite: 'oben', versatz: 0 }, { seite: 'unten', versatz: 0 }, { seite: 'rechts', versatz: 0 },
  { seite: 'links', versatz: 0 }, { seite: 'oben', versatz: 1 }, { seite: 'oben', versatz: -1 },
  { seite: 'unten', versatz: 1 }, { seite: 'unten', versatz: -1 },
];
const ENDE = 24; // so weit vom Ende des Schilds liegt der Kristall bei einem Versatz
// Was ein Platz kostet: ein ganz verdecktes Element, ein Strahl von der Länge eines Halbmessers des Kristalls, der
// Kristall selbst (nur, wo der Rand das Schild über ihn schiebt) und jeder Schritt in der Reihenfolge der Plätze
const KOSTEN = { element: 10, strahl: 1, kristall: 60, rang: 0.4 };

/**
 * Das Schild (b × h) am Platz neben dem Kristall { x, y, r }, ganz im Feld { links, oben, rechts, unten }: seine linke
 * obere Ecke. abstand: zwischen Kristall und Schild.
 */
function schildAm(platz, kristall, b, h, abstand, feld) {
  const { x, y, r } = kristall, weg = r + abstand;
  const quer = x - b / 2 + platz.versatz * Math.max(0, b / 2 - ENDE);
  const [links, oben] = {
    oben: [quer, y - weg - h], unten: [quer, y + weg], rechts: [x + weg, y - h / 2], links: [x - weg - b, y - h / 2],
  }[platz.seite];
  const hinein = (v, von, bis) => Math.max(von, Math.min(bis, v));
  return { x: hinein(links, feld.links, feld.rechts - b), y: hinein(oben, feld.oben, feld.unten - h) };
}

/** Anteil (0 … 1) des Quadrats um den Kreis { x, y, r }, den das Rechteck q { x, y, b, h } deckt. */
function gedeckt(q, { x, y, r }) {
  const breit = Math.min(q.x + q.b, x + r) - Math.max(q.x, x - r), hoch = Math.min(q.y + q.h, y + r) - Math.max(q.y, y - r);
  return breit > 0 && hoch > 0 ? breit * hoch / (4 * r * r) : 0;
}

/** Länge des Stücks der Strecke [x0, y0, x1, y1] im Rechteck q. */
function laengeIn(q, [x0, y0, x1, y1]) {
  let von = 0, bis = 1;
  for (const [a, d, min, max] of [[x0, x1 - x0, q.x, q.x + q.b], [y0, y1 - y0, q.y, q.y + q.h]]) {
    if (d === 0) {
      if (a < min || a > max) return 0;
      continue;
    }
    const s = (min - a) / d, t = (max - a) / d;
    von = Math.max(von, Math.min(s, t));
    bis = Math.min(bis, Math.max(s, t));
  }
  return bis > von ? (bis - von) * Math.hypot(x1 - x0, y1 - y0) : 0;
}

/** Der Platz, an dem das Schild am wenigsten verdeckt. elemente: Kreise { x, y, r }, strahlen: Strecken [x0, y0, x1, y1]. */
function besterPlatz({ kristall, b, h, abstand, feld, elemente, strahlen }) {
  let bester = null, wenigste = Infinity;
  PLAETZE.forEach((platz, rang) => {
    const q = { ...schildAm(platz, kristall, b, h, abstand, feld), b, h };
    const kosten = rang * KOSTEN.rang + gedeckt(q, kristall) * KOSTEN.kristall
      + elemente.reduce((s, e) => s + gedeckt(q, e) * KOSTEN.element, 0)
      + strahlen.reduce((s, l) => s + laengeIn(q, l) / kristall.r * KOSTEN.strahl, 0);
    if (kosten < wenigste) { wenigste = kosten; bester = platz; }
  });
  return bester;
}

export { besterPlatz, gedeckt, laengeIn, PLAETZE, schildAm };
