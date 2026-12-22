// Zeitrechnung der Strahlen: reine Rechnung ohne Szene und Dokument (tests/strahlzeit.test.mjs). Front, Ankunft und
// Ausblenden der Datensätze von beamView (brett/strahlen.js) und der Lichtstoss im Lösungsmoment, damit Shader und Zeitplan
// der Feier dieselben Zahlen haben. Wege in Welteinheiten ab der Quelle, Zeiten in Sekunden, Tempo in Einheiten je Sekunde.
// Ein Datensatz (Abschnitt oder Ereignis) hat start (Weglänge, bei der seine Front geboren wird), birth (wann) und death
// (seit wann er entfallen ist, -1: lebt).

/** tempo: so schnell wächst die Front; ausblenden: so lange braucht ein entfallener Datensatz, bis er fort ist. */
const FRONT = { tempo: 30, ausblenden: 0.22 };

/** Position der Wachstumsfront eines Datensatzes zur Zeit t (Welteinheiten Weglänge). */
function frontAt(rec, t) {
  const tt = rec.death >= 0 ? Math.min(t, rec.death) : t;
  return rec.start + FRONT.tempo * (tt - rec.birth);
}
/**
 * Zeit, zu der die Front eines Datensatzes seine Weglänge dist erreicht (Umkehrung von frontAt; -Infinity: war immer schon
 * da). Infinity, wenn er vorher starb: Seine Front steht seither.
 */
function ankunftAt(rec, dist) {
  const t = rec.birth + (dist - rec.start) / FRONT.tempo;
  return rec.death >= 0 && t > rec.death ? Infinity : t;
}
/** Hat die Front eines Datensatzes seine Weglänge dist zur Zeit t erreicht? */
const revealedAt = (rec, dist, t) => frontAt(rec, t) >= dist;
/** Ausblendfaktor 1 → 0 nach dem «Tod» eines Datensatzes. */
function fadeAt(rec, t) {
  if (rec.death < 0) return 1;
  const f = Math.max(0, 1 - (t - rec.death) / FRONT.ausblenden);
  return f * f;
}
/** Ist ein entfallener Datensatz zur Zeit t ganz fort? */
const vorbeiAt = (rec, t) => t - rec.death >= FRONT.ausblenden;

/**
 * Einschlag am Kristall (einschlag in brett/feld.js): funken je Treffer; sperre: so lange nach einem löst derselbe Kristall
 * keinen weiteren aus (schnelles Hin- und Herdrehen).
 */
const EINSCHLAG = { funken: 10, sperre: 0.4 };
/** Darf ein Kristall, der zuletzt (undefined: noch nie) einen Einschlag zeigte, jetzt wieder? Springt die Uhr zurück, ja. */
const einschlagFrei = (zuletzt, jetzt) => zuletzt === undefined || jetzt < zuletzt || jetzt - zuletzt >= EINSCHLAG.sperre;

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

export {
  ankunftAt, EINSCHLAG, einschlagFrei, fadeAt, FRONT, frontAt, revealedAt, STOSS, stossAnkunft, stossDauer, stossLaenge, stossTempo, vorbeiAt,
};
