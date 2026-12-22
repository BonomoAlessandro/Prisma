// Zeitrechnung der Strahlen: reine Rechnung ohne Szene und Dokument (tests/strahlzeit.test.mjs). Front, Ankunft und
// Ausblenden der Datensätze von beamView (brett/strahlen.js) und der Lichtstoss im Lösungsmoment, damit Shader und Zeitplan
// der Feier dieselben Zahlen haben. Wege in Welteinheiten ab der Quelle, Zeiten in Sekunden, Tempo in Einheiten je Sekunde.
// Ein Datensatz (Abschnitt oder Ereignis) hat start (Weglänge, bei der seine Front geboren wird), birth (wann) und death
// (seit wann er entfallen ist, -1: lebt). Er blendet dann aus. Fliesst er stattdessen ab (?abfluss=neu), hat er dazu stand
// (Ort seiner Front, sie wächst nicht mehr), ende (Schnittort: Dort beginnt sein Ende zu laufen) und tempo (des Endes);
// death darf in der Zukunft liegen. Seine eigene Weglänge steht in worldDist (Ereignis) oder end (Abschnitt).

/** tempo: so schnell wächst die Front; ausblenden: so lange braucht ein entfallener Datensatz, bis er fort ist. */
const FRONT = { tempo: 30, ausblenden: 0.22 };

/** Position der Wachstumsfront eines Datensatzes zur Zeit t (Welteinheiten Weglänge). */
function frontAt(rec, t) {
  if (rec.stand !== undefined) return rec.stand;
  const tt = rec.death >= 0 ? Math.min(t, rec.death) : t;
  return rec.start + FRONT.tempo * (tt - rec.birth);
}
/**
 * Zeit, zu der die Front eines Datensatzes seine Weglänge dist erreicht (Umkehrung von frontAt; -Infinity: war immer schon
 * da). Infinity, wenn er vorher starb: Seine Front steht seither.
 */
function ankunftAt(rec, dist) {
  const t = rec.birth + (dist - rec.start) / FRONT.tempo;
  if (rec.stand !== undefined) return dist > rec.stand ? Infinity : t;
  return rec.death >= 0 && t > rec.death ? Infinity : t;
}
/** Ort des Endes eines abfliessenden Datensatzes zur Zeit t; -Infinity, solange es noch steht, und bei allen anderen. */
const endeAt = (rec, t) => (rec.tempo === undefined || t < rec.death ? -Infinity : rec.ende + rec.tempo * (t - rec.death));
/** Hat die Front eines Datensatzes seine Weglänge dist zur Zeit t erreicht, und sein Ende sie noch nicht verlassen? */
const revealedAt = (rec, dist, t) => frontAt(rec, t) >= dist && endeAt(rec, t) < dist;

/**
 * Abfliessen: Das Ende läuft genau so schnell wie die Front. Schneller (früher auf langen Wegen, damit es nach 0,3 s
 * angekommen war) liefe es der neuen Front davon, und zwischen altem und neuem Licht klaffte ein dunkles Stück.
 * kante: weiche Kante des Endes; dahinter glimmt der Hof glimmen Sekunden lang nach, anfangs zum Anteil rest.
 */
const ABFLUSS = { kante: 0.25, glimmen: 0.15, rest: 0.3 };
/** Eigene Weglänge eines Datensatzes: ein Ereignis sein Ort, ein Abschnitt sein Ende. */
const wegVon = (rec) => rec.worldDist ?? rec.end;
/**
 * Datensätze, die zur Zeit jetzt entfallen, fliessen ab death (jetzt plus Verzögerung der neuen Front) gemeinsam ab, von
 * einem Schnittort aus, der kleinsten Weglänge der entfallenen Abschnitte. Was noch nie zu sehen war, fällt weg.
 * segs: Abschnitte mit anfang und end, events: Ereignisse mit worldDist. Ergebnis: neue Datensätze { segs, events }.
 */
function abfliessen(segs, events, jetzt, death) {
  const da = segs.filter((r) => frontAt(r, jetzt) > r.anfang), dort = events.filter((r) => frontAt(r, jetzt) >= r.worldDist);
  const ende = Math.min(...da.map((r) => r.anfang), ...(da.length ? [] : dort.map((r) => r.worldDist)));
  // stand gedeckelt (die Front ist oft weit voraus oder unendlich), aber so weit hinten, dass ihre weiche Kante vorbei ist
  const um = (r) => ({ ...r, death, ende, tempo: FRONT.tempo, stand: Math.min(frontAt(r, jetzt), wegVon(r) + 2) });
  return { segs: da.map(um), events: dort.map(um) };
}
/**
 * Kommt neues Licht auf dem Weg eines abfliessenden Abschnitts (oft in anderer Farbe: Rot über Grün sähe gelb aus, und
 * sein Weg bis hierher ist oft kürzer oder länger), so läuft das alte Ende dort genau mit der neuen Front statt vom
 * gemeinsamen Schnittort aus, ohne Überlagerung und ohne Lücke, und glimmt nicht nach (belegt). Was an seinem Ende hängt
 * (Treffer, die Abschnitte dahinter), folgt ihm mit demselben Versatz.
 * weg: Ergebnis von abfliessen (wird geändert), neue: Abschnitte, die mit dem Abfliessen loswachsen. Abschnitte haben dazu
 * pfad (Anfang und Richtung), von und nach (Orte als Text), Ereignisse ort.
 */
function verdraengen(weg, neue) {
  const nah = (dist) => Math.round(dist * 1e3), wartet = new Map(), versatz = new Map();
  for (const r of neue) wartet.set(r.pfad, Math.min(wartet.get(r.pfad) ?? Infinity, r.anfang - r.start)); // Weg der Front bis hierher
  for (const r of [...weg.segs].sort((a, b) => a.anfang - b.anfang)) {
    const w = wartet.get(r.pfad), v = w === undefined ? versatz.get(`${r.von} ${nah(r.anfang)}`) ?? 0 : r.anfang - w - r.ende;
    r.belegt = w !== undefined;
    r.ende += v;
    versatz.set(`${r.nach} ${nah(r.end)}`, v);
  }
  for (const e of weg.events) e.ende += versatz.get(`${e.ort} ${nah(e.worldDist)}`) ?? 0;
}
/** Zeit, zu der ein entfallener Datensatz ganz fort ist. */
const vorbeiZeit = (rec) => (rec.tempo === undefined ? rec.death + FRONT.ausblenden
  : rec.death + Math.max(0, Math.min(wegVon(rec), rec.stand) - rec.ende) / rec.tempo + ABFLUSS.glimmen);

/** Ausblendfaktor 1 → 0 nach dem «Tod» eines Datensatzes; fliesst er ab, erst wenn ihn das Ende verlässt. */
function fadeAt(rec, t) {
  if (rec.death < 0) return 1;
  const f = rec.tempo === undefined ? Math.max(0, 1 - (t - rec.death) / FRONT.ausblenden)
    : Math.min(1, Math.max(0, (vorbeiZeit(rec) - t) / ABFLUSS.glimmen));
  return f * f;
}
/** Ist ein entfallener Datensatz zur Zeit t ganz fort? */
const vorbeiAt = (rec, t) => (rec.tempo === undefined ? t - rec.death >= FRONT.ausblenden : t >= vorbeiZeit(rec));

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
  ABFLUSS, abfliessen, ankunftAt, EINSCHLAG, einschlagFrei, endeAt, fadeAt, FRONT, frontAt, revealedAt, STOSS, stossAnkunft,
  stossDauer, stossLaenge, stossTempo, verdraengen, vorbeiAt, vorbeiZeit,
};
