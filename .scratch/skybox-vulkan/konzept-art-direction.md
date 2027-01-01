# Skybox Vulkan: Konzept Art Direction

Stand 1.1.2027. Zweite Welt des Vorhabens «Skyboxen im Zeichenstil der Strandinsel». Gegenstück:
`konzept-szene-technik.md` (Bau und Kosten). Dieses Papier legt fest, wie der Vulkan aussehen soll und woran man
misst, ob er gelungen ist. Die Stilanalyse des Strands steht in `.scratch/skybox-wald/konzept-art-direction.md`,
Abschnitt 1, und gilt hier unverändert; die Lehren aus den Prüfungen 01 und 02 des Waldes sind eingearbeitet.

## 0. Massstab und Spielregeln
**Zwei gleichrangige Vorgaben des Nutzers:** (1) Die Welt soll aussehen, «als wäre sie von einem der renommiertesten
Gamestudios der Welt»: Ein Standbild vom Handy hält neben Strand und neuem Wald stand und neben Referenzen wie
Firewatch (Schichten in Orange und Violett), Alto's Odyssey (Silhouetten bei Nacht) und Journey. (2) Rechenleistung,
Grösse und Akkuverbrauch dürfen nicht wachsen; der Vulkan darf am Handy nicht teurer werden als heute.

**Kennzeichnung:** **[P]** gemalt im Panorama (kostet nichts je Bild, nur Download). **[S]** Spiel-Ebene, unbewegt
(Kulisse aus einem gemalten Netz, Brett): Geometrie je Bild. **[B]** bewegt im Spiel: Akku je Bild, nur wo es die
Welt trägt und immer mit einer Fassung ohne Bewegung.

**Massgebliche Ansicht:** Handy hochkant (393 × 873), Ausgangsansicht steil von oben. Was die Kamera dort vom Boden
sieht (Sichtfeld 44°, Neigung 0,46 rad, Abstand 28 m, Boden auf −9 m wie der See heute; sonst neu eichen):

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
Eigene Spielbilder (GPU, Deutsch, 1081 × 2401): `vk_oben_000` bis `_315`, `vk_flach_000` bis `_270`; Level im Vulkan
mit vollem Brett: `vk_saiph_oben` (Nr. 225, «Ausbruch»), `vk_orion_oben` (218), `vk_mizar_oben` (210),
`vk_kirschrot_oben` (38), gekippt `vk_saiph_mitte`, `vk_orion_mitte`, flach `vk_fackellauf_flach` (55). Neben Strand und
Wald: `V\uebersicht_oben.png`, `V\uebersicht_flach.png`, `V\uebersicht_level.png`, `V\uebersicht_level2.png`, `V\daumen.png`.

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

1. **Die Welt ist ein Netz.** Von oben füllt ein Geflecht leuchtender Adern das ganze Bild. Es ist lauter als das
   Brett und besteht aus Linien: der Form, in der das Spiel seine Strahlen zeichnet. 15 bis 20 Adern kreuzen den
   oberen und unteren Brettrand. Im Daumennagel (`V\daumen.png`) bleibt vom Bild ein Maschendraht.
2. **Glut im Farbton der Spielsteine.** Adern (22°, L 49) und roter Strahl (4°, L 50) sind gleich hell und 18°
   auseinander. Die Blasen des Sees (rund, ein Feld gross, L 76, 39°) sehen aus wie gelbe Kristalle und tauchen
   zufällig neben dem Brett auf. Flach läuft der gelbe Strahl über einen Hang, der 13 L dunkler und 14° daneben ist.
3. **Eine einzige Farbe.** 90 bis 94 % warm, 0 % kühl; Hang im Licht und im Schatten im selben Farbton. Kein Warm
   gegen Kalt. Am Strand liegen zwischen Licht und Schatten 60° und mehr.
4. **Schwarz und grell, nichts dazwischen.** Fast die Hälfte der Fläche liegt unter L 12 (ein Handy im Freien
   zeigt dort nichts), ein Fünftel ist Glut, Mitteltöne fehlen. Der Himmel über dem Rand ist schwarz (L 2 bis 4).
5. **Keine Ruhe, nirgends.** 1 bis 7 % ruhige Fenster. Hinter der Schrift liegen Adern von der Breite der
   Buchstaben (Spanne 26 bis 29 L, erlaubt 15); in der Zwischensicht steht der Titel vor Flammen (`vk_orion_mitte`).
6. **Kein Ort, kein Blickpunkt.** Jede Drehung zeigt dasselbe. Die Adern kommen aus einer Formel, die Blöcke im See
   sind schwarze Klötze mit sechseckigem Umriss (`vk_saiph_mitte`), der Hang ist rundum gleich hoch und gleichmässig
   mit Flammen bestreut. Die Welt heisst «Der Vulkan», zu sehen ist eine Grube.
7. **Kein Zeichenstil.** Der Hang ist am Handy ein unscharfes Orange ohne Flächen und Kanten, die Flammen sind
   kleine Symbole. Neben der Strandinsel wirkt das wie ein anderes Spiel.
8. **Teuer für das, was es zeigt.** Der bewegte See (`lavaPool`: Platten, Drift, Blasen, Spritzer, 300 Funken)
   füllt am Handy von oben das ganze Bild, dazu bewegte Flammen (`fireNests`). Die Bewegung trägt die Unruhe.

Gut und zu behalten: das **Basaltbrett** (vom Nutzer gewählt) als ruhige, neutrale Fläche, auf der sich alle
Strahlen einwandfrei lesen; die Idee «Krater, in dem Feuer brennt»; die Funken als Träger der Geschichte.

## 2. Zielbild
### 2.1 Leitsatz und Stimmung
**Glutnacht im Krater. Das Brett schwebt über einer ruhigen, erkalteten Ascheplatte im Sternenlicht. Die Glut ist
kein Teppich mehr, sondern sitzt als wenige gezeichnete Lavafenster im Ring dahinter. Der dunkle Kraterhang rahmt;
geradeaus steht über dem Rand der Vulkankegel mit Glutkrone unter dem Kleinen Wagen.**

Die Geschichte gibt vor: «ein Krater, in dem Feuer brennt», «der Krater faucht, und Funken tragen das Licht hinauf
zu den Planeten», der vierte Stern des Wagens. Also Nacht mit Sternen. Die Stimmung ist still und warm wie ein Feuer
in grosser Nacht, kein Inferno: Es ist ein Rätselspiel, man bleibt lange.

**Eigene Stimmung neben Wald und Strand:** Der Wald hat kühles Licht von oben und Warmes als kleinen Akzent. Der
Vulkan dreht das um: **warmes Licht von der Seite, kühles von oben.** Weil man von oben vor allem Oberseiten sieht,
ist die Welt in der Ausgangsansicht kühl, violett und ruhig; flach gedreht sieht man die Flanken, und sie wird warm.
Jede Welt hat ihre eigene Ruhefläche: Strand Türkis (175°), Wald Blaugrün (190°), Vulkan Schieferviolett (265°).

### 2.2 Licht
- **Glutlicht [P]** (Hauptlicht des gemalten Bilds): tief, Höhe 5 bis 15°, aus der Richtung der Hauptglut (Azimut
  000 bis 030), Farbe um 1,0 / 0,50 / 0,20. Alle Formen haben ihre warme Flanke auf derselben Seite. Es ist gemalt,
  keine Lampe: Schlagschatten von der Glut gibt es keine, also auch keine Schattenstreifen.
- **Sternenlicht [P]:** kühl, von oben, Richtung wie das heutige `light.dir` (das Hauptlicht des Spiels bleibt), Farbe
  um 0,55 / 0,60 / 1,0, schwach und flächig. Es gibt allen Oberseiten den Ton Schieferviolett.
- **Fülllicht:** kräftig, violett. Kein Fleck der Welt unter L 10, unter L 12 höchstens 3 % (heute 41 bis 55 %).
- **Drei Flächen je Form, harte Kanten:** Oberseite kühl, Flanke zur Glut warm, abgewandte Flanke Aubergine: die
  Regel «drei Töne, Sprung im Farbton» der Strandinsel, hier mit über 100° zwischen Licht und Schatten.
- **Vier Wertgruppen von oben:** Rahmen L 10 bis 24; Brett und Blöcke L 20 bis 36; Ruhefläche L 40 bis 46; Lichter
  (Glut L 55 bis 62, Strahlen) auf höchstens 7 % der Fläche. Nichts aus der Welt überstrahlt (wie `spitze` am Strand).

### 2.3 Palette (Zielwerte im Spielbild)
| Material | Licht | Mittel | Schatten | Kante, Akzent |
|---|---|---|---|---|
| Ascheplatte, Ring 0 [P] | Widerschein nahe der Glut `#8E6A78` (L 49, 337°, S 0,25) | `#6F5F86` (L 43, 265°, S 0,29) | Mulden, Schlagschatten `#4A3F66` (L 29) | Fuge `#2F2748` (L 18), kurz |
| Erkaltete Fliesszunge [P], Rand [S] | | `#5E5C88` (L 41, 243°): gleich hell wie die Platte, blauer | | Randlinie `#4A3F66` (L 29) |
| Schollen, Blöcke, Basaltsäulen nah [S] | Flanke zur Glut `#A8705A` (L 53, 17°, S 0,46) | Oberseite `#55507A` (L 36, 247°) | abgewandt `#2A2145` (L 16, 255°) | Fuge `#1D1636` (L 10); Glutkante `#C98258` (L 61), nur zur Glut |
| Schlackengürtel, Ring 2 [P] | `#4A3F66` (L 29) | `#3D3358` (L 24, 256°) | `#2A2145` (L 16) | Fuge `#1D1636` |
| Lava in den Fenstern [S] [P] | Kern `#D47A36` (L 60, 26°, S 0,75) | `#C9682B` (L 55, 23°) | abkühlender Rand `#7E3440` (L 32, 350°) | Uferlinie `#24162E` (L 10); Krusteninsel `#4A2C50` (L 23) |
| Schwefelkruste (Blickpunkt 2, 3) [P] [S] | `#959B62` (L 62, 66°, S 0,37) | | | höchstens 1 % der Fläche |
| Kraterhang, Ring 3 [P] | zur Glut `#A8705A`; Sand am Feuerhang `#B98A6A` (L 61, 24°) | `#6C4763` (L 35, 315°) | `#33254D` (L 18, 261°) | Glutdunst `#A87B66` (L 56, 19°, S 0,39) |
| Feuernester fern [P] | `#F0A050` (L 72, 30°), wenige Pixel | Hof `#9C5A4E` (L 46) | | nur flach zu sehen |
| Kegel [P] | Lavaband `#F0A050`, Krone `#FFC878` (L 84, 36°) | Sternenseite `#4E4A82` (L 34, 244°) | Nachtseite `#33295A` (L 20) | |
| Rauch [P] | von unten `#C47E5E` (L 59, 19°) | Körper `#5E3A62` (L 30, 294°) | `#2B2048` (L 16) | |
| Himmel [P] | Horizont bei der Glut `#5A2E58` (L 26, 303°) | Horizont sonst `#2A2150` (L 16, 251°), 30° hoch `#1A1540` (L 10) | Zenit `#0E0C26` (L 4) | Nachtdünen hinter dem Rand `#3E4A86` (L 33, 230°) |
| Funken [B] | Kern `#FFB45E` (L 79, 32°, S 0,63) | Hof `#C9682B` | | rund 3 CSS-Pixel |
| Brett [S], unverändert | Feld aussen `#4A433E` (L 29) | Feld Mitte `#362F2B` (L 20), Randsäulen `#443F3C` (L 27) | Flanke `#1A120E` (L 6) | Lichtwelle wie heute |

- **Farbton als Rangordnung:** Das Brett ist das einzig Neutrale (S unter 0,2). Die Welt ist violett (243 bis 290°),
  ihr Licht Terrakotta (15 bis 30°, S höchstens 0,5), die Glut Bernstein-Orange (20 bis 40°, S ab 0,7).
- **Die Glut hat ein Fenster im Farbkreis:** 20 bis 40°, zwischen dem Rot (4°) und dem Gelb (49°) der Spielsteine.
  **Reines Rot** (340 bis 15°) kommt in der Welt über L 40 nur mit Sättigung unter 0,35 vor, **Gelb** (45 bis 65°)
  nur als blasse Schwefelkruste (S unter 0,4).
- **Flächenanteile von oben:** Violett 85 bis 93 %, Glut 0,3 bis 7 % je nach Drehung, Terrakotta und Widerschein 2
  bis 6 %, Schwefel höchstens 1 %. In jeder Drehung ist Warmes auf mindestens 1 % zu sehen.
- **Sättigung:** Schatten bleiben satt (Indigo, Aubergine), die Ruhefläche ist gedämpft (S höchstens 0,30), satt
  ist allein die Glut. Grau und Schwarz kommen in der Welt nicht vor.

### 2.4 Formensprache
- **Ein Baukasten wie am Strand:** Blöcke aus 5 bis 9 ebenen Flächen, ein Ton je Fläche, harte Kanten, Gruppen in
  gross, mittel, klein (1 : 0,5 : 0,2), die sich berühren und einen gemeinsamen Umriss bilden.
- **Gestreckter Grundriss:** Schollen und Blöcke sind länglich (mindestens 1,6 : 1) und unregelmässig. Nichts sieht
  von oben aus wie ein Spielstein oder Kristall: keine Kreise, keine regelmässigen Vielecke von 0,5 bis 1,5 Feldern.
- **Basaltsäulen als Leitmotiv [S] [P]:** Das Brett besteht aus Säulen; die Welt antwortet an genau drei Stellen:
  stehendes Bündel am Glutauge, gestürztes Bündel (Blickpunkt 3), Basaltorgel in der Kraterwand. Immer Bündel von 5
  bis 12, ab 3 Feldern gross, nie einzeln, nie nahe am Brett.
- **Lava ist Fläche mit gezeichnetem Ufer [S]:** längliche Fenster (mindestens 2 : 1, mindestens 10 CSS-Pixel
  breit) mit dunkler Uferlinie und abkühlendem Rand, darin höchstens drei grosse Krusteninseln. Nie Linie, Netz oder
  Kreis. Die Uferkante ist 1 bis 3 Pixel scharf, kommt also aus der Kulisse, nicht aus dem Panorama.
- **Risse sind dunkel:** einzelne kurze, spitz auslaufende Striche in Gruppen von zwei bis drei (wie an den
  Strandfelsen), höchstens ein Achtel der Bildbreite lang, nie ein Netz.
- **Ascheplatte [P]:** grosse Tonfelder in zwei bis drei Stufen mit klaren Rändern (flache Platten, Aschewehen
  im Windschatten der Schollen), kein Rauschen (`rauschen` höchstens 0,008). Im Panorama nur grosse, weiche Formen;
  alles Scharfe (Ränder der Fliesszunge, Schollen, Ufer) aus der Kulisse.
- **Kraterhang und Kegel [P]:** «der Fels vom Strand, tausendmal grösser»: zwei bis drei Terrassen mit
  Abbruchkanten, je 5 bis 9 lesbare Ebenen in zwei Tönen, harte Grate. Der Kegel asymmetrisch, eine Schulter tiefer,
  das Lavaband in zwei, drei Stücken. Rauch als geformte Wolke in drei Tönen wie die Wolken am Strand.

### 2.5 Komposition in Ringen und für alle Drehungen
| Ring | Boden | Was dort ist | Ton |
|---|---|---|---|
| 0 Ascheplatte | 0 bis 11 m | fast leer: zwei bis vier flache Schollen, wenige Fugen, die Fliesszunge. Keine Glut, nichts Rundes, nichts über L 50 | L 40 bis 46, ruhig |
| 1 Blickpunkte | 12 bis 18 m | vier Blickpunkte bei rund 022, 112, 202, 292; dazwischen bei 067, 157, 247, 337 je ein leises Nebenmotiv ohne Glut (Scholle mit Aschewehe) | mittel, Glut als Akzent |
| 2 Schlackengürtel | 18,5 bis 30 m | raue, dunkle Jungkruste, grosse Blöcke in Gruppen. Keine Glut, keine Flammen, nichts über L 30 | L 16 bis 24 |
| 3 Hang | ab 30 m | Glutdunst am Hangfuss, Terrassen, Abbruchkante, Rand | im Wechsel dunkel und warm |
| 4 Ferne, Himmel | | Kegel, Rauch, Nachtwüste, Sterne | dunkel, Krone hell |

Die Blickpunkte liegen bewusst **zwischen** den Achteln: In jeder der acht Drehungen steht genau einer im oberen
freien Band, 22° neben der Mitte (bei rund 15 oder 85 % der Bildbreite), auf der anderen Seite ein Nebenmotiv. Das
Bild ist in jeder Drehung asymmetrisch und nie leer. Von oben ergibt sich eine **Vignette aus der Welt:** unten und
um das Brett die helle Platte, oben ein Band mit einem Blickpunkt, dahinter der dunkle Gürtel unter der Schrift.

**Die vier Blickpunkte [S] mit Widerschein [P]:**
1. **Glutauge** (gross, 022): ein Lavafenster von rund 9 × 4 m, schräg zur Blickrichtung, mit zwei Krusteninseln;
   am Ufer zur Brettseite ein stehendes Bündel Basaltsäulen (1 bis 2,5 m), deren Flanken die Glut fangen. Der
   Zufluss kommt als dunkle, verkrustete Rinne aus dem Gürtel, ohne Glut. Das ist das Bild der Ausgangsansicht.
2. **Schlot** (mittel, 112): ein Hornito von 1,5 m aus aufgetürmten Fladen, im Schlund ein schmaler Glutspalt
   (tropfenförmig, nicht rund), Schwefelkruste am Fuss, eine Russfahne als dunkles Tonfeld auf der Platte [P]. Kein
   aufragender Rauch (im Panorama läge er schräg am Boden). Hier steigen die Funken.
3. **Gestürzte Säulen** (mittel, 202): ein Bündel liegender Basaltsäulen wie ein Stapel Stämme, halb in Asche, mit
   Schwefelkruste. Ohne Glut: der kühle, stille Blickpunkt. Warm sind nur die Flanken zur Hauptglut.
4. **Glutspalte** (klein, 292): drei linsenförmige Glutflächen in einer Reihe, zusammen 5 m lang, jede 0,8 bis
   1,2 m breit, dazwischen Kruste; daneben zwei Blöcke.

**Führungslinie:** Eine erkaltete Fliesszunge mit Stricklava-Bögen läuft in S-Form vom Glutauge unter dem Brett
durch und unten aus dem Bild (Gegenstück zum Wildpfad): gleich hell wie die Platte, blauer, mit gezeichnetem Rand
[S]. In jeder Drehung ist ein Stück mit beiden Rändern zu sehen oder keines; am Brettrand schaut sie nie als Lappen
hervor (Lehre M1 aus Prüfung 02).

**Die acht Drehungen von oben** (oberes Band; das untere zeigt immer nur Platte, in 000 und 180 mit der Zunge):
000 Glutauge rechts mit Säulenbündel. 045 Glutauge links. 090 Schlot rechts mit Russfahne und Funken. 135 Schlot
links mit Schwefelkruste. 180 gestürzte Säulen rechts, warme Flanken zur Kamera. 225 gestürzte Säulen links.
270 Glutspalte rechts mit zwei Blöcken. 315 Glutspalte links. In 180 und 225 tragen Flanken und Widerschein das Warme.

**Gekippt (Zwischensicht):** Hinter dem Blickpunkt folgt der dunkle Gürtel mit Blockgruppen als Silhouette, dahinter
ein Band Glutdunst am Hangfuss (L 50 bis 56). Der Dunst ist Pflicht: Er lässt die weiche Zone des Panoramas hinter
den scharfen Blöcken als Luft lesen (Lehre S4) und hebt die Blöcke als Umriss ab.

**Flach gedreht** zählt man fünf Stufen im Wechsel: Brett und nahe Blöcke (dunkel), Platte mit Widerschein unter dem
Brett (hell), erste Terrasse (dunkel, mit warmer Kante), Glutdunst (hell), obere Wand mit Abbruchkante (mittel), dann
der Rand als dunkle Linie vor dem Himmel. **Rundum drei Akte:**
- **000 bis 040, der Vulkan:** Der Rand senkt sich zu einer Scharte (höchstens 1° hoch). Dahinter steht der Kegel,
  Gipfel mit Glutkrone bei höchstens 5°, Lavaband darunter bis 1° (am Handy unter der Schrift sichtbar). Der Rauch
  zieht flach nach links weg und bleibt unter 10° (darüber zeichnet das Spiel die Sterne, und zwar vor ihn). Im
  Level sieht das Handy keine Sterne (sie beginnen bei 14°); der Kleine Wagen zählt im Menü und beim Aufstieg.
- **um 120, die Basaltorgel:** hohe, dunkle Wand aus Säulen, oben kühl im Sternenlicht, ohne Feuer. Die Pause.
- **um 240, der Feuerhang:** Terrassen aus Sand und Lehm mit Feuernestern (das Vorbild Darvaza) als zwei, drei
  Gruppen kleiner Lichter, ungleich gross. Um 180 bis 200 ist der Rand am tiefsten: ein Streifen kühler Nachtwüste
  mit Dünen unter Sternen, der Gruss an die Welt davor.

### 2.6 Bewegtes und Leuchtendes
| Mittel | Heute | Urteil | Ohne Bewegung |
|---|---|---|---|
| See `lavaPool` (Platten, Drift, Blasen, Spritzer) | [B], bildfüllend | **entfällt.** Platte gemalt [P], Formen als Kulisse [S]. Grösste Ersparnis und grösster Gewinn an Ruhe | ist die Grundfassung |
| Glut in den Fenstern | | gemalt [S] [P], **in der Grundfassung ohne Atmen.** Ein runder, weicher Schein je Nest (ginge ohne Code) verstösst gegen «nichts Rundes». Atmen nur genau in der Form der Glutfläche (Option `pulse` des Technik-Konzepts, ± 6 %, Periode 6 bis 9 s) [B], erst nach Ansicht an Spielbildern und mit Ja des Nutzers | gemalte Glut |
| Funken | [B], 300, dazu Spritzer und Nestfunken | bleiben als Träger der Geschichte, **höchstens 50** [B], an Schlot und Glutauge gebunden, steigen langsam rund 3 m und bleiben unter der Höhe des Bretts, nie näher als 1,5 Felder am Umriss | gemalte Funkenpunkte am Schlot |
| Flammen `fireNests` | [B] | entfallen als Ebene; Feuernester als gemalte Lichter im Feuerhang [P] | schon unbewegt |
| Rauch, Glutdunst | | nur gemalt [P]. Kein Hitzeflimmern, kein ziehender Rauch, Pinsel am Handy aus wie im Wald (E10) | |

Grundsatz: Das Standbild ohne jede Bewegung besteht die Abnahme. Bewegung ist Zugabe. Reihenfolge nach Wirkung:
See weg und Ascheplatte; Licht und Palette; Kulisse mit Blickpunkten; Hang und Dunst; Kegel, Himmel, Funken.

## 3. Lesbarkeit
### 3.1 Spielsteine und farbige Strahlen vor der Glut (Hauptgefahr, ausdrücklich gelöst)
Die Glut ist hell, warm und satt, also alles, was auch ein Spielstein ist. Sechs Riegel, jeder für sich messbar:

1. **Ort:** Keine Glut näher als 12 m an der Brettmitte. Von oben heisst das: nur im oberen freien Band, mindestens
   1,5 Felder (65 CSS-Pixel) vom Umriss, nie im unteren Band, nie unter der Schrift. Das untere Band und die Ränder
   neben dem Brett, wo die meisten Strahlen das Brett verlassen, sind reine Ascheplatte.
2. **Form:** Glut ist grosse, längliche Fläche mit Ufer; Strahlen sind dünne, gerade Linien gleicher Breite,
   Kristalle kleine regelmässige Körper auf einem Sockel. Keine Linie der Welt (hell oder dunkel) ist länger als
   ein Viertel der Bildbreite, keine Glutform ist rund oder 0,5 bis 1,5 Felder gross. Die Blasen entfallen.
3. **Helligkeit:** Glut von oben höchstens L 62 (Kern `#D47A36`). Die Kerne der Strahlen messen heute L 62 (Blau),
   70 (Rot), 71 bis 85 (Gelb), 99 (Weiss). Wo ein Strahl ein Lavafenster kreuzt, ist sein Kern mindestens 10 L
   heller als die Glut; über der Ascheplatte (L 43) sind es 19 L und mehr.
4. **Farbton:** Glut nur 20 bis 40° (Regel in 2.3). Rot und Gelb gehören den Spielsteinen.
5. **Anteil:** Glut von oben auf höchstens 7 % der Weltfläche (heute 19 bis 21 %), je Drehung ein Blickpunkt.
6. **Flach gedreht:** Die Zone, über die Strahlen vom Brett weg laufen (Hang zwischen Brettkante und Horizont), hat
   im Licht höchstens L 56 und S 0,5 (heute L 70 bis 74, S 0,8). Feuernester und Lavaband (L 72 bis 84) sind klein
   und liegen am Feuerhang und über dem Horizont.

Schwächste Paare, eigens zu prüfen: blauer Strahl (`#5D66C6`, L 47, 235°) und Magenta (`#C24AAE`, L 51, 310°) über
der violetten Platte (L 43, 265°). Sie trennen sich über den hellen Kern, die Sättigung (0,55 gegen 0,29) und 30 bis
45° Farbton. Darum bleibt die Platte bei höchstens L 46 und S 0,30 und im Farbton zwischen Blau und Magenta.
Funken sind kleiner als ein Fünftel eines Kristalls (3 CSS-Pixel), bernsteinfarben und nie am Brettrand gehäuft.

### 3.2 Brett gegen Welt
Dieselbe Logik wie im Wald: dunkles Brett auf heller Ruhefläche. Randsäulen L 27 und Feld L 20 bis 29 gegen Platte
L 40 bis 46: **mindestens 12 L am ganzen Umriss,** dazu neutral gegen violett. Neben dem Umriss ist der Boden
entweder Platte (ab L 40) oder klar dunkel (unter L 16), nie dazwischen (Lehre M3); Schollen und Fugen halten 1,5
Felder Abstand, die Fliesszunge ist so hell wie die Platte. Heute ist der Umriss zwar kontrastreich, wird aber von
15 bis 20 Adern zerschnitten. Das Brett bleibt unverändert; seine warme Lichtwelle passt zur Welt.

### 3.3 Kopfzeile
- Von oben liegt hinter der Schrift in jeder Drehung der Schlackengürtel: im Kopfband nach dem Verlauf im Mittel
  L 10 bis 16 (nicht schwarz: Lehre S3), 95 % unter L 26, Spanne höchstens 15 L, keine Glut, keine Kante in der
  Grösse der Buchstaben. Blockgruppen verschmelzen dort zu Massen; Glutkanten gibt es im Gürtel keine.
- Gekippt steht die Schrift vor Gürtel und dunkler Wand; der Glutdunst bleibt unter der Kopfzeile.
- Flach steht sie vor dem Nachthimmel (L 4 bis 16); die Glutkrone endet bei 5°, Rauch darüber höchstens L 30.
  Kontrast überall mindestens 7 : 1. Im Querformat steht die Krone hinter der Kopfzeile: hinzunehmen.

### 3.4 Was am Handy zählt
- **Helligkeit:** Der Median der Welt von oben steigt von L 12 auf L 38 bis 44. Nacht bleibt es durch Himmel,
  Gürtel und Hang, nicht weil alles dunkel ist. Brett und Schrift trennen sich auch im Graustufenbild.
- **Formen:** Eine Scholle misst von oben mindestens 40 CSS-Pixel, eine Fläche mindestens 6. Kulisse und Panorama
  haben dieselben drei Töne und dieselbe warme Seite.
- **Übergang der Welten:** Nach der Wüste (warmer Tag) wirkt der Vulkan als violette Nacht mit Glut, vor den
  Planeten als letzter Ort auf der Erde: Der Himmel darüber ist schon fast das All.

## 4. Was bewusst weggelassen wird
- **Der Lavasee unter dem Brett,** Adernetz, Platten, Drift, Blasen, Spritzer: Ursache von Unruhe, Verwechslung und
  Kosten zugleich. Ebenso **bewegte Flammen** und die gleichmässige Streuung der Feuernester.
- **Glut nahe am Brett,** hinter der Schrift, als Linie; kein Glutsaum am Ufer rundum.
- **Reines Rot und sattes Gelb** in der Welt, Schwarz, Grau. **Hitzeflimmern, Überstrahlen, ziehender Rauch,
  Ascheregen, Blitze im Rauch, fliessende Lava am Kegel.**
- **Ein Mond:** Das Licht kommt von der Glut; ein Mond machte den Vulkan zum Wald in anderer Farbe.
- **Einzelne Säulen und alles Sechseckige** ausserhalb der drei Bündel; Kristalle, Obsidianspitzen, runde Bomben;
  Pflanzen im Krater (die Sträucher am Rand höchstens als Silhouette vor der Nachtwüste).

## 5. Abnahmekriterien
Geprüft an Spielbildern, Deutsch, `handy` und `poco` hochkant von oben in acht Drehungen, `handy` flach in vier
Richtungen, eine Zwischensicht, `quer` flach. Nummern wie beim Wald (AD 5); «angepasst» heisst: für den Vulkan geändert.

**A. Studio-Niveau (oberstes Kriterium)**
1. **Nebeneinander-Test** (angepasst): Standbild von oben neben Strand, neuem Wald und je einem Bild aus Firewatch,
   Alto's Odyssey und Journey. Fünf Fragen, alle Ja: Entworfener Ort mit Blickpunkt? Drei bis vier Helligkeitsgruppen?
   Warm gegen Kalt? Dieselbe kantige Formensprache an Blöcken, Säulen, Hang und Kegel? Schrift und Brett auf Ruhe?
2. **Gehört zu Strand und Wald, ist aber keiner von beiden** (angepasst): drei Töne je Material, farbige Schatten,
   harte Formkanten, weiche Flächen; eigene Ruhefläche (Violett), eigenes Lichtschema (warm von der Seite).
3. **Daumennagel-Test** (49 × 109): Brett die klarste Form, ein Blickpunkt erkennbar, kein Netz, keine Streifen.

**B. Farbe und Licht**
4. (angepasst) Von oben: Violett (243 bis 290°) 85 bis 93 %, Warmes (15 bis 40°) 1 bis 12 %, davon Glut (S über
   0,5, L über 40) 0,3 bis 7 %. Flach: mindestens 25 % kühl oder violett (heute 12 bis 17 %, nur der schwarze Himmel).
5. Kein Fleck der Welt unter L 10; unter L 12 höchstens 3 % (unter dem Verlauf der Kopfzeile gemessen).
6. Keine Linie der Welt, hell oder dunkel, länger als ein Viertel der Bildbreite; keine Fuge länger als ein Achtel.
7. (angepasst) Jeder nahe Block zeigt drei Flächen: Oberseite kühl, Flanke zur Glut warm, abgewandte dunkel; Licht
   und Schatten mindestens 25 L und 60° Farbton auseinander; warme Kanten nur zur Glut (Lehre S1).
8. (angepasst) Kein Schwarz, kein Grau; kein reines Rot über L 40 mit S über 0,35, kein Gelb mit S über 0,4; kein
   einfarbig orangefarbener Hang; keine waagrechte Dunstkante (Dunst in Bänken).

**C. Komposition**
9. Von oben sind mindestens 55 % der Welt ruhig (Fenster 40 CSS-Pixel, Schwankung unter 8 L; heute 1 bis 7 %), im
   unteren Band mindestens 75 %.
10. In jeder der acht Drehungen steht genau ein Blickpunkt im oberen freien Band (dazu höchstens ein Nebenmotiv),
    nie unter der Kopfzeile, nie so angeschnitten, dass eine Fläche über L 50 am Bildrand liegt.
11. (angepasst) Blöcke und Schollen in Gruppen mit Lücken, drei Grössen, gestreckter Grundriss; kein Raster, keine
    gleichmässige Streuung von Feuern.
12. (angepasst) Flach: fünf Stufen im Wechsel; Kegel mit ebenen Flächen und Glutkrone zwischen 1° und 5°; drei
    unterscheidbare Akte rundum; das Feld des Kleinen Wagens frei von Rauch, Sterne sichtbar.

**D. UI**
13. Im Graustufenbild mindestens 10 L zwischen Brett und Welt auf 90 % des Umrisses, in allen acht Drehungen; keine
    helle oder dunkle Form kreuzt den Umriss (heute 15 bis 20 Adern).
14. Kopfband von oben: Mittel L 10 bis 16, 95 % unter L 26, Spanne höchstens 15 L, Schrift mindestens 7 : 1, keine
    Glut; ebenso gekippt und flach.
15. (angepasst, verschärft) Ein roter, ein gelber, ein blauer, ein magentafarbener und der weisse Strahl über den
    Brettrand hinaus sind auf einen Blick lesbar, von oben und flach: Kern mindestens 10 L heller als jeder Grund
    der Welt darunter, auch über einem Lavafenster. Keine Glut näher als 1,5 Felder am Umriss. Nichts in der Welt
    wird mit Spielstein, Kristall oder Strahl verwechselt (Probe: Level 218, 210, 225, 55).
16. Kein sichtbarer Stilbruch zwischen Kulisse und Panorama; Ufer, Zungenrand und Schollenkanten höchstens 8
    Gerätepixel weich (Lehre M1); in der Zwischensicht Dunst hinter der letzten scharfen Reihe.

**E. Kosten (gleichrangig mit A)**
17. **Download:** nicht grösser als heute: `base` höchstens 0,74 MB (heute die kleinste aller Welten), `hd`
    höchstens 3,88 MB. Das Technik-Konzept hält beides für erreichbar (Ziele 0,70 und 3,4 MB).
18. **Grafikspeicher:** nicht über heute (44 MB am Handy, 219 MB mit Streifen).
19. **Kosten je Bild** (angepasst): klar unter heute. Keine bildfüllende bewegte oder durchsichtige Ebene (heute
    der See), höchstens 50 Partikel (heute 1118), Zeichenaufrufe nicht über heute; Bildzeit nach dem
    Technik-Konzept höchstens 2,1 ms hochkant (heute 3,7 ms unter Last).
20. **Ohne Bewegung bestanden:** A bis D an einem Standbild ohne Funken und ohne Atmen der Glut.

**F. Am Gerät**
21. Der Nutzer beurteilt am Poco hochkant, zuerst von oben: Zeichenstil «wie die Insel», Glut warm genug, Brett
    und Strahlen klar. Sein Urteil schliesst die Abnahme ab.

## 6. Offene Geschmacksfragen für den Nutzer
1. **Ascheplatte statt Lavasee unter dem Brett?** Grösste sichtbare Änderung. Empfehlung: ja. Sie bringt Ruhe,
   lesbare Strahlen und die tieferen Kosten. Die Alternative (See bleibt, aber als geschlossene dunkle Kruste mit
   wenigen breiten Glutflächen) hielte das Bild dunkel und das Brett schwach abgehoben.
2. **Der Sandtrichter nach Darvaza (Wunsch vom 11.11.2026) wird eine von drei Seiten.** Empfehlung: Krater mit
   Feuerhang, Basaltorgel und Blick auf den Kegel; die Feuernester gemalt, in Gruppen statt überall.
3. **Ein Vulkankegel am Horizont,** grösser als echt, mit Glutkrone und Rauch? Empfehlung: ja; die Welt heisst
   «Der Vulkan», heute sieht man keinen.
4. **Grundton Schieferviolett** für die Ruhefläche? Empfehlung: ja. Wärmer (Mauve, Altrosa) wäre gefälliger, rückt
   aber an den roten Strahl; neutrales Anthrazit läge zu nah am Brett.
5. **Wie viel Glut und wie viel Leben?** Empfehlung: zurückhaltend. Ein Blickpunkt je Drehung, Glut auf höchstens
   7 %, Funken ja (höchstens 50), Atmen der Glut zuerst nicht. Ob das «lebendig genug» ist, entscheidet der Nutzer
   am Gerät; erst dann kommt das Atmen in der Form der Glutfläche dazu.
6. **Brettflanke eine Spur heller und violett** (heute `#1A120E`, L 6, nach etwa `#221A33`, L 11), damit sie flach
   gedreht kein schwarzer Balken ist: eigener kleiner Schritt nach der Endfassung, nur Daten. Empfehlung: ja.
