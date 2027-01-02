# 04 – Der alte Lavasee mit neuem Shader

Status: umgesetzt am 2.1.2027 (Etappen 0 bis 3), bereit für das Review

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

**2.1.2027, Umsetzung (Claude Opus 5.6).** Etappen 0 bis 3 in 29134a2, d866ed1, 8a0c30f, 72911ae; Masse in
`../messwerte.md`, «Lavasee (Ticket 04)»; Bilder in `tools/blender/out/volcano/spiel/see/`; Probe `tests/see-probe/`.

Erfüllt: alle Zeilen «Prüfwerte See», Bildzeit in allen vier Lagen unter dem Ziel (Richtwert, hochkant von oben
Welt + 0,10 ms), 76 Zeichenaufrufe, `base` unverändert, Einblenden ohne Sprung, andere Himmel bitgleich.

Verfehlt oder anders als verlangt:

- **Etappe 3, «höchstens 20 Bildpunkte» gegen Etappe 2: 63 bis 225 je Lage.** So viel macht schon eine andere Zahl Ecken
  derselben Scheibe aus (67 bis 166); deckend gegen durchsichtig bei gleichem Netz sind es 0 bis 2.
- **Texturzugriffe:** 9 auf offener Fläche, aber 10 bis 11 in einer Blase und 15 im Saum am Fels (Grenze 10). Blasen und
  Ufer sind wie verlangt Zeile für Zeile die alten.
- **Grafikspeicher 46 MB**, an der Grenze, über dem Ziel von 45. Ohne die Textur der alten Felsen (Ticket 05) werden es 45.

Entscheide:

- Ebenen, Feuer und Panorama sind die des alten Stands, nicht die Kulisse der ersten Fassung: So unterscheiden sich alt
  und neu allein im See. Der gemalte See unter der Ebene ist darum noch der alte, nicht der Grund ohne Fugen (V5); den
  bringt Ticket 05 mit dem neuen Rendern, ebenso das Register für Hang und Feuer.
- Verzerrung: zwei Oktaven gebacken, die dritte aus der Rauschtextur (ein Zugriff mehr als im Prototyp). Mit allen dreien
  in 256² Texeln bekamen die Risse sichtbare Knicke.
- Die Zelltextur hat ein Byte je Texel (Rot in WebGL 2, Luminanz in WebGL 1) statt RGBA, sonst wären es 47 MB. Der See
  läuft auch in WebGL 1 (geprüft mit gesperrtem WebGL 2).
- Glut des Netzes mal 0,88, damit der Median stimmt; Blasen und Saum unverändert.
- Der Streifen von 0,2 m, in dem Ring und Kern überlappen, zeichnet nur neben dem deckenden Kern. Durchsichtig lägen dort
  beide übereinander, beim Einblenden ein feiner Ring.
- Spritzer und Funken, die in die Oberfläche tauchen, rücken in der Tiefe vor den Kern: Er schreibt neu Tiefe und schnitte
  sie an.

Offen: gültige Bildzeiten (Review), Ansicht am Poco. `welt-4` ist im Bildvergleich gewollt rot, Referenzen nicht neu
geschrieben.
