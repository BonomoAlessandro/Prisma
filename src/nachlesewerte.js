// Werte der Nachlese an Brett und Licht (Welle 3, P10; .scratch/aussehen/issues/18-p10-nachlese-brett-und-licht.md): je
// Name aus ?w3= der neue Wert, sonst der heutige (oder null: nichts Neues läuft). Reine Wahl ohne Szene und Dokument
// (tests/nachlesewerte.test.mjs); welle3 ist die Abfrage aus src/seite/welle3.js. Haben zwei Stufen je einen Namen,
// gewinnt die zweite. Fällt weg, sobald gewählt ist.

function nachlesewerte(welle3) {
  return {
    // Feine Teile (elemente.js): Halbmesser des Rohrs der Kardanringe, der Füsse des Spiegels (oben, unten), Massstab und
    // Ort des Pfeils am Kombinator auf Drehteller und festem Sockel. Keine Linie unter 0,03 breit
    kardan: welle3('fein') ? 0.02 : 0.01,
    fuss: welle3('fein') ? [0.015, 0.018] : [0.012, 0.016],
    pfeil: welle3('fein') ? { gross: 1.5, bei: 0.2175, grossFest: 1.1, beiFest: 0.2435 } : null,
    // Bodenring des Filters: Breite des flachen Bands statt des feinen Rings
    filterband: welle3('filterband') ? 0.03 : null,
    // Glas des Filters auf hellem Grund (FILTER_SATT.glas): Durchsicht und Klarlack, die Spiegelung bleibt zurückgenommen
    filterglas: welle3('filterglas-klar') ? { opacity: 0.66, clearcoat: 1, specularIntensity: 1 }
      : welle3('filterglas') ? { opacity: 0.78, clearcoat: 1, specularIntensity: 1 } : {},
    // Anteil der Zenitfarbe der Welt im Spiegelglas (SPIEGELGLAS)
    zenit: welle3('zenit') ? 0.3 : 0.2,
    // Halbmesser des Knaufs an beiden Enden der Kopfschiene
    knauf: welle3('knauf') ? 0.04 : null,
    // Fächer im Prisma (FAECHER)
    faecher: welle3('faecher-stark') ? { licht: 1.6, ruhe: 0.24 } : welle3('faecher') ? { licht: 1.3, ruhe: 0.16 }
      : { licht: 0.9, ruhe: 0.08 },
    // Kern von Rot (1) und Blau (4) auf hellem Grund, als Faktor (BEAM.satt in strahlen.js)
    kern: welle3('kern-heiss') ? { 1: 0.85, 4: 0.9 } : welle3('kern') ? { 1: 0.6, 4: 0.65 } : { 1: 0.35, 4: 0.4 },
    // Breite von Gelb (3) und Weiss (7) auf hellem Grund (BEAM_EVEN_HELL), sand: Weiss in der Wüste (weissFolgen in
    // strahlen.js): Mit 1,8 überstrahlte dort sein milchiger Saum die Spiegel an den Knicken
    breite: welle3('weissbreit') ? { 3: 2, 7: 1.8, sand: 1.6 } : { 3: 1, 7: 1, sand: 1 },
    // Funken eines Treffers: Zuwachs der Grösse auf hellem Grund (sprueh in levelfluss.js)
    funken: welle3('funken') ? 0.5 : 0,
    // Levelwechsel ohne leeres Brett (NAHT in wechselplan.js)
    naht: welle3('naht'),
    // Startpuls auf hellem Grund an Strichring und Lichthof des Tellers statt an den Flächen: Stärke des Lichthofs, 1 ist
    // der unter der Maus (makeInteractive in eingabe.js)
    startpuls: welle3('startpuls') ? 1.4 : 0,
    // Welle des Steinbretts (steinwelle in brett.js): s, so lange leuchtet eine Linie hinter der Front
    band: welle3('nachgluehen') ? 0.95 : 0.15,
    // … und s, in denen verglimmt, was bei «Weiter» noch leuchtet (0: sofort aus, bisher war dort nichts mehr zu sehen)
    verglimmen: Math.max(welle3('nachgluehen') ? 0.25 : 0, welle3('steinstoff') ? 0.25 : 0),
    // … dazu der Sternenstaub in den Adern: s, bis er verklungen ist; Dauer der Sterne und Anteil der Zellen ohne Stern
    staub: welle3('steinstoff') ? 1 : null,
    sterne: welle3('steinstoff') ? { dauer: 1.2, leer: 0.3 } : { dauer: 0.8, leer: 0.6 },
    // Helligkeit der Strahlen am Ende des Einatmens auf hellem Grund (null: wie überall, LOESUNG.strahlen)
    atem: welle3('atem') ? 0.5 : null,
  };
}

export { nachlesewerte };
