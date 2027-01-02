# 01 – Etappe 0 am alten Vulkan, Spielcode

Status: ready-for-agent

Grundlage: `../spec.md` (V10, V12, V15, Kostenrahmen), `../konzept-szene-technik.md` (Etappe 0, Fassungen A und B),
Vorlage für Werkzeuge und Messweise: `../../skybox-wald/messwerte.md`, `tests/himmel-kosten.js`.

Arbeitskopie `C:\workspace\custom\prisma-vulkan`, Branch `feature/skybox-vulkan`. Die Hauptkopie
`C:\workspace\custom\prisma` gehört dem Wald und wird nur gelesen.

## Vorrang des Walds

- Jeder Lauf über `tools/leise.sh` mit `LEISE_VORRANG=900`; Läufe mit Zeitmessung allein (ohne `LEISE_ART`), alle
  anderen leicht.
- Blender rendert in diesem Ticket nicht.

## Was zu tun ist

1. **Gültige Basis messen** (alter Vulkan, Stand des Branches): Dateigrössen, Grafikspeicher, Zeichenaufrufe, Partikel,
   Bildzeit hochkant von oben, hochkant flach, quer; dazu «Welt ohne Ebenen» (die harte Grenze hängt daran). Gleiche
   Messweise wie beim Wald, Ergebnis in `../messwerte.md`. Spielbilder des alten Vulkans (acht Richtungen von oben, vier
   flach, eines quer) nach `tools/blender/out/volcano/spiel/alt_*.png` als Vergleich für später.
2. **Spielcode nach V15**, je eigener Commit mit Schema und Tests:
   - Option `pulse` an `paintedInstances` (rund 30 Zeilen, Modellfeld `glut8` mit Stärke und Phase je Ecke). Ohne die
     Option bleibt der Shadertext gleich: Wald und Strand vorher und nachher als Bild belegen und den Shadertext
     vergleichen.
   - `fireNests` ohne leere Netze (rund 8 Zeilen).
   - `tests/logic.test.mjs:2407` bis `:2434` umstellen (verlangt heute `lavaPool` und `bakedMesh` im Register).
   - `lavaPool` und `lavaShore` bleiben im Code.
3. **Ausprobieren am alten Vulkan, nur über Daten** (nichts davon bleibt in den gepackten Daten des Branches):
   - `pulse` an einem kleinen Probenetz mit Fugen: Bildzeit gegen dieselbe Kulisse ohne `pulse` (Fassung B gegen A).
   - zwei Ebenen `fireNests` und `fireNests` ohne Flammen: laufen sie, was kosten sie.
   - `fireNests` mit 120 Zungen in 44 Nestern: Bildzeit und Zeichenaufrufe.
   - Ruhe-Bildrate 30 (ADR 0009): bleibt sie mit `pulse` ungestört?
4. **Urteil:** Hält der Kostenrahmen der Spec mit den gemessenen Werten? Welche Zahl der Spec ist zu ändern? Wo eine
   Schätzung des Konzepts nicht stimmt, steht es mit Mass in `../messwerte.md`.

## Abnahme

- `node --test tests/logic.test.mjs` grün; Konsole bei allen Spielbildern leer.
- Wald und Strand ohne `pulse` bis auf Rauschen gleich (Bildpaar, Differenz genannt).
- Messwerte und Urteil in `../messwerte.md`, Kommentar hier. Lokal committen, kein Push.

## Kommentare

**2.1.2027, Umsetzer (Opus 5.6): erledigt.** Alles mit Zahlen in `../messwerte.md`.

- Spielcode: `be7c3ac` (`pulse`), `40b6dd4` (`fireNests` ohne leere Netze), `02778fb` (Test ohne Register). Logiktests grün (2110).
- Basis: von oben 3,85 / 3,89 ms, ohne Ebenen 1,83 / 1,86 ms. Spielbilder `alt_*.png` liegen unter
  `tools/blender/out/volcano/spiel/` (nicht versioniert).
- Probe B gegen A: kein messbarer Unterschied, rund 1,9 ms von oben, Ruhe-Bildrate 30,1. Die Probedaten sind wieder entfernt.
- Urteil: Der Kostenrahmen hält, keine Grenze ist zu ändern.
- Wald und Strand: Shadertext gleich, Bilder bis auf das Rauschen der Aufnahme gleich (Gegenprobe gemessen).
- Dazugekommen: `tests/himmel-anteile.js` (Bildzeit je Ebene) und `tests/himmel-bilder.mjs` (viele Ansichten in einem Lauf).
