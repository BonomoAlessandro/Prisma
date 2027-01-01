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
