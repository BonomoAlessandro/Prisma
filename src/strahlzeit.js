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
 * Abfliessen. frist: So lange nach dem Beginn ist Licht, dem kein neues folgt, spätestens ganz fort (auf langen Wegen läuft
 * das Ende dafür schneller als die Front). kante: weiche Kante des Endes; dahinter glimmt der Hof glimmen Sekunden lang
 * nach, anfangs zum Anteil rest.
 */
const ABFLUSS = { frist: 0.3, kante: 0.25, glimmen: 0.15, rest: 0.3 };
/** Eigene Weglänge eines Datensatzes: ein Ereignis sein Ort, ein Abschnitt sein Ende. */
const wegVon = (rec) => rec.worldDist ?? rec.end;
/**
 * Datensätze, die zur Zeit jetzt entfallen, fliessen ab, frühestens ab death (jetzt plus Verzögerung der neuen Front). Was
 * noch nie zu sehen war, fällt weg. Je Abschnitt gilt:
 * - Verdrängt (belegt): Neues Licht nimmt denselben Weg, oft in anderer Farbe (Rot über Grün sähe gelb aus) und nach einem
 *   kürzeren oder längeren Weg bis hierher. Das alte Licht steht, bis die neue Front da ist, und sein Ende läuft genau mit
 *   ihr, ohne Überlagerung und ohne Lücke; es glimmt nicht nach. Der Treffer an seinem Ende geht mit ihm.
 * - Verwaist: Kein neues folgt. Zusammenhängende Äste laufen gemeinsam leer, mit dem Tempo der Front oder schneller, so dass
 *   alles nach ABFLUSS.frist fort ist. Sie beginnen bei death, hinter einem verdrängten Abschnitt erst, wenn die neue Front
 *   dessen Ende erreicht (dort gehen die Wege auseinander).
 * segs: Abschnitte mit anfang, end, pfad (Anfang und Richtung), von und nach (Orte als Text); events: Ereignisse mit
 * worldDist und ort; beide mit strahl (Pfad und Farbe des Abschnitts; ein Ereignis die dessen, der dort endet) und farbe; neue: Abschnitte, deren Front noch nicht an ihrem Anfang ist (jetzt neu oder noch unterwegs). Ergebnis: neue Datensätze { segs, events }.
 */
function abfliessen(segs, events, jetzt, death, neue = []) {
  // stand gedeckelt (die Front ist oft weit voraus oder unendlich), aber so weit hinten, dass ihre weiche Kante vorbei ist
  const um = (r) => ({ ...r, stand: Math.min(frontAt(r, jetzt), wegVon(r) + 2) });
  const da = segs.filter((r) => frontAt(r, jetzt) > r.anfang).map(um);
  const dort = events.filter((r) => frontAt(r, jetzt) >= r.worldDist).map(um);
  const stelle = (ort, dist) => `${ort} ${Math.round(dist * 1e3)}`;
  // Wann (da) und wo hinter seinem Anfang (vor) neues Licht auf einem Pfad erscheint; was am Ende eines Abschnitts gilt
  const kommt = new Map(), hinter = new Map(); // hinter: je Stelle eine Liste, dort können mehrere Abschnitte enden
  for (const r of neue) {
    const da = Math.max(r.birth, ankunftAt(r, r.anfang));
    if (!(kommt.get(r.pfad)?.da <= da)) kommt.set(r.pfad, { da, vor: Math.max(0, r.start - r.anfang) });
  }
  const ast = (beginn) => ({ death: beginn, glieder: [] }), wurzel = ast(death), aeste = [wurzel];
  const merke = (r, frei, belegt) => {
    const s = stelle(r.nach, r.end);
    hinter.set(s, [...hinter.get(s) ?? [], { strahl: r.strahl, farbe: r.farbe, frei, belegt }]);
  };
  // Enden mehrere Abschnitte an der Stelle, gilt der eigene Strahl, sonst von denen mit gemeinsamer Farbe der früheste
  const davor = (ort, dist, r) => {
    const da = hinter.get(stelle(ort, dist)) ?? [], eigener = r.worldDist !== undefined && da.find((h) => h.strahl === r.strahl);
    const gleich = da.filter((h) => h.farbe & r.farbe);
    return eigener || (gleich.length ? gleich : da).reduce((a, b) => (a && a.frei.death <= b.frei.death ? a : b), undefined);
  };
  // feste Reihenfolge, unabhängig von der Eingabe; ein Abschnitt der Länge 0 vor denen, die an ihm hängen
  const reihe = (a, b) => a.anfang - b.anfang || a.end - b.end || (a.strahl < b.strahl ? -1 : a.strahl > b.strahl ? 1 : 0);
  for (const r of [...da].sort(reihe)) {
    const neu = kommt.get(r.pfad);
    r.belegt = neu !== undefined;
    if (r.belegt) {
      Object.assign(r, { death: neu.da, ende: r.anfang + neu.vor, tempo: FRONT.tempo });
      const frei = ast(r.death + Math.max(0, r.end - r.ende) / FRONT.tempo);
      aeste.push(frei);
      merke(r, frei, r);
    } else {
      const frei = davor(r.von, r.anfang, r)?.frei ?? wurzel;
      frei.glieder.push(r);
      merke(r, frei);
    }
  }
  for (const e of dort) {
    const h = davor(e.ort, e.worldDist, e);
    if (h?.belegt) Object.assign(e, { death: h.belegt.death, ende: h.belegt.ende, tempo: FRONT.tempo });
    else (h?.frei ?? wurzel).glieder.push(e);
  }
  for (const { death: beginn, glieder } of aeste) {
    const ab = glieder.filter((r) => r.anfang !== undefined), ende = Math.min(...(ab.length ? ab.map((r) => r.anfang) : glieder.map(wegVon)));
    const lang = Math.max(...glieder.map((r) => Math.min(wegVon(r), r.stand))) - ende;
    const tempo = Math.max(FRONT.tempo, lang / (ABFLUSS.frist - ABFLUSS.glimmen));
    for (const r of glieder) Object.assign(r, { death: beginn, ende, tempo });
  }
  return { segs: da, events: dort };
}
/**
 * Kein Licht mehr (Levelwechsel, Neustart): Ein abfliessender Datensatz blendet ab jetzt dort aus, wo er gerade ist, wie
 * jeder andere entfallene; wird an Ort und Stelle geändert. Ergebnis: der Ort seines Endes (-Infinity: Es stand noch), ab
 * dem der Rest auszublenden ist. Hat ihn das Ende schon verlassen, glimmt er nur noch kurz nach und bleibt, wie er ist.
 */
function abbrechen(rec, jetzt) {
  const ende = endeAt(rec, jetzt);
  if (rec.tempo === undefined || ende >= Math.min(wegVon(rec), rec.stand)) return -Infinity;
  Object.assign(rec, { start: rec.stand, birth: jetzt, death: jetzt });
  for (const k of ['stand', 'ende', 'tempo', 'belegt']) delete rec[k];
  return ende;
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
  ABFLUSS, abbrechen, abfliessen, ankunftAt, EINSCHLAG, einschlagFrei, endeAt, fadeAt, FRONT, frontAt, revealedAt, STOSS,
  stossAnkunft, stossDauer, stossLaenge, stossTempo, vorbeiAt, vorbeiZeit,
};
