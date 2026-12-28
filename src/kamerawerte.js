// Die Kamera von Hand (Welle 3, P9a von .scratch/aussehen/): Schwung und Raste nach dem Loslassen, ab wann es eine Sicht
// zurück gibt. Reine Rechnung ohne Szene und Dokument (tests/kamerawerte.test.mjs). Winkel in rad, wo nicht anders
// genannt; lage { theta, phi }: die Drehung und Neigung gegen die Ausgangsansicht (cameraRig.goalTheta, goalPhi).

const KAMERAWERTE = {
  sichtAb: 0.14,         // so weit verdreht (8 Grad, Drehung und Neigung zusammen) zeigt sich «Sicht zurück»
  raste: 12, rasteWeit: 15, // Grad: so nah an einer Vierteldrehung rastet die Drehung ein
  schwungFenster: 0.08,  // s: Das Tempo ist das Mittel der letzten Strecke vor dem Loslassen
  schwungMax: 6,         // rad/s
  schwungZeit: 0.18,     // s: Zeitkonstante, mit der er ausläuft
  schwungEnde: 0.02,     // rad/s: darunter steht er
  // px, sicht-band: So viel Platz muss unter dem Brett sein, damit die Zeile kommt, und so viel, damit sie bleibt. Dazwischen
  // liegt, was das Schweben der Kamera den Rand des Bretts bewegt
  zeileFrei: 28, zeileNah: 4,
  schritt: 0.35,         // so weit verdreht (20 Grad) ist der Schritt «Sicht drehen» geschafft
};
const W = KAMERAWERTE, VIERTEL = Math.PI / 2;

const verdreht = ({ theta, phi }, ab = W.sichtAb) => Math.hypot(theta, phi) > ab;

/** Die Vierteldrehung, an der theta einrastet: näher als fang Grad (0: nie), sonst null. */
function rasteZiel(theta, fang) {
  const viertel = Math.round(theta / VIERTEL) * VIERTEL;
  return Math.abs(theta - viertel) < fang * Math.PI / 180 ? viertel : null;
}

/**
 * Tempo beim Loslassen zur Zeit jetzt (ms): spur sind die Wege [{ t: ms, theta, phi }] seit dem Aufsetzen, der erste (ohne
 * Weg) ist das Aufsetzen selbst. Hält der Finger vor dem Loslassen still, ist es 0.
 */
function tempoAus(spur, jetzt) {
  const seit = Math.max(jetzt - W.schwungFenster * 1000, spur[0]?.t ?? jetzt);
  const v = { theta: 0, phi: 0 };
  if (jetzt <= seit) return v;
  for (const w of spur) if (w.t > seit) { v.theta += w.theta; v.phi += w.phi; }
  const f = 1000 / (jetzt - seit), zuViel = Math.hypot(v.theta, v.phi) * f / W.schwungMax;
  v.theta *= f / Math.max(1, zuViel);
  v.phi *= f / Math.max(1, zuViel);
  return v;
}

/**
 * Loslassen aus lage mit dem Tempo v; fang (Grad) wie rasteZiel. Zurück der Schwung { theta, phi (rad/s), ziel } oder null
 * (zu langsam). Landete er in der Nähe einer Vierteldrehung, läuft er gleich genau dorthin aus (ziel): Erst am Ende
 * einzurasten wären zwei Bewegungen.
 */
function schwungAb(lage, v, fang) {
  if (Math.hypot(v.theta, v.phi) < W.schwungEnde) return null;
  const ziel = rasteZiel(lage.theta + v.theta * W.schwungZeit, fang);
  return { theta: ziel === null ? v.theta : (ziel - lage.theta) / W.schwungZeit, phi: v.phi, ziel };
}

/**
 * Ein Bild des Schwungs s: { lage, s }, s null am Ende. Genau gerechnet (nicht v · dt), so kommt er bei jeder Bildrate
 * gleich weit. grenzen { up, down } der Neigung wie phiLimits: Dort bleibt sie stehen, die Drehung läuft weiter.
 */
function schwungBild(s, lage, dt, { up, down }) {
  const rest = Math.exp(-dt / W.schwungZeit), weg = W.schwungZeit * (1 - rest);
  const frei = lage.phi + s.phi * weg, phi = Math.min(Math.max(frei, -up), down);
  const neu = { theta: s.theta * rest, phi: phi === frei ? s.phi * rest : 0, ziel: s.ziel };
  if (Math.hypot(neu.theta, neu.phi) >= W.schwungEnde) return { lage: { theta: lage.theta + s.theta * weg, phi }, s: neu };
  return { lage: { theta: s.ziel ?? lage.theta + s.theta * weg, phi }, s: null };
}

/** Wie weit im Bild hinunterreicht, was die ecken [{ x, y }] umspannen, zwischen den Spalten links und rechts (nichts dort: −∞). */
function untenZwischen(ecken, links, rechts) {
  let unten = -Infinity;
  for (const a of ecken) for (const b of ecken) { // die Hülle besteht aus solchen Strecken, die übrigen liegen in ihr
    if (a.x > b.x || b.x < links || a.x > rechts) continue;
    const y = (x) => (b.x > a.x ? a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x) : a.y);
    unten = Math.max(unten, y(Math.max(a.x, links)), y(Math.min(b.x, rechts)));
  }
  return unten;
}

export { KAMERAWERTE, rasteZiel, schwungAb, schwungBild, tempoAus, untenZwischen, verdreht };
