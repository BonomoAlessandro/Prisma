# Messwerte Skybox Vulkan

Rechner: Intel Arc 140T, Chrome auf der Grafikkarte, 2.1.2027. Hochkant 393 × 873, quer 844 × 390, Ausgangsansicht, Level
läuft. Jede Zeile zweimal gemessen, allein (ohne `LEISE_ART`, kein Blender), Konsole leer. Zeiten nur mit Läufen vom selben Tag
vergleichen; die Streuung von Lauf zu Lauf beträgt rund ± 0,1 ms. Skripte: `tests/himmel-kosten.js` (wie beim Wald) und
`tests/himmel-anteile.js` (Bildzeit ohne je eine Ebene, von oben und flach, Median aus 7 × 40 Bildern).

## Basis: alter Vulkan (Ticket 01)

Zeit je Bild in ms, Lauf 1 / 2, aus `himmel-anteile.js` (in Klammern `himmel-kosten.js`):

| | hochkant von oben | hochkant flach | quer von oben | quer flach |
| --- | --- | --- | --- | --- |
| ganzes Bild | 3,85 / 3,89 (3,82 / 3,92) | 3,28 / 3,33 | 3,46 / 3,57 (3,38 / 3,51) | 2,91 / 2,93 |
| Welt ohne Ebenen | 1,83 / 1,86 (1,83 / 1,92) | 1,95 / 2,00 | 2,02 / 2,15 (1,96 / 1,99) | 2,15 / 2,16 |
| ohne `lavaPool` | 1,83 / 1,88 | 2,02 / 2,08 | | |
| ohne `fireNests` | 3,74 / 3,86 | 3,19 / 3,34 | | |
| ohne `bakedMesh` | 3,81 / 3,85 | | | |

75 Zeichenaufrufe (68 ohne Ebenen), 300 084 Dreiecke, 1118 Partikel, 22 Texturen. `base` 736 898 Bytes, `hd` 3 875 088 Bytes,
Grafikspeicher 44 und 219 MB. Der See (`lavaPool`) macht von oben die ganze Differenz zur Welt ohne Ebenen aus: 2,0 ms.

**Grenzen für den neuen Vulkan** (Spec, auf diese Basis gerechnet): von oben Welt ohne Ebenen plus 0,28 = 2,11 bis 2,14 ms,
flach plus 0,3 = 2,25 bis 2,30 ms, quer 2,3 ms.

## Option `pulse` ohne Wirkung auf Wald und Strand

Shadertext und Attribute mit und ohne die Änderung gleich (Prüfsummen). Bildpaare vorher, nachher:

| | grösste Abweichung (von 255) | Anteil der Pixel |
| --- | --- | --- |
| von oben, 000 (Wald, Strand) | 0 | 0 |
| Wald, übrige Ansichten | 76 | höchstens 0,068 % |
| Strand, übrige Ansichten | 40 | 0,0013 % |
| Gegenprobe: Wald 090, zweimal derselbe Stand | 72 | 0,024 % |

Die Abweichungen liegen damit im Rauschen der Aufnahme.

## Probe am alten Panorama (nur Daten, wieder entfernt)

Kulisse aus Probebändern (7176 Ecken, 7610 Dreiecke), 44 Nester mit 106 Zungen, zweite Ebene `fireNests` mit 2 × 24 Funken und
ohne Flammen. B mit `pulse`, A ohne. Es sind Probedaten, nicht die Szene: Die Zeiten der fertigen Szene stehen weiter unten.

| ms, Lauf 1 / 2 | A (ohne `pulse`) | B (mit `pulse`) |
| --- | --- | --- |
| hochkant von oben | 1,90 / 1,86 | 1,86 / 1,89 |
| – Welt ohne Ebenen | 1,85 / 1,83 | 1,83 / 1,85 |
| hochkant flach | 2,02 / 1,96 | 1,96 / 1,97 |
| – Welt ohne Ebenen | 1,96 / 1,94 | 1,96 / 1,94 |
| quer, `himmel-kosten.js` | 2,05 / 2,09 | 2,04 / 1,99 |

- `pulse` kostet nicht messbar (B liegt innerhalb der Streuung von A).
- Alle Ebenen zusammen kosten 0,02 bis 0,09 ms; 106 Zungen in 44 Nestern einzeln nicht messbar.
- 71 Zeichenaufrufe (68 ohne Ebenen, je Ebene einer), 48 Partikel, 46 Geometrien.
- Zwei Ebenen `fireNests` und eine ohne Flammen laufen; `pack.mjs` und das Schema nehmen sie an.
- Ruhe-Bildrate mit `pulse` (`leerlauf-probe.mjs --handy`): 30,1 Bilder/s in Ruhe, 60 bei Eingabe, erstes Bild nach jeder der
  neun Eingaben im nächsten Bildschirmbild; mit `--still` 0 Bilder in Ruhe.

## Urteil zum Kostenrahmen

Der Rahmen hält mit Reserve: von oben rund 1,9 ms gegen die Grenze 2,11 bis 2,14 und gegen 3,9 ms heute, also etwa die Hälfte.
Fassung B (mit `pulse`) ist gewählt, A bringt nichts. An der Spec ist keine Grenze zu ändern; zwei Schätzungen stimmen nicht:
Zeichenaufrufe 71 statt 73, Kosten der Kulisse unter 0,05 ms. Nicht gemessen: das Poco selbst (Strom, Wärme).
