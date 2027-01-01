# Skybox Vulkan: Eckwerte der Art Direction

Stand 1.1.2027, vorab für «Szene und Technik». [P] gemaltes Panorama, [S] Spiel-Ebene unbewegt, [B] bewegt.

**Befund heute** (Handy von oben, acht Drehungen gemessen): ein Netz leuchtender Adern (L 48 bis 55, Sättigung 0,8,
Farbton 20 bis 27°, 19 bis 21 % der Fläche) auf fast schwarzer Kruste (41 bis 55 % unter L 12), auch hinter der
Kopfzeile. Ruhige Fenster 1 bis 7 % (gleiches Mass: Wald neu 50 %, Strand 59 %), warm 90 bis 94 %, kühl 0 %. Das Netz ist lauter als das
Brett, sieht aus wie Strahlen und liegt im Farbton von Rot, Orange, Gelb. Der bewegte See füllt das Bild.

**Leitsatz:** Glutnacht im Krater. Das Brett schwebt über einer ruhigen, erkalteten Ascheplatte im Sternenlicht. Die
Glut ist kein Teppich mehr, sondern sitzt als wenige gezeichnete Lavafenster im Ring dahinter. Der dunkle Kraterhang
rahmt; geradeaus steht über dem Rand der Vulkankegel mit Glutkrone unter dem Kleinen Wagen.

## 1. Tageszeit und Licht
Klare Nacht ohne Mond, Sterne wie heute; still und warm wie ein Feuer in grosser Nacht, kein Inferno. Gegenstück zum
Wald: hier **warmes Licht von der Seite, Kühles von oben**. Von oben ist die Welt darum kühl und ruhig, flach warm.
- **Glutlicht (Hauptlicht des gemalten Bilds):** tief (Höhe 5 bis 15°), aus Richtung der Hauptglut geradeaus
  (Azimut 000 ± 20°), Farbe um 1,0 / 0,50 / 0,20. Lichtflanken mit Farbton 15 bis 30°.
- **Sternenlicht:** kühl, von oben, Richtung wie das heutige `light.dir` (Hauptlicht des Spiels bleibt), Farbe um
  0,55 / 0,60 / 1,0, schwach und flächig. Es färbt alle Oberseiten schieferviolett.
- **Fülllicht** kräftig, violett: nichts unter L 10, unter L 12 höchstens 3 %. **Drei Flächen je Form,** harte
  Kanten: Oberseite kühl, Flanke zur Glut warm, abgewandte Flanke Aubergine.

## 2. Palette in Richtung (Hex im Konzept)
| Rolle | Ton | L | Farbton |
|---|---|---|---|
| Ruhefläche (Ascheplatte, Oberseiten) | Schieferviolett, Sättigung höchstens 0,30 | 40 bis 46 | 265 bis 290° |
| Schatten, Rahmen, abgewandte Flanken | Aubergine bis Nachtindigo | 10 bis 22 | 255 bis 300° |
| Lichtflanken zur Glut | Terrakotta, gedämpft (Sättigung höchstens 0,50) | 45 bis 58 | 15 bis 30° |
| Akzent Glut (Lavafenster, Kegel) | Bernstein-Orange, **kein reines Rot;** von oben auf **3 bis 7 %** der Fläche | höchstens 62 | 20 bis 40° |
| Himmel | Indigoviolett; Rauch von unten altrosa beleuchtet | 6 bis 30 | 245 bis 280° |
| Brett (unverändert) | Basalt `#362F2B` bis `#4A433E`, fast neutral; mindestens 12 L dunkler als die Ascheplatte | 20 bis 29 | 25° |

## 3. Komposition in Ringen (Radien am Boden auf Höhe −9 m, am Kamerakegel gerechnet; bei anderer Bodenhöhe neu eichen)
| Ring | Was | Ton |
|---|---|---|
| 0, bis 11 m (von oben: unteres Band und unter dem Brett) | **Ascheplatte:** erkaltete, ebene Kruste, fast leer. Wenige flache, längliche Schollen, kurze **dunkle** Fugen, eine erkaltete Fliesszunge in S-Form als Führungslinie. Keine Glut, nichts Rundes | L 40 bis 46, Schwankung unter 8 L |
| 1, 12 bis 18 m (von oben: oberes freies Band, 15 bis 31 % der Höhe) | **Vier Blickpunkte** bei rund 022, 112, 202, 292 (zwischen den Achteln: so steht in jeder der acht Drehungen genau einer seitlich im Band), verschieden gross: (1) grosses Lavafenster mit Zufluss und stehenden Basaltsäulen (Echo des Bretts); (2) Schlot (Hornito, 1,5 m) mit Glut im Schlund und Russfahne am Boden (kein aufragender Rauch); (3) gestürzte Säulen ohne Glut, kühl, mit Schwefelkruste; (4) kurze Glutspalte mit zwei Blöcken | mittel, Glut als Akzent |
| 2, 18,5 bis 30 m (von oben: hinter der Kopfzeile) | **Schlackengürtel als dunkler Rahmen:** raue, dunkle Jungkruste, grosse Blöcke in Gruppen. Keine Glut, keine Flammen | L 16 bis 24, im Kopfband nach dem Verlauf 10 bis 16 |
| 3 und 4, ab 30 m: Hang, Rand, Himmel (nur gekippt und flach zu sehen) | **Kraterhang in zwei bis drei Stufen,** dazwischen Glutdunst als helle Bänke. Feuernester als wenige kleine Lichter in Gruppen, nicht gestreut | im Wechsel dunkel und warm |

**Rundum drei Akte** (flach am Handy: Horizont bei 28 % der Höhe, Kopfzeile ab 5,8°; über dem Brett nur Hang ab rund
66 m). 000: **Vulkankegel** hinter einer Scharte im Rand (Rand dort höchstens 1°, Glutkrone und Lavaband 1° bis 5° hoch;
Rauch zieht flach weg und bleibt unter 10°). 120: dunkle Wand mit **Basaltorgel.** 240: **Feuerhang.**

## 4. Regeln zur Glut (Hauptgefahr für Spielsteine und Strahlen)
- Keine Glut näher als 12 m an der Brettmitte (von oben 1,5 Felder vom Umriss) und keine im Band der Kopfzeile.
- Glut ist **Fläche mit gezeichnetem Ufer,** nie Linie, Netz oder Kreis: länglich (mindestens 2 : 1), mindestens
  10 CSS-Pixel breit, nichts Rundes in Spielsteingrösse. Scharfes Ufer (1 bis 3 Pixel), also aus einer Ebene [S].
- Glut von oben höchstens L 62, Farbton nur 20 bis 40° (gemessen: roter Strahl 4°, gelber Kristall 49°, Adern heute
  22° und gleich hell wie Rot). Nichts aus der Welt überstrahlt. Felsen und Schollen mit gestrecktem Grundriss;
  Sechseckiges nur am Brett und an den Säulen der Blickpunkte 1 und 3.

## 5. Bewegtes und Leuchtendes (sparsam)
- **See (`lavaPool`, heute bewegt und bildfüllend): entfällt als bewegte Fläche.** Ascheplatte gemalt [P], Scharfes
  als Kulisse [S]. Glut der Fenster gemalt, Grundfassung ohne Atmen; Atmen nur genau in der Form der Glutfläche
  (`pulse`) [B] nach Ansicht an Spielbildern, kein runder Schein. Keine Strömung, keine Blasen, keine Spritzer.
- **Funken** (heute 300 und mehr): bleiben als Träger der Geschichte, **höchstens 50** [B], bei den Blickpunkten.
- **Flammen** (`fireNests`): als kleine Lichter im Hang gemalt [P]. Rauch und Dunst nur gemalt [P], kein
  Hitzeflimmern. Das Standbild ohne Bewegung muss die Abnahme bestehen.
