# Vulkan: technisches Konzept, Fassung 3 – der alte Lavasee zu einem Bruchteil der Kosten

Claude Fable 5.2 (`claude-fable-5-2`) als Grafikprogrammierer, 2.1.2027. Grundlage: alter Vulkan im Hauptarbeitsbaum
(`backgrounds/volcano/base.2752cfc0.js`, Code `src/seite/himmel/skybox.js`), Gestaltungsprüfung `pruefung-01.md`,
`messwerte.md`. Nichts an Code, Daten oder Referenzen geändert, keine Commits. Alle Prototypen sind zur Laufzeit in
der Seite eingesetzt (Material des Sees ausgetauscht, Texturen im Browser gerechnet), Skripte, Werte und Bilder liegen
in `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-technik-3\` (flüchtig: wer
die Bilder behalten will, kopiert sie).

**Nachtrag der Koordination (2.1.2027):** Die Skripte liegen gesichert in `.scratch/skybox-vulkan/prototyp-3/`, die Bilder
in `tools/blender/out/volcano/spiel/konzept3/` (unversioniert). Die Pfade unten nennen noch den flüchtigen Ort.

Bei jeder Zahl steht, ob sie **gemessen** oder **geschätzt** ist. Gemessen heisst: Intel Arc 140T, Chrome kopflos auf
der Grafikkarte, Handyansicht 393 × 873 bei Pixelverhältnis 2,75 (Puffer 786 × 1746, das Spiel deckelt bei 2) und quer
844 × 390 (Puffer 1688 × 780), Kamera steil von oben und flach, je Fassung 40 Bilder mit `readPixels` abgeschlossen,
alle Fassungen reihum 7 Runden, Median; allein gelaufen, vor und nach jedem Lauf geprüft, dass kein Blender läuft.
Hochkant zweimal bis dreimal wiederholt, die Läufe weichen höchstens 0,06 ms voneinander ab. **Am Poco ist nichts
gemessen.**

## 1. Empfehlung

**Der alte See bleibt eine bewegte Ebene (`lavaPool`), sein Shader wird ersetzt: das Zellmuster, das Rauschen und die
Verzerrung kommen aus drei kleinen kachelbaren Texturen, die das Spiel beim Laden selbst rechnet.** Das ist Weg (a),
ergänzt um zwei eigene Teile (Ersatz für das Verformen der Platten, Kantenglättung in der Ferne) und, als zweite
Stufe, um den deckenden Kern aus Weg (b). Weg (c) «gemalt» scheidet aus, technisch wie gestalterisch.

| Hochkant von oben, ms je Bild (gemessen) | Zeit | über «Welt ohne Ebenen» |
|---|---|---|
| Welt ohne Ebenen | 1,85 | – |
| Alter Vulkan, ganz | 3,77 | + 1,92 |
| **Stufe 1: neuer Shader, sonst alles wie alt (966 Flammen, 1 118 Partikel, Lava am Fels)** | **2,12** | **+ 0,27** |
| Stufe 2: dazu Kern deckend, vor dem Panorama gezeichnet | 2,01 bis 2,07 | + 0,16 bis 0,22 |
| Stufe 3 (eigenes Ticket, alle Himmel): dazu Panorama zuletzt gezeichnet | 1,86 | + 0,01 |

- Der See kostet damit von oben **0,27 statt 1,90 ms** (ein Siebtel), in Stufe 2 rund 0,2 ms. Das Gutachten schätzte
  2,3 bis 2,6 ms für Weg (a); gemessen sind **2,12 ms**. Der alte Rahmen von 2,1 ms (Welt + 0,28) ist mit Stufe 1 auf
  ein Hundertstel getroffen, mit Stufe 2 unterboten.
- **Aussehen und Bewegung treffen den alten See in allen Massen des Gutachtens** (Abschnitt 4): Kruste L 10,6
  (alt 10,6), Glutfläche 24,8 % (23,5), Glut Median L 56,2 (53,9), 2,6 Fugen je 100 CSS-Pixel (2,5), Deckung der
  Glutfläche mit dem Ausgangsbild 66 / 51 / 36 / 25 / 20 % nach 0,65 / 1,3 / 2,6 / 5,2 / 10,4 s (alt 66 / 49 / 33 /
  23 / 20 %). Alle zwölf Blasen, Spritzer, Funken und die Lava am Fels bleiben.
- **Was verloren geht:** Die Platten wechseln ihre Nachbarschaft nicht mehr (das Netz ist fest, es treibt, verbiegt und
  verformt sich nur). Breite Fugen schlängeln sich etwas stärker als im alten See, feine Fugen sind eine Spur runder.
  Die Glut ist im Median 2 bis 3 L heller (über die Farbrampe einstellbar). Mehr nicht.
- **Hang:** Die Feuer sind kein Kostenthema. Alle 966 Flammen, 130 Scheine und 650 Funken kosten zusammen 0,03 bis
  0,09 ms, viermal so viele Flammen (3 864) höchstens 0,14 ms mehr. Bewegt bleiben die Flammenzungen und die Funken;
  Glutbett, Lichthof, Russ und die warme Sandfläche malt das Panorama.
- **Kostenrahmen:** harte Grenze **Welt ohne Ebenen + 0,45 ms** in jeder Lage (hochkant von oben 2,3 ms, wie
  vorgeschlagen), Ziel + 0,30 ms nach Stufe 1 und + 0,22 ms nach Stufe 2. Begründung in Abschnitt 7.
- **Download 0 B mehr** (die Texturen werden gerechnet), **Grafikspeicher + 1,2 bis 1,9 MB**, Zeichenaufrufe 75 (Stufe
  1) bzw. 76 (Stufe 2). Keine zusätzlichen Renderpässe; die Ruhe-Bildrate 30 (ADR 0009) bleibt unberührt, der See
  bewegt sich wie bisher nur über `uTime`.

Bildbelege (links alt, rechts Prototyp, gleiche Ansicht, gleiche Spielzeit):

- Hochkant von oben: `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-technik-3\bilder\hoch_paar_oben.png`
- Bildfolge von oben, 6 Bilder alle 2 s, Zeilen alt / neu / gemalt: `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-technik-3\bilder\hoch_folge_oben.png`
- Hochkant flach mit deckendem Kern (Stufe 2): `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-technik-3\bilder\deckend_paar_flach90.png`
- Quer flach: `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-technik-3\bilder\quer_paar_flach.png`
- Weitere im selben Ordner: `hoch_paar_mitte.png`, `hoch_paar_flach.png`, `hoch_detail_oben.png` und
  `hoch_detail_flach.png` (Ausschnitte 1:1), `hoch_folge_flach.png`, `quer_paar_oben.png`, `quer_folge_oben.png`,
  `quer_folge_flach.png`, `deckend_paar_mitte.png`, `deckend_folge_flach90.png`.

## 2. Kostenzerlegung des alten Sees (gemessen)

Alter Vulkan: 75 Zeichenaufrufe (Welt ohne Ebenen 68). `bakedMesh` 819 Ecken; `lavaPool` 981 Ecken und 468 Punkte
(168 Spritzer, 300 Funken); `fireNests` 4 384 Ecken (966 Flammen, 130 Scheine) und 650 Punkte.

| Hochkant, ms je Bild | von oben | flach | Anteil von oben |
|---|---|---|---|
| Alter Vulkan, ganz | 3,83 | 3,26 | |
| Welt ohne Ebenen | 1,93 | 1,95 | |
| ohne `lavaPool` | 1,92 | 2,01 | **See: 1,90 ms** |
| ohne `fireNests` | 3,81 | 3,21 | 0,02 (flach 0,05) |
| ohne `bakedMesh` | 3,88 | 3,26 | unter der Messgrenze |
| ohne Lava am Fels (`lavaShore`) | 3,83 | 3,22 | unter der Messgrenze (flach 0,04) |
| ohne Spritzer und Funken (468) | 3,89 | 3,25 | unter der Messgrenze |
| ohne Flammen (966) / Schein (130) / Funken (650) | 3,83 / 3,86 / 3,87 | 3,26 / 3,23 / 3,24 | unter der Messgrenze |

Die Messgrenze liegt bei rund 0,05 ms. **Von oben ist der See das Einzige, was zählt.** Sein Shader, Stück um Stück
ausgebaut (jede Zeile baut zusätzlich zur vorigen aus):

| Shader des Sees, hochkant | von oben | flach | Kosten des Stücks von oben |
|---|---|---|---|
| ganz | 3,83 | 3,26 | |
| ohne Blasenschleife (12) | 3,85 | 3,26 | 0,00 |
| ohne Uferkarte und Uferzweig | 3,82 | 3,26 | 0,00 |
| ohne feines Zellnetz | 3,11 | 2,82 | **0,71** |
| ohne beide Zellnetze | 2,46 | 2,36 | **0,65** |
| ohne Verzerrung (zweimal `fbm3`) | 2,16 | 2,19 | **0,30** |
| ohne übriges Rauschen | 2,00 | 2,11 | **0,15** |
| einfarbig durchsichtig (nur Füllen und Mischen) | 2,02 | 2,09 | **0,09** |

- **Zellmuster 1,36 ms (71 %).** `cells()` läuft zweimal je Bildpunkt, jedes Mal 9 + 25 Zellen mit Sinus-Streuung.
- **Verzerrung 0,30 ms, übriges Rauschen 0,15 ms:** zusammen rund 14 Aufrufe von `noise` je Bildpunkt.
- **Durchsichtigkeit und Füllen 0,09 ms:** die bildfüllende durchsichtige Scheibe an sich. Sie wird nach dem Brett
  gezeichnet, unter dem Brett verwirft der Tiefentest sie früh.
- **Glut, Blasen, Ufer:** unter der Messgrenze. Auf dieser Grafikkarte kostet die Blasenschleife im alten Shader
  nichts Messbares, im schlanken 0,07 ms (Abschnitt 3).
- **Auflösung:** Die Kosten gehen mit der Zahl der Bildpunkte. Bei Pixelverhältnis 1 (393 × 873, ein Viertel der
  Punkte): alt 1,39, Welt 0,83, also See 0,56 ms.
- **Der alte Shader deckend gezeichnet hilft nicht:** nach dem Brett 4,04 / 3,41, vor dem Panorama 4,94 / 3,34 (dann
  wird er auch unter dem Brett gerechnet). Erst mit dem billigen Shader lohnt sich der deckende Kern.
- Quer (844 × 390): alt 3,37 / 2,83, Welt 1,97 / 2,12; ohne feines Netz 2,86, ohne beide Netze 2,43, ohne Verzerrung
  2,25. Gleiches Bild, der See kostet quer 1,40 ms.

## 3. Die Wege, gemessen

Alle Zeilen: ganzer Vulkan mit allen alten Teilen (966 Flammen, 1 118 Partikel, Lava am Fels), nur der See getauscht.
Hochkant Median aus drei Läufen, quer ein Lauf (ein zweiter, früherer stimmt auf 0,05 ms).

| ms je Bild | hochkant oben | hochkant flach | quer oben | quer flach | Aufrufe |
|---|---|---|---|---|---|
| Alter Vulkan | 3,77 | 3,30 | 3,37 | 2,83 | 75 |
| Welt ohne Ebenen | 1,85 | 1,96 | 1,97 | 2,12 | 68 |
| ohne `lavaPool` (nur Hang, Feuer, Brocken) | 1,83 | 2,00 | 1,98 | 2,21 | 72 |
| a0: Zellen weiter gerechnet, aber billiger | 3,18 | 2,92 | 2,94 | 2,66 | 75 |
| p1: **Zellen aus Textur** (Weg a) | 2,47 | 2,45 | 2,45 | 2,45 | 75 |
| p2: dazu Rauschen aus Textur | 2,19 | 2,29 | 2,27 | 2,35 | 75 |
| p3: dazu Verzerrung gebacken (7 Texturzugriffe) | 2,12 | 2,24 | 2,22 | 2,36 | 75 |
| p6: dazu Verformen der Platten (8 Zugriffe) | 2,11 | 2,25 | 2,23 | 2,33 | 75 |
| **p7: dazu Kantenglättung in der Ferne (empfohlen, Stufe 1)** | **2,12** | **2,27** | **2,22** | **2,32** | 75 |
| p7, Lava am Fels und Flammen auch mit Rauschen aus Textur | 2,12 | 2,27 | 2,19 | 2,31 | 75 |
| p6 ohne Blasen | 2,04 | 2,19 | 2,17 | 2,28 | 75 |
| p7, Blasen nur in Zonen (Verzweigung über die Uferkarte) | 2,14 | 2,25 | 2,24 | 2,35 | 75 |
| p7, Kern deckend nach dem Brett, Ring durchsichtig | 2,16 | 2,27 | 2,30 | 2,35 | 76 |
| **p7, Kern deckend vor dem Panorama, Ring durchsichtig (Stufe 2)** | **2,01 bis 2,07** | **2,08 bis 2,12** | 2,23 | 2,30 | 76 |
| p7, Kern deckend nach dem Brett, **Panorama zuletzt** (Stufe 3) | 1,86 | 2,07 | 2,00 | 2,23 | 76 |
| Welt ohne Ebenen, Panorama zuletzt | 1,76 | 1,96 | 1,89 | 2,10 | 68 |

### Weg (a): Zellmuster aus einer kachelbaren Textur – trägt, empfohlen

- **Zelltextur** (512², 8 × 8 Zellen, kachelbar): dieselbe Rechnung wie `cells()` mit periodischer Streuung, einmal
  beim Laden auf dem Prozessor. Rot: Abstand zur Zellgrenze, Grün: Kennung der Zelle. Beide Netze lesen dieselbe
  Textur in zwei Massstäben (grob: Kachel 33,6 m, fein: 10,75 m). Rechnen **gemessen** 34 bis 42 ms am Desktop.
  1024² bringt in den Massen nichts (gleich auf die erste Stelle); 16 × 16 Zellen auf 512² macht die feinen Fugen
  rund 30 % fetter, deshalb 8 × 8 (64 Texel je Zelle).
- **Rauschtextur** (256²): ersetzt `noise(vec3)` durch einen Zugriff. **Verzerrungstextur** (256²): das gebackene
  `fbm3`-Paar, ein Zugriff statt sechs `noise`; im zweiten Kanalpaar ein weiches Feld mit einer Oktave.
- **Verformen der Platten (p6, eigener Teil):** Im alten See wandern die Zellpunkte (`churn`), die Platten ändern
  langsam ihre Form. Mit festem Netz fehlt das: Die Deckung nach 2,6 s steigt von 33 auf 41 % (p3). Ersatz: eine
  zweite, kleine, weiche Verbiegung, die gegen die Drift läuft (0,3 je Meter, 1,6 m Ausschlag, 0,12 Gittereinheiten
  je Sekunde). Ein Texturzugriff, 0,00 ms messbar, und der Fingerabdruck der Bewegung liegt wieder auf dem alten
  (Abschnitt 4). Das Überblenden zweier Muster, das das Gutachten als Ersatz nennt, braucht zwei Zugriffe mehr und
  lässt die Fugen beim Wechsel doppelt stehen; es ist nicht nötig.
- **Kantenglättung in der Ferne (p7, eigener Teil):** Flach gesehen werden ferne Fugen schmaler als ein Bildpunkt. Der
  alte See flimmert dort unter dem Kameraschwanken, das feste Netz ohne Gegenmittel noch stärker. p7 verbreitert die
  Fuge, sobald der Bildpunkt breiter ist als die halbe Fuge (`fwidth`), und dunkelt sie im selben Mass ab (gleiche
  Lichtmenge). Dazu gewöhnliche Mipmaps auf der Zelltextur. **Gemessen** (60 Bilder unter Kameraschwanken, feste
  Spielzeit, nur Bildpunkte des Sees; Bildpunkte je 1 000 mit mindestens 4 Sprüngen über 12 Stufen, fernes / mittleres
  / nahes Drittel):

  | | fern | mitte | nah |
  |---|---|---|---|
  | alt | 90 | 38 | 0 |
  | p6 ohne Mipmaps, ohne Glättung | 160 | 21 | 0 |
  | p7 ohne Mipmaps | 49 | 3 | 0 |
  | **p7 mit Mipmaps (empfohlen)** | **35** | **1** | **0** |

  Der neue See flimmert flach also **weniger als der alte**. Von oben ändern Mipmaps und Glättung die Masse nicht
  (Glutfläche 24,8 gegen 24,7 %). Eigene Mipmaps (Minimum statt Mittel) und anisotropes Filtern bringen nichts
  Zusätzliches und sind verworfen; eine Mischung aus Minimum und Mittel machte von oben fette Flecken (Glutfläche
  35,8 %).
- **Was dieser Weg verliert:** Die Nachbarschaft der Platten ist fest (im alten See können Fugen sehr langsam
  umspringen; in 10 s Bildfolge ist das nicht zu sehen, in den Massen auch nicht). Breite, offene Fugen schlängeln sich
  unter der zweiten Verbiegung sichtbar (Bildfolge, Zeile «neu», Bilder 5 und 6); wem das zu viel ist: Ausschlag 1,6 m
  senken, Frequenz halten. Fugen sind eine Spur runder als die geraden Kanten der gerechneten Zellen. Die Glut ist im
  Median 2,3 L heller, weil die Textur den Abstand an der Fugenmitte auf einen halben Texel begrenzt.
- **a0 (Zellen weiter rechnen, nur sparsamer):** 3,18 ms. Kein Weg; jede gerechnete Zelle ist teurer als der eine
  Texturzugriff.

### Weg (b): deckend, früh verwerfen, halbe Auflösung

- **Deckender Kern, durchsichtiger Ring – trägt, Stufe 2.** Der alte See ist bis 26,5 m ohnehin voll deckend
  (`radius` 29 minus `fade` 2,5) und läuft erst aussen aus (bis 39,3 m um die Felsen). Kern als eigenes Netz ohne
  Mischen mit Tiefenschreiben, **vor** dem Panorama gezeichnet; Ring 26,5 bis 39,3 m mit demselben Shader
  durchsichtig. Das Panorama wird unter dem Kern verworfen. **Gemessen** − 0,05 bis − 0,11 ms von oben, − 0,15 bis − 0,19 ms
  flach, quer nichts (von oben) bis − 0,02 ms. Ein Zeichenaufruf mehr (76). Bild gleich bis auf 83 bis 251 von 1,37
  Millionen Bildpunkten (Naht und Ufer; in der Umsetzung mit überlappender Naht zu bereinigen).
- **Kern deckend nach dem Brett (ohne weitere Änderung): bringt nichts** (2,16 gegen 2,12). Das Panorama darunter ist
  dann schon gerechnet.
- **Panorama zuletzt zeichnen – trägt am meisten, ist aber ein Eingriff für alle Himmel (Stufe 3).** Heute wird das
  Panorama zuerst gezeichnet (`sky.renderOrder = -1000`); unter Brett, Kulisse und See wird es umsonst gerechnet.
  Als letztes deckendes Netz gezeichnet, verwirft der Tiefentest es dort. **Gemessen:** Welt ohne Ebenen 1,85 → 1,76
  von oben; Vulkan mit deckendem Kern nach dem Brett **1,86 / 2,07** (hochkant), 2,00 / 2,23 (quer). Der See kostet
  dann von oben noch 0,10 ms. **Das Bild ist bitgleich** (0 verschiedene Bildpunkte in 5 Lagen, alter Zustand und
  geteilter See). Risiko: deckende Ebenen ohne Tiefenschreiben in anderen Himmeln würden übermalt; deshalb eigenes
  Ticket mit Bildvergleich aller Himmel.
- **Blasen nur in Zonen (Verzweigung über den freien Alphakanal der Uferkarte): bringt hier nichts** (2,14 gegen
  2,12); diese Grafikkarte rechnet beide Zweige. Nicht umsetzen, solange es am Gerät nicht gemessen ist.
- **Halbe Auflösung: verworfen, nicht gebaut.** Sie braucht einen zusätzlichen Renderpass am Handy (ausgeschlossen).
  **Geschätzt** aus der Messung bei Pixelverhältnis 1: Der neue Shader kostet bei einem Viertel der Punkte rund 0,10
  statt 0,27 ms; das Zurückmischen als bildfüllende durchsichtige Schicht kostet **gemessen** 0,09 ms. Gewinn
  höchstens 0,08 ms, dafür würden die feinen Fugen (1,6 bis 2 CSS-Pixel breit) weich.

### Weg (c): malen, nur die Bewegung im Shader – scheidet aus

Gemessen am besten denkbaren Fall: das alte Muster eingefroren, nur ein Helligkeitspuls, keine Blasen (Zustand «c»,
dritte Zeile in `hoch_folge_oben.png`). Das Standbild ist vom alten nicht zu unterscheiden (Glutfläche 23,1 %, 2,5
Fugen je 100 CSS-Pixel). Die Bewegung fehlt ganz: Deckung mit dem Ausgangsbild 99 / 98 / 96 / 96 / 96 % (alt 66 / 49 /
33 / 23 / 20 %), 0 % der Bildpunkte ändern sich in 0,65 s um mehr als 10 L (alt 14,8 %). Kosten: Welt + 0,03 ms
(`messwerte.md`, neuer Stand 1,86 ms). Der Weg spart gegenüber der Empfehlung 0,24 ms und kostet dafür genau das, was
der Nutzer behalten will («die sich bewegende Lava»).

### Übersicht je Weg

| | Bildzeit hochkant oben / flach | quer oben / flach | Aufrufe | `base` | Grafikspeicher | verliert |
|---|---|---|---|---|---|---|
| alt | 3,77 / 3,30 | 3,37 / 2,83 | 75 | 736 898 B | 44 MB (+ 1 MB Uferkarte, nie gezählt) | – |
| (a) p7, Stufe 1 | 2,12 / 2,27 | 2,22 / 2,32 | 75 | + 0 B | + 1,2 bis 1,9 MB | Platten tauschen keine Nachbarn |
| (a)+(b) Stufe 2 | 2,04 / 2,10 | 2,23 / 2,30 | 76 | + 0 B | wie Stufe 1 | wie Stufe 1 |
| Stufe 3 | 1,86 / 2,07 | 2,00 / 2,23 | 76 | + 0 B | wie Stufe 1 | wie Stufe 1 |
| (c) gemalt | 1,86 / 1,87 | nicht gemessen | 71 | 604 864 B | 43 MB | alle Bewegung |

Grafikspeicher **gerechnet**: Zelltextur 512² RGBA mit Mipmaps 1,4 MB (als Zweikanaltextur 0,7 MB), Rausch- und
Verzerrungstextur je 256² RGBA 0,26 MB. `pack.mjs:57` zählt nur Bildtexel, gerechnete Texturen tauchen in `gpuMB` nicht
auf (die Uferkarte des alten Sees auch nie).

## 4. Aussehen und Bewegung in den Massen des Gutachtens (gemessen)

Masse wie im Gutachten (L = CIE L*, Glut = Farbton bis 50° oder ab 345°, Sättigung über 0,5, L über 22), aber auf der
**ganzen Seefläche** hochkant von oben, 4 Drehungen, zwei Startzeiten; Zeiten in **Spielzeit** (`uTime`).

| | Glut % | Glut L Median / 95 % | Kruste L 5 / 50 / 95 % | Fugen je 100 CSS-px | Fugenbreite 10 / 50 / 90 % (CSS-px) | Deckung nach 0,65 / 1,3 / 2,6 / 5,2 / 10,4 s | Punkte mit über 10 L in 0,65 s |
|---|---|---|---|---|---|---|---|
| Sollwert Gutachten | 20–28 | 50–58 | 10–14 (Median) | 2,5–3,5 | | 35–50 nach 2,6 s | |
| **alt** | 23,5 | 53,9 / 72,1 | 7,0 / 10,6 / 15,8 | 2,5 | 1,9 / 5,9 / 19,2 | 66 / 49 / 33 / 23 / 20 | 14,8 % |
| p1 (nur Zellen aus Textur) | 25,0 | 56,0 / 73,5 | 6,9 / 10,3 / 15,8 | 2,5 | 2,0 / 6,1 / 20,6 | 69 / 54 / 37 / 25 / 19 | 13,8 % |
| p3 (schlank, ohne Verformen) | 24,2 | 56,7 / 74,0 | 7,1 / 10,6 / 15,4 | 2,5 | 1,8 / 5,8 / 20,1 | 73 / 57 / 41 / 25 / 18 | 11,8 % |
| **p7 (empfohlen)** | 24,8 | 56,2 / 73,8 | 7,2 / 10,6 / 15,4 | 2,6 | 1,7 / 5,4 / 20,4 | 66 / 51 / 36 / 25 / 20 | 14,6 % |
| c (gemalt, bester Fall) | 23,1 | 51,3 / 69,2 | 7,0 / 10,6 / 16,0 | 2,5 | 1,7 / 5,8 / 18,8 | 99 / 98 / 96 / 96 / 96 | 0 % |

p7 erfüllt alle Sollwerte des Gutachtens und liegt in jedem Mass näher am alten See als die Spanne des Sollwerts breit
ist.

**Zwei Berichtigungen zum Gutachten (gemessen), damit die Prüfwerte stimmen:**

- **Massstab:** Der See ist von oben **26 bis 34 CSS-Pixel je Meter** gross (Projektion nachgerechnet: Bildwinkel 44°,
  Abstand 28,0), nicht 17. Die Fugenzahl je 100 CSS-Pixel bleibt richtig (sie ist im Bild gemessen), Umrechnungen in
  Meter im Gutachten sind um den Faktor 1,5 bis 2 zu gross.
- **Zeitachse:** `uTime` läuft in Echtzeit (3,00 s je 3,00 s). Der alte See hat nach 2,6 s Spielzeit **33 %** Deckung,
  nicht 42 %; die 42 % des Gutachtens entsprechen rund 1,3 bis 1,6 s Spielzeit (seine Aufnahme lief langsamer als die
  Uhr). **Prüfwert neu:** Deckung auf der ganzen Seefläche nach 1,3 s 45 bis 55 %, nach 2,6 s 29 bis 40 %, nach 10,4 s
  16 bis 24 %.

## 5. Hang und Feuer (gemessen)

Flach, hochkant, vier Richtungen; in Klammern Flammen im Bild.

| ms je Bild | 0° (114) | 90° (89) | 180° (85) | 270° (100) | quer 0° (233) | quer 270° (206) |
|---|---|---|---|---|---|---|
| Alter Vulkan | 3,36 | 3,29 | 3,18 | 3,16 | 2,88 | 2,60 |
| ohne `fireNests` ganz | 3,29 | 3,23 | 3,09 | 3,13 | 2,80 | 2,52 |
| ohne Flammen (966) | 3,35 | 3,25 | 3,15 | 3,18 | 2,83 | 2,57 |
| ohne Schein (130) | 3,32 | 3,23 | 3,15 | 3,19 | 2,83 | 2,54 |
| ohne Funken (650) | 3,31 | 3,27 | 3,15 | 3,19 | 2,87 | 2,59 |
| Flammen × 4 (3 864) | 3,42 | 3,36 | 3,17 | 3,22 | 3,02 | 2,69 |
| Flammen × 4, Rauschen aus Textur | 3,39 | 3,33 | 3,18 | 3,21 | 2,96 | 2,64 |

- **Die ganze Ebene `fireNests` kostet 0,03 bis 0,09 ms** (von oben 0,02), die 966 Flammen allein höchstens 0,05 ms.
  Viermal so viele Flammen kosten hochkant 0,00 bis 0,07 ms mehr, quer 0,09 bis 0,14 ms. Je 1 000 Flammen in den Daten
  sind das **0,02 ms hochkant, 0,04 ms quer**. Die Grenze von 120 Zungen (V12 der Spec) hatte keinen Kostengrund.
- **Im Bild** sind flach hochkant 58 bis 114 der 966 Flammen (8 Richtungen), quer 206 bis 233. Sie decken als
  Rechtecke 3,0 bis 6,0 % des Bilds. Sichtbare Höhe 3 / 5,6 / 12 CSS-Pixel (10 / 50 / 90 %): Die Hälfte der alten
  Flammen ist kleiner als 6 CSS-Pixel und liest sich als Lichtpunkt, nicht als Flamme.
- **Was bewegt, was gemalt sein soll:**
  - **Bewegt (Ebene `fireNests`):** alle Flammenzungen und die Funken. Die Forderung «mindestens 25 helle Flammenkerne
    je Blickrichtung» ist mit jeder Zahl ab rund 420 gleich verteilten Flammen erfüllt (alt: 58 in der dünnsten
    Richtung bei 966). Empfehlung: **480 bis 966 Flammen, dafür grösser** (Ziel: Median der sichtbaren Höhe ab 9
    CSS-Pixel), in zwei Tönen wie im neuen Stand. Grenze nicht über die Zahl, sondern über die Fläche: Rechtecke der
    Flammen flach hochkant **höchstens 8 % des Bilds**, Ebene höchstens 0,10 ms.
  - **Gemalt (Panorama):** Glutbett, Lichthof, Russ und die warme Sandfläche (Soll 25 bis 45 %). Der bewegte Schein
    (130 durchsichtige Flecken) kann gemalt werden; das spart einen Zeichenaufruf, kostet heute aber auch nur
    höchstens 0,04 ms. Feuer unter 4 CSS-Pixeln Höhe (fernste Reihe) können gemalt sein, ohne dass es auffällt.
- Der Hang selbst ist Panorama und kostet in jeder Fassung dasselbe; er ist eine Frage des Malens, nicht der Bildzeit.
- Daten: 966 Flammen und 44 Nester sind im alten `base` 37,5 kB (rund 36 B je Flamme).

## 6. Was jede weitere Zehntelmillisekunde kostet

Hochkant von oben, ganzer Vulkan, **gemessen** wo nicht anders vermerkt:

| Schritt | Bildzeit | gewonnen | Preis im Aussehen |
|---|---|---|---|
| alt → Zellen aus Textur | 3,77 → 2,47 | 1,30 | Platten tauschen keine Nachbarn mehr. In den Massen nicht sichtbar |
| → Rauschen aus Textur | → 2,19 | 0,28 | keiner (anderes Rauschfeld, gleiche Statistik) |
| → Verzerrung gebacken | → 2,12 | 0,07 | die Verzerrung rollt statt sich zu wandeln; Deckung nach 2,6 s 41 statt 33 % |
| → Verformen und Glättung dazu | → 2,12 | 0,00 | macht den Verlust der Zeile darüber wett; flach weniger Flimmern als alt |
| → Kern deckend vor dem Panorama | → 2,04 | 0,08 | keiner; ein Aufruf mehr, Naht und Einblenden sind sauber zu bauen |
| → Panorama zuletzt | → 1,86 | 0,18 | keiner (bitgleich); Eingriff in die Zeichenreihenfolge aller Himmel |
| → ohne Blasen | − 0,07 | 0,07 | **die zwölf Blasenstellen fehlen** (Muss des Gutachtens) |
| → ohne feines Netz | − 0,03 (geschätzt) | 0,03 | **das Fugennetz halbiert sich** (geschätzt 1,5 statt 2,6 Fugen je 100 CSS-Pixel) |
| → ohne Verbiegen | − 0,03 (geschätzt) | 0,03 | **die Platten treiben nur noch starr** |

**Ehrlich erreichbar, ohne etwas vom Aussehen herzugeben: Welt + 0,27 ms (Stufe 1), Welt + 0,2 ms (Stufe 2), Welt +
0,0 bis 0,1 ms (Stufe 3).** Darunter kostet jede Zehntelmillisekunde Substanz: Die ersten 1,65 ms waren Rechenweg,
die nächsten 0,26 ms sind Zeichenreihenfolge, alles Weitere ist Bewegung.

## 7. Kostenrahmen (Vorschlag für die Spec)

Gemessen wird immer im selben Lauf gegen «Welt ohne Ebenen» (abwechselnd, Median), nie gegen eine feste Zahl; die
Basis schwankt zwischen Läufen um bis zu 0,1 ms.

| Lage | Ziel nach Stufe 1 | Ziel nach Stufe 2 | **Harte Grenze** | heute gemessen (Stufe 1 / 2, ohne neue Kulisse) |
|---|---|---|---|---|
| hochkant von oben | Welt + 0,30 (2,15) | Welt + 0,22 (2,07) | **Welt + 0,45 (2,30 ms)** | + 0,27 / + 0,19 |
| hochkant flach | Welt + 0,35 (2,31) | Welt + 0,20 (2,16) | **Welt + 0,45 (2,41 ms)** | + 0,31 / + 0,14 |
| quer von oben | Welt + 0,30 (2,27) | Welt + 0,30 | **Welt + 0,45 (2,42 ms)** | + 0,25 / + 0,26 |
| quer flach | Welt + 0,25 (2,37) | Welt + 0,22 | **Welt + 0,45 (2,57 ms)** | + 0,20 / + 0,18 |

- **Die vorgeschlagenen 2,3 ms (Welt + 0,45) sind als harte Grenze richtig und haben Luft.** Gemessen sind + 0,27 ms
  mit allen alten Teilen. Dazu kommen die festen Teile des neuen Stands (Kulisse mit Inseln, Säulen, Blöcken:
  **gemessen** + 0,03 ms in `messwerte.md`) und ein dichterer Hang (**geschätzt** höchstens + 0,05 ms). Bleiben rund
  0,1 ms für die Streuung zwischen Läufen und für das Mastern des Sees (etwa hellere, breitere Glut kostet nichts,
  ein drittes Netz oder Schlieren in der Glut je rund 0,03 ms).
- Als **Ziel** taugen 2,3 ms nicht: Wer über Welt + 0,30 liegt, hat etwas falsch gebaut.
- Weitere Grenzen:

| | Ist alt | Vorschlag Ziel | Vorschlag harte Grenze |
|---|---|---|---|
| Zeichenaufrufe | 75 | 75 | 77 (Stufe 2 braucht einen mehr; Schein der Nester malen holt ihn zurück) |
| Partikel | 1 118 | 468 am See + bis 650 am Hang | 1 200 (gemessen unter der Messgrenze) |
| Flammen | 966 | 480 bis 966 | 1 000, Rechtecke flach höchstens 8 % des Bilds |
| Bildfüllende durchsichtige Ebenen | 1 | 0 nach Stufe 2 (nur der Ring aussen) | 1 |
| Bewegte Bildfläche von oben | 100 % | 100 % | entfällt (Entscheid des Nutzers) |
| Texturzugriffe je Bildpunkt im See | 1 | 9 | 10 |
| `base` | 736 898 B | rund 650 kB (geschätzt: neuer Stand 604 864 B + Flammen 19 bis 37 kB + Umriss der Inseln rund 12 kB) | 736 898 B |
| Grafikspeicher `base` | 44 MB | 45 MB (43 + gerechnete Texturen, ehrlich mitgezählt) | 46 MB |
| Zusätzliche Renderpässe am Handy | 0 | 0 | 0 |
| Rechnen der Texturen beim Laden | – | in Häppchen an ruhigen Stellen, keines über 4 ms am Desktop | wie `rockOutline` |

## 8. Was am Poco (Adreno) anders sein kann

Nichts davon ist gemessen; die Abnahme am Gerät entscheidet.

- **Texturzugriffe gegen Rechnen:** Der neue Shader macht 9 abhängige Texturzugriffe je Bildpunkt (rund 12 Millionen
  je Bild), der alte (im Code gezählt) rund 140 Sinus-Streuungen und 14 `noise`. Handy-Grafikkarten sind im Rechnen schwächer als im
  Lesen kleiner Texturen (alle drei zusammen unter 2 MB, bilinear); der Gewinn sollte mindestens so gross ausfallen
  wie hier. Sicher ist das nicht.
- **Deckender Kern:** Kachelnde Grafikkarten verwerfen verdeckte deckende Flächen schon vor dem Zeichnen. Der Gewinn
  aus Stufe 2 dürfte am Poco grösser sein als hier (hier 0,05 bis 0,15 ms), der aus Stufe 3 kleiner (die Reihenfolge
  der deckenden Netze spielt dort kaum eine Rolle). Stufe 3 deshalb erst nach einer Messung am Gerät beschliessen.
- **Durchsichtige bildfüllende Schicht:** kostet auf Kachelrenderern je Bildpunkt einen Lesezugriff auf den Puffer;
  ein Grund mehr für Stufe 2.
- **Genauigkeit:** Die Texturkoordinaten wachsen mit der Drift (0,085 m/s, nach einer Stunde rund 9 Kacheln). Mit
  `highp` (wie heute im See) unkritisch; mit `mediump` würde das Muster nach Minuten stufig. Bilineare Gewichte haben
  auf manchen Adreno nur 8 Bit: bei 26 bis 34 CSS-Pixeln je Meter und 15 Texeln je Meter im groben Netz kann die
  Fugenkante leicht stufig wandern. Gegenmittel, falls am Gerät sichtbar: Zelltextur 1024² (+ 4 MB, Rechnen 120 ms).
- **Verzweigungen:** Die Blasenzonen haben hier nichts gebracht; am Adreno kann das anders sein, ist aber nur 0,07 ms
  wert.
- **Wärme und Strom:** nicht gemessen. Der alte See lief bereits unter der Ruhe-Bildrate 30; der neue rechnet je Bild
  rund ein Siebtel davon.

## 9. Änderungen am Spielcode

Alles in der Vulkan-Kopie (`C:\workspace\custom\prisma-vulkan`), Zeilen nach dem Stand `c3b651f`. Der Code von
`lavaPool`, `lavaShore`, `rockOutline` und `fireNests` ist dort noch vollständig vorhanden.

| Datei, Stelle | Änderung | Umfang (geschätzt) | Risiko |
|---|---|---|---|
| `src/seite/himmel/skybox.js`, neu vor `lavaPool` (Zeile 1452) | Drei Generatoren wie `rockOutline` (in Häppchen über `sliced`, an ruhigen Stellen): `cellTile(size, cells, seed)` (Rot Abstand zur Grenze / 0,4, Grün Kennung; periodische Streuung; halber Texel Vorhalt mit Ausgleich je Netz), `noiseTile(256)` (Rot Zufall, Grün derselbe um (37, 17) versetzt, Blau unabhängig), `warpTile(256)` (Rot/Grün `fbm3`-Paar mit Gittern 16/32/64, Blau/Alpha weiches Feld mit Gitter 16). Ergebnis je eine `DataTexture`, `RepeatWrapping`, RGBA (kein `RedFormat`: WebGL 1 bleibt möglich) | + 110 Zeilen | Ladezeit: am Desktop 35 bis 40 ms für die Zelltextur, am Handy geschätzt das Vier- bis Sechsfache. Deshalb Häppchen von höchstens 16 Zeilen |
| `skybox.js` ab `:1470`, Material der Scheibe des Sees | Fragmentshader ersetzen: `cells()` → zwei Zugriffe auf die Zelltextur; `fbm3`-Verzerrung → ein Zugriff; `noise` → Zugriffe auf die Rauschtextur; Verformen (ein Zugriff) und Kantenglättung (`fwidth`) neu. Blasen, Ufer, `calm`, Glutrampe bleiben Zeile für Zeile. Vorlage: `proto.js` im Ordner oben (`schlank`, `mitTexZellen`, `mitTexRauschen`) | ± 70 Zeilen | WebGL 1: `fwidth` braucht `extensions.derivatives` am Material. Keine dynamischen Indizes in Uniform-Feldern (die Blasenschleife bleibt wie sie ist) |
| `skybox.js:1470`, Netz des Sees | Stufe 2: Kreis bis `radius − fade` als deckendes Netz (`transparent: false`, `depthWrite: true`, `renderOrder −1001`), Ring bis `outer` durchsichtig wie heute (`−900`), beide mit demselben Shadertext. Naht: Ring beginnt 0,2 m innerhalb des Kerns | + 30 Zeilen | Einblenden: Solange `uFade · uReady < 1`, muss der Kern durchsichtig sein (sonst springt der See beim Laden und beim Himmelswechsel hinein). Entweder den Kern erst bei 1 auf deckend schalten (`material.transparent`, kein Neuübersetzen) oder im Kern gegen die gemalte Kruste mischen |
| `skybox.js:1740` (`lavaShore`), `:1812` (`fireNests`) | Wahlweise `noise` durch die Rauschtextur ersetzen. **Gemessen ohne Gewinn** (2,12 gegen 2,12); nur umsetzen, wenn es am Poco etwas bringt | ± 10 Zeilen | keines |
| `skybox.js:3724` | Stufe 3: `sky.renderOrder` so, dass das Panorama als letztes deckendes Netz gezeichnet wird | 1 Zeile + Kommentar | Betrifft alle Himmel. Nachweis: Bildvergleich aller Himmel bitgleich. Deckende Ebenen ohne Tiefenschreiben würden übermalt |
| `tools/sky-schema.mjs:147` bis `:163` (`lavaPool`), `:361` | Neue Felder in `plates`: `tile` (Kante, Zellen je Kante; Vorgabe 512 und 8), `bend` (Frequenz, Ausschlag, Tempo; Vorgabe 0,3 / 1,6 / 0,12). `churn` bleibt lesbar, wirkt nicht mehr | + 8 Zeilen | keines |
| `tools/blender/pack.mjs:57` | `gpuMB`: gerechnete Texturen von `lavaPool` mitzählen (fest 2 MB je Ebene, dazu die Uferkarte 1 MB) | + 4 Zeilen | `gpuMB` steigt auf dem Papier um 3 MB, obwohl 1 MB davon schon immer da war. Grenze der Spec anpassen (46 MB) |
| `tests/logic.test.mjs:2407` bis `:2440` | Prüfling `lavaPool` bleibt; neue Felder aufnehmen. Neuer Node-Test für `cellTile`: kachelt (Rand links = rechts, oben = unten), Abstand an Zellgrenzen 0, gleicher Seed gleiche Bytes | + 40 Zeilen | Der Generator muss ohne `THREE` und ohne Seite lauffähig sein (reine Funktion, wie `rockOutline`) |
| `.scratch/skybox-vulkan/spec.md` | V10 (Bewegung See), V11 (Funken), V12 (Feuernester), V15 (Spielcode) und der Kostenrahmen neu, nach Abschnitt 7 | – | Entscheid des Nutzers bzw. des Koordinators |

Nicht nötig: neue Renderpässe, Änderungen am Takt (`update(t, dt)` setzt weiter nur `uTime`, `skybox.js` um Zeile
3954 im Hauptbaum), Änderungen an Brett, Kamera oder Energie-Logik. Nach einem Verlust des WebGL-Kontexts lädt
`three.js` `DataTexture`-Inhalte von selbst neu, solange die Felder gehalten werden (wie die Uferkarte).

**Tests (gezielt):** Node-Tests der geänderten Teile (`tests/logic.test.mjs`, Filter Skyboxen); Bildvergleich `--nur`
für die Abläufe mit Vulkan, `--sprache de --groesse handy,quer,poco`, beim Umsetzer `--gpu`; die Referenzen des
Vulkans werden neu geschrieben (das Bild ändert sich gewollt), alle anderen Himmel müssen bitgleich bleiben. Proben
mit Zeitmessung (`tests/himmel-anteile.js`, `tests/himmel-kosten.js`, `brett-probe`) nur beim Reviewer, allein, ohne
Blender. Bewegung: Standbilder mit fester Uhr sehen sie nicht; deshalb die Masse aus Abschnitt 4 als Probe
(`masse.js` im Ordner oben ist die Vorlage).

## 10. Datenpipeline

- **Register (`tools/blender/szenen/volcano/skybox.json`):** Ebene `lavaPool` zurück mit den Werten des alten Stands
  (`rev 2752cfc0`: `level −9`, `lift 0,25`, `radius 29`, `fade 2,5`, `seed 23`, `calm [6, 15, 0,6]`, `plates {scale
  4,2, drift [0,08, 0,03], crack 0,06, fine 0,45}`, `bursts {count 12, ring [9, 19], size [0,6, 1,3], period [5,
  11]}`, Spritzer 14 je Blase, 300 Funken), dazu `plates.tile` und `plates.bend`. Ebene `fireNests` mit den Daten
  `fires`; die Kulisse (`paintedInstances`) behält Inseln, Säulen und Blöcke, ihre Fugen und ihr `pulse` im See
  entfallen.
- **Ufer:** `lavaPool.shore.data` braucht die Umrisse der festen Teile im See als `pos16`/`idx16` (heute die Brocken
  von `bakedMesh`, künftig die Inseln der Kulisse). `szene.py` exportiert sie wie bisher die Brocken; die
  Uferkarte rechnet das Spiel.
- **Panorama:** unter dem See nur dunkle Kruste (L 8 bis 12), keine gemalten Fugen (sie stünden beim Einblenden und im
  Ring doppelt). Der Hang mit Glutbetten, Lichthöfen und warmer Sandfläche wird gemalt; die Flammen selbst bleiben für
  die Kamera unsichtbar (`visible_camera = False`, wie `szene.py:757`).
- **`pack.mjs`:** keine neuen Bilder. Die Texturen des Sees entstehen im Spiel; `base` wächst nur um Registerzeilen,
  Flammen und Umrisse.
- **Später möglich (Soll S2 des Gutachtens, nicht Teil dieses Konzepts):** ein gezeichnetes Plattenmuster als Bild
  anstelle der gerechneten Zelltextur. Der Shader ist derselbe; es kostet rund 150 bis 250 kB in `base` (geschätzt)
  und keine Bildzeit.

## 11. Etappen für den Umsetzer (Opus 5.6), mit Messkriterien

Jede Etappe ein eigener Commit. Zeiten misst der Reviewer allein und ohne laufenden Blender, alt und neu im selben
Lauf abwechselnd.

0. **Basis.** Register auf den alten See und die alten Feuer stellen, packen, alten Zustand als Vergleich festhalten:
   Masse aus Abschnitt 4 und Bildzeit. *Kriterium:* Masse des alten Sees auf ± 1 Punkt wie in Abschnitt 4; Bildzeit
   alt minus Welt 1,9 ± 0,1 ms hochkant von oben.
1. **Texturen.** `cellTile`, `noiseTile`, `warpTile` mit Node-Tests. *Kriterium:* kacheln nahtlos; kein Häppchen über
   4 ms am Desktop; gleicher Seed gleiche Bytes.
2. **Shader des Sees (p7).** *Kriterien von oben, hochkant:* Kruste Median L 10 bis 12; Glutfläche 22 bis 27 %; Glut
   Median L 52 bis 58; 2,4 bis 2,9 Fugen je 100 CSS-Pixel; Deckung nach 1,3 s 45 bis 55 %, nach 2,6 s 29 bis 40 %,
   nach 10,4 s 16 bis 24 %; 12 bis 17 % der Seepunkte ändern sich in 0,65 s um mehr als 10 L. *Flach:* flimmernde
   Punkte im fernen Drittel nicht mehr als beim alten See. *Bildzeit:* höchstens Welt + 0,35 ms in allen vier Lagen
   (Ziel + 0,30). Bildpaar und Bildfolge alt gegen neu an den Nutzer.
3. **Kern deckend, Ring durchsichtig.** *Kriterien:* Bild gegen Etappe 2 höchstens 20 Bildpunkte über 2 Stufen
   Abweichung je Lage; Einblenden beim Laden und beim Himmelswechsel ohne Sprung (in der Zeit gemessen, nicht am
   Standbild); Bildzeit höchstens Welt + 0,28 ms hochkant von oben (Ziel + 0,22), flach höchstens + 0,25.
4. **Hang und Feuer.** Flammendaten nach dem Gutachten (mindestens 25 Kerne je Blickrichtung, grösser, zwei Töne),
   Panorama neu gemalt. *Kriterien:* Rechtecke der Flammen flach hochkant höchstens 8 % des Bilds; Ebene `fireNests`
   höchstens 0,10 ms in jeder Richtung; warme Fläche 25 bis 45 %; Zeichenaufrufe höchstens 77.
5. **Abschluss.** Schema, `pack.mjs` (`gpuMB`), Spec, README (Tests), Referenzen des Vulkans (`de`, `handy`, `quer`,
   `poco`). *Kriterium:* harte Grenzen aus Abschnitt 7 in allen vier Lagen eingehalten; alle anderen Himmel bitgleich.
6. **Abnahme am Poco durch den Nutzer.** Erst danach, als eigenes Ticket und nur wenn es am Gerät etwas bringt:
   Stufe 3 (Panorama zuletzt, alle Himmel, bitgleich im Bildvergleich).

## 12. Offen

- Nichts ist am Poco gemessen (Abschnitt 8).
- Das Schlängeln breiter Fugen (Ausschlag 1,6 m) ist eine Geschmacksfrage für die Art Direction; die Masse erlauben
  auch 1,2 m, dann liegt die Deckung nach 2,6 s geschätzt bei 38 %.
- Der Spalt zwischen Kern und Ring und das Einblenden des deckenden Kerns sind im Prototyp nicht ausgearbeitet.
- Die Glut ist 2,3 L heller als alt; ob das bleibt oder über die Rampe zurückgenommen wird, entscheidet das Mastern.
