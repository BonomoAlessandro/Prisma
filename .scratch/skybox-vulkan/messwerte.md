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
| Wald 090 | 76 | 0,027 % |
| Wald flach | 76 | 0,068 % |
| Strand, übrige Ansichten | 40 | 0,0013 % |
| Gegenprobe: Wald 090, zweimal derselbe Stand | 72 | 0,024 % |

Wald 090 liegt damit im Rauschen der Aufnahme. Für «Wald flach» und den Strand gibt es keine eigene Gegenprobe; dort stützt sich
der Schluss auf den gleichen Shadertext.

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

## Fertige Szene, erste Fassung (Ticket 02, Paket `c026a144`)

| | gemessen | Grenze |
| --- | --- | --- |
| `base` / `hd` | 604 864 / 1 941 485 Bytes | 736 898 / 3,88 MB |
| Grafikspeicher `base` / `hd` | 43 / 214 MB | 44 / 219 MB |
| Kulisse | 6907 Ecken, 5182 Dreiecke, höchste Kante −6,36 m | 9000 / 8500 |
| Zeichenaufrufe | 71 (68 ohne Ebenen) | 75 |
| Partikel | 48 Funken, dazu 103 Zungen in 44 Nestern | 50, 120 Zungen |

Die Kulisse ist ein Modell mit einer Instanz: Ihre Ecken hängen nicht von Drehung, Neigung oder Zoom ab (überlegt, nicht gezählt).

Zeit je Bild in ms, Lauf 1 / 2, allein gemessen, kein Blender, aus `himmel-anteile.js` (in Klammern `himmel-kosten.js`):

| | A, ohne `pulse` | B, mit `pulse` (gepackt) | Welt ohne Ebenen (B) | Grenze |
| --- | --- | --- | --- | --- |
| hochkant von oben | 1,86 / 1,91 (1,85 / 1,85) | 1,87 / 1,86 (1,91 / 2,04) | 1,81 / 1,83 | 2,11 |
| hochkant flach | 2,00 / 1,94 | 1,91 / 1,94 | 1,90 / 1,94 | 2,25 |
| quer von oben | 2,04 / 1,95 (1,98 / 2,04) | 1,99 / 1,99 (1,96 / 1,93) | 1,95 / 1,94 | 2,3 |
| quer flach | 2,14 / 2,08 | 2,13 / 2,09 | 2,11 / 2,07 | 2,3 |

A lief mit dem Paket davor (`2a5db05b`, 7572 Ecken); B lief mit beiden Paketen und gab dieselben Zeiten. Ruhe-Bildrate mit diesem Paket davor: 30,0
Bilder/s in Ruhe, 60,2 bei Eingabe. Von oben also rund 1,9 ms gegen 3,9 ms beim alten Vulkan. Das Poco ist nicht gemessen.

### Masszahlen der Spec (acht Drehungen von oben, Spielbilder `v5_*`)

| | Ist | Soll | |
| --- | --- | --- | --- |
| V3 Fugenstücke im Bild | 2 bis 6 | höchstens 8 | erfüllt |
| V3 kreuzen den Brettumriss (Entwurf) | 1 bis 2 | höchstens 3 | erfüllt |
| Fuge am Stück nahe einer Strahlrichtung (Entwurf) | höchstens 1,6 m | 1,8 m | erfüllt |
| gerades Stück einer Fuge (Entwurf) | 12 Fugen 1,8 m, sechs 2,1 bis 2,7 m | 1,8 m | **verfehlt** |
| V4 Glutfläche der Welt | 1,1 bis 4,6 % (alt 15,7 bis 19,2) | 5 bis 9 % | **verfehlt, zu wenig** |
| – oberes Band | 2,7 bis 11,7 % | 10 bis 16 % | fünf von acht (135: 5,2; 180: 2,7; 090: 9,4) |
| – unteres Band | 0,1 bis 1,4 % | höchstens 4 % | erfüllt |
| V4 offene Glut, Median über 12 s | L 46 bis 53, hellste 5 % L 54 bis 61 | L 52 bis 60 | **meist knapp darunter** |
| V4 Glimmen, Median über 12 s | L 39 bis 46 | L 40 bis 46 | erfüllt bis auf 1 L |
| V4 ruhige Fenster, Welt | 53 bis 68 % | mindestens 50 % | erfüllt |
| – unteres Band | 65 bis 94 % | mindestens 75 % | **045: 69,5 und 225: 65,3 verfehlt** |
| V5 Kruste am Brettumriss, Median | L 41,7 bis 42,7 | L 38 bis 44 | erfüllt |
| V5 Abstand zum Brett | Median 17 bis 30 L; an 3 bis 20 % der Stellen unter 10 L | überall mindestens 10 L | **verfehlt an einzelnen Stellen** |
| V5 unter L 10 | 0,4 bis 1,3 % | nichts | **knapp verfehlt** (gezeichnete Ufer) |
| V7 Nester je 27° | 1 bis 5, grösste Lücke 17,5° | 1 bis 7, 18° | erfüllt |

Offene Glut und Glimmen sind am Paket davor gemessen (gleiche Farben). Zur Glutfläche: Der Verlauf hinter der vierzeiligen
Kopfzeile dunkelt das Bild bis auf etwa 22 % der Höhe ab, dort zählt offene Glut nicht mit.

### Flackern und Wackeln (Lehre aus dem Wald, `../skybox-wald/diagnose-07.md`)

Gemessen mit den Skripten der Diagnose, für den Vulkan angepasst: Handy hochkant, 90 Bilder Schwanken (3 s), Zeit der
Ebenen angehalten; Pixel des Puffers (786 × 1746).

| Modell | erster Stand (`2a5db05b`) | jetzt |
| --- | --- | --- |
| verkehrte Fächerdreiecke | 25 | 0 |
| deckungsgleiche Flächen, näher als 5 mm | 72 Paare, 1,17 m² | 0 |
| Dauerflackern je 1000 Pixel der Kulisse, oben 000 / 090 | 9,5 / 3,5 | 7,1 / 0,6 |
| – flach 000 / 090 / 180 | 8,0 / 10,0 / 7,6 | 7,1 / 6,2 / 3,0 |

Zum Vergleich der Wald: Fichten 83,7, nach dem Fix 8,3. Was bleibt, sind in der Sprungkarte Kanten mit viel Kontrast (Glut
gegen Ufer), die mit der Kamera wandern. Darum liegt auch die «Energie» der Kulisse mit 31 bis 34 von oben hoch.

| Panorama, Schwanken, Median / P90 in Pixeln | erster Stand | jetzt |
| --- | --- | --- |
| Rand vorn 36–45 m (Messpunkte) | 1,7 / 2,6 (281) | 0,8 / 0,9 (8) |
| dahinter 36–45 m | 0,5 / 1,0 (550) | keine |
| dahinter 45–60 m (Rinnen, Terrassen) | 0,7 / 1,8 (954) | 0,7 / 1,6 (359) |
| dahinter 60–88 m | 0,7 / 1,4 (786) | 0,7 / 1,2 (676) |
| Flächen 36–88 m | 0,1 bis 0,3 / höchstens 0,7 | gleich |

- Flammen gegen den gemalten Grund unter ihnen: Median 0,4, P90 0,8, höchstens 1,5 Pixel.
- Abstände: See bis 37 bis 46 m, Hang geschlossen bis zum Rand bei 84 bis 105 m, Kegel bei 2600 m (hinter der Schale).
- Nicht nachstellbar: Rasterer und Tiefengenauigkeit des Adreno; am Poco ansehen.

## Lavasee (Ticket 04)

Gemessen am 2.1.2027 auf demselben Rechner. Masse mit `tests/see-probe/` (aus `prototyp-3/masse.js` und `flimmern.js`):
hochkant, Puffer 786 × 1746, ganze Seefläche, vier Drehungen, Startzeiten 100 und 137 s Spielzeit. Bildzeiten mit
`tests/himmel-anteile.js`, allein, kein Blender; sie sind Richtwerte des Umsetzers, gültig misst der Reviewer.

### Etappe 0: alter See

Das Register zeigt wieder auf die Daten des alten Stands (`daten: sky/volcano`, Ebenen `bakedMesh`, `lavaPool`,
`fireNests`). `base` und `hd` (`2752cfc0`) sind Byte für Byte gleich wie in der Hauptkopie, der Eintrag im Register auch.

| | T3, Abschnitt 4 | hier |
| --- | --- | --- |
| Glutfläche | 23,5 % | 23,5 % |
| Glut L Median / 95 % | 53,9 / 72,1 | 53,9 / 72,1 |
| Kruste L 5 / 50 / 95 % | 7,0 / 10,6 / 15,8 | 7,0 / 10,6 / 15,8 |
| Fugen je 100 CSS-Pixel | 2,5 | 2,5 |
| Fugenbreite 10 / 50 / 90 % | 1,9 / 5,9 / 19,2 | 1,9 / 5,9 / 18,9 |
| Deckung nach 0,65 / 1,3 / 2,6 / 5,2 / 10,4 s | 66 / 49 / 33 / 23 / 20 % | 65,9 / 49,1 / 32,7 / 22,8 / 19,5 % |
| Punkte mit über 10 L in 0,65 s | 14,8 % | 14,8 % |
| flach flimmernde Punkte je 1000, fern / mitte / nah | 90 / 38 / 0 | 90,4 / 38,1 / 0 |

| ms je Bild | hochkant von oben | hochkant flach | quer von oben | quer flach |
| --- | --- | --- | --- | --- |
| alter Vulkan | 3,77 | 3,28 | 3,35 | 2,82 |
| Welt ohne Ebenen | 1,85 | 1,96 | 1,96 | 2,13 |
| Unterschied | + 1,92 | + 1,31 | + 1,40 | + 0,69 |

### Etappen 1 bis 3: neuer See

Gleiche Ansichten, gleiche Spielzeiten; Etappe 2 und 3 haben dieselben Masse.

| | Soll | alt | neu |
| --- | --- | --- | --- |
| Kruste, Median | L 10 bis 12 | 10,6 | 10,5 |
| Glutfläche | 22 bis 27 % | 23,5 % | 23,7 % (je Drehung 21,4 bis 27,9) |
| Glut, Median | L 52 bis 56 | 53,9 | 54,5 |
| Glut 5 / 25 / 75 / 95 % | – | 27,9 / 44,5 / 61,6 / 72,1 | 28,3 / 45,3 / 61,6 / 71,2 |
| Fugen je 100 CSS-Pixel | 2,4 bis 2,9 | 2,5 | 2,4 (am unteren Rand) |
| Fugenbreite 10 / 50 / 90 % | – | 1,9 / 5,9 / 18,9 | 2,0 / 6,4 / 19,9 |
| Deckung nach 1,3 / 2,6 / 10,4 s | 45–55 / 29–40 / 16–24 % | 49,1 / 32,7 / 19,5 % | 51,3 / 33,7 / 18,9 % |
| Punkte mit über 10 L in 0,65 s | 12 bis 17 % | 14,8 % | 13,5 % |
| flach flimmernde Punkte je 1000, fern / mitte / nah | fern höchstens 90 | 90,4 / 38,1 / 0 | 23,0 / 0,1 / 0 |

Bildzeit gegen «Welt ohne Ebenen» im selben Lauf (Median, allein, kein Blender; Richtwerte):

| ms je Bild | hochkant von oben | hochkant flach | quer von oben | quer flach |
| --- | --- | --- | --- | --- |
| alt | + 1,92 | + 1,31 | + 1,40 | + 0,69 |
| Etappe 2 (Texturen) | 2,19, + 0,30 | 2,30, + 0,33 | 2,25, + 0,28 | 2,33, + 0,22 |
| Etappe 3 (Kern deckend) | 1,96, **+ 0,10** | 2,00, **+ 0,06** | 2,26, **+ 0,25** | 2,33, **+ 0,21** |
| Ziel / harte Grenze | + 0,22 / + 0,45 | + 0,20 / + 0,45 | + 0,30 / + 0,45 | + 0,22 / + 0,45 |

Hochkant ist der Unterschied so klein, weil der Kern das Panorama unter sich spart, das «Welt ohne Ebenen» zeichnet.

| | Grenze | neu |
| --- | --- | --- |
| Zeichenaufrufe | 77 | 76 |
| `base` / `hd` | 736 898 B / 3,88 MB | 736 898 B / 3,88 MB (unverändert) |
| Grafikspeicher `base`, gerechnete Texturen mitgezählt | Ziel 45, höchstens 46 MB | 46 MB (45,8; davon 1,3 MB die Textur der alten Felsen) |
| Texturzugriffe je Punkt | 10 | 9 auf offener Fläche, 10 bis 11 in einer Blase, **15 im Saum am Fels** |
| Häppchen der Muster, kalt, Desktop | 4 ms | höchstens 3,2 ms, zusammen rund 50 ms (vierfach gedrosselt 9,5 und 200 ms) |

**Etappe 3 gegen Etappe 2** (`paare.mjs unterschied`, fester Zufall mit `?t=12`), Pixel mit mehr als 2 Stufen Abweichung:

| | von oben 0 / 90 / 180 / 270° | flach 0 / 90° | quer oben / flach |
| --- | --- | --- | --- |
| Soll | 20 | 20 | 20 |
| Etappe 3 gegen Etappe 2 | 225 / 172 / 195 / 179 | 172 / 85 | 200 / 63 |
| eine Scheibe, nur andere Zahl Ecken (161 statt 160) | 164 / 117 / 162 / 143 | 130 / 67 | – |
| Etappe 3, Kern deckend gegen Kern durchsichtig | 1 / 0 / 0 / 0 | 1 / 0 | – |

Das Kriterium (20) ist damit verfehlt. Die Ursache ist weder Naht noch Deckung, sondern jede andere Einteilung in
Dreiecke: Die Grafikkarte rundet beim Abtasten der Muster (8 Bit zwischen zwei Texeln), und einzelne Punkte an Kanten der
Risse kippen auf die nächste Stufe. Verteilt über das Bild, im Nebeneinander nicht zu sehen. Deckend gegen durchsichtig
über 20 s Spielzeit (alle 0,5 s, mit Spritzern) sind es höchstens 2 Pixel.

**Ein- und Ausblenden** (`einblenden`, Bild für Bild, Spielzeit steht): mittlere Helligkeit der Seefläche je Bild wie mit
der einen Scheibe, Abweichung höchstens 0,01 Stufen beim Laden, Ausblenden und Einblenden, von oben und flach. Beim
Umschalten auf den deckenden Kern ändert sich 1 Pixel, kein neues Programm.

**Andere Himmel:** Bildvergleich auf der GPU (Intel Arc 140T; `dorf`, `welt-1-2`, `welt-3-4`, Deutsch, `handy`, `quer`,
`poco`): Dorf, Reise, Meer, Wüste, Menü und Übersicht 0 Pixel, 0 Stufen Abweichung. Rot sind `welt-4` (Vulkan, gewollt) und
`welt-1` (Bergwald, die Referenz ist älter als der Umbau des Walds). Bergwald und Eishöhle darum gegen den Build der
Etappe 0: Bilder Byte für Byte gleich.
