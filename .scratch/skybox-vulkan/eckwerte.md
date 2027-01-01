# Skybox Vulkan: Eckwerte der Art Direction

**Fassung 3: Lavasee und Sandhang rundum bleiben (Entscheide des Nutzers, 1.1.2027).** [P] Panorama, [S] Spiel-Ebene
unbewegt, [B] bewegt. Radien am Boden auf −9 m; Winkel über dem Horizont, flach am Handy hochkant. 1 Feld = 1,2 m.

**Leitsatz:** Glutnacht im Krater: Lavasee aus grossen, ruhigen Krustenplatten, Glut in wenigen breiten Fugen; rundum
der Sandhang mit Feuernestern, über seinem Sattel der Vulkankegel. **Warm von unten, kühl von oben** (`light.dir`).

## 1. Palette
| Rolle | Ton | L | Farbton |
|---|---|---|---|
| Kruste Ring 0 (Ruhefläche) | Schieferviolett, S höchstens 0,30 | 38 bis 44 | 255 bis 285° |
| Kruste Ring 1 / Ring 2 | Indigo-Schiefer / Nachtindigo | 28 bis 36 / 16 bis 24 | 250 bis 265° |
| Fugenufer (gezeichnete Kante), Schatten | Aubergine | 10 bis 18 | 255 bis 300° |
| Glimmen (bis 15 m) | Rostglut `#A2582A`, S 0,7 | **40 bis 46** | 18 bis 30° |
| Glut (15 bis 18,5 m); Glutbett der Nester; ihre Zungen | Bernstein-Orange `#D47A36`, kein reines Rot, kein Gelb; Zunge `#F0A050`, klein | **52 bis 60**; Zunge höchstens 72 | 20 bis 40°; Feuer am Hang 22 bis 34° |
| Nachtsand; Lichthof der Nester aussen / innen | `#5C4368`, oben `#33254D`; `#8F6450` / `#AE8264`, S höchstens 0,5 | 18 bis 35; 46 / höchstens 58 | 255 bis 285°; ab 15° |
| Brett (unverändert) | Basalt, neutral; überall mindestens 10 L dunkler als der Grund am Umriss | 20 bis 29 | 25° |

## 2. Der See (Platten entworfen, nicht aus einer Formel)
| Ring | Radius | Platten | Fugen | Glut |
|---|---|---|---|---|
| Mutterscholle | 0 bis 4,5 m (bis 7 m) | eine geschlossene Platte unter der Brettmitte | keine | keine |
| 0 | bis 15 m | 5 bis 6 Platten, je 5 bis 8 Felder gross | 0,3 bis 0,6 Felder breit, höchstens 3 im unteren Band | Glimmen, höchstens L 46; unteres Band höchstens 4 % Glutfläche |
| 1 | 15 bis 18,5 m | 2,5 bis 5 Felder | 0,6 bis 1,2 Felder, öffnen sich zu Fenstern bis 3 Felder | offen, L 52 bis 60; oberes Band 10 bis 16 % Glutfläche |
| 2 (von oben hinter der Kopfzeile) | 18,5 bis 30 m | Altkruste, ab 6 Felder | höchstens 0,3 Felder, dunkel | erloschen, höchstens L 30; am Ufer (30 bis 38 m) gebrochener Glutsaum nur unter den Gruppen B und D, höchstens L 50 |

- **Welt von oben gesamt:** Glut (S über 0,5, L über 40) **5 bis 9 %** (heute 19 bis 21 %); höchstens 8 Fugenstücke im
  Bild (heute ein Netz); ruhige Fenster mindestens 50 %, im unteren Band mindestens 75 % (heute 1 bis 7 %).
- **Fuge = Band mit gezeichneten Ufern** [S], nie Linie: Breite schwankt ums Doppelte, gekrümmt, nie über 1,5 Felder
  gerade, mindestens 15° neben Gitter und Diagonale des Bretts (Strahlrichtungen). Ufer 1 bis 3 Pixel scharf.
- **Platten:** unregelmässig, länglich (1,3 bis 2 : 1), keine Waben; weiche Tonfelder, wenige Risse. Nichts unter L 10.
- **Am Brettumriss** (von oben): höchstens 3 Fugen kreuzen ihn je Drehung, dort höchstens 0,3 Felder breit und
  L 46. Glut über L 50 mindestens 1,5 Felder vom Umriss (darum erst ab 15 m). Grund am Umriss immer L 38 bis 46.
- **Nichts Rundes in Feldgrösse** (keine Blasen, keine Spritzer). **Farbton der Glut nur 18 bis 40°** (roter Strahl
  4°, gelber Kristall 49°); Strahlkern mindestens 10 L heller als die Glut darunter oder 70° daneben (Blau).
- **Vier Blickpunkte bei 022, 112, 202, 292** als Inseln im Ring 1 [S]: Glutauge (Fenster rund 8 × 3,5 m, stehendes
  Basaltbündel), Schlotinsel (Hornito), gestürzte Säulen (kühl), Fugenstern. Leitfuge in S-Form zum Glutauge.

## 3. Der Sandhang rundum [P]: ein Material, fünf Bilder (von oben am Handy nicht im Bild)
| Abschnitt | Rand | Hang | Feuer |
|---|---|---|---|
| A «Sattel», 335 bis 035 | tiefste Stelle, 0,5 bis 1°; dahinter der Kegel (Achse 005, Krone höchstens 5°) | zwei flache Stufen, dichter Glutdunst | 4 kleine Nester, tief, keines zwischen 000 und 010 |
| B «Feuertreppe», 035 bis 125 | höchste Schulter, 3 bis 4°, Dünenkamm | drei kurze, steile Terrassen, versetzt | 12 Nester, 3 grosse, als Schräge nach rechts oben |
| C «Rinnenhang», 125 bis 200 | 1,5 bis 2,5°, zwei Kerben; dahinter kühle Nachtdünen | eine breite Terrasse, Rinnen, Schuttfächer | 8 Nester tief in den Mündungen der Rinnen |
| D «Feuernische», 200 bis 290 | 2,5 bis 3,5°, Abbruch mit hellen Lehmlagen, Sträucher | Rutschnische wie ein Amphitheater | 10 Nester, 2 grosse, als offener Bogen |
| E «Stiller Hang», 290 bis 335 | 1 bis 2°, glatte Dünenlinie; darüber der Rauch des Kegels (unter 10°) | lange, glatte Fläche, eine Stufe, dichter Dunst | 4 kleine Nester, hoch und fern |

**44 Nester** (heute 130): 38 in den Gruppen, 6 als Brücken; je Ausschnitt von 27° mindestens 1, höchstens 7, keine
Lücke über 18°. Glutbett 5 × 3 bis 3,5 m, 15 × 2 bis 2,5 m, 24 × 1,2 bis 1,5 m; das höchste 0,5° unter dem Rand
(flach steht hinter der Schrift nur Himmel). **Ein Nest** = liegendes Glutbett (2,5 : 1), 1 bis 5 Zungen, Russfahne,
**Lichthof auf dem Sand** in drei Tönen, an der Abbruchkante hart beschnitten. Terrassen als Bogenstücke, keine Ringe.

## 4. Bewegung, nach Wirkung je Kosten (Kruste steht still; das Standbild ohne Bewegung muss die Abnahme bestehen)
1. **Wandernde Glut [B]:** Die Helligkeit der Fugen atmet und läuft als Welle die Fugen entlang (± 10 bis 15 %,
   Periode 6 bis 10 s, nie über die L-Grenzen). Bewegt ist nur die Glutfläche (höchstens 9 % des Bilds).
2. **Funken [B]:** höchstens 50, an Glutauge und Schlot, bleiben unter dem Brett; keine am Hang.
3. **Flammen der Nester [B], wenn im Kostenrahmen, sonst gemalt:** nur die Zungen (höchstens 120, heute 966; ± 20 %,
   Periode 1,2 bis 2,5 s), als Liste (Ort, Grösse, 1, 3 oder 5 Zungen), zwei Töne, nicht additiv; Bett, Hof, Russ gemalt.
4. **Fliessen im Glutauge [B]** nur wenn billig. **Nein:** Drift der Platten, Blasen, Spritzer, Flimmern, Flackerschein.
