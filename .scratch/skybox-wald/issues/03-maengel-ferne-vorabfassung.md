# 03 Mängel der Zwischenprüfung, Ferne, Vorabfassung im Spiel (Etappen 3 und 4)

Status: ready-for-agent

Blocked by: 02

Spec: `../spec.md`. Mängelliste: `../pruefung-01.md` (gilt vor den Konzepten, wo sie präziser ist). Bauplan:
`../konzept-szene-technik.md` (ST) Kapitel 2.6 bis 2.10, 3, 4, 6, 7. Aussehen: `../konzept-art-direction.md` (AD).

## Umfang, in dieser Reihenfolge

**A. Mängel aus der Zwischenprüfung**
- Alle Muss-Punkte M1 bis M5 und die Soll-Punkte aus `../pruefung-01.md`, dazu die Sparhinweise (Asthälften mit 4
  statt 6 Ecken, Zwischenlage oben weg, Felsnetz auf rund 30 Blöcke, Blöcke unter 1 m ins Panorama).
- Die Ruhe gilt als Regel nach Ringen (Mondfläche fast leer, Bühne trägt das Detail, Kopfring dunkel), nicht als
  Gesamtzahl. Nicht nach Zahl nachsättigen.
- Standardsatz neu rendern und selbst gegen die «Behoben, wenn»-Angaben der Mängelliste prüfen.

**B. Früher Blick ins Spiel (vor Bergen und Himmel)**
- Export der Ebenen (`ebenen.json`: Fichten als `paintedInstances`, Felsen als `bakedMesh`, Licht), ein Panorama
  in Vorschauqualität, Tiefe, Packen (`node tools/blender/pack.mjs forest`), `skybox.json` nach ST 3.2 mit den
  Nachtwerten (E1, E7, E8, E10).
- Dieselbe Ansicht aus dem Spiel (Handy von oben) neben die Vorschau legen: Stimmen Helligkeit und Farbe der nahen
  Fichten (Licht aus der Lichtsonde) mit Blender und mit den gemalten Fichten hinter der Grenze überein? Abweichung
  beheben (nur Daten: Standort der Lichtsonde, `light.sh`), bevor weitergebaut wird.

**C. Ferne (Etappe 3)**
- Mittelgrund, Hangwald in Rücken, gemalte Nebelbänke in Stufen, Berge mit Hauptgipfel geradeaus (kantig, aus dem
  überarbeiteten Felsbaukasten, AD 3.4), Nachthimmel mit Mond und Sternen (E8), Wolken. Fünf Tiefenstufen im Wechsel
  dunkel und hell (AD 3.5). Die acht Hinweise für die nächste Etappe aus `../pruefung-01.md` beachten.

**D. Vorabfassung im Spiel (Etappe 4)**
- Ganzes Bild 4096 mit wenigen Abtastwerten, Streifen, Tiefe, Ebenen, Felsen backen, packen.
- Bilder aus dem Spiel, GPU, Deutsch: Handy von oben in acht Drehungen (alle 45°), Handy flach in vier Richtungen,
  Handy quer (844 × 390) flach, je daneben der Strand in derselben Ansicht. Ablage
  `tools/blender/out/forest/spiel/` (nicht im Git).
- Kosten messen (`tests/himmel-kosten.js`, `ls -l backgrounds/forest`, `node --test tests/logic.test.mjs`) und in
  `../messwerte.md` gegen die Basis und den Kostenrahmen der Spec stellen. Drei Fassungen des Pinsels am Handy
  aufnehmen (aus, 3, 2) für die Gestaltungsprüfung; Standard bleibt aus.

## Nicht in diesem Ticket

Endrendern in voller Qualität, Referenzen des Bildvergleichs, README, Nachfärben des Moosbretts (E11), Aufräumen der
alten Fassung (`anime`, `toonInstances`, `mistSheets`).

## Fertig, wenn

- Der neue Wald läuft im Spiel mit `?sky=forest` ohne Meldungen in der Konsole, `tests/logic.test.mjs` ist grün.
- Die Spielbilder liegen vor, die Kosten sind gemessen und im Rahmen der Spec (jede gerissene Grenze ist benannt).
- Lokal committet auf `feature/skybox-wald` (kein Push).

## Comments

**1.1.2027, Teile A und B umgesetzt** (C und D offen, warten auf die Freigabe nach dem Blick auf die Spielbilder).
- Messwerte zu A je Ansicht: `RINGE`-Zeile von `vorschau.py`. Heller Boden in allen acht Drehungen unter 8 L 85 bis 97 %,
  unter 5 L 58 bis 86 %. Kopfzeile Mittel L 19 bis 27, 95 % unter L 28 bis 37, Spanne 12 bis 22.
- Nicht erfüllt: dritte Helligkeitsgruppe (unter L 24) in 270 und 315 nur 11 und 14 % (Mond im Rücken); unteres Band
  unter 5 L in 000 und 045 53 und 69 % (mit Pfad, Schwade und Kronen gerechnet); Spanne der Kopfzeile in 270 22,2.
- Moos wächst jetzt je Block von der Schattenseite her (Attribut `moos`) statt nach Rauschen: Das Rauschen gab Flecken
  wie ein Tarnmuster. Der Nahbereich endet bei 43 statt 48 m (Ecken quer).
- Spiel: `unpackModel` übergeht `self8`, wenn einem Modell `prims` und `tubes` fehlen: Die Fichten waren je nach Drehung
  schwarz. Gelöst in den Daten (`prims: []`), `src/` unverändert. Dazu Kontrast 1,7 im Eigenlicht (`KONTRAST`).
- Die Felstextur ist auch auf dem Desktop 512²: Mit 1024² wären es 219 statt 214 MB.
- Kosten: `../messwerte.md`, alle Grenzen eingehalten.

**1.1.2027, Blick auf die ersten Spielbilder (Auftraggeber-Seite), C und D freigegeben.** Vor C zu beheben:
- **F1 Felsen sind das schwächste Teil.** Im Spiel wirken sie wie helle Papierklötze mit verwaschenen grünen Flecken
  und gelben Sprenkeln (270: fast weiss, heller als alles ausser dem Strahl; 090 und 180: blauvioletter Kristall mit
  grünem Deckel). Neben den scharfen Fichten fällt die weiche 512²-Textur ab. Ziel: dieselbe Handschrift wie die
  Fichten, also ebene Flächen in drei klaren Tönen der Palette (Licht, Mittel, Schatten), Moos als eigene, scharf
  begrenzte Flächen, keine Sprenkel, kein Rauschen. Hellste Felsfläche höchstens so hell wie der helle Boden plus
  rund 10 L. Wenn das ohne Textur geht (Farbe je Fläche), ist es auch billiger; sonst die Textur so backen, dass die
  Kanten hart bleiben.
- **F2 Boden im Panorama.** Die Pfadränder zeigen Treppen (000, 180), Schattenränder und die Flecken in 090 sind
  ausgefranst, dort liegt eine blaue Form mit zwei Glanzstrichen, die wie ein Teich aussieht. Regel wie am Strand: Im
  Umkreis, den das Handy von oben zeigt, trägt das Panorama nur grosse, weiche Formen; alles Scharfe kommt aus den
  Ebenen. Pfad mit weichem Rand oder breiterem Verlauf, Schattenränder weich. Früh mit einem Ausschnitt in Endqualität
  prüfen, was davon nur am Vorschau-Rauschen liegt.
- **F3 Glühwürmchen:** im Bild sollen 4 bis 8 gleichzeitig leuchten, gut sichtbar, ohne mehr Partikel (länger an,
  etwas grösser, dichter an der Bühne). Obergrenze 50 bleibt.
- Gut und so lassen: Fichten (nah und flach), dunkler Kopfring, ruhige Fläche unter dem Brett.

**1.1.2027, F1 bis F3, Teile C und D umgesetzt.** Bilder in `tools/blender/out/forest/spiel/` (nicht im Git), Kosten in
`../messwerte.md`.
- **F1:** Felsen, Stümpfe, Stamm, Farne, Gras, Kiesel bis 25 m sind ein Netz mit gemalten Farben je Ecke (`kulisse.py`),
  ein Modell in `paintedInstances`; keine Felstextur, kein `bakedMesh`. Im Spiel gemessen: Felsflächen (95 %) L 52 bis 56,
  heller Boden L 46 bis 51. Nur die schmalen Kantenlichter liegen mit L 59 bis 62 um 11 bis 16 darüber.
- **F2:** Der Boden im Panorama hat nur noch weiche Felder. Die Treppen kamen vom Zellmuster im Material, nicht vom
  Vorschau-Rauschen (Ausschnitt in Endauflösung, 32 Abtastwerte). Die blaue Form in 090 ist der gewollte Tümpel (AD 3.5,
  Blickpunkt 2), jetzt mit Spiegelbild des Monds. Der Pfad verliert sich ab 20 m im Wald.
- **F3:** `glowParticles` mit `on` 0.8 (eigener Commit 3266ffc), Schwärme an den Blickpunkten. Gerechnet über 120 s, ohne
  Verdeckung durch Bäume: in den vier Hauptrichtungen im Mittel 5 bis 6 (meist 3 bis 8), in den Diagonalen 3 bis 5.
- **E8 und Ferne:** `himmel: 'mondnacht'` mit eigener Stil-Option `nacht` (nur `forest`), `plan('forest')` unverändert
  13 Schritte. Der gemalte Mond steht 4,3° hoch statt 32°: Flach sieht das Handy unter der Kopfzeile nur bis 6° über den
  Horizont, höher wäre er nie im Bild. Die Lampe der Szene bleibt bei 45°. Durchmesser 1,9°.
- Offen für die Gestaltungsprüfung: quer flach stehen die Gipfel hinter der Kopfzeile; die Ferne ist am Handy weicher als
  die Modelle davor (nur `base`, wie am Strand); 270 ist flach eine geschlossene Waldwand mit wenig Tiefe.
