# Vulkan-Skybox neu: Szene und Technik

Bauplan für den Umsetzer. Stand 1.1.2027, zweite Welt des Vorhabens «Skyboxen im Zeichenstil der Strandinsel».
Vorlage und Nachschlagewerk ist `.scratch/skybox-wald/konzept-szene-technik.md` (im Folgenden **Wald-ST**): Pipeline,
Ebenentypen, Aufrufe ohne MCP, Blender 5.3.1 und Rohdaten stehen dort und werden hier nicht wiederholt. Das Aussehen
legt die Art Direction fest (`eckwerte.md` und `konzept-art-direction.md`, Stand 21:46, im Folgenden **AD**).

Zwei Vorgaben des Nutzers stehen gleichrangig über allem:

1. «das wichtigste bei diesem umbau ist, dass die skybox danach professionell aussieht als wäre sie von einem der
   renomiertesten gamestudios der welt»
2. «es insegsamt aber doch auch arauf geachtet werden, dass die bneötigte rechnenleitunst und die grösse der skybox
   nicht zu gross wird. Das spiel sollte am schluss auch möglichst effizient und mit möglichst tiefen akkuverbrauch
   gespielt werde könne»

Was gemessen ist, steht als Zahl da. Was geschätzt oder ungeprüft ist, ist so bezeichnet. Bildzeiten dieser
Untersuchung sind **unter Last gemessen** (Blender renderte daneben auf allen Kernen) und nur ein Hinweis.

## Kurzfassung

- **Der Vulkan ist heute die teuerste gemessene Welt:** 3,7 ms je Bild am Handy-Format (Wald neu 2,0, Strand 2,7).
  Die Hälfte davon (1,85 ms) kostet eine einzige Ebene: der bewegte Lavasee `lavaPool`, der von oben **100 % des
  Bilds** deckt, durchsichtig über dem Panorama, mit dem schwersten Shader des Spiels.
- **Neubau** als Stil `krater` (`tools/blender/szenen/krater/`), die alte Szene bleibt bis zur Abnahme baubar und
  packbar. Die Skybox behält die `id` `volcano`.
- **Ebenen neu:** ein gemaltes Netz «Kulisse» (`paintedInstances`, ein Modell, ein Zeichenaufruf, keine Textur) für
  alles Scharfe bis 30 m, dazu höchstens 50 Funken. `lavaPool`, die Lava am Fels, `bakedMesh` samt Textur, 966
  bewegte Flammen und ihr Schein entfallen. Ohne Funken hat die Welt keine bewegte Ebene.
- **Spielcode:** keine Änderung unter `src/` nötig. Zwei kleine Optionen liegen bereit: `fireNests` ohne leere
  Netze (6 Zeilen, spart 2 Zeichenaufrufe) und `pulse` (20 Zeilen), falls der Nutzer ein Atmen der Glut will.
- **Kosten:** Bildzeit höchstens 2,1 ms (heute 3,7), Zeichenaufrufe 72 statt 75, Partikel 48 statt 1118, keine
  bildfüllende durchsichtige Ebene mehr, `base` höchstens wie heute (0,74 MB), Grafikspeicher 43 statt 44 MB.
- **Zeit:** rund 6 bis 8 Stunden Arbeit des Umsetzers, davon 3 bis 4 Stunden Blender. Es darf nur ein Blender laufen:
  Skripte lassen sich neben dem Wald schreiben, Renderläufe müssen warten.
- **Art Direction** (Kapitel 7): Boden, Ringe, Sterne, Rauch, Atmen und Glutlicht sind entschieden und
  nachgeführt. Offen bleibt: Steigende Funken gibt es nur im Ebenentyp `fireNests`, den die AD streichen will.

## 1. Bestandsaufnahme

### 1.1 Szene in Blender (`tools/blender/szenen/volcano/szene.py`, 1155 Zeilen)

| Baustein | Wo | Befund |
| --- | --- | --- |
| Muster | `:34` bis `:45` `S = _strand()` | schon die Pipeline des Strands: gerendert, dann gemalt, `himmel: None` |
| Stil | `stile.py:89` bis `:103` | `saettigung 1.5`, Schatten fast schwarz `(0.006, 0.007, 0.018)`, `pinsel 0.14` (feine Striche für Kies), `jpeg 82`, `textur 0.82` |
| Trichter | `funnel_mesh()` `:319`, `SEG = 2048`, Zeilen alle 0,1 m | rund 750 000 Ecken (gerechnet), Sand mit Korn, Rippeln, Rissen als Shader (`mat_funnel()` `:363`) |
| Streugut | `block_points()` `:525`, `gravel_points()` `:592`, `build_shrubs()` `:626` | 7 830 Lehmbrocken, 40 000 Kiesel, 420 Sträucher: Kleinteiliges, das am Handy zu Brei wird |
| Lavasee | `lake_mesh()` `:827`, `mat_lake()` `:840` | unter dem See des Spiels nur dunkle Kruste (`:863`), Risse erst ab 26 m |
| Flammen | `build_flames()` `:720`, 966 Flammen in 130 Nestern | für die Kamera unsichtbar (`:757`), nur ihr Licht |
| Licht | `lights()` `:953` | 156 Lampen: Sonne «Oben» (`hauptlicht`, kühl, schwach), Fläche «Glut See», 24 Punktlampen am Ufer, 130 an den Nestern |
| Himmel | `sky_group()` `:908` | fast schwarz, Sterne zeichnet das Spiel ab 14° (`skybox.json:7`) |
| Felsbrocken fürs Spiel | `build_rim_rocks()` `:782`, `bake_rim_rocks()` `:1051` | 13 Brocken, Licht mit 512 Abtastwerten gebacken, Bild 1024² und 512² |
| Export | `export()` `:1144` | `ebenen.json`: `rocks` (819 Ecken, 718 Dreiecke), `fires` (966 Flammen, 130 Nester) |

Der Stil ist also nicht das Problem des Verfahrens, sondern der Bildidee: realistisch kleinteilig statt kantige
Farbfelder, ein Licht (Glut) statt warm gegen kühl, und am Handy trägt das Panorama nichts zum Hauptbild bei.

### 1.2 Ebenen im Spiel (`skybox.json:15` bis `:35`, Code `src/seite/himmel/skybox.js`)

| Ebene | Code | Was gezeichnet wird | Kosten am Handy |
| --- | --- | --- | --- |
| `bakedMesh` (Felsbrocken) | `:1165` | 819 Ecken, Textur 512² (Desktop 1024²) | 1 Aufruf, 1,4 MB Grafikspeicher, 65 KB in `base`. Wirkt neben Scharfem weich (Befund F1 im Wald) |
| `lavaPool`, Scheibe | `:1435`, Shader `:1463` bis `:1570` | Scheibe mit Radius 39,3 m (160 Dreiecke), `transparent`, ohne Tiefe. Je Pixel: zwei Voronoi-Felder (`cells()` `:1474`, je 34 Zellen mit Sinus-Zufall), zweimal `fbm3`, fünf `noise`, Karte der Felsen, Schleife über 12 Blasen | **1,85 ms je Bild**, 1 Aufruf. Bildfüllend und durchsichtig |
| `lavaPool`, Lava am Fels (`lavaShore`) | `:1723` | die 819 Ecken der Felsen ein zweites Mal, durchsichtig, mit Rauschen je Pixel; dazu beim Laden eine Abstandskarte 512² (`rockOutline()` `:1652`) | 1 Aufruf, 1 MB Grafikspeicher (nicht im Register gezählt) |
| `lavaPool`, Spritzer und Funken | `:1599` | 468 Punkte, additiv | 1 Aufruf |
| `fireNests`, Flammen | `:1794`, Shader `:1838` | 966 Flächen zur Kamera (3 864 Ecken), je Pixel `fbm3`, `noise`, drei Zungen | 1 Aufruf; von oben ausserhalb des Bilds, flach 0,05 bis 0,15 ms |
| `fireNests`, Schein | `:1895` | 130 weiche Flecken, additiv, flackern | 1 Aufruf |
| `fireNests`, Funken | `:1936` | 650 Punkte, additiv | 1 Aufruf |

Zusätzliche Renderpässe: keine (kein Pinsel im Register, keine Spiegelung nach ADR 0010). Instanzen: keine. Alle
sieben Netze haben `frustumCulled = false`: Sie gehen in jedem Bild an die Grafikkarte, auch ausserhalb des Bilds.

### 1.3 Was das Handy heute zeigt

Spielbilder in `tests/output/`: `kosten-volcano-hoch.png` (von oben), `vulkan-ist-mitte.png`, `vulkan-ist-flach.png`.

- **Von oben (Hauptbild): 100 % des Hintergrunds ist der See des Spiels.** Die Kamera steht 34 m über der Lava, der
  voll deckende Teil der Scheibe (26,5 m) füllt das Bild ganz. Das gemalte Panorama wird bildfüllend gezeichnet und
  dann ganz überdeckt.
- Halb geneigt: 79 % See, dahinter die Felsbrocken und die Böschung aus `full.jpg`, beide weich.
- Flach: 48 % See, Böschung mit Flammen, darüber fast schwarzer Himmel. Sterne erst ab 14°, das Handy sieht im
  Level hochkant höchstens 12° hoch (unter der Kopfzeile 6°): **Im Level zeigt das Handy heute keinen Stern.**

### 1.4 Ruhe-Bildrate (ADR 0009)

Die bewegten Teile des Vulkans stören die Ruhe-Bildrate nicht: `frameRate.bewegt()` (`src/seite/leistung.js:475`)
fragt nur Eingabe, Führung, Lichtwelle und `sceneLoop.pending()`. Die Ebenen laufen über `uTime` und gelten nach
ADR 0009 als Ruhe; die Schleife bleibt wegen `ambient()` (`src/seite/szene.js:186`) wach und zeichnet im ruhenden
Level 30 Bilder je Sekunde (im Code gelesen, nicht gemessen). Jedes dieser Bilder kostet aber den vollen See: Der
Gewinn des Umbaus liegt in der Zeit je Bild, nicht in der Zahl der Bilder.

## 2. Ist-Kosten (gemessen am 1.1.2027)

Dateien und Register (`ls -l backgrounds/volcano`, `backgrounds/skies.js`):

| | Vulkan heute | Anteile |
| --- | --- | --- |
| `base.2752cfc0.js` (jedes Gerät, vorab gespeichert) | 736 898 Bytes | `full` 502 167, `depth` 132 098, `rocks` 64 944 (davon Bild 47 111), `fires` 37 478 |
| `hd.2752cfc0.js` (nur Desktop) | 3 875 088 Bytes | drei Streifen zu 1,24 bis 1,26 MB, `rocks_hd` 124 683 |
| Grafikspeicher `base`, `hd` | 44 MB, 219 MB | Grenze 64 und zusammen 300 MB |
| vorab gespeichert, alle Welten | 3 869 462 von 4 500 000 Bytes | Wald 1 208 250 (Vorabfassung), Strand 1 924 314, Vulkan 736 898 |

Im Spiel, Handy (Puffer 786 × 1746 hochkant, 1688 × 780 quer, Pixelverhältnis 2), Chrome auf der Intel Arc 140T,
Level läuft. Skript `kosten-vulkan.js` im Scratchpad: zuerst dieselben Schritte wie `tests/himmel-kosten.js`, danach
die Anteile der Ebenen in drei Neigungen. Je ein Lauf, allein (ohne `LEISE_ART`).

| | hochkant | quer |
| --- | --- | --- |
| Zeichenaufrufe ganzes Bild | 75 | 75 |
| davon Ebenen des Vulkans | 7 | 7 |
| Instanzen, Modelle | 0, 0 | 0, 0 |
| Dreiecke ganzes Bild | 300 084 | 300 084 |
| davon Ebenen: Dreiecke, Ecken | 3 788, 6 184 | gleich (nichts wird ausgesondert) |
| Partikel (Punkte der Ebenen) | 1 118 | 1 118 |
| Texturen, Geometrien (`renderer.info`) | 22, 50 | 22, 50 |
| bildfüllende durchsichtige Ebenen | 1 (See: 100 % des Bilds) | 1 (100 %, voll deckend 89 %) |
| zusätzliche Renderpässe | 0 | 0 |
| **Zeit je Bild, von oben** (unter Last) | 3,68 / 3,71 / 3,67 ms | 3,35 / 3,50 / 3,40 ms |
| ohne See und Lava am Fels | 1,83 ms | 2,03 ms |
| ohne alle Ebenen des Vulkans | 1,82 ms | 2,00 ms |
| Zeit halb geneigt, flach | 3,41 ms, 3,27 ms | 2,93 ms, 2,80 ms |
| flach ohne See, ohne Feuer | 2,06 ms, 3,14 ms | 2,28 ms, 2,77 ms |

- Der See kostet hochkant 1,85 ms und quer 1,4 ms, also **50 % und 42 % der Bildzeit**. Feuer und Funken liegen
  zusammen bei 0,05 bis 0,15 ms.
- Ohne die Ebenen liegt der Vulkan bei 1,82 ms, gleich wie Wald und Strand ohne Ebenen (1,82 bis 1,90 ms in
  `skybox-wald/messwerte.md`). Die Last hat die Zeiten also kaum verschoben; gültig werden sie trotzdem erst durch
  die Basis des Umsetzers (Etappe 0). Zum Vergleich: Wald neu 1,98 ms und 78 Aufrufe, Strand 2,66 bis 2,75 ms und
  82. Der Vulkan ist rund 35 % teurer als der Strand.
- Auf der Kachel-GPU des Handys wiegt eine bildfüllende durchsichtige Ebene mit langem Shader schwerer als auf
  dieser Karte (ADR 0010). Am Poco nicht gemessen.

## 3. Bauplan

### 3.1 Neubau, nicht Umbau

**Neubau** `tools/blender/szenen/krater/szene.py` mit dem Stil `krater` in `stile.py`. Gründe:

1. Fast alles Sichtbare wird ersetzt. Die AD verlangt eine ruhige Ascheplatte, vier Blickpunkte, Terrassen, Wand,
   Scharte und Kegel. Von der alten Szene passt nur das Gerüst (Ringkoordinaten, Kameras, Format von `fire_model()`).
   Trichter mit Korn, 47 830 Brocken und Kiesel, 156 Lampen und das Backen der Felsen sind das Gegenteil des Ziels.
2. Die alte Fassung bleibt vergleichbar und in einer Minute wieder packbar: `volcano.blend`, `sky/volcano/`,
   `out/volcano/`, `szenen/volcano/szene.py` bleiben bis zur Abnahme; zurück über `"daten": "sky/volcano"`.
3. `id` und Stil dürfen verschieden heissen: `pack.mjs` liest `szenen/<id>/skybox.json` und daraus den Ordner
   `daten` (`pack.mjs:35`). Es bleibt `szenen/volcano/skybox.json` mit `"daten": "sky/krater"`; gebaut wird
   `krater.blend`, gerendert nach `out/krater/`. Nach der Abnahme (eigener Commit) alte Szene, Stil `volcano` und
   Rohdaten löschen (`out/volcano` 510 MB, `volcano.blend` 55 MB).

### 3.2 Bühne, Ringe am Kamerakegel geeicht

Koordinaten wie überall: Blender (x, y, z) = Spiel (x, −z, y), Brett im Ursprung, `PANO_CENTER = (0, 0, 3)`.
Azimut 000 der AD ist die Ausgangsansicht: Spiel −z, Blender +y.

**Die Platte bleibt auf −9 m** (`BODEN = -9.0`, heute `LAVA_Z`). Die AD hat ihre Ringe auf diese Höhe gerechnet.
Meine Rechnung aus der Kamera der Ausgangsansicht (`src/seite/kamera.js`: Blickpunkt 0,35 m vor der Mitte, Abstand
28 m, 0,46 rad von der Senkrechten, Sichtfeld 44°) bestätigt sie, in Blickrichtung hinter dem Brett:

| Bildband hochkant, von oben | Boden bei −9 m | zum Vergleich −13 m (Wald) |
| --- | --- | --- |
| Kopfzeile, 0 bis 15 % der Höhe | 18,1 bis 25,6 m | 21,7 bis 30,1 m |
| oberes freies Band, 15 bis 31 % | 11,2 bis 18,1 m | 14,0 bis 21,7 m |
| unteres Band, 69 bis 100 %, auf der Seite der Kamera | 1,9 bis 10,2 m | 0,7 bis 9,9 m |
| halbe Breite des Bilds am Boden (unten bis Kopfzeile) | 6 bis 8 m | 6,5 bis 9 m |

Die Ring-Masse des Walds (14, 22, 30 m) gelten hier also **nicht**; wer Prüfwerte aus dem Wald übernimmt, rechnet
sie um. Ein Blickpunkt bei Azimut 022 und 15 m Abstand liegt 5,6 m seitlich und 13,9 m tief: im freien Band.

| Ring (AD) | Radius | Inhalt | Wer zeichnet |
| --- | --- | --- | --- |
| 0 Ascheplatte | bis 11 m | ruhige Kruste, Schollen, dunkle Fugen, Fliesszunge | Grundton Panorama, Kanten Kulisse |
| 1 Bühne | 12 bis 18 m | vier Blickpunkte bei 022, 112, 202, 292; Glut frühestens ab 12 m | Kulisse, Glutschein Panorama |
| 2 Schlackengürtel | 18,5 bis 30 m | dunkle Jungkruste, grosse Blöcke in Gruppen | Blöcke über 1 m Kulisse, Rest Panorama |
| 3 Hang | ab 30 m | zwei bis drei Terrassen, Dunstbänke, Feuernester als Lichter | Panorama |
| 4 Ferne | | Rand, Wand, Kegel, Himmel, Rauch | Panorama |

**Kamerakegel (harte Regel, als Funktion in `szene.py`; der Export prüft sie und bricht bei Verstoss ab):**

- Alles, was ragt (Blöcke, Säulen, Schlot): bis r 38 m Oberkante höchstens −1,5 m, weiter aussen höchstens
  −1,5 + 0,35 × (r − 38) m (`top_max(r)` aus `szenen/forest/szene.py:78`, abschreiben). Über der Platte bleiben damit
  7,5 m Höhe.
- Gelände: bis 40 m höchstens −6 m, danach höchstens −6 + 0,30 × (r − 40) m. Das deckt auch die Würfel-Level, bei
  denen die Kamera am Handy bis 64 m hinausgeht (Kommentar `szenen/volcano/szene.py:53`): bei 64 m höchstens +1,2 m.
- **Sterne:** Sie liegen 70 m um die Kamera (`sterne.js:304`), das Netz des Panoramas verdeckt sie nur, wo es näher
  liegt. Was von irgendeiner Kameralage weiter als 70 m entfernt ist, muss von dort unter `sky.starsFrom` (14°)
  bleiben. Wand und Rand darum höchstens +15 m über dem Brett (aus jeder Kamera unter 12,1°) und mindestens 70 m von
  der Mitte (von dort unter 9,7°, also unter der Oberkante der Streifen bei 10°; `streifen` bleibt, kein
  Grafikspeicher dazu). Ferne Formen (Kegel, Rauch) unter 10°.
- Fusspunkt: im Umkreis von 6 m um (0, 0) nur der ruhige Grundton (Equirect staucht dort).

### 3.3 Was Blender malt und was das Spiel zeichnet

Grundsatz wie im Wald: ins Panorama, was geht. Als Ebene nur, was am Handy scharf sein muss, vom Mittelpunkt aus
schräg läge oder sich bewegt.

| Inhalt | Panorama | Ebene | Begründung und Kosten |
| --- | --- | --- | --- |
| Grundton der Ascheplatte, weiche Tonfelder, alle Schatten, **Glutschein um die Fenster** | ja | nein | Schein ist von Natur weich: Die Schwäche des Panoramas am Handy (4,8 Pixel je Texel) ist hier richtig |
| Ufer der Lavafenster, Glutfläche, Fugen, Ränder von Schollen und Fliesszunge | weich darunter | **Kulisse** | die AD verlangt 1 bis 3 Pixel Kante; flache Formen mit gemalten Farben je Ecke wie Pfad und Ufer im Wald (`wege()`, `szenen/forest/szene.py:341`) |
| Basaltsäulen, Schlot, Blöcke über 1 m bis 30 m | nur ihr Schatten; am Schlot die Russfahne | **Kulisse** | ragen auf, lägen im Panorama schräg |
| Schutt und Blöcke unter 1 m, alles ab 30 m | ja | nein | liegt flach auf dem Tiefennetz |
| Terrassen, Dunstbänke, Wand mit Basaltorgel, Rand, Kegel, Himmel, Rauch | ja | nein | fern, Parallaxe klein |
| Flammen der Feuernester | ja, als kleine gemalte Lichter | nein | AD: gemalt. Heute 966 bewegte Flächen |
| Funken an Schlot und Glutauge | nein | `fireNests` (nur `embers`) | bewegen sich, höchstens 50 (3.6) |
| Lavasee, Lava am Fels, Blasen, Spritzer | | entfällt | heute die halbe Bildzeit |
| Pinsel über der Kulisse | | aus, auf jedem Gerät | die Kulisse besteht schon aus Farbfeldern; im Wald verwischte der Pinsel die Felskanten |

### 3.4 Die Kulisse: ein Netz, ein Zeichenaufruf

Ein Modell mit einer Instanz in `paintedInstances`, gepackt als allgemeines Netz (`S.pack_model`), Massstab 8
(Ecken eines Modells reichen bis ± 4 Einheiten, also ± 32 m, Auflösung 1 mm). Eigene Ecken je Fläche: Die harte
Kante ist der Stil.

| Teil | Anzahl | Bauart | Ecken (geschätzt) |
| --- | --- | --- | --- |
| Ring 0 und Nebenmotive: Fugen, Schollen, Fliesszunge (im Umkreis von 6 m auch ihre Fläche) | 10 Fugen, 8 Schollen, 1 Zunge | `Kulisse.strich`, `form`, `band` | 450 |
| Blickpunkt 1, Glutauge 9 × 4 m: Glut, zwei Krusteninseln, Ufer, dunkle Zuflussrinne | 1 | Glutfläche in zwei Ringen (Kern, Rand), Uferband | 200 |
| Blickpunkt 1: stehendes Bündel Basaltsäulen (1 bis 2,5 m) | 12 | sechsseitiges Prisma, Deckel und vier sichtbare Seiten | 360 |
| Blickpunkt 2: Schlot (Hornito 1,5 m), Glutspalt, Schwefelkruste | 1 | Fladen als Kegelstümpfe, 8 Seiten; Kruste als eigene Fläche | 120 |
| Blickpunkt 3: gestürztes Bündel, Schwefelkruste | 8 | Prismen liegend, Kruste als eigene Fläche (Muster `mooskappe`) | 300 |
| Blickpunkt 4: Glutspalte aus drei Linsen, zwei Blöcke | 1 | drei Glutflächen mit Ufer, 2 Blöcke | 200 |
| Blöcke in Ring 1 bei den Blickpunkten | 7 | `block()` mit Kantenlicht zur Glut (`_fasen`) | 370 |
| Blöcke im Schlackengürtel (Ring 2), im Dunkeln | 36 | `block()` ohne Kantenlicht | 1 300 |
| **Summe** | | | **rund 3 300 Ecken, 2 300 Dreiecke** |

Grenze: höchstens 5 000 Ecken und 3 500 Dreiecke (Kulisse des Walds: 12 925 Ecken; Ebenen des Vulkans heute: 6 184
Ecken und 1 118 Punkte). Das Netz geht immer ganz an die Grafikkarte; der Shader rechnet je Ecke, nicht je Pixel.

**Gemalt statt beleuchtet** (Muster `szenen/forest/kulisse.py`, Klasse `Kulisse`): Jede Fläche bekommt einen Ton
aus der Palette der AD, gewählt nach ihrer Lage. Die Regel «drei Flächen je Form» der AD ist genau diese Auswahl
mit zwei Richtungen statt einer:

- Normale nach oben (z über 0,6): Oberseite, kühl (Sternenlicht).
- sonst zur Glut gewandt: Terrakotta. «Zur Glut» heisst: zur Richtung 000, verstärkt zum nächsten Lavafenster
  (Funktion `glut(x, y)`: Richtung und Stärke aus den Fenstern und der fernen Hauptglut).
- sonst: Aubergine. Fugen und Füsse dunkler (`Kulisse.offen`), nie unter L 10.

Im Spiel kommen diese Farben ohne Lichtrechnung an: `light.sh` = [[1, 1, 1], 0 …], `sun`, `emit`, `gloss` = 0. Dann
ist die Farbe der Ecke der Szenenwert, und das Spiel malt ihn mit `light.paint` wie `anime.grade` (`skybox.js:1108`
bis `:1113`). Eine Lichtsonde und `self_light` braucht der Vulkan nicht. `prims: []` muss im Modell stehen (Lehre
aus dem Wald, `unpackModel` `skybox.js:763`), `self8` kann wegfallen (das Spiel füllt dann 1 ein; mit `sun` = 0
wirkungslos; spart 4 von 13 Bytes je Ecke; im Spiel nicht geprüft). Flache Formen liegen leicht über der Platte,
damit das grobe Tiefennetz sie nicht durchstösst (Hub wie bei `wege()` im Wald).

### 3.5 Licht und Material im Panorama

- **Eine Lampe:** Sonne «Sternenlicht» mit `ob['hauptlicht'] = True`, Richtung wie heute
  (`TOP = (-0.45, 0.52, 0.72)`), Farbe um (0,55 / 0,60 / 1,0), Winkel 8°. `light.dir` im Register und das Licht auf
  dem Brett bleiben damit, wie sie sind. Sie wirft die einzigen echten Schatten: kurz, direkt unter den Formen.
- **Das Glutlicht der AD (tief, aus 000 bis 030) ist gemalt, keine Lampe.** Eine Lampe in 5 bis 15° Höhe würfe
  Schatten von der vier- bis elffachen Höhe der Blöcke quer über die Ascheplatte und risse die Vorgabe «Schwankung
  unter 8 L». Darum als Knotengruppe `glut_group` im Material: Anteil nach Normale und nach `glut(x, y)`, Muster
  `mondschein()` (`szenen/forest/szene.py:525`). Braucht der ferne Hang mehr Relief: zweite Sonne, nur auf die Ferne.
- **Glutflächen leuchten nur für die Kamera** (`Is Camera Ray` wie der Himmel, `szene.py:945`): Als Lichtquelle
  rauschten sie bei 64 Abtastwerten. Ihr Schein auf dem Boden ist ein gemalter Verlauf.
- **Fülllicht:** Emission im Material (violett), Muster `GRUND`, `FUELLUNG` im Wald. Kein Fleck unter L 10.
- **Dunstbänke:** Höhenanteil in der Luftperspektive (Muster `luft_group()`, `szenen/forest/ferne.py:170`).
- **Rauch:** gezeichnete, deckende Formen (`S.cloud_mesh`, `S.cloud_lobes` als Fläche mit gemaltem Material), unten
  altrosa. Keine Volumen: Die kosteten im alten Vulkan Stunden (`stile.py:99`).
- **Ferne:** Kegel mit `berg(az, km, hoch, breit, …)` aus `szenen/forest/ferne.py:101` (Höhe und Breite in Grad:
  Krone bei 5°, Rand davor höchstens 1°), Terrassen und Wand mit `S.facets`, Basaltorgel als Prismen im Gelände.
- **Himmel:** `himmel: None`, eigener Verlauf in `sky_group()` (Indigoviolett, L 6 bis 30). `plan('krater')` hat
  damit 9 Schritte (keine Masken). Sterne zeichnet das Spiel wie heute ab 14° (`sky` unverändert, Entscheid der AD);
  gemalte Sterne darunter (`himmel: 'sterne'`, 13 Schritte) sind nicht vorgesehen.

### 3.6 Glut und Bewegung: was gemalt sein kann und was Bewegung kostet

Die Lava selbst ist gemalt: Fläche in der Kulisse (scharfes Ufer, Verlauf von Bernstein im Kern zu dunklerem Rand,
über die Farben der Ecken), Widerschein im Panorama. Das kostet im Bild nichts ausser den Ecken. Höchstwert L 62 und
Farbton 20 bis 40° sind Farben der Palette, kein Shader; alle Werte bleiben unter der Bloom-Schwelle
(`panorama.peak` unter 0,95, Farben der Ecken höchstens 1,0). **Die Grundfassung hat ausser den Funken keine
Bewegung** (Entscheid der AD). Bewegung, von billig nach teuer:

| Form | Code | Zeichenaufrufe | Kosten je Bild | Urteil |
| --- | --- | --- | --- | --- |
| keine | | 0 | 0 | Das Standbild muss die Abnahme ohnehin bestehen (AD, Kriterium 20) |
| Glutpunkte, die aufglimmen (`glowParticles`, höchstens 50, `on` 0.6) | vorhanden | 1 | unter der Messgrenze (unter 0,05 ms) | Ausweichlösung: Sie steigen nicht |
| **Funken, die steigen** (`fireNests` nur mit `embers`: 2 Nester × 24 = 48 Punkte an Schlot und Glutauge) | vorhanden, nur Daten | 3, davon 2 leer | unter der Messgrenze (geschätzt) | **Grundfassung** |
| dasselbe mit aufgeräumter Ebene (leere Flammen und Schein nicht anlegen) | rund 6 Zeilen, Kapitel 5 | 1 | wie oben | wenn die Funken bleiben |
| Atmen genau in der Form der Glutfläche (`pulse` an `paintedInstances`, ± 6 %, Periode 6 bis 9 s) | rund 20 Zeilen, Kapitel 5 | 0 | nur je Ecke, kein Pixel mehr | erst nach Ansicht an Spielbildern und mit Ja des Nutzers (AD) |
| runder, weicher Schein je Nest (`fireNests.glow`) | vorhanden | 0 dazu | zwei Flecken zu rund 2 % des Bilds | von der AD verworfen («nichts Rundes») |
| See mit gebackener Risskarte statt Voronoi | rund 60 Zeilen, Textur dazu | 1 | geschätzt 0,2 bis 0,3 ms, bildfüllend durchsichtig | nicht verfolgen |
| `lavaPool` wie heute | vorhanden | 3 | 1,85 ms | entfällt |

Eigenheiten von `fireNests` als Träger der Funken (`skybox.js:1794`):

- Steigende Funken gibt es im Spiel nur hier (`embers`; die Funken von `lavaPool` hängen an der Scheibe). Die Ebene
  legt immer drei Netze an: Flammen, Schein, Funken. Mit `flames: []` ist das erste leer, mit `glow: [0, 0, 0]` und
  `glowSize` 0.01 das zweite unsichtbar. Das Schema lässt beides zu, im Spiel ist es ungeprüft (Etappe 0).
- Nester: je eines am Schlot (112) und am Glutauge (022), `embers.height` 3 m: Die Funken bleiben 6 m unter dem Brett
  und über 12 m von der Mitte. `embers.size` so, dass ein Funke rund 3 CSS-Pixel misst.
- `speed` bestimmt Steigen und Blinken zugleich (`step` im Shader). Start mit 0.5: Steigzeit 2,4 bis 6 s, Blinken
  3,5-mal je Sekunde. Ob das glimmt oder flackert, zeigt erst das Spielbild; danach entscheiden die
  Gestaltungsprüfung und der Nutzer am Gerät. Ohne Funken hat der Vulkan 69 Zeichenaufrufe und keine bewegte Ebene.

### 3.7 Stil und Register

`stile.py`, neuer Eintrag `krater` (Startwerte; die Farben setzt die AD). Gegenüber `volcano` (`stile.py:89`) ändern
sich nur drei Werte, der Rest bleibt (`himmel: None`, `knie 0.72`, `spitze 0.80`, `textur 0.82`, `volumen 1`,
`jpeg 82` als Hebel für `base`):

```python
        'saettigung': 1.25,                    # heute 1.5: die Adern waren satter als die Strahlen
        'schatten': (0.030, 0.018, 0.060),     # violett statt fast schwarz (AD: nichts unter L 10)
        'pinsel': 0.22,                        # heute 0.14 für Kies; ruhige Felder wie der Wald
```

`szenen/volcano/skybox.json` (nur die geänderten Teile; `board` und `sky` bleiben):

```json
  "daten": "sky/krater",
  "air": { "haze": [0.030, 0.018, 0.045], "lit": [0.10, 0.045, 0.03], "density": 0.001 },
  "layers": [
    { "type": "paintedInstances", "data": "kulisse" },
    { "type": "fireNests", "data": "fires", "speed": 0.5, "glowSize": 0.01, "glow": [0, 0, 0],
      "embers": { "count": 24, "height": 3, "size": 0.05, "color": [0.95, 0.55, 0.16] }, "…": "Rest wie heute" }
  ]
```

- `air` ist Pflicht für `paintedInstances` (`sky-schema.mjs:348`); `haze` nach dem ersten Panorama aus `sky.json`
  ablesen.
- Kein `brush` (kein Pinselpass, auf keinem Gerät), kein `camera` (die Kamera bleibt rundum frei), kein `vorab`.
- `ebenen.json`: `kulisse` (`models`, `instances` mit der einen Instanz `[0, 0, 0, 8, 8, [0, 0, 0], 0, 1, 1, 1]`,
  `light`), `fires` (`flames: []`, zwei `nests`). Kein Bild, kein Teil unter `hd`.

### 3.8 Wiederverwenden und neu schreiben

| Quelle | Was | Wie |
| --- | --- | --- |
| Strand, `szenen/beach/szene.py` über `S.` | `facets`, `ring_mesh`, `attrs`, `mesh`, `link`, `collection`, `_group`, `air`, `air_group`, `pack_model`, `_fan`, `cloud_mesh`, `cloud_lobes`, `only` | unverändert |
| Wald, `szenen/forest/kulisse.py` | Klasse `Kulisse` (`flaeche`, `netz`, `band`, `form`, `strich`, `felsblock`, `felsen`, `riss`), `block()`, `kiesel()`, `_fasen()` | als eigenes Modul laden (`_modul('kulisse_krater', 'forest', 'kulisse.py')`), Paletten `FELS`, `MOOS`, `KIESEL` ersetzen, `ton()` in einer Unterklasse mit zwei Richtungen |
| Wald, `szenen/forest/ferne.py` | `berg()`; Muster `luft_group`, `_stufen`, `_kurve` | `berg()` laden, die Muster abschreiben |
| Wald, `szenen/forest/szene.py` | `top_max`, `_spline`, `wege`, `spielkulisse`, `export`, `_material`, `_schluss`, `mat_ton`, `modellblatt` | als Muster abschreiben (das Modul baut beim Laden den Wald auf, nicht laden) |
| Vulkan alt | `ring`, `along`, `wrapped` (`:94` bis `:118`), `cameras()` (`:993`), Format von `fire_model()` (`:1130`) | abschreiben, nicht laden: Die alte Datei wird nach der Abnahme gelöscht |
| Werkzeuge | `kopflos.py` (`bau`, `lauf`, `skybox` mit Vorschauwerten, `export`, `ruf`), `vorschau.py` (`satz`, `bild`, `zaehlen`), `wald_mcp.plan()`, `tests/himmel-kosten.js` | `vorschau.py` kennt nur das Moosbrett (`BRETT`, `:40`) und zählt das Objekt «Fichten nah» (`:178`): Brettfarben je Stil und Zählen ohne dieses Objekt nachführen, rund 10 Zeilen |

Neu zu schreiben: `szenen/krater/szene.py` (geschätzt 700 bis 900 Zeilen: `ground()`, Ringe, Blickpunkte, gemalte
Materialien, Terrassen, Scharte, Wand, Kegel, Himmel, Rauch, Feuerlichter, Export mit Prüfung des Kamerakegels),
`szenen/krater/formen.py` (Säule, Schlot, Glutfläche mit Ufer, Scholle; rund 150 Zeilen), der Stil-Eintrag. Es
entfallen gegenüber Wald und altem Vulkan: Backen, Lichtsonde, `self_light`, Volumen, Streuer.

## 4. Kostenrahmen

Grundsatz: am Handy nicht teurer als heute, wo möglich billiger. «Heute» ist für Zählwerte und Grössen die Tabelle
in Kapitel 2, für die Bildzeit die Basis, die der Umsetzer in Etappe 0 allein und ohne Last misst.

| Grösse | Ist | Ziel | harte Grenze |
| --- | --- | --- | --- |
| `base` | 736 898 Bytes | höchstens 0,70 MB | 736 898 Bytes (heute) |
| `hd` | 3 875 088 Bytes | höchstens 3,4 MB | 3 875 088 Bytes |
| Grafikspeicher `base` | 44 MB | 43 MB | 44 MB |
| Grafikspeicher `hd` | 219 MB | 214 MB | 219 MB |
| vorab gespeichert, alle Welten (`BUDGET.precacheBytes`) | 3,87 von 4,5 MB | Vulkan nicht grösser als heute | 4,5 MB (`pack.mjs` bricht ab); mit dem Wald an seiner Grenze (1,40 MB) bleiben dem Vulkan 1,18 MB |
| Zeichenaufrufe ganzes Bild, hochkant und quer | 75 | 72 (ohne Funken 69, mit aufgeräumter Ebene 70) | 75 |
| Dreiecke der Ebenen | 3 788 | 2 300 | 3 800 |
| Ecken der Ebenen | 6 184 | 3 300 | 5 000 (Kulisse) |
| Partikel | 1 118 | 48 | 50 |
| bildfüllende durchsichtige Ebenen | 1 | 0 | 0 |
| zusätzliche Renderpässe, Handy und Desktop | 0 | 0 | 0 |
| Texturen der Ebenen | 2 (Felsbild, Abstandskarte) | 0 | 0 |
| Zeit je Bild hochkant, von oben (`tests/himmel-kosten.js`) | 3,68 ms (unter Last) | 2,0 ms | 2,1 ms (Kriterium 19 der AD; gleich: Welt ohne Ebenen + 0,28 ms, Kapitel 7) |
| Zeit je Bild quer | 3,35 bis 3,50 ms (unter Last) | 2,2 ms | 2,3 ms (Welt ohne Ebenen + 0,3 ms) |
| Ruhe-Bildrate (ADR 0009) | 30 | 30 | 30, erste Reaktion im nächsten Bild |

Plan für `base` (Zeichen in der Datei, Bilder als Base64):

| Teil | heute | Plan | Hebel |
| --- | --- | --- | --- |
| `full` | 502 167 | 440 000 | ruhige Felder statt Kies komprimieren besser (Wald: 529 000 bei `jpeg` 88); `jpeg` 80 bis 84 |
| `depth` | 132 098 | 130 000 | Platte und Terrassen sind einfacher als der Trichter mit Rinnen |
| Kulisse | 64 944 (`rocks`) | 90 000 | 3 300 Ecken zu 9 bis 13 Bytes, 2 300 Dreiecke zu 6 Bytes, mal 1,33 |
| Funken | 37 478 (`fires`) | 200 | 2 Nester, keine Flammen |
| **Summe** | 736 898 | rund 660 000 | Reserve 77 000 |

Wird eine harte Grenze gerissen, wird das gemeldet; die Gestaltung weicht dann aufs gemalte Panorama aus.

## 5. Spielcode

**Unter `src/` ist keine Änderung nötig.** Der Umbau besteht aus Daten, `skybox.json`, `stile.py` und Skripten
unter `tools/blender/`. Zwingend nachzuführen ausserhalb von `src/`:

- `tests/logic.test.mjs:2407` bis `:2434`: Der Test «Ebenen des Vulkans» nimmt die Ebenen `lavaPool` und `bakedMesh`
  aus dem Registereintrag des Vulkans als Prüfling und schlägt fehl, sobald sie dort fehlen. Die Schema-Prüfung von
  `lavaPool` auf einen festen Prüfling im Test umstellen, solange der Ebenentyp im Code steht. Die Prüfung der
  Sterne (`:2430`) und der Test der Feuernester (`:2435`) bleiben gültig, solange `fireNests` im Register steht.
- Kommentar `skybox.js:44` bis `:45` und README ab Zeile 904 (Beschreibung des Vulkans), `CONTEXT.md`.

Wenn die Funken bleiben, lohnt **`fireNests` ohne leere Netze:** Flammen nur anlegen, wenn `flames` nicht leer ist,
Schein nur, wenn `glow` nicht null ist (`skybox.js:1796`, `:1895`; rund 6 Zeilen, 2 Zeichenaufrufe weniger). Tests:
ein Fall in `tests/logic.test.mjs` beim Test der Feuernester, Bildvergleich `--nur welt-3-4`.

Reserve, nur nach Spielbildern und mit Ja des Nutzers (AD 2.6), **Option `pulse` an `paintedInstances`:**

- Zweck: Die Helligkeit der Glutflächen atmet genau in ihrer gezeichneten Form (± 6 %, Periode 6 bis 9 s), ohne
  Ebene, ohne Pixelkosten.
- Umfang: `unpackModel` (`skybox.js:757`) liest je Modell ein optionales Feld `glut8` (ein Byte je Ecke, Anteil),
  `instancedModels` (`:852`) gibt es als Attribut `aGlut` weiter, der Ecken-Shader (`:1128`) multipliziert `vFront`
  und `vBack` mit `1 + aGlut × Stärke × sin(uTime × Tempo + Phase aus dem Ort)`. Ebene: `"pulse": [Tempo, Stärke]`,
  ohne Angabe wie bisher. Rund 20 Zeilen, dazu 3 Zeilen in `LAYER_PARAMS` (`sky-schema.mjs:105`).
- Tests: ein Fall in `tests/logic.test.mjs` nach dem Muster des Tests zu `on` (`:2447`), `tests/himmel-kosten.js`
  vorher und nachher, Bildvergleich `--nur welt-1-2` (Strand und Wald nutzen den Typ; ohne `pulse` bitgleich).

Nach der Abnahme, eigener Commit: `lavaPool` und `lavaShore` haben keinen Nutzer mehr (`skybox.js:1418` bis `:1643`,
`:1714` bis `:1779`, rund 290 Zeilen; Schema `sky-schema.mjs:143` bis `:160`, `:354` bis `:357`; Tests dazu).
`rockOutline` bleibt (Strand).

## 6. Etappen, Zeit, Risiken

### 6.1 Ablauf

Wie im Wald: früh ins Spiel, Prüfung an Spielbildern vor dem Endrendern. Zeiten auf diesem Rechner (CPU), aus dem
Wald hochgerechnet: Vorschau 15 bis 25 s je Bild, Standardsatz rund 17 Minuten, ganze Skybox 70 bis 90 Minuten.

| Etappe | Inhalt | Rechner | Arbeit |
| --- | --- | --- | --- |
| 0 Basis und Gerüst | Basis messen, allein und ohne Last: `himmel-kosten.js` hochkant und quer je zweimal, `leerlauf-probe.mjs --handy --sky volcano`; Ist-Bilder (von oben in acht Drehungen, flach in vier, quer). Gerüst: `szene.py`, `formen.py`, Stil, `vorschau.py` nachführen. **Gleich am alten Vulkan prüfen:** `fireNests` nur mit Funken (`flames: []`, Schein null, zwei Nester), nur Daten und `pack.mjs` | 15 min, kein Blender | 45 min |
| 1 Modelle | Säulen, Schlot, Lavafenster, Blöcke, Schollen in der Palette; Modellblatt von der Seite und von oben | 5 min | 45 min |
| 2 Nahbereich | Platte, Ringe 0 bis 2, vier Blickpunkte, gemaltes Licht; Standardsatz mit Brett und `scharf` | 20 bis 35 min (ein bis zwei Sätze) | 60 bis 90 min |
| Zwischenprüfung | Gutachter an den Vorschauen, Handy von oben zuerst | | 20 min |
| 3 Früh ins Spiel | `ebenen.json`, ganzes Bild 4096 mit 24 Abtastwerten, Tiefe, packen. Dieselbe Ansicht aus dem Spiel neben die Vorschau: Stimmen die Farben der Kulisse mit dem Panorama darunter überein? | 15 min | 30 min |
| 4 Ferne und Vorabfassung | Terrassen, Dunst, Wand, Scharte, Kegel, Himmel, Rauch, Feuerlichter; Streifen mit 12 Abtastwerten; Spielbilder neben dem Strand; Kosten messen | 35 bis 50 min | 90 min |
| **5 Gestaltungsprüfung** | an Spielbildern; Entscheide: Funken (keine, `fireNests`, aufgeräumt), danach der Nutzer: `pulse` | | 30 min |
| 6 Nachbesserung | höchstens zwei Runden | je 30 bis 45 min | je 30 bis 45 min |
| 7 Endrendern | ganzes Bild 64, drei Streifen 32, malen, packen. Kein Backen, keine Sonde, keine Volumen: eher 60 als 90 Minuten (ungeprüft) | 60 bis 90 min | |
| 8 Prüfen | Tests unten, Kosten neu, Referenzen, README, Aufräumen | 30 bis 45 min | 45 min |

Zusammen rund 6 bis 8 Stunden, davon 3 bis 4 Stunden Blender. Blender gibt es nur einmal: Solange der Wald rendert,
gehen beim Vulkan nur Etappe 0 und das Schreiben der Skripte. Betroffene Tests (nur diese, nach `CLAUDE.md`):

| Test | Wer | Aufruf |
| --- | --- | --- |
| `tests/logic.test.mjs` (Register, Budget, angepasster Test des Vulkans) | Umsetzer | `node --test tests/logic.test.mjs` |
| Bildvergleich Welt 4 | Umsetzer `--gpu`, Reviewer SwiftShader | `… node tests/bildvergleich.mjs --nur welt-3-4 --sprache de --groesse handy,quer` (`poco` hat diesen Ablauf nicht) |
| `tests/offline.mjs` (neue Revision, Vorab-Speicher) | Umsetzer | leichter Lauf |
| `tests/himmel-kosten.js`, hochkant und quer | Umsetzer (Zählwerte), Reviewer (Zeiten, allein) | Wald-ST 6.4 mit `sky=volcano` |
| `tests/leerlauf-probe.mjs --handy --sky volcano`, auch `--still` | Reviewer, allein | Ruhe 30 Bilder je Sekunde, Stillstand 0 |
| `tests/geschichte-probe.mjs` (Bild des Wagens über dem Vulkan `:2974`, Reisen über die Weltgrenzen) | Reviewer, allein | einmal vor der Abnahme. `brett-probe` und `spiegel-probe` hängen nicht an den Ebenen |

### 6.2 Risiken

| Risiko | Prüfung | Gegenmassnahme |
| --- | --- | --- |
| Farben der Kulisse weichen vom Panorama ab (das Spiel malt je Ecke, Blender mit Kuwahara) | Etappe 3, Ansicht von oben nebeneinander | Die Kulisse endet an natürlichen Rändern (Ufer, Blockfuss), nicht mitten in einer Fläche; Palette nachziehen, nur Daten |
| Der Vulkan ohne bewegte Lava wirkt am Gerät tot | Gestaltungsprüfung, danach der Nutzer am Poco | Stufen aus 3.6: Funken, danach `pulse`. Wie sich etwas anfühlt, entscheidet der Nutzer am Gerät |
| `fireNests` als Funkenquelle ist so nie gelaufen (keine Flammen, Schein null) | Etappe 0, am alten Vulkan, ohne Blender | `glowParticles` als Ausweichlösung (1 Aufruf) oder keine Bewegung |
| Sterne vor Wand, Kegel oder Rauch | flach, acht Richtungen, Zoom ganz heraus, auch Menü | Regel in 3.2; Rauch und Wand unter `starsFrom` |
| Glut zu nah an Strahlfarben | Bilder mit vollem Brett und farbigen Strahlen wie in `skybox-wald/pruefung-02.md` | Farbton und L sind Palettenwerte, nur Daten |
| Rauschen im Panorama durch leuchtende Flächen | Ausschnitt in Endqualität in Etappe 2 | Glut nur für Kamerastrahlen, Licht gemalt (3.5) |
| Vorab-Speicher, wenn der Wald nach dem Endrendern wächst | `pack.mjs` bricht ab, `tests/logic.test.mjs` | Vulkan bleibt unter heute; `jpeg` senken |
| Tiefennetz durchstösst flache Formen der Kulisse | Etappe 3, flacher Blick über die Platte | Hub der Formen, Platte im Nahbereich eben |
| Würfel-Level: Kamera weiter draussen | Export prüft den Kamerakegel bis 64 m | Regel in 3.2 |
| Werkzeug: `bildvergleich.mjs --gpu` auf dieser Karte, Blender endet trotz Fehler mit 0 | wie Wald-ST 4.4 | `PRISMA_GPU=Intel`; immer `--python-exit-code 1` vor `--python` |

## 7. Abstimmung mit der Art Direction

Abgeglichen mit `eckwerte.md` und `konzept-art-direction.md` (beide Stand 21:46, im Folgenden AD mit Abschnitt).
Meine offenen Punkte aus der ersten Fassung hat die AD entschieden; sie sind oben nachgeführt:

| Punkt | Entscheid der AD | hier |
| --- | --- | --- |
| Boden und Ringe | Boden −9 m; Platte bis 11 m, Blickpunkte 12 bis 18 m, Gürtel 18,5 bis 30 m, Hang ab 30 m; Glut ab 12 m | 3.2, nachgerechnet (Abweichung unter 0,5 m) |
| Sterne | `starsFrom` bleibt 14; im Level sieht das Handy keine Sterne, der Kleine Wagen zählt im Menü und beim Aufstieg; Rauch flach und unter 10° | 3.2, 3.5 |
| Rauch am Schlot | kein aufragender Rauch; Russfahne als Tonfeld auf der Platte [P] | 3.3: nur Panorama |
| Atmen der Glut | Grundfassung ohne; kein runder Schein; wenn, dann `pulse` (± 6 %, 6 bis 9 s) nach Spielbildern und mit Ja des Nutzers | 3.6, Kapitel 5 |
| Funken | höchstens 50, an Schlot und Glutauge, steigen rund 3 m, bleiben unter dem Brett | 3.6 |
| Glutlicht | gemalt, keine Lampe, keine Schlagschatten; `light.dir` bleibt | 3.5 |
| Scharte, Kegel | Rand höchstens 1°, Krone höchstens 5°, Lavaband bis 1° | 3.5; der Kegel ist bis zum Fuss zu malen, weil der Rand für die flache Kamera (sie steht hinter dem Brett) unter den Horizont rückt |

**Verbleibende Widersprüche und Vorbehalte:**

1. **«`fireNests` entfällt als Ebene» gegen «Funken steigen».** Steigende Funken kennt das Spiel nur in `fireNests`.
   Die Flammen entfallen, der Ebenentyp bleibt aber als Träger der Funken im Register (ohne Flammen, ohne Schein;
   3 Zeichenaufrufe, davon 2 leer), oder mit 6 Zeilen Code 1 Aufruf. Ganz ohne `fireNests` gibt es nur Punkte, die
   am Ort aufglimmen (`glowParticles`), oder keine Funken. Technik plant die erste Form; Entscheid an Spielbildern.
2. **Bildzeit 2,1 ms.** Die AD führt mein Ziel als Abnahmekriterium (AD 5, Nr. 19). Ich übernehme 2,1 ms hochkant
   als harte Grenze, mit einem Vorbehalt: Die Zahl hängt an der Messung von heute (Welt ohne Ebenen 1,82 ms, unter
   Last). Misst der Umsetzer in Etappe 0 die Welt ohne Ebenen anders, verschiebt sich die Grenze um denselben
   Betrag (Grenze = Welt ohne Ebenen + 0,28 ms). `base` 0,74 MB, `hd` 3,88 MB, Grafikspeicher 44 und 219 MB,
   50 Partikel, Zeichenaufrufe nicht über heute: deckungsgleich mit Kapitel 4.
3. **Pinsel.** AD: «am Handy aus wie im Wald». Technik geht weiter: kein `brush` im Register, also auch am Desktop
   kein Pinselpass (wie der Vulkan heute). Will die AD am Desktop Pinselstriche, kostet das dort einen Renderpass.
4. **Fliesszunge durch die Mitte.** Sie läuft unter dem Brett durch, also über den Fusspunkt des Panoramas, wo es
   staucht. Im Umkreis von 6 m kommt sie darum ganz aus der Kulisse (Fläche und Rand, rund 150 Ecken, in 3.4
   enthalten). Kein Widerspruch, aber eine Bedingung.
5. **Anteil der Glut.** Das Glutauge (9 × 4 m) deckt von oben nach meiner Rechnung rund 5 % des Bilds, also 6 bis
   7 % der Weltfläche: an der Grenze der AD (7 %). Sache der AD; die Grösse ist ein Wert in der Szene.

## 8. Nicht geprüft

- Kein Blender gestartet: Ecken der Kulisse, Renderzeiten, Grössen von `full` und `depth` sind Schätzungen aus dem
  Wald. Ob `berg()` einen Kegel mit Krater hergibt oder eine eigene Fassung braucht (rund 60 Zeilen), ist offen.
- Bildzeiten nur unter Last, je ein Lauf. Keine Probe mit Bildtakt (`leerlauf-probe`, `ruhetakt-probe`), nichts am
  Poco. Die Aussage zur Ruhe-Bildrate stammt aus dem Code.
- `fireNests` ohne Flammen und Schein, `paintedInstances` ohne `self8` und mit `sh` = 1: im Spiel nicht gelaufen.
- Ob im Vulkan Würfel-Level vorkommen (die Regel in 3.2 deckt sie), Richtung des Kleinen Wagens, Sterne im Menü.
  Desktop und Englisch sind nicht Massstab und nicht betrachtet.

**Messung dieser Untersuchung:** `GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=volcano' sh tools/leise.sh timeout -k 30 420
node tests/screenshot.mjs kosten-volcano-hoch 393 873 500 "$(cat kosten-vulkan.js)"`, quer mit `844 390`. Skript und
Rohwerte (vergänglich) in `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-technik\`:
`kosten-vulkan.js`, `kosten-hoch.txt`, `kosten-quer.txt`, `teile.mjs`. Für Etappe 0 genügt `tests/himmel-kosten.js`.
