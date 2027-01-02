# 02 – Szene, Kulisse, erster Blick ins Spiel

Status: umgesetzt; das Zielbild hat der Nutzer am 2.1.2027 verworfen (Spec Fassung 2, Tickets 04 und 05)

Grundlage: `../spec.md` (V1 bis V14, V16), `../konzept-art-direction.md` (Fassung 3), `../konzept-szene-technik.md`
(Fassung 2). Vorlage: die Szene des Walds unter `tools/blender/szenen/forest/` (`szene.py`, `kulisse.py`, `ferne.py`,
`skybox.json`), `tools/blender/stile.py`, `tools/blender/kopflos.py`, `tools/blender/vorschau.py`.

## Vorrang des Walds

- Läufe über `tools/leise.sh` mit `LEISE_VORRANG=900`.
- Schreiben und Blender ohne Rendern (Netze bauen und ausgeben, unter einer Minute, Priorität Idle) jederzeit.
- **Rendern erst nach Freigabe durch die Orchestrierung.** Dann: Prozessor, ohne Oberfläche, ein Blender-Prozess,
  `--python-exit-code 1`, Priorität BelowNormal oder Idle, im Hintergrund mit Protokolldatei.

## Was zu tun ist

1. Stil `krater` in `stile.py`, Szene unter `tools/blender/szenen/volcano/` (neu; die alte Fassung bleibt packbar, V2).
2. See nach V3 bis V5: Platten nach Ringen, Glimmen und offene Glut nach den Helligkeiten der Spec, Altkruste.
3. Kulisse nach V9 als ein Modell in `paintedInstances` (Ziel 7 200, höchstens 9 000 Ecken) mit `glut8` für `pulse`:
   Fugen mit gezeichnetem Ufer, vier Inseln (V6), Säulen und Blöcke bis 30 m. Modell mit `prims: []` (Lehre aus dem
   Wald: sonst übergeht `unpackModel` das Eigenlicht).
4. Hang nach V7 und V8 («ein Material, fünf Bilder», 44 Nester, Kegel im Sattel), Feuernester nach V12, Funken nach
   V11.
5. **Früh ins Spiel:** Sobald die Kulisse steht, mit einem Platzhalter-Panorama packen und die Ebenen im Spiel ansehen
   (Handy hochkant von oben zuerst), bevor gerendert wird. Nach der Freigabe Vorschaulauf, packen, Spielbilder: acht
   Richtungen von oben, vier flach, eines quer, je neben dem alten Vulkan, nach `tools/blender/out/volcano/spiel/`.
6. Kosten im Spiel messen (wie Ticket 01) und gegen den Kostenrahmen stellen; die stille Fassung A und die bewegte
   Fassung B je einmal.

## Abnahme

- Masszahlen der Spec an den Spielbildern gemessen (V3: Fugenstücke von oben, V4: Glutfläche und ruhige Fenster, V5:
  Helligkeiten am Brettumriss, V7: Nester je 27°), mit Ist und Soll in `../messwerte.md`.
- Kostenrahmen eingehalten oder die Abweichung mit Vorschlag gemeldet.
- `node --test tests/logic.test.mjs` grün, Konsole leer. Lokal committen, kein Push.
- Danach Gestaltungsprüfung durch Fable an den Spielbildern (Ticket 03), **vor** dem Endrendern.

## Kommentare

**2.1.2027, Umsetzer (Opus 5.6): Szene, Kulisse, Nester und Panorama stehen im Spiel, Zahlen in `../messwerte.md`.**

Abweichungen vom Ticket und von der Spec:
- Die Szene liegt unter `tools/blender/szenen/krater/`, nicht `szenen/volcano/`: Szene und Stil heissen gleich (`krater`), und die
  alte Szene bleibt unberührt packbar. `szenen/volcano/skybox.json` zeigt mit `daten` auf `sky/krater`.
- Kein Platzhalter-Panorama: Die Freigabe zum Rendern kam vorher, und ein ganzes Panorama dauert nur rund fünf Minuten.
- Glut: eine Welle über den längsten Weg im Fugennetz statt alle 20 m. `glut8` kann keinen Sprung der Phase halten, ohne
  dass ein Dreieck dazwischen die ganze Welle zeigt.
- Auf dem Hang stehen keine gemalten Blöcke mehr (Grund unten).

**2.1.2027, Lehren aus dem Wald** (`skybox-wald/diagnose-07.md`, «Was die anderen Welten daraus lernen»), auf Hinweis der
Orchestrierung geprüft und umgesetzt, bevor neu gerendert wurde:
1. Fächer: Der erste Stand hatte denselben Fehler (25 verkehrte Dreiecke). `kulisse.py` zerlegt Flächen jetzt mit `faecher()`
   (Startecke suchen, sonst Ohren abschneiden). Dazu zwei Ursachen, die der Fächertest allein nicht sieht: Haarfugen, Saum und
   Schwefel lagen auf derselben Höhe, und breite Fasen (`_fasen`) klappten an kurzen Kanten über die Nachbarfläche. Jede
   Lage hat nun ihre eigene Höhe, Fasen werden schmaler versucht, und der Bau bricht bei deckungsgleichen Flächen ab.
2. Freistehendes zwischen Naht und Schale: 78 gemalte Blöcke am Hang entfernt (sie wanderten um 1,7, P90 2,6 Pixel). Rinnen
   flacher und rund. Flammen zeichnet das Spiel; der Kegel steht hinter der Schale.
3. Die Glättung der Tiefe ist unverändert.
4. Geprüft unter dem Schwanken von oben und flach. Die Skripte sind Kopien aus der Diagnose und nicht im Repo; die Probe
   kommt mit dem Wald-Branch.

Offen für die Gestaltungsprüfung (Spielbilder `v5_*`, `v5flach_*`, `v5quer_000`, Bögen und Vergleich mit dem alten Vulkan unter
`tools/blender/out/volcano/spiel/`):
- Glutfläche unter dem Soll (1,1 bis 4,6 statt 5 bis 9 %), am wenigsten bei 135 und 180 (Rinnenhang, absichtlich kühl). Mehr
  Glut oder das Soll ändern?
- Ruhige Fenster im unteren Band bei 045 und 225 unter 75 %.
- Helligkeit am Brettumriss an 3 bis 20 % der Stellen weniger als 10 L über dem Brett.
- Sechs Fugen mit geraden Stücken über 1,8 m.
- Flach: Der Hang ist in `base` weich (Auflösung der Textur); die Rinnen bei 135 bis 180 werden nach oben breit wie ein Y; schwacher
  Fleck in der Mitte des Sees senkrecht unter dem Brett.
