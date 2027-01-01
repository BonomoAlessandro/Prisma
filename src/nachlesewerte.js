// Masse feiner Teile und Werte des Lichts am Brett, in Welteinheiten und Sekunden. Rein, ohne Szene und Dokument
// (tests/nachlesewerte.test.mjs).

const NACHLESE = {
  // Feine Teile (elemente.js): Halbmesser des Rohrs der Kardanringe, der Füsse des Spiegels (oben, unten), Massstab und
  // Ort des Pfeils am Kombinator auf Drehteller und festem Sockel. Keine Linie unter 0,03 breit, sonst flimmert sie auf
  // dem Handy
  kardan: 0.02,
  fuss: [0.015, 0.018],
  pfeil: { gross: 1.5, bei: 0.2175, grossFest: 1.1, beiFest: 0.2435 },
  // Bodenring des Filters: Breite des flachen Bands
  filterband: 0.03,
  // Kern von Rot (1) und Blau (4) auf hellem Grund, als Faktor (BEAM.satt in strahlen.js)
  kern: { 1: 0.6, 4: 0.65 },
  // Funken eines Treffers: Zuwachs der Grösse auf hellem Grund (sprueh in levelfluss.js)
  funken: 0.5,
  // Welle des Steinbretts (steinwelle in brett.js): s, so lange leuchtet eine Linie hinter der Front
  band: 0.95,
  // … s, in denen verglimmt, was bei «Weiter» noch leuchtet
  verglimmen: 0.25,
  // … s, bis der Sternenstaub in den Adern verklungen ist; Dauer der Sterne und Anteil der Zellen ohne Stern
  staub: 1,
  sterne: { dauer: 1.2, leer: 0.3 },
};

export { NACHLESE };
