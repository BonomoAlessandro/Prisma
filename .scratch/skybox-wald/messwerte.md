# Messwerte Skybox Wald

Basis für den Vergleich nach ST 6.4. Selber Rechner (Intel Arc 140T, Chrome auf der Grafikkarte), Handy hochkant
(393 × 873, Puffer 786 × 1746, Pixelverhältnis 2), Ausgangsansicht, Level läuft. Skript `tests/himmel-kosten.js`, je
Welt zweimal hintereinander. Zeiten nur mit Läufen vom selben Tag vergleichen.

```sh
# Zeiten: alleiniger Lauf, ohne LEISE_ART (quer: 844 390)
GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=forest' sh tools/leise.sh timeout -k 30 420 \
  node tests/screenshot.mjs kosten-forest 393 873 500 "$(cat tests/himmel-kosten.js)"
# nur zählen: leichter Lauf, die Zeiten darin gelten nicht; Ecken über alle Winkel und Zoom
GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=forest' LEISE_ART=leicht sh tools/leise.sh timeout -k 30 420 \
  node tests/screenshot.mjs winkel-forest 844 390 500 "$(cat tests/himmel-winkel.js)"
```

Alle Zeiten in dieser Datei ausser denen im Abschnitt «Nachmessung im Review» stammen noch aus leichten Läufen
(`LEISE_ART=leicht`): Leichte Läufe aus anderen Arbeitskopien konnten daneben laufen. Massgeblich für alt gegen neu ist
die Nachmessung.

## Basis, 1.1.2027 (Wald `anime`, Strand)

| | Wald heute | Strand | Grenze neuer Wald |
| --- | --- | --- | --- |
| Modelle, Instanzen gesamt | 4, 1464 | 8, 188 | 5, 400 |
| Instanzen im Bild | 118 | 14 bis 15 | |
| Dreiecke der Instanzen im Bild | 58 568 | 56 336 bis 61 538 | 60 000 (mit Felsen) |
| Ecken der Instanzen im Bild | 33 118 | 76 095 bis 83 294 | 50 000 |
| Zeichenaufrufe ganzes Bild | 79 | 82 (ohne Pinsel 76) | 79 |
| Dreiecke ganzes Bild | 443 644 | 483 529 bis 488 731 | |
| Texturen | 21 | 35 | |
| Zeit je Bild, Lauf 1 / 2 | 2,23 / 2,18 ms | 2,75 / 2,76 ms | 2,31 ms (Mittel heute plus 5 %) |
| ohne Pinsel | 2,19 / 2,19 ms | 2,58 / 2,61 ms | |
| dazu ohne Instanzen | 2,04 / 2,03 ms | 2,51 / 2,51 ms | |
| dazu ohne übrige Ebenen | 1,90 / 1,87 ms | 1,82 / 1,88 ms | |

Die Zahlen decken sich mit ST 6.1 (dort 2,10 und 2,81 ms; Streuung ± 0,1 ms von Lauf zu Lauf).

Dateien: `backgrounds/forest` base 1 444 633 Bytes, hd 4 561 255 Bytes; Strand base 1 924 314, hd 3 255 288.

## Neuer Wald, Nahbereich (Ticket 01), gerechnet aus der Blender-Szene

Kein Lauf im Spiel: `vorschau.py` zählt die nahen Fichten, deren Hüllquader im Sichtfeld liegt (wie `cullInstances`). Dazu
kommen die Felsgruppen als ein Netz (3522 Ecken, 2076 Dreiecke).

| Ansicht (vier Richtungen) | Instanzen | Dreiecke | Ecken |
| --- | --- | --- | --- |
| Handy von oben | 29 bis 34 | 10 982 bis 12 198 | 20 601 bis 22 737 |
| Handy flach | 48 bis 69 | 17 808 bis 23 822 | 32 919 bis 43 839 |
| Quer | 64 bis 83 | 23 390 bis 30 022 | 43 470 bis 55 683 |
| Quer flach, geradeaus | 89 | 32 080 | 58 923 |

## Neuer Wald im Spiel (Ticket 03, Teil B), 1.1.2027

Erste Fassung im Spiel: Nahbereich fertig, Himmel und Ferne noch Platzhalter, Panorama mit 24 Abtastwerten, Streifen mit 12.
Selber Rechner, selber Tag und selbes Skript wie die Basis oben.

| | Wald alt | Wald neu | Rahmen |
| --- | --- | --- | --- |
| `base` | 1 444 633 Bytes | 1 205 749 Bytes | 1,40 MB |
| `hd` | 4 561 255 Bytes | 3 675 615 Bytes | 4,0 MB |
| Grafikspeicher base, hd | 43, 214 MB | 44, 214 MB | 45, 214 MB |
| Zeichenaufrufe hochkant, quer (844 × 390) | 79, – | 78, 79 | 79 |
| Modelle, Instanzen gesamt | 4, 1464 | 5, 301 | 5, 400 |
| Instanzen im Bild hochkant, quer | 118, – | 33, 98 | |
| Dreiecke der Instanzen im Bild hochkant, quer | 58 568, – | 6 284, 17 984 | 60 000 (mit Felsen, 564) |
| Ecken der Instanzen im Bild hochkant, quer | 33 118, – | 14 879, 42 929 | 50 000 |
| Dreiecke ganzes Bild | 443 644 | 391 796 | |
| Texturen | 21 | 21 | |
| bildfüllende durchsichtige Ebenen | 2 | 0 | 0 |
| Partikel | 50 | 50 | 50 |
| Zeit je Bild hochkant, Lauf 1 / 2 | 2,23 / 2,18 ms | 2,02 / 2,00 ms | 2,31 ms |
| Zeit je Bild quer | – | 2,30 ms | |

Höchste Zahl der Ecken über 24 Drehungen und 5 Neigungen (`vorschau.py … zaehlen`, gerechnet, ohne die 996 Ecken der
Felsen): hochkant 25 228, quer 47 612 (bei Neigung 1,02). Strand zur Kontrolle am selben Tag: 2,72 ms, 82 Aufrufe.

## Vorabfassung mit Ferne (Ticket 03, Teile C und D), 1.1.2027

Alles Scharfe bis 25 m ist jetzt ein Netz mit gemalten Farben («Kulisse», ohne Textur), dahinter Waldrücken, Nebel, Berge
und der gemalte Nachthimmel. Ganzes Bild mit 24 Abtastwerten, Streifen mit 12. Selber Rechner und selbes Skript wie oben,
keine eigenen Läufe daneben, je zweimal.

| | Wald alt | Teil B | Vorabfassung | Rahmen |
| --- | --- | --- | --- | --- |
| `base` | 1 444 633 Bytes | 1 205 749 | 1 208 250 | 1,40 MB |
| `hd` | 4 561 255 Bytes | 3 675 615 | 2 637 079 | 4,0 MB |
| Grafikspeicher base, hd | 43, 214 MB | 44, 214 MB | 43, 214 MB | 45, 214 MB |
| Zeichenaufrufe hochkant, quer (844 × 390) | 79, – | 78, 79 | 78, 79 | 79 |
| Modelle, Instanzen gesamt | 4, 1464 | 5, 301 | **6**, 202 | 5, 400 |
| Instanzen im Bild hochkant, quer | 118, – | 33, 98 | 31, 76 | |
| Dreiecke der Instanzen im Bild hochkant, quer | 58 568, – | 6 284, 17 984 | 13 627, 21 639 | 60 000 |
| Ecken der Instanzen im Bild hochkant, quer | 33 118, – | 14 879, 42 929 | 26 279, 45 328 | 50 000 |
| Dreiecke ganzes Bild hochkant, quer | 443 644, – | 391 796, – | 398 575, 406 587 | |
| Texturen | 21 | 21 | 21 | |
| bildfüllende durchsichtige Ebenen | 2 | 0 | 0 | 0 |
| Partikel | 50 | 50 | 50 | 50 |
| Zeit je Bild hochkant, Lauf 1 / 2 | 2,23 / 2,18 ms | 2,02 / 2,00 ms | 1,97 / 1,99 ms | 2,31 ms |
| Zeit je Bild quer, Lauf 1 / 2 | – | 2,30 ms | 2,15 / 2,25 ms | |

- Das sechste Modell ist die Kulisse (12 925 Ecken, 8007 Dreiecke, eine Instanz, immer ganz im Bild). Sie ersetzt die Ebene
  `bakedMesh` samt Textur, die Zahl der Aufrufe bleibt darum gleich.
- Höchste Zahl der Ecken über 24 Drehungen und 5 Neigungen (`vorschau.py … zaehlen`, gerechnet, plus Kulisse): quer 48 806
  (bei Neigung 1,02). Viel Platz nach oben bleibt nicht.
- Strand zur Kontrolle am selben Tag: 2,66 ms, 82 Aufrufe.
- Pinsel am Handy, hochkant: aus 1,98 ms und 78 Aufrufe, Stufe 3 2,41 ms und 84, Stufe 2 2,55 ms und 84. Mit Pinsel reissen
  Zeit und Aufrufe den Rahmen; von oben ist der Unterschied kaum zu sehen.

## Nachbesserung in Vorschauqualität (Ticket 05, Teil A), 1.1.2027

Pfad, Ufer, Wasser und Mondstriche liegen neu als flache Formen im Netz der Kulisse. Ganzes Bild mit 24 Abtastwerten,
Streifen mit 12, Stand `f1376731`. Selber Rechner und selbes Skript wie oben, keine eigenen Läufe
daneben.

| | Vorabfassung | Teil A | Rahmen |
| --- | --- | --- | --- |
| `base` | 1 208 250 Bytes | 1167684 | 1,40 MB |
| `hd` | 2 637 079 Bytes | 2369687 | 4,0 MB |
| Grafikspeicher base, hd | 43, 214 MB | 43, 214 MB | 45, 214 MB |
| Zeichenaufrufe hochkant, quer (844 × 390) | 78, 79 | 79, 79 | 79 |
| Modelle, Instanzen gesamt | 6, 202 | 6, 205 | 6, 400 |
| Dreiecke der Instanzen im Bild hochkant, quer | 13 627, 21 639 | 14 609, 23 615 | 60 000 |
| Ecken der Instanzen im Bild hochkant, quer | 26 279, 45 328 | 26 718, 48 006 | 50 000 |
| bildfüllende durchsichtige Ebenen, Partikel | 0, 50 | 0, 50 | 0, 50 |
| Zeit je Bild hochkant | 1,97 / 1,99 ms | 1,99 / 2,09 ms | 2,31 ms |
| Zeit je Bild quer | 2,15 / 2,25 ms | 2,35 / 2,35 / 2,28 / 2,23 ms (Mittel 2,30) | 2,47 ms (Review) |

- Quer liegt die Zeit im Rahmen. Hier stand zuerst «am Rahmen, ohne Reserve»: Das mass quer an der Grenze des Hochformats
  (2,31 ms). Strand quer zur Kontrolle: 2,88 ms.
- Höchste Zahl der Ecken quer, im Spiel gezählt über 24 Drehungen und 4 Neigungen: 48 187 (Drehung 75°, von oben). Die
  gerechnete Zählung (`vorschau.py … zaehlen`, plus 13 142 Ecken der Kulisse) ergibt nur 47 167: Das Spiel lässt am
  Bildrand mehr Fichten stehen als die Rechnung. Massgeblich ist die Zählung im Spiel.
- Umriss in den Diagonalen: Das Viereck, mit dem Prüfung 02 mass, liegt dort 160 bis 180 px zu weit innen; beide Messpunkte
  fallen dann auf das Brett. Mit den Ecken des Bretts im Bild (540/574, 1279/1167, 540/1907, −198/1167): 90 bis 94 %,
  mit dem Viereck der Prüfung 41 bis 47 %.

### Verfahren «Umriss des Bretts»

Bilder `tools/blender/out/forest/spiel/wald_<Grad>.png`, 1081 × 2401 px. Entlang jeder Brettkante alle 2 % der Länge (von
3 % an) zwei Felder von 11 × 11 px: eines 32 px innerhalb, eines 30 px ausserhalb der Kante, senkrecht zu ihr. Je Feld
Mittel von R, G, B, daraus L. Ein Punkt zählt als erfüllt, wenn sich die beiden L um mindestens 10 unterscheiden. Punkte
ausserhalb des Bilds oder unter den Knöpfen (x 54 bis 97 %, y 91,5 bis 98,5 %) entfallen. Bei 0, 90, 180 und 270° ist es
Verfahren und Viereck der Prüfung (`krit.mjs`), die Felder liegen dort in Richtung Brettmitte statt senkrecht.

Ecken des Bretts im Bild, oben, rechts, unten, links:

| Ansicht | Ecken (x, y in px) | Herkunft |
| --- | --- | --- |
| 000, 090, 180, 270 | (78, 737), (1036, 754), (1088, 1690), (−8, 1664) | Prüfung 02 (`krit.mjs`) |
| 045, 135, 225, 315 | (540,5, 574,5), (1279,3, 1167,4), (540,5, 1907,4), (−198,3, 1167,4) | aus der Spielkamera gerechnet |

Gerechnet heisst: halbe Brettkante 4,9 m, Sichtfeld 44°, Neigung 0,46 rad gegen die Senkrechte, Abstand 28 m, Blickpunkt
0,35 m vor der Brettmitte. Die Prüfung nahm in den Diagonalen (540, 612), (1100, 1268), (520, 1898), (−35, 1250). Dieses
Viereck liegt rechts und links 160 bis 180 px zu weit innen: Beide Felder treffen dort das Brett, und es gibt
keinen Unterschied zu messen.

## Endfassung (Ticket 05, Teil B), 2.1.2027

Volle Qualität: ganzes Bild mit 64 Abtastwerten, Streifen mit 32, Stand `efaca6d9`. Selber Rechner und selbes Skript wie
oben, keine eigenen Läufe daneben, je zwei Läufe.

| | Wald bisher (`anime`) | Teil A | Endfassung | Rahmen |
| --- | --- | --- | --- | --- |
| `base` | 1 444 633 Bytes | 1 167 684 | 1 165 584 | 1,40 MB |
| `hd` | 4 561 255 Bytes | 2 369 687 | 2 364 915 | 4,0 MB |
| Grafikspeicher base, hd | 43, 214 MB | 43, 214 MB | 43, 214 MB | 45, 214 MB |
| Zeichenaufrufe hochkant, quer | 79, – | 79, 79 | 79, 79 | 79 |
| Modelle, Instanzen gesamt | 4, 1464 | 6, 205 | 6, 205 | 6, 400 |
| Dreiecke der Instanzen im Bild hochkant, quer | 58 568, – | 14 609, 23 615 | 14 594, 23 600 | 60 000 |
| Ecken der Instanzen im Bild hochkant, quer | 33 118, – | 26 718, 48 006 | 26 693, 47 981 | 50 000 |
| höchste Zahl der Ecken quer, 24 Drehungen, 4 Neigungen, Zoom 1 | | 48 187 | 48 162 (Review, feiner: 48 762) | 50 000 |
| bildfüllende durchsichtige Ebenen, Partikel | | 0, 50 | 0, 50 | 0, 50 |
| Zeit je Bild hochkant | 2,23 / 2,18 ms | 1,99 / 2,09 ms | 2,09 / 2,03 ms | 2,31 ms |
| Zeit je Bild quer | 2,35 ms (Review) | 2,30 ms (Mittel) | 2,28 / 2,31 ms | 2,47 ms (Review) |

- Quer liegt die Zeit im Rahmen, mit Reserve (richtiggestellt nach dem Review, S2; siehe «Nachmessung im Review»).
- Rendern: 1468 s für den gültigen Lauf (CPU, alle Kerne, Priorität BelowNormal). Ein erster Lauf (1483 s) wurde verworfen:
  Der Zuschlag fürs Kopfband war zu stark, die Spanne lag in 045, 135 und 180 bei 15,5 bis 15,8.
- Gegen die Vorschau (24 und 12 Abtastwerte) in denselben Ansichten: Korn in ruhigen Flächen gleich (Streuung 0,33 L vorher
  und nachher), Bildmittel je Kanal höchstens 0,3 von 255 verschoben. Sichtbar anders sind nur Bachufer, Kopfband in 045
  und die Orte der Glühwürmchen.

## Brettfarbe E11 (Ticket 06, Teil A), 2.1.2027

Commit `e20d667`. Bilder `brett_vorher_*`, `brett_nachher_*` und `brett_vergleich.png` in `tools/blender/out/forest/spiel/`,
hochkant bei 0°. `#1D4A57` und `#1E5850` sind Farben im Bild, keine Datenwerte: Geändert ist das Farbpaar `moss` der
Brett-Angabe, im Spiel auf die Zielfarbe eingestellt. Felder von 29 × 29 px in freien Zellen, abseits der Strahlen.

| | vorher | nachher |
| --- | --- | --- |
| `moss` (dunkel, hell) | 0,075 0,224 0,277 / 0,112 0,301 0,368 | 0,058 0,25 0,238 / 0,09 0,335 0,321 |
| Feld, Tutorial 1 | `#224F5C`, L 31,1, 194° | `#1D5850`, L 33,6, 172° |
| Feld, Level 208 (mit Licht der Strahlen) | `#2B525E`, L 32,5, 194° | `#275A53`, L 34,7, 172° |
| Boden daneben | `#4B7F86`, L 50,1, 186° | gleich |
| Boden gegen Feld, Tutorial 1 | 7° und 19,0 L, ΔE2000 17,6 | 14° und 16,5 L, ΔE2000 16,4 |
| blauer Zielstein (L 32,0, 225°) gegen Feld, Level 208 | 31°, ΔE2000 16,2 (ΔE76 67) | 53°, ΔE2000 32,2 (ΔE76 80) |
| Gitterlinie gegen Feld, Tutorial 1 | 42,9 L, 4,42 : 1 | 40,7 L, 4,07 : 1 |
| Gitterlinie gegen Feld, Level 208 | 40,4 L, 4,07 : 1 | 38,7 L, 3,80 : 1 |
| grüner Strahl gegen Feld, Level 208 | ΔE76 69 | ΔE76 56 |
| Umriss 000, 090, 180, 270 | 97, 91, 96, 95 % | 97, 90, 96, 95 % |
| Umriss 045, 135, 225, 315 | 94, 89, 91, 93 % | 93, 90, 90, 92 % |

## Nachmessung im Review (Ticket 06, Teil B), 2.1.2027

Zahlen des Reviewers aus `review.md`, alle auf `bbfe92f`. Zeiten allein gemessen, alt (`main`) und neu abwechselnd, quer je
vier Läufe, hochkant je zwei. Die Grenze ist je Format der alte Wald plus 5 %.

| | alter Wald | neuer Wald | Grenze |
| --- | --- | --- | --- |
| Zeit je Bild hochkant | 2,16 ms | 2,07 ms (−4 %) | 2,26 ms |
| Zeit je Bild quer | 2,35 ms | 2,18 ms (−7 %) | 2,47 ms |
| Ecken der Instanzen im Bild quer, Ausgangsansicht | 108 120 | 47 981 | 50 000 |

Ecken über alle Winkel und den Zoom von Hand (je Zoom 120 Drehungen × 10 Neigungen):

| | höchste Zahl der Ecken | Ansichten über 50 000 |
| --- | --- | --- |
| quer, Zoom 1 | 48 762 (Drehung 267°, Neigung 0,93) | 0 von 1200 |
| quer, Zoom 1,25 (ganz herausgezoomt) | 51 619 (Drehung 69°, Neigung 0,83) | 43 von 1200 |
| quer, Zoom 0,8 (ganz herangezoomt) | 46 722 (Drehung 267°, Neigung 0,93) | 0 von 1200 |
| hochkant, Zoom 1 | 34 408 | 0 |
| hochkant, Zoom 1,25 | 37 865 | 0 |

Die Grenze von 50 000 gilt für Zoom 1, der Rest ist hingenommen: Entscheid in der Spec, unter «Kostenrahmen». Das
Zählskript liegt als `tests/himmel-winkel.js` im Repo; ein Lauf quer damit ergab am 2.1.2027 dieselben drei Werte.

## Flackern der Fichten, Schritt A1 (Ticket 07), 2.1.2027

Astflächen richtig zerlegt, nur Daten; Stand `efaca6d9` (vorher) gegen `fb791f06` (nachher). Probe
`tests/himmel-probe/lauf.mjs`, Handy hochkant (393 × 873, Puffer 786 × 1746, Grafikkarte), 90 Bilder Schwanken; Bedeutung
der Werte in `tests/himmel-probe/flackern.js`, Verfahren in `diagnose-07.md`. Die Werte vorher decken sich mit denen der
Diagnose.

| Klasse Fichten | vorher | nachher | Soll |
| --- | --- | --- | --- |
| Ausgangsansicht: Energie | 15,04 | 7,52 | höchstens 8 |
| Ausgangsansicht: Dauerflackern je 1000 | 83,6 | 8,1 | höchstens 10 |
| Ausgangsansicht: Punkte je Bild | 411 | 110 | höchstens 120 |
| flach (0,55 rad): Energie | 20,48 | 15,99 | höchstens 17 |
| flach: Dauerflackern je 1000 | 79,3 | 36,1 | höchstens 40 |
| flach: Punkte je Bild | 1002 | 815 | – |

Kulisse, Panorama und Brett unverändert (Kulisse Energie 6,28 und 6,31, Dauerflackern 5,7 und 5,5).

| Kosten | vorher | nachher |
| --- | --- | --- |
| Zeichenaufrufe hochkant, quer | 79, 79 | 79, 79 |
| Ecken der Instanzen im Bild hochkant, quer | 26 693, 47 981 | 26 693, 47 981 |
| höchste Zahl der Ecken quer bei Zoom 1 | 48 762 | 48 762 |
| `base`, `hd` (Bytes) | 1 165 584, 2 364 915 | 1 165 584, 2 364 915 |

- In einem von drei Läufen standen hochkant 80 Aufrufe und 2 Dreiecke mehr. Geklärt: Das ist keine Ebene des Walds,
  sondern der Glanzstern auf dem Kristall des Bretts (`src/seite/brett/elemente.js`, um Zeile 793), rund alle 3 s für
  etwa 0,25 s, in jeder Welt. Über 80 s gezählt: 2216 Bilder mit 79 Aufrufen, 209 mit 80, 66 mit 91 (in der ersten
  Sekunde eines Levels der Leuchthinweis an zwei Steinen).
- Im Export sind Orte, Licht, Ecken und Farben der Fichten Byte für Byte gleich; anders sind nur die Reihenfolge der
  Dreiecke und das Eigenlicht der Asthälften, bei der Kulisse drei Felsflächen.
- Bildzeit, allein und ohne Blender gemessen, je drei Läufe: hochkant 2,13 / 2,03 / 2,03 ms (Mittel 2,06; Review 2,07;
  Grenze 2,26), quer 2,19 / 2,25 / 2,22 ms (Mittel 2,22; Review 2,18; Grenze 2,47).

### Deckungsgleiche Flächen (Hinweis aus dem Vulkan), 2.1.2027

Paare von Dreiecken, die in derselben Ebene liegen (näher als 2 mm) und sich um mehr als 2 cm² überdecken, je Paket:

| | vor A1 | nach A1 (`fb791f06`) | jetzt (`a9be06e2`) |
| --- | --- | --- | --- |
| fünf Fichten | 21, 9, 24, 15, 0 | 0 | 0 |
| Kulisse | 60 (3,5 m²) | 58 | 0 |

- 53 Paare am Tümpel: Das Wasserband des Bachs lag gleich hoch wie die Wasserform des Tümpels (jetzt 1 cm tiefer). 5 Paare
  in einer Mooskappe: Ihr Rand berührt die Felskante, Blender legt dort Dreiecke übereinander (jetzt stückweise
  beschnitten).
- **Auf das Flackern haben sie keinen messbaren Einfluss** (`flackern`, Klasse Kulisse, Energie vorher und nachher): Richtung
  Tümpel Ausgang 6,66 und 6,65, flach 1,52 und 1,52. Die beiden Wasserflächen unterscheiden sich nur um 3 bis 5 von 255.
  Die Punkte in den Fichten flach (814 und 815) sind kein Tiefenstreit.
- Andere Welten, Ist-Stand im Test festgehalten (dort in Schritten der gepackten Ecken gezählt): Dorf 66 und 292
  (Haus, Nachbarn), Strand 2, 2 und 3. Vulkan und Wüste 0. Netze ohne Index (Blätter, Fiedern) prüft der Test nicht.
- `base` 1 165 732 Bytes (+148), Kulisse 9 Ecken mehr, Orte und Licht der Fichten Byte für Byte gleich.

### Bewegung des Panoramas, Basis vor Schritt B1

`… lauf.mjs bewegung <name>`, zwölf Ansichten, Median / P90 in Pufferpixeln, Stand `fb791f06` (gleich wie `efaca6d9`: A1
ändert das Panorama nicht).

| | Schwanken | Drehen um 10° | Neigen um 0,1 rad | Anteil am Tiefensprung |
| --- | --- | --- | --- | --- |
| Rand vorn, 36–45 m | 2,4 / 6,7 | 5,3 / 14,5 | 3,2 / 8,9 | 38,7 % |
| Rand vorn, 45–60 m | 3,1 / 8,4 | 7,1 / 18,7 | 4,2 / 10,9 | 91,6 % |
| Rand vorn, 60–88 m | 2,3 / 5,6 | 4,9 / 11,3 | 3,4 / 8,7 | 95,8 % |
| Fläche, 36–45 m | 0,2 / 1,1 | 0,4 / 2,3 | 0,3 / 1,4 | |
| Fläche, 45–60 m | 0,5 / 1,3 | 1,1 / 2,8 | 0,8 / 1,7 | |

## Waldmasse, Schritt B1 (Ticket 07), 2.1.2027

Der gemalte Wald von 35,5 bis 92 m ist ein Kronendach, das nach hinten ansteigt (`tools/blender/szenen/forest/waldmasse.py`,
3641 Kronen und ein Schleier 3 m unter den Spitzen). Stand `a9be06e2` (vorher) gegen `b774c732` (nachher), voll gerendert
in 26 min (Bau 65 s, Skybox 1498 s). Alles gemessen, wo nicht anders vermerkt.

Sollwerte des Plans (Schätzungen der Diagnose), Band 36 bis 60 m:

| | vorher | nachher | Soll | |
| --- | --- | --- | --- | --- |
| Waldpixel an einem Tiefensprung | 52 % | 18,7 % | höchstens 20 % | gehalten |
| Schwanken, Rand vorn, P90 (36–45, 45–60 m) | 6,7 und 8,4 Pixel | 3,2 und 3,3 Pixel | höchstens 2 Pixel | **verfehlt** |
| Drehen um 10°, Rand vorn, P90 (36–45, 45–60 m) | 14,5 und 18,7 Pixel | 7,1 und 7,5 Pixel | höchstens 5 Pixel | **verfehlt** |

«Rand vorn» zählt nur Punkte an einem Tiefensprung, also gerade die, die übrig bleiben (Schwanken 36–45 m noch 21 Punkte).
Darum zählt `bewegung.js` neu auch die Klasse «alle» (alle Punkte des Bands): Median / P90 in Pufferpixeln, Anteil über 2 Pixel.

| alle Punkte | Schwanken vorher | nachher | Drehen um 10° vorher | nachher |
| --- | --- | --- | --- | --- |
| 36–45 m | 0,5 / 3,0, 18,6 % | 0,2 / 0,9, 0,7 % | 1,0 / 6,6, 39,6 % | 0,5 / 2,0, 10,2 % |
| 45–60 m | 2,0 / 5,6, 48,9 % | 0,7 / 1,6, 5,2 % | 4,2 / 11,9, 74,4 % | 1,5 / 3,6, 37,3 % |
| 60–88 m | 2,7 / 7,4, 60,2 % | 1,0 / 2,5, 18,5 % | 5,2 / 15,1, 79 % | 2,1 / 5,3, 52,0 % |

- **Abweichung vom Plan:** Die Masse ein bis drei Meter hinter den Bäumen, auf 70 % der Kronenhöhe, reicht nicht: Der Blick
  streift sie mit 6 bis 20°, hinter einer Spitze von 3 m liegt erst 15 m weiter wieder Wald. In der Simulation (ohne
  Blender, nicht gerendert) blieb der Rand vorn so bei P90 7,4 (Schwanken) und 15,2 Pixeln (Drehen).
- Verworfen nach Proberendern: verstreute Kegel mit geschwungener Kante, Kronen heller als der Schleier (wirkt trüb).
- Einzelne Stummel vor der ersten Reihe (bei 0° und 180°): Kronen, die weniger als 1,5 m aus dem Boden ragen, fallen weg.
- Helle Stelle bei 0° rechts der Mitte, flach: Im Ausschnitt noch 10 061 statt 17 714 Pixel über L 38, der Boden selbst
  L 42,3 statt 43,5. Ein Streifen Boden vor dem Waldrand bleibt sichtbar, ebenso bei 180° links
  der offene Hang vor dem Wald; Löcher innerhalb des Gürtels sind in den vier flachen Ansichten keine mehr zu sehen.

| Kosten | vorher | nachher | Grenze |
| --- | --- | --- | --- |
| Zeichenaufrufe hochkant, quer | 79, 79 | 79, 79 | 79 |
| Ecken der Instanzen im Bild hochkant, quer | gleich (abgeleitet: dieselben Modelle an denselben Orten) | 26 702, 47 990 | – |
| höchste Zahl der Ecken quer, Zoom 1 / 1,25 / 0,8 | 48 762 / 51 619 / 46 722 (Review) | 48 771 / 51 628 / 46 731 | 50 000 bei Zoom 1 |
| höchste Zahl der Ecken hochkant, Zoom 1 / 1,25 / 0,8 | 34 408 / 37 865 / – (Review) | 34 417 / 37 874 / 30 953 | – |
| `base`, `hd` (Bytes) | 1 165 732, 2 364 915 | 1 175 961, 2 546 151 | `base` 1,40 MB |
| Zeit je Bild hochkant (allein, drei Läufe) | 2,06 ms | 2,02 / 2,04 / 2,05 ms, Mittel 2,04 | 2,26 ms |
| Zeit je Bild quer (allein, drei Läufe) | 2,22 ms | 2,22 / 2,19 / 2,18 ms, Mittel 2,20 | 2,47 ms |

Flackern (Energie / Dauerflackern je 1000), die Fichten und die Kulisse sind dieselben:

| | Fichten vorher | nachher | Kulisse vorher | nachher |
| --- | --- | --- | --- | --- |
| 0°, Ausgang | 7,52 / 8,1 | 7,52 / 8,1 | 6,31 / 5,5 | 6,32 / 5,6 |
| 0°, flach | 15,99 / 36,1 | 15,05 / 36,3 | 1,47 / 0,30 | 1,47 / 0,34 |
| 90° (Tümpel), Ausgang | 8,60 / 14,5 | 8,60 / 14,6 | 6,65 / 11,4 | 6,65 / 11,6 |
| 90° (Tümpel), flach | 14,97 / 20,1 | 12,91 / 19,1 | 1,52 / 0,38 | 1,52 / 0,38 |

Kopfzeile (oberste 15 % der Ausgangsansicht, Mittel L / Spanne; Rahmen: Mittel 10–16, Spanne höchstens 15):

| | 0° | 45° | 90° | 135° | 180° | 225° | 270° | 315° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| vorher | 11,0 / 12,6 | 10,1 / 14,5 | 11,3 / 12,4 | 10,7 / 13,6 | 12,3 / 12,7 | 10,6 / 10,7 | 11,0 / 11,5 | 11,2 / 14,2 |
| nachher | 10,9 / 12,6 | 10,3 / 14,7 | 11,5 / 12,4 | 10,9 / 13,5 | 12,4 / 12,1 | 10,5 / 10,4 | 10,8 / 11,0 | 10,7 / 13,5 |

Bei 45° ist die Spanne um 0,2 grösser, das Mittel um 0,2 heller.
