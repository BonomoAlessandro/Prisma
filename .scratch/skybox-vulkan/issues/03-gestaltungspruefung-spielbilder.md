# 03 – Gestaltungsprüfung an den Spielbildern

Status: ready-for-agent

Grundlage: Stand `676e5aa` auf `feature/skybox-vulkan` (Vorschauqualität, Tickets 01 und 02), `../spec.md`,
`../konzept-art-direction.md` (Fassung 3), `../messwerte.md`. Vorlage für Form und Strenge:
`../../skybox-wald/pruefung-02.md`.

Fable prüft, **bevor** voll gerendert wird. Geprüft wird an Bildern aus dem Spiel, Handy hochkant zuerst (von oben,
dann flach), je neben dem alten Vulkan und neben dem Strand (Massstab des Nutzers) und dem neuen Wald.

## Fragen

1. **Studio-Niveau:** Würde ein erstklassiges Studio dieses Bild so ausliefern? Wo nicht, was genau fehlt (Form,
   Farbe, Licht, Lesbarkeit, Zeichenstil gegenüber der Strandinsel)?
2. **Wünsche des Nutzers:** «ich möchte den lavasee behalten» und zum Sandhang mit Feuernestern: «es soll runherum
   bleiben». Liest man den See von oben als Lavasee? Liest man die Wand flach als Sandhang mit Feuern rundum (Darvaza),
   in allen Richtungen?
3. **Spiel zuerst:** Brett, Steine und farbige Strahlen auf vollen Brettern (mehrere Level, auch rote, orange und gelbe
   Strahlen vor der Glut), Kopfzeile und Knopfleiste lesbar, ruhige Fenster.
4. **Masszahlen der Spec**, die der Umsetzer als verfehlt meldet: Glutfläche 1,1 bis 4,6 % (Soll 5 bis 9), offene Glut
   L 46 bis 53 (Soll 52 bis 60), ruhige Fenster unten bei 045 und 225 (65 bis 70 %, Soll 75), Stellen am Brettumriss
   mit weniger als 10 L Abstand (3 bis 20 %), 0,4 bis 1,3 % unter L 10, sechs Fugen mit geraden Stücken über 1,8 m.
   Je Zahl: nachbessern, oder ist das Soll falsch?
5. **Vom Umsetzer gemeldet:** Hang in `base` weich, Rinnen Y-förmig, schwacher Fleck senkrecht unter dem Brett.
6. **Bewegung:** Glut (`pulse`), Feuernester, Funken: an einer Bildfolge beurteilen, nicht am Standbild. Dazu die
   Lehren aus dem Wald (`C:\workspace\custom\prisma\.scratch\skybox-wald\diagnose-07.md`, letzter Abschnitt): Flackern
   und Wackeln unter dem Schwanken der Kamera.

## Ergebnis

`../pruefung-01.md`: Urteil zuoberst (für das Endrendern abgenommen / mit Auflagen / nicht abgenommen), dann Muss und
Soll mit messbarem Kriterium und Bildbeleg, dann Entscheide zu Frage 4, dann die Liste für den Nutzer am Poco. Nichts
am Code, an Daten oder an der Szene ändern.
