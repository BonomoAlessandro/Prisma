# Diagnose zu Ticket 07: Flackern der Fichten, verzerrte Baumreihen

Stand 2.1.2027, Teil A (Diagnose), Modell Claude Fable 5.2. Am Code, an den Daten und an den Referenzen ist nichts
geändert; alle Versuche liefen zur Laufzeit im Browser. Skripte, Rohwerte und Bilder liegen im Ordner
`C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\` (unten kurz «Versuchsordner»;
er ist vorübergehend, ein Neustart kann ihn leeren: Was bleiben soll, muss der Umsetzer ins Repo holen).

## Empfehlung

1. **Das Flackern ist zur Hauptsache ein Fehler in den Modelldaten, nicht die Kamera und nicht fehlende Kantenglättung.**
   Die gespiegelte Hälfte jedes Fichtenasts wird beim Export falsch in Dreiecke zerlegt. Dabei entsteht ein Dreieck, das
   deckungsgleich und verkehrt herum in einem anderen liegt; die beiden streiten um die Tiefe, und das Punktmuster
   wechselt mit jedem Bruchteil eines Pixels, um den die Kamera schwankt. Behoben in `fichte.py` und `szene.py` (nur
   Daten, kein neues Panorama, Laufzeitkosten null) sinkt das Flackern in den Fichten gemessen um 48 %, die dauernd
   flackernden Pixel um 90 %; die Fichten flackern danach etwa so wenig wie die Kulisse.
2. **Das Verzerren kommt vom Inhalt des Panoramas, nicht von seinen Einstellungen.** Zwischen 36,5 und 88 m sind einzelne
   Bäume mit Lücken gemalt, und alles liegt auf einem einzigen Tiefennetz. An jedem Baumrand teilen sich Baum und
   Hintergrund eine Tiefe; schon beim Schwanken in Ruhe wandern die Ränder um 2 bis 3 Pixel falsch (jeder zehnte um 6
   bis 8), beim Drehen um 10° um 5 bis 7 (jeder zehnte um 15 bis 19), und zwar im ganzen Gürtel bis zur Schale bei 88 m.
   Keine Einstellung der Tiefe löst das: stärker glätten ist gemessen schlechter, schärfer kostet 29 % Bildzeit,
   «Vordergrund hält» verschiebt den Fehler nur auf die Reihen dahinter.
3. **Empfohlen: den gemalten Waldgürtel als geschlossene Waldmasse neu malen** (Szene ändern, einmal rendern, 25 min).
   Wo die Tiefe ohne Sprung ist, liegt das Netz heute schon auf 0,2 bis 0,8 Pixel genau. Kosten zur Laufzeit: null
   (Aufrufe, Ecken, Bildzeit, Grösse unverändert). Die erwartete Wirkung ist eine Schätzung aus dieser Messung; darum
   zuerst ein kleiner Proberender mit Messkriterium, erst dann das volle Rendern.
4. Reihenfolge: zuerst Punkt 1 (schnell, ohne Rendern, sofort am Poco prüfbar), dann Punkt 3. Kantenglättung erst, wenn
   der Nutzer nach Punkt 1 am Poco noch Flackern sieht, und dann nur mit einer Messung am Gerät.

**Antwort auf die Frage des Nutzers** («mehr 3D-Bäume platzieren und erst später die Hintergrundbäume rendern?»): Der
Gedanke ist richtig, so macht man es üblicherweise, aber hier ist es der teuerste Weg mit der kleinsten Wirkung. Das
Wackeln nimmt mit dem Abstand nicht ab, solange Einzelbäume auf dem Tiefennetz liegen; es hört erst an der Schale bei
88 m auf. Die Naht von 36,5 auf 58 m hinauszuschieben braucht 433 Bäume mehr, sprengt quer die Grenze von 50 000 Ecken
(mit einem sehr sparsamen Fernmodell je nach Ansicht immer noch) und braucht den 80. Zeichenaufruf; dahinter
wackeln die gemalten Reihen weiter wie heute, nur kleiner im Bild. Bis 88 m wären es rund 1 370 Bäume. Dazu käme mehr
kleine, kontrastreiche Geometrie in der Ferne, also mehr Flimmern. Besser ist, die gemalten Reihen so zu malen, dass sie
sich nicht mehr verzerren können.

## Wie gemessen wurde

- Rechner: Intel Arc 140T, Chrome auf der Grafikkarte (ANGLE, D3D11). Handy hochkant 393 × 873, `MOBILE=1 DPR=2.75`,
  Puffer 786 × 1746 (Pixelverhältnis 2), `?sky=forest`, Level läuft, Pinselschritt aus wie am Handy. Alle Pixelangaben
  sind Pixel des Puffers; am Poco (1080 breit) ist ein Pufferpixel 1,375 Gerätepixel.
- Kamera wie `updateCamera` in `src/seite/kamera.js`, Schwanken mit den echten Werten (theta ±0,035, phi ±0,018, Abstand
  ±0,6 %), Bildfolgen mit 1/30 s je Bild (Ruhe-Bildrate). Ansichten: «Ausgang» (erste Ansicht), «mittel» (0,3 rad
  flacher), «flach» (0,55), «tief» (0,8), je in mehreren Drehungen.
- Laufzeitschalter statt Dateiänderungen: Sichtbarkeit, Material, Dreieckslisten, Tiefennetz und Kantenglättung wurden in
  der Seite umgestellt. Der Nachbau des Tiefennetzes in der Seite stimmt mit dem des Spiels überein (131 841 Ecken,
  grösste Abweichung 0).
- Läufe über `tools/leise.sh`; Zählen und Bilder als leichte Läufe, die Zeitmessungen allein.

**Nicht nachstellbar** (darum offen, bis es am Poco geprüft ist): der Rasterer und die Tiefengenauigkeit des Adreno (das
Punktmuster des Tiefenstreits kann dort anders aussehen, die Ursache ist dieselbe), die Kosten von MSAA auf dem Adreno,
das Hochrechnen 786 → 1080 am Bildschirm, die adaptive Auflösung im Spiel (die Versuche liefen mit fester Auflösung),
OLED und die Bildwiederholrate des Geräts.

## Befund 1: Flackern der Fichten

### Ursache (gemessen)

`tools/blender/szenen/forest/fichte.py`, `_ast`: Eine Asthälfte ist ein Viereck mit einer Kerbe (`HAELFTE`, einspringende
Ecke bei Punkt 2). Die zweite Hälfte entsteht durch Umkehren der Reihenfolge (`list(range(len(P)))[::seite]`, also
`[3, 2, 1, 0]`). `szene.py::spielmodelle()` zerlegt jede Fläche mit `S._fan` (Fächer ab der ersten Ecke; das stimmt nur
für konvexe Flächen). Ab Ecke 3 läuft die Diagonale an der Kerbe vorbei: Das erste Dreieck liegt ganz im zweiten, in
derselben Ebene, mit verkehrtem Umlaufsinn. Das Material zeichnet beide Seiten (`DoubleSide`, Farbe je nach
`gl_FrontFacing`), also stehen an derselben Stelle eine Vorder- und eine Rückseite mit verschiedenen Farben und
gleicher Tiefe. Welche gewinnt, entscheidet die Rundung je Pixel, und die ändert sich mit jedem Schwanken.

| Modell | Instanzen | Dreiecke | verkehrte Fächerdreiecke | Anteil an der Fläche |
|---|---|---|---|---|
| 0 | 10 | 258 | 39 | 3,46 % |
| 1 (Sparmodell) | 158 | 180 | 12 | 2,06 % |
| 2 | 13 | 226 | 32 | 4,03 % |
| 3 | 14 | 156 | 21 | 4,09 % |
| 4 (Dürrständer) | 9 | 150 | 0 | 0 |
| Kulisse | 1 | 8 608 | 188 | nicht gemessen |

Folgefehler derselben Stelle: Die Kerbe ist an diesen Hälften zugemalt (die Form stimmt nicht mit der anderen Hälfte
überein), und `eigenlicht()` nimmt die Normale aus den ersten drei Ecken, rechnet das Eigenlicht dieser Hälften also für
die Unterseite.

Ausgeschlossen (gemessen): die Auswahl am Bildrand (`cullInstances` eingefroren: dieselben Werte; in 3 s wechseln 3
Instanzen, alle ausserhalb des Bilds), Tiefenstreit mit dem Netz des Panoramas (ohne Netz nicht weniger), die Genauigkeit
des Tiefenpuffers (24 Bit Tiefe, 8 Bit Schablone auf beiden Zielen).

### Messung

Mass je Pixel über 90 Bilder (3 s) Schwanken: «Energie» = mittleres Quadrat der Helligkeitsänderung von Bild zu Bild;
«Ruck» = mittleres Quadrat der zweiten Differenz (Hin und Her); «Dauerflackern» = Pixel je 1000 mit mindestens 4
Sprüngen über 12 Helligkeitsstufen; «Punkte» = einzelne Pixel je Bild, die aus ihrer Umgebung fallen (Punktmuster).
«Fix» = die verkehrten Fächer zur Laufzeit richtig zerlegt.

Ausgangsansicht, Fichten (145 276 Pixel); zum Vergleich heute: Kulisse Energie 6,28, Panorama 0,80.

| Variante | Energie | Ruck | Dauerflackern | Punkte |
|---|---|---|---|---|
| heute | 15,04 | 37,81 | 83,7 | 411 |
| Fix | 7,77 | 15,88 | 8,3 | 116 |
| Fix, Kontrast des Eigenlichts 1,0 statt 1,7 | 7,05 | 14,40 | 7,1 | 108 |
| MSAA 4 ohne Fix | 4,84 | 11,76 | 52,3 | 185 |
| Fix + MSAA 2 | 3,90 | 7,97 | 54,6 | 78 |
| Fix + MSAA 4 | 2,28 | 4,03 | 15,1 | 44 |
| Fix + vierfache Überabtastung | 2,30 | 3,93 | 27,6 | 50 |

Flache Ansicht (0,55 rad, Fichten 216 542 Pixel): heute Energie 20,48; Fix 16,45 (Dauerflackern 79,4 → 37,1); Fix +
MSAA 2 9,86; Fix + MSAA 4 6,77. In der flachen Ansicht bewegt sich das Bild schneller über die Kanten; dort bleibt nach
dem Fix gewöhnliches Kantenflimmern der hellen und dunklen Flächen übrig.

Belege (Bilder):
- Punktmuster in einer Fichtenfläche, vergrössert: `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v04_alles.png`;
  dasselbe nur mit Vorderseiten (Muster weg): `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v04_nurVorderseite.png`
- Wo es in 3 s springt, heute: `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v06a_nativ_spruenge.png`;
  mit Fix: `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v06a_fix_spruenge.png`

### Kosten der Kantenglättung (gemessen auf diesem Rechner, allein gelaufen)

| Variante | Bildzeit hochkant, flach | Ausgang |
|---|---|---|
| heute | 2,14 ms (zweiter Lauf 1,90) | 2,04 ms |
| MSAA 2 | 12,80 ms | 12,99 ms |
| MSAA 4 | 14,97 ms | 15,07 ms |

Spalte «flach»: Kantenglättung nur am Szenenbild (eigenes Ziel, danach in die Kette kopiert; so würde man es bauen).
Spalte «Ausgang»: erster Versuch mit Kantenglättung an beiden Zielen der Kette; der zweite Versuch war in dieser Ansicht
gestört (einzelne Bilder über 100 ms) und zählt nicht. Dass die Glättung wirkt, zeigt
`C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v15_msaa4_eigenesZiel.png`
(glatte Kanten; oben links das Punktmuster des Tiefenstreits, das auch MSAA nicht entfernt).

Auf der Intel Arc kostet MSAA am Halbfloat-Ziel also das Sechs- bis Siebenfache der ganzen Bildzeit (Grenze der Spec:
2,26 ms). Auf dem Adreno ist es vermutlich viel billiger (Kachel-Renderer lösen MSAA in der Kachel auf); das ist eine
Annahme, keine Messung. Ein Versuch mit Kantenglättung im letzten Bildschritt (FXAA) wurde nicht gemacht.

## Befund 2: verzerrte Baumreihen im Panorama

### Wo und wann (gemessen)

- In der Ausgangsansicht hochkant ist kein gemalter Baum im Bild: Alles Panorama dort ist Boden näher als 36 m. Die
  gemalten Reihen kommen erst beim Neigen: bei «mittel» sind 17 % der Panorama-Pixel Wald ab 36 m (8 % des Bilds), bei
  «flach» 44 % (26 % des Bilds), bei «tief» 56 % (41 % des Bilds, davon die Hälfte schon auf der Schale).
- Das Standbild ist kaum gedehnt: Das Verhältnis der grössten zur kleinsten Dehnung je Pixel liegt im Gürtel 36 bis 88 m
  im Median bei 1,2 bis 1,5, bei jedem zehnten Pixel bei 1,4 bis 2,1, und praktisch nirgends über 4 (höchstens 0,1 % der Pixel). Es gibt also keine stehenden
  Schlieren. Was man sieht, ist Bewegung: Die Bäume verformen sich, während die Kamera schwankt, dreht oder neigt.
- Die gemalten Bäume sind zudem weicher als die Modelle davor: 2 bis 4,5 Pufferpixel je Bildpunkt des Panoramas
  (4096 × 2048) im Gürtel, gegen scharfe Kanten der Fichten. Das macht den Unterschied an der Naht sichtbar, ist aber
  nicht das Verzerren.

### Ursache (gemessen)

Das Panorama ist ein Bild mit einer Tiefe je Richtung, aufgenommen in (0, 3, 0). Die Tiefenkarte hat 1024 × 512 Punkte
(0,35° je Punkt), das Netz 512 × 256 Felder (0,70°), die Tiefe wird mit Sigma 1° geglättet (`PANO` in
`src/seite/himmel/skybox.js`). Ein gemalter Baum in 40 m ist rund 3,4° breit, seine Spitze viel schmaler: Am Rand und an
der Spitze mischt das Netz die Tiefe des Baums mit der des Hintergrunds. Bewegt sich die Kamera, wandert die Spitze mit
dem Hintergrund, der Fuss mit dem Vordergrund; der Baum biegt sich.

«Fehlbewegung» = um wie viele Pixel sich eine Stelle des Panoramas zwischen zwei Kamerastellungen anders bewegt, als
sie es mit ihrer wahren Tiefe täte (12 Ansichten: mittel, flach, tief, je 4 Drehungen). «Rand vorn» = Rand eines
vordersten Baums, «dahinter» = neben etwas Näherem, «Fläche» = ohne Tiefensprung im Umkreis von 1°.

| Heute, Median / P90 | Schwanken (ein Ende zum andern) | Drehen um 10° | Neigen um 0,1 rad |
|---|---|---|---|
| Rand vorn, 36–45 m | 2,4 / 6,7 | 5,3 / 14,5 | 3,2 / 8,9 |
| Rand vorn, 45–60 m | 3,1 / 8,4 | 7,1 / 18,7 | 4,2 / 10,9 |
| Rand vorn, 60–88 m | 2,3 / 5,6 | 4,9 / 11,3 | 3,4 / 8,7 |
| dahinter, 36–45 m | 1,1 / 2,3 | 2,3 / 4,9 | 1,5 / 3,3 |
| dahinter, 45–60 m | 2,0 / 5,2 | 4,3 / 10,9 | 2,8 / 7,2 |
| dahinter, 60–88 m | 2,9 / 7,7 | 5,8 / 15,9 | 4,1 / 10,9 |
| Fläche, 36–45 m | 0,2 / 1,1 | 0,4 / 2,3 | 0,3 / 1,4 |
| Fläche, 45–60 m | 0,5 / 1,3 | 1,1 / 2,8 | 0,8 / 1,7 |

Zwei Dinge folgen daraus:
- **Der Abstand heilt es nicht.** Im Band 60 bis 88 m ist die Fehlbewegung so gross wie in 36 bis 45 m. Erst was auf der
  Schale liegt (ab 88 m), bewegt sich starr und sieht richtig aus (Bild «tief»).
- **Es liegt an den Rändern, und fast alles ist Rand.** In 36 bis 45 m liegen 39 % der Waldpixel an einem Tiefensprung,
  in 45 bis 60 m 92 %, in 60 bis 88 m 96 %. Die Szene setzt absichtlich Einzelbäume und Lichtungen («Lücken mit Boden und
  Nebel», `streuung()` in `szene.py`). Wo die Tiefe stetig ist, stimmt das Netz auf Bruchteile eines Pixels.

Die Lage im Standbild («Fehlversatz» gegen den wahren Ort, alle Ansichten): Rand vorn Median 8,3 / P90 29,5 Pixel,
dahinter 5,9 / 21,6, Fläche 0,3 / 1,5. Weil die Spitze nach hinten rutscht und die Kamera von oben schaut, erscheinen
gemalte Bäume dadurch auch etwas zu lang.

Belege (Bilder):
- Flache Ansicht, gemalte Reihen hinter den Modellen: `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v11a_heute_flach120.png`
- Dieselbe Ansicht an den beiden Enden des Schwankens (im Wechsel ansehen): `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v18a_schwanken0.png`
  und `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v18a_schwanken1.png`
- Dehnung je Pixel als Karte (grün: unverzerrt, rot: gedehnt, grau: kein Panorama): `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v17a_heute_flach0.png`

### Was die Einstellungen der Tiefe bringen (gemessen, Schwanken, Median / P90 in Pixeln)

| Variante | Rand vorn 36–45 | Rand vorn 45–60 | dahinter 45–60 | dahinter 60–88 | Fläche 36–45 | Kosten |
|---|---|---|---|---|---|---|
| heute (Sigma 1°, 512 × 256) | 2,4 / 6,7 | 3,1 / 8,4 | 2,0 / 5,2 | 2,9 / 7,7 | 0,2 / 1,1 | – |
| stärker glätten (Sigma 3°) | 4,4 / 10,5 | 4,7 / 10,1 | 3,2 / 6,3 | 4,3 / 9,0 | 0,7 / 2,9 | keine |
| schwächer glätten (Sigma 0,5°) | 1,5 / 4,7 | 2,2 / 6,4 | 1,4 / 4,3 | 2,0 / 6,1 | 0,1 / 0,6 | keine |
| scharf (Sigma 0,35°, Netz 1024 × 512) | 1,0 / 3,6 | 1,6 / 4,9 | 1,1 / 3,7 | 1,5 / 5,1 | 0,1 / 0,4 | 525 825 statt 131 841 Ecken, Bildzeit 2,62 statt 2,04 ms (+29 %, über der Grenze 2,26) |
| Vordergrund hält (Minimum 0,7°, Sigma 0,5°) | 0,4 / 1,0 | 0,5 / 1,6 | 4,7 / 9,3 | 9,4 / 17,4 | 0,1 / 0,6 | keine |

- **Stärkere Glättung an der Naht ist schlechter**, nicht besser: Sie zieht mehr vom Baum auf die Tiefe des Hintergrunds.
- «Vordergrund hält» macht die vorderste Reihe fast starr, reisst dafür die Reihen dahinter mit (zwei- bis dreimal so
  viel Fehlbewegung); im Standbild werden die hellen Lücken zwischen den Bäumen zu Streifen
  (`C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v11a_halt07_flach120.png`).
- Eine Kulissenwand (alles ab 42 oder 50 m auf einen Zylinder) macht den Gürtel starr, zieht aber die fernen Hänge zu
  hängenden Streifen (`C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v19a_wand50halt_flach120.png`).
- Keine Variante senkt Ränder und Hintergrund zugleich unter 1 Pixel. Mit Daten allein ist es nicht zu lösen.

### Der Vorschlag des Nutzers, nachgestellt (gemessen)

Zusätzliche Fichten als Modelle im Ring ab 36,5 m, Dichte wie heute im Ring 28 bis 36 m (0,068 je m²), zur Laufzeit
eingesetzt; gezählt wie `cullInstances` über 120 Drehungen und 10 Neigungen.

| Ring | Bäume mehr | im Bild hochkant (Ausgang / höchstens) | im Bild quer (Ausgang / höchstens) |
|---|---|---|---|
| bis 50 m | 249 | 0 / 45 | 49 / 80 |
| bis 58 m | 433 | 0 / 59 | 53 / 124 |
| bis 66 m | 644 | 0 / 86 | 44 / 184 |

- Ecken quer heute 48 089 im Bild (Grenze 50 000): Mit dem Sparmodell (447 Ecken) kommen beim Ring bis 58 m in der
  Ausgangsansicht 23 700 dazu. Mit einem Fernmodell von 24 Ecken (Schätzung, was eine Fichte mindestens braucht) wären es
  1 270 in der Ausgangsansicht (49 360, knapp darunter) und bis 2 980 in anderen Ansichten (je nach Ansicht darüber). Ein weiteres
  Modell ist der 80. Zeichenaufruf (Grenze 79).
- Wirkung: Der Anteil des Panoramas an der oberen Bildhälfte sinkt in der flachen Ansicht von 27 % auf 17 %, in der
  mittleren von 16 % auf 14 %. Darüber stehen die gemalten Reihen weiter im Bild
  (`C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v14_heute_flach120.png` gegen
  `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\bilder\v14_ring58_flach120.png`), und sie
  wackeln wie vorher (Band 60 bis 88 m: 2,3 / 5,6 Pixel am Rand).
- Es brauchte ohnehin ein neues Rendern, weil die gemalten Bäume im neuen Ring aus dem Panorama müssen.
- Die Spec schliesst weitere Modelle und Instanzen im Nahbereich aus; der Vorschlag verlangt, diese Grenze zu heben.

## Abhilfen

Wirkung gemessen, wo nichts anderes steht. «Rendern» meint das Panorama (25 min).

| Nr. | Abhilfe | Wirkung | Kosten zur Laufzeit | Aufwand | neues Rendern |
|---|---|---|---|---|---|
| A1 | Astflächen richtig zerlegen (`fichte.py`, `szene.py`), dazu Prüfung im Test | Fichten: Energie −48 %, Dauerflackern −90 %, Punkte −72 % (Ausgang); flach Energie −20 %, Dauerflackern −53 % | keine (Ecken, Aufrufe, Grösse gleich) | klein: halber Tag mit Export und Bildvergleich | nein (nur `export()` und Packen) |
| A2 | Kontrast des Eigenlichts in der Ferne senken (1,7 → 1,0) | nach A1 noch −9 % Energie | keine | klein | nein |
| A3 | MSAA 2 am Szenenbild, nur am Handy | nach A1 Energie −50 % (Ausgang), −40 % (flach) | Intel Arc: Bildzeit × 6; Adreno: unbekannt, am Poco messen (Bildzeit und Strom) | klein im Code (`src/seite/bildschritte.js`), dazu Messung am Gerät | nein |
| A4 | MSAA 4 am Szenenbild | nach A1 Energie −71 % (Ausgang), −59 % (flach) | Intel Arc: Bildzeit × 7; Adreno unbekannt | wie A3 | nein |
| B1 | gemalten Gürtel 36,5 bis 88 m als geschlossene Waldmasse malen | Schätzung: Fehlbewegung an heutigen Rändern von 2–3 (P90 6–8) auf unter 1 (P90 unter 2) Pixel, wie heute in den Flächen | keine | mittel: Szene, Proberender, Rendern, Packen, Bildvergleich | ja |
| B2 | Tiefe schwächer glätten (`depth.blur` 0,5 in `skybox.json`) | Ränder −30 bis −40 %, Flächen −50 % | keine | sehr klein | nein |
| B3 | feines Netz 1024 × 512 mit Sigma 0,35° | Ränder −50 bis −60 % | +0,58 ms Bildzeit (+29 %), 394 000 Ecken mehr, rund 14 MB mehr Grafikspeicher (gerechnet aus Ecken und Dreiecken) | sehr klein | nein |
| B4 | «Vordergrund hält» in der Tiefe | vorderste Reihe −85 %, Reihen dahinter +130 bis +220 % | keine (das Laden der Tiefe dauert etwas länger) | klein, aber Spielcode (`skyLogDepth`) | nein |
| B5 | stärker glätten (Sigma 3°) | schlechter: Ränder +50 bis +80 %, Flächen × 3 | keine | – | nein |
| B6 | Vorschlag des Nutzers: Modelle bis 58 m, Panorama erst dahinter | Panorama in der oberen Bildhälfte −10 bis −35 % je nach Ansicht; der Rest wackelt wie heute | quer über 50 000 Ecken, 80. Aufruf; mehr Flimmern ohne Kantenglättung (Schätzung) | gross: Fernmodell, Streuung, Rendern, Grenzen der Spec heben | ja |
| B7 | Kulissenwand (Gürtel auf einen Zylinder) | Gürtel starr, ferne Hänge werden zu Streifen | keine | klein | nein |

Empfohlen: A1, dann B1. B2 nur, wenn nach B1 an den Spitzen noch etwas bleibt (dann mit derselben Messung entscheiden).
A3 ist ein eigener Entscheid des Nutzers nach dem Test am Poco. Nicht empfohlen: B3 (Bildzeit), B4 und B7 (tauschen
einen Fehler gegen einen andern), B5 (schlechter), B6 (teuer, Teilwirkung).

## Umsetzungsplan (für einen Opus-Umsetzer)

### Schritt 1: Flackern (A1), ohne Panorama

1. `tools/blender/szenen/forest/fichte.py`, `_ast`: Die gespiegelte Hälfte in einer Reihenfolge ausgeben, deren Fächer
   durch die Kerbe läuft: für `seite == -1` die Ecken `[0, 3, 2, 1]` statt `[3, 2, 1, 0]` (Fächer ab Ecke 0, Diagonale
   0–2 wie bei der anderen Hälfte). Der Umlaufsinn bleibt der gespiegelte.
2. `tools/blender/szenen/forest/szene.py`, `spielmodelle()` und `spielkulisse()`: vor `S._fan(F)` jede Fläche so drehen,
   dass alle Fächerdreiecke auf derselben Seite liegen wie die Fläche (Normale der Fläche nach Newell über alle Ecken;
   die Startecke durchprobieren; findet sich keine, abbrechen mit Meldung). Das fängt auch die 188 Stellen der Kulisse.
   `S._fan` im Strand nicht ändern (der Strand bliebe sonst nicht Byte für Byte gleich).
3. `eigenlicht()` in `szene.py`: die Normale der Fläche ebenfalls nach Newell statt aus den ersten drei Ecken.
4. Prüfung im Repo: ein Node-Test über die gepackten Modelle (entpackt wie `unpackModel` in
   `src/seite/himmel/skybox.js`), der für aufeinanderfolgende Fächerdreiecke `(p0, p1, p2), (p0, p2, p3)` entgegengesetzte
   Normalen zählt; Soll 0 für alle Welten. Heute: Wald 39, 12, 32, 21, 0 und Kulisse 188. Das Zählskript der Diagnose:
   `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\diagnose-07\v16-faecher.js`.
5. `export()` der Szene und Packen (kurzer Blender-Lauf für Lichtsonde, kein Rendern des Panoramas; nach E14 nur ein
   Blender-Prozess zugleich, also abwarten, falls die Arbeitskopie des Vulkans gerade rendert). Danach zählen mit
   `tests/himmel-kosten.js` und `tests/himmel-winkel.js`: Aufrufe 79, Ecken und Grösse von `base` unverändert.
6. Ansehen: Die linken Asthälften bekommen ihr richtiges Eigenlicht und die Kerbe; die Fichten werden dadurch leicht
   anders (gleichmässiger). Modellblatt vorher und nachher, Bildvergleich der Abläufe mit dem Wald
   (`--sprache de --groesse handy,quer,poco`), Referenzen nach den Regeln in `CLAUDE.md` neu schreiben.
7. Messen vorher und nachher mit `v06-flackern.js` (Aufruf unten). Soll in der Ausgangsansicht, Klasse Fichten: Energie
   höchstens 8 (heute 15,0), Dauerflackern höchstens 10 je 1000 (heute 83,7), Punkte höchstens 120 je Bild (heute 411).
   Flach: Energie höchstens 17 (heute 20,5), Dauerflackern höchstens 40 (heute 79,4).
8. Pushen, der Nutzer prüft am Poco. Sieht er noch Flackern, entscheidet er über A3; dafür Bildzeit und Strom am Poco mit
   MSAA 0 und 2 messen (Verfahren wie im Vorhaben Energie). Am Rechner bleibt MSAA aus.

### Schritt 2: Verzerren (B1), mit Panorama

1. Nur die gemalte Seite ändern, in `tools/blender/szenen/forest/szene.py`. Die 204 nahen Fichten müssen Bit für Bit
   bleiben: `streuung()` nicht anfassen (jede Änderung darin verschiebt den Zufall und damit alle Bäume), sondern in
   `build_trees()` oder daneben ergänzen, mit eigenem Zufallsgenerator.
2. Waldmasse: eine geschlossene, dunkle Fläche von `R_NEAR` + 0,5 m bis `R_BAUM`, Höhe = Boden + rund 70 % der örtlichen
   Kronenhöhe (geglättetes Maximum der Baumhöhen im Umkreis von etwa 3 m), vorn als Saum bis zum Boden gezogen, mit
   etwas Unruhe in Höhe und Ton, Farbe wie das dunkle Innere der Fichten. Die Spitzen der Fichten ragen heraus; zwischen
   ihnen sieht man die Masse ein bis drei Meter dahinter statt fernere Reihen oder Boden. Die Lichtungen zwischen
   `R_NEAR` und 60 m schliessen (dort ist heute die Schwelle `B4 < 0,34`). Die Masse darf das Licht auf dem Boden beim
   Brett nicht ändern (kein neuer Schatten nach innen). `top_max(r)` gilt auch für sie.
3. Unverändert lassen: `PANO` und `skybox.json` (Sigma 1°, Netz 512 × 256), `R_NEAR`, Modelle, Instanzen.
4. Zuerst ein Proberender in kleiner Grösse (`kopflos.py` nimmt die Grössen als Argumente, siehe Kopf der Datei; das ist
   nicht ausprobiert), die Tiefe daraus packen und messen mit `v18-bewegung.js`. Soll im Band 36 bis 60 m: Anteil der
   Waldpixel an einem Tiefensprung höchstens 20 % (heute 39 % in 36–45 m, 92 % in 45–60 m); Fehlbewegung beim Schwanken
   am Rand vorn P90 höchstens 2 Pixel (heute 6,7 und 8,4), beim Drehen um 10° P90 höchstens 5 (heute 14,5 und 18,7). Die
   Sollwerte sind Schätzungen aus den heutigen Flächen. Werden sie klar verfehlt, nicht voll rendern, sondern zurück an
   die Diagnose.
5. Volles Rendern (25 min, ein Blender-Prozess), Packen, zählen (Aufrufe, Ecken, Grösse, Bildzeit wie in
   `messwerte.md`), Bildvergleich der Wald-Abläufe. Dazu drei Bilder vorher und nachher in den Ansichten mittel, flach,
   tief (`v11-versatz.js` schreibt sie).
6. Der Nutzer prüft am Poco beim Neigen und Drehen. Wie es aussieht, entscheidet er: Die Masse ändert das Bild (weniger
   Einzelstämme in den gemalten Reihen, dafür ruhig).

### Aufruf der Messskripte

`lauf.mjs` baut das Spiel einmal in den Versuchsordner, startet Chrome und führt `kopf.js` plus das genannte Skript in
der Seite aus; Werte nach `<name>.json`, Bilder nach `bilder\`. Für Skripte, die das Tiefennetz brauchen, `tiefe.js`
davor hängen (`cat tiefe.js v18-bewegung.js > v18.js`).

```sh
V="C:/Users/AlessandroBonomo/AppData/Local/Temp/claude/s/825133483008/scratchpad/diagnose-07"
cd /c/workspace/custom/prisma
# Flackern, Ausgangsansicht (leichter Lauf)
GPU=1 MOBILE=1 DPR=2.75 QUERY="sky=forest" LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 \
  node "$V/lauf.mjs" flackern 393 873 "$V/v06-flackern.js" '{}'
# dasselbe flach: '{"phi":0.55}'; Werte der Klasse «fichten» unter «nativ» (energie, ruck, pixelMit4SpruengenJe1000,
# punkteJeBildInFichten); weitere Varianten: '{"varianten":["nativ","fix","fix_msaa2","fix_msaa4"]}'
# Fehlbewegung des Panoramas
GPU=1 MOBILE=1 DPR=2.75 QUERY="sky=forest" LEISE_ART=leicht sh tools/leise.sh timeout -k 30 600 \
  node "$V/lauf.mjs" bewegung 393 873 "$V/v18.js" '{"varianten":{"heute":{"blur":1}}}'
```

Die Argumente der früheren Läufe stehen in den Köpfen der Skripte und in den JSON-Dateien daneben (`v06a.json`,
`v06b.json`, `v11a.json`, `v12hoch.json`, `v12quer.json`, `v13a.json`, `v14.json`, `v15.json`, `v17a.json`, `v18a.json`,
`v19a.json`). `lauf.mjs` baut nur beim ersten Mal; nach neuen Daten den Ordner `bau\` im Versuchsordner löschen. Wer die
Messung behalten will, holt `lauf.mjs`, `kopf.js`, `tiefe.js`, `v06-flackern.js` und `v18-bewegung.js` als Probe ins
Repo.

## Was die anderen Welten daraus lernen

1. **Einspringende Flächen nie als Fächer ab der ersten Ecke zerlegen.** Die Prüfung aus Schritt 1.4 gehört über alle
   Welten; sie kostet nichts und findet den Fehler, bevor jemand ihn am Gerät sieht. Mit `DoubleSide` wird aus jedem
   deckungsgleichen Dreieckspaar ein Punktmuster, das mit der Kamera flackert.
2. **Zwischen der Naht der Modelle und der Schale (88 m) verträgt das Panorama keine freistehenden Einzelteile mit
   Lücken** (Bäume, Felsnadeln, Pfähle, Masten). Solche Dinge gehören entweder als Modell vor die Naht oder hinter die
   Schale; dazwischen nur geschlossene Flächen und Massen. Mass: An Tiefensprüngen wackelt es beim Schwanken um 2 bis 8
   Pixel, in stetigen Flächen um 0,2 bis 1.
3. **Die Tiefe zu glätten heilt nichts.** Stärker ist schlechter, schärfer braucht das feine Netz (im Wald +29 %
   Bildzeit). Der Hebel ist der Inhalt des Bilds.
4. **Standbilder sehen weder Flackern noch Wackeln**, und die Ausgangsansicht hochkant zeigt im Wald keinen gemalten
   Baum. Jede Welt braucht eine Bildfolge unter dem Schwanken und eine Prüfung in der flachen Ansicht. Als Mass taugen
   Ruck, Dauerflackern und Punkte; die mittlere Helligkeitsänderung taugt nicht, weil das Bild in 3 s um 15 bis 20 Pixel
   wandert und jede Kante viele Pixel überstreicht.
5. **Kantenglättung ist auf dem Rechner teuer** (MSAA am Halbfloat-Ziel: Bildzeit × 6 auf der Intel Arc). Ob sie am Handy
   tragbar ist, zeigt nur eine Messung am Gerät; sie ersetzt keine sauberen Modelle.

## Offen und nicht geprüft

- Ob die 188 verkehrten Fächer der Kulisse sichtbar flackern: Im geprüften Ausschnitt (Fels mit Mooskappe) sprang ein
  einzelner Punkt. Der Fix in Schritt 1.2 behebt sie ohnehin.
- Nach dem Fix bleiben in den Fichten vereinzelte Punkte (116 statt 411 je Bild); ihre Herkunft ist nicht bestimmt
  (vermutlich Kanten sehr schmaler Dreiecke).
- Wie die Waldmasse aussieht, ist nicht gezeigt; die Wirkung von B1 ist aus den heutigen stetigen Flächen geschätzt.
- Empfindlichkeit für 60 Bilder je Sekunde, für eine tiefere Auflösung (adaptive Auflösung) und für das Querformat ist
  nicht gemessen; die Ursachen hängen davon nicht ab.
