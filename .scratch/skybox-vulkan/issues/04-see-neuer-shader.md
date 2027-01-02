# 04 – Der alte Lavasee mit neuem Shader

Status: ready-for-agent

Grundlage: `../spec.md` (Fassung 2: V2 bis V5, V12, Prüfwerte See, Kostenrahmen), `../konzept-szene-technik-3.md`
(«T3»: Abschnitte 3, 4, 9, 10, 11), Vorlage `../prototyp-3/` (`proto.js`: Shader und Texturen des Prototyps «p7»;
`masse.js`: die Masse; `zeit.js`, `lauf.mjs`: Zeitmessung; `flimmern.js`). Die Skripte liefen zur Laufzeit in der
Seite gegen den alten Vulkan der Hauptkopie; sie sind Vorlage, kein fertiger Code.

Ziel: Der See sieht aus und bewegt sich wie der alte, kostet aber ein Siebtel. **Massstab ist der alte See**, nicht
ein neues Zielbild. Nichts am Aussehen «verbessern» (V14 der Spec).

## Vorrang des Walds

Läufe über `tools/leise.sh` mit `LEISE_VORRANG=900`. Dieses Ticket braucht kein Rendern in Blender.

## Etappen (je ein eigener Commit)

0. **Basis.** Register (`tools/blender/szenen/volcano/skybox.json`) auf den alten See und die alten Feuer stellen
   (Werte in T3, Abschnitt 10), packen. Der gemalte See des ersten Stands wird zum Grund unter der Ebene: schwarze
   Kruste ohne Fugen (V5); solange nicht neu gerendert ist, darf das Panorama des alten Vulkans als Platzhalter
   dienen. Masse und Bildzeit des alten Sees festhalten. *Kriterium:* Masse auf ± 1 Punkt wie in T3, Abschnitt 4.
1. **Texturen.** `cellTile`, `noiseTile`, `warpTile` als reine Funktionen (ohne `THREE`, ohne Seite lauffähig), in
   Häppchen gerechnet wie `rockOutline`. Node-Tests: kachelt nahtlos, Abstand an Zellgrenzen 0, gleicher Seed gleiche
   Bytes. *Kriterium:* kein Häppchen über 4 ms am Desktop.
2. **Shader des Sees (p7).** Zellen, Rauschen und Verzerrung aus den Texturen, Verformen (`plates.bend`),
   Kantenglättung in der Ferne mit Mipmaps. Blasen, Ufer, `calm`, Spritzer, Funken bleiben. Glutrampe so stellen, dass
   der Median der Glut auf dem alten liegt (V4). Schema (`plates.tile`, `plates.bend`) und `tests/logic.test.mjs`
   nachführen. *Kriterien:* alle Zeilen der Tabelle «Prüfwerte See» der Spec; alle anderen Himmel im Bildvergleich
   bitgleich.
3. **Kern deckend, Ring durchsichtig.** Naht überlappend (Ring beginnt 0,2 m innerhalb des Kerns). Einblenden beim
   Laden und beim Himmelswechsel ohne Sprung: in der Zeit prüfen (Bildfolge über das Einblenden), nicht am Standbild.
   *Kriterien:* Bild gegen Etappe 2 höchstens 20 Bildpunkte mit mehr als 2 Stufen Abweichung je Lage; kein Sprung
   beim Einblenden.

## Bilder (nach `tools/blender/out/volcano/spiel/see/`)

- Bildpaar links alt, rechts neu, gleiche Ansicht und Spielzeit: hochkant von oben in vier Drehungen, flach in zwei,
  quer eines.
- Bildfolge von oben, 6 Bilder alle 2 s, Zeilen alt und neu.
- Ein Ausschnitt 1:1 von oben und einer flach (ferne Fugen).

## Messen

- Zählen: Zeichenaufrufe, `base`, Grafikspeicher (mit gerechneten Texturen).
- Bildzeit: vom Umsetzer als Richtwert (allein, ohne `LEISE_ART`, abwechselnd gegen «Welt ohne Ebenen», vorher prüfen,
  dass kein Blender läuft); gültig ist die Messung des Reviewers.
- Tests gezielt: Node-Tests der geänderten Teile; Bildvergleich `--nur` für Abläufe mit Vulkan und eine Stichprobe der
  anderen Himmel, `--sprache de --groesse handy,quer,poco --gpu`. Referenzen nicht neu schreiben.

## Nicht in diesem Ticket

Hang, Feuerdaten, Kulisse, Panorama (Ticket 05). Stufe 3 «Panorama zuletzt» (V13). Verfeinerungen (V14).

## Kommentare
