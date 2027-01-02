# Prüfung 02: Der neue Wald im Spiel, Vorabfassung (Ticket 04)

Stand 1.1.2027, Commit 1cd19cb, Gutachter Fable 5.2. Geprüft an den Spielbildern in
`tools/blender/out/forest/spiel/` (beide Übersichten, alle 13 Waldbilder, alle 13 Strandbilder, die sechs Bilder zum
Pinsel), dazu fünf eigene Spielbilder mit vollem Brett und farbigen Strahlen (Abschnitt 10). Pixelangaben meinen die
Spielbilder 1081 × 2401 (Handy hochkant, 393 × 873 CSS-Pixel bei 2,75); «von oben» ist die Ausgangsansicht. Es ist
die Vorabfassung mit wenigen Samples im Panorama: Rauschen und Wolkigkeit des Bodens sind nicht bewertet.

## 1. Gesamturteil

**Für die Endfassung abgenommen mit Auflagen.** Der Wald ist ein anderes Bild als in Prüfung 01: Von den fünf Fragen
des Nebeneinander-Tests sind jetzt vier mit Ja beantwortet, die fünfte knapp nicht (Abschnitt 4). Flach gedreht ist
er auf dem Niveau des Strands, in der Ferne darüber: Gipfel mit harten Graten, Nebelbänke, Mond mit Wolken. Farbige
Strahlen und volle Bretter lesen sich auf dem neuen Grund einwandfrei. Die Kosten liegen unter dem Strand und unter
dem Wald von heute.

Das Hauptbild, Handy von oben, hat noch drei Mängel, die vor dem endgültigen Rendern behoben sein müssen, weil alle
drei das Panorama oder die Kulisse ändern:

1. **Der Boden ist unscharf gezeichnet.** Pfad und Tümpelufer haben Ränder von 12 bis 53 Pixeln Breite, alles aus
   dem Netz der Kulisse 1 bis 3 Pixel, die Gischt am Strand 2 bis 4. Der Pfad sieht aus wie eine Textur in zu
   kleiner Auflösung, und ohne gezeichnete Kante liest sich die türkise Fläche eher als Wasser denn als Wiese.
2. **Die Mondspiegelung im Tümpel** ist der hellste und rundeste Fleck der Welt (L 79, so gross wie ein Spielstein)
   und steht in 090 genau über einer Lichtquelle am Brettrand.
3. **Der obere Brettrand** hebt sich zu wenig vom Boden ab: Das Kriterium 13 (10 L am Umriss) ist auf 40 bis 78 %
   des Umrisses erfüllt statt auf 90 %.

Alle drei kosten nichts oder fast nichts (Abschnitt 8). Danach einmal endgültig rendern; die dritte Prüfung braucht
nur noch die Endfassung.

## 2. Was gelungen ist

- **M1 bis M5 aus Prüfung 01 sind umgesetzt.** Heller Boden: 89 bis 99 % der Fenster unter 8 L, 65 bis 84 % unter
  5 L (verlangt 80 und 55 %; der Strand hat nach demselben Mass 59 bis 78 und 47 bis 72 %). Kein Schattenkeil mehr
  im unteren Band. Kopfband im Mittel L 6 bis 11, Spanne 6 bis 15 L.
- **Ferne und Nachthimmel** (`waldflach_000`, `waldflach_090`): fünf und mehr Tiefenstufen im Wechsel, Gipfel in
  ebenen Flächen, Nebel in Bänken statt als Kante, Mond in Creme (`#D5D0B9`, L 83) als einziger warmer Ton des
  Himmels. Das ist der Zeichenstil der Strandinseln, in die Nacht übersetzt.
- **Flacher Blick auf die Blickpunkte** (`waldflach_000` unten): Felsgruppe, liegender Stamm, Pilze, dürres Gras,
  Pfad in den Wald, Glühwürmchen dem Pfad entlang. Das ist ein entworfener Ort.
- **Kulisse als ein gemaltes Netz:** Felsen in drei Tönen mit Moos als scharfer Fläche, Stumpf mit Jahrringen,
  Kiesel, Büschel. Keine Felstextur, kein zusätzlicher Zeichenaufruf über der Grenze.
- **Brett gegen Welt im Grossen:** Im Graustufenbild liegt das Brett (Feld L 32, Polster L 28) als dunkle, klare
  Form auf hellem Grund (L 51 unter dem Brett). Am Strand ist es umgekehrt (helles Brett, mittlerer Grund). Beides
  trägt.
- **Spielsteine und Strahlen** (eigene Bilder, Level 208 und 212): Strahlen blau L 68, grün L 69, rot L 80, magenta
  L 87, cyan L 84 auf dem Feld mit L 35. Die Welt ist zu 95 % Türkis und Blau; die Farbe gehört den Spielsteinen.
  Das ist richtig so.
- **Welt ohne schwarze Löcher:** Unter dem Verlauf der Kopfzeile (ab 24,5 % der Höhe) liegen 0,2 bis 1,6 % der
  Fläche unter L 12 (erlaubt 3 %).

## 3. Messungen

Von oben, acht Drehungen. «Heller Boden»: Fenster von 40 CSS-Pixeln ohne Block unter L 38, Anteil mit Schwankung
unter 8 und unter 5 L. Wertgruppen der Welt ab 15 % der Höhe: dunkel unter L 25, mittel bis 42, hell bis 62, Lichter
darüber.

| Drehung | Kopfband Mittel / Spanne | unteres Band L, unter 5 L | heller Boden unter 8 / 5 L | dunkel / mittel / hell / Lichter | Umriss mit 10 L | Glühwürmchen |
| --- | --- | --- | --- | --- | --- | --- |
| 000 | 6,4 / 10,2 | 47,5, 74 % | 94 / 75 % | 16 / 23 / 61 / 0,1 % | 74 % | 5 |
| 045 | 6,7 / 9,2 | 44,6, 42 % | 89 / 65 % | 19 / 26 / 55 / 0,3 % | 44 % | 3 |
| 090 | 6,7 / 7,6 | 46,2, 76 % | 99 / 84 % | 21 / 20 / 59 / 0,4 % | 57 % | 4 |
| 135 | 6,2 / 6,1 | 46,3, 66 % | 93 / 70 % | 23 / 23 / 53 / 0,2 % | 45 % | 4 |
| 180 | 7,0 / 13,2 | 46,9, 57 % | 91 / 66 % | 22 / 18 / 60 / 0,0 % | 78 % | 5 |
| 225 | 8,2 / 15,2 | 46,0, 79 % | 93 / 76 % | 17 / 27 / 56 / 0,2 % | 41 % | 4 |
| 270 | 11,0 / 15,4 | 48,9, 81 % | 96 / 81 % | 13 / 22 / 64 / 0,1 % | 66 % | 5 |
| 315 | 9,2 / 11,1 | 48,7, 85 % | 94 / 76 % | 15 / 27 / 58 / 0,2 % | 40 % | 3 |
| Strand | 30 bis 36 / 10 bis 28 | 63 bis 66, 57 bis 100 % | 59 bis 78 / 47 bis 72 % | 0 / 1 bis 3 / 22 bis 41 / 57 bis 75 % | | |

Weitere Werte:

- **Farbe des Bodens:** unteres Band Farbton 188 bis 189°, Sättigung 0,55 bis 0,58, L 45 bis 49. Das Wasser am Strand:
  156 bis 178°, 0,27 bis 0,55, L 63 bis 66. Wiese und Lagune liegen also nur 10 bis 30° auseinander; getrennt werden
  sie durch die Helligkeit (rund 17 L) und durch das, was darauf gezeichnet ist.
- **Farbfamilien nach AD 5** (Welt ab 15 %, Sättigung über 0,12): kühl 84 bis 94 %, Schatten 4,6 bis 12,4 %, warm
  2,0 % in 000, 045, 180; 1,2 bis 1,5 % in 135, 225, 315; 0,6 % in 090; 0,1 % in 270. Der warme Anteil ist fast nur
  der Pfad (`#7E786B`, Sättigung 0,15) und das dürre Gras. Grün gibt es nach Mass nicht: Was am Bach und am Ufer grün
  wirkt, misst 191 bis 197° (Kontrastwirkung, wie in Prüfung 01).
- **Pfad:** gleich hell wie der Boden (L 51 gegen 52), getrennt nur durch die Farbe, mit einer dunkleren Randlinie
  (L 42 bis 47). Übergang am Rand, 10 bis 90 % des Farbabstands: 12 und 21 Pixel (000, links und rechts), 18 (180),
  41 (135). Tümpelufer (090): 53 Pixel. Zum Vergleich: Kiesel und Felskanten aus dem Netz 1 bis 3 Pixel, Gischt am
  Strand 2 bis 4 Pixel (sie ist eine gezeichnete Ebene des Spiels, kein Panorama). Ein Texel des Panoramas deckt am
  Handy rund 4,8 Pixel (11,4 gegen 55 Pixel je Grad bei 44° Sichtfeld).
- **Brett:** Feld L 32 bis 33 (`#345A66`, Farbton 194°), Polster L 28 bis 29 (`#254C55`), Boden unter dem Brett L 51
  (`#45818A`), Boden direkt über dem oberen Rand L 32 bis 45, im Mittel 37.
- **Mondspiegelung im Tümpel** (090): L 79 (`#ACCACE`), eine Scheibe von 65 × 48 Pixeln (24 × 17 CSS-Pixel), dazu
  Striche mit L 65 bis 69; 2990 Pixel über L 66. Kristall L 86, weisse Quelle L 99, Pilze am Brettrand L 92. Sonst
  liegt in der Welt, von den Glühwürmchen abgesehen, fast nichts über L 66 (in 000, 180 und 270 höchstens 75 Pixel).
- **Felsen:** Flächen L 35 bis 45 in 000 (im Schatten), L 48 bis 55 in 270, Kantenlicht bis L 63, als Linie 2 bis 3
  Pixel breit (1 CSS-Pixel). Angeschnittener Fels am linken Rand von 225: L 56 bis 63 auf rund 130 × 320 Pixel.
- **Glühwürmchen:** Kern L 94 bis 96 bei Sättigung 0,05 bis 0,08, also fast weiss, Hof gelbgrün; Durchmesser rund
  9 Pixel (3,3 CSS-Pixel). Die AD verlangt `#D9F06A` (Sättigung 0,56). Im Bild von oben 3 bis 5 (eigene Bilder 5
  und 6), flach 4 bis 7.
- **Kopfzeile:** Ihr dunkler Verlauf reicht bis 24 % der Höhe (am Strand steigt das Zeilenmittel von L 36 bei 15 %
  auf L 68 bei 24 %). Im Wald sind im Kopfband 56 bis 99 % der Pixel unter L 10.
- **Flach:** Himmel L 9 (oben) über L 47 auf L 60 am Horizont, Farbton 204 bis 220°. Mond 80 Pixel (29 CSS-Pixel),
  Mitte bei 23,5 % der Höhe. Nahe Fichte Licht `#307672` (L 45) gegen Schatten `#262B50` (L 19): 26 L und 55°
  auseinander. Wald im Panorama L 28 bis 35, 209 bis 213°.
- **Steine auf dem Feld** (Level 208): blauer Zielstein L 37 (`#274CC6`, 226°) auf Feld L 35 (194°): nur durch
  Farbton und Sättigung getrennt. Das ist der schwächste Stein auf diesem Brett (betrifft E11, Abschnitt 6).

## 4. Abnahmekriterien (AD 5)

| Nr. | Kriterium | Urteil |
| --- | --- | --- |
| 1 | Nebeneinander-Test | vier Ja, eines knapp nein (unten) |
| 2 | Gehört zum Strand | flach ja. Von oben fast: beide zeigen eine ruhige türkise Fläche mit wenigen Kleinformen; am Strand sind die Formen auf dem Grund scharf gezeichnet, im Wald weich (M1) |
| 3 | Daumennagel 49 × 109 | ja: Brett klarste Form, dunkler Waldrahmen oben, Pfad als eine Kurve, keine Streifen |
| 4 | drei Farbfamilien | kühl und Schatten ja; warm 0,1 bis 2,0 % statt 2 bis 6 %. Dem Auge nach ja ausser in 090 und 270 (S2) |
| 5 | kein Fleck unter L 10 | ja unter dem Verlauf der Kopfzeile (0,2 bis 1,0 % unter L 10). Im Kopfband ist es fast schwarz, das macht der Verlauf (S3) |
| 6 | kein Streifen über ein Viertel der Breite | ja |
| 7 | drei Töne, Lichtseite je Krone | ja (flach 26 L und 55°; von oben in 315 reicht die grosse Krone von L 10 bis L 48) |
| 8 | keine graubeigen Gipfel, kein Weiss, keine Nebelkante | ja; einzig die Kerne der Glühwürmchen sind fast weiss (S2) |
| 9 | Ruhe (Mass aus Prüfung 01) | ja: 89 bis 99 % und 65 bis 84 %. Unteres Band unter 5 L in vier Drehungen über 75 %, in 045, 135, 180 darunter wegen Pfad und Kronen am unteren Rand: kein Mangel |
| 10 | ein bis zwei Blickpunkte | ja in 000, 090, 180, 225; drei in 270 (zwei Felsgruppen und Stumpf, S1); schwach in 135 (Bach, S5) und 045 |
| 11 | Gruppen, Lücken, drei Grössen | ja |
| 12 | flach: fünf Tiefenstufen, Gipfel, Sterne | ja in 000, 090, 180; in 270 drei bis vier Stufen (geschlossene Wand, Kann). Sterne sind zu sehen; das Feld um den Kleinen Wagen ist an diesen Bildern nicht prüfbar |
| 13 | 10 L am Umriss des Bretts | **nein:** 57 bis 78 % in den Hauptrichtungen, 40 bis 45 % in den Diagonalen (M3). Unterer Rand 44 von 46 Messpunkten, oberer 14 bis 34 von 49 |
| 14 | Kopfzeile | ja: Grund L 6 bis 11, Spanne bis 15,4 L (225 und 270 an der Grenze), Schrift über 10 : 1, auch flach und quer |
| 15 | Strahlen lesbar, keine Verwechslung | Strahlen ja. **Verwechslung: Mondspiegelung im Tümpel (M2)** |
| 16 | kein Stilbruch gezeichnet gegen gemalt | flach ja (liest sich als Dunst). In der Zwischensicht weiche Zone gleich hinter den scharfen Fichten (S4) |
| 17 | Download | ja: `base` 1,21 MB, `hd` 2,64 MB |
| 18 | Grafikspeicher | ja: 43 MB (Grenze 45) |
| 19 | Kosten je Bild | ja, mit wenig Reserve (Abschnitt 7) |
| 20 | ohne Bewegung bestanden | ja: Kein Urteil hier hängt an den Glühwürmchen |
| 21 | am Gerät | offen (Abschnitt 9) |

**Die fünf Fragen:**

1. *Entworfener Ort mit Blickpunkt?* Ja. Felsgruppe mit Stamm (000), Tümpel (090), Fels am Pfad (180), Stumpf
   (225, 270).
2. *Drei bis vier Helligkeitsgruppen?* Ja: dunkler Rahmen, Brett und Felsen im mittleren Wert, helle Lichtung,
   Lichter nur auf dem Brett (in der Welt 0,0 bis 0,4 % über L 62).
3. *Warm gegen Kalt?* Ja mit Vorbehalt: Pfad, dürres Gras, Stamm und Stumpf tragen es als Kontrast; in 090 und 270
   fehlt der Träger fast ganz, und die Glühwürmchen sind weiss statt gelbgrün.
4. *Dieselbe kantige Formensprache?* Ja. Fichten, Felsen, Gipfel sprechen eine Sprache; der Boden ist die ruhige
   Fläche dazu.
5. *Schrift und Brett auf Ruheflächen?* Schrift ja. Brett: unten ja, **oben knapp nein** (Boden im mittleren Wert
   am Rand, Felsen und Farn dicht daran).

## 5. Die Ansichten im Einzelnen

**Von oben (massgeblich).** Die Aufteilung stimmt: ruhige Fläche unten, Bühne oben, dunkler Rahmen. Was noch nach
Vorstufe aussieht, ist die Zeichnung des Bodens. Der Strand hat auf seiner ruhigen Fläche scharfe Kleinformen
(Gischtkante, Fische), der Wald eine scharfe Sorte (Kiesel, Büschel aus dem Netz) und eine weiche (Pfad, Ufer, Bach
aus dem Panorama). Die beiden Sorten liegen nebeneinander: blauviolette Kiesel mit harter Kante am Rand eines Pfads
ohne Kante (`wald_135` unten rechts). Das ist der eine sichtbare Stilbruch des Bilds.

In 090 und 270 schaut der Pfad unter dem Brett als formloser beiger Lappen hervor (090: links um x 0 bis 260 und
rechts um x 790 bis 1010, y 1690 bis 1790; 270: x 400 bis 720, y 1680 bis 1740). Er liest sich dort nicht als Pfad,
sondern als Fleck.

**Felsen.** Der Schritt von der Textur zum gemalten Netz hat sich gelohnt: In 000 ist die Felsgruppe das beste
Stück der Bühne. In 270 und 090 sehen die Blöcke noch nach geschliffenem Stein aus, weil jede Kante eine helle
Linie trägt, auch die vom Mond abgewandten. Licht an allen Kanten ist ein Umriss, kein Licht.

**Flach.** Hält neben dem Strand. Der Übergang von den Modellen (Türkis, 177 bis 185°, scharf) zum Panorama (Blau,
209 bis 213°, weich) liest sich als Dunst. Die Sorge des Umsetzers zur weicheren Ferne teile ich für diese Ansicht
nicht. 270 ist eine geschlossene Wand, das darf eine Seite eines Waldes sein; die vier Richtungen unterscheiden sich
so deutlich, dass man sich am Drehen orientieren kann.

**Zwischensicht** (eigenes Bild `p02_mintaka_000`, um 0,55 geneigt): Im oberen Drittel steht der Wald des Panoramas
gleich hinter den letzten scharfen Fichten, ohne Dunst dazwischen. Dort sieht die Weichheit nach Auflösung aus
(S4).

**Quer.** Die Gipfel stehen hinter dem Titel; die Schrift bleibt lesbar (Grund L 15 bis 22 unter dem Verlauf). Flach
gedreht bei 090 steht der Mond hinter «ZIELE» und wird vom Verlauf auf L 46 gedämpft (`p02_quer_flach2_090`). Im
Querformat liegt der Horizont an der Unterkante der Kopfzeile; jeder Mond über dem Horizont steht dort dahinter. Das
ist hinzunehmen, das Querformat ist nicht massgeblich.

## 6. Entscheide

- **Pinsel am Handy: aus** (E10 bestätigt). Stufe 3 kostet 2,41 ms und 84 Aufrufe, Stufe 2 2,55 ms und 84; die
  Grenzen sind 2,31 ms und 79. Der Unterschied im Bild: mittlere Abweichung 0,09 bis 0,24 L, über 5 L auf 0,3 bis
  1,2 % der Pixel. Von oben ist nichts gewonnen, Stufe 3 verwischt die Kanten der Felsen.
- **Brettfarbe E11: ja, als eigener, umkehrbarer Schritt nach der Endfassung.** Grund: Feld (194°) und Boden (188°)
  liegen heute 6° auseinander, mit `#1E5850` (172°) wären es 16°, und der blaue Zielstein (226°) rückt vom Feld ab.
  Abnehmen an einem Bildpaar von Level 208 von oben: angenommen, wenn der Umriss (Mass von M3) nicht schlechter
  wird und die Helligkeit des Felds bei L 32 bis 35 bleibt.
- **Mond: Grösse 1,9° und Höhe 4,3° bleiben.** Hochkant flach steht er knapp unter dem Verlauf der Kopfzeile, höher
  geriete er darunter, tiefer in den Nebel. Dass die Lampe der Szene bei 45° steht, merkt niemand; die Richtung
  stimmt.
- **Glühwürmchen: Zahl und `on` 0,8 bleiben.** 3 bis 6 im Bild von oben, alle im oberen Band, keines im unteren: Das
  ist ruhig genug und reicht. Keine weiteren Partikel. Die Farbe ist zu ändern (S2). Das Flackern beurteilt der
  Nutzer am Gerät.
- **Sechs statt fünf Modelle: angenommen.** Die Kulisse ersetzt Felstextur und `bakedMesh`; bindend sind die
  Zeichenaufrufe (78 und 79 von 79) und die Ecken (höchstens 48 806 von 50 000), beide eingehalten. In der Spec
  nachführen. Ein siebtes Modell gibt es nicht.
- **Offene Punkte des Umsetzers:** Gipfel hinter der Kopfzeile im Querformat: hinnehmen. Ferne weicher als die
  Modelle: flach in Ordnung, Zwischensicht S4. Geschlossene Wand in 270: hinnehmen (Kann).

## 7. Kosten

Nach `messwerte.md`, nicht nachgemessen (ich durfte nur leichte Läufe). Alle Grenzen sind eingehalten: `base`
1,21 MB (1,40), `hd` 2,64 MB (4,0), Grafikspeicher 43 MB (45), Aufrufe 78 hochkant und 79 quer (79), Ecken im Bild
höchstens 48 806 quer (50 000), Bildzeit 1,97 bis 1,99 ms hochkant und 2,15 bis 2,25 ms quer (2,31), keine
bildfüllende durchsichtige Ebene, kein zusätzlicher Durchgang. Der Wald ist damit billiger als der Strand (2,66 ms,
82 Aufrufe) und als der Wald von heute (2,23 ms, 1464 Instanzen).

Die Reserve ist klein: 1194 Ecken, kein Aufruf, 0,06 ms im Querformat. Daraus folgt für die Nacharbeit: nichts, was
einen Aufruf oder eine Ebene braucht; höchstens einige hundert Ecken in der Kulisse. Nach der Endfassung sind Grösse
von `base` und die Bildzeit neu zu messen.

## 8. Mängelliste

Höchstens zwei Runden: M1 bis M3 und die Soll-Punkte in einer Runde an der Vorabfassung, dann endgültig rendern.

### Muss

**M1. Pfad und Ufer mit gezeichneter Kante.**
Befund: Rand des Pfads 12 bis 41 Pixel weich, Tümpelufer 53, daneben Kiesel mit 1 bis 3 Pixel. In 090 und 270
schaut der Pfad als Lappen unter dem Brett hervor.
Weg: Zuerst im Panorama mit harter Kante zeichnen; es kann am Handy rund 6 bis 8 Pixel erreichen (ein Texel deckt
4,8). Reicht das nicht, den Pfad im hellen Teil der Lichtung (bis rund 12 m, dort fällt kein Schatten darauf) und
das Ufer des Tümpels als flache Form ins Netz der Kulisse nehmen, mit gemalten Farben wie die Felsen (dann sind 3
Pixel erreichbar); weiter aussen bleibt der Pfad im Panorama. Der
Pfad bleibt so hell wie der Boden (heute L 51 gegen 52): Das hält die Fläche ruhig. Die Führung so legen, dass in
jeder der acht Drehungen entweder ein Stück Pfad mit beiden Rändern zu sehen ist oder keines.
Kosten: im Panorama keine; über das Netz geschätzt 300 bis 400 Ecken, kein Aufruf (Reserve 1194 Ecken, im
Querformat nachmessen).
Behoben, wenn: Übergang am Pfadrand höchstens 8 Pixel (3 CSS-Pixel) an drei Messstellen (000 bei y 1900, 180 bei
y 1850, 135 bei y 2000; heute 12 bis 41), am Ufer höchstens 8 (heute 53); heller Boden weiter über 85 % unter 8 L; kein beiger
Fleck am unteren Brettrand in 090 und 270; Ecken höchstens 50 000, Bildzeit quer höchstens 2,31 ms.

**M2. Mondspiegelung im Tümpel entschärfen.**
Befund: L 79, rund, 24 × 16 CSS-Pixel, so gross wie ein Kristall und nach der weissen Quelle das Hellste im Bild;
in 090 direkt über dem Brettrand (`p02_mintaka_oben`: genau über einer Quelle).
Weg: als drei bis fünf schmale, versetzte Striche statt einer Scheibe, im Ton des Monds gedämpft.
Kosten: keine (nur Panorama).
Behoben, wenn: hellste Stelle des Tümpels höchstens L 66, keine geschlossene helle Form breiter als 12 CSS-Pixel
und höher als 5; ausser Glühwürmchen liegt in der Welt nichts über L 66.

**M3. Heller Boden bis an den oberen Brettrand.**
Befund: Polster L 27 bis 33, Boden direkt darüber L 32 bis 45 (Mittel 37), also 4 bis 12 L Abstand. Unten stimmt
es (Boden L 51). Umriss mit 10 L Abstand: 57 bis 78 % in den Hauptrichtungen, 40 bis 45 % in den Diagonalen.
Weg: Die helle Lichtung bis rund 17 m führen statt bis 14 m, frei von Schlagschatten; Felsen, Farn und Stamm erst
dahinter oder seitlich. Neben dem Umriss ist der Boden dann entweder hell (ab L 44) oder klar dunkel (unter L 16),
nie dazwischen.
Kosten: keine (Panorama, Lage der Kulisse).
Behoben, wenn: Boden über dem oberen Rand im Mittel mindestens L 44 (heute 37); Umriss mit 10 L in den vier
Hauptrichtungen mindestens 85 %, in den Diagonalen mindestens 60 %.

### Soll

**S1. Felsen: Licht nur zur Mondseite, keine hellen Anschnitte.** Kantenlicht an höchstens einem Drittel der Kanten
(denen zum Mond), als schmale Fläche von mindestens 2 CSS-Pixeln statt als Linie. In 270 eine der beiden Gruppen
zurücknehmen (Flächen höchstens L 48), damit zwei Blickpunkte bleiben. Kein Fels über L 50, der vom Bildrand
angeschnitten wird (heute 225 links, L 56 bis 63). Kosten: keine (Farben je Ecke). Behoben, wenn die drei Werte
stimmen.

**S2. Warm gegen Kalt in jeder Drehung.** Glühwürmchen gelbgrün statt weiss: Kern mit Sättigung ab 0,3 bei höchstens
L 90 (heute 0,05 bis 0,08 bei L 95), etwa `#E2F27A`. In 090 und 270 je ein warmer Träger im oberen Band (dürres
Gras am Ufer und beim Stumpf, wie in 000). Kosten: Farbe keine; Gras rund 60 Ecken. Behoben, wenn der warme Anteil
in allen acht Drehungen mindestens 1 % ist (heute 0,1 bis 2,0 %). Nicht über die Sättigung des Pfads lösen.

**S3. Kopfband nicht schwarz.** Der Verlauf der Kopfzeile dunkelt stärker ab, als Prüfung 01 annahm. Den Ring von 22
bis 30 m im Panorama um rund 8 L heben, damit die Kronen hinter dem Titel zu sehen sind wie in 270 und 315. Kosten:
keine. Behoben, wenn das Kopfband in allen acht Drehungen im Mittel L 10 bis 16 hat (heute 6 bis 11), 95 % unter
L 26, Spanne höchstens 15.

**S4. Dunst hinter der letzten Reihe.** Im Panorama zwischen rund 40 und 60 m einen Dunstschleier legen, damit die
weiche Zone hinter den scharfen Fichten als Luft gelesen wird. Kosten: keine. Behoben, wenn in der Zwischensicht
(Neigung 0,55) der Wald direkt hinter den Modellen mindestens 12 L heller ist als ihre Schattenseiten (heute L 18
bis 22 gegen L 13 bis 15).

**S5. Bach in 135.** Heute ein weiches blaues Band ohne Ufer. Entweder mit gezeichnetem Ufer und zwei bis drei
gedämpften Mondstrichen (wie M1 und M2) oder weglassen. Kosten: keine oder im Rahmen von M1.

### Kann

- Hof um den Mond im Panorama (weich, 3 bis 4°), damit er im Dunst sitzt.
- 270 flach: eine Nebelbank zwischen den nahen Fichten und dem Wald dahinter, für eine vierte und fünfte Stufe.
- Kiesel am Pfad etwas weniger gesättigt (heute blauviolett, sie lesen sich neben dem beigen Pfad als Edelsteine).

## 9. Am Gerät zu prüfen (Nutzer, Poco hochkant, zuerst von oben)

1. Zeichenstil: «wie die Insel»? (Kriterium 21; nach der Endfassung.)
2. Liest sich der Boden als Wiese oder als Wasser?
3. Beim Drehen: Bleiben Felsen, Stumpf und Kiesel auf ihren gemalten Schatten, oder gleiten sie?
4. Beim Drehen: Flimmern die hellen Kantenlinien der Felsen, die Farne, die Büschel (1 CSS-Pixel breit)?
5. Glühwürmchen: Zahl, Grösse, Takt des Aufleuchtens. Ruhig oder nervös? Lenken sie vom Brett ab?
6. Helligkeit: bei halber Displayhelligkeit und im Freien. Brett, Pfad und blaue Zielsteine lesbar? Kopfband ein
   schwarzer Balken?
7. Stufen in den weichen Verläufen (Boden, Himmel flach gedreht).
8. Beim Kippen von oben nach flach: Springt etwas ins Bild, stört die weiche Zone hinter den nahen Fichten?
9. Flach bei 090: Sitzt der Mond gut unter der Kopfzeile? Im Querformat: Stört er dahinter?
10. Wärme und Akku: zehn Minuten Wald gegen zehn Minuten Strand.

## 10. Wie gemessen wurde

Eigene Skripte in Node ohne Pakete, im Scratchpad
`C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\pruefung-02\` (`mess.mjs`, `krit.mjs`,
`kante2.mjs`, `saum.mjs`, `dunkel2.mjs`, `gluehen.mjs`, `pinsel.mjs`, `probe.mjs`; Ausgabe in `mess.txt`). L ist
CIE L*, Farbton und Sättigung nach HSV. Bänder: Kopf 0 bis 15 %, oberes Band 15 bis 30 % (Diagonalen bis 26 %),
unteres Band ab 70,8 % (Diagonalen ab 80 %), Brett und Knöpfe ausgenommen. Umriss: alle 2 % der Kantenlänge ein
Messpunkt von 11 × 11 Pixeln, 32 Pixel innen gegen 30 Pixel aussen, Eckpunkte des Bretts von Hand gesetzt (in den
Diagonalen auf etwa 15 Pixel genau). Übergang an einer Kante: quer zur Kante, über 5 Pixel längs gemittelt, Weg von
10 auf 90 % des Farbabstands der beiden Seiten.

Eigene Spielbilder (leichte Läufe, einzeln, im selben Ordner): `p02_kochab_oben.png` (Level 212, 25 Teile, von
oben), `p02_mintaka_oben.png` (Level 208, vier Prismen, von oben bei 090), `p02_mintaka_000.png` und
`p02_mitte_270.png` (Level 208 und 175, Neigung 0,55), `p02_quer_flach2_090.png` (quer, flach, zum Mond).
`p02_quer_flach_090.png` ist ungültig (von mir über die Grenze der Neigung gekippt) und ohne Aussage.

Nichts am Code, an den Daten oder an `bilder/` geändert, kein Blender, nichts committet.
