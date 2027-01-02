# 02 – Szene, Kulisse, erster Blick ins Spiel

Status: ready-for-agent (nach Ticket 01)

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
