# 05 Nachbesserung und Endfassung

Status: ready-for-agent

Blocked by: 04

Spec: `../spec.md`. Mängelliste: `../pruefung-02.md` (Urteil: für die Endfassung abgenommen mit Auflagen).

## Umfang, in dieser Reihenfolge

**A. Nachbesserung in Vorschauqualität**
- Muss M1 bis M3 und Soll S1 bis S5 aus `../pruefung-02.md`, je gegen das dortige «Behoben, wenn» gemessen.
- Entscheide der Prüfung gelten: Pinsel am Handy aus; Mond 1,9° auf 4,3° bleibt; Zahl der Glühwürmchen und `on` 0.8
  bleiben, nur die Farbe wird gelbgrün; sechs Modelle, kein siebtes.
- Kostenrahmen der Spec bleibt hart. Reserve laut Prüfung: 1194 Ecken, 0 Zeichenaufrufe, 0,06 ms quer.
- Spielbilder neu (Handy von oben in acht Drehungen, flach in vier, quer flach), Übersichten neu.
- **Danach anhalten und berichten.** Das Endrendern (Teil B) startet erst auf das Go des Nutzers (1.1.2027,
  wörtlich: «pausiere auch vor dem endrendern des waldes»).

**B. Endfassung**
- Endrendern in voller Qualität (CPU, ein Blender-Prozess), Streifen, Tiefe, Ebenen, Packen.
- Spielbilder der Endfassung, Kosten neu messen (`base`, `hd`, Grafikspeicher, Aufrufe, Ecken, Bildzeit) und in
  `../messwerte.md` gegen Basis und Rahmen stellen. `node --test tests/logic.test.mjs`.

## Nicht in diesem Ticket

Brettfarbe (E11, eigener Schritt danach), Referenzen des Bildvergleichs, README, Aufräumen der alten Fassung.

## Fertig, wenn

- Alle Muss-Punkte nach Messwert behoben, jede Abweichung benannt.
- Die Endfassung läuft im Spiel ohne Meldungen in der Konsole, Kosten im Rahmen.
- Lokal committet auf `feature/skybox-wald` (kein Push).

## Comments

**1.1.2027, Teil A umgesetzt (Vorschauqualität, Stand `f1376731`), angehalten vor dem Endrendern.** Kosten: `../messwerte.md`.

| Punkt | Behoben, wenn | Gemessen |
| --- | --- | --- |
| M1 Pfad | Übergang ≤ 8 px | 000: 4 und 0, 180: 7 und 0, 135: 6 px (bei y 1800; bei y 2000 liegt kein Pfad mehr) |
| M1 Ufer | ≤ 8 px | Tümpel: Wasser zu Saum und Saum zu Boden je 2 bis 4 px. **Bach: aussen noch rund 25 px weich** (nasser Boden im Panorama, 090 links und 135) |
| M1 Boden | > 85 % unter 8 L | 88 bis 96 % |
| M2 | Tümpel ≤ L 66, Form nie breiter als 12 und höher als 5 CSS-px | L 63,8; Striche höchstens 2,9 hoch |
| M3 Boden | ≥ L 44 | Mittel rund 48 |
| M3 Umriss | 85 %, Diagonalen 60 % | 92 bis 97 %, Diagonalen 90 bis 94 % (wahre Brettecken; mit dem Viereck der Prüfung 41 bis 47 %) |
| S1 | Anschnitt ≤ L 50, eine Gruppe in 270 ≤ L 48 | höchstens 49; rechte Gruppe 42 |
| S2 Anteil | warm ≥ 1 % je Drehung | 2,6 bis 5,4 %; ohne den Pfad 090 1,4, 270 1,3, sonst 0,0 bis 0,6 % |
| S2 Kern | Sättigung ≥ 0,3 bei ≤ L 90 | L ≤ 83, Mittel 0,31, aber 16 von 31 Kernen darunter (ab 0,22): **nur teilweise** |
| S3 | Mittel L 10 bis 16, 95 % unter 26, Spanne ≤ 15 | 10,6 bis 12,5, **045: 9,3**; höchstens 18,8; höchstens 14,1 |
| S4 | Wald dahinter ≥ 12 L heller | 000 rund 12, 090 10 bis 17; 270 zeigt keine Lücke |
| S5 | gezeichnet oder weg | gezeichnet, gedämpfte Striche |

Nicht gemacht (Kann): Hof um den Mond, Nebelbank in 270. Der Pfad hat weiter Sättigung 0,15.

**2.1.2027, Teil B umgesetzt (Endfassung, Stand `efaca6d9`).** Kosten und Verfahren der Umriss-Messung: `../messwerte.md`.

| Rest | Behoben, wenn | Gemessen an der Endfassung |
| --- | --- | --- |
| M1 Bach | Übergang ≤ 8 px (090 links, 135) | 4 bis 6 px. Ursache war das abgesenkte Bachbett im Panorama unter dem ebenen Netz; der Boden ist dort jetzt eben. Wo in 135 ein Schlagschatten ans Ufer grenzt, bleibt dessen Rand weich |
| S2 Kern | Sättigung ≥ 0,3 bei ≤ L 90, alle | **nicht für alle:** in den acht Bildern 16 von 19 Kernen (die übrigen 0,27, 0,296, 0,298), höchstens L 84; über die Zeit gerechnet 97 %, kleinster Wert 0,23 (Teil A: 15 von 31) |
| S3 045 | Mittel L 10 bis 16, Spanne ≤ 15 | 10,1 und 14,5; alle acht: Mittel 10,1 bis 12,3, Spanne höchstens 14,5 |

Zu S2: Das Licht wird zum Untergrund addiert. Über dem hellen Boden der Lichtung (ab L 44) erreicht keine erlaubte Farbe
0,3. Die Schwärme stehen deshalb neu vor Schatten, Fels und Waldrand. Dadurch sind im Mittel weniger zu sehen (Summe der
acht Ansichten 18,2 statt 21,7). Für alle ginge es nur mit negativem Blau (`[0.24, 0.26, -0.05]`, gerechnet ≥ 0,31); das
lässt `tools/sky-schema.mjs` nicht zu (`isColor`, Werte ≥ 0).

Kontrolle der übrigen Punkte: Umriss 91 bis 97 %, Diagonalen 89 bis 94 %; heller Boden 87 bis 95 % unter 8 L; warm 2,6 bis
5,5 %; angeschnittene Felsen L 49 (95 %), rechte Gruppe in 270 L 41; Pfad 0 bis 5 px. Nebenbei behoben: Grashalme, die
am Tümpel durch einen kleinen Stein stachen.
