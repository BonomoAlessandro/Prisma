# Vulkan-Skybox neu: Szene und Technik

**Fassung 2: Lavasee bleibt (Entscheid des Nutzers, 1.1.2027).** Die Ascheplatte der Fassung 1 entfällt. Neu: Kosten
des Sees zerlegt (2.1), vier Fassungen des Sees (3.3), Bauplan, Bewegung, Kostenrahmen, Spielcode, Abgleich (7).

Bauplan für den Umsetzer. Stand 1.1.2027, zweite Welt des Vorhabens «Skyboxen im Zeichenstil der Strandinsel».
Vorlage und Nachschlagewerk ist `.scratch/skybox-wald/konzept-szene-technik.md` (im Folgenden **Wald-ST**): Pipeline,
Ebenentypen, Aufrufe ohne MCP, Blender 5.3.1 und Rohdaten stehen dort und werden hier nicht wiederholt. Das Aussehen
legt die Art Direction fest (`eckwerte.md` und `konzept-art-direction.md`, Fassung 2, im Folgenden **AD**). Dazu die
Entscheide des Nutzers vom 1.1.2027: Der Lavasee bleibt, und der Sandhang mit Feuernestern bleibt rundum.

Zwei Vorgaben des Nutzers stehen gleichrangig über allem:

1. «das wichtigste bei diesem umbau ist, dass die skybox danach professionell aussieht als wäre sie von einem der
   renomiertesten gamestudios der welt»
2. «es insegsamt aber doch auch arauf geachtet werden, dass die bneötigte rechnenleitunst und die grösse der skybox
   nicht zu gross wird. Das spiel sollte am schluss auch möglichst effizient und mit möglichst tiefen akkuverbrauch
   gespielt werde könne»

Was gemessen ist, steht als Zahl da. Was geschätzt oder ungeprüft ist, ist so bezeichnet. Bildzeiten dieser
Untersuchung sind **unter Last gemessen** (Blender renderte daneben auf allen Kernen) und nur ein Hinweis.

## Kurzfassung

- **Der See kostet heute die halbe Bildzeit** (2,0 von 3,8 ms, hochkant von oben). Zwei Drittel davon sind das
  Zellmuster, das in jedem Bild für jeden Bildpunkt 68 Zellen neu rechnet. Über Daten allein wird er nicht billiger:
  ohne Blasen, Spritzer, Funken und Uferkarte gemessen 3,77 statt 3,82 ms.
- **Empfehlung Fassung B: der See gezeichnet statt gerechnet.** Krustenplatten im Panorama, alle Glutfugen mit
  scharfem Ufer in der gemalten Kulisse (ein Netz, ein Zeichenaufruf, keine Textur). Die Glut bewegt sich über eine
  Welle je Ecke (`pulse`): Sie atmet und wandert die Fugen entlang, im Glutauge ziehen Schlieren. Dazu 48 Funken.
- **Ersparnis gegenüber heute:** Bildzeit rund 2,0 statt 3,8 ms (knapp die Hälfte), keine bildfüllende Ebene mehr,
  bewegt ist nur die Glutfläche (höchstens 9 % des Bilds), 2 Texturen weniger, Partikel 48 statt 1118.
- **Hang:** Sandhang mit Feuernestern rundum. Die Flammen bleiben eine bewegte Ebene (`fireNests`), in Gruppen statt
  gestreut: 2 Zeichenaufrufe, von oben nicht im Bild, flach höchstens 0,1 ms (heute 0,13 ms für 966 Flammen).
- **Spielcode:** rund 30 Zeilen für `pulse` in `paintedInstances`, 8 Zeilen, damit `fireNests` keine leeren Netze
  zeichnet; Wald und Strand bleiben gleich. Ohne `pulse` ist es Fassung A (Standbild): die Vergleichsfassung der AD.
- **Reserve Fassung C:** deckende Fläche mit vorgerechnetem Muster, am Prototyp gemessen plus 0,1 ms, rund 100
  Zeilen Code und eine Textur. Nötig nur, wenn sich die ganze Fläche bewegen soll.
- **Neubau** als Stil `krater`, die `id` bleibt `volcano`; die alte Szene bleibt bis zur Abnahme packbar. Rund 7 bis
  9 Stunden Arbeit des Umsetzers, davon 3 bis 4 Stunden Blender (es darf nur einer laufen).
- **Art Direction** (Kapitel 7): Die Fassung 2 ist umsetzbar. Widersprüche: Sie schreibt «keine Flammenebene»
  (der Nutzer will die Feuernester behalten), `base` wird knapp (0,71 von 0,74 MB), Schlieren je Ecke sind weich.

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

### 2.1 Zerlegung der Kosten des Sees (zweite Messung, unter Last)

Skript `see-zerlegung.js` (Scratchpad): In der laufenden Seite wird das Material der Scheibe schrittweise ersetzt, im
Repo ändert nichts. Hochkant von oben, Median aus drei Messungen zu je 40 Bildern, Streuung rund ± 0,05 ms.

| Anteil des Sees | Messung (ms) | Kosten je Bild | Am Handy |
| --- | --- | --- | --- |
| feine Zellen (`small`: Risse von 6 cm Breite) | 3,73 → 3,03 | 0,70 ms | rund 2 CSS-Pixel breit: das «Netz», das die AD streicht |
| grosse Zellen (`big`: die Platten) | 3,03 → 2,38 | 0,65 ms | sichtbar, aber ein fast stehendes Muster |
| Verzerrung der Platten (2 × `fbm3`) | 2,38 → 2,18 | 0,20 ms | als Bewegung nicht zu sehen |
| Rest des Shaders (4 × `noise`, Farben, Dämpfung am Brett) | 2,18 → 1,93 | 0,25 ms | |
| Füllen und Mischen der Scheibe (einfarbig, durchsichtig) | 1,93 → 1,83 | 0,10 ms | |
| Blasen (Schleife über 12 Stellen je Bildpunkt) | 3,82 → 3,74 | 0,08 ms | rund, ein Feld gross: von der AD gestrichen |
| Uferkarte (1 Texturzugriff); Lava am Fels (zweites Netz); Spritzer und Funken (468 Punkte) | 3,74 → 3,73; 3,82 → 3,83; 3,73 | unter der Messgrenze, Partikel bis 0,1 ms | 1 MB Grafikspeicher, 2 Zeichenaufrufe |
| **See gesamt** | 3,82 → 1,83 | **1,99 ms** | |

- **68 % kostet das Zellmuster** (`cells()`, `skybox.js:1474`): je Bildpunkt zweimal 34 Zellen mit je vier Sinus,
  in jedem Bild neu, obwohl sich das Muster kaum ändert. Genau das lässt sich vorab rechnen oder zeichnen.
- **Die Durchsichtigkeit selbst kostet wenig** (0,10 ms), ist aber unnötig: Die Scheibe deckt überall voll, ausser in
  einem Randstreifen von 2,5 m. Das Panorama darunter wird ganz gezeichnet und ganz überdeckt.
- **Das Brett verdeckt heute ein Drittel des Sees:** Die Scheibe wird nach dem Brett gezeichnet und dahinter
  verworfen. Vor dem Brett gezeichnet kostet derselbe Shader 4,77 ms (gemessen). Eine deckende Fläche mit teurem
  Shader gehört darum hinter das Brett, eine billige davor (dann entfällt das Panorama darunter).

## 3. Bauplan

### 3.1 Neubau, nicht Umbau

**Neubau** `tools/blender/szenen/krater/szene.py` mit dem Stil `krater` in `stile.py`. Gründe:

1. Fast alles Sichtbare wird neu gezeichnet: der See aus entworfenen Platten, vier Inseln, der Hang in Terrassen
   und drei Tönen. Von der alten Szene bleiben das Gerüst und die Geometrie von Trichter und Nestern (3.9). Korn,
   47 830 Brocken und Kiesel, 156 Lampen und das Backen der Felsen sind das Gegenteil des Ziels.
2. Die alte Fassung bleibt vergleichbar und in einer Minute wieder packbar: `volcano.blend`, `sky/volcano/`,
   `out/volcano/`, `szenen/volcano/szene.py` bleiben bis zur Abnahme; zurück über `"daten": "sky/volcano"`.
3. `id` und Stil dürfen verschieden heissen: `pack.mjs` liest `szenen/<id>/skybox.json` und daraus den Ordner
   `daten` (`pack.mjs:35`). Es bleibt `szenen/volcano/skybox.json` mit `"daten": "sky/krater"`; gebaut wird
   `krater.blend`, gerendert nach `out/krater/`. Nach der Abnahme (eigener Commit) alte Szene, Stil `volcano` und
   Rohdaten löschen (`out/volcano` 510 MB, `volcano.blend` 55 MB).

### 3.2 Bühne, Ringe am Kamerakegel geeicht

Koordinaten wie überall: Blender (x, y, z) = Spiel (x, −z, y), Brett im Ursprung, `PANO_CENTER = (0, 0, 3)`.
Azimut 000 der AD ist die Ausgangsansicht: Spiel −z, Blender +y. 1 Feld = 1,2 m.

**Der Seespiegel bleibt auf −9 m** (`SEE = -9.0`, heute `LAVA_Z`), eben bis zum Ufer. Was die Kamera der
Ausgangsansicht davon sieht (`src/seite/kamera.js`: Blickpunkt 0,35 m vor der Mitte, Abstand 28 m, 0,46 rad von der
Senkrechten, Sichtfeld 44°), in Blickrichtung hinter dem Brett; die AD rechnet gleich (Abweichung unter 0,5 m):

| Bildband hochkant, von oben | Boden bei −9 m |
| --- | --- |
| Kopfzeile, 0 bis 15 % der Höhe | 18,1 bis 25,6 m |
| oberes freies Band, 15 bis 31 % | 11,2 bis 18,1 m |
| unteres Band, 69 bis 100 %, auf der Seite der Kamera | 1,9 bis 10,2 m |

| Ring (AD, Fassung 2) | Radius | Inhalt | Wer zeichnet |
| --- | --- | --- | --- |
| Mutterscholle | 0 bis 4,5 m (bis 7 m) | eine geschlossene Platte unter dem Brett, keine Fuge, keine Glut | Panorama |
| 0 | bis 15 m | 5 bis 6 Platten; Fugen 0,36 bis 0,72 m breit, Glimmen; Leitfuge in S-Form zum Glutauge | Platten Panorama, Fugen Kulisse |
| 1 | 15 bis 18,5 m | Platten 3 bis 6 m; Fugen 0,7 bis 1,4 m, Fenster bis 3,6 m; vier Inseln bei 022, 112, 202, 292 | Kulisse, Widerschein Panorama |
| 2 Altkruste | 18,5 bis 30 m | grosse Platten, Fugen höchstens 0,36 m, dunkel, erloschen; grosse Blöcke in Gruppen | Platten Panorama, Blöcke Kulisse |
| Ufer | 30 bis 38 m | Blöcke, Schutt, Glutdunst, gebrochener Glutsaum in der Hauptrichtung | Panorama |
| 3 Hang, 4 Ferne | ab 38 m | Sandhang rundum in Terrassen, fünf bis sieben Gruppen von Feuernestern (Entscheid des Nutzers); an einer Stelle der Kegel über dem Rand; Himmel, Rauch | Panorama; Flammen `fireNests` |

Die Mutterscholle deckt sich mit der Regel für den Fusspunkt: Im Umkreis von 6 m um (0, 0) staucht das Panorama,
dort liegt nur ruhiger Grundton. **Kamerakegel (harte Regel, als Funktion in `szene.py`; der Export prüft sie):**

- Alles, was ragt (Blöcke, Säulen, Schlot): bis r 38 m Oberkante höchstens −1,5 m, weiter aussen höchstens
  −1,5 + 0,35 × (r − 38) m (`top_max(r)` aus `szenen/forest/szene.py:78`, abschreiben): 7,5 m über dem See.
- Gelände: bis 40 m höchstens −6 m, danach höchstens −6 + 0,30 × (r − 40) m. Das deckt auch die Würfel-Level, bei
  denen die Kamera am Handy bis 64 m hinausgeht (Kommentar `szenen/volcano/szene.py:53`): bei 64 m höchstens +1,2 m.
- **Sterne:** Sie liegen 70 m um die Kamera (`sterne.js:304`), das Netz des Panoramas verdeckt sie nur, wo es näher
  liegt. Was weiter weg ist, muss aus jeder Kameralage unter `sky.starsFrom` (14°) bleiben: Rand höchstens +15 m
  über dem Brett und mindestens 70 m von der Mitte (von dort unter 9,7°, also unter der Oberkante der Streifen bei
  10°; `streifen` bleibt). Kegel und Rauch unter 10°.

### 3.3 Vier Fassungen des Sees

Alle mit neuem Panorama, gemalter Kulisse für Inseln und Blöcke und den Feuernestern am Hang als bewegter Ebene
(3.7). Bildzeit hochkant von oben; heute 3,82 ms, Welt ohne Ebenen 1,83 ms (beides unter Last, zweite Messung).

| | A: gemalt, nur Funken | **B: gemalt, Glut bewegt je Ecke** | C: deckende Fläche mit Muster | D: `lavaPool`, nur Daten |
| --- | --- | --- | --- | --- |
| Der See ist | Platten im Panorama, Fugen mit Ufer in der Kulisse | wie A | Scheibe mit Textur (Abstand zur Fuge, Ton, Phase): 1 Zugriff je Bildpunkt; Inseln als Kulisse | Zellmuster je Bildpunkt wie heute |
| Bewegt sich | Funken | Funken; Glut atmet und wandert die Fugen entlang; weiche Schlieren im Glutauge | wie B, je Bildpunkt: scharfe Schlieren, auch Drift möglich | Drift, Verformen, Atmen der Risse |
| Bildzeit | 1,9 bis 2,0 ms (geschätzt) | wie A (geschätzt) | Scheibe am Prototyp gemessen 1,93 ms (+ 0,10); mit Kulisse geschätzt 2,0 ms | gemessen 3,77 ms (− 0,05) |
| Zeichenaufrufe (heute 75) | 73 | 73 | 74 bis 75 | 74 |
| Grafikspeicher (heute 44 MB) | 43 MB | 43 MB | 44 bis 48 MB (Textur 512² oder 1024²) | 43 MB |
| `base` (heute 0,74 MB) | rund 0,69 MB | rund 0,71 MB | + 60 bis 150 KB Textur, oder beim Laden aus Linien gerechnet | rund 0,60 MB |
| Änderung unter `src/` | 8 Zeilen (`fireNests` ohne leere Netze; sonst 76 Aufrufe, über der Grenze) | dazu rund 30 Zeilen (`pulse`); Risiko klein, ohne die Option ändert nichts | dazu rund 100 Zeilen (Shader, Option, Textur, Einblenden); Risiko mittel | keine |
| Tests | Register, Bildvergleich `welt-3-4` | dazu Schema-Test, Bildvergleich `welt-1-2` (gleicher Ebenentyp) | dazu `offline`, Ladezeit, neue Schema-Tests | Register |
| Kante der Fugen | bildpunktgenau (Netz) | bildpunktgenau | von der Textur begrenzt: am Prototyp (16 cm je Texel) Treppen | Linien mit weichem Schein statt Bänder mit Ufer |
| Eckwerte der AD | erfüllt, ohne Bewegung 1 und 3 | erfüllt | erfüllbar; die Drift will die AD nicht | nicht erfüllbar |

- **Schätzung A und B:** Welt ohne Ebenen plus Kulisse. Die Kulisse des Walds (12 925 Ecken, dazu 201 Instanzen)
  kostet rund 0,1 ms; hier sind es 7 200 Ecken. `pulse` rechnet je Ecke einen Sinus: nicht messbar.
- **Messung C:** Prototyp in der Seite (`tests/output/see-zerlegung-hoch.png`: ein Kostenbild, kein Entwurf).
  Deckend und vor dem Panorama gezeichnet kostet die Scheibe von oben 0,10 ms, gekippt und flach liegt das Bild
  sogar unter der Welt ohne See (1,90 gegen 1,96 und 2,02 gegen 2,10 ms), weil das Panorama darunter entfällt.
- **Messung D:** heutiger Shader ohne Blasen, Uferkarte, Lava am Fels und Partikel. Mehr geben die Daten nicht her:
  `bursts.count` muss mindestens 1 sein (`isInt`, `sky-schema.mjs:80`); grössere Platten (`plates.scale`), `fine` 0,
  `drift` und `churn` 0 ändern das Bild, aber keine Anweisung des Shaders. Die Kruste stünde damit still und die
  Risse atmeten, aber zum vollen Preis und als Netz aus einer Formel: keine Mutterscholle, keine Bänder mit Ufer.
- **Ruhe-Bildrate (ADR 0009):** In allen vier Fassungen läuft die Bewegung über `uTime`; `frameRate.bewegt()` kennt
  sie nicht, und keine Ebene ruft `wake`. Der See holt die Bildrate in keiner Fassung aus der Ruhe (im ruhenden
  Level 30 Bilder je Sekunde, mit `?t=` steht alles). Der Unterschied ist, was jedes dieser Bilder kostet.

**Empfehlung: B, die billigste Form von «Kruste still, Glut wandert».** Bewegt wird nur, was die AD bewegt haben
will, und gerechnet wird es je Ecke statt je Bildpunkt. B hat die schärfsten Kanten, braucht keine Textur und spart
gegenüber heute rund 1,8 ms je Bild. A ist B ohne die Option: dieselben Daten, also gratis als Vergleichsfassung. C
bleibt Reserve, falls der Nutzer am Gerät mehr Bewegung in der Fläche will. D fällt weg: gleich teuer wie heute.

### 3.4 Was Blender malt und was das Spiel zeichnet (Fassung B)

| Inhalt | Panorama | Ebene | Begründung |
| --- | --- | --- | --- |
| Krustenplatten mit weichen Tonfeldern, Altkruste, **Widerschein neben den Fugen**, alle Schatten | ja | nein | gross und weich: Die Schwäche des Panoramas am Handy (rund 5 Gerätepixel je Texel) ist hier richtig |
| Fugen der Ringe 0 und 1 mit Ufer, Glutkern, Saum; Glutauge; kurze dunkle Risse | weich darunter | **Kulisse** | die AD verlangt Ufer von 1 bis 3 Pixeln: nur ein Netz ist so scharf |
| Basaltbündel, Schlot, gestürzte Säulen, Blöcke der Altkruste | nur ihr Schatten | **Kulisse** | ragen auf, lägen im Panorama schräg |
| Ufer mit Schutt, Glutsaum und Dunst, Sandhang mit Schein und Russ der Nester, Rand, Kegel, Himmel, Rauch | ja | nein | fern oder flach |
| Flammen der Feuernester am Hang | nur ihr Schein | `fireNests` | der Charakter von heute (Nutzer); von oben nicht im Bild |
| Funken an Glutauge und Schlot | nein | zweite Ebene `fireNests` (nur `embers`) | bewegen sich, höchstens 48 |
| `lavaPool`, Lava am Fels, `bakedMesh`, Blasen, Spritzer | | entfallen | |

### 3.5 Die Kulisse: ein Netz, ein Zeichenaufruf

Ein Modell mit einer Instanz in `paintedInstances`, gepackt als allgemeines Netz (`S.pack_model`), Massstab 8
(± 32 m, Auflösung 1 mm). Die Platten werden in Blender entworfen (Umrisse als Kurven, `_spline`), die Fugen sind
die Bänder dazwischen: Mittellinie, Breite je Punkt, Querschnitt mit harten Farbstufen (Muster `wege()`,
`szenen/forest/szene.py:341`). Längen und Ecken sind Schätzungen.

| Teil | Bauart | Ecken |
| --- | --- | --- |
| Fugen Ring 0, rund 180 m: Ufer, Glimmkern, Ufer | Band, 6 Ecken je Schnitt, Schritt 0,8 m | 1 350 |
| Fugen Ring 1, rund 190 m, mit Fenstern: Ufer, Kern in zwei Tönen, Ufer, warmer Saum auf der Plattenkante | Band, 10 Ecken je Schnitt, Schritt 0,6 m | 3 200 |
| Glutauge 8 × 3,5 m: Gitter von 0,35 m (trägt die Schlieren), zwei Krusteninseln, Ufer | Fläche | 350 |
| kurze dunkle Risse auf den Platten, 40 Stück | `Kulisse.strich` | 240 |
| Basaltbündel (12 stehend, 8 gestürzt), Schlotinsel mit Hornito, Fugenstern mit zwei Blöcken | Prismen, Kegelstümpfe, `block()` | 1 000 |
| Blöcke in Gruppen auf der Altkruste (24) und bei den Inseln (7) | `block()`, Kantenlicht nur zur Glut (`_fasen`) | 1 050 |
| **Summe** | | **rund 7 200 Ecken, 6 500 Dreiecke** |

Grenze: 9 000 Ecken, 8 500 Dreiecke. Das ist mehr als die Ebenen heute (6 184 Ecken, 3 788 Dreiecke) und gut die
Hälfte der Kulisse des Walds (12 925); dafür rechnet kein Bildpunkt mehr als eine Farbe. Das Netz deckt und
schreibt Tiefe. Die Bänder liegen 6 cm über dem Seespiegel, damit das Tiefennetz sie nicht durchstösst.

**Gemalt statt beleuchtet** (Muster `szenen/forest/kulisse.py`, Klasse `Kulisse`): Jede Fläche bekommt einen Ton der
Palette nach ihrer Lage: Normale nach oben kühl (Sternenlicht); Flanke warm nur, wo innerhalb von 3 m Glut liegt
(Funktion `glut(x, y)`: Abstand und Richtung zur nächsten Fuge); sonst Aubergine, nie unter L 10. Im Spiel kommen die
Farben ohne Lichtrechnung an (`light.sh` = [[1, 1, 1], 0 …], `sun`, `emit`, `gloss` = 0); das Spiel malt sie mit
`light.paint` (`skybox.js:1108` bis `:1113`). `prims: []` muss im Modell stehen (`skybox.js:763`), `self8` fällt weg.

### 3.6 Licht und Material im Panorama

- **Eine Lampe:** Sonne «Sternenlicht» mit `ob['hauptlicht'] = True`, Richtung wie heute
  (`TOP = (-0.45, 0.52, 0.72)`), kühl, Winkel 8°. `light.dir` und das Licht auf dem Brett bleiben, wie sie sind.
- **Die Glut leuchtet nur für die Kamera** (`Is Camera Ray`, `szenen/volcano/szene.py:945`); als Lichtquelle
  rauschte sie. «Warm von unten» ist gemalt: Widerschein als Verlauf im Material nach dem Abstand zur Fuge
  (Knotengruppe, Muster `mondschein()`, `szenen/forest/szene.py:525`), warme Flanken nach `glut(x, y)`.
- **Fülllicht** als Emission im Material (violett, Muster `GRUND`, `FUELLUNG` im Wald): kein Fleck unter L 10.
- **Hang und Ferne:** Sandhang rundum mit der Geometrie des Trichters von heute, neu in Terrassen und drei Tönen
  (`S.facets`); Schein und Russ der Nester gemalt statt 130 Lampen; Kegel mit `berg()` (`szenen/forest/ferne.py:101`)
  über dem Rand, der Hang läuft darunter durch; Dunst wie `luft_group()`, Rauch mit `S.cloud_mesh`. Keine Volumen.
- **Himmel:** `himmel: None`, eigener Verlauf; `plan('krater')` hat 9 Schritte. Sterne zeichnet das Spiel ab 14°.

### 3.7 Bewegung im Einzelnen

**`pulse`: die Glut bewegt sich je Ecke** (Rang 1 und 3 der AD, ein Mechanismus):

- Daten: Modellfeld `glut8`, zwei Bytes je Ecke: Stärke (0: steht still; alles ausser der Glut) und Phase (0 bis
  255 ist ein Umlauf). Blender schreibt die Phase: in den Fugen die Bogenlänge (eine Welle auf rund 20 m, sie
  wandert zum Glutauge), im Glutauge eine verzerrte Fliesskoordinate (eine Welle auf 1,5 bis 2 m: die Schlieren).
- Ebene: `"pulse": { "speed": 0.8, "amount": 0.15, "flare": [0.2, 0.25] }`: Periode 7,9 s, ± 15 % Helligkeit
  (AD: 6 bis 10 s, 10 bis 15 %); `flare` (Tempo, Stärke) ist das gelegentliche Aufglimmen.
- Shader, je Ecke: Farbe × (1 + Stärke × (`amount` × sin(`uTime` × `speed` − Phase × 2π) + Aufglimmen)). Das
  Aufglimmen ist ein schmaler Puls aus derselben Phase (positive Sinushälfte hoch 16, Periode rund 30 s): Er läuft
  die Fuge entlang und dauert an jeder Stelle rund 3 s. Gerechnet wird an der Ecke, die Kanten der Glut stehen still.
- Grenzen: Grundfarbe der Glut so, dass die Spitze unter L 60 (Ring 1) und L 46 (Ring 0) bleibt. Das Gitter im
  Glutauge (0,35 m) trägt Schlieren ab 1,4 m, weich; Rang 3 ist bei der AD «wenn billig», je Ecke kostet er nichts.
  Schärfere Schlieren: Shader je Bildpunkt nur auf dem Glutauge (1 Zeichenaufruf, rund 40 Zeilen) als Reserve.

**Feuernester am Hang** (`fireNests` wie heute, `skybox.js:1794`): Flammen und ihr Schein bleiben eine bewegte Ebene,
in fünf bis sieben Gruppen (AD) statt 130 gleichmässig gestreuter Nester. Heute gemessen für 966 Flammen, 130
Scheine und 650 Funken: von oben nicht messbar (der Hang liegt ausserhalb des Bilds), gekippt 0,06 ms, flach
0,13 ms; die Kosten hängen an der Fläche der Flammen im Bild. Plan: 250 Flammen in höchstens 40 Nestern (Grenze 400),
flach höchstens 0,1 ms, 2 Zeichenaufrufe (Flammen, Schein). `embers.count` 0: Die 50 Partikel gehören dem See.

**Funken am See** (zweite Ebene `fireNests`, nur `embers`): Steigende Funken gibt es im Spiel nur in diesem Typ,
`embers.count` gilt für alle Nester einer Ebene, und jedes Nest bekäme einen runden Schein. Darum eine eigene Ebene:
zwei Nester (Schlot 112, Glutauge 022) zu 24 Funken, `embers.height` 3 m (6 m unter dem Brett), `flames: []`,
`glow: [0, 0, 0]`. 1 Zeichenaufruf, wenn leere Netze nicht angelegt werden (Kapitel 5), sonst 3.

### 3.8 Stil und Register

`stile.py`, neuer Eintrag `krater`: wie `volcano` (`stile.py:89`), aber `saettigung` 1.25 (heute 1.5), `schatten`
(0.030, 0.018, 0.060) (violett statt fast schwarz) und `pinsel` 0.22 (heute 0.14 für Kies). `jpeg` 82 bleibt der
Hebel für `base`. `szenen/volcano/skybox.json` (nur die geänderten Teile; `board` und `sky` bleiben):

```json
  "daten": "sky/krater",
  "air": { "haze": [0.030, 0.018, 0.045], "lit": [0.10, 0.045, 0.03], "density": 0.001 },
  "layers": [
    { "type": "paintedInstances", "data": "kulisse", "pulse": { "speed": 0.8, "amount": 0.15, "flare": [0.2, 0.25] } },
    { "type": "fireNests", "data": "fires", "…": "wie heute, embers.count 0; Farben nach der AD" },
    { "type": "fireNests", "data": "funken", "speed": 0.5, "glowSize": 0.01, "glow": [0, 0, 0],
      "embers": { "count": 24, "height": 3, "size": 0.05, "color": [0.95, 0.55, 0.16] }, "…": "Rest wie heute" }
  ]
```

`air` ist Pflicht für `paintedInstances` (`sky-schema.mjs:348`). Kein `brush` (kein Pinselpass, auf keinem Gerät),
kein `camera`, kein `vorab`. `ebenen.json`: `kulisse` (ein Modell mit `glut8`, eine Instanz mit Massstab 8, `light`),
`fires` (Flammen und Nester am Hang), `funken` (`flames: []`, zwei `nests`). Kein Bild, nichts unter `hd`.

### 3.9 Wiederverwenden und neu schreiben

| Quelle | Was | Wie |
| --- | --- | --- |
| Strand, `szenen/beach/szene.py` über `S.` | `facets`, `ring_mesh`, `attrs`, `mesh`, `link`, `collection`, `_group`, `air`, `air_group`, `pack_model`, `_fan`, `cloud_mesh`, `cloud_lobes`, `only` | unverändert |
| Wald, `szenen/forest/kulisse.py` | Klasse `Kulisse` (`flaeche`, `netz`, `band`, `form`, `strich`, `felsblock`, `felsen`, `riss`), `block()`, `kiesel()`, `_fasen()` | als eigenes Modul laden (`_modul('kulisse_krater', 'forest', 'kulisse.py')`), Paletten `FELS`, `MOOS`, `KIESEL` ersetzen, `ton()` in einer Unterklasse mit zwei Richtungen |
| Wald, `szenen/forest/ferne.py` | `berg()`; Muster `luft_group`, `_stufen`, `_kurve` | `berg()` laden, die Muster abschreiben |
| Wald, `szenen/forest/szene.py` | `top_max`, `_spline`, `wege`, `spielkulisse`, `export`, `_material`, `_schluss`, `mat_ton`, `modellblatt` | als Muster abschreiben (das Modul baut beim Laden den Wald auf, nicht laden) |
| Vulkan alt | Trichter und Nester: `ring`, `along`, `wrapped` (`:94` bis `:118`), `foot_radius`, `surface`, `columns`, `_nests()` (`:261`), `build_flames()` (`:720`), `fire_model()` (`:1130`); `cameras()` (`:993`) | abschreiben, nicht laden: Die alte Datei wird nach der Abnahme gelöscht. Nester in Gruppen statt gestreut |
| Werkzeuge | `kopflos.py` (`bau`, `lauf`, `skybox` mit Vorschauwerten, `export`, `ruf`), `vorschau.py` (`satz`, `bild`, `zaehlen`), `wald_mcp.plan()`, `tests/himmel-kosten.js` | `vorschau.py` kennt nur das Moosbrett (`BRETT`, `:40`) und zählt das Objekt «Fichten nah» (`:178`): Brettfarben je Stil und Zählen ohne dieses Objekt nachführen, rund 10 Zeilen |

Neu zu schreiben: `szenen/krater/szene.py` (geschätzt 700 bis 900 Zeilen: Platten, Fugen, Inseln, gemalte
Materialien, Sandhang mit Nestern, Kegel, Himmel, Rauch, Export mit Phase der Glut und Prüfung des Kamerakegels),
`szenen/krater/formen.py` (Säule, Schlot, Band der Fuge, Glutauge; rund 150 Zeilen), der Stil-Eintrag. Es
entfallen gegenüber Wald und altem Vulkan: Backen, Lichtsonde, `self_light`, Volumen, Streuer.

## 4. Kostenrahmen (Fassung B mit Feuernestern am Hang)

Grundsatz: am Handy nicht teurer als heute, Ziel deutlich billiger. «Heute» ist für Zählwerte und Grössen Kapitel 2,
für die Bildzeit die Basis, die der Umsetzer in Etappe 0 allein und ohne Last misst.

| Grösse | Ist | Ziel | harte Grenze |
| --- | --- | --- | --- |
| `base` | 736 898 Bytes | 0,71 MB | 736 898 Bytes (heute) |
| `hd` | 3 875 088 Bytes | 3,4 MB | 3 875 088 Bytes |
| Grafikspeicher `base` / `hd` | 44 / 219 MB | 43 / 214 MB | 44 / 219 MB |
| vorab gespeichert, alle Welten (`BUDGET.precacheBytes`) | 3,87 von 4,5 MB | Vulkan nicht grösser als heute | 4,5 MB (`pack.mjs` bricht ab) |
| Zeichenaufrufe ganzes Bild, hochkant und quer | 75 | 73 (Welt 69, Kulisse 1, Hangfeuer 2, Funken 1) | 75 |
| Ecken / Dreiecke der Kulisse | 819 / 718 (`bakedMesh`) | 7 200 / 6 500 | 9 000 / 8 500 |
| Flammen am Hang, Nester | 966, 130 | 250, höchstens 40 | 400, 40 |
| Partikel | 1 118 | 48 | 50 |
| bildfüllende durchsichtige Ebenen | 1 | 0 | 0 |
| bewegte Bildfläche von oben | 100 % | höchstens 9 % (Glut) | 9 % |
| Texturen der Ebenen | 2 (Felsbild, Abstandskarte) | 0 | 0 |
| zusätzliche Renderpässe, Handy und Desktop | 0 | 0 | 0 |
| Zeit je Bild hochkant, von oben (`tests/himmel-kosten.js`) | 3,68 bis 3,82 ms (unter Last) | 2,0 ms | 2,1 ms (gleich: Welt ohne Ebenen + 0,28 ms) |
| Zeit je Bild hochkant, flach | 3,27 ms (unter Last) | 2,25 ms | Welt ohne Ebenen flach (heute 2,06 bis 2,10 ms) + 0,3 ms |
| Zeit je Bild quer, von oben | 3,35 bis 3,50 ms (unter Last) | 2,2 ms | 2,3 ms (Welt ohne Ebenen + 0,3 ms) |
| Ruhe-Bildrate (ADR 0009) | 30 | 30 | 30, erste Reaktion im nächsten Bild |

Mehr Ecken als heute sind der Preis für gezeichnete Ufer; das Mass ist die Bildzeit, und sie halbiert sich fast.
Plan für `base` (Zeichen in der Datei): `full` 420 000 (heute 502 167), `depth` 120 000 (heute 132 098; der See ist
eben), Kulisse 138 000 (7 200 Ecken zu 9 Bytes, 6 500 Dreiecke zu 6 Bytes, mal 1,33), `glut8` 19 000, Flammen und
Nester 12 000: zusammen rund 709 000, Reserve 28 000. **Das ist knapp,** und `full` ist die unsichere Zahl (ob der
neu gezeichnete Sandhang besser komprimiert als der Kies von heute, zeigt erst das Rendern). Hebel: `jpeg` 82 auf
78 (rund 40 000), Bänder im Ring 0 gröber, weniger Blöcke. Wird eine harte Grenze gerissen, wird das gemeldet.

## 5. Spielcode

**Für die Empfehlung rund 38 Zeilen in `src/seite/himmel/skybox.js`:**

- **`pulse` an `paintedInstances`, rund 30 Zeilen.** `unpackModel` (`:757`) liest das optionale Feld `glut8` (auf
  beiden Wegen: mit und ohne `prims`), `instancedModels` (`:852`) gibt es als Attribut `aGlut` weiter, der
  Ecken-Shader (`:1128`) multipliziert `vFront` und `vBack` mit der Welle aus 3.7. Dazu 3 Zeilen in `LAYER_PARAMS`
  (`sky-schema.mjs:105`). Risiko klein: Ohne `pulse` und `glut8` bleibt der Text des Shaders gleich, Wald und
  Strand sind bitgleich. Die Welle hängt an `uTime` wie Fische und Glühwürmchen: Ruhe nach ADR 0009, kein `wake`.
- **`fireNests` ohne leere Netze, rund 8 Zeilen** (`:1815`, `:1895`, `:1936`): Flammen, Schein und Funken nur
  anlegen, wenn es welche gibt. Spart 3 Zeichenaufrufe (73 statt 76). Ohne diese Zeilen läge der Vulkan über der
  harten Grenze von 75; dann müssten die Funken am See oder der bewegte Schein der Nester weichen.
- Tests: je ein Fall in `tests/logic.test.mjs` (Muster: Test zu `on`, `:2447`; Feuernester `:2435`); Bildvergleich
  `--nur welt-1-2,welt-3-4 --sprache de --groesse handy,quer`; `tests/himmel-kosten.js` für Wald und Vulkan vorher
  und nachher; `tests/leerlauf-probe.mjs --handy --sky volcano` beim Reviewer.

Zwingend nachzuführen, in jeder Fassung: `tests/logic.test.mjs:2407` bis `:2434` (der Test «Ebenen des Vulkans»
nimmt `lavaPool` und `bakedMesh` aus dem Register als Prüfling und schlägt fehl, sobald sie dort fehlen: auf einen
festen Prüfling umstellen, solange der Ebenentyp im Code steht), Kommentar `skybox.js:44` bis `:45`, README ab
Zeile 904, `CONTEXT.md`. Nur auf Entscheid nach Spielbildern: Schlieren je Bildpunkt im Glutauge (rund 40 Zeilen),
Fassung C (rund 100 Zeilen). Nach der Abnahme, eigener Commit: `lavaPool` und `lavaShore` haben keinen Nutzer mehr
(`skybox.js:1418` bis `:1643`, `:1714` bis `:1779`, rund 290 Zeilen; Schema dazu). `rockOutline` bleibt (Strand).

## 6. Etappen, Zeit, Risiken

### 6.1 Ablauf

Wie im Wald: früh ins Spiel, Prüfung an Spielbildern vor dem Endrendern. Zeiten auf diesem Rechner (CPU), aus dem
Wald hochgerechnet: Vorschau 15 bis 25 s je Bild, Standardsatz rund 17 Minuten, ganze Skybox 70 bis 90 Minuten.

| Etappe | Inhalt | Rechner | Arbeit |
| --- | --- | --- | --- |
| 0 Basis und Gerüst | Basis messen, allein und ohne Last: `himmel-kosten.js` hochkant und quer je zweimal, `leerlauf-probe.mjs --handy --sky volcano`; Ist-Bilder (von oben in acht Drehungen, flach in vier, quer). Gerüst: `szene.py`, `formen.py`, Stil, `vorschau.py` nachführen. **Gleich am alten Vulkan prüfen:** zwei Ebenen `fireNests` nebeneinander, die zweite nur mit Funken (`flames: []`, Schein null), nur Daten und `pack.mjs` | 15 min, kein Blender | 45 min |
| 1 Modelle und Code | Säulen, Schlot, Glutauge, Blöcke, ein Stück Fuge in der Palette; `pulse` und `fireNests` ohne leere Netze umsetzen und daran prüfen; Modellblatt von der Seite und von oben | 5 min | 45 min |
| 2 See | Platten entwerfen, Fugen als Bänder mit Phase, vier Inseln, gemaltes Licht; Standardsatz mit Brett und `scharf` | 20 bis 35 min (ein bis zwei Sätze) | 60 bis 90 min |
| Zwischenprüfung | Gutachter an den Vorschauen, Handy von oben zuerst | | 20 min |
| 3 Früh ins Spiel | `ebenen.json`, ganzes Bild 4096 mit 24 Abtastwerten, Tiefe, packen. Dieselbe Ansicht aus dem Spiel neben die Vorschau: Stimmen die Farben der Kulisse mit dem Panorama darunter überein? | 15 min | 30 min |
| 4 Hang und Vorabfassung | Sandhang in Terrassen, Nester in Gruppen mit Flammen, Dunst, Kegel, Himmel, Rauch; Streifen mit 12 Abtastwerten; Spielbilder neben dem Strand; Kosten messen | 35 bis 50 min | 90 min |
| **5 Gestaltungsprüfung** | an Spielbildern; Entscheide: Stärke und Tempo von `pulse`, Aufglimmen, Schlieren je Ecke oder je Bildpunkt, Zahl der Flammen; danach der Nutzer am Gerät, bewegt neben gemalt | | 30 min |
| 6 Nachbesserung | höchstens zwei Runden | je 30 bis 45 min | je 30 bis 45 min |
| 7 Endrendern | ganzes Bild 64, drei Streifen 32, malen, packen. Kein Backen, keine Sonde, keine Volumen: eher 60 als 90 Minuten (ungeprüft) | 60 bis 90 min | |
| 8 Prüfen | Tests unten, Kosten neu, Referenzen, README, Aufräumen | 30 bis 45 min | 45 min |

Zusammen rund 7 bis 9 Stunden, davon 3 bis 4 Stunden Blender. Blender gibt es nur einmal: Solange der Wald rendert,
gehen beim Vulkan nur Etappe 0 und das Schreiben der Skripte. Betroffene Tests (nur diese, nach `CLAUDE.md`):

| Test | Wer | Aufruf |
| --- | --- | --- |
| `tests/logic.test.mjs` (Register, Budget, Tests des Vulkans), `tests/offline.mjs` (neue Revision) | Umsetzer | `node --test tests/logic.test.mjs`; leichter Lauf |
| Bildvergleich Welt 4 | Umsetzer `--gpu`, Reviewer SwiftShader | `… node tests/bildvergleich.mjs --nur welt-3-4 --sprache de --groesse handy,quer` (`poco` hat diesen Ablauf nicht) |
| `tests/himmel-kosten.js`, hochkant und quer | Umsetzer (Zählwerte), Reviewer (Zeiten, allein) | Wald-ST 6.4 mit `sky=volcano` |
| `tests/leerlauf-probe.mjs --handy --sky volcano`, auch `--still` | Reviewer, allein | Ruhe 30 Bilder je Sekunde, Stillstand 0 |
| `tests/geschichte-probe.mjs` (Bild des Wagens über dem Vulkan `:2974`, Reisen über die Weltgrenzen) | Reviewer, allein | einmal vor der Abnahme. `brett-probe` und `spiegel-probe` hängen nicht an den Ebenen |

### 6.2 Risiken

| Risiko | Prüfung | Gegenmassnahme |
| --- | --- | --- |
| Farben der Kulisse weichen vom Panorama ab (das Spiel malt je Ecke, Blender mit Kuwahara) | Etappe 3, Ansicht von oben nebeneinander | Die Kulisse endet an natürlichen Rändern (Ufer, Blockfuss), nicht mitten in einer Fläche; Palette nachziehen, nur Daten |
| Der gezeichnete See wirkt am Gerät zu still | Gestaltungsprüfung, danach der Nutzer am Poco | Stufen: `pulse` stärker, Schlieren je Bildpunkt im Glutauge, zuletzt Fassung C (3.3). Das entscheidet der Nutzer am Gerät |
| `fireNests` als Funkenquelle ist so nie gelaufen (keine Flammen, Schein null, zweite Ebene des Typs) | Etappe 0, am alten Vulkan, ohne Blender | `glowParticles` als Ausweichlösung (1 Aufruf) oder keine Bewegung |
| Sterne vor Rand, Kegel oder Rauch | flach, acht Richtungen, Zoom ganz heraus, auch Menü | Regel in 3.2; Rauch und Rand unter `starsFrom` |
| Rauschen im Panorama durch leuchtende Flächen | Ausschnitt in Endqualität in Etappe 2 | Glut nur für Kamerastrahlen, Licht gemalt (3.6) |
| Vorab-Speicher, wenn der Wald nach dem Endrendern wächst | `pack.mjs` bricht ab, `tests/logic.test.mjs` | Vulkan bleibt unter heute; `jpeg` senken |
| Tiefennetz durchstösst die Bänder der Fugen | Etappe 3, flacher Blick über den See | Hub 6 cm, Seespiegel eben |
| Würfel-Level: Kamera weiter draussen | Export prüft den Kamerakegel bis 64 m | Regel in 3.2 |
| Werkzeug: `bildvergleich.mjs --gpu` auf dieser Karte, Blender endet trotz Fehler mit 0 | wie Wald-ST 4.4 | `PRISMA_GPU=Intel`; immer `--python-exit-code 1` vor `--python` |

## 7. Abstimmung mit der Art Direction

Abgeglichen mit `eckwerte.md` (21:57) und `konzept-art-direction.md` (22:01), beide Fassung 2, und den Entscheiden
des Nutzers (Lavasee bleibt; Sandhang mit Feuernestern rundum, also Hang-Fassung B der AD; Kegel an einer Stelle
über dem Rand). Übernommen: Ringe, Mutterscholle, Fugen als Bänder mit Ufer aus einer Ebene, vier Inseln, Kruste
still, Rangfolge der Bewegung, Sterne ab 14°, Rauch unter 10°. Fassung A ist die Vergleichsfassung der AD.

**Widersprüche und Vorbehalte:**

1. **Flammen am Hang.** Die AD schreibt «Feuernester gemalt», «keine Flammenebene» (2.5, 2.6, Kriterium 19). Nach
   dem Entscheid des Nutzers plane ich sie als bewegte Ebene: 2 Zeichenaufrufe, flach höchstens 0,1 ms, von oben
   nicht im Bild. Das bleibt im Kostenrahmen. Die AD muss Kriterium 19 anpassen und Gruppen, Grösse und die Ruhe
   hinter der Kopfzeile festlegen; flach steht die Schrift vor dem Hang.
2. **Partikel.** Die 50 Partikel reichen nur für die Funken am See. Die Nester am Hang haben darum keine Funken
   mehr (heute 650); das ändert ihren Charakter leicht. Mehr Partikel hiessen: Grenze der AD anheben.
3. **Aufglimmen und Wellen.** Mit zwei Bytes je Ecke ist das Aufglimmen ein heller Puls, der die Fuge entlangläuft.
   Soll ein ganzes Fugenstück am Ort aufglimmen (Wortlaut der AD), braucht es ein drittes Byte je Ecke (rund 10 KB
   in `base`). Wo sich drei Fugen treffen, sind die Phasen so zu legen, dass kein Sprung steht.
4. **Fliessen im Glutauge.** Je Ecke gibt es nur weiche Schlieren ab rund 1,4 m. Scharf gezeichnete brauchen einen
   Shader je Bildpunkt auf dem Glutauge (40 Zeilen, 1 Zeichenaufruf). Entscheid an Spielbildern.
5. **`base` knapp, mehr Ecken.** Gezeichnete Ufer für alle Fugen der Ringe 0 und 1 brauchen rund 4 900 Ecken; `base`
   liegt im Plan bei 0,71 von 0,74 MB. Die dunklen Fugen der Altkruste bleiben darum im Panorama und sind gekippt
   weich (von oben liegen sie hinter der Kopfzeile).
6. **Pinsel:** kein Pinselpass, auch am Desktop nicht (wie der Vulkan heute); die AD regelt nur das Handy.

## 8. Nicht geprüft

- Kein Blender gestartet: Längen der Fugen, Ecken der Kulisse, Renderzeiten, Grössen von `full` und `depth` sind
  Schätzungen. Die Bildzeiten von A und B sind geschätzt (Welt ohne Ebenen plus Kulisse), nicht gemessen.
- Bildzeiten nur unter Last; die Zerlegung des Sees nur hochkant. Keine Probe mit Bildtakt, nichts am Poco. Die
  Aussage zur Ruhe-Bildrate stammt aus dem Code. Fassung D ist in der Seite nachgestellt (Shader ohne Blasen und
  Uferkarte, Netze ausgeblendet), nicht über `skybox.json` gepackt.
- `pulse` gibt es noch nicht. Zwei Ebenen `fireNests` nebeneinander, `fireNests` ohne Flammen, `paintedInstances`
  ohne `self8` und mit `sh` = 1 sind im Spiel nicht gelaufen. Ob im Vulkan Würfel-Level vorkommen (3.2 deckt sie).

**Messungen:** `GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=volcano' sh tools/leise.sh timeout -k 30 420 node
tests/screenshot.mjs <name> 393 873 500 "$(cat <skript>)"`. Skripte und Rohwerte (vergänglich) in
`C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\vulkan-technik\` (`see-zerlegung.js`, `kosten-vulkan.js`).
