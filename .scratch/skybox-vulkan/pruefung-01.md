# Gestaltungsprüfung 01 – Vulkan an den Spielbildern (Claude Fable 5.2, `claude-fable-5-2`)

Geprüft von Claude Fable 5.2 (`claude-fable-5-2`) als Art Director, 2.1.2027, am Stand `676e5aa` auf
`feature/skybox-vulkan` (Vorschauqualität), Ticket `issues/03-gestaltungspruefung-spielbilder.md`. Massgeblich: Handy
hochkant, 393 × 873, Pixelverhältnis 2,75, nur `base`, zuerst steil von oben, dann flach. Nichts am Code, an Daten oder
an der Szene geändert, keine Commits. Bei jeder Aussage steht, ob sie **gemessen**, **angesehen**, im Code **gelesen**
oder **geschätzt** ist.

## Gesamturteil

**Nicht abgenommen.** Der neue See ist kein Lavasee mehr, und die neue Wand ist kein glühender Sandhang mehr. Das
Zielbild des Konzepts (stille schieferviolette Kruste mit wenigen Fugen) trägt nicht. Das sagt der Nutzer, und die
Messung sagt dasselbe:

- Nutzer zu den Vergleichsbildern, wörtlich: «die ersten beiden bilder des Vulkans finde ich noch sehr schwach. der
  lavasee hat zuvor massiv besser ausgesehen».
- Nutzer zur Ruhe unter dem Brett, wörtlich: «also dass die umgebung unter dem brett ruhig sein muss ist überhaupt kein
  kriterium» und «dass es nicht so ruhig ist, haben wir am strand zum beispiel noch fische die dargestellt werden und
  beim vulkan ist es die sich bewegeende lava. Beim wald ergibt es per zufall einfach sinn, dass es rihig unter dem
  brett ist».

Daraus folgt für diese Prüfung: **Massstab für den See ist der alte Lavasee.** Die sich bewegende Lava ist beim Vulkan
das, was am Strand die Fische sind: das Leben der Welt. Alle Ruhe-Regeln der Spec entfallen ersatzlos (ruhige Fenster,
höchstens 8 Fugenstücke, höchstens 3 Fugen am Brettumriss, Mutterscholle ohne Fuge).

**Der Weg:** Der alte See kommt zurück, als bewegte Ebene (`lavaPool`), mit dem Zellmuster aus einer Textur statt aus
der Rechnung im Shader. So bleibt die Bewegung fast vollständig erhalten, und der grösste Teil der Kosten fällt weg.
Aus dem neuen Stand bleiben die festen Teile (Inseln, Basaltsäulen, Blöcke, die Flammen in zwei Tönen, die sauberen
Modelle). Der Hang wird neu gemalt, als glühender Sand mit vielen Feuern rundum. Danach wird der See behutsam
gemastert, jede Änderung als Vorschau alt gegen neu.

## Bilder

Ordner S = `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01`
(flüchtig; wer die Belege behalten will, kopiert sie). Ordner U = Bilder des Umsetzers.

| Nr. | Bild | Zeigt |
|---|---|---|
| B1 | `C:\workspace\custom\prisma-vulkan\tools\blender\out\volcano\spiel\vergleich_oben_alt_neu.png` | alt gegen neu von oben (Bild, das der Nutzer beurteilt hat) |
| B2 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\alt_neu_flach.png` | flach, 000/090/270: links alt, rechts neu |
| B3 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\alt_neu_oben.png` | volle Bretter von oben (Eruption, Glutnest, Feuersturm): oben alt, unten neu |
| B4 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\alt_folge_unten.png` | alter See, derselbe Ausschnitt alle 2 s: Treiben, Verformen, Atmen |
| B5 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\alt_folge_oben.png` | alter See, alle 4 s: Blase reisst auf und kühlt ab, Ring mit Y |
| B6 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\alt_flach12.png` | alter Vulkan flach, 12 Richtungen |
| B7 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\flach12.png` | neuer Vulkan flach, 12 Richtungen |
| B8 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\alt_level.png` | alter Vulkan mit vollen Brettern, oben, flach, Zwischensicht |
| B9 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\grau.png` | Graustufen: neuer Vulkan, alter Vulkan, Strand, Wald |
| B10 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\alt_hang_zoom.png` | alter Hang in voller Auflösung |
| B11 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\u_alt_unten.png` | alte Fugen in voller Auflösung (weiche Bänder, feines Netz) |
| B12 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\levelB2.png` | neuer Vulkan mit vollen Brettern, daneben Wald flach |
| B13 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\z_kegel.png` | neuer Kegel in voller Auflösung |
| B14 | `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-pruefung-01\blatt\mock_v5_000.png` | Montage: neuer Stand mit dunkler Kruste und heller Glut (nur Beleg für den Hebel Kontrast) |

Einzelbilder: alt `S\b\alt*.png` (45 Bilder, Stand `c87ad05`), neu `S\b\vk*.png`, Strand und Wald `S\b\beach*.png`,
`S\b\forest*.png`; Bilder des Umsetzers `U\alt_*.png`, `U\v5_*.png`.

## 1. Was den alten See besser macht

Von oben, Level 0, 393 Pixel breit. «Pixel» heisst hier CSS-Pixel (2,75 Gerätepixel). Alles gemessen, wo nichts
anderes steht.

| Grösse | alter See | neuer Stand |
|---|---|---|
| Helligkeit der Kruste (Median, 5 % / 95 %) | L 10 bis 13 (7 bis 9 / 15 bis 18), Farbton 335 bis 343°, Sättigung 0,17 | L 40 bis 43 (35 bis 37 / 43 bis 46), Farbton 260 bis 265°, Sättigung 0,30 |
| Glutfläche | Welt 22 %, über dem Brett 18 bis 26 %, unter dem Brett 22 bis 29 % | Welt 1,5 bis 5,5 %, unter dem Brett 0,2 bis 2,3 % |
| Helligkeit der Glut (Median / 95 %) | L 46 bis 58 / 59 bis 74 | L 40 bis 48 / 45 bis 59 |
| **Abstand Glut zu Kruste** | **35 bis 46 L** | **0,2 bis 5,4 L** |
| Farbton der Glut | 52 bis 71 % bei 15 bis 30°, 17 bis 23 % unter 15°, 6 bis 29 % über 30° | 92 bis 100 % bei 15 bis 30° |
| Fugen je 100 Pixel Strecke | 2,4 bis 3,7 | 0,1 bis 0,6 |
| Weg von einem Krustenpunkt zur nächsten Glut (Median / 90 %) | 5,5 bis 11 / 16 bis 33 Pixel | 52 bis 126 / 122 bis 191 Pixel |
| Breite der Fugen (10 / 50 / 90 %) | 1,5 bis 2,9 / 3,3 bis 7,6 / 14 bis 26 Pixel | 1,1 bis 4,4 / 3,6 bis 7,3 / 7 bis 28 Pixel |
| Durchmesser der Platten (10 / 50 / 90 %) | 5 bis 11 / 16 bis 28 / 45 bis 60 Pixel; die halbe Fläche liegt in Platten ab 41 bis 44 Pixel | eine einzige Fläche (337 Pixel und mehr) |
| Schein der Kruste neben der Glut | + 2 bis 5 L auf den ersten 1,5 Pixeln, nach 7 bis 15 Pixeln weg | keiner; stattdessen ein dunkles Ufer, bis 30 L dunkler als die Kruste |
| Farbe der Welt | 98 % warm | 84 bis 96 % violett, 4 bis 14 % warm |
| Pixel, die sich in 0,65 s um mehr als 3 L / 10 L ändern (See unter dem Brett) | 24 bis 29 % / 12 bis 17 % | 0,5 bis 0,9 % / 0,2 bis 0,3 % |
| Flach: Fugen je 100 Pixel senkrecht, fern / mittel / nah | 5,9 bis 8,4 / 3,8 bis 7,2 / 2,1 bis 3,5; Glut 20 bis 27 % in jedem Streifen | 1,4 bis 2,3 / 0,1 bis 0,3 / 0,0; Glut 3 bis 11 % / 0 bis 1 % / 0 % |

Was daraus folgt:

1. **Kontrast.** Der alte See ist ein Bild aus zwei Werten: fast schwarze Kruste, leuchtende Glut, 35 bis 46 L
   auseinander. Im neuen Stand liegen Glut und Kruste gleich hell (0,2 bis 5,4 L); in Graustufen verschwinden die Fugen
   bis auf ihr dunkles Ufer (B9). Beim Pulsieren ist die Glut zeitweise dunkler als die Kruste (Glut L 38 bis 41,
   Kruste L 40 bis 41). Nichts in der neuen Welt ist heller als L 62. Ohne helle Glut auf dunklem Grund gibt es kein
   Leuchten, also keinen Lavasee.
2. **Dichte.** Im alten See ist kein Punkt der Kruste weiter als rund 30 Pixel von Glut entfernt. Im neuen Stand sind
   es bis 190 Pixel: drei Viertel des Bildes sind eine leere lila Fläche, die als Stoff oder Sand gelesen wird
   (angesehen, B1).
3. **Staffelung.** Der alte See hat drei Grössen zugleich: breite Hauptfugen (14 bis 26 Pixel), ein feines Netz (1,5
   bis 3 Pixel) und Platten von 5 bis 60 Pixeln. Das Auge findet auf jeder Stufe etwas.
4. **Bewegung.** Siehe Abschnitt 2. Ein Viertel der Seefläche ändert sich in jeder halben Sekunde sichtbar; im neuen
   Stand ein Hundertstel.
5. **Tiefe.** Flach verdichtet sich das Netz zum Ufer hin auf das Dreifache (2,1 bis 3,5 Fugen je 100 Pixel nah, 5,9
   bis 8,4 fern), die Fugen werden schmaler (Median 3,6 bis 12 Pixel nah, 2,2 bis 2,9 fern). Das liest sich sofort als
   grosse Fläche bis zum Kraterrand (B2, B6). Neu sind die unteren 35 % des Bildes leer.
6. **Kein Schein.** Der alte See hat fast keinen Lichthof um die Fugen (+ 2 bis 5 L auf 1,5 Pixeln). Er leuchtet
   allein durch Kontrast, Dichte und Bewegung. Der Schein ist also kein Teil des Bildes, das der Nutzer gut findet,
   sondern eine mögliche Zugabe (Abschnitt 5, S4).

### Der alte Hang gegen den neuen (flach, gemessen: Flächen in 12 Richtungen, Flammen alt in 8 und neu in 4)

| Grösse | alter Hang | neuer Hang |
|---|---|---|
| warme Fläche am Hang | 17 bis 45 %, L 35 bis 50, Sättigung 0,86 bis 0,92 | 0,8 bis 9,4 %, L 46, Sättigung 0,38 |
| violette und kühle Fläche | 0 bis 26 % | 77 bis 98 % |
| helle Flammenkerne (über L 74) je Richtung | 24 bis 67, in jeder Richtung | 1 bis 9; bei 000 keine Flamme am Hang |
| Höhe der Flammen (10 / 50 / 90 %) | 2 bis 3 / 4 bis 6 / 10 bis 14 Pixel | 1 bis 5 / 3 bis 5 / 3 bis 9 Pixel |
| Kante Himmel zu Hang | 38 bis 63 L auf 3 bis 5 Pixeln (heller Sandrand gegen Nachthimmel L 1 bis 4) | 5 bis 12 L, liegt im Verlauf der Kopfzeile |
| stärkste Kante im Hang | 38 L auf 3 Pixeln (Flamme und Lichthof) | höchstens 7 L auf 2 Pixeln, ausser an Lichthöfen |

Der alte Hang glüht: orange Sandfläche mit Dutzenden Feuern, heller Kraterrand gegen den Nachthimmel. Der neue Hang
ist eine weiche violette Fläche mit einzelnen Lichthöfen, die als Augen (030, 060, 210, 330) oder Kästen (270)
gelesen werden; die Rinnen bei 180 bis 210 als Y; die Lichtstreifen bei 090 bis 120 als gestufte Wolken (angesehen,
B7). Der Wunsch «Sandhang mit Feuernestern rundum» ist im alten Stand erfüllt, im neuen nicht.

## 2. Die Bewegung des alten Sees, zum Nachbauen

Gelesen in `src/seite/himmel/skybox.js` (`lavaPool`, Zeilen 1435 bis 1660) und in den Daten des Stands `c87ad05`;
gemessen an 26 Bildern in 16,4 s von oben (`S\b\alt000_seq_oben_00…25.png`). Massstab von oben am See: rund 17
Pixel je Meter (geschätzt aus dem Treiben; passt zu Platten und Blasen am Bild).

| Was sich bewegt | Wie (gelesen) | Am Bild (gemessen) |
|---|---|---|
| **Treiben** der ganzen Kruste | Muster verschiebt sich gleichmässig um (0,08; 0,03) m/s, also 0,085 m/s | 1,1 bis 2,0 Pixel je Sekunde, im Mittel 1,5; eine grosse Platte (74 Pixel) wandert in rund 50 s um ihre eigene Breite |
| **Verbiegen** der Fugen | das Muster wird durch zwei Rauschfelder verzogen: Felder von rund 8 m (145 Pixel), Ausschlag bis ± 3,5 m, Wechsel sehr langsam (eine Rauscheinheit in 50 s) | die Fliessrichtung im Ausschnitt dreht in 16 s um rund 90° (von «nach oben» zu «nach rechts»); breite Fugen schwingen wie Ströme (B4) |
| **Verformen** der Platten | die Zellpunkte wandern: grosse Platten (4,2 m) eine Einheit in 20 s, feine (1,34 m) in 15 s; Platten entstehen und vergehen | angesehen: das feine Netz baut sich in 6 bis 10 s sichtbar um (B4, Bild 1 gegen Bild 4) |
| **Atmen** der Fugen | Fugenbreite mal 0,7 bis 1,3, in Flecken von rund 7 m (117 Pixel), eine Rauscheinheit in 4 s | Glutfläche schwankt in 5 s zwischen 20 und 24 %; die Fläche über L 66 wächst in 4 s um 70 % und fällt in 12 s zurück |
| **Blasen** | 12 feste Stellen im Ring 9 bis 19 m um die Brettmitte (von oben: über und unter dem Brett), Radius 0,6 bis 1,3 m, Takt je Stelle 5 bis 11 s: 55 % der Zeit wölbt sich ein Ring auf (feine Risse glühen auf, Kruste 1,6-mal heller), 13 % (0,7 bis 1,4 s) offene helle Lava, Fleck wächst auf das 1,45-Fache (30 bis 66 Pixel Durchmesser), 32 % (1,6 bis 3,5 s) Abkühlen mit Tropfen ringsum | im Bild stets 1 bis 3 Stellen zu sehen (angesehen, B5, B8); offene Blase L 41 bis 55, Farbton 28 bis 38° (Konzept: bis L 76) |
| **Spritzer und Funken** | 14 Tropfen je Blase, 1,1 bis 2,2 m hoch, 0,12 m gross; 300 Funken, steigen in 1,6 bis 4 s um 4,5 bis 9 m, schwanken 0,8 m | Punkte von 1 bis 2 Pixeln, L 70 bis 85, über die ganze Fläche (angesehen) |
| **Glutsaum an Felsen** | an Felsen staut sich die Kruste (kleinere Platten), Saum 0,4 bis 1,3 m breit, flackert, Glut quillt auf und treibt weg | an den alten Felsen in der Zwischensicht zu sehen (B8, letztes Bild) |

Fingerabdruck der Bewegung, als Prüfwert (gemessen im Streifen unter dem Brett):

- Deckung der Glutfläche mit dem Ausgangsbild: 78 % nach 0,7 s, 62 % nach 1,3 s, 42 % nach 2,6 s, 26 % nach 5,2 s,
  18 bis 21 % nach 10 bis 16 s. Nach fünf bis acht Sekunden ist es ein anderes Bild.
- Je 0,65 s wechseln 7 bis 11 % der Seepixel zwischen Glut und Kruste.
- Der neue Stand hat davon nichts: kein Treiben, kein Öffnen, nur ein Helligkeitspuls von 5 bis 8 L in 7 bis 8 s.

## 3. Was am alten Vulkan unter Studio-Niveau liegt

«Neu gemastert, nicht neu erfunden.» Die Unruhe hinter dem Brett ist kein Mangel und steht hier nicht.

| Nr. | Mangel | Beleg |
|---|---|---|
| A1 | **Zwei Strichqualitäten, die nicht zusammengehören.** Die Hauptfugen sind weiche Schläuche: Kante 14 bis 25 Gerätepixel breit (5 bis 9 Pixel), innen ein einziger Orangeton (L 44 bis 48 über 30 Pixel ohne Kern). Das feine Netz ist hart (Kante 2 Pixel). Die breiten Bänder laufen über das feine Netz hinweg wie eine zweite Folie. Die Strandinsel zeichnet mit harten Kanten und drei Tönen. | gemessen und angesehen, B11, B4 |
| A2 | **Wabenmuster.** Das feine Netz liest sich als Maschendraht: gerade Kanten, ähnliche Vielecke, lose Stummel (Y-Zweige, die im Nichts enden). | angesehen, B11 |
| A3 | **Kruste ohne Form.** Eine fast schwarze Fläche (L 8 bis 13) mit weichen Wolken, keine Platte hat einen eigenen Ton oder eine Kante. 39 % der Welt liegen unter L 12: im Freien am Handy ein Spiegel. | gemessen, B1 |
| A4 | **Blasen als Zeichen.** Der aufgewölbte Ring mit drei Rissen liest sich als Symbol (Kreis mit Y), die offene Blase als flacher ockerfarbener Aufkleber mit Punktkranz. Die Blasen stehen fest, während die Kruste unter ihnen wegtreibt (gelesen: sie rechnen mit dem Ort, nicht mit dem getriebenen Muster). | angesehen, B5 |
| A5 | **Glutfarbe nahe am roten Strahl.** 17 bis 23 % der Glut liegen unter 15° (tiefes Rot an den Fugenrändern); der Hof des roten Strahls liegt bei 5°. Der Strahl bleibt lesbar, weil er 13 bis 30 L heller und blasser ist (Hof L 71, Sättigung 0,42; Kern L 94). Der Abstand im Farbton fehlt aber. | gemessen am Feld, über der Glut gerechnet |
| A6 | **Hang als verwaschenes Foto.** Fleckige, unscharfe Fläche mit sichtbarem Raster, keine Ebenen, keine Kanten; darauf scharfe Flammen: zwei Stile in einem Bild. Der obere Viertel des Bildes ist leerer schwarzblauer Himmel. | angesehen, B10, B6 |
| A7 | **Der See beleuchtet nichts.** Brettsockel, Säulen und Felsen bekommen kein warmes Licht von unten. | angesehen, B2 |

Nicht als Mangel gewertet: die Rechtecke im Muster auf `S\b\alt218_oben_000.png`. Sie fehlen auf den Bildern des
Umsetzers (B11) und stammen von meiner Aufnahme (Teile des Bildes aus verschiedenen Zeitpunkten).

## 4. Neues Zielbild mit Sollwerten

«Der alte Lavasee, gemastert»: schwarze Kruste, dichtes glühendes Netz in drei Grössen, das treibt, sich verbiegt und
atmet; rundum ein glühender Sandhang mit vielen Feuern. Ersetzt V1, V3, V4 und V5 der Spec. Alle Werte von oben,
hochkant, Level 0, ausser wo «flach» steht.

### See

| Grösse | Soll | alter See | ersetzt |
|---|---|---|---|
| Kruste, Median | L 10 bis 14, Farbton 300 bis 345°, Sättigung 0,12 bis 0,22 | L 10 bis 13 | V1 (Schieferviolett L 38 bis 44) |
| Kruste, tiefstes Schwarz | höchstens 5 % der Welt unter L 6 | 5 % unter L 7 bis 9 | «höchstens 0,5 % unter L 10» |
| Glutfläche der Welt | 20 bis 28 %, über und unter dem Brett je mindestens 18 % | 22 % (18 bis 29 %) | V5 (5 bis 9 %) |
| Glut, Median / 95 % | L 50 bis 58 / L 70 bis 78 | L 46 bis 58 / 59 bis 74 | V4 (offene Glut L 52 bis 60) |
| Abstand Glut zu Kruste (Median zu Median) | mindestens 36 L | 35 bis 46 L | neu |
| Farbton der Glut | höchstens 5 % unter 14°, Hauptton 18 bis 32°, Kern bis 40° bei Sättigung ab 0,6 | 17 bis 23 % unter 15° | neu (A5) |
| Fugen je 100 Pixel | 2,5 bis 3,5 | 2,4 bis 3,7 | V3 (höchstens 8 Fugenstücke) |
| Weg zur nächsten Glut | Median höchstens 10 Pixel, 90 % höchstens 30 Pixel | 5,5 bis 11 / 16 bis 33 | V3, V4 (ruhige Fenster) |
| Breiten der Fugen | drei Klassen: 1,5 bis 2,5 / 4 bis 7 / 14 bis 24 Pixel | zwei Klassen: 1,5 bis 3 und 14 bis 26 | neu |
| Platten | Durchmesser 10 / 50 / 90 %: 6 bis 10 / 16 bis 28 / 45 bis 60 Pixel | ebenso | V3 (Mutterscholle) |
| Flach | Netz fern mindestens doppelt so dicht wie nah; Glut in jedem Drittel des Sees 18 bis 28 % | 2- bis 3-fach; 20 bis 27 % | neu |
| Bewegung | Treiben 0,085 m/s (im Mittel 1,5 Pixel je s); Deckung der Glutfläche mit dem Ausgangsbild 35 bis 50 % nach 2,6 s und 20 bis 32 % nach 5 s; 12 bis 17 % der Seepixel ändern sich in 0,65 s um mehr als 10 L; Blasen: 1 bis 3 Stellen im Bild, Takt 5 bis 11 s | ebenso | «bewegte Bildfläche höchstens 9 %» |

### Hang (flach, jede der 12 Richtungen)

| Grösse | Soll | alter Hang |
|---|---|---|
| warme Fläche (Farbton 15 bis 45°, Sättigung ab 0,6) | 25 bis 45 % des Hangs, L 35 bis 55 | 17 bis 45 % |
| helle Flammenkerne je Richtung | mindestens 25, keine Richtung ohne Feuer | 24 bis 67 |
| Höhe der Flammen | Median 5 Pixel, grösste 12 bis 16 Pixel | 4 bis 6 / 10 bis 14 |
| Kraterrand gegen Himmel | mindestens 30 L auf höchstens 3 Pixeln, unterhalb der Kopfzeile (tiefer als 12 % der Bildhöhe) | 38 bis 63 L auf 3 bis 5 Pixeln |
| Zeichnung | drei Töne je Fläche mit harten Kanten (höchstens 3 Pixel); Schatten kühl (Violett aus dem neuen Stand, L 14 bis 22) | ein verwaschener Ton |

### Was vom Spiel her bleibt

Das Folgende ist die Auslegung der Koordination, nicht ein Wort des Nutzers: Steine und Strahlen auf dem Brett müssen
erkennbar bleiben, Kopfzeile und Knöpfe lesbar. Gemessen am alten See: **was dort reicht, reicht.**

| Grösse | alter See (reicht) | Soll | neuer Stand |
|---|---|---|---|
| Strahlkern gegen seinen Grund | Blau über dem See 70 bis 71 L, Gelb neben dem Brett 61 L, Gelb vor dem Hang 45 L, Rot auf dem Feld 45 L | mindestens 40 L; Glut nirgends über L 80 (Strahlkerne L 84 bis 97) | 44 bis 58 L |
| Kopfschrift (L 81) gegen den Grund im Schriftfeld (95 %) | 48 bis 54 L (Grund bis L 32) | mindestens 48 L | 69 bis 71 L |
| Knopfzeichen (L 84) gegen ihren Grund (95 %) | 73 bis 75 L | mindestens 56 L | 56 L (die helle Kruste scheint durch) |
| Brettumriss mit mindestens 15 Farbabstand | oben 52 %, unten 33 % der Punkte | **kein Kriterium mehr** (der dunkle Basalt steht vor schwarzer Kruste und liest sich trotzdem: die Glut rahmt ihn) | 96 bis 100 % |

Die Grenzen der Spec für die Helligkeit der Glut (V4) sind damit zu tief: Auch Glut von L 78 lässt den Strahlkernen
6 bis 19 L Vorsprung, und die Strahlen tragen ihren eigenen Hof.

## 5. Auflagen

### Muss (in der Reihenfolge ihrer Wirkung)

**M1 – Der See ist wieder der bewegte Lavasee.** Kriterium: alle Sollwerte der Tabelle «See», gemessen wie in «Wie
gemessen wurde», an 000, 090, 180, 270; dazu der Fingerabdruck der Bewegung an einer Bildfolge von 16 s. Beleg: B1,
B3, B4. Wo: `tools/blender/szenen/volcano/skybox.json` (Ebene `lavaPool` mit den Werten des Stands `c87ad05` wieder
aufnehmen), `src/seite/himmel/skybox.js` (`lavaPool`, Weg a in Abschnitt 6); in `tools/blender/szenen/krater/szene.py`
(`build_see`) und `formen.py` (`see_farbe`, `felder`, `flaechen`) wird der gemalte See zum Grund unter der Ebene:
schwarze Kruste ohne Fugen.

**M2 – Die Bewegung trifft den alten See.** Kriterium: Treiben, Verbiegen, Atmen und Blasen nach der Tabelle in
Abschnitt 2; die drei Prüfwerte des Fingerabdrucks im Soll. Beleg: B4, B5. Wo: `skybox.js` (`lavaPool`); Werte
`plates.drift`, `plates.churn`, `bursts` in `skybox.json`. Fällt beim Backen das Verformen weg, zwei Muster
überblenden (Abschnitt 6).

**M3 – Der Hang ist ein glühender Sandhang mit vielen Feuern, rundum.** Kriterium: Tabelle «Hang» in jeder der 12
Richtungen; keine Lichthöfe, die als Augen oder Kästen gelesen werden (ein Hof nur unter einer Flamme, weich
auslaufend, keiner mit geraden Kanten), keine Y-Rinnen, keine gestuften Streifen. Beleg: B2, B6, B7. Wo:
`tools/blender/szenen/krater/formen.py` (`hang`, `hang_farbe`, `randlinie`, `nester`: Zahl der Nester von 44 gegen
130 im alten Stand), `tools/blender/stile.py` (Stil `krater`: `schatten`, `glut`, `textur`, `pinsel`), `skybox.json`
(`fireNests`: Farben des Kerns heller, alter Kern (0,98; 0,86; 0,52)).

**M4 – Feste Teile des neuen Stands in den alten See setzen.** Inseln, Basaltbündel, gestürzte Säulen und Blöcke
bleiben (Abschnitt 7), ihre gemalten Fugenbänder und die violette Kruste entfallen. Kriterium: an jedem Fels ein
Glutsaum von 0,4 bis 1,3 m wie im alten Stand (`shore`), keine Insel ohne Saum; kein Blickpunkt vom Bildrand
angeschnitten bei 000. Beleg: B3, B12. Wo: `tools/blender/szenen/krater/kulisse.py`, `szene.py` (`build_kulisse`);
Felsumriss für `lavaPool.shore` aus der neuen Kulisse.

**M5 – Kegel neu zeichnen oder weglassen.** Der Kegel ist ein flaches blaues Dreieck (`#4D4D85`, L 35) mit dicker
oranger Schlangenlinie und bandförmiger Rauchfahne; er liest sich als Piktogramm (angesehen, B13, B2). Kriterium:
drei Töne, dunkle Silhouette (L 12 bis 20) gegen einen vom Krater erhellten Himmel, Glut nur am Kraterrand und als
schmale Rinne (höchstens 3 Pixel); oder kein Kegel. Wo: `tools/blender/szenen/krater/formen.py` (`himmel_farbe`,
`randlinie`).

### Soll (Mastern; jede Änderung als Vorschau alt gegen neu, der Nutzer wählt)

**S1 – Fugen mit harter Kante und drei Tönen** (A1). Kriterium: Kanten höchstens 3 Pixel; Hauptfugen ab 8 Pixel
Breite in drei Stufen: Rand L 30 bis 36, Körper L 50 bis 56, Kern L 70 bis 78; das feine Netz endet an den
Hauptfugen. Kanten im Shader über die Ableitung glätten (1 Gerätepixel), flach in der Ferne Haarfugen ausblenden
statt flimmern lassen (Lehre aus dem Wald). Beleg: B11. Wo: `skybox.js` (`lavaPool`, Farbrampe `glow`).

**S2 – Gezeichnetes Muster statt Waben** (A2). Mit dem gebackenen Muster frei: Platten länglich in Fliessrichtung,
gebogene Hauptfugen, keine losen Stummel; die Masszahlen der Tabelle «See» bleiben. Beleg: B11. Wo: neues Werkzeug
für die Mustertextur.

**S3 – Kruste mit Form** (A3). Kriterium: Median bleibt L 10 bis 14; jede grosse Platte mit eigenem Ton (Stufen von
3 bis 5 L) und einer helleren kühlen Kante von 1,5 bis 2 Pixeln (L 18 bis 22). Wo: `skybox.js` (`lavaPool`, `crust`).

**S4 – Schein um die Hauptfugen.** Kriterium: Kruste + 6 bis 10 L auf 8 Pixeln, bei 20 Pixeln null. Der alte See hat
das nicht; Montage B14 zeigt die Wirkung. Wo: `skybox.js` (`halo`).

**S5 – Blasen gezeichnet** (A4). Kriterium: kein geschlossener Ring; Aufreissen mit unregelmässigem Umriss in zwei
Tönen (Körper L 56, Kern L 78, Farbton 30 bis 40°, Sättigung ab 0,6); Blasen treiben mit der Kruste.

**S6 – Farbton der Glut** (A5): Sollwert in der Tabelle «See». Wo: `skybox.json` (`heat`, dritter Wert heute
(0,27; 0,02; 0,007), Farbton 3°).

**S7 – Warmes Licht von unten** (A7) auf Brettsockel, Säulen und Inseln: Kante L + 8 bis 12, Farbton 20 bis 30°.

### Kann

- `calm` (Glut in 6 m um das Brett auf 0,6 gedämpft) auf 0,8 oder 1,0 heben: Ruhe ist kein Kriterium mehr.
- Funken: 300 im alten Stand; am Bild reichen geschätzt 150.

## 6. Die drei Wege, zuerst nach der Bewegung beurteilt

Keine Zeiten gemessen (die hat der Umsetzer); Kosten geschätzt aus `messwerte.md`.

| Weg | Bewegung | Aussehen | Kosten (geschätzt) |
|---|---|---|---|
| **a) `lavaPool` behalten, Zellmuster in eine kachelbare Textur** (Abstand zur nächsten Fuge, grosses und feines Netz in zwei Kanälen) | **Treiben: ganz** (Textur verschieben). **Atmen: ganz** (Schwelle auf dem Abstand). **Verbiegen: ganz**, wenn das Verziehen bleibt; auch das lässt sich aus einer kleinen Rauschtextur lesen. **Blasen, Spritzer, Funken, Glutsaum: ganz.** **Verformen der Platten: fällt weg**; Ersatz: zwei Muster über 20 bis 40 s überblenden oder grosses und feines Netz leicht verschieden treiben lassen. | Scharf auch am Handy: ein Abstandsfeld bleibt beim Vergrössern kantig (Fuge von 2 Pixeln aus 512 Texeln auf 24 bis 32 m). Das Muster wird frei gestaltbar (S2). Kein Anteil am Panorama, also unabhängig von dessen 5 Gerätepixeln je Texel. | Zellmuster heute 68 % von rund 2,0 ms. Bleibt geschätzt 0,4 bis 0,7 ms für die Ebene, gesamt 2,3 bis 2,6 ms gegen 3,85 ms alt und 1,9 ms neu. Über dem Rahmen der Spec (2,1 ms). Textur: geschätzt 100 bis 300 kB, oder beim Laden rechnen (kein Download). |
| **b) Gemalt** (Panorama und Kulisse mit `pulse`, wie jetzt gebaut) | **Nur Helligkeitspuls.** Kein Treiben, kein Atmen, kein Verbiegen, keine Blasen. Gemessen am neuen Stand: 0,5 bis 0,9 % der Pixel ändern sich, alt 24 bis 29 %. | Farben, Dichte und Schein des alten Sees lassen sich malen. Feine Fugen (2 Pixel) sind im Panorama nicht möglich (5 Gerätepixel je Texel); als Netz rund 160 grosse und 700 feine Zellen, weit über 9000 Ecken. | wie neu, 1,9 ms |
| **c) Mischung** | wie a, wenn der See die Ebene ist | Der Schein fällt in a aus demselben Abstandsfeld ab; gemalt werden nur die festen Teile. | wie a |

**Empfehlung: a, mit den festen Teilen gemalt (also c in dieser Form).** Weg b verliert genau das, was der Nutzer
als Leben der Welt nennt, und scheidet aus. Für die Technik:

- Die Zeile «bildfüllende durchsichtige Ebenen: 0» der Spec braucht eine Ausnahme für den See, ebenso «bewegte
  Bildfläche höchstens 9 %» (entfällt) und «Partikel höchstens 50» (alt 300 Funken und 168 Spritzer).
- Prüfen, ob die Seepixel unter dem Brett am Tiefentest scheitern (von oben rund 35 % des Bildes, geschätzt am Bild).
- Reicht die Zeit nicht: zuerst die übrigen Rauschaufrufe (Verziehen, Atmen, Krustenton) aus einer Textur lesen, dann
  die Blasen auf die sichtbaren begrenzen. Treiben, Atmen und Verbiegen nicht opfern.

## 7. Was vom neuen Stand bleibt

- **Basaltbündel und gestürzte Säulen** (drei Töne: warme Flanke, kühle Deckfläche, dunkle Seite): Stücke auf
  Studio-Niveau (angesehen, B12).
- **Inseln und Blöcke** als Felsen im See, mit Glutsaum.
- **Flammen in zwei Tönen** mit wechselnder Silhouette (von Bild zu Bild, 0,6 s): gut gezeichnet (angesehen); es braucht nur
  viel mehr davon und hellere Kerne (neu L 64 bis 70, alt über L 74).
- **Violett als Schattenfarbe** am Hang und an den Felsen, nicht als Farbe der Kruste.
- **Saubere Modelle, kein Flackern der Kulisse, Kosten:** `base` 604 864 B, 71 Zeichenaufrufe, 6907 Ecken.
- **`pulse`** als Zugabe für Glut an festen Teilen.
- Lesbarkeit des Spiels: Strahlkerne L 86 bis 97, 44 bis 58 L über dem Grund (gemessen).

Nicht übernehmen: violette Kruste als Fläche, Fugen als Bänder im Panorama, Lichthöfe am Hang, Kegel in dieser Form.

## 8. Antworten auf die Fragen des Tickets

1. **Studio-Niveau:** nein. Es fehlen Licht (nichts leuchtet), Wertkontrast (87 bis 90 % der Welt liegen zwischen
   L 25 und L 62, nichts darüber; alt: 73 % unter L 25 und 1,6 % über L 62) und Leben. Der Zeichenstil der festen Teile stimmt.
2. **Wünsche des Nutzers:** Von oben liest man den neuen See nicht als Lavasee (gemessen: Glut 1,5 bis 5,5 %, Abstand
   zur Kruste 0,2 bis 5,4 L; angesehen: lila Tuch). Flach liest man keinen Sandhang mit Feuern rundum (0 bis 4
   Flammengruppen je Richtung, 0,8 bis 9,4 % warm). Der alte Stand erfüllt beide Wünsche.
3. **Spiel zuerst:** Brett, Steine und Strahlen sind im neuen Stand sehr gut lesbar, im alten ausreichend (Tabelle
   in Abschnitt 4). Ruhige Fenster: kein Kriterium mehr.
4. **Masszahlen:**
   - Glutfläche 1,1 bis 4,6 % (Soll 5 bis 9): **Soll falsch.** Neu 20 bis 28 %.
   - Offene Glut L 46 bis 53 (Soll 52 bis 60): **Soll zu tief.** Neu Median L 50 bis 58, 95 % bei L 70 bis 78.
   - Ruhige Fenster unten: **entfällt** (Nutzer).
   - Brettumriss unter 10 L Abstand: **entfällt**; am alten See hat oben gut die Hälfte der Punkte weniger (unten im
     Median 1,9 L), und es reicht.
   - 0,4 bis 1,3 % unter L 10: **Soll falsch herum.** Die Kruste soll bei L 10 bis 14 liegen; begrenzt wird nur
     das tiefste Schwarz (höchstens 5 % unter L 6).
   - Gerade Fugenstücke über 1,8 m: **entfällt** mit dem gemalten See; für das Muster gilt S2.
5. **Vom Umsetzer gemeldet:** Hang weich: bestätigt, Muss (M3). Y-Rinnen: bestätigt, Muss (M3). Fleck unter dem
   Brett (Stern mit Ring, 3 bis 4 L, Strahlen 55 Pixel): bestätigt; entfällt, sobald die Seeebene den Grund deckt.
   Dazu gefunden: ein Splitter am Saum rechts vom Brett (`U\v5_000.png`, bei 985/680 Gerätepixel), Treppen am Ufer
   in der flachen Sicht, Haarfugen flach als gestrichelte 1-Pixel-Striche.
6. **Bewegung:** `pulse` allein genügt nicht (siehe Abschnitt 2); im Minimum ist die Glut dunkler als die Kruste.
   Die Flammen sind gut, aber zu wenige. Die 24 Funken sieht man kaum (1 bis 2 Gerätepixel). Unter dem Schwanken
   der Kamera ändern sich 3 bis 9 % der Pixel ausserhalb der Glut um mehr als 3 L; ein Flackern der Kulisse habe
   ich an den Bildfolgen nicht gesehen.

## 9. Für den Nutzer am Poco

1. **Der See nach Weg a neben dem alten:** Sieht man einen Unterschied in der Bewegung (das Verformen der Platten
   fehlt oder ist ersetzt)? Das entscheidet sich nur am Gerät.
2. **Tempo:** Treiben wie bisher (0,085 m/s) oder schneller oder langsamer?
3. **Mastern, je einzeln alt gegen neu:** harte Fugen in drei Tönen (S1), gezeichnetes Muster (S2), Schein (S4),
   gezeichnete Blasen (S5). Jede Stufe darf auch «bleibt wie alt» heissen.
4. **Kruste im Freien:** L 10 wie bisher oder L 14? (Spiegelung am Handy in der Sonne.)
5. **Glut am Brett:** gedämpft wie bisher oder voll (`calm`)?
6. **Kosten:** Weg a liegt geschätzt 0,2 bis 0,5 ms über dem Rahmen der Spec, aber rund ein Drittel unter dem alten
   Vulkan. Reicht das, oder soll die Technik weiter sparen?
7. **Hang:** Helligkeit und Zahl der Feuer am neu gemalten Hang gegen den alten.
8. **Kegel:** neu gezeichnet oder ohne?

## Wie gemessen wurde

- **Aufnahmen:** Spiel aus der Arbeitskopie `prisma-vulkan` (neu) und aus einem Auszug des Stands `c87ad05` im
  Ordner S (`altkopie`, alt), Chrome ohne Fenster auf der Grafikkarte, 393 × 873 bei 2,75, über `tools/leise.sh` mit
  `LEISE_VORRANG=900` und `LEISE_ART=leicht`. Skript `S\serie.mjs` (Kamera über `cameraRig`, Level über
  `__prismaDebug.zeige`). Konsole bei allen Läufen ohne Meldung. Level: Erstes Licht (0), Glutschein, Glutnest/
  Fackellauf, Feuersturm, Eruption. Bildfolgen: 26 Bilder in 16,4 s (alt) und 15,6 s (neu) von oben, 12 flach.
- **Masse:** eigene Node-Skripte ohne Pakete in S. L ist CIE L*, Farbton und Sättigung nach HSV. Glut: Farbton bis
  50° oder ab 345°, Sättigung über 0,5, L über 22. Bänder: oben 24,5 bis 30 % der Bildhöhe, unten 71 bis 100 % ohne
  Knopfleiste. `netz.mjs` (Glutfläche, Fugen je Strecke, Breiten, Abstände, Schein), `platten.mjs`
  (zusammenhängende Krustenflächen), `bewegung.mjs` (Verschiebung durch Blockvergleich, Deckung der Glutfläche,
  Pixeländerung), `tiefe.mjs`, `flach.mjs`, `flammen.mjs`, `strahl.mjs`, `kopf.mjs`, `umriss2.mjs`, `profil.mjs`.
- **Geschätzt, nicht gemessen:** alle Kosten von Weg a; der Massstab 17 Pixel je Meter; der Anteil des Bretts am
  Bild.
- **Grenzen:** Kein Poco gesehen. Keine Zeitmessung, kein Blender. Der rote Strahl über der alten Glut ist gerechnet,
  nicht an einem Bild gemessen. Die Montagen (B14) hellen auch gelbe Kristalle und rote Strahlen auf und zeigen einen
  Kasten um die Knöpfe: nur als Beleg für den Hebel Kontrast zu lesen. Wald im Vergleich: Datenstand dieser
  Arbeitskopie, nicht der neueste. Die festen Teile des neuen Stands habe ich nicht im alten See gesehen (M4 ist
  ungeprüft). Den Code der Szene (`szenen/krater/`) habe ich nur nach Namen durchgesehen; die Hinweise «Wo» nennen
  Funktionen, keine Zeilen.
- **Nichts geändert:** Arbeitskopien unverändert (`git status` zeigt nur diese Datei), Hauptkopie nur gelesen. Im Ordner S liegt der
  Auszug `altkopie` mit einer Verknüpfung auf `node_modules` der Hauptkopie (nur gelesen).
