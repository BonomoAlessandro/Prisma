// Umriss eines Modells im Bild (fuehrung.js, ?nach=ziel): reine Rechnung, ohne Szene und Dokument (tests/rezept.test.mjs).

/**
 * Aus Punkten [x, y, z] die, die in einer von vielen Richtungen (um: rundum, hoch: von unten bis oben) zuäusserst
 * liegen: Ihr Umriss ist aus jedem Blick fast der aller Punkte, und es sind nur einige Dutzend.
 */
function stuetzpunkte(punkte, um = 24, hoch = 7) {
  const aussen = new Set();
  for (let i = 0; i < hoch; i++) {
    const steigung = (i / (hoch - 1) - 0.5) * Math.PI, y = Math.sin(steigung), flach = Math.cos(steigung);
    for (let j = 0; j < um; j++) {
      const a = 2 * Math.PI * (j + 0.5) / um, x = flach * Math.cos(a), z = flach * Math.sin(a);
      let bester = null, weit = -Infinity;
      for (const p of punkte) {
        const w = p[0] * x + p[1] * y + p[2] * z;
        if (w > weit) { weit = w; bester = p; }
      }
      if (bester) aussen.add(bester);
    }
  }
  return [...aussen];
}

/** Die konvexe Hülle von Punkten [x, y], rundum, ohne Punkte auf ihren Kanten. */
function huelle(punkte) {
  const p = [...punkte].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const links = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
  const halb = (reihe) => {
    const h = [];
    for (const q of reihe) {
      while (h.length > 1 && !links(h.at(-2), h.at(-1), q)) h.pop();
      h.push(q);
    }
    return h.slice(0, -1); // der letzte beginnt die andere Hälfte
  };
  return [...halb(p), ...halb(p.reverse())];
}

export { huelle, stuetzpunkte };
