// Die Kamera von Hand: Schwung und Raste nach dem Loslassen, ab wann es «Sicht zurück» gibt. Reine Rechnung ohne Szene
// und Dokument (tests/kamerawerte.test.mjs). Winkel in rad, wo nicht anders genannt; lage { theta, phi }: die Drehung und
// Neigung gegen die Ausgangsansicht (cameraRig.goalTheta, goalPhi).

const KAMERAWERTE = {
  sichtAb: 0.14,         // so weit verdreht (8 Grad, Drehung und Neigung zusammen) zeigt sich «Sicht zurück»
  raste: 12,             // Grad: so nah an einer Vierteldrehung rastet die Drehung ein
  schwungFenster: 0.08,  // s: Das Tempo ist das Mittel der letzten Strecke vor dem Loslassen
  schwungMax: 6,         // rad/s
  schwungZeit: 0.18,     // s: Zeitkonstante, mit der er ausläuft
  schwungEnde: 0.02,     // rad/s: darunter steht er
  // rad/s, so schnell dreht das Bild (nicht das Ziel): Darüber hält ein Aufsetzen den Schwung nur an, darunter ist es dazu
  // ein Tipp. Bei 0,18 ist auf dem Handy auch der äusserste Stein in den 150 ms zuvor (so lange zielt der Finger) um
  // weniger als ein Viertel Feld gewandert (bei 0,4 wäre es ein halbes, dann träfe er den Nachbarn)
  tippBis: 0.18,
  // Nachlese ?n3=raste-immer: s, Zeitkonstante, mit der sie aus dem Stand zur nächsten Vierteldrehung anläuft (danach folgt
  // das Bild wie immer). Aus 45 Grad steht sie so nach rund 0,55 s auf ein halbes Grad gerade
  gleitZeit: 0.07,
  // Nachlese ?n3=sicht-passt: Abstand über der Diagonale (45 Grad) gegen den geraden (mehr: so viel weiter), sein Anlauf aus
  // der geraden Ansicht (weich: ohne Knick bei 0 Grad; frueh: kleiner heisst eher weit genug) und die Zeitkonstante, mit der er
  // der Drehung folgt (s)
  passt: { mehr: 0.38, weich: 0.1, frueh: 1.4, zeit: 0.2 },
};
const W = KAMERAWERTE, VIERTEL = Math.PI / 2;

const verdreht = ({ theta, phi }) => Math.hypot(theta, phi) > W.sichtAb;

/** Die Vierteldrehung, an der theta einrastet: näher als W.raste, sonst null; mit immer die nächste, wie weit sie auch ist. */
function rasteZiel(theta, immer = false) {
  const viertel = Math.round(theta / VIERTEL) * VIERTEL;
  return immer || Math.abs(theta - viertel) < W.raste * Math.PI / 180 ? viertel : null;
}

/**
 * ?n3=sicht-passt: Faktor auf den Abstand der Kamera, bei dem das Brett um theta gedreht samt Rand in die Breite eines
 * Handys passt. Genau 1 an jeder Vierteldrehung, 1 + W.passt.mehr über der Diagonale, dazwischen stetig und ohne Knick.
 */
function passtAbstand(theta) {
  const { mehr, weich, frueh } = W.passt, s = Math.abs(Math.sin(2 * theta)), rund = s * s * (1 + weich) / (s + weich);
  return 1 + mehr * rund * (1 + frueh) / (rund + frueh);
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
 * Loslassen aus lage mit dem Tempo v. Zurück der Schwung { theta, phi (rad/s), ziel, zeit } oder null
 * (zu langsam). Landete er in der Nähe einer Vierteldrehung, läuft er gleich genau dorthin aus (ziel): Erst am Ende
 * einzurasten wären zwei Bewegungen. Mit immer (?n3=raste-immer) endet er stets an der nächsten; die Zeitkonstante der
 * Drehung (zeit) ist umso kürzer, je weniger des Wegs der Finger selbst mitgibt.
 */
function schwungAb(lage, v, immer = false) {
  if (Math.hypot(v.theta, v.phi) < W.schwungEnde) return null;
  const ziel = rasteZiel(lage.theta + v.theta * W.schwungZeit, immer);
  if (ziel === null) return { theta: v.theta, phi: v.phi, ziel, zeit: W.schwungZeit };
  const weg = ziel - lage.theta, anteil = immer && weg ? Math.min(Math.max(v.theta * W.schwungZeit / weg, 0), 1) : 1;
  const zeit = anteil === 1 ? W.schwungZeit : W.gleitZeit + (W.schwungZeit - W.gleitZeit) * anteil;
  return { theta: weg / zeit, phi: v.phi, ziel, zeit };
}

/**
 * Ein Bild des Schwungs s: { lage, s }, s null am Ende. Genau gerechnet (nicht v · dt), so kommt er bei jeder Bildrate
 * gleich weit. grenzen { up, down } der Neigung wie phiLimits: Dort bleibt sie stehen, die Drehung läuft weiter.
 */
function schwungBild(s, lage, dt, { up, down }) {
  const rest = Math.exp(-dt / W.schwungZeit), weg = W.schwungZeit * (1 - rest);
  const restT = Math.exp(-dt / s.zeit), theta = lage.theta + s.theta * (s.zeit * (1 - restT));
  const frei = lage.phi + s.phi * weg, phi = Math.min(Math.max(frei, -up), down);
  const neu = { theta: s.theta * restT, phi: phi === frei ? s.phi * rest : 0, ziel: s.ziel, zeit: s.zeit };
  if (Math.hypot(neu.theta, neu.phi) >= W.schwungEnde) return { lage: { theta, phi }, s: neu };
  return { lage: { theta: s.ziel ?? theta, phi }, s: null };
}

export { KAMERAWERTE, passtAbstand, rasteZiel, schwungAb, schwungBild, tempoAus, verdreht };
