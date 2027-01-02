# Skybox Vulkan: Konzept Art Direction

**Fassung 3: Lavasee und Sandhang rundum bleiben (Entscheide des Nutzers, 1.1.2027).** Verworfen sind die
Ascheplatte (Fassung 1) und der Hang in drei Akten (Fassung 2). Der See steht in 2.4 bis 2.6, der Hang in 2.5.
Zweite Welt des Vorhabens «Skyboxen im Zeichenstil der Strandinsel»; Gegenstück `konzept-szene-technik.md` (Bau und
Kosten). Die Stilanalyse des Strands (`.scratch/skybox-wald/konzept-art-direction.md`, Abschnitt 1) gilt
unverändert; die Lehren aus den Prüfungen 01 und 02 des Waldes sind eingearbeitet.

## 0. Massstab und Spielregeln
**Zwei gleichrangige Vorgaben des Nutzers:** (1) Die Welt soll aussehen, «als wäre sie von einem der renommiertesten
Gamestudios der Welt»: Ein Standbild vom Handy hält neben Strand, neuem Wald und Referenzen wie Firewatch, Alto's
Odyssey und Journey stand. (2) Rechenleistung, Grösse und Akkuverbrauch wachsen nicht: nie teurer als heute.

**Kennzeichnung:** **[P]** gemalt im Panorama (kostet nur Download). **[S]** Spiel-Ebene, unbewegt (Kulisse, Brett):
Geometrie je Bild. **[B]** bewegt: Akku je Bild, nur wo es die Welt trägt, immer mit einer Fassung ohne Bewegung.

**Massgebliche Ansicht:** Handy hochkant (393 × 873), Ausgangsansicht steil von oben. Was die Kamera dort vom Boden
sieht (Sichtfeld 44°, Neigung 0,46 rad, Abstand 28 m, See auf −9 m wie heute; 1 Feld des Bretts = 1,2 m):

| Band im Bild | Boden, Abstand von der Brettmitte |
|---|---|
| Kopfzeile, 0 bis 15 % der Höhe | 18,5 bis 26 m voraus (Ecken bis 27,6 m) |
| oberes freies Band, 15 bis 31 % | 11,6 bis 18,5 m voraus, 15 bis 17 m breit |
| Brett, 31 bis 69 % | verdeckt den Boden von 1,5 bis 11,6 m voraus |
| unteres Band, 69 bis 100 % (Knöpfe 92 bis 98 %) | 0 bis 10 m auf der Seite zur Kamera: der Boden direkt unter dem Brett |

Flach gedreht (Neigung 1,4 rad) liegt der Horizont bei 28 % der Höhe, die Unterkante der Schrift 5,8° darüber. Über
dem Brett sieht man nur, was weiter als rund 66 m weg ist (Hang, Rand, Himmel), unter dem Brett den Boden von 5,6 m
vor bis 13 m hinter der Mitte. Der Boden des Panoramas ist am Handy weich (ein Texel deckt rund 5 Gerätepixel).

**Messwerte:** sRGB-Hex aus Spielbildern, L ist L* (0 bis 100), H der Farbton, S die Sättigung nach HSV. Zielwerte
mit Toleranz ± 5 L und ± 10° H; massgeblich ist das Verhältnis der Töne. Bilder und Skripte liegen in
`C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan\` (unten kurz `V\`).

## 1. Diagnose: der Vulkan heute
Eigene Spielbilder (GPU, Deutsch): `vk_oben_000` bis `_315`, `vk_flach_000` bis `_270`; Level mit vollem Brett:
`vk_saiph_oben` (Nr. 225), `vk_orion_oben` (218), `vk_mizar_oben` (210), `vk_kirschrot_oben` (38), gekippt
`vk_saiph_mitte`, `vk_orion_mitte`, flach `vk_fackellauf_flach` (55). Blätter: `V\uebersicht_*.png`, `V\daumen.png`.

| Mass (von oben, Welt ohne Brett, ab 15 % der Höhe) | Vulkan heute, acht Drehungen | Wald neu 000 | Strand 000 |
|---|---|---|---|
| ruhige Fenster (40 CSS-Pixel, Schwankung unter 8 L) | **1 bis 7 %** | 50 % | 59 % |
| Fläche unter L 12 | **41 bis 55 %** | 6 % | 0 % |
| Glut (H 345 bis 62°, S über 0,5, L über 40) | **19 bis 21 %** | 0 % | 0 % |
| Farbfamilien warm / kühl / violett | 90 bis 94 / **0** / 4 bis 7 % | 0 / 94 / 0 | 17 / 67 / 0 |
| Wertgruppen dunkel / mittel / hell / Lichter | 73 / 9 / 16 / 2 bis 3 % | 15 / 13 / 72 / 0 | 0 / 3 / 31 / 66 |
| Kopfband: Mittel, Spanne (5 bis 95 %) | L 8 bis 13, **26 bis 29 L** | L 10, 13 L | L 36, 13 L |

| Stelle heute | Hex | L | H | S |
|---|---|---|---|---|
| Kruste des Sees | `#1D181A` | 9 | 338° | 0,18 |
| Glutadern, Mittel aller Pixel | `#BB571D` | 49 | 22° | 0,85 |
| Blase im See, ein Feld gross (`vk_mizar_oben`) | `#E4B458` | 76 | 39° | 0,61 |
| roter Strahl und Kristall auf dem Feld / gelber Kristall | `#C1564F` / `#C9B141` | 50 / 72 | 4° / 49° | 0,59 / 0,67 |
| Hang im Licht / im Schatten (flach) | `#DEAE6E` / `#61280A` | 74 / 24 | 34° / 21° | 0,51 / 0,90 |
| gelber Strahl vor dem Hang (flach): Hof / Grund | `#E7CE51` / `#E5982D` | 83 / 70 | 50° / 36° | |
| Brett: Feld Mitte / Feld aussen / Randsäulen / Flanke | `#362F2B` / `#4A433E` / `#443F3C` / `#1A120E` | 20 / 29 / 27 / 6 | 22 bis 25° | bis 0,20 |

1. **Die Welt ist ein Netz.** Von oben füllt ein Geflecht leuchtender Adern das Bild, lauter als das Brett und aus
   Linien wie die Strahlen. 15 bis 20 Adern kreuzen den Brettrand; im Daumennagel (`V\daumen.png`) bleibt Maschendraht.
2. **Glut im Farbton der Spielsteine.** Adern (22°, L 49) und roter Strahl (4°, L 50) sind gleich hell und 18°
   auseinander. Die Blasen des Sees (rund, ein Feld gross, L 76, 39°) sehen aus wie gelbe Kristalle und tauchen
   zufällig neben dem Brett auf. Flach läuft der gelbe Strahl über einen Hang, der 13 L dunkler und 14° daneben ist.
3. **Eine einzige Farbe.** 90 bis 94 % warm, 0 % kühl; Hang im Licht und im Schatten im selben Farbton. Kein Warm
   gegen Kalt. Am Strand liegen zwischen Licht und Schatten 60° und mehr.
4. **Schwarz und grell, nichts dazwischen.** Fast die Hälfte der Fläche liegt unter L 12 (ein Handy im Freien
   zeigt dort nichts), ein Fünftel ist Glut, Mitteltöne fehlen. Der Himmel über dem Rand ist schwarz (L 2 bis 4).
5. **Keine Ruhe, nirgends.** 1 bis 7 % ruhige Fenster. Hinter der Schrift liegen Adern von der Breite der
   Buchstaben (Spanne 26 bis 29 L, erlaubt 15); in der Zwischensicht steht der Titel vor Flammen (`vk_orion_mitte`).
6. **Kein Ort, kein Blickpunkt.** Jede Drehung zeigt dasselbe: Adern aus einer Formel, Blöcke als schwarze Klötze mit
   sechseckigem Umriss (`vk_saiph_mitte`), der Hang rundum gleich hoch und gleichmässig mit Flammen bestreut.
7. **Kein Zeichenstil.** Der Hang ist am Handy ein unscharfes Orange ohne Flächen und Kanten, die Flammen sind
   kleine Symbole. Neben der Strandinsel wirkt das wie ein anderes Spiel.
8. **Teuer für das, was es zeigt.** Der bewegte See (`lavaPool`: Platten, Drift, Blasen, Spritzer, 300 Funken)
   füllt am Handy von oben das ganze Bild und kostet 1,85 ms je Bild, die Hälfte der Bildzeit; dazu bewegte Flammen.

Gut und zu behalten: der **Lavasee** als Idee (Entscheid des Nutzers); das **Basaltbrett** als ruhige, neutrale
Fläche, auf der sich alle Strahlen einwandfrei lesen; die Funken als Träger der Geschichte.

## 2. Zielbild
### 2.1 Leitsatz und Stimmung
**Glutnacht im Krater. Das Brett schwebt über einem Lavasee aus grossen, ruhigen Krustenplatten im Sternenlicht. Die
Glut liegt in wenigen breiten Fugen: ums Brett ein Glimmen, im Ring dahinter offen und lebendig, hinter der Schrift
erloschen. Rundum steigt der Sandhang mit seinen Feuernestern; über seinem Sattel steht der Vulkankegel mit Glutkrone.**

Die Geschichte gibt vor: «ein Krater, in dem Feuer brennt», «Funken tragen das Licht hinauf zu den Planeten». Also
Nacht, still und warm wie ein Feuer in grosser Nacht, kein Inferno: Man bleibt lange. **Derselbe See und derselbe
Sandhang wie heute, aber entworfen statt errechnet:** statt Netz und Streuung wenige Platten und Gruppen mit Ort.

**Eigene Stimmung neben Wald und Strand:** Der Wald hat kühles Licht von oben und Warmes als kleinen Akzent. Der
Vulkan dreht das um: **warm von unten, kühl von oben.** Von oben sieht man kühle Oberseiten und die Glut als
Zeichnung, flach die Feuer am Hang. Ruheflächen: Strand Türkis (175°), Wald Blaugrün (190°), Vulkan Violett (265°).

### 2.2 Licht
- **Glutlicht [P] [S]:** aus Fugen und Feuern, von unten und von der Seite, Farbe um 1,0 / 0,50 / 0,20. Warm ist je
  Form nur die Seite zur Glut, nie der ganze Umriss (Lehre S1). Gemalt, keine Lampe, also ohne Schlagschatten.
- **Sternenlicht [P]:** kühl, von oben, Richtung wie das heutige `light.dir` (das Hauptlicht des Spiels bleibt), Farbe
  um 0,55 / 0,60 / 1,0, schwach und flächig. Es gibt allen Oberseiten den Ton Schieferviolett: der kühle Gegenpol.
- **Fülllicht:** kräftig, violett. Kein Fleck der Welt unter L 10, unter L 12 höchstens 3 % (heute 41 bis 55 %).
- **Drei Flächen je Form, harte Kanten:** Oberseite kühl, Flanke zur Glut warm, abgewandte Flanke Aubergine: die
  Regel «drei Töne, Sprung im Farbton» der Strandinsel, hier mit über 100° zwischen Licht und Schatten.
- **Helligkeit fällt nach aussen:** Kruste L 38 bis 44 ums Brett, 28 bis 36 im Ring dahinter, 16 bis 24 unter der
  Schrift. Lichter (Glut und Strahlen) auf höchstens 9 % der Fläche; nichts aus der Welt überstrahlt.

### 2.3 Palette (Zielwerte im Spielbild)
| Material | Licht | Mittel | Schatten | Kante, Akzent |
|---|---|---|---|---|
| Kruste Ring 0, bis 15 m [P] | Saum an der Glut `#8E6A78` (L 49, 337°, S 0,25) | `#6F5F86` (L 43, 265°) bis `#675B80` (L 41, 260°), S höchstens 0,30 | Tonfeld, Mulde `#4F466E` (L 32) | Riss `#2F2748` (L 18), kurz |
| Kruste Ring 1, 15 bis 18,5 m [P] | Saum `#8E6A78` | `#4F466E` (L 32, 254°) | `#3D3358` (L 24) | |
| Altkruste Ring 2, ab 18,5 m [P] | `#453C62` (L 28) | `#3D3358` (L 24, 256°) | `#2A2145` (L 16) | Fuge erloschen `#1D1636` (L 10) |
| Fugen bis 15 m: Glimmen [S] [P] | Kern `#A2582A` (L 45, 23°, S 0,74) | `#8A5A50` (L 43, 10°, S 0,42) am Rand | | Ufer `#24162E` (L 10), scharf |
| Fugen und Fenster 15 bis 18,5 m: Glut [S] [P] | Kern `#D47A36` (L 60, 26°, S 0,75) | `#C9682B` (L 55, 23°) | abkühlender Rand `#7E3440` (L 32, 350°) | Ufer `#24162E`; Krusteninsel `#4A2C50` (L 23) |
| Inseln, Blöcke, Basaltsäulen [S] | Flanke zur Glut `#A8705A` (L 53, 17°, S 0,46) | Oberseite `#55507A` (L 36, 247°) | abgewandt `#2A2145` (L 16, 255°) | Fuge `#1D1636`; Glutkante `#C98258` (L 61), nur zur Glut |
| Schwefelkruste (Blickpunkt 2, 3) [P] [S] | `#959B62` (L 62, 66°, S 0,37) | | | höchstens 1 % der Fläche |
| Sandhang, Ring 3 [P] | Lichthof innen `#AE8264` (L 58, 24°, S 0,43); Hangfuss zum See `#A8705A` | Hof aussen `#8F6450` (L 46, 19°, S 0,44); Nachtsand `#5C4368` (L 32, 281°) | oben und im Schatten `#33254D` (L 18, 261°) | Lehmlagen am Rand `#7C7098` (L 50, 258°); Glutdunst `#A87B66` (L 56, 19°) |
| Feuernester: Bett, Hof [P]; Zungen [B] oder [P] | Zunge `#F0A050` (L 72, 30°, S 0,67) | Glutbett `#D47A36` (L 60, 26°) | Russ `#2A2145` (L 16) | Feuer nur 22 bis 34°; oberste Reihe im Dunst matter |
| Kegel [P] | Lavaband `#F0A050`, Krone `#FFC878` (L 84, 36°) | Sternenseite `#4E4A82` (L 34, 244°) | Nachtseite `#33295A` (L 20) | |
| Rauch [P] | von unten `#C47E5E` (L 59, 19°) | Körper `#5E3A62` (L 30, 294°) | `#2B2048` (L 16) | |
| Himmel [P] | Horizont bei der Glut `#5A2E58` (L 26, 303°) | Horizont sonst `#2A2150` (L 16, 251°), 30° hoch `#1A1540` (L 10) | Zenit `#0E0C26` (L 4) | Nachtdünen hinter dem Rand `#3E4A86` (L 33, 230°) |
| Funken [B] | Kern `#FFB45E` (L 79, 32°, S 0,63) | Hof `#C9682B` | | rund 3 CSS-Pixel |
| Brett [S], unverändert | Feld aussen `#4A433E` (L 29) | Feld Mitte `#362F2B` (L 20), Randsäulen `#443F3C` (L 27) | Flanke `#1A120E` (L 6) | Lichtwelle wie heute |

- **Farbton als Rangordnung:** Das Brett ist das einzig Neutrale (S unter 0,2). Die Kruste ist violett (243 bis
  290°), ihr Licht Terrakotta (12 bis 30°, S höchstens 0,5), die Glut Rost bis Bernstein (18 bis 40°, S ab 0,7).
- **Die Glut hat ein Fenster im Farbkreis:** 18 bis 40°, zwischen dem Rot (4°) und dem Gelb (49°) der Spielsteine.
  **Reines Rot** (340 bis 15°) kommt in der Welt über L 40 nur mit Sättigung unter 0,45 vor, **Gelb** (45 bis 65°)
  nur als blasse Schwefelkruste (S unter 0,4). Die hellgelben Kerne von heute (L 76, 39°) gibt es im See nicht mehr.
- **Flächenanteile von oben:** Violett 85 bis 92 %, Glut 5 bis 9 %, Terrakotta 2 bis 5 %, Schwefel höchstens 1 %.

### 2.4 Der See: Formensprache
- **Platten sind entworfen:** unregelmässig, länglich (1,3 bis 2 : 1), krumme Ränder, 4 bis 6 ungleiche Ecken, drei
  Grössen (2.5). Keine Waben, keine Sechsecke: Die gehören dem Brett. Je Platte zwei bis drei weiche Tonfelder
  (Stricklava-Bögen, Aschewehen) und wenige kurze, dunkle, spitz auslaufende Risse in Gruppen.
- **Eine Fuge ist ein Band mit gezeichneten Ufern, nie eine Linie.** Ihre Breite schwankt um mindestens das
  Doppelte; sie ist gekrümmt, nie länger als 1,5 Felder gerade und **nie parallel zu Gitter oder Diagonale des
  Bretts** (mindestens 15° daneben: die acht Strahlrichtungen; See und Brett drehen zusammen). Quer: dunkles Ufer,
  Glutkern, dunkles Ufer, warmer Saum. Ufer 1 bis 3 Pixel scharf, also aus einer Ebene [S]; das Panorama gibt den Schein.
- **Wenige Fugen:** von oben höchstens 8 Fugenstücke im Bild (heute Dutzende), höchstens 3 im unteren Band. Fugen
  treffen sich zu dritt, nie im Kreuz; keine Seitenäste, kein Geäder. **Fenster statt Blasen:** Wo sich eine Fuge
  weitet, entsteht ein Fenster (bis 3 Felder breit, mindestens 2 : 1). Nichts Rundes in Feldgrösse.
- **Inseln und Blöcke [S]:** der Baukasten des Strands (5 bis 9 ebene Flächen, ein Ton je Fläche, harte Kanten,
  Gruppen in drei Grössen), gestreckter Grundriss, nichts wie ein Spielstein oder Kristall. **Basaltsäulen** nur als
  Bündel von 5 bis 12 an zwei Stellen: stehend am Glutauge, gestürzt (Blickpunkt 3).
- **Sandhang, Rand und Kegel [P]:** der Sand vom Strand bei Nacht: grosse, weiche Flächen in drei Tönen und wenige
  harte Linien (Abbruchkanten, Rinnen, Rand). Kein Korn, keine Rippel: Am Handy wären sie Rauschen. Kegel
  asymmetrisch; Rauch als geformte Wolke in drei Tönen wie am Strand.

### 2.5 Komposition in Ringen und für alle Drehungen
| Ring | Radius | Platten | Fugen | Glut |
|---|---|---|---|---|
| Mutterscholle | 0 bis 4,5 m, stellenweise bis 7 m | eine geschlossene Platte unter der Brettmitte | keine | keine |
| 0 | bis 15 m | 5 bis 6 Platten, je 5 bis 8 Felder (6 bis 10 m) | 0,3 bis 0,6 Felder breit | **Glimmen,** höchstens L 46 |
| 1 | 15 bis 18,5 m | 2,5 bis 5 Felder | 0,6 bis 1,2 Felder, weiten sich zu Fenstern | **offen,** L 52 bis 60; hier die vier Blickpunkte |
| 2 Altkruste | 18,5 bis 30 m | ab 6 Felder, dazu grosse Blöcke in Gruppen | höchstens 0,3 Felder | **erloschen,** höchstens L 30 |
| Ufer | 30 bis 38 m | Blöcke, Schutt, Hangfuss | | gebrochener Saum nur unter den Gruppen B und D, höchstens L 50 |
| 3 Hang, 4 Ferne | ab 38 m, Rand bei 80 bis 105 m | Sandhang in Terrassen, Rand, Kegel, Rauch, Sterne | | Feuernester rundum, Glutkrone |

**Von oben** ergibt das eine Vignette aus der Welt. Das untere Band zeigt die Mutterscholle und ein, zwei Glimmfugen
(mindestens 75 % ruhig, Glut höchstens 4 %; in der Mitte des unteren Brettrands kreuzt nie eine Fuge), das obere
zuerst ruhige Platte, dann den lebendigen Ring mit einem Blickpunkt (Glut 10 bis 16 %); die Schrift steht vor Altkruste.

**Vier Blickpunkte als Inseln im See [S],** bei rund 022, 112, 202, 292, also zwischen den Achteln: In jeder der acht
Drehungen steht genau einer im oberen Band, 22° neben der Mitte (bei rund 15 oder 85 % der Bildbreite), nie mittig.
1. **Glutauge** (gross, 022): die weiteste Öffnung des Sees, rund 8 × 3,5 m, schräg zur Blickrichtung; davor eine
   Insel mit stehendem Basaltbündel (1 bis 2,5 m), dessen Flanken die Glut fangen. Das Bild der Ausgangsansicht.
2. **Schlotinsel** (mittel, 112): ein Hornito von 1,5 m aus aufgetürmten Fladen, im Schlund ein schmaler Glutspalt
   (tropfenförmig, nicht rund), Schwefelkruste, Russfahne als dunkles Tonfeld [P], kein aufragender Rauch. Funken.
3. **Gestürzte Säulen** (mittel, 202): Insel aus liegenden Basaltsäulen wie ein Stapel Stämme, an einer erloschenen
   Fuge, mit Schwefelkruste. Der kühle, stille Blickpunkt; warm ist nur eine ferne Fuge dahinter.
4. **Fugenstern** (klein, 292): Drei Fugen treffen sich zu einem kleinen Fenster (2 × 1 Felder); daneben zwei Blöcke.

**Führungslinie** ist die **Leitfuge,** die breiteste Fuge in Ring 0: eine Glimmfuge in S-Form von der Mutterscholle
zum Glutauge, nach aussen heller. **Die acht Drehungen** (oberes Band): 000 Glutauge rechts, 045 links; 090
Schlotinsel rechts, 135 links; 180 gestürzte Säulen rechts, 225 links; 270 Fugenstern rechts, 315 links.

**Der Sandhang mit Feuernestern läuft rundum** (Entscheid des Nutzers; Vorbild Darvaza) [P]. Von oben sieht ihn das
Handy nicht (er beginnt bei 38 m). Gekippt und flach zeigt jeder Blick einen Ausschnitt von rund 27°: ein Band von
einem Fünftel der Bildhöhe zwischen Brettkante und Rand. Heute gleicht jeder Ausschnitt dem andern (130 Nester
gleichmässig gestreut, der Rand überall gleich). Neu: **ein Material, fünf Bilder.**

| Abschnitt | Rand, flach gesehen | Hang | Feuer |
|---|---|---|---|
| A «Sattel», 335 bis 035 | tiefste Stelle, 0,5 bis 1°; dahinter der Kegel (Achse bei 005) | zwei flache Stufen, dichter Glutdunst | 4 kleine Nester tief am Hang, keines zwischen 000 und 010 unter der Krone: die Pause |
| B «Feuertreppe», 035 bis 125 | höchste Schulter, 3 bis 4°, ein Dünenkamm auf dem Rand | drei kurze, steile Terrassen, versetzt | Hauptgruppe: 12 Nester, 3 grosse, als Schräge von links unten nach rechts oben |
| C «Rinnenhang», 125 bis 200 | 1,5 bis 2,5°, zwei Kerben; dahinter kühle Nachtdünen | eine breite Terrasse, von Rinnen zerschnitten, Schuttfächer am Fuss | 8 Nester tief in den Mündungen der Rinnen |
| D «Feuernische», 200 bis 290 | 2,5 bis 3,5°, Abbruch mit hellen Lehmlagen, Sträucher als Silhouette | eine Rutschnische wie ein Amphitheater, die Terrassen schwingen nach innen | 10 Nester, 2 grosse, als offener Bogen in der Nische |
| E «Stiller Hang», 290 bis 335 | 1 bis 2°, glatte Dünenlinie; darüber der Rauch des Kegels | eine lange, glatte Fläche mit einer niedrigen Stufe, dichter Dunst | 4 kleine Nester, hoch und fern |

- **Abwechslung aus fünf Quellen:** Randlinie (0,5 bis 4°, nie über 20° hinweg waagrecht); Terrassen als Bogenstücke
  von 30 bis 80°, die ansteigen und auslaufen, keine Ringe; Gruppen und Pausen der Feuer; Dunst (am Ufer warm, L 50
  bis 56, dicht in A und E, dünn in B und D; in C ein kühler Schleier über dem oberen Viertel); das Dahinter. Der
  Dunst am Ufer ist Pflicht: So liest sich die weiche Zone des Panoramas hinter den Blöcken als Luft (Lehre S4).
- **Feuer rundum:** 44 Nester (heute 130): 38 in den fünf Gruppen, 6 einzelne als Brücken. In jedem Ausschnitt von
  27° mindestens eines, höchstens 7; keine Lücke über 18°. Drei Grössen nach der Breite des Glutbetts: 5 grosse (3
  bis 3,5 m), 15 mittlere (2 bis 2,5 m), 24 kleine (1,2 bis 1,5 m). Drei Höhen: unten grösser und heller, oben
  kleiner und im Dunst; das höchste 0,5° unter dem Rand.
- **Ein Nest ist gezeichnet, kein Lichtpunkt:** liegendes Glutbett in einer Mulde (2,5 : 1 oder flacher), darüber
  eine bis fünf Flammenzungen, zusammen höchstens so hoch wie das Bett breit, Russfahne hangaufwärts. Dazu der
  **Lichthof auf dem Sand** in drei Tönen, hangaufwärts gestreckt, an der nächsten Abbruchkante hart abgeschnitten.
  Die Höfe zeichnen das Gelände: Terrassen und Rinnen liest man, wo ein Feuer sie anleuchtet, dazwischen liegt
  violette Nacht. Flach fünf Stufen: Brett dunkel, Hangfuss warm, Dunst hell, Hang violett mit Höfen, Rand dunkel.
- **Der Kegel bleibt.** Er geht mit «rundum» auf: Der Sandhang läuft unter ihm durch und hat dort seine Pause, kein
  Feuer steht unter der Krone. Gipfel mit Glutkrone höchstens 5°, Lavaband bis 1°; der Rauch zieht flach nach links
  über E, unter 10° (darüber liegen die Sterne des Spiels). Hochkant flach sieht man ihn nur von rund 345 bis 025.

### 2.6 Bewegung: was leben muss und was stillstehen kann
Heute kostet der See 1,85 ms je Bild, die Hälfte der Bildzeit, und bewegt alles zugleich. Lava lebt aber nicht
davon, dass sich die Kruste bewegt, sondern davon, dass **die Glut nicht stillhält.** Rangfolge nach Wirkung je Kosten:

| Rang | Mittel | Wirkung | Urteil |
|---|---|---|---|
| 1 | **Wandernde Glut [B]:** Die Helligkeit der Fugen atmet langsam und läuft als Welle die Fugen entlang (± 10 bis 15 %, Periode 6 bis 10 s, nie über die L-Grenzen); dabei glimmt ab und zu ein Fugenstück für 2 bis 3 s auf (der Ersatz für die Blasen) | gross: Der See wirkt heiss und flüssig | **ja.** Bewegt ist nur die Glutfläche (höchstens 9 % des Bilds), nie die Kruste |
| 2 | **Funken [B]:** höchstens 50 (heute 1118 Partikel), an Glutauge und Schlot, steigen langsam rund 3 m, bleiben unter dem Brett | mittel; tragen die Geschichte | **ja** |
| 3 | **Flammen der Nester [B]:** Nur die Zungen bewegen sich (Höhe und Neigung ± 20 %, Periode 1,2 bis 2,5 s, jede für sich); Glutbett, Hof und Russ sind gemalt und stehen still | mittel: gekippt und flach lebt der Hang; von oben nicht im Bild | **ja, wenn im Kostenrahmen** (heute 0,05 bis 0,15 ms flach), sonst gemalt |
| 4 | **Fliessen im Glutauge [B]:** helle Schlieren ziehen langsam durch das Fenster | mittel, nur an einer Stelle (höchstens 3 % des Bilds) | **wenn billig;** sonst trägt Rang 1 |
| 5 | Drift der Platten | klein: am Handy beim Rätseln kaum zu sehen | **nein.** Sie zerstört die entworfene Lage der Fugen (Umriss, Kopfzeile, Strahlrichtungen) und kostet das ganze Bild |
| 6 | Blasen, Spritzer, Hitzeflimmern, flackernder Schein der Nester, Funken am Hang, ziehender Rauch | Unruhe, Verwechslung | **nein** |

**Was die Feuer brauchen.** *Bewegt:* eine Liste der 44 Nester (Ort, Grösse, 1, 3 oder 5 Zungen; höchstens 120,
heute 966) statt einer Streuung; Zunge als Fläche in zwei Tönen mit klarer Kante, nicht additiv; das Panorama malt
Bett, Hof und Russ ohne Zungen. *Gemalt:* Zungen als Form in zwei Tönen im Panorama; grosse und mittlere Nester
mindestens 2 m breit (flach rund 10 Texel in `base`), kleine nur als Bett mit Hof. Orte, Grössen, Farben wie bewegt.

**Vergleichsfassung: See ganz gemalt, nur Funken bewegt.** Als Standbild gleich gut (alle Kriterien gelten für das
Standbild) und die billigste Form. Nach einigen Sekunden liest sich reglose Glut aber als bemalter Boden, wie ein
Kirchenfenster: schön, nicht heiss. Urteil: tragfähig als Rückfall, nicht als Ziel; am Poco neben Rang 1 und 2 zeigen.

## 3. Lesbarkeit
### 3.1 Spielsteine und farbige Strahlen vor der Glut (Hauptgefahr, ausdrücklich gelöst)
Die Glut ist hell, warm und satt, also alles, was auch ein Spielstein ist. Sechs Riegel, jeder für sich messbar:

1. **Ort und Helligkeit nach Radius:** keine Glut unter der Brettmitte; bis 15 m nur Glimmen (höchstens L 46); offene
   Glut (L 52 bis 60) nur von 15 bis 18,5 m, von oben mindestens 1,5 Felder vom Umriss und nie unter der Schrift. Wo
   die meisten Strahlen das Brett verlassen (unten und seitlich), liegen nur ruhige Platte und Glimmen.
2. **Form:** Glut ist ein breites, krummes Band mit Ufern; Strahlen sind dünne, gerade Linien gleicher Breite,
   Kristalle kleine regelmässige Körper auf einem Sockel. Keine Fuge läuft in einer der acht Strahlrichtungen oder
   länger als 1,5 Felder gerade; keine Glutform ist rund oder 0,5 bis 1,5 Felder gross.
3. **Abstand zum Strahl:** Kerne heute L 62 (Blau), 70 (Rot), 71 bis 85 (Gelb), 99 (Weiss). Rot und Gelb liegen
   über Glimmen mindestens 24 L, über offener Glut mindestens 10 L höher; Blau trennt sich von der Glut über rund
   150° Farbton und liegt 19 L über der Kruste (L 43).
4. **Farbton:** Glut nur 18 bis 40° (Regel in 2.3). Rot und Gelb gehören den Spielsteinen.
5. **Anteil:** Glut von oben auf 5 bis 9 % der Weltfläche (heute 19 bis 21 %), höchstens 8 Fugenstücke im Bild.
6. **Flach gedreht:** Der Hang zwischen Brettkante und Rand, über den Strahlen vom Brett weg laufen, ist Nachtsand
   (L 18 bis 35) mit Lichthöfen von höchstens L 58 und S 0,5 im Farbton ab 15° (heute L 70 bis 74, S 0,8), nie im
   Rot der Steine. Feuer: Farbton 22 bis 34°, Glutbett höchstens L 60, Zunge höchstens L 72. Ein Nest ist flach 10
   bis 45 CSS-Pixel breit, die mittleren so gross wie ein Kristall: Es unterscheidet sich durch die liegende Form,
   den weichen Hof und den Ort. Keine Raute, kein Punkt, kein Stern, kein Gelb; Lavaband und Krone sind klein.

Schwächste Paare, eigens zu prüfen: blauer Strahl (`#5D66C6`, 235°) und Magenta (`#C24AAE`, 310°) über der Kruste
(L 43, 265°). Sie trennen sich über Kern, Sättigung (0,55 gegen 0,29) und 30 bis 45° Farbton; darum bleibt die
Kruste bei höchstens L 46 und S 0,30. Funken sind 3 CSS-Pixel klein und nie am Brettrand gehäuft.

### 3.2 Brett gegen Welt: dunkles Brett über dem See
Das Brett hebt sich ab, weil **alles, was im Bild an seinem Umriss liegt, heller ist als es selbst:** Randsäulen
L 27 und Feld L 20 bis 29 gegen Kruste L 38 bis 44 und Glimmen L 40 bis 46, neutral gegen violett: **mindestens 10 L
am ganzen Umriss,** auch wo eine Fuge ihn kreuzt (dunkler ist nur ihr Ufer, 1 bis 3 Pixel). Höchstens 3 Fugen kreuzen
ihn je Drehung, dort höchstens 0,3 Felder breit (heute 15 bis 20 Adern). Risse und Tonfelder halten 1 Feld Abstand.
- **Helligkeit:** Der Median der Welt von oben steigt von L 12 auf L 34 bis 42. Nacht bleibt es durch Himmel,
  Altkruste und Hang, nicht weil alles dunkel ist. Brett und Schrift trennen sich auch im Graustufenbild.
- **Formen:** Eine Platte misst von oben mindestens 120 CSS-Pixel, eine Fuge mindestens 8, ein Block mindestens 40.

### 3.3 Kopfzeile
- Von oben liegt hinter der Schrift in jeder Drehung die Altkruste: nach dem Verlauf im Mittel L 10 bis 16 (nicht
  schwarz: Lehre S3), 95 % unter L 26, Spanne höchstens 15 L, keine Glut; Fugen erloschen, höchstens 0,3 Felder breit.
- Flach bleibt der Rand unter 4° und die Glutkrone unter 5°, die Schrift beginnt bei 5,8°: Hinter ihr stehen nur
  Nachthimmel (L 4 bis 16) und Rauch (höchstens L 30). Im Querformat steht die Krone dahinter: hinzunehmen.
- In Zwischensichten zieht der Hang mit seinen Feuern hinter der Schrift durch, wie heute. Dort gilt nach dem
  Verlauf: 95 % unter L 30 (heute 29 bis 34), hinter keinem Buchstaben über L 49; sonst wird die oberste Reihe matter.

## 4. Was bewusst weggelassen wird
- **Das Adernetz:** feines Geäder, Seitenäste, Waben, gerade Fugen, alles aus der Formel. **Drift der Platten,
  Blasen, Spritzer;** die gleichmässige Streuung der Feuernester, ihr flackernder Schein, Funken am Hang.
- **Offene Glut nahe am Brett,** Glut hinter der Schrift, ein Glutsaum am Ufer rundum. **Reines Rot, sattes Gelb,
  hellgelbe Kerne; Schwarz; Grau; Hitzeflimmern, Überstrahlen, ziehender Rauch, Ascheregen, Blitze, Lava am Kegel.**
- **Ein Mond:** Das Licht kommt von der Glut; ein Mond machte den Vulkan zum Wald in anderer Farbe.
- **Einzelne Säulen und alles Sechseckige** ausserhalb der zwei Bündel; Kristalle, Obsidianspitzen, runde Bomben;
  Pflanzen im Krater (die Sträucher am Rand nur als Silhouette); Korn und Rippel im Sand.

## 5. Abnahmekriterien
Geprüft an Spielbildern, Deutsch, `handy` und `poco` hochkant von oben in acht Drehungen, `handy` flach alle 30°,
eine Zwischensicht, `quer` flach. Nummern wie beim Wald (AD 5); «angepasst» heisst: für den Vulkan geändert.

**A. Studio-Niveau (oberstes Kriterium)**
1. **Nebeneinander-Test** (angepasst): Standbild von oben neben Strand, neuem Wald und je einem Bild aus Firewatch,
   Alto's Odyssey und Journey. Fünf Fragen, alle Ja: Entworfener Ort mit Blickpunkt? Drei bis vier Helligkeitsgruppen?
   Warm gegen Kalt? Dieselbe kantige Formensprache an Platten, Inseln, Säulen, Hang und Kegel? Schrift und Brett auf Ruhe?
2. **Gehört zu Strand und Wald, ist aber keiner von beiden** (angepasst): drei Töne je Material, farbige Schatten,
   harte Formkanten, weiche Flächen; eigene Ruhefläche (Violett), eigenes Lichtschema (warm von unten).
3. **Daumennagel-Test** (49 × 109): Brett die klarste Form, ein Blickpunkt und grosse Platten erkennbar, kein Netz.

**B. Farbe und Licht**
4. (angepasst) Von oben: Violett (243 bis 290°) 85 bis 92 %, Glut (S über 0,5, L über 40) 5 bis 9 %, im unteren
   Band höchstens 4 %, im Kopfband 0 %. Flach: mindestens 25 % kühl oder violett (heute 12 bis 17 %, nur der Himmel).
5. Kein Fleck der Welt unter L 10; unter L 12 höchstens 3 % (unter dem Verlauf der Kopfzeile gemessen).
6. (angepasst) Von oben höchstens 8 Fugenstücke; keine Fuge über 1,5 Felder gerade oder innerhalb von 15° einer
   Strahlrichtung; kein Riss länger als ein Achtel der Bildbreite.
7. (angepasst) Jede Insel und jeder Block zeigt drei Flächen (Oberseite kühl, Flanke zur Glut warm, abgewandte
   dunkel), Licht und Schatten mindestens 25 L und 60° auseinander; warme Kanten auf höchstens einem Drittel des Umrisses.
8. (angepasst) Glut nur im Farbton 18 bis 40°; bis 15 m höchstens L 46, sonst höchstens L 60 (Flammenzungen am Hang
   bis 72, Krone des Kegels bis 84); kein Schwarz, kein Grau, kein reines Rot über L 40 mit S über 0,45, kein Gelb
   mit S über 0,4; kein einfarbig orangefarbener Hang; keine waagrechte Dunstkante.

**C. Komposition**
9. Von oben sind mindestens 50 % der Welt ruhig (Fenster 40 CSS-Pixel, Schwankung unter 8 L; heute 1 bis 7 %), im
   unteren Band mindestens 75 %.
10. In jeder der acht Drehungen steht genau ein Blickpunkt im oberen freien Band, nie unter der Kopfzeile, nie so
    angeschnitten, dass eine Fläche über L 50 am Bildrand liegt.
11. (angepasst) Platten in drei Grössen nach Ringen, unregelmässig und länglich, keine Waben; Blöcke in Gruppen mit
    Lücken; Feuernester in fünf ungleichen Gruppen und drei Grössen, keine gleichmässige Streuung.
12. (angepasst) Flach: fünf Stufen im Wechsel. In zwölf Bildern flach im Abstand von 30° sind die fünf Abschnitte
    des Hangs an Rand, Terrassen und Feuergruppe zu unterscheiden; in jedem Bild 1 bis 7 Nester; Rand 0,5 bis 4°,
    Glutkrone höchstens 5°, Rauch unter 10°.

**D. UI**
13. (angepasst) Im Graustufenbild ist der Grund am Umriss auf mindestens 90 % seiner Länge mindestens 10 L heller
    als das Brett, in allen acht Drehungen; höchstens 3 Fugen kreuzen ihn, keine in der Mitte des unteren Rands.
14. Kopfband von oben: Mittel L 10 bis 16, 95 % unter L 26, Spanne höchstens 15 L, Schrift mindestens 7 : 1, keine
    Glut. Flach: hinter der Schrift nur Himmel und Rauch (höchstens L 30). Zwischensicht: 95 % unter L 30, hinter
    keinem Buchstaben eine Stelle über L 49 (Schrift dort mindestens 4,5 : 1).
15. (angepasst, verschärft) Ein roter, ein gelber, ein blauer, ein magentafarbener und der weisse Strahl über den
    Brettrand hinaus sind auf einen Blick lesbar, von oben und flach: Kern mindestens 10 L heller als der Grund
    darunter oder im Farbton mindestens 70° entfernt; ausgenommen einzelne Flammenzungen. Nichts in See und Hang wird
    mit Stein, Kristall oder Strahl verwechselt, auch nicht bewegt (Level 218, 210, 225, 55; je zehn Sekunden Film).
16. Kein sichtbarer Stilbruch zwischen Ebene und Panorama; Fugenufer und Inselkanten höchstens 8 Gerätepixel weich
    (Lehre M1); in der Zwischensicht Dunst hinter der letzten scharfen Reihe.

**E. Kosten (gleichrangig mit A)**
17. **Download:** nicht grösser als heute: `base` höchstens 0,74 MB, `hd` höchstens 3,88 MB.
18. **Grafikspeicher:** nicht über heute (44 MB am Handy, 219 MB mit Streifen).
19. **Kosten je Bild** (angepasst): klar unter heute (See 1,85 ms, Bild 3,7 ms unter Last). Bewegt sind höchstens
    die Glutfläche, 50 Funken (heute 1118 Partikel) und 120 Flammenzungen (heute 966; flach höchstens 0,05 bis
    0,15 ms wie heute, sonst gemalt), nie das ganze Bild. Die Grenze in ms setzt das Technik-Konzept.
20. **Ohne Bewegung bestanden:** A bis D an einem Standbild ohne Funken und wandernde Glut, mit gemalten Flammen.

**F. Am Gerät**
21. Der Nutzer beurteilt am Poco hochkant, zuerst von oben: Zeichenstil «wie die Insel», Glut warm und lebendig
    genug, Brett und Strahlen klar; bewegter See neben der gemalten Vergleichsfassung. Sein Urteil schliesst ab.

## 6. Entschieden und noch offen
**Entschieden** (Nutzer, 1.1.2027): Der Lavasee bleibt; der Sandhang mit Feuernestern bleibt rundum. Daraus und aus
den Empfehlungen bestimmt: Kruste in Schieferviolett, wenige breite Fugen, ums Brett nur Glimmen; bewegt sind nur
wandernde Glut, Funken und (im Kostenrahmen) die Flammen; Vulkankegel über dem Sattel; die Brettflanke heller (heute
`#1A120E`, L 6, nach etwa `#221A33`, L 11) als eigener, rücknehmbarer Schritt nach der Endfassung. Verworfen:
Ascheplatte unter dem Brett (Fassung 1); Hang in drei Akten mit Basaltorgel und Felswand (Fassung 2).

**Noch offen, am Poco zu entscheiden:**
1. **See bewegt oder still:** wandernde Glut neben dem ganz gemalten See. Lebendig genug, und was kostet es an Akku?
2. **Feuer am Hang bewegt oder gemalt,** falls die Technik beides im Kostenrahmen liefert.
3. **Helligkeit von Kruste und Glimmen ums Brett:** Die Zielwerte haben ± 5 L Spielraum; ob die Nacht dunkel genug
   und die Glut warm genug wirkt, zeigt erst das Display.
