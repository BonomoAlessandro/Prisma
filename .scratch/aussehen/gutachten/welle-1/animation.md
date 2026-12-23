# Gutachten «Animation» nach Welle 1 (23.12.2026, Stand e04ec31, Handyformat 390 × 844)

**Note neu: 7** (am 21.12.2026: 6). Massstab unverändert: 1 = Hobby, 10 = Spitzenstudio.

Belege liegen unter `.scratch/aussehen/uebergabe/neu/` (Bögen `boegen/…`, Einzelbilder `film/<name>/NNNN.jpg`), Zeiten
in Sekunden ab Filmbeginn. Die Filme der Welten sind lückenlos (kein Bildabstand über 60 ms).

## Urteil

Welle 1 hat genau das angehoben, was der Spieler tausendfach sieht. Eine Drehung ist jetzt eine Kette aus Ursache und
Wirkung: Der Stein schnappt in rund 70 ms ins Ziel, ein Ring läuft am Boden aus, das alte Licht fliesst sichtbar ab,
das neue reist mit hellem Kopf zum Kristall, der mit Ring und Funken antwortet. Der Lösungsmoment hat einen Aufbau
vor der Lichtwelle bekommen (Lichtstoss von den Lampen, die Kristalle antworten der Reihe nach mit Funken ihrer Farbe),
und der Levelwechsel hat Rollen und ist klar schneller (von «Weiter» bis zum fertigen Brett 1,1 bis 1,4 s statt 1,9 s).
Auf den dunklen Brettern ist das Studio-Niveau. Zur 8 fehlen drei Dinge. Erstens trägt auf dem Handy allein das Licht
das Gewicht: Das Überschwingen von 5 Grad ist bei einem Spiegel von rund 30 Pixeln in keinem Einzelbild zu erkennen.
Zweitens sind dieselben Lichtakzente auf Sand und am Meer blass (Ring der Drehung, roter Ring der Weigerung, Einatmen,
Startpuls). Drittens ist alles, was Welle 2 und 3 gehört, unverändert: die Tafel «Gelöst», die Zeigehand, Start und
Menü, die Landung der Reise, die stehende Kamera im Lösungsmoment. Den Ton kann ich nicht beurteilen; er war am 21.12.
ein Hauptgrund für die 6.

Zum Vergleich: Altes Handymaterial gibt es nur zu Bedienung, Einstieg, Übung 1 und Welt 2. Drehung und Lösung am Meer
habe ich Handy gegen Handy verglichen (`../sicht/bew2-hoch-dreh.jpg`, `../material/boegen/welt-2-hoch-loesen.jpg`).
Weigerung, Levelwechsel und die Welten 3 bis 6 vergleiche ich mit den alten Desktop-Befunden; dort ist die Aussage
«behoben» sicher, die Aussage «wie viel besser» nur ungefähr.

## Frühere Befunde

- **B1 Drehung ohne Gewicht: teilweise, im Kern behoben.** Der Spiegel steht nach rund 70 ms im Ziel (4,65 bis 4,73 s),
  dann läuft der Ring 0,32 s aus (4,73 bis 5,05 s; `boegen/eng-drehung-sand.jpg`, dunkel `eng-drehung-dunkel.jpg` 4,70
  bis 5,08 s). Das liest sich als Einrasten. Offen: Das Überschwingen ist im Handyformat nicht zu sehen
  (`film/weigern-sand-hoch/0250.jpg` und `0252.jpg` gegen `0276.jpg`: gleiche Lage), eine Vorwegnahme gibt es nicht.
- **B2 Lösungsmoment, die Welle trägt allein: teilweise.** Neu und sichtbar: Lichtstoss (Planeten 6,40 bis 6,63 s,
  `film/welt-5-hoch/0343.jpg`; Meer `film/welt-2-hoch/0439.jpg`), Antwort der Kristalle mit Funken (Planeten 6,60 bis
  6,90 s, `0352.jpg`, `0361.jpg`; Wüste `film/welt-3-hoch/0467.jpg`), dann die Welle. Offen: Die Kamera steht weiter
  still, und auf Sand ist zwischen dem letzten Treffer (7,87 s) und den Funken (8,45 s) fast nichts zu sehen
  (`boegen/eng-loesung-sand.jpg`).
- **B3 Strahl springt um: behoben.** Das alte Licht läuft zum Kristall hin leer (Milchstrasse 10,10 bis 10,22 s,
  `boegen/eng-abfluss-dunkel.jpg`), neues Rot verdrängt Grün ohne Mischfarbe (6,13 bis 6,27 s,
  `boegen/eng-treffer-dunkel.jpg`), der Kristall bekommt einen Ring am Sockel (6,20 bis 6,45 s). Auf Sand ist der
  Trefferring blass (`film/welt-3-hoch/0434.jpg`).
- **B4 Levelwechsel gleichförmig: im Bild behoben.** Lampen zuerst, Kristalle zuletzt, der Stein fällt in seine Schwebe
  (`film/welt-5-hoch/0650.jpg`, `0656.jpg`, `0662.jpg`; `boegen/eng-wechsel-sand.jpg` 12,98 bis 13,65 s). Den Ton dazu
  gibt es nicht (im Code kein Klang für Abbau und Aufbau).
- **B5 Tafel «Gelöst»: nicht Teil von Welle 1** (P6, Welle 2). Unverändert: Sie blendet in den Nachklang (Meer ab
  9,27 s, der Schaumring ist erst bei 9,20 s am Rand; `boegen/eng-loesung-meer.jpg`) und hängt nach «Weiter» noch
  0,6 bis 0,7 s über dem Aufbau (`film/welt-3-hoch/0750.jpg` bei 13,2 s, `film/welt-5-hoch/0650.jpg` bei 11,67 s).
  Das fällt jetzt mehr auf als früher, weil der Wechsel schneller ist als die Blende von 0,9 s.
- **B6 Ton deckt nur fünf Ereignisse: teilweise laut Code, nicht geprüft.** Neu sind das Tonpaar der Drehung und der
  Schlag der Weigerung (`src/seite/ton.js`: `drehpaar`, `weigern`). Levelwechsel, Tafel, Knöpfe und die Lichtwellen
  bleiben stumm (P6 und P8, Welle 2 und 3).
- **B7 Weigerung kaum zu sehen: auf dunklem Brett behoben, auf Sand teilweise.** Planeten: kräftiger roter Ring und
  deutliches Wackeln (1,37 bis 1,68 s, `boegen/eng-weigern-dunkel-lampe.jpg`). Wüste: Das Wackeln ist zu sehen (3,03
  bis 3,25 s), der Ring ist ein blasser lachsfarbener Hof (`film/weigern-sand-hoch/0156.jpg`).
- **B8 Start, Menü, Prolog: nicht Teil von Welle 1** (Welle 3). Nicht neu geprüft.
- **B9 Zeigehand: nicht Teil von Welle 1** (P5, Welle 2).
- **B10 Handy, Rückmeldung zu klein: teilweise.** Der auslaufende Ring reicht bis 1,1 Einheiten und ist neben dem
  Finger sichtbar (`film/weigern-sand-hoch/0252.jpg`). Füllring beim langen Drücken und Haptik sind in keinem Film.
- **B11 Reise, Text über dem Abstieg: nicht Teil von Welle 1** (P9, Welle 3). Unverändert
  (`boegen/reise-hoch-uebersicht.jpg`, 27 bis 28 s).
- **U-E1 Welle der Schlusswelten: teilweise.** Gewählt ist «Kreis»: ein grauweisser Doppelring, unter dem die
  Rasterlinien kurz aufleuchten (`film/welt-5-hoch/0385.jpg`, `0406.jpg`), in der Milchstrasse läuft er über den Rand
  hinaus (`boegen/welt-6-hoch-loesen.jpg`, 24,64 bis 24,84 s). Besser als vorher, aber weiter die schlichteste der
  sieben Wellen, und sie steht am Ende des Spiels.
- **U-E2 Funkenregen unsichtbar: behoben.** Die Funken kommen aus den Kristallen, in deren Farbe, und sind auch auf
  Sand lesbar (`film/welt-3-hoch/0467.jpg`, `0490.jpg`).
- **U-E3 Träge Antwort nach «Weiter»: im Bild behoben.** Die Strahlen dimmen nach rund 0,05 s, die Steine schrumpfen
  rund 0,1 s nach dem Tipp (Wüste 12,57 auf 12,70 s). Vom Tipp bis zum fertigen Brett 1,08 s (Wüste, 13,65 s) und
  1,40 s (Planeten, 12,35 s). Ob ein zu früher Tipp eine Antwort bekommt, zeigt kein Film.

## Neu aufgefallen

1. **Leeres Brett im Wechsel.** Wüste: zwei Bilder ganz leer (12,93 und 12,95 s). Planeten: rund 0,07 bis 0,1 s leer
   (11,35 bis 11,42 s), davor und danach nur Punkte, zusammen rund 0,3 s ohne lesbare Figur (11,22 bis 11,55 s;
   `boegen/eng-wechsel-dunkel.jpg`). Gewicht: klein. Es liest sich als sauberer Schnitt, nicht als Fehler; aber der
   Wechsel hat dadurch einen toten Punkt statt eines Übergangs.
2. **Startpuls auf Sand milchig.** Von 14,2 bis rund 15,0 s füllt der Puls die Teller der drehbaren Steine weisslich;
   sie verlieren ihre dunkle Masse und wirken ausgebleicht (`film/welt-3-hoch/0820.jpg` gegen `0990.jpg`). Auf dem
   dunklen Brett ist derselbe Puls ein klarer Ring (12,9 bis 13,2 s). Gewicht: klein bis mittel, weil es jedes Level
   auf Sand eröffnet.
3. **Der rote Ring der Weigerung ist auf Sand zu schwach** (bestätigt, siehe B7). Gewicht: mittel. Rot ist das einzige
   Zeichen für «nein»; als blasser Hof sagt es das nicht.
4. **Loch vor der Welle auf hellen Brettern.** Das Einatmen (Strahlen auf 70 Prozent) ist auf Sand nicht zu erkennen,
   der Lichtstoss nur als kleiner heller Fleck (`film/welt-3-hoch/0447.jpg`). Für den Spieler vergehen dort knapp 0,6 s
   zwischen letztem Treffer und Welle, in denen scheinbar nichts geschieht; auf dem dunklen Brett ist dieselbe Zeit
   gefüllt.
5. **Geist der Tafel über dem neuen Level** (siehe B5).

## Was zur 8 fehlt (nach Wirkung am Handy)

1. **Lichtakzente auf hellem Grund lesbar machen** (Nacharbeit Welle 1). Ring der Drehung, Trefferring, roter Ring und
   Startpuls bekommen auf Sand, Strand und Lehm einen dunklen Saum wie die Strahlen (Ring aus zwei Lagen: aussen normal
   gemischt, dunkel, 35 Prozent Deckkraft; innen additiv wie heute). Roter Ring auf hellem Grund gesättigt statt
   aufgehellt (normal gemischt, Deckkraft 0,6 am Anfang). Startpuls nur als Strichring auf Stufe 1,8, ohne Füllung
   des Tellers.
2. **Tafel «Gelöst» an den neuen Takt anpassen** (ohnehin P6, Welle 2; der Abgang lohnt als Nacharbeit jetzt).
   Abgang in 180 ms statt 0,9 s, damit nichts über dem Aufbau hängt. Auftritt gestaffelt wie im Konzept (Leiste steigt
   in 420 ms), frühestens wenn der Ring den Brettrand erreicht hat.
3. **Gewicht, das man in 30 Pixeln sieht** (Nacharbeit Welle 1, als Vergleich für den Nutzer). Das Überschwingen
   bleibt, dazu beim Einrasten ein Stoss in der Grösse des Drehteils: 108 Prozent für 50 ms, in 150 ms weich zurück
   (das sind 2 bis 3 Pixel und damit lesbar). Für die Weigerung dieselbe Idee umgekehrt: 94 Prozent für 60 ms vor dem
   Wackeln.
4. **Lösungsmoment auf hellen Brettern füllen und einmal steigern** (Nacharbeit Welle 1; die Kamera ist im Konzept als
   Variante für den Weltabschluss vorgesehen). Einatmen auf Tagbrettern stärker (Strahlen auf 50 Prozent statt 70) und
   der Lichtstoss mit dunklem Saum. Dazu als Versuch: Kamera weicht ab dem Akkord in 900 ms um 3 Prozent zurück, nur
   beim letzten Level einer Welt.
5. **Wechsel ohne toten Punkt und Welle der Schlusswelten** (Nacharbeit Welle 1, klein). Die erste Lampe des neuen
   Bretts beginnt 60 ms vor dem Ende des Abbaus, so ist das Brett nie leer (zwei Felder überlappen dabei nicht
   sichtbar, weil die letzten alten Steine dann nur noch Punkte sind). Steinbrett: Nachglühen der Rasterlinien von
   heute rund 0,4 s (7,2 bis 7,6 s in `boegen/eng-loesung-dunkel.jpg`) auf 1,2 s verlängern (ease-out); die Form «Kreis» bleibt wie gewählt.

Nicht in dieser Liste, aber für die 8 mitgezählt und schon geplant: Zeigehand und nickendes Drehteil (P5, Welle 2),
Stoffklang der Wellen (P8, Welle 3), Start und Landung der Reise (P7b und P9, Welle 3).

## Was ich nicht ansehen konnte

- **Ton und Haptik.** Die Filme haben keine Tonspur. Ob Tonpaar, Schlag der Weigerung und Akkord im selben Bild
  fallen und wie sie klingen, ist ungeprüft; die Haptik hat der Nutzer zurückgestellt.
- **Echtes Gerät.** Alles ist Emulation am Rechner ohne Finger. Bildtakt auf dem Poco während Lichtstoss und Welle
  und die Verdeckung durch den Finger sind ungeprüft.
- **Schnelle Klickfolgen** (kürzester Abstand in den Filmen 0,65 s), **langes Drücken mit Füllring**, **Tipp während
  der Drehsperre** im Lösungsmoment und **Tipp während des Aufbaus**: in keinem Film.
- **Stauchen der Kristalle** in der Antwort und beim Wachsen: bei rund 25 Pixeln im ganzen Bild nicht sicher zu
  messen; gesehen habe ich Hof, Funken und den Fall des Steins.
- **Würfel-Level, Finale, «weniger Bewegung»**: nicht im Material. Reise, Einstieg und Übungen habe ich nur in den
  Übersichten angesehen (laut Auftrag unverändert).
