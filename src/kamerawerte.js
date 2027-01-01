// Die Kamera von Hand: Schwung nach dem Loslassen, ab wann es «Sicht zurück» gibt. Reine Rechnung ohne Szene und Dokument
// (tests/kamerawerte.test.mjs). Winkel in rad; lage { theta, phi }: die Drehung und Neigung gegen die Ausgangsansicht
// (cameraRig.goalTheta, goalPhi).

const KAMERAWERTE = {
  sichtAb: 0.14,         // so weit verdreht (8 Grad, Drehung und Neigung zusammen) zeigt sich «Sicht zurück»
  schwungFenster: 0.08,  // s: Das Tempo ist das Mittel der letzten Strecke vor dem Loslassen
  schwungMax: 6,         // rad/s
  schwungZeit: 0.18,     // s: Zeitkonstante, mit der er ausläuft
  schwungEnde: 0.02,     // rad/s: darunter steht er
  // rad/s, so schnell dreht das Bild (nicht das Ziel): Darüber hält ein Aufsetzen den Schwung nur an, darunter ist es dazu
  // ein Tipp. Bei 0,18 ist auf dem Handy auch der äusserste Stein in den 150 ms zuvor (so lange zielt der Finger) um
  // weniger als ein Viertel Feld gewandert (bei 0,4 wäre es ein halbes, dann träfe er den Nachbarn)
  tippBis: 0.18,
};
const W = KAMERAWERTE;

const verdreht = ({ theta, phi }) => Math.hypot(theta, phi) > W.sichtAb;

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

/** Loslassen mit dem Tempo v: der Schwung { theta, phi } (rad/s), null, wenn es dafür zu langsam ist. */
const schwungAb = (v) => (Math.hypot(v.theta, v.phi) < W.schwungEnde ? null : { theta: v.theta, phi: v.phi });

/** Die Neigung in ihren Grenzen { up, down } (wie phiLimits). */
const klemme = (phi, { up, down }) => Math.min(Math.max(phi, -up), down);

/** Wo der Schwung s aus lage frei ausläuft: dort bleibt die Sicht stehen. */
const auslauf = (s, lage, grenzen) => ({
  theta: lage.theta + s.theta * W.schwungZeit, phi: klemme(lage.phi + s.phi * W.schwungZeit, grenzen),
});

/**
 * Ein Bild des Schwungs s: { lage, s }, s null am Ende. Genau gerechnet (nicht v · dt) und zuletzt genau auf auslauf (das
 * sind noch rund 0,2 Grad): So kommt er bei jeder Bildrate gleich weit. An der Grenze der Neigung bleibt sie stehen, die
 * Drehung läuft weiter.
 */
function schwungBild(s, lage, dt, grenzen) {
  const rest = Math.exp(-dt / W.schwungZeit), weg = W.schwungZeit * (1 - rest);
  const frei = lage.phi + s.phi * weg, phi = klemme(frei, grenzen);
  const neu = { theta: s.theta * rest, phi: phi === frei ? s.phi * rest : 0 };
  if (Math.hypot(neu.theta, neu.phi) < W.schwungEnde) return { lage: auslauf(s, lage, grenzen), s: null };
  return { lage: { theta: lage.theta + s.theta * weg, phi }, s: neu };
}

export { auslauf, KAMERAWERTE, schwungAb, schwungBild, tempoAus, verdreht };
