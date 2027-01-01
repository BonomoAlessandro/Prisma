# Messwerte Skybox Wald

Basis für den Vergleich nach ST 6.4. Selber Rechner (Intel Arc 140T, Chrome auf der Grafikkarte), Handy hochkant
(393 × 873, Puffer 786 × 1746, Pixelverhältnis 2), Ausgangsansicht, Level läuft. Skript `tests/himmel-kosten.js`, leichter
Lauf, je Welt zweimal hintereinander. Zeiten nur mit Läufen vom selben Tag vergleichen.

```sh
GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=forest' LEISE_ART=leicht sh tools/leise.sh timeout -k 30 420 \
  node tests/screenshot.mjs kosten-forest 393 873 500 "$(cat tests/himmel-kosten.js)"
```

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
Messungen allein, je zweimal.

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
Streifen mit 12, Stand `f1376731`. Selber Rechner und selbes Skript wie oben, Messungen allein.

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
| Zeit je Bild quer | 2,15 / 2,25 ms | 2,35 / 2,35 / 2,28 / 2,23 ms (Mittel 2,30) | 2,31 ms |

- **Quer liegt die Zeit am Rahmen:** zwei von vier Läufen darüber, Reserve keine. Strand quer zur Kontrolle: 2,88 ms.
- Höchste Zahl der Ecken quer, im Spiel gezählt über 24 Drehungen und 4 Neigungen: 48 187 (Drehung 75°, von oben). Die
  gerechnete Zählung (`vorschau.py … zaehlen`, plus 13 142 Ecken der Kulisse) ergibt nur 47 167: Das Spiel lässt am
  Bildrand mehr Fichten stehen als die Rechnung. Massgeblich ist die Zählung im Spiel.
- Umriss in den Diagonalen: Das Viereck, mit dem Prüfung 02 mass, liegt dort bis rund 200 px im Brett; beide Messpunkte
  fallen dann auf das Brett. Mit den Ecken des Bretts im Bild (540/574, 1279/1167, 540/1907, −198/1167): 90 bis 94 %,
  mit dem Viereck der Prüfung 41 bis 47 %.
