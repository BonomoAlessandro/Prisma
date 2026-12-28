// Glühwürmchen, die im Dorf nach der ersten gelösten Übung auf dem Hochbeet sitzen bleiben (Welle 3, Ticket 17,
// ?w3=wuermchen): wo sie sitzen und wie sie dort schweben und glimmen. Reine Rechnung (tests/logic.test.mjs); gezeichnet
// werden sie in src/seite/brett/brett.js (raisedBed), auf der Reise in den Bergwald fliegen sie dort los
// (src/seite/geschichte/geschichte.js).
import { mulberry32 } from './zufall.js';

export const WUERMCHEN = {
  zahl: 12,
  hell: 0.45,           // Helligkeit ganz hell: halb so viel wie in der Lichtwelle
  hoch: [0.25, 0.6],    // Höhe über der Erde
  periode: [2.4, 4],    // s: einmal Glimmen
  schwebe: 0.05,        // so weit schweben sie um ihren Platz, langsam (höchstens 0,05 je Sekunde)
};

/**
 * Die Sitzplätze { x, y, z, seed } über den Kräuterstreifen, deren Mitte mitte neben der Mitte des Bretts liegt: die
 * Hälfte hinten (z < 0), je ein Viertel links und rechts, vorn keiner (dort liegt das Band der Führung).
 */
export function wuermchenPlaetze(mitte) {
  const r = mulberry32(1712), { zahl, hoch: [tief, hoch] } = WUERMCHEN, hinten = zahl / 2, seite = zahl / 4;
  return Array.from({ length: zahl }, (_, i) => {
    const neben = mitte + (r() - 0.5) * 0.3, y = tief + r() * (hoch - tief), seed = r();
    if (i < hinten) return { x: ((i + 0.2 + r() * 0.6) / hinten - 0.5) * 2 * mitte * 0.94, y, z: -neben, seed };
    const k = (i - hinten) % seite, z = -mitte * 0.72 + (k + 0.15 + r() * 0.7) / seite * mitte * 1.15;
    return { x: i < hinten + seite ? -neben : neben, y, z, seed };
  });
}

/** Der Platz p zur Zeit t (s): Ort und Helligkeit { x, y, z, hell }. */
export function wuermchenBild(p, t) {
  const { schwebe, periode: [kurz, lang], hell } = WUERMCHEN, a = p.seed * 40, takt = 2 * Math.PI / (kurz + p.seed * (lang - kurz));
  return { x: p.x + Math.sin(t * 0.5 + a) * schwebe, y: p.y + Math.sin(t * 0.7 + a * 1.7) * schwebe * 0.6,
    z: p.z + Math.cos(t * 0.6 + a * 0.6) * schwebe, hell: hell * (0.62 + 0.38 * Math.sin(t * takt + a * 2.3)) };
}
