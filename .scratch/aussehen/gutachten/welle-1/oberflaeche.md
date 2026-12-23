# Neubenotung «Oberfläche» nach Welle 1 (23.12.2026, Stand e04ec31, nur Handy)

**Note neu: 6,5** (21.12.2026: 6,5). Massstab unverändert, beurteilt nur hochkant (390 × 844 und `poco`).

## Urteil

Die Note bleibt, weil Welle 1 die Oberfläche nicht angefasst hat: Im Stil der Oberfläche sind seit der Basis vier
Zeilen dazugekommen (der Füllring beim langen Drücken, `src/stil/oberflaeche.css` 136–139), `index.html` und
`src/seite/oberflaeche/` sind unverändert. Tafel, Kopfzeile, Knöpfe, Menü und Übersicht sehen in den Bildern aus wie am
21.12. Geändert hat sich, was um sie herum geschieht, und das wirkt in zwei Richtungen. Besser: Der Levelwechsel dauert
von «Weiter» bis spielbar noch 1,1 statt 3,5 Sekunden, die Kopfzeile fehlt dabei nur noch rund 0,25 statt 2,5 Sekunden,
und die Tafel kommt nach einem Moment, der jetzt einen Aufbau hat (Einatmen, Stoss, Akkord, Welle). Schlechter: Neben
den neuen Steinen, dem farbigen Licht und der Welle fällt die Oberfläche stärker ab als vorher. Die Tafel ist weiter
ein Block in 12 px, der in 0,9 s einblendet, die vier Zeichen unten rechts verschwinden auf Sand und Lava, kein Knopf
antwortet auf den Finger. Dass nur noch das Handy zählt, hebt sich auf: Der schwerste Teil von G1 (Tafel auf dem Brett)
war ein Desktop-Befund und fällt weg, dafür wiegen Umbruch des Titels, kleine Schrift, kleines «Weiter» und fehlender
Druckzustand am Handy schwerer.

## Frühere Befunde

- **G1 «Gelöst»-Tafel: offen** (P6, im Dorf P5). Block in einem Zug, 12 px, runder Hof als Fleck auf Wasser und Sand:
  `neu/boegen/eng-loesung-meer.jpg` (9,27–9,60 s), `neu/ganz/welt-2-geloest.jpg`, `welt-3-geloest.jpg`. Zeit in der
  Übung steht weiter da («0:11 Zeit», Film uebung-1-hoch 20,5 s). Die Tafel kommt rund 0,4 s früher als vorher (letzter
  Zug 8,18 s, erste Spur 9,27 s; vorher 8,22 und rund 9,8 s), also bei Akkord plus 0,9 s wie geplant.
- **G2 Flächen: offen** (P6). Hof hinter der Kopfzeile als dunkler Fleck auf Sand und Strand (`neu/ganz/welt-3-ruhe.jpg`,
  `referenz/poco-welt-2-nach.jpg`), graues Oval in der Reise (`referenz/handy-reise.jpg`), Knöpfe ohne Fläche.
- **G3 Knöpfe: offen** (P6; «Üben» als Hauptknopf P7a). In `src/stil` weiter kein `:active` und kein `hover: hover`.
  «Üben» und «Gleich los» gleich gewichtet (einstieg-hoch 60,0 s). Der neue Druckzustand aus P3 gilt nur für Steine.
- **G4 Übergänge: teilweise, aber nicht durch die Oberfläche.** Der Levelwechsel ist kurz geworden
  (`neu/boegen/welt-3-hoch-wechsel.jpg` gegen `material/boegen/welt-2-hoch-wechsel.jpg`). Offen bleiben die doppelten
  Schichten am Einstieg (einstieg-hoch 73,3 s: Titel zweimal, Kapiteltext, Sternleiste und Band über dem Brett) und die
  zwei Schriftzüge zwischen Start und Menü (7,25 s). **Im Konzept steht G4 in keinem Paket.**
- **G5 Typografie: offen** (P9, Welle 3). Der Titel bricht am Handy um (`referenz/handy-welt-1-nach.jpg`,
  `neu/ganz/welt-6-geloest.jpg`), die Zeile «Ziele 0 / 3 · Leicht» ist 11 px in Schnitt 300, der Kicker der Reise kaum lesbar.
- **G6 Kopfzeile: offen** (P6 als Frage, Dorf P5). Im Dorf drei Zeilen und drei Punktreihen (`referenz/handy-dorf-uebung-2.jpg`).
- **G7 Marke: offen** (P7b/P9, Welle 3). Fächer am Start rund 50 px (`referenz/handy-start.jpg`).
- **G8 Zeichen: offen** (P6; Hand P5). Zeichen 18 px mit Strich 1,2, am Handy rund 12 px sichtbar; schwarze Scheiben
  in der Reise; die Hand deckt gut anderthalb Felder (`referenz/handy-dorf-uebung-1.jpg`).
- **G9 Schwarz nach «Üben»: offen** (P7a). Von «Üben» (61,5 s) bis zur Übung (74,1 s) 12,6 s, davon rund 62,5 bis 66 s
  nur der Wagen auf Schwarz (einstieg-hoch 64,5 s). Vorher 13,1 s.
- **G10 Akzent je Welt: zurückgestellt** (Konzept «Zurückgestellt»), unverändert.
- **U-E1 neuer Startbildschirm: nicht Teil von Welle 1** (P7b). **U-E2 leere erste Sekunden: offen**, in keinem Paket
  genannt, löst sich mit P7b (einstieg-hoch 0 bis 2 s leer). **U-E3 Stufe für den Weltabschluss: offen** (P6): «Der
  Wald leuchtet» ist dieselbe Tafel (`neu/boegen/reise-hoch-loesen.jpg`, 10,0 s).

## Neu aufgefallen

1. **Die alte Tafel steht als Geist über dem neuen Level.** Sie blendet weiter in 0,9 s aus, das Brett ist aber nach
   0,35 s leer und baut sofort neu auf. Bei 13,15 s stehen die Kopfzeile des neuen Levels, fallende neue Steine und
   blass «Gelöst · 0:05 · 8 Drehungen · Weiter» zugleich im Bild (Film welt-3-hoch, Bild 0745; `neu/boegen/eng-wechsel-sand.jpg`
   12,93–13,12 s). Die Oberfläche ist jetzt langsamer als das Brett.
2. **Die Kopfzeile blinkt im Wechsel.** Sie blendet aus und nach rund 0,25 s wieder ein (welt-3-hoch 12,7 bis 13,15 s).
   Vorher war es eine Pause, jetzt liest es sich als Flackern. Besser bleibt sie stehen und tauscht nur den Text.
3. **«Weiter» ist am Handy klein und sitzt über «Neustart».** Der Hauptknopf misst 112 × 44 px
   (`referenz/handy-welt-4-nach.jpg`), 13 px darunter beginnt die Tippfläche von «Neustart», fast genau unter seiner
   Mitte (x 202 gegen 195; `tipps.json` von bedienung-hoch). Im Menü ist derselbe Knopf 358 px breit.
4. **Die vier Zeichen sind auf den hellen und bunten Welten kaum zu finden** (`referenz/handy-welt-3-vor.jpg`,
   `neu/ganz/welt-4-geloest.jpg`: «Neustart» geht in der Lava unter). Neben den jetzt kräftigen Steinen fällt das mehr auf.
5. **Strahlen, die das Brett verlassen, laufen in die Tafel.** In `neu/ganz/welt-2-geloest.jpg` geht der blaue Strahl
   durch das Wort «Gelöst», Fische schwimmen hinter «Drehungen» und dem Knopf. Ob das vor Welle 1 gleich stark war,
   kann ich nicht belegen (das alte Bild zeigt ein anderes Level); eine Glasfläche (P6) löst es.
6. **«Schliessen» der Übersicht liegt oben rechts** (bedienung-hoch 18,6 s), ausserhalb des Daumens; die Levelliste
   darunter liegt gut. Kein Paket nennt das.

## Was zur 8 fehlt (nach Wirkung am Handy)

1. **«Gelöst» als gebauter Moment auf Glas, mit eigener Stufe für den Weltabschluss.** In P6 vorgesehen, aber **die
   Leiste in einer Zeile geht am Handy nicht auf.** Das Band ist dort 358 px breit (y 697 bis 772 von 844). Meldung,
   Drehungen, Zeit und Knopf brauchen nebeneinander rund 370 px, mit «Weiter zu den Sternen» (rund 240 px) weit mehr.
   Das Konzept braucht eine Handyfassung: Glaskarte am Ort des Bands in zwei Zeilen (oben Meldung links, Drehungen und
   klein die Zeit rechts; unten der Hauptknopf über die ganze Breite, 48 px), zusammen rund 110 px. Dazu fehlt im
   Konzept: Die Tafel geht in höchstens 200 ms, damit sie nicht über dem neuen Level steht (Neu 1).
2. **Jeder Knopf antwortet auf den Finger, ein Hauptknopf überall.** P6 sieht es vor; am Handy reicht es so nicht:
   Verkleinern auf 96 Prozent und eine Scheibe von 44 px liegen unter dem Daumen und sind nicht zu sehen. Die Antwort
   muss über den Finger hinausreichen (Ring oder Scheibe von rund 64 px, die nach dem Loslassen 150 ms nachklingt).
   Das Überfahren muss am Handy ganz weg (`hover: hover`), sonst bleibt es nach dem Tippen hängen. Tastenton ist geplant.
3. **Unterer Rand als ein Stück.** Die Kapsel um die vier Knöpfe (P6) wird am Handy rund 204 × 52 px und beginnt bei
   y 780, also 8 px unter Band oder Glaskarte (772); im Dorf kommen «Dorf überspringen» in eigener Kapsel und der Hinweis
   über dem Band dazu. Das sind drei bis vier Glasflächen auf den untersten 200 px (`referenz/handy-dorf-uebung-2.jpg`).
   Im Konzept fehlt die Ordnung dafür: mindestens 16 px Abstand, die Kapsel tritt zurück, solange die Glaskarte steht,
   und «Neustart» nicht direkt unter «Weiter». Zeichen 22 px mit Strich 1,5 wie geplant.
4. **Kopfzeile fürs Handy.** Zweistufig (Welt klein, Levelname als Titel) ohne Umbruch, Schleier vom oberen Rand statt
   Hof, die Ziele-Zeile lesbarer. Der Schleier steht in P6, die Kopfzeile dort nur als Frage, die zweistufige Fassung
   und die Schriftleiter erst in P9 (Welle 3). Für «nur Handy» gehört die zweistufige Kopfzeile nach Welle 2. Der
   Schleier von 120 px geht auf: Das Brett beginnt erst bei y 255.
5. **Einstieg ohne Schwarz und ohne doppelte Schichten.** Schwarz nach «Üben» und der Hauptknopf sind in P7a
   vorgesehen. Die doppelten Textschichten am Einstieg ins Level (G4, bester Vorschlag des Prüfers: drei kleine
   Eingriffe) fehlen im Konzept und passen zu P7a.

Mit 1 bis 3 sauber am Handy gebaut erwarte ich 7,5; die 8 braucht dazu 4 und 5. Marke und Startbildschirm (Welle 3)
heben darüber hinaus.

## Was ich nicht ansehen konnte

- **Das Menü über dem Spiel im Film:** In bedienung-hoch wird bei 22,15 s auf «Menü» getippt, bis zum Filmende (25,0 s)
  erscheint es nicht (im alten Film ebenso). Beurteilt nur am Standbild `referenz/handy-menue.jpg`.
- Gedrückter und hängender Zustand der Knöpfe: Der helle Kreis des Aufnahmewerkzeugs deckt jeden getippten Knopf.
- Die Sperre nach dem Lösen («Schutz, bis es weitergeht»): Ob die Oberfläche zeigt, dass das Brett ruht, und was
  «Neustart» dann tut, ist im Bild nicht zu erkennen.
- Echtes Poco bei Tageslicht (Kontrast der dünnen Schrift), kleine Handys (360 × 640), Englisch, Ton.
- «Neue Bestzeit», Liste der Sprachen, Rückfrage vor «Von vorn», Finale und Epilog als Film, Handy quer (nicht gefragt).
- Die Zeiten für Schwarz am Start und nach «Üben» stammen vom Aufnahmerechner.
