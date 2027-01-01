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
- **Danach anhalten und berichten.** Das Endrendern gebe ich nach einem Blick auf die Spielbilder frei.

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
