# Wald-Skybox neu: Szene und Technik

Bauplan für den Umsetzer. Stand 1.1.2027, Branch `feature/skybox-wald`. Gestaltung (Tageszeit, Palette, Motiv) legt das
zweite Konzept fest; wo dieser Plan dafür Werte nennt, sind es Startwerte, die technisch geprüft sind.

Zwei Vorgaben des Nutzers stehen gleichrangig über allem:

1. «das wichtigste bei diesem umbau ist, dass die skybox danach professionell aussieht als wäre sie von einem der
   renomiertesten gamestudios der welt»
2. Rechenleistung und Grösse dürfen nicht wachsen, das Spiel soll «möglichst effizient und mit möglichst tiefen
   akkuverbrauch» laufen.

Daraus folgt die Linie dieses Plans: Die sichtbar bessere Lösung gilt, solange sie im Kostenrahmen von Kapitel 6
bleibt. Der Strand ist das Vorbild für das Aussehen, nicht für die Kosten.

Was gemessen ist, steht als Zahl da. Was hochgerechnet oder ungeprüft ist, ist so bezeichnet.

## Kurzfassung

- **Neubau** `tools/blender/szenen/forest/szene.py` mit dem Stil `forest`, nach dem Muster von Vulkan, Wüste und Dorf
  (`S = _strand()`, Funktionen des Strands wiederverwenden). `wald_scene.py` und der Stil `anime` bleiben bis zur
  Abnahme unberührt.
- **Ebenen neu:** `bakedMesh` (kantige Felsköpfe), `paintedInstances` (Fichten, beleuchtet wie im Panorama),
  `glowParticles` (nur bei Dämmerung). `toonInstances` und `mistSheets` entfallen.
- **Spielcode:** keine Änderung unter `src/` nötig. Nur Daten, `skybox.json`, `stile.py` und Skripte unter
  `tools/blender/`.
- **Fichte:** aus den Teilen, die `paintedInstances` schon kennt (`rohr`, `blatt`). Ein Entwurf ist gebaut und
  gerendert: 744 Dreiecke, 1061 Ecken, rund 5 KB je Modell, liest sich von oben und von der Seite als Körper mit
  Astlagen und Lichtseite (Anhang A).
- **Kosten:** Download kleiner als heute (Ziel base höchstens 1,40 MB statt 1,44 MB), Zeichenaufrufe und Dreiecke
  höchstens wie heute, kein bildfüllender Nebel mehr, am Handy kein Pinselpass.
- **Blender 5.3.1:** Die Skripte laufen. Cycles findet auf diesem Rechner nur die eingebaute Intel Arc 140T (oneAPI),
  kein OptiX. Mit den unveränderten Skripten rendert Cycles auf der CPU. Ganze Skybox hochgerechnet 70 bis 90 Minuten.

## 1. Wie der Strand zu seinem Aussehen kommt und was der Wald anders macht

### 1.1 Strand

| Baustein | Wo | Wirkung |
| --- | --- | --- |
| Farben der Szene bleiben | `stile.py:46` bis `57`: kein `stops`, `saettigung 1.25`, `schatten (0.030, 0.030, 0.075)`, `licht (1.0, 0.9, 0.76)` | satte Farben, Schatten blauviolett statt schwarz, helle Töne warm. `anime.grade()` (`anime.py:320`) nimmt ohne `stops` den Zweig Sättigung, Schattenfarbe, Lichtfaktor |
| echtes Licht | `szenen/beach/szene.py:964` bis `970`: Sonnenlampe 7° hoch, `SUN_COLOR (1.0, 0.56, 0.30)`, Himmel als Licht (`SKY_LIGHT 0.35`), `sun_lamp()` (`:1090`) mit `ob['hauptlicht'] = True` | jede Fläche hat eine Licht- und eine Schattenseite |
| Grundlicht im Material | `mat_ground()` (`:380`): Emission = eigene Farbe × (0.55, 0.65, 1.0) × `AMBIENT 0.35`; Pflanzen und Fels `PLANT_AMBIENT 0.18` (`:623`) | kein Schatten läuft zu |
| Luftperspektive als Shader | `air_group()` (`:1031`): Emission nach Strahllänge, nur für Kamera- und Glanzstrahlen | Tiefe ohne rauschendes Volumen |
| kantige Formen | `facets()` (`:127`) im Gelände (`ground()` `:145`), `boulder()` (`:580`): Ikosphäre mit 14 Schnitten `bisect_plane`, `set_sharp_from_angle(25°)` | klare Flächen, die der Pinsel zu Farbfeldern zusammenzieht. Das ist der Zeichenstil der Inseln im Hintergrund |
| Laub als Geometrie | `szenen/beach/pflanzen.py`: `Builder`, Teile `rohr`, `blatt`, `fieder` | Blender und Spiel zeichnen dieselben Formen |
| gerenderter Himmel | `sky_group()` (`:986`), Wolken als Volumen (`build_clouds()` `:1224`), `himmel: None` | Himmel und Land aus einem Licht |
| Malen | `anime.stylize()` (`anime.py:344`): anisotroper Kuwahara, Radius `px_per_deg × 0.28` | Pinselstriche |
| nahe Pflanzen im Spiel | Ebene `paintedInstances` (`src/seite/himmel/skybox.js:1038`): Licht je Ecke aus der Lichtsonde (`light_probe()` `:1533`, `plant_light()` `:1590`), Sonne mal Eigenschatten (`self_light()` `:1362`), danach gefärbt wie `anime.grade` | nahe Pflanzen sehen aus wie die gemalten im Panorama |
| nahe Felsen im Spiel | Ebene `bakedMesh` (`skybox.js:1165`): Licht in Blender gebacken und gemalt (`bake_near_rocks()` `:1784`) | kantige Felsen mit Licht und Schatten, scharf auch am Handy |
| Pinsel im Spiel | `createBrushPass` (`src/seite/bildschritte.js:134`), Ebene mit `"brush": true` | Palmwedel werden zu ruhigen Flächen |

### 1.2 Wald heute

| Baustein | Wo | Folge |
| --- | --- | --- |
| Verlauf nach Helligkeit | `stile.py` Stil `anime` mit `stops`, `belichtung 5.5` | alles liegt auf einer blaugrünen Farbleiter, Materialfarben gehen verloren |
| gemalter Ersatzhimmel | `himmel: 'mondnacht'`, `anime.anime_sky()` (`anime.py:211`), Masken | Himmel und Land haben kein gemeinsames Licht |
| Fichten aus Zweigröhren | `wald_lib.spruce()`: 5 278 bis 90 216 Flächen je Vorlage, 88 544 Instanzen | fransige Silhouetten, keine lesbaren Flächen, unruhige Tiefe (`depth.png` 276 KB, Strand 83 KB) |
| nahe Fichten als Scherenschnitt | Ebene `toonInstances` (`skybox.js:940`): zwei Tonstufen aus `palette`, kein Licht der Szene, kein Pinsel | flach, passt nicht zu gemalten Flächen |
| runde Felsen | `wald_scene.blob()` | keine Kanten |
| harte lange Mondschatten | Lampe «Mond» 31° hoch, ohne Grundlicht | schwarze Streifen prägen den Boden, am Handy das halbe Bild |
| Nebel als Volumen und als Ebene | Zylinder «Nebel», «Dunst …», dazu `mistSheets` (`skybox.js:1376`) | zwei bildfüllende durchsichtige Scheiben mit Rauschen je Pixel |

Der Unterschied in drei Sätzen: Der Strand rendert eine farbige, echt beleuchtete Szene aus kantigen Körpern und
malt sie, der Wald drückt eine fransige Szene nachträglich auf eine Farbleiter. Am Strand rechnet das Spiel für
nahe Pflanzen und Felsen dasselbe Licht wie Blender, im Wald stehen unbeleuchtete Scherenschnitte vor dem Panorama.
Der Strand hat warmes Licht gegen kühle Schatten, der Wald nur Helligkeit.

### 1.3 Was das Handy vom Panorama sieht

Das bestimmt, wohin der Aufwand gehört.

- Das Handy lädt keine Streifen (`PANO.hd: !IS_MOBILE && …`, `skybox.js:55`). Es sieht nur `full.jpg` 4096 × 2048,
  also 11,4 Pixel je Grad.
- Hochformat (`fitCameraDistance()`, `src/seite/kamera.js:82`): Sichtfeld 44° senkrecht, Neigung 0,46 rad von der
  Senkrechten, Abstand 28 m (393 × 873). Die Kamera steht 25 m über dem Brett und 12,4 m daneben.
- In der Ausgangsansicht zeigt das Handy **nur Boden im Umkreis von etwa 30 m** um das Brett. Kein Horizont, kein
  Himmel, keine Berge.
- Flachster Blick (`phiMax 1.4`): Der obere Bildrand liegt im Hochformat 12° über dem Horizont, im Querformat 6°.
  Mehr Himmel sieht man im Level nie. Das Menü schaut in den Himmel, dort zählt er.
- Ein Pixel von `full.jpg` ist am Boden unter dem Brett 2,3 cm gross, in 30 m Abstand 4,6 cm. Die Handykamera sieht
  das 1,4 bis 2,3 fach vergrössert (Gerätepixel bei Pixelverhältnis 2). Das Panorama ist am Boden also weich.
  **Schärfe am Handy kommt nur aus den Ebenen, die das Spiel selbst zeichnet.**

Folgen für den Bauplan: Die Lichtung unter dem Brett und die Fichten von oben sind das Hauptbild. Der Boden im
Panorama braucht grosse, ruhige Formen, die weich noch stimmen. Ferne und Himmel müssen gut sein, aber nicht teuer.

## 2. Bauplan der neuen Waldszene

Koordinaten: Blender (x, y, z) = Spiel (x, −z, y). Brett im Ursprung, Kantenlänge 9,8 m, Höhe 0. Mittelpunkt des
Panoramas `PANO_CENTER = (0, 0, 3)` wie überall. Die Ausgangsansicht schaut im Spiel nach −z, in Blender nach +y.

### 2.1 Bühne und Massstab

Das Brett schwebt über einer Lichtung in einem Bergwald an einer Hangschulter: zur einen Seite fällt ein Tal mit
Dunst ab, zur anderen steigt der Hang zu Felsen und Gipfeln.

| Zone | Abstand vom Brett | Boden (Blender z) | Inhalt | Wer zeichnet |
| --- | --- | --- | --- | --- |
| A Lichtung | 0 bis 9 m | −13 ± 0,4 | Moos, flache Felsplatten, Bachlauf mit Gumpe, Farne, Steine unter 0,8 m | Panorama |
| B Saum | 9 bis 20 m | −13 bis −11 | Jungfichten 2 bis 4 m, zwei bis drei Felsköpfe 2 bis 4 m | Spiel (Ebenen), Schatten und Boden im Panorama |
| C Bestand | 20 bis 48 m | −11 bis −8, Terrassen | Fichten 5 bis 9 m in Gruppen mit Lücken | Spiel |
| D Mittelgrund | 48 bis 300 m | Talseite bis −40, Bergseite bis +30 | Fichten 8 bis 14 m, Felsrippen | Panorama |
| E Ferne | 300 m bis 3 km | drei Kammlinien hintereinander | Wald als Farbe des Geländes, Fichten nur auf den Kammlinien | Panorama |
| F Gipfel | 3 bis 12 km | kantige Gipfel, höchstens 9° über dem Horizont | Fels, Schneeflecken, Licht | Panorama |

Heute sind die nahen Fichten 2,7 bis 4,8 m hoch und es sind 1464. Neu sind sie etwa doppelt so hoch und es sind
höchstens 400. Das Brett wirkt damit grösser über einem echten Wald statt über Spielzeugbäumen, und jede Fichte
bekommt genug Fläche im Bild für Astlagen.

**Kamerakegel (harte Regel).** Die Kamera dreht frei und kommt im Hochformat bis 34,5 m neben das Brett und bis 3,8 m
hinunter (Zoom 0,8 bis 1,25, `phiMax 1.4`). Darum gilt für Gelände, Felsen und Wipfel:

- Abstand r bis 38 m: Oberkante höchstens −1,5 m.
- weiter aussen: Oberkante höchstens −1,5 + 0,35 × (r − 38) m.
- Gelände innerhalb von 40 m höchstens −6 m.

Damit braucht der Wald kein `camera.stops`: Die Kamera bleibt rundum frei wie heute. Die Regel gehört als Funktion
`top_max(r)` in `szene.py`, der Streuer kürzt die Höhe damit (heute `wald_scene.tree_points()`:
`h = min(h, -2 - z + 0.08 * max(rr - 25, 0))`), und der Export prüft sie noch einmal und bricht bei Verstoss ab.

### 2.2 Gelände

Eigene Funktion `ground(x, y)` in `szenen/forest/szene.py` nach dem Muster `szenen/beach/szene.py:145`. Nicht
`wald_lib.terrain()` weiterverwenden: Es ist auf Nebelmeer und Alpenkette gebaut.

- Grundform: Mulde (Zone A) plus Hang. Talseite Richtung Spiel −z und −x, Bergseite Richtung +x und +z. So schaut die
  Ausgangsansicht ins Tal, und der Hang hinter der Kamera fängt das Licht.
- Fels: `S.facets(x, y, cell, seed)` (`szenen/beach/szene.py:127`) für Felsrippen und Terrassenkanten. Zellen 2,5 m
  in Zone A und B (Stufen höchstens 0,5 m, das trägt das Tiefennetz), 12 bis 30 m in D, 400 bis 900 m für die Gipfel.
  Dazu die Stufen und Risse wie am Strand (`:198` bis `207`).
- Netz: `S.ring_mesh()` (`:225`) mit 1024 Segmenten, Radien 1,5 m bis 14 km, Attribute fürs Material wie
  `terrain_mesh()` (`:243`). Der Strand hat 1,66 Millionen Ecken, das ist die Grössenordnung.
- Material nach `mat_ground()` (`:380`): Farben aus Attributen (Moos, Nadelstreu, Fels, Alpweide, ferner Wald),
  Emission als Grundlicht, `S.air()` für die Luftperspektive.
- Fusspunkt (Nadir): Im Umkreis von 6 m um (0, 0) nur ruhige Fläche ohne harte Kontraste (Moos, Wasser der Gumpe).
  Dort staucht das Equirect, Pinselstriche würden als Strahlen sichtbar.
- Schatten am Boden: Sie sind im Panorama gebacken. Weich halten: Sonnenwinkel der Lampe 2° statt 0,6°.

### 2.3 Fichten

**Empfehlung: Fichte aus Ästen als gefaltete Sechsecke**, gebaut mit `Builder` aus `szenen/beach/pflanzen.py`:
Stamm als `rohr`, jeder Ast ein `blatt` mit nach unten gefalteten Schultern (Dachform). Jeder Ast hat so zwei Flächen,
eine im Licht, eine im Schatten. Unten hängen die Äste (−40°), oben steigen sie (+8°), je Lage 9 bis 5 Äste plus eine
kürzere, steilere Zwischenlage.

Warum diese Bauart:

- `paintedInstances` versteht sie ohne Änderung: `unpackModel()` (`skybox.js:757`) entpackt `blatt` und `rohr`, der
  Fragment-Shader rundet das Sechseck zur Zunge (`aShape`, `skybox.js:1138`), `self_light()` rechnet je Ast, wie viel
  Himmel und Sonne er durch die eigene Krone sieht. Die unteren Lagen werden innen dunkel, die Spitzen hell.
- Sie ist klein: `pack_prims()` (`szenen/beach/szene.py:1460`) braucht 28 Bytes je Ast.
- Sie ist für Blender und Spiel dieselbe Geometrie.

Gemessen am Entwurf (Anhang A, Bilder `fichte_nah_gemalt.png`, `fichte_handy_gemalt.png`, `fichte_flach_gemalt.png`
im Ordner von Kapitel 7.4):

| Modell | Ecken | Dreiecke | Teile | gepackt |
| --- | --- | --- | --- | --- |
| Fichte, `detail 1.0` | 1061 | 744 | 1 Rohr, 171 Äste | rund 4,9 KB |
| Jungfichte, `detail 0.6` | 473 | 352 | 1 Rohr, 73 Äste | rund 2,2 KB |
| Fichte heute (`wald_spielbaum.spruce_tiers()`) | 241 bis 337 | 422 bis 602 | Netz mit Normalen | rund 3,5 KB |

Der Entwurf ist ein Machbarkeitsbeweis, kein fertiges Modell. Für die Gestaltungsprüfung nachzuarbeiten: Umriss
unregelmässiger (einzelne lange Äste, Lücken), Wipfel schlanker, unterste Lage breiter, Stamm nur unten sichtbar.

Modelle fürs Spiel (`GAME_VARIANTS`): 3 Fichten, 1 Jungfichte, 1 Dürrständer (nur Röhren). Zusammen rund 25 KB. Fünf und nicht mehr, weil jedes Modell ein Zeichenaufruf ist (Kapitel 6.2). Drehung, Höhe, Breite und Ton je Instanz sorgen für Abwechslung.

Anzahl und Staffelung:

| Bereich | Anzahl | Höhe | Abstand der Stämme | Modell |
| --- | --- | --- | --- | --- |
| Saum, 9 bis 20 m | 40 bis 60 | 2 bis 4 m | 2,2 m | Jungfichte, kleine Fichten |
| Bestand, 20 bis 48 m | 260 bis 320 | 5 bis 9 m, Regel Kamerakegel | 3,6 m, Dichte mit `fbm` moduliert, 30 % Lücken | 3 Fichten, 5 % Dürrständer |
| Mittelgrund, 48 bis 150 m (Panorama) | rund 2 500 | 8 bis 14 m | 4,5 m | dieselben Modelle |
| 150 bis 700 m (Panorama) | rund 12 000 | 10 bis 16 m | 6 m | `detail 0.6` |
| Kammlinien (Panorama) | rund 2 000 | 12 bis 18 m | nur auf den Graten | `detail 0.6` |

Streuen mit `S.instancer()` (`:838`) und Punktnetzen wie `build_plants()` (`:887`): ferne Fichten im Objekt «Fichten»,
nahe im Objekt «Fichten nah» in der Sammlung «Spiel» (`visible_camera = False`, Schatten bleiben). Heute hat die
Szene 88 544 ferne Instanzen und 11 262 im Unterholz, neu rund 17 000.

`R_NEAR = 48` (heute 60, Strand 45). Näher zeichnet das Spiel. Der Wert ist in Etappe 4 zu prüfen: flacher Blick aus
acht Richtungen, ob Fichten im Panorama direkt hinter der Grenze schräg liegen. Wenn ja: 55.

### 2.4 Felsen

- Block: `S.boulder(seed)` (`:580`) unverändert. Sechs Vorlagen, Kanten scharf ab 25°.
- Material: eigene Fassung von `mat_rock()` (`:650`) in Waldfarben (nach oben gewandte Flächen heller, Flechten, Moos
  auf flachen Flächen). Der Vulkan macht es vor: `szenen/volcano/szene.py:424`.
- Felsköpfe im Spiel (`bakedMesh`): zwei bis drei Gruppen in Zone B und C, eine davon als Blickfang in der
  Ausgangsansicht (Spiel −z, 14 bis 24 m). Bauen wie `build_near_rocks()` (`:926`): ein Netz «Felsen nah» aus dem
  Gelände der Gruppe und vervielfachten Blöcken, Materialien «Boden nah» und «Fels». Backen und Exportieren nach dem
  Muster des Vulkans (`szenen/volcano/szene.py:1052` ff.), nicht mit den Funktionen des Strands: die schreiben fest
  nach `out/beach` (`szenen/beach/szene.py:1790`, `:1839`, `:1886`, `:1947`, `:1952`).
- Grenze: höchstens 6 000 Ecken und 9 000 Dreiecke (Strand 16 257 Ecken). Textur 1024² für den Desktop
  (`rocks_hd.jpg`), 512² für alle (`rocks.jpg`).
- Ohne `view`, `viewTexture`, `viewData` beginnen (Ansicht vom Mittelpunkt, am Strand 118 KB plus 26 KB im Download).
  Wirkt das gebackene Licht fleckig, ist das die Nachbesserung, mit diesen Kosten.
- Alles unter 1 m Höhe (Platten, Stufen, Steine) gehört ins Gelände und damit ins Panorama.

### 2.5 Unterwuchs

Farne, Heidelbeerpolster, Grasbüschel, kleine Steine, liegendes Holz: als Instanzen in Blender, für die Kamera
sichtbar, also **im Panorama**. Sie sind niedriger als 0,8 m, vom Mittelpunkt aus gesehen liegen sie nicht schräg.
Im Spiel kosten sie nichts. Modelle: `pflanzen.shrub()`, `pflanzen.grass()`, `pflanzen.driftwood()` mit Waldfarben,
dazu ein Farn aus `fieder`-Streifen. Dicht in Zone A und B (dort schaut das Handy hin), ab 60 m keine mehr.

### 2.6 Wasser und Nebel

- Wasser: ein Bachlauf mit einer Gumpe (3 × 5 m) in der Lichtung, neben dem Fusspunkt. Nur im Panorama, als Fläche
  mit dunklem Grund und Spiegelung des Himmels. Keine Ebene `waterSurface`, keine Wassermaske (`wasser` fehlt im
  Stil). Es ist ein ruhiger, heller Fleck im Hauptbild des Handys und kostet im Spiel nichts.
- Nebel: Talnebel und Dunst im Shader, nicht als Volumen und nicht als Ebene. `air_group()` (`:1031`) um einen
  Höhenanteil erweitern (eigene Fassung in `forest/szene.py`): Dichte steigt unter einer Höhe `MIST_TOP` (Start
  −25 m) und mit dem Abstand. Das rauscht nicht und rendert schnell.
- `mistSheets` entfällt. Damit braucht das Register kein `fog` mehr (`tools/sky-schema.mjs:352` verlangt es nur für
  diese Ebene), und `pack.mjs` muss nicht geändert werden (es liest `fog` nur aus `trees.json`, `pack.mjs:103`).
- Nur wenn die Gestaltungsprüfung mehr Tiefe zwischen den fernen Kämmen verlangt: zwei bis drei Nebelbänke als
  Volumen jenseits von 300 m (`S.mat_cloud()`), Kosten: Renderzeit.

### 2.7 Berge

Drei Kammlinien (400 m, 900 m, 2 km) und eine Gipfelgruppe (4 bis 10 km) in Blickrichtung der Ausgangsansicht, kantig
mit `S.facets()`. Jede Kammlinie eine Stufe heller und kühler (Luftperspektive, `AIR_DIST` Start 2600 m). Gipfel
höchstens 9° über dem Horizont: so bleiben sie unter der Oberkante der Streifen (`streifen` Standard 10°) und im
Bild des flachen Blicks. Das ist die direkte Übertragung der Inseln im Hintergrund des Strands (`ISLETS`, `:37`).

### 2.8 Himmel und Wolken

`himmel: None`, gerenderter Himmel nach `sky_group()` (`:986`) und `world()` (`:1065`). Wolken als Volumen nach
`build_clouds()` (`:1224`), eigene Liste mit 8 bis 12 Haufen hinter den Gipfeln und 12 kleinen am Horizont (Strand: 10
grosse, 26 kleine). Eigene Fassung der Funktion in `forest/szene.py`, sie liest die Liste `CLOUDS` des Moduls.
Sammlung «Volumen», damit `wald_export.flat()` sie für die Tiefe ausblendet.

### 2.9 Licht

- Ein Hauptlicht als Sonnenlampe mit `ob['hauptlicht'] = True` (`sun_lamp()` `:1090`). Ohne diese Eigenschaft sucht
  `wald_export.scene_light()` die Lampe «Mond» (`wald_export.py:172`) und bricht ab.
- Richtung: Azimut wie heute, also aus Spiel −x mit einem Anteil +z (heute `light.dir` = [−0.82, 0.51, 0.26]). Das
  Licht kommt in der Ausgangsansicht von links vorn, Flächen zur Kamera sind beleuchtet, das Moosbrett
  (`boardMoonlight`) behält seine Lichtrichtung. Das Hauptlicht des Spiels (`keyLight` bei (2.5, 15, 6), dreht mit
  der Kamera) beleuchtet nur Brett und Elemente.
- Höhe: Start 34°. Schatten sind dann 1,5 mal so lang wie die Fichte hoch. In Etappe 2 drei Fassungen vergleichen
  (26°, 34°, 42°). Der Strand hat 7°, das geht im Wald nicht: Die Lichtung läge ganz im Schatten.
- Werte zum Start (Abendlicht): `SUN_STRENGTH 4.2`, `SUN_COLOR (1.0, 0.60, 0.34)`, `SKY_LIGHT 0.45` (dunkleres
  Gelände als Sand braucht mehr Aufhellung), `AMBIENT 0.30`, `PLANT_AMBIENT 0.18`.
- Farben zum Start (linear), im Entwurf erprobt: Nadeln dunkel (0.012, 0.050, 0.042), hell (0.085, 0.16, 0.06),
  Rinde (0.055, 0.038, 0.028), Moos (0.11, 0.17, 0.05), Nadelstreu (0.16, 0.13, 0.07).
- Fällt die Gestaltung auf Nacht: dieselbe Szene, Hauptlicht kühl (0.80, 0.87, 1.0), `belichtung` um 5, `licht`
  (0.92, 0.97, 1.0). Der Bauplan ändert sich nicht. Der Kontrast warm gegen kühl, der den Strand trägt, fehlt dann
  und muss aus Glühwürmchen, Gipfellicht oder Wasser kommen.
- Abhängigkeit: Das Moosbrett ist in Nachtfarben gehalten (`skybox.json`, `board.moss`, `moon`, `moonRim`). Bei
  Abendlicht muss es nachgefärbt werden. Das sind nur Daten: `node tools/blender/pack.mjs forest --brett`.

### 2.10 Was Blender ins Panorama rendert und was das Spiel zeichnet

Grundsatz: ins Panorama backen, was geht. Als Ebene nur, was vom Mittelpunkt aus schräg läge oder sich bewegt.

| Inhalt | Panorama | Ebene im Spiel | Begründung und Kosten |
| --- | --- | --- | --- |
| Gelände, Platten, Bach, Unterwuchs, alle Schatten | ja | nein | liegt flach auf dem Tiefennetz, kostet nur Textur |
| Fichten ab 48 m, Berge, Himmel, Wolken, Dunst | ja | nein | Parallaxe klein |
| Fichten bis 48 m | nur ihr Schatten | `paintedInstances` | stehen hoch und nah: lägen schräg. 5 Modelle = höchstens 5 Zeichenaufrufe, höchstens 60 000 Dreiecke im Bild |
| Felsköpfe über 1,5 m | nur ihr Schatten | `bakedMesh` | wie oben. 1 Zeichenaufruf, höchstens 9 000 Dreiecke, 1 Textur 512² |
| Glühwürmchen | nein | `glowParticles`, 40 Punkte | bewegen sich. 1 Zeichenaufruf. Nur bei Dämmerung oder Nacht, bei Tageslicht weglassen |
| Nebelschwaden | im Shader der Szene | entfällt | heute zwei bildfüllende Scheiben mit Rauschen je Pixel |
| Pinselstriche über den Fichten | ja (Panorama) | Desktop ja, Handy aus | siehe Kapitel 6.3 |

### 2.11 Änderungen am Code

Unter `src/` nichts Zwingendes. Nachzuführen ist nur der Kommentar zum Wald in `skybox.js:39` bis `40`.

| Datei | Änderung | Umfang |
| --- | --- | --- |
| `tools/blender/szenen/forest/szene.py` | neu | rund 1 100 Zeilen wie Vulkan und Wüste |
| `tools/blender/szenen/forest/fichte.py` | neu, Modelle (Anhang A als Start) | rund 120 Zeilen |
| `tools/blender/szenen/forest/skybox.json` | `daten`, `sky`, `air`, `brush`, `layers` (Kapitel 3.2) | Daten |
| `tools/blender/stile.py` | Eintrag `forest` (Kapitel 3.1) | 14 Zeilen |
| `tools/blender/wald_render.py` | Ansicht fürs Handy (Kapitel 4.1) | rund 10 Zeilen |
| `tools/blender/kopflos.py` | neu, Läufe ohne MCP (Kapitel 7.3, Anhang C) | rund 50 Zeilen |
| `tools/blender/wald_mcp.py` | Liste der Schritte als eigene Funktion `plan(stil)` herauslösen, damit `kopflos.py` sie nutzt | rund 10 Zeilen |
| `tests/himmel-kosten.js` | neu, Messskript (Anhang D) | rund 50 Zeilen |
| `README.md`, `CONTEXT.md` | Abschnitt Wald der Pipeline, Tabelle der Tests | Text |

Funktionen des Strands, die über `S.` unverändert nutzbar sind: `facets`, `ring_mesh`, `attrs`, `mesh`, `link`,
`collection`, `boulder`, `instancer`, `points`, `air`, `air_group`, `sky_group`, `cloud_mesh`, `cloud_lobes`,
`mat_cloud`, `pack_model`, `pack_prims`, `pack_tubes`, `_self8`, `_fan`, `sun_visibility`, `rock_arrays`, `only`.

Funktionen, die Werte des Strands fest lesen und darum als eigene Fassung in `forest/szene.py` gehören (Vorbild
Vulkan): `self_light` (liest `SUN_ELEV` des Strands, `:1373`), `game_models` (`KINDS`, `PLANT_COLORS`,
`GAME_VARIANTS`), `light_probe` (`WALD_STIL = 'beach'`, `:1539`, Standort `at`), `plant_light` (`stil('beach')`,
`:1595`), `near_plants` (Gelände und Sonne des Strands), `bake_near_rocks`, `rock_model`, `rock_view`, `export`.
Kleiner wäre, diesen Funktionen im Strand einen Parameter zu geben. Das berührt aber die Szene des Strands, die
fertig ist. Darum: eigene Fassungen.

Nach der Abnahme (eigener Commit, nicht Teil des Umbaus): `toonInstances` und `mistSheets` haben dann keinen
Nutzer mehr (`skybox.js:940` bis `1019`, `:1376` bis `1410`, Schema `sky-schema.mjs:100`, `:171`, `:352`), ebenso
`wald_spielbaum.py`, der Stil `anime` und die Sonderfälle aus Kapitel 5.

## 3. Stil-Einstellungen

### 3.1 `tools/blender/stile.py`, neuer Eintrag

```python
    # Bergwald im Abendlicht, gemalt wie der Strand: Farben der Szene, warmes Licht, Schatten blauviolett
    'forest': {
        'belichtung': 1.25,   # dunkleres Gelände als Sand; einstellen, bis besonntes Moos in der Anzeige 0.55 bis 0.65 hat
        'saettigung': 1.2,
        'schatten': (0.028, 0.034, 0.078),
        'glut': (1.0, 0.88, 0.70),
        'himmel': None,
        'licht': (1.0, 0.92, 0.78),
        'knie': 0.72,
        'spitze': 0.88,
        'rauschen': 0.008,
        'volumen': 3,         # Wolken; der Strand hat 4
        'jpeg': 88,           # Hebel für die Grösse von full.jpg (Standard 90)
    },
```

Nicht gesetzt: `stops` (das ist der Kern des Umbaus), `wasser`, `maske`, `streifen` (Gipfel bleiben unter 10°),
`pinsel` (0,28° wie überall), `proben` (erst wenn der Entrauscher feine Astspitzen frisst: `(96, 48)`).

Zu prüfen nach dem ersten ganzen Bild: `panorama.peak` in `sky.json` unter 0,95 (`BLOOM_THRESHOLD = 1.0` in
`tools/sky-schema.mjs`), sonst glüht der Himmel im Spiel.

### 3.2 `tools/blender/szenen/forest/skybox.json`

```json
{
  "format": 1,
  "id": "forest",
  "name": "Wald",
  "order": 30,
  "daten": "sky/forest",
  "sky": { "stars": 0 },
  "board": { "type": "moss", "…": "zuerst unverändert, nach der Gestaltungsprüfung nachfärben" },
  "air": { "haze": [0.40, 0.46, 0.50], "lit": [0.66, 0.56, 0.42], "density": 0.003 },
  "brush": { "size": 0.28, "uniformity": 4, "sharpness": 0.8, "eccentricity": 1.0, "mobile": 0 },
  "layers": [
    { "type": "bakedMesh", "data": "rocks", "fade": [0.5, 0.99], "ground": [0, 0] },
    { "type": "paintedInstances", "data": "flora", "brush": true },
    {
      "type": "glowParticles", "data": "flora", "count": 40, "seed": 17, "ring": [9, 28], "aboveFog": 1,
      "spread": 3, "lift": [0.6, 2.5], "yMax": -1.5, "ceiling": -1.0, "size": 9,
      "color": [1.0, 0.85, 0.35], "halo": [0.5, 0.4, 0.15]
    }
  ]
}
```

- `id` bleibt `forest`: Spielstände, Welten und Tests hängen daran.
- `daten`: der Stilname ist zugleich Ordner unter `szenen/`, `out/` und `sky/` (`wald_mcp.scene()`,
  `wald_mcp.py:126`). Darum `forest` und `sky/forest`.
- `air.haze`: Farbe der fernen Luft. Nach dem ersten Panorama aus `sky.json` ablesen (Ring am Horizont) und
  eintragen. `paintedInstances` mischt sie nach `light.airDist` ein. `air` ist Pflicht für diese Ebene.
- `brush`: Pflicht, sobald eine Ebene `"brush": true` hat (`sky-schema.mjs:333`). `"mobile": 0` schaltet den Pass am
  Handy aus. Das ist der Entscheid aus Kapitel 6.3, er fällt endgültig in der Gestaltungsprüfung.
- `camera`: fehlt. Die Regel Kamerakegel (2.1) ersetzt es.
- `fog`: fehlt im Register, weil `trees.json` fehlt. `glowParticles` kommt ohne aus: Es liest `data.instances` und
  nimmt ohne elftes Feld keine Nebelgrenze (`skybox.js:1328`).
- `sky.stars`: 0 bei Abendlicht, 0.3 mit `starsAboveHorizon` bei Nacht.
- `vorab`: nicht setzen. Die Skybox bleibt vorab gespeichert wie heute, ihr base wird kleiner.
- `light` steht nicht hier: `plant_light()` schreibt es in `ebenen.json` (`sh`, `sun`, `emit`, `translucent`,
  `airDist`, `gloss`, `paint`). Für die Fichte `translucent` 0.15 statt 0.3 (Nadeln scheinen weniger durch als Laub).

## 4. Etappen

### 4.1 Vorschau vor jedem langen Lauf

`wald_render.py view` kennt nur das Querformat (`phi = 0.86 + offset`, `r, lead = 14.36, 0.35`, Sichtfeld 32°) und
schreibt nach `out/<stil>/`. Für das Handy braucht es: Sichtfeld 44°, `phi 0.46`, Abstand 28, Bild 393 × 873. Zwei
Wege:

- `wald_render.py` um ein Format erweitern (Argument `handy` vor dem Namen: andere Konstanten, sonst gleich), oder
- das Skript aus Anhang B nehmen (`vorschau.py`, unter 5.3.1 gelaufen). Es blendet die Sammlung «Spiel» ein, malt
  mit `anime.stylize` und schreibt in einen eigenen Ordner.

Standardsatz an Vorschauen (immer dieselben, damit man Runden vergleichen kann): Handy Ausgangsansicht, Handy flach
(`phi` +0.94), Querformat, je aus vier Richtungen (0°, 90°, 180°, 270°). Zwölf Bilder mit 24 Abtastwerten.

Gemessen (Intel Arc 140T über oneAPI, 393 × 873): Szene des Strands 66 s je Bild bei 24 Abtastwerten, heutiger Wald
8 s bei 16. Malen 1 s. Der neue Wald liegt dazwischen. Ein Satz von zwölf Bildern: 5 bis 12 Minuten.

### 4.2 Ablauf

| Etappe | Inhalt | Vorschau | Dauer Rechner | Ergebnis |
| --- | --- | --- | --- | --- |
| 0 Basis | Ist-Bilder Wald und Strand (Handy, Handy flach, quer), Messwerte aus Kapitel 6.4 sichern. Gerüst: `szene.py`, `fichte.py`, Stil, `kopflos.py`, Vorschau | keine | 15 min | Vergleichsbasis |
| 1 Modelle | Fichten, Jungfichte, Dürrständer, Felsblöcke und eine Felsgruppe auf neutralem Boden mit dem Licht der Szene | Modellblatt: je Modell von der Seite und von oben wie das Handy, gemalt | je Bild 5 bis 15 s | Form steht |
| 2 Nahbereich | `ground()` bis 60 m, Lichtung, Bach, Platten, Unterwuchs, Streuung der Fichten, Felsköpfe, Licht in drei Höhen | Standardsatz | 5 bis 12 min je Satz | Hauptbild des Handys steht in Blender |
| 3 Ferne | Mittelgrund, Kammlinien, Gipfel, Himmel, Wolken, Dunst | Standardsatz und Panorama 1024 × 512, gemalt | Panorama klein 1 bis 2 min | ganze Szene steht |
| 4 Vorabfassung im Spiel | ganzes Bild 4096 mit 24 Abtastwerten, Streifen in Breite 1024 mit 16 (nur damit das Paket vollständig ist; mit kleiner Breite ungeprüft, sonst volle Breite mit 8), Tiefe, Fichten exportieren, Felsen mit 256 Abtastwerten backen, packen | Bilder **aus dem Spiel** | 15 bis 25 min | Wald läuft im Spiel |
| **5 Gestaltungsprüfung** | Bilder aus dem Spiel, Handy hochkant zuerst: Ausgangsansicht, flach, vier Richtungen, je **neben dem Strand** und neben dem Wald von heute. Dazu Kostenmessung (6.4) und die drei Fassungen des Pinsels am Handy (aus, 3, 2) | siehe 4.3 | 20 min | Liste der Mängel, Entscheid Pinsel, Entscheid Brettfarben |
| **6 Nachbesserung** | Mängelliste abarbeiten, je Runde Etappe 2 bis 4 im Kleinen. Höchstens zwei Runden, dann erneut Etappe 5 | Standardsatz, Spielbilder | je Runde 30 bis 60 min | Freigabe zum Endrendern |
| 7 Endrendern | ganzes Bild 4096 mit 64 Abtastwerten, drei Streifen 4096 mit 32, Felsen mit 1024 backen, malen, packen | keine | 70 bis 90 min (hochgerechnet) | `backgrounds/forest/` |
| 8 Prüfen | Tests aus 4.5, Messungen aus 6.4, Referenzen des Bildvergleichs neu, README, aufräumen (4.6) | Bildvergleich | 30 bis 45 min | fertig zur Abnahme am Gerät |

Vor Etappe 7 wird nicht lang gerendert. Alles davor entscheidet sich an Bildern, die Minuten kosten.

### 4.3 Gestaltungsprüfung: Aufnahmen und Fragen

Aufnahmen (leichte Läufe):

```sh
GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=forest&t=12' LEISE_ART=leicht sh tools/leise.sh \
  node tests/screenshot.mjs wald-handy 393 873 800
GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=beach&t=12' LEISE_ART=leicht sh tools/leise.sh \
  node tests/screenshot.mjs strand-handy 393 873 800
```

Für den flachen Blick und die Richtungen ein kleines Skript als fünftes Argument, das `cameraRig.goalPhi` und
`goalTheta` setzt (wie bei den Ist-Bildern dieser Sitzung). Dazu 844 × 390 quer.

Fragen, in dieser Reihenfolge:

1. Handy Ausgangsansicht: Liest man Lichtung, Fichten und Fels auf einen Blick? Hat jede Fichte eine Licht- und eine
   Schattenseite? Ist das Brett ruhig umrahmt oder kämpft der Boden gegen das Spielfeld (Kontrast unter den Zellen)?
2. Neben dem Strand: gleiche Handschrift (Farbfelder, Kanten, Schattenfarbe)? Fällt der Wald ab?
3. Flach: Staffelung nah, mittel, fern. Naht bei 48 m zwischen Fichten des Spiels und des Panoramas (Helligkeit,
   Schärfe, Schräglage).
4. Kamerakegel: flachster Blick, Zoom ganz heraus, acht Richtungen: nichts verdeckt das Brett, die Kamera steht nie
   in einer Krone.
5. Kosten: Werte aus 6.4 im Rahmen?

### 4.4 Risiken und wie man sie prüft

| Risiko | Prüfung | Gegenmittel |
| --- | --- | --- |
| Speicherbudget (`BUDGET` in `tools/sky-schema.mjs`: base 2 MB und 64 MB Grafikspeicher, gesamt 8 MB und 300 MB, Vorab-Speicher 4,5 MB, heute 4 105 845 Bytes belegt) | `pack.mjs` bricht bei Verstoss ab, `node --test tests/logic.test.mjs` (Test «Skyboxen: Register …») | eigenes Ziel ist enger, Kapitel 6.2 |
| Dateigrössen in `backgrounds/forest/` | `ls -l backgrounds/forest` nach dem Packen gegen 6.2 | `jpeg` 86 bis 88, weniger Felsdreiecke, Tiefe kleiner |
| Bildtakt am Handy | Kapitel 6.4 | Pinsel aus, weniger Instanzen, `detail` der Modelle |
| Helligkeit der nahen Fichten passt nicht zu denen im Panorama: `paintedInstances` kennt je Instanz nur die Sonne, nicht den verdeckten Himmel im Bestand | flacher Blick an der Grenze bei 48 m | Lichtsonde (`light_probe(at=…)`) am Bestandsrand statt frei auf der Lichtung aufstellen, oder `light.sh` im Export dämpfen. Beides nur Daten |
| `paintedInstances` hatte bisher nur den Strand als Nutzer | Etappe 4 früh machen | Fehler zeigen sich an der Vorabfassung, nicht nach 90 Minuten Rendern |
| Kameragrenzen | 4.3 Frage 4, dazu die Prüfung im Export | Regel Kamerakegel, notfalls `R_NEAR` und Höhen senken. `camera.stops` nur als letzter Ausweg (schränkt die Kamera ein) |
| Fusspunkt unter dem Brett | flacher Blick unter das Brett, vier Richtungen, Handy und Desktop | ruhige Fläche im Umkreis von 6 m |
| Naht der Streifen (nur Desktop): Kante bei 10° über dem Horizont und alle 120° | Desktop 1280 × 800, flach, Richtungen 60°, 180°, 300° | Gipfel und Wipfel unter 9°, sonst `streifen` höher (kostet Grafikspeicher) |
| Gestauchte oder verwaschene feine Formen im Panorama (Entrauscher, Kuwahara) | Panorama klein, gemalt, in Etappe 3 | `proben`, grössere Formen |
| `discard` im Fragment-Shader der Äste (runde Zunge) auf Kachel-GPUs | Messung am Poco nur, wenn 6.4 auffällt | Äste in Blender und Spiel als Sechseck lassen geht nicht ohne Code. Dann weniger Überdeckung: weniger Zwischenlagen |
| Grafikkarte dieses Rechners ist keine NVIDIA: `tests/bildvergleich.mjs --gpu` bricht ab (`bildvergleich.mjs:528`) | erster Lauf | `PRISMA_GPU=Intel` setzen. Ob `referenz-gpu/` auf dieser Karte geschrieben ist, zeigt ein Lauf einer unberührten Welt (`--nur welt-3-4 --groesse handy --sprache de --gpu`). Ist er rot, gilt die Regel aus `CLAUDE.md`: GPU-Referenzen erst neu schreiben, wenn SwiftShader grün ist |
| Blender endet mit Code 0 trotz Fehler im Skript | gemessen | `--python-exit-code 1` vor `--python` (unter 5.3.1 geprüft) |
| Rohdaten wachsen | `du -sh tools/blender/out` | Kapitel 4.6 |

### 4.5 Betroffene Tests

Nach `CLAUDE.md` nur das Betroffene, schwere Läufe über `tools/leise.sh`.

| Test | Betroffen | Wer | Aufruf |
| --- | --- | --- | --- |
| `tests/logic.test.mjs` | ja: Register gültig und im Budget (`checkSkies`), Brett des Walds im Register gleich `skybox.json` | Umsetzer | `node --test tests/logic.test.mjs` |
| Bildvergleich | ja: alle Bilder, die den Bergwald zeigen (Welt 1 vor und nach dem Lösen, Reise Bergwald → Meer, je nach Menü und Übersicht). Nur `--sprache de --groesse handy,quer,poco` | Umsetzer auf der Grafikkarte, Reviewer in SwiftShader | `LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 5400 node tests/bildvergleich.mjs --gpu --nur welt-1-2 --sprache de --groesse handy,quer,poco` |
| Referenzen neu | ja, nach der Freigabe in Etappe 5 und 6 | Umsetzer | derselbe Aufruf mit `--write`, erst SwiftShader, dann `--gpu` |
| Golden | nein: Logik und Strahlbilder ohne Skybox | | |
| `tests/offline.mjs` | ja: neue Revision in `SKIES` von `sw.js`, Vorab-Speicher | Umsetzer | leichter Lauf |
| `tests/brett-probe.mjs` | ja, nutzt den Wald (Zeilen 141 bis 204, 382) | Reviewer, allein | nur wenn Brettfarben geändert sind |
| `tests/ruhetakt-probe.mjs --nur wald` | ja | Reviewer, allein | Kapitel 6.4 |
| `tests/leerlauf-probe.mjs --sky forest` | ja | Reviewer, allein | Kapitel 6.4 |
| `tests/geschichte-probe.mjs` | nur wenn die Reise durch den Wald ruckelt | Reviewer, allein | |
| `tests/spiegel-probe.mjs` | nein: das Moos spiegelt nicht (ADR 0010), die Zuordnung steht am Himmel und bleibt | | |

Welche Gruppe von `--nur` die Reise und die Übersicht enthält, zeigt ein Lauf aller Gruppen für `handy` auf der
Grafikkarte (77 Bilder in rund 8 Minuten): Die roten Bilder sind die betroffenen.

### 4.6 Rohdaten

`tools/blender/out/` ist 3,5 GB gross (davon `out/anime` 334 MB, `out/beach` 472 MB), `.blend`, `out/` und `sky/`
stehen nicht in Git (`.gitignore`).

- Während der Arbeit: Vorschauen in einen Ordner `out/forest/vorschau/`, nach jeder Runde bis auf die letzte
  löschen. EXR der Vorschau sofort löschen (Anhang B tut das).
- Nach dem Packen: `out/forest/*.exr` und `_kuw_*.exr` löschen. Alles ist aus `forest.blend` und den Skripten in 70
  bis 90 Minuten neu zu rechnen.
- Bleibt: `forest.blend` (erwartet 80 bis 150 MB), `sky/forest/` (rund 5 MB).
- Nach der Abnahme durch den Nutzer, nicht vorher: `wald_anime.blend` (64 MB), `out/anime/` (334 MB), `sky/anime/`
  (5 MB). `wald.blend` und `wald_scene.py` bleiben: andere Szenen holen `make_mesh`, `NT`, `instancer` und
  `poisson_grid` aus `wald_scene.py`.

## 5. Neubau oder Umbau

**Empfehlung: Neubau** als `tools/blender/szenen/forest/szene.py` mit dem Stil `forest`.

Gründe:

1. Fast alles Sichtbare wird ersetzt: Gelände, Fichten, Felsen, Material, Licht, Himmel, Nebel, Export. Von
   `wald_scene.py` (769 Zeilen) blieben die Hilfen `make_mesh` und `NT`.
2. Die neuen Welten haben das Muster, das der Wald braucht: `S = _strand()` (`szenen/volcano/szene.py:34` bis `45`)
   und `export()` nach `ebenen.json`. Der Wald käme damit aus allen Sonderfällen heraus.
3. Der alte Wald bleibt baubar und vergleichbar, bis der neue abgenommen ist. Ein Umbau in `wald_scene.py` zerstörte
   die Vergleichsbasis und träfe Vulkan, Wüste und Dorf, die das Modul laden.
4. `wald_scene.py` baut auch die realistische Fassung (Stil `''`), von der `anime.sky_mask()` die Tiefe liest. Das
   will niemand anfassen.

Sonderfälle für `anime`, die der neue Stil `forest` nicht mehr braucht:

| Datei und Zeile | Sonderfall | Für `forest` |
| --- | --- | --- |
| `wald_mcp.py:84` bis `86` | `if stil == 'anime': wald_spielbaum.export('anime')` | allgemeiner Zweig `scene(stil).export(stil)` |
| `wald_mcp.py:106` | Dateiname `{'anime': 'wald_anime.blend', '': 'wald.blend'}` | `forest.blend` aus dem Stilnamen |
| `wald_mcp.py:124` | `if stil in ('', 'anime'): return ws` (Modul `wald_scene`) | lädt `szenen/forest/szene.py` |
| `wald_mcp.py:23`, `:64`, `:80`, `:102`, `:116` | Vorgabe `stil='anime'` | immer `stil='forest'` angeben |
| `wald_mcp.py:91` | Himmelsmasken nur für `himmel` `mondnacht` und `sterne` | entfallen mit `himmel: None` (spart vier Schritte) |
| `wald_export.py:85` | Ersatzname `'Baeume nah'`, wenn die Sammlung «Spiel» fehlt | Sammlung «Spiel» anlegen |
| `wald_export.py:108` | Ersatznamen `'Nebel'`, `'Dunst unten'`, `'Dunst oben'` | Sammlung «Volumen» anlegen |
| `wald_export.py:172` | Ersatz: Lampe `'Mond'` | Lampe mit Eigenschaft `hauptlicht` |
| `wald_export.py:57` bis `60`, `wald_render.py:19` bis `22` | `compute_device_type = 'OPTIX'` fest | Kapitel 7.2 |
| `anime.py:22` | Vorgabe des Stils `'anime'` | `WALD_STIL=forest` setzen (macht `wald_mcp.run`) |
| `anime.py:200`, `:211`, `:238`, `:289` | `MOON_B`, `anime_sky`, `blend_sky`, `stern_sky`: gemalter Himmel | unbenutzt mit `himmel: None` |
| `anime.py:320` ff. | `grade()`: Zweig mit `stops` | Zweig ohne `stops` wie der Strand |
| `anime.py:368` | `sky_mask()` liest `sky/depth.png` der realistischen Fassung | unbenutzt |
| `wald_scene.py:25`, `:156` bis `165`, `:212` bis `227`, `:313` bis `325`, `:519`, `:767` | `ANIME = …` und seine Zweige | unberührt |
| `wald_spielbaum.py:148` | `export(stil='anime')` schreibt `trees.json` | ersetzt durch `ebenen.json` |
| `pack.mjs:60` bis `62`, `:103` | `trees.json` und daraus `fog` | fehlt, `pack.mjs` kommt damit zurecht |

Hinweis: `PLAN.md` hat die Abschnitte 2.32, 2.33 und 2.38, auf die Kommentare im Code verweisen
(`pflanzen.py:1`, `:9`), nicht mehr. Die Beschreibung der Pipeline steht in `README.md` ab Zeile 852.

## 6. Kostenrahmen

### 6.1 Ist-Werte (gemessen am 1.1.2027)

Dateien und Speicher (aus `backgrounds/` und dem Register `backgrounds/skies.js`):

| | Wald heute | Strand |
| --- | --- | --- |
| `base.<rev>.js` (jedes Gerät) | 1 444 633 Bytes | 1 924 314 Bytes |
| `hd.<rev>.js` (nur Desktop) | 4 561 255 Bytes | 3 255 288 Bytes |
| Grafikspeicher base, hd (`gpuMB`) | 43 MB, 214 MB | 54 MB, 242 MB |
| vorab gespeichert | ja | ja |
| Anteile von base (Bilder vor Base64, Daten wie in der Datei) | `full.jpg` 691 096, `depth.png` 276 460, `trees.json` 160 900 | `full.jpg` 461 506, `depth.png` 83 313, Pflanzen 302 789, Felsen 358 837 plus Bilder 219 323, Wasserkarten 182 158 |

Ebenen im Bild, gemessen im Spiel als Handy (393 × 873, Puffer 786 × 1746, Pixelverhältnis 2, Ausgangsansicht,
Chrome auf der Intel Arc 140T, Skript Anhang D):

| | Wald heute | Strand |
| --- | --- | --- |
| Ebenen | `toonInstances`, `glowParticles`, `mistSheets` | `waterSurface`, `fishSchools`, `bakedMesh`, `paintedInstances` mit Pinsel |
| Instanzen gesamt, Modelle | 1464, 4 | 188, 8 |
| Dreiecke je Modell | 422 bis 602 | 2 288 bis 5 208 |
| Instanzen im Bild | 118 | 15 |
| Dreiecke, Ecken der Instanzen im Bild | 58 568, 33 118 | 61 538, 83 294 |
| Zeichenaufrufe ganzes Bild | 79 | 82 (ohne Pinsel 76) |
| davon Instanzen | 4 | 5 |
| Dreiecke ganzes Bild | 443 644 | 488 731 |
| weitere Netze der Skybox | 2 Nebelscheiben (bildfüllend, durchsichtig, Rauschen je Pixel), 50 Glühpunkte | Wasser 129 024 Dreiecke, Fische, Felsen 15 014 Dreiecke |
| zusätzliche Renderpässe | keine | Pinselpass: 3 Ziele, 6 Zeichenaufrufe, am Handy je 2 × 2 Pixel (`QUALITY.brush`) |
| Texturen (`renderer.info`) | 21 | 35 |
| Zeit je Bild | 2,10 ms | 2,81 ms |
| ohne Pinsel | (hat keinen) | 2,71 ms |
| ohne Instanzen | 2,01 ms | 2,60 ms |
| ohne Wasser, Nebel, Glühpunkte | 1,88 ms | 1,94 ms |

Lesart: Die Ebenen des Walds kosten auf dieser Karte 0,22 ms, die des Strands 0,87 ms. Teuer am Strand ist das
bewegte Wasser (rund 0,6 ms), dann Pinsel und Pflanzen (je 0,1 ms). Die Zeiten sind Mittel über 40 Bilder mit
`readPixels` am Ende, Streuung ±0,05 ms. Sie gelten für eine Desktop-Grafik. Auf der Kachel-GPU des Handys wiegt
jeder eigene Durchgang schwerer (ADR 0010: Spiegelung, Bloom und Pinsel zusammen etwa ein Drittel des Stroms im
Level). Der Pinsel ist am Handy also teurer, als die 0,1 ms zeigen.

### 6.2 Ziel für den neuen Wald

| Grösse | Ziel | heute | Anmerkung |
| --- | --- | --- | --- |
| `base` | höchstens 1,40 MB | 1,44 MB | Plan 1,23 MB |
| `hd` | höchstens 4,0 MB | 4,56 MB | ruhigere Flächen komprimieren besser |
| Grafikspeicher base | höchstens 45 MB | 43 MB | einzige geplante Zunahme: Felstextur 512², 1,4 MB. Ohne Felsköpfe 43 MB |
| Grafikspeicher hd | höchstens 214 MB | 214 MB | `streifen` bleibt 10° |
| Zeichenaufrufe ganzes Bild | höchstens 79 | 79 | Plan 79: 5 Modelle, 1 Fels, 1 Glühpunkte statt 4 Modelle, 2 Nebel, 1 Glühpunkte. Ohne Glühpunkte 78 |
| Dreiecke der Ebenen im Bild | höchstens 60 000 | 58 568 | Plan 45 Fichten × 744 plus Fels 9 000 |
| Ecken der Instanzen im Bild | höchstens 50 000 | 33 118 | der Shader je Ecke ist schwerer als heute, am Strand mit 83 294 Ecken 0,11 ms |
| bildfüllende durchsichtige Ebenen | 0 | 2 | Nebel ist im Panorama |
| zusätzliche Renderpässe am Handy | 0 | 0 | Pinsel `mobile: 0` |
| Partikel | höchstens 50 | 50 | |
| Zeit je Bild (Anhang D, selber Rechner, selber Tag) | höchstens heute plus 5 % | 2,10 ms | |

Plan für `base` (Bytes vor Base64, Bilder mal 1,333):

| Teil | Plan (Bytes) | Hebel |
| --- | --- | --- |
| `full.jpg` | 560 000 | `jpeg` 86 bis 88 |
| `depth.png` | 150 000 | weniger Fransen in der Tiefe, notfalls Tiefe kleiner rendern |
| `rocks.jpg` 512² | 50 000 | |
| Fichten (`flora`: 5 Modelle, 400 Instanzen, Licht) | 90 000 | heute 160 900 |
| Felsen Geometrie | 130 000 | 6 000 Ecken, 9 000 Dreiecke |
| Summe in base | rund 1 233 000 | Reserve 170 000, etwa für `view` der Felsen |

Was vom Strand der Wald nicht braucht: bewegtes Wasser (`waterSurface`, 129 024 Dreiecke und der teuerste Shader),
Fische, Wasserkarten (182 KB), schwere Pflanzenmodelle (290 KB), die Ansicht der Felsen vom Mittelpunkt (144 KB),
den Pinselpass am Handy.

### 6.3 Jede Echtzeit-Ebene begründet

| Ebene | Warum nicht im Panorama | Kosten | Entscheid |
| --- | --- | --- | --- |
| `paintedInstances`, Fichten | stehen nah und hoch, lägen schräg (Grenze des Verfahrens, `skybox.js:30`) | höchstens 5 Zeichenaufrufe, höchstens 60 000 Dreiecke im Bild, 90 KB. Ersetzt `toonInstances` mit gleichen Zahlen | ja. Das ist die sichtbar bessere Lösung ohne Mehrkosten: Licht wie im Panorama statt Scherenschnitt |
| `bakedMesh`, Felsköpfe | wie oben | 1 Zeichenaufruf, höchstens 9 000 Dreiecke, 1,4 MB Grafikspeicher, rund 200 KB Download | ja. Sie tragen den Zeichenstil der Inseln in die Nähe und sind am Handy scharf. Günstigere Wahl: keine hohen Felsen nahe am Brett, nur Platten im Panorama (0 Kosten, sichtbar ärmer) |
| `glowParticles` | bewegen sich | 1 Zeichenaufruf, 40 Punkte | nur bei Dämmerung oder Nacht. Stören die Ruhe nicht: `ruhetakt-probe --nur wald` prüft genau das |
| `mistSheets` | | zwei bildfüllende Scheiben mit `fbm3` je Pixel | entfällt. Das senkt die Kosten je Bild unter heute |
| Pinsel über den Fichten | Panorama ist gemalt, nahe Fichten sonst nicht | 3 Renderziele, 6 Zeichenaufrufe. Im Wald stehen rundum Fichten, der Ausschnitt wäre fast das ganze Bild (am Strand nur ein Teil) | Desktop ja, Handy aus (`"mobile": 0`). Die Fichte besteht schon aus ruhigen Flächen, der Pinsel muss keine Kämme zusammenziehen wie bei den Palmwedeln. In Etappe 5 drei Fassungen am Handy vergleichen (aus, 3, 2). Nur wenn «aus» sichtbar abfällt: Stufe 3, dann aber mit Akkuvergleich am Poco, und der Nutzer entscheidet |

Entscheide zur Energie:

- ADR 0009 (Ruhe-Bildrate 30): Himmel mit Bewegung gelten als Ruhe. Der neue Wald hat weniger Bewegung als der
  heutige (keine Schwaden). Keine Ebene weckt die Schleife. Mit `?t=12` steht alles still.
- ADR 0010 (Spiegelung nur im All): Der Wald verlangt keine Spiegelung. Die Gumpe spiegelt nur im gemalten
  Panorama. Das Register bleibt unberührt, `spiegel` steht am Himmel im Code.

### 6.4 Messen: vorher und nachher

Vorher heisst: in Etappe 0 auf dem unveränderten Branch, Ergebnisse sichern. Nachher: in Etappe 5 (Vorabfassung)
und in Etappe 8.

| Messung | Wer | Aufruf | Grenzwert |
| --- | --- | --- | --- |
| Grössen und Budget | Umsetzer | `ls -l backgrounds/forest`, `node --test tests/logic.test.mjs` | Tabelle 6.2, Test grün |
| Zeichenaufrufe, Dreiecke, Instanzen, Texturen | Umsetzer | Anhang D über `tests/screenshot.mjs` (Zahlen sind fest, Zeiten ignorieren) | Tabelle 6.2 |
| Zeit je Bild mit und ohne Ebenen | Reviewer, allein | derselbe Aufruf, zweimal, vorher und nachher am selben Tag | höchstens vorher plus 5 % |
| Leerlauf: Bilder je Sekunde, Zeichenzeit Mittel und p95, GPU-ms je Sekunde | Reviewer, allein | `GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30 900 node tests/leerlauf-probe.mjs --fenster --handy --sky forest`, vorher mit `--seite` gegen den alten Stand oder in Etappe 0 | Ruhe 30 Bilder/s, Zeichenzeit im Abschnitt «Ruhe» und «Eingabe» höchstens vorher plus 10 % (Streuung der Probe), erste Reaktion im nächsten Bild |
| Ruhe mit Glühpunkten | Reviewer, allein | `GPU=1 LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 900 node tests/ruhetakt-probe.mjs --handy --nur wald` | grün: im ruhenden Level die Hälfte der Bilder, Grund «Ruhe» |
| Stillstand | Reviewer, allein | `… node tests/leerlauf-probe.mjs --handy --sky forest --still` | 0 gezeichnete Bilder |
| Anteile der Renderstufen | Reviewer, bei Auffälligkeit | `QUERY='sky=forest' node tests/screenshot.mjs perf 1280 800 200 "$(cat tests/perf-probe.js)"` | nur Verhältnisse |
| Akku am Poco | Nutzer, nur wenn der Pinsel am Handy an soll oder 6.2 gerissen wird | wie in `.scratch/energie/spec.md`: Ladezähler über `dumpsys battery`, je Fassung 12 bis 15 min, abwechselnd A/B/A/B | kein Mehrverbrauch über der Messgenauigkeit (rund 5 %) |

`tools/bench.mjs` misst Generator, Strahlregel und Löser. Für die Skybox sagt es nichts.

Anhang D als Aufruf (gelaufen, leichter Lauf, rund 40 s je Welt):

```sh
GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=forest' LEISE_ART=leicht sh tools/leise.sh timeout -k 30 420 \
  node tests/screenshot.mjs kosten-forest 393 873 500 "$(cat tests/himmel-kosten.js)"
```

Die Messungen am Rechner ersetzen das Gerät nicht: Am Ende zählt das Poco (Abnahme durch den Nutzer).

## 7. Blender 5.3.1, Grafikkarte, Aufrufe ohne MCP

### 7.1 Befund

- `C:\tools\Blender\blender.exe` ist 5.3.1 (Python 3.13.13). Das README nennt 5.2. `wald_anime.blend` und
  `beach.blend` sind mit 5.2.45 gespeichert und öffnen ohne Meldung.
- Geprüft unter 5.3.1, alles ohne Fehler:
  - `wald_mcp.scene('beach').build()` headless aus leerer Datei: 24,3 s, 119 Objekte, gleiche Zahlen wie in
    `beach.blend` (Gelände 1 657 856 Ecken, 24 659 ferne und 188 nahe Pflanzen, 36 Wolken). Nicht gespeichert.
  - `wald_export.setup_cycles()` und Rendern aus `wald_anime.blend`.
  - `anime.stylize()` mit dem Kuwahara-Knoten des Kompositors (`anime.kuwahara()`, `anime.py:84`): malt.
  - `pflanzen.Builder`, Rendern und Malen einer neuen Szene (Entwurf der Fichte).
- Nicht geprüft: `wald_mcp.run('wald_export.py', …)` und `anime.py pano` als ganze Schritte (sie schreiben nach
  `out/<stil>/`, das war für diese Untersuchung gesperrt), das Backen (`bake_near_rocks`), die Lichtsonde.
- Heutige Szene `wald_anime.blend`: Gelände 1 289 217 Ecken, 88 544 ferne Fichten, 1 464 nahe, 11 262 im Unterholz,
  Vorlagen mit 5 278 bis 90 216 Flächen.

### 7.2 Grafikkarte und Renderzeiten

Der Rechner hat nur die eingebaute **Intel Arc 140T** (Treiber 32.0.101.8976), dazu Core Ultra 7 265H mit 16 Kernen
und 64 GB. Cycles findet: OptiX keine, CUDA keine, HIP keine, **oneAPI: Intel Arc 140T**.

`wald_export.py:57` und `wald_render.py:19` setzen `compute_device_type = 'OPTIX'`. Hier gibt es dafür kein Gerät,
Cycles rendert dann ohne Meldung auf der CPU. Das läuft, es ist nur nicht gesagt.

Gemessen (Einstellungen wie `setup_cycles`, adaptiv 0,012, OIDN):

| Lauf | heutiger Wald, oneAPI | heutiger Wald, CPU | Strand, oneAPI |
| --- | --- | --- | --- |
| ganzes Bild 1024 × 512, 64 Abtastwerte | 37,9 s | 32,3 s | 78,1 s |
| Streifen 1024 × 853, 32 Abtastwerte | 32,1 s | 40,1 s | 69,6 s |
| Ansicht Handy 393 × 873 | 8,0 s (16) | | 66,3 s (24) |

Grafik und CPU sind etwa gleich schnell. Empfehlung: Skripte lassen, wie sie sind (CPU), keine Gerätewahl einbauen.

Hochgerechnet auf die volle Grösse (16 fache Fläche, Aufbau der Szene abgezogen): eine Szene wie der Strand braucht
für das ganze Bild rund 16 Minuten und für jeden der drei Streifen rund 14 Minuten, dazu Tiefe, Backen der Felsen,
Lichtsonde und Malen. **Ganze Skybox 70 bis 90 Minuten.** Der Kommentar in `wald_mcp.py:70` («rund 30 min mit einer
RTX A2000») gilt hier nicht. Die neue Waldszene hat weniger Volumen als der Strand und dürfte am unteren Ende
liegen.

### 7.3 Aufrufe ohne MCP

`wald_mcp.neu()`, `start()` und `skybox()` arbeiten mit `bpy.app.timers`. Im Hintergrund (`-b`) laufen Zeitgeber
nicht (geprüft: das Skript endet, der Zeitgeber feuert nie). Headless gehen nur die direkten Wege:
`wald_mcp.scene(stil).build()`, `wald_mcp.run(…)`, `wald_mcp.scene(stil).export(stil)`.

Immer mit `--python-exit-code 1` **vor** `--python`: Ohne endet Blender auch bei einem Fehler im Skript mit 0
(geprüft). Immer nur ein Blender-Prozess.

Bauen (geprüfte Form, hier mit dem neuen `kopflos.py` aus Anhang C):

```sh
BL="/c/tools/Blender/blender.exe"; T="C:/workspace/custom/prisma/tools/blender"
"$BL" -b --factory-startup --python-exit-code 1 --python "$T/kopflos.py" -- bau forest
```

Ein Schritt, ganze Skybox, Export (aus der gespeicherten Szene):

```sh
"$BL" -b "$T/forest.blend" --python-exit-code 1 --python "$T/kopflos.py" -- lauf forest wald_export.py full 4096 64
"$BL" -b "$T/forest.blend" --python-exit-code 1 --python "$T/kopflos.py" -- skybox forest
"$BL" -b "$T/forest.blend" --python-exit-code 1 --python "$T/kopflos.py" -- export forest
node tools/blender/pack.mjs forest
```

Vorschau (Anhang B):

```sh
"$BL" -b "$T/forest.blend" --python-exit-code 1 --python "$T/vorschau.py" -- \
  forest handy 0 0 24 v_handy_000 "$T/out/forest/vorschau" CPU malen
```

Argumente: Stil, Format (`handy` oder `quer`), Richtung in Grad, Zusatz zur Neigung in rad (flach: `0.94` am Handy,
`0.54` quer), Abtastwerte, Name, Ausgabeordner, Gerät, `malen`.

Lange Läufe (Etappe 7) im Hintergrund starten und das Protokoll lesen, nicht im Vordergrund warten.

### 7.4 Arbeitsdateien dieser Untersuchung

Im Ordner `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\konzept-b\` (vergänglich,
darum steht das Wichtige im Anhang): `fichte.py`, `fichte_test.py`, `vorschau.py`, `kosten-probe.js`,
`pano_bench.py`, `inspect.py`, `build_test.py`, die Bilder `fichte_nah_gemalt.png`, `fichte_handy_gemalt.png`,
`fichte_flach_gemalt.png`, `beach_handy_gpu_gemalt.png`, `wald_handy_gpu_gemalt.png` und die Protokolle.

## Anhang A: Entwurf der Fichte

Läuft mit `Builder` aus `szenen/beach/pflanzen.py`. Ergebnis wie dort: `{V, F, M, T, P}`, Höhe 1, Fuss im Ursprung.
Material 0 Stamm, 1 Nadeln.

```python
import numpy as np


def fichte(Builder, seed, detail=1.0, rmax=0.21):
    rng = np.random.default_rng(seed)
    b = Builder()
    lean = rng.normal(0, 0.012, 2)
    center = lambda t: np.array([lean[0] * t * t, lean[1] * t * t, t])
    zs = np.linspace(0, 0.98, 7)
    rad = 0.017 * (1 - zs) ** 0.8 + 0.002 + 0.012 * np.exp(-zs * 14)
    b.tube([center(t) for t in zs], rad, 5, 0, rings=zs)
    tiers = max(6, int(round(12 * (0.55 + 0.45 * detail))))
    z0 = rng.uniform(0.07, 0.12)
    for i in range(tiers):
        u = i / (tiers - 1)                                   # 0 unterste Lage, 1 Wipfel
        z = z0 + (0.91 - z0) * u ** 0.88
        R = rmax * (1 - u) ** 0.78 * rng.uniform(0.92, 1.08) + 0.028
        m = int(round(9 - 4 * u))
        az0 = rng.uniform(0, 2 * np.pi)
        # Hauptlage und eine kürzere, steilere Zwischenlage (nur bei vollem Detail)
        for lage, (scale, lift, steeper, mm) in enumerate(
                ((1.0, 0.0, 0.0, m), (0.62, 0.035 * (1 - 0.5 * u), 0.30, m if detail >= 0.8 else 0))):
            for k in range(mm):
                az = az0 + (k + 0.5 * lage) * 2 * np.pi / mm + rng.normal(0, 0.10)
                elev = np.radians(-40 + 48 * u) + steeper + rng.normal(0, 0.06)   # unten hängend, oben steigend
                L = R * scale * rng.uniform(0.84, 1.14) / max(np.cos(elev), 0.65)
                along = np.array([np.cos(elev) * np.cos(az), np.cos(elev) * np.sin(az), np.sin(elev)])
                side = np.array([-np.sin(az), np.cos(az), 0.0])
                width = 2 * np.pi * R * scale / mm * 1.25
                tone = np.clip(rng.uniform(0.2, 0.75) * (0.7 + 0.3 * u) + 0.18 * lage, 0, 1)
                b.leaf(center(z + lift), along, side, L, width, -0.30, 1, tone)   # Falte negativ: Dach
    for k in range(3):                                        # Wipfel: drei steile, schmale Äste
        az = rng.uniform(0, 2 * np.pi) + k * 2.1
        along = np.array([0.16 * np.cos(az), 0.16 * np.sin(az), 1.0]); along /= np.linalg.norm(along)
        side = np.array([-np.sin(az), np.cos(az), 0.0])
        b.leaf(center(0.88), along, side, 0.12, 0.05, -0.3, 1, 0.8)
    return b.result()
```

Eigenheiten, die man kennen muss:

- `leaf()` mit negativem `fold` senkt die Schultern: Der Ast wird ein Dach mit First. Das Spiel rechnet die Normalen
  je Ast aus seinen Dreiecken, der First bekommt das Mittel beider Seiten.
- Im Spiel rundet der Shader das Sechseck zur Zunge. In Blender bleibt es ein Sechseck, der Pinsel rundet es.
- Das Material ist beidseitig (`DoubleSide`, in Blender ohnehin).
- `self_light()` braucht die Sonnenhöhe der Szene. Die Fassung des Strands rechnet mit 7°.

## Anhang B: `vorschau.py`

Ansicht der Spielkamera, auch Handy hochkant, gemalt, Ausgabe in einen eigenen Ordner. Unter 5.3.1 mit
`beach.blend` und `wald_anime.blend` gelaufen.

```python
# blender -b <szene>.blend --python vorschau.py -- <stil> <format> <theta°> <phi-zusatz> <spp> <name> <ordner> [GPU|CPU] [malen]
import bpy, math, sys, os, time
import numpy as np
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # liegt in tools/blender
a = sys.argv[sys.argv.index('--') + 1:]
stil, fmt, theta, dphi, spp, name, outdir = a[0], a[1], math.radians(float(a[2])), float(a[3]), int(a[4]), a[5], a[6]
device = a[7] if len(a) > 7 else 'CPU'
paint = len(a) > 8 and a[8] == 'malen'
os.environ['WALD_STIL'] = stil
from wald_lib import aces_game, srgb_encode
from wald_io import save_image, load_exr
from stile import stil as style
S = style(stil)
os.makedirs(outdir, exist_ok=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
used = None
for t in ('OPTIX', 'CUDA', 'HIP', 'METAL', 'ONEAPI'):
    try:
        prefs.compute_device_type = t
    except TypeError:
        continue
    prefs.get_devices()
    if any(d.type == t for d in prefs.devices):
        for d in prefs.devices:
            d.use = d.type == t
        used = t
        break
c = sc.cycles
c.device = device if used else 'CPU'
c.use_adaptive_sampling = True; c.adaptive_threshold = 0.015
c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = c.device == 'GPU'
c.max_bounces = 8; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 2
c.volume_bounces = S.get('volumen', 2); c.transparent_max_bounces = 4; c.sample_clamp_indirect = 4.0
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'
sc.render.resolution_percentage = 100
if fmt == 'handy':      # fitCameraDistance() bei 393 × 873
    w, h, fov, phi, r = 393, 873, 44.0, 0.46 + dphi, 28.0
else:                   # Querformat 16:10, halbe Grösse
    w, h, fov, phi, r = 720, 450, 32.0, 0.86 + dphi, 14.36
lead = 0.35
tx, tz = lead * math.sin(theta), lead * math.cos(theta)
cx, cy, cz = tx + r * math.sin(phi) * math.sin(theta), r * math.cos(phi), tz + r * math.sin(phi) * math.cos(theta)
cam = bpy.data.objects['Spielkamera']
cam.data.sensor_fit = 'VERTICAL'; cam.data.angle_y = math.radians(fov)
cam.location = (cx, -cz, cy)
cam.rotation_euler = (Vector((tx, -tz, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.camera = cam
coll = bpy.data.collections.get('Spiel')   # was das Spiel zeichnet, zeigt die Vorschau mit
for ob in (list(coll.all_objects) if coll else []):
    ob.visible_camera = True
sc.render.resolution_x, sc.render.resolution_y = w, h
c.samples = spp
path = os.path.join(outdir, name + '.exr')
sc.render.filepath = path
t0 = time.time()
bpy.ops.render.render(write_still=True)
print('RENDERZEIT %s %.1f s' % (name, time.time() - t0), flush=True)
lin = load_exr(path)[..., :3].astype(np.float64) * S['belichtung']
save_image(srgb_encode(aces_game(lin)), os.path.join(outdir, name + '.png'))
if paint:
    import anime
    anime.OUT = outdir   # Zwischenbilder des Filters nicht nach out/<stil>
    field = anime.paint_field()
    yy, xx = np.mgrid[0:h, 0:w]
    disp = anime.stylize(lin, h / fov, anime.sample(field, xx / (8 * w), yy / (4 * h)))
    save_image(anime.in_game(disp), os.path.join(outdir, name + '_gemalt.png'))
    for f in ('_kuw_in.exr', '_kuw_out.exr'):
        if os.path.exists(os.path.join(outdir, f)):
            os.remove(os.path.join(outdir, f))
os.remove(path)
```

Zwei Grenzen der Vorschau: Sie malt mit der Pixeldichte der Vorschau, das Panorama am Handy ist gröber (1.3). Und
sie zeigt die nahen Fichten mit dem Licht von Blender, nicht mit dem der Ebene. Darum Etappe 4 im Spiel.

## Anhang C: `kopflos.py` (Vorschlag)

```python
# Läufe ohne MCP: blender -b [<stil>.blend] --python-exit-code 1 --python kopflos.py -- <befehl> <stil> […]
#   bau <stil>                 Szene neu bauen und als <stil>.blend speichern (wie wald_mcp.neu, ohne Zeitgeber)
#   lauf <stil> <skript> <…>   ein Schritt wie wald_mcp.run
#   skybox <stil>              alle Schritte der Skybox der Reihe nach, dann export
#   export <stil>              nur die Daten der Ebenen (ebenen.json)
import bpy, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import wald_mcp

befehl, stil, *rest = sys.argv[sys.argv.index('--') + 1:]
t0 = time.time()
if befehl == 'bau':
    bpy.ops.wm.read_homefile(use_empty=True, use_factory_startup=True, load_ui=False)
    wald_mcp.scene(stil).build()
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, stil + '.blend'), compress=True)
elif befehl == 'lauf':
    wald_mcp.run(*rest, stil=stil)
elif befehl == 'skybox':
    for schritt in wald_mcp.plan(stil):          # neu in wald_mcp.py: die Liste todo aus skybox() als Funktion
        t1 = time.time()
        wald_mcp.run(*schritt, stil=stil)
        print('FERTIG', ' '.join(map(str, schritt)), '%.0f s' % (time.time() - t1), flush=True)
    print(wald_mcp.scene(stil).export(stil), flush=True)
elif befehl == 'export':
    print(wald_mcp.scene(stil).export(stil), flush=True)
else:
    raise SystemExit('unbekannter Befehl ' + befehl)
print('ALLES FERTIG', befehl, stil, '%.0f s' % (time.time() - t0), flush=True)
```

`wald_mcp.plan(stil)`: die Zeilen `wald_mcp.py:90` bis `97` (Liste `todo`, samt Import von `stile`) als eigene Funktion, `skybox()` ruft sie
auf. Für die Vorabfassung (Etappe 4) die Schritte einzeln mit `lauf` und kleineren Werten.

## Anhang D: `tests/himmel-kosten.js` (Messskript)

Wird über `tests/screenshot.mjs` in die Seite gegeben. Zählt und misst im Level: Zeichenaufrufe, Dreiecke,
Instanzen, Zeit je Bild mit und ohne Pinsel, Instanzen und übrige durchsichtige Ebenen.

```js
(async () => {
  const d = window.__prismaDebug;
  if (!window.__prisma.playing() && d.flow.state === 'story') d.zeige(0);
  while (!window.__prisma.playing()) await new Promise((r) => setTimeout(r, 50));
  await new Promise((r) => setTimeout(r, 4000));
  const R = d.renderer, gl = R.getContext(), px = new Uint8Array(4);
  const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const frame = () => composer.render(0.016);
  const N = 40;
  const measure = () => {
    for (let i = 0; i < 4; i++) frame();
    sync();
    const t0 = performance.now();
    for (let i = 0; i < N; i++) frame();
    sync();
    return +((performance.now() - t0) / N).toFixed(2);
  };
  const info = () => {
    R.info.autoReset = false; R.info.reset(); frame();
    const r = { calls: R.info.render.calls, tris: R.info.render.triangles, points: R.info.render.points };
    R.info.autoReset = true;
    return r;
  };
  const all = [], inst = [], others = [];
  const walk = (o) => { all.push(o); o.children.forEach(walk); };
  walk(composer.passes.find((p) => p.scene).scene);
  for (const o of all) {
    if (o.isInstancedMesh && o.userData.instances) inst.push(o);
    else if ((o.isMesh || o.isPoints) && o.visible && o.renderOrder !== 0 && o.renderOrder > -1000 && o.layers.mask !== 1) others.push(o);
  }
  const out = { himmel: d.skyTheme.current, puffer: R.getDrawingBufferSize(new THREE.Vector2()).toArray() };
  const m = inst.map((x) => ({ alle: x.userData.instances.length / 16, imBild: x.count,
    dreiecke: x.geometry.index.count / 3, ecken: x.geometry.attributes.position.count }));
  out.instanzen = { modelle: m.length, alle: m.reduce((s, x) => s + x.alle, 0), imBild: m.reduce((s, x) => s + x.imBild, 0),
    dreieckeImBild: m.reduce((s, x) => s + x.imBild * x.dreiecke, 0), eckenImBild: m.reduce((s, x) => s + x.imBild * x.ecken, 0) };
  out.speicher = { ...R.info.memory };
  measure();                                   // erster Durchgang wärmt auf (lag 0,9 ms höher)
  out.voll = { ...info(), ms: measure() };
  brushPass.setLevel(null);
  out.ohnePinsel = { ...info(), ms: measure() };
  for (const x of inst) x.visible = false;
  out.ohneInstanzen = { ...info(), ms: measure() };
  for (const o of others) o.visible = false;
  out.ohneUebrige = { ...info(), ms: measure() };
  for (const o of others) o.visible = true;
  for (const x of inst) x.visible = x.count > 0;
  brushPass.setLevel(undefined);
  return JSON.stringify(out);
})()
```

Hinweis zur letzten Stufe: `others` erfasst alle durchsichtigen Netze mit eigener Reihenfolge, auch Sternpunkte und
Überlagerungen des Bretts, die in jeder Welt gleich sind. Als Differenz zwischen zwei Welten oder zwei Fassungen
stimmt der Wert, als Absolutwert der Skybox nicht. Felsen (`bakedMesh`) und Fische bleiben in dieser Stufe sichtbar.
