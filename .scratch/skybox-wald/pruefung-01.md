# Prüfung 01: Modelle und Nahbereich der Mondlichtung (Ticket 02)

Stand 1.1.2027, Commit 691f247, Gutachter Fable 5.2. Geprüft an den Vorschauen in
`tools/blender/out/forest/vorschau/` (alle 15 Bilder), am Strand und am Wald von heute (`ist-*.png`), an
`bilder/Strand.png` und `bilder/Skyboxen.png`. Zusätzlich selbst gerendert (nicht im Repo, nur im Scratchpad):
die Ansicht von oben bei 45°, 135°, 225°, 315° und die Ausgangsansicht mit `scharf x2` (Fichten und Felsen ungemalt
wie am Handy). Pixelangaben meinen die Vorschaubilder 393 × 873.

## 1. Gesamturteil

**Nicht abgenommen, aber auf dem richtigen Weg.** Gegenüber dem Wald von heute ist der Stand ein grosser Schritt:
drei Farbfamilien, kein Schwarz, Fichten mit Körper, ein entworfener Ort. Flach gedreht (`handyflach_000`,
`handyflach_270`) hält der Nahbereich neben der Strandinsel stand. Das Hauptbild, Handy von oben, tut es noch nicht:
Der Boden der Lichtung ist überall gleich stark belebt, die Felsen sehen von oben wie Kristalle mit grünem Deckel
aus, ein Schattenkeil quert das untere Band, hinter der Kopfzeile stehen helle Kronen. Es fehlt nicht an Qualität
der Teile, sondern an der Rangordnung: wo Ruhe, wo Detail.

Von den fünf Fragen des Nebeneinander-Tests sind drei mit Nein beantwortet (Abschnitt 4). Die Fichten sind auf
Studio-Niveau, der Rest braucht eine Runde.

## 2. Was gelungen ist

- **Fichten.** Gestufte Röcke, klare Licht- und Schattenseite, unregelmässiger Umriss, jede Fläche ein Ton. In
  `handy_000` liegen Licht und Schatten einer Krone 47 L und 40° Farbton auseinander (`#56A2A2` gegen `#10254E`;
  verlangt sind 25 L und 30°). Ungemalt (`scharf`) sehen sie so gut aus wie gemalt: Das stützt Entscheid E10
  (Pinsel am Handy aus).
- **Palette getroffen.** Nachgemessen liegen Boden (`#46889E`, AD `#3F7F8F`), Fels im Licht (`#7493B0`, AD
  `#7F9DB8`), Fels im Schatten (`#243067`), Moos (`#36816F`, AD `#3F8A72`), Baumschatten (`#163459`, AD `#1D2E5E`)
  innerhalb der Toleranz. Unter L 12 liegen 0 bis 2 % der Fläche.
- **Flacher Blick.** Felsgruppe mit liegendem Stamm und Pilzen, Pfad in S-Form, Stumpf im Farn: Das sind Orte, man
  will hinschauen. Die Felsgruppe von der Seite (Modellblatt) hat die Qualität der Strandfelsen.
- **Tümpel** (`handy_090`, oberes Band): als Blickpunkt sofort lesbar.
- **Pfad:** führt in 000, 045, 180 von unten zum Brett, ruhige Form, richtige Breite.
- **Kosten am Handy:** höchstens 34 Instanzen, 12 198 Dreiecke, 22 737 Ecken im Bild von oben. Das ist ein Fünftel
  der Dreiecke von heute.

## 3. Messungen

Eigene Nachmessung (Node-Skript über die PNG, 8 × 8 gemittelt wie `vorschau.py`, Welt ohne das Band des Bretts;
Strand und Wald alt aus den Spielbildern, auf 393 × 873 verkleinert, mit Kopfzeile und Knöpfen im Bild).

| | neu 000 | neu 090 | neu 180 | neu 270 | Strand | Wald alt |
| --- | --- | --- | --- | --- | --- | --- |
| L Median Welt | 45,6 | 44,7 | 43,3 | 47,1 | 62,4 | 16,5 |
| unter L 24 / 24 bis 40 / 40 bis 60 / über 60 (%) | 22 / 19 / 59 / 0 | 17 / 27 / 56 / 0 | 23 / 22 / 55 / 0 | 8 / 22 / 69 / 0 | 4 / 18 / 20 / 58 | 78 / 20 / 2 / 0 |
| ruhig nach AD 9 (40 px, unter 8 L) | 19 % | 24 % | 21 % | 23 % | 54 % | 6 % |
| Anteil der Welt, der heller offener Boden ist (Fenster ohne Block unter L 38) | 39 % | 40 % | 39 % | 40 % | 90 % | |
| davon unter 8 L / unter 5 L | 46 / 26 % | 55 / 21 % | 51 / 17 % | 57 / 27 % | 70 / 64 % | |
| Kopfzeile 0 bis 15 %: L Mittel, Spanne 5 bis 95 %, hellster Block | 28 / 39 / 63 | 27 / 24 / 56 | 27 / 30 / 53 | 35 / 31 / 56 | 37 / 17 / 48 | 16 / 21 / 39 |
| Saum am Brett: Anteil mit mindestens 10 L Abstand zum Feld (L 33) / zum Rand (L 41) | 80 / 48 % | 72 / 47 % | 78 / 37 % | 82 / 34 % | 100 / 100 % | |
| warm, pixelgenau (H 30 bis 75, Sättigung über 0,15) | 2,5 % | 1,3 % | 0,9 % | 1,4 % | | 0 |

Drei Befunde aus den Zahlen:

1. **Das Mass «ruhig» ist am Strand geeicht** (54 % mit derselben Messung). Dort ist 90 % der Welt offene Fläche.
   Im neuen Wald sind es 40 %, der Rest sind Kronen, Felsen und Schatten, die nie ruhig messen und es auch nicht
   sollen. 55 % über das ganze Bild ist mit 6 bis 10 Kronen im Bild nicht erreichbar.
2. **Der offene Boden selbst ist aber nur halb so ruhig wie Sand und Lagune:** 17 bis 27 % der Fenster schwanken
   unter 5 L, am Strand 64 %. Das ist der eigentliche Mangel.
3. **Warm wird untermessen.** Das dürre Gras misst `#85866B` (Sättigung 0,20), der Pfad `#6A6F6F` (fast grau), die
   Stämme `#787380`, die dunklen Flecken hinter den dürren Büscheln `#292640`. Gegen das satte Türkis des Bodens
   (Sättigung 0,56 bis 0,62) wirken diese neutralen Töne goldgelb, braun, lachsfarben und weinrot
   (Simultankontrast). Der Umsetzer hat es im Code selbst notiert («Warmes wird im Schatten weinrot»). Es gibt im
   ganzen Bild kein einziges rötliches Pixel. Folge: nicht nach der Zahl nachsättigen.

Geometrie der Ansicht von oben, aus `vorschau.py` nachgerechnet (Kamera 38 m über dem Boden, 12,8 m neben der
Brettmitte). Sie gilt in jeder Drehung, darum lassen sich die Bänder des Bilds als Ringe um das Brett lesen:

| Bildband | Boden, Abstand von der Brettmitte | Rolle |
| --- | --- | --- |
| unteres Band, 69 bis 100 % (mit den Knöpfen) | 1 bis 10 m, auf der Seite der Kamera | **Mondfläche:** die ruhigste Stelle |
| hinter dem Brett verdeckt, seitlich als Streifen sichtbar | 1 bis 14 m | Übergang |
| oberes Band, 15 bis 31 % | 14 bis 22 m | **Bühne:** Blickpunkt und Waldrand |
| Kopfzeile, 0 bis 15 % | 22 bis 30 m | **Kopfring:** dunkelster Ring |

## 4. Abnahmekriterien (AD 5), soweit prüfbar

| Nr. | Kriterium | Urteil |
| --- | --- | --- |
| 1 | Nebeneinander-Test | **nein**, drei von fünf Fragen (unten) |
| 2 | Gehört zum Strand | flach ja; von oben nein: Der Strand zeigt von oben Fläche mit wenigen scharfen Kleinformen, der Wald ein dichtes Suchbild |
| 3 | Daumennagel 49 × 109 | Brett ist die klarste Form, der Waldrahmen oben ist erkennbar; unten Sprenkel, in 000 ein dunkler Keil |
| 4 | drei Farbfamilien | kühl 76 bis 91 %, Schatten 6 bis 18 %, warm 0,9 bis 2,5 % (pixelgenau). Dem Auge nach erfüllt in 000 und 045, dünn in 090 und 180 |
| 5 | kein Fleck unter L 10 | fast: einzelne Pixel im Kern der Krone `#091439` (L 8), 0,1 % der Fläche |
| 6 | kein Streifen über ein Viertel der Breite | **nein:** Schattenkeil in `handy_000` (x 0 bis 185, y 735 bis 820), 47 % der Breite; zwei Keile in 315 (x 180 bis 330, y 740 bis 873) |
| 7 | drei Töne, Lichtseite je Krone | ja in 000, 045, 090, 180; **nein mit dem Mond im Rücken** (270, 315): Flächen einer Krone nur 10 L auseinander (`#1E5D78` bis `#2F798D`) |
| 9 | 55 % ruhig | **nein** (19 bis 24 %); das Mass wird ersetzt, Abschnitt 6 |
| 10 | ein bis zwei Blickpunkte je Drehung | klar in 000 (Felsgruppe), 090 (Tümpel), 270 (Felsen, Stumpf), 135 (Bach); schwach in 045, 180, 225, 315 |
| 11 | Gruppen, Lücken, drei Grössen | ja |
| 13 | 10 L am Umriss des Bretts | mit dem Platzhalter nein (34 bis 48 % gegen den Rand, 72 bis 82 % gegen das Feld); endgültig erst mit dem echten Brett |
| 14 | Kopfzeile | Mittel erfüllt (25 bis 35, in 270 genau an der Grenze), Spanne **nicht** (24 bis 39 L statt 15) |
| 19 | Kosten je Bild | Handy ja; quer bis 58 923 Ecken über der Grenze, Lösung in Abschnitt 7 |

**Die fünf Fragen:**

1. *Entworfener Ort mit Blickpunkt?* Ja in vier Drehungen, in vier weiteren nur Bäume und Kleinzeug. Die alte
   Fichte (Blickpunkt 3) ist von oben nicht als Einzelbaum zu erkennen: In `handy_180` stehen vier gleich grosse
   Kronen nebeneinander.
2. *Drei bis vier Helligkeitsgruppen?* **Nein.** Es sind zwei: dunkel (Schattenseiten der Kronen L 13 bis 19 und
   Schlagschatten L 17 bis 21 fallen zusammen) und mittelhell (Lichtung L 48 bis 53 und Lichtseiten der Kronen L 55
   bis 62 fallen zusammen). Über L 60 liegt nichts. Das Brett (L 33 bis 41) sitzt dazwischen.
3. *Warm gegen Kalt?* Ja mit Vorbehalt: nur als Kontrastwirkung neutraler Töne, und die Träger (grosse dürre
   Büschel) haben die falsche Form.
4. *Dieselbe kantige, gestufte Formensprache?* **Nein.** Fichten: ja. Felsen: von der Seite ja, von oben nein.
   Unterwuchs spricht eine dritte Sprache (dünne gebogene Krallen, glatte Mooskugeln), der Boden eine vierte (weiche
   Wolken).
5. *Schrift und Brett auf Ruheflächen?* **Nein.** Direkt am Umriss des Bretts liegen Büschel, Platten, Steine,
   Pilze; hinter dem Titel helle Kronenflächen.

## 5. Die Modelle im Einzelnen

**Fichten (Studio-Niveau, zwei Korrekturen).** Von der Seite stimmt alles: Etagen, Umriss, Wipfel, dunkle Lücken
zwischen den Röcken. Von oben liest man die Lichtrichtung sofort, die «Ringe» aber nur bedingt: Die Krone ist ein
gezackter Stern. Der Grund ist die Zackung: Jede Asthälfte hat sechs Ecken mit zwei Kerben, dazu einzelne lange
Äste. Das ergibt in der Summe den Umriss eines Ahorn- oder Stechpalmenblatts (`handy_270`, oberes Band: «gestapelte
Papiersterne»). Eine Kerbe je Hälfte genügt, liest sich ruhiger und spart ein Fünftel der Ecken. Zweite Korrektur:
Die Lichtseite (`#56A2A2`, L 62) ist heller als die Lichtung (L 50 bis 53) und heller als AD (`#3F8F8A`, L 55).
Am Waldrand verschmilzt sie mit dem Boden (`handy_000`, rechter Rand, y 90 bis 230), hinter der Kopfzeile ist sie
der hellste Fleck. Stamm: bei Modell 1 sichtbar, gut. Die Jungfichte misst von oben rund 30 CSS-Pixel (verlangt
40), das stört nicht.

**Dürrständer (brauchbar, heikel platziert).** Die Form stimmt. Von oben ist er fast unsichtbar, sein Schatten
aber ist eine gerade dünne Linie von bis zu 8 m (Modellblatt von oben): die Gestalt eines Strahls. Flach gedreht
ragen sechs helle Stangen über das Kronendach (`handyflach_270`, x 225 bis 255, y 270 bis 400), Ton 0,85 ist zu
hell.

**Felsgruppen (von der Seite gut, von oben nicht).** Von der Seite: stahlblaues Licht, Indigo im Schatten, Moos in
zwei Tönen mit gezacktem Rand, helle Kante. Das ist die Sprache der Strandfelsen. Von oben, und das ist die
massgebliche Ansicht, zeigt `block()` seine Bauart: ein Prisma mit fast senkrechten Wänden und einer ebenen
Deckfläche, fünf bis sechs gleichmässig verteilte Schnitte. Der Grundriss ist ein fast regelmässiges Sechseck, die
Deckfläche ganz mit Moos gefüllt. Ergebnis: grüne Vielecke mit blauem Rand. In `handy_270` unten rechts (x 285 bis
330, y 808 bis 870) liegt eines allein im Gras und sieht aus wie ein grüner Kristall des Spiels (AD 4.2: nichts in
der Welt darf mit einem Spielstein verwechselt werden). Die Strandfelsen haben 14 Schnitte, von jeder Seite drei
bis fünf Flächen in verschiedenen Tönen, und sie sind ineinandergeschoben. Dazu: Das Moos hat den Farbton des
Bretts (H 165 gegen 166 bis 172) und ist 8 bis 15 L heller. Die Flechten sind als Sprenkel über die Fläche gestreut
(«Masern») statt als zwei, drei Flecken.

**Unterwuchs (nicht auf Niveau).** Grasbüschel sind 1,0 bis 1,6 m breit (35 bis 45 CSS-Pixel), aus 9 bis 14
langen, gebogenen Halmen, die nach allen Seiten fächern. Von der Seite ist das Gras. Von oben ist es ein Seestern,
das dürre eine Koralle. Zusammen mit dem Türkis des Bodens (H 194 bis 198; die Lagune des Strands hat H 175) kippt
die Lichtung von oben in das Bild «Meeresgrund», gut zu sehen am Daumennagel neben dem Strand. Die Farne sind
feiner und stimmen, stehen aber zu zahlreich (15 um den Stumpf: eine helle Krallenmasse, in der der Stumpf die
einzige klare Form ist). Moospolster sind glatte mintgrüne Kugeln: andere Formensprache, von oben «Erbsen».
Stumpf mit Jahrringen und liegender Stamm: gut. Pilze und Blüten: richtig klein (2 bis 3 px, L 66 bis 72), keine
Verwechslung mit Steinen.

**Boden (grösste Baustelle).** Die Tupfer (Zellen um 0,6 m, drei Tonlagen, Moosinseln, ±7 % je Zelle, Farbstich je
Grosszelle) ergeben ein weiches Fleckenmuster über die ganze Lichtung. Vergrössert ist das ein hübsches Aquarell.
Am Handy ist es Tarnmuster: überall Kanten von 4 bis 8 L, nirgends eine Form. Genau davor warnt AD 1.4 (der Filter
macht aus weichem Rauschen Schlieren), und im Spiel wird das Panorama am Boden noch weicher. Die khakifarbene
Lasur der dürren Flächen rechts vom Pfad (`handy_000`, x 270 bis 330, y 620 bis 760) wirkt schmutzig.

**Pfad (gut).** Einzige Kritik: In `handy_180` läuft er als fast gerader Balken senkrecht durchs untere Band (x 190
bis 215, y 610 bis 873). Ein Bogen mehr.

**Tümpel (gut, ein Risiko).** Die Glanzstriche (`#B5CCD5`, L 81) sind die hellsten Pixel der Welt, gerade,
waagrecht, parallel, 20 bis 36 px über der Brettkante: Sie sehen aus wie Stücke des weissen Strahls.

**Schatten.** Farbe stimmt. Form nicht: siehe Kriterium 6. Die Ursache ist grundsätzlich: Bei Mond 45° ist der
Schatten so lang wie der Baum, 8 m sind von oben 230 CSS-Pixel oder 58 % der Bildbreite. Jede hohe Fichte am
mondseitigen Saum wirft einen Keil quer durch die Mitte.

## 6. Zur Ruhe: die Vorgabe

**Antwort auf die Frage des Umsetzers:** Die 55 % gelten nicht nach Messung. Die Zahl zählt Kronen und Felsen mit,
die belebt sein sollen, und ist mit dem verlangten Waldrahmen nicht erreichbar. Die Absicht dahinter gilt aber
strenger als heute erfüllt, und sie kostet die gemalte Wirkung nicht: Am Strand kommt die gemalte Wirkung aus dem
Gegensatz von grosser ruhiger Fläche und wenigen scharfen Kleinformen, nicht aus Flecken in der Fläche.

Was das Bild braucht, als Regel nach Ringen (gilt wegen der freien Drehung rundum):

1. **Mondfläche, r unter 10 m** (unteres Band mit den Knöpfen, und der Saum, in den die Strahlen hinauslaufen): ein
   Grundton mit langsamem Verlauf, der Pfad, eine dürre Schwade am Pfad als einzige warme Form, höchstens zwölf
   kleine Grasbüschel in zwei bis drei Gruppen am Rand. Keine Platten, keine Steine, keine Mooskugeln, keine
   Blüten, kein Schlagschatten, keine Tonkante über 2 L.
2. **Übergang, r 10 bis 14 m:** Tonfelder und Büschel setzen ein. Hohe Kronen nur auf der Seite gegenüber dem Mond.
3. **Bühne, r 14 bis 22 m** (oberes Band): Hier gehört das Detail hin. Vier Blickpunkte, Waldrand mit Buchten,
   Farn, Moos, Pilze, Blüten, Schatten der Gruppen. Zwischen zwei Blickpunkten bleibt der Boden wieder ruhig.
4. **Kopfring, r 22 bis 30 m:** der dunkelste Ring. Kronen als Masse mit gedämpften Lichtseiten, dunkle Streu,
   kein heller Nebel, keine hellen Felsflächen.

Messen statt der 55 %:

- Fenster auf hellem offenem Boden (40 px, kein Block unter L 38): mindestens 80 % unter 8 L **und** mindestens
  55 % unter 5 L (heute 46 bis 57 % und 17 bis 27 %; Strand 70 % und 64 %).
- Unteres Band (69 bis 92 % der Höhe) ohne Kronen am Rand: mindestens 75 % der Fenster unter 5 L.
- Der Wert nach AD 9 über das ganze Bild wird weiter ausgegeben, als Auskunft. Mit den Regeln oben landet er bei
  35 bis 45 %. Das genügt.

Die Maske «heller offener Boden» rechnet `vorschau.py` am einfachsten aus dem Bild selbst (wie oben) oder aus der
Maske der Sammlung «Spiel», die der Schalter `scharf` schon rendert.

## 7. Kosten

Am Handy liegt der Stand weit unter allen Grenzen. Teurer als nötig ist trotzdem einiges, und alles davon lässt
sich ohne sichtbaren Verlust sparen, zum Teil mit sichtbarem Gewinn:

1. **Zackung der Äste.** Modell w00 besteht aus 39 feinen Ästen (zwei Sechsecke, 12 Ecken, 8 Dreiecke) und 54
   groben (6 Ecken, 2 Dreiecke), dazu 45 Ecken für Stamm, Kern, Wipfel (aus 837 / 450 zurückgerechnet). Mit vier
   statt sechs Ecken je Hälfte (`HAELFTE` neu: (0 / 0), (1 / 0), (0,62 / 0,50), (0,40 / 1,0), also eine Kerbe
   statt zwei): 681 Ecken und 294 Dreiecke, also −19 % und −35 %. Über alle Fichten gerechnet fällt «quer
   flach» von 58 923 auf rund 47 900 Ecken, unter die Grenze. Die Daten der Modelle fallen von rund 51 auf rund
   41 kB roh.
2. **Zwischenlage oben weglassen** (`zwischen` nur für u unter 0,66): Die oberen zwei Etagen sind von oben 6 bis
   10 px gross, der zweite Kranz ist dort nicht zu sehen. Rund 60 Ecken je Modell.
3. **Modell w01 als Sparmodell.** Es stellt 196 von 397 Instanzen und steht vor allem im Kopfring, wo es dunkel
   und als Masse gelesen wird: `aeste=6`, feine Äste nur in den unteren drei Etagen. Ziel 480 Ecken (heute 681).
   Mit 1 bis 3 zusammen liegt «quer flach» bei rund 42 000 Ecken.
4. **Felsnetz.** 68 Blöcke, 3 522 Ecken. 13 Hanggruppen mit rund 40 Blöcken stehen bei r 23 bis 46 m, von oben nie
   im Bild und flach meist hinter Fichten. Auf fünf bis sechs Gruppen kürzen. Blöcke unter 1 m Höhe gehören nach
   Spec E5 ins Panorama, im Netz sind es heute über 20. Ziel rund 30 Blöcke, 1 600 Ecken. Wichtiger als die Ecken:
   Die Textur 512² verteilt sich dann auf halb so viele Blöcke, die Felsgruppe am Blickpunkt 1 wird doppelt so
   scharf, ohne ein Byte mehr.
5. **Dürrständer als eigenes Modell** kostet einen Zeichenaufruf für 26 Instanzen, die von oben kaum zu sehen
   sind. Behalten, wenn er in Ticket 04 flach gedreht trägt, sonst streichen (78 statt 79 Aufrufe).
6. **Nicht empfohlen:** Ecken zwischen den Asthälften teilen und im Shader flach schattieren (`flat`). Bringt 17 %,
   verlangt aber eine Änderung unter `src/` (E13).
7. **Ruhiger Boden spart Download:** `full.jpg` und `depth.png` komprimieren besser, wenn Tupfer, Platten und
   Büschel in der Mondfläche wegfallen.

Eigene Ecken je Vieleck (Abweichung 1) sind in Ordnung: Die harte Kante ist der Stil, und mit Punkt 1 ist der
Preis bezahlt. Die Zahl der Instanzen (397, im Bild von oben 29 bis 34) ist gut gewählt, den freien Spielraum am
Handy nicht auffüllen.

## 8. Mängelliste

### Muss (ohne das kein Studio-Niveau)

**M1 Mondfläche beruhigen.** Unteres Band aller Ansichten von oben, Boden bei r unter 10 m.
- Befund: Tupfermuster, neun Felsplatten mit Moospolster bei r 6,7 bis 7,5 m, drei kleine Felsgruppen bei r 9 bis
  9,6 m, Blüten, verstreute Büschel. Nur 17 bis 27 % der Bodenfenster unter 5 L.
- Änderung in `mat_boden()`: Alle Stufen mit dem Abstand ausblenden. Bei r unter 10 m ein Grundton, Stufe zwischen
  Tupfern höchstens 2 L, keine Moosinseln (`insel`), kein Farbstich je Grosszelle, Helligkeit je Zelle ±2 % statt
  ±7 %. Von r 10 bis 14 m auf die heutige Stärke anwachsen. Die dürre Lasur (`duerr`, Mischung 0,45) ganz streichen.
- Der Verlauf wird zur Hauptform (heute ±10 bis 20 %, kaum sichtbar): Mitte `#46889E` (L 53), bei r 10 m
  `#3F7D95` (L 49), am Waldrand `#346A82` (L 42). Der hellste Punkt darf 2 bis 3 m zur Mondseite versetzt liegen.
  Das senkt nebenbei den Median auf den Zielwert und gibt die Vignette aus der Welt (AD 3.5).
- Erlaubt sind in der Mondfläche höchstens zwei grosse Tonformen (6 bis 10 m, 4 L dunkler, klarer gebuchteter Rand,
  Buchten 1 bis 2 m). Sie lesen sich auch weich.
- `PLATTEN`: die neun Einträge mit r unter 10 m entfernen. Felsgruppen (8.9, 0.6), (−2.4, 9.3), (−8.9, −3.6)
  entfernen oder an einen Blickpunkt bei r über 14 m anschliessen. Moospolster und Blüten erst ab r 12 m.
- Erkennbar: Das untere Band zeigt Pfad, Verlauf und eine dürre Schwade, sonst Fläche. Messwerte nach Abschnitt 6.

**M2 Gras: kleine Striche in Gruppen statt Seesterne.** Überall im Boden, am deutlichsten `handy_000` und
`handy_270` unten, Daumennagel.
- Änderung `grasbueschel()`: 3 bis 5 Halme, Fächer ±35° (`az` Streuung 0,3 statt 0,5), Länge 0,8 bis 1,2, Bogen
  `seitlich` höchstens 0,15, `breit` 0,22. Instanzhöhe 0,22 bis 0,34 m statt 0,34 bis 0,58. Ein Büschel ist dann
  höchstens 0,6 m breit (17 CSS-Pixel), die Halme 8 bis 10 cm breit, damit sie das weiche Panorama überstehen.
- Streuung: Gruppen von 5 bis 12 Büscheln, alle in eine Richtung (±0,2 rad), Abstand in der Gruppe 0,5 bis 0,9 m,
  zwischen den Gruppen mindestens 4 m frei. Anzahl bei r unter 24 m auf rund ein Viertel.
- Dürres Gras: `#8F8667` (L 55, H 47, Sättigung 0,28) statt `#85866B` (H 63). Nicht satter, es wirkt schon jetzt
  golden. In zwei bis drei Schwaden: eine am Pfad, je eine bei Blickpunkt 1 und 4. Nie im Schatten der Fichten
  (dort wird es zum dunklen Fleck, `handy_000` x 165 bis 260, y 110 bis 175).
- Farn: je Stelle 3 bis 5 statt bis 15, 5 bis 7 Wedel.
- Erkennbar: Im Daumennagel keine hellen oder gelben Sterne mehr. Das dürre Gras misst pixelgenau H 40 bis 55.

**M3 Felsen für die Sicht von oben bauen.** Modellblatt von oben, `handy_270` unten rechts und oben (x 110 bis 175,
y 150 bis 235), `handy_000` (x 55 bis 175, y 150 bis 260).
- `block()`: 4 bis 5 Seitenschnitte mit ungleichen Winkeln (Streuung ±0,45 statt ±0,22), Grundriss gestreckt 1 zu
  1,4 bis 1,8. Zwei der Seitenschnitte als Schultern mit Normalen-z 0,45 bis 0,75 statt fast senkrecht. Deckfläche
  kleiner (Versatz 0,52) und 15 bis 25° geneigt, dazu zwei Brüche, die je 20 bis 35 % der Deckfläche abschneiden.
  Ziel: von oben drei bis fünf Flächen in mindestens drei Tönen, keine Fläche über 45 % des Umrisses, kein
  regelmässiges Vieleck.
- Moos in `mat_fels()`: nicht ganze Flächen. Maske aus Normalen-z über 0,6 **und** grobem Rauschen (rund 0,5 je
  Meter), so dass 40 bis 60 % der Oberseiten bedeckt sind. Eine Zunge darf 0,2 bis 0,4 m über die Kante hängen. Ton
  im Licht `#2F7562` (L 44), im Schatten `#245A55`: nicht heller als der Rand des Bretts.
- Kein Block steht allein. Jede Gruppe gross, mittel, klein, ineinandergeschoben (1 zu 0,5 zu 0,2). Höchstens sechs
  Gruppen im Umkreis von 24 m, alle bei r über 14 m. Höhe bis 3,1 m nur am Blickpunkt 1, sonst bis 2 m.
- Flechten: zwei bis drei Flecken je grosser Fläche statt Sprenkel (Rauschen 3,2 auf 1,2, Schwelle höher).
- Erkennbar: Im Modellblatt von oben füllt kein Grün einen Umriss. In keiner Ansicht eine sechseckige grüne Form.
  Die Gruppe hält von oben neben dem Felshaufen in `bilder/Strand.png` stand.

**M4 Schatten: Waldmantel auf der Mondseite.** `handy_000` unten links, `handy_315` unten.
- Auf der Mondseite (Richtung zum Mond ±70°, also x unter −4) wird der Waldrand gestuft: vorderste Reihe nur
  Jungfichten und kleine Fichten bis 3,5 m, dahinter bis 6 m, die hohen erst 8 m hinter der Kante. Regel für den
  Streuer: Höhe höchstens 3,5 m + 0,8 × (Abstand des Stamms von der Kante `rand(a)` nach aussen). Die von Hand
  gesetzten Bäume (−6.4, −9.2, 6.6), (−10.0, −7.6, 8.0), (−9.4, 5.9, 7.4), (−11.6, 8.6, 9.0), (−5.0, 9.3, 5.6)
  kürzen oder ersetzen. Auf der Gegenseite (x über 4) bleiben die hohen Kronen bei r 10 bis 12 m: Ihre Schatten
  fallen in den Wald, und sie rahmen die unteren Bildecken (das ist gut so).
- Das passt zur Komposition: Die Mondseite ist in AD 3.5 das offene Tal.
- Schlagschatten auf der Lichtung eine Stufe heller: `#223766` (L 24) statt L 17 bis 21. Damit trennen sich
  Schlagschatten und Schattenseiten der Kronen (L 13 bis 19), das Bild bekommt seine dritte Helligkeitsgruppe.
- Dürrständer nie am Rand der Lichtung und nie mondseitig vor offenem Boden. Ton 0,6 statt 0,85.
- Kern der Krone auf `#10193A` anheben (heute bis `#091439`, L 8).
- Erkennbar: kein dunkler Keil, der länger als 98 px und schmaler als ein Drittel seiner Länge ist. Der Schatten
  der Mondseite ist ein gebuchteter Saum von höchstens 4 m Breite. Im Stufenbild (unter 24, 24 bis 40, 40 bis 60)
  sind drei Gruppen mit je über 15 % Fläche zu sehen.

**M5 Kopfring dunkel und geschlossen.** Oberste 15 % aller Ansichten von oben: `handy_000` (x 150 bis 260, y 0 bis
100, Kronenfläche `#56A2A2`), `handy_270` und 315 (flächig L 37 bis 47), `handy_090` (Nebelflecken bis L 56).
- Fichten bei r über 20 m: zu 85 % das dunkle Modell, in allen Richtungen (heute nur bei x über 14), hellster
  Nadelton höchstens `#2B757B` (L 45). Die hellen Modelle w00 und w02 stehen nur am Rand der Lichtung, ihre
  Lichtseite höchstens `#3F8F8A` (L 55, AD).
- Bodennebel im Ring r 20 bis 32 m höchstens `#2C4D7E` (L 33). Der helle Nebel (`#5B83B8`) erst ab 32 m: Dort
  sieht ihn nur der flache Blick, und dort wird er als helle Stufe hinter der ersten Baumreihe gebraucht.
- Die Regel «keine Felsen im Band der Kopfzeile» in `hangfelsen()` gilt heute für vier Richtungen: auf den ganzen
  Ring r 22 bis 30 m ausdehnen.
- Erkennbar, in der Vorschau ohne den dunklen Verlauf des Spiels, in allen acht Drehungen: Mittel höchstens L 28,
  95 % der Blöcke unter L 40, Spanne 5 bis 95 % höchstens 22 L. Im Spiel wird daraus die verlangte Spanne von 15.

### Soll

**S1 Zackung der Fichten** auf eine Kerbe je Hälfte, Zwischenlage oben weg, w01 als Sparmodell (Abschnitt 7,
Punkte 1 bis 3). Erkennbar: Kronen von oben ruhiger, «quer flach» unter 45 000 Ecken.

**S2 Kronen mit dem Mond im Rücken** (270, 315): Die innere Hälfte jeder Astfläche 12 L dunkler als die Spitze
(heute bei w01 rund 6 L), damit die obere Etage als Schatten auf der unteren liest. Erkennbar: In `handy_270`
liegen innerhalb einer Krone mindestens 20 L.

**S3 Nadelstreu als dunkler warmer Ring** unter den Fichten am Rand der Lichtung: `#4A4560` (AD), heute ein dunkles
Blaugrün. Trennt Krone und Boden und bringt Warm ohne Sättigung. Erkennbar: `handy_000` rechter Rand, Krone hebt
sich vom Boden ab.

**S4 Blickpunkte.** Alte Fichte freistellen: 6 m Umkreis ohne andere Fichte, Krone um ein Viertel breiter, die
Felsgruppen (6.0, −16.4) und (−2.2, −18.6) zu einer Gruppe an ihrem Fuss zusammenziehen. Für die Diagonalen (045,
225, 315) je ein kleines Motiv bei r 15 bis 17 m, etwa eine Farninsel mit Blüten oder ein zweiter Stumpf.
Erkennbar: In jeder der acht Drehungen ist im oberen Band genau eine Stelle klar die wichtigste.

**S5 Glanzstriche im Tümpel:** höchstens `#8BBBC0` (L 73), zwei bis drei kurze Sicheln, die dem Ufer folgen,
keine länger als 0,8 m, keine zwei parallel.

**S6 Lagune oder Wiese.** Eine Vergleichsvorschau mit weniger sattem Boden rendern: Licht `#52819A` (L 52, H 201,
Sättigung 0,47), Mittelton `#426783` (L 42). Neben dem Strand entscheiden (Ticket 04). Nebenwirkung: Die neutralen
Töne kippen weniger stark ins Orange und Weinrote.

**S7 Saum gegen das Brett.** Mit M1 liegt der Boden am Brett bei L 50 bis 54. Gegen den Platzhalterrand (L 41)
sind das 9 bis 13 L. Mit dem echten Moosbrett in Ticket 04 messen, Entscheid E11 hängt daran.

**S8 Felsnetz kürzen** (Abschnitt 7, Punkt 4).

**S9 Pfad in `handy_180`:** ein Bogen mehr zwischen (2.6, −5.5) und (1.0, −12.5).

### Kann

- Moospolster kantig (8 Seiten, 2 Ringe) oder durch Moosfelder im Boden ersetzen.
- Dürrständer als Modell streichen, falls er in Ticket 04 nicht trägt.
- Jungfichte von oben 40 statt 30 CSS-Pixel (Breite 0,38 statt 0,33).
- Kriterium 4 pixelgenau messen (H 30 bis 75, Sättigung über 0,15) statt über 8 × 8: Die Mittelung mischt Büschel
  und Türkis und zählt zu wenig.

### Zu den Abweichungen des Umsetzers

1. Eigene Ecken je Vieleck: einverstanden.
2. Eigener `block()` statt `S.boulder`: einverstanden im Ansatz (wenige grosse Flächen), in der Form nicht (M3).
3. Felsen bis 3,1 m: nur am Blickpunkt 1.
4. Platten im Gras: in der Mondfläche nicht (M1).
5. bis 7.: einverstanden.

## 9. Hinweise für die nächste Etappe (Ferne, Berge, Himmel, Spiel)

1. **Zuerst das Licht im Spiel prüfen.** Die Vorschau zeigt die nahen Fichten aus Cycles. Im Spiel kommen sie aus
   Lichtsonde und Eigenschatten je Ecke, über das allgemeine Netz statt über `blatt`. Das ganze Bild von oben
   steht auf diesen Fichten. Darum als Erstes in Ticket 03: dieselbe Ansicht aus dem Spiel neben `scharf` legen,
   bevor Berge und Himmel gebaut werden.
2. **Der helle Nebel gehört hinter die erste Baumreihe** (ab r 32 m), nicht in den Kopfring. Flach gedreht
   zeichnen sich dann die Wipfel dunkel vor Hell ab (AD 3.5, fünf Stufen).
3. **Hangwald nicht als Tapete.** `handyflach_270` und `handyflach_180` zeigen oberhalb des Bretts eine Wand gleich
   grosser, gleich heller Fichten. Für die Ferne: Rücken als geschlossene Massen mit Einzelbäumen nur auf der
   Kammlinie, je Rücken heller und blauer, dazwischen Nebel, Lücken von mindestens einem Drittel der Bildbreite.
4. **Berge aus dem Felsbaukasten erst nach M3.** Die Berge sollen «der Fels, tausendmal grösser» sein. Mit der
   heutigen Form von `block()` würden sie Tafelberge mit ebenem Deckel.
5. **Mondseite offen.** Der Waldmantel aus M4 und das Tal mit Nebelmeer gehören zusammen: Auf der Mondseite sinkt
   die Kronenlinie, der Mond steht über Nebel, nicht über einer Wand.
6. **Glühwürmchen** in Schwärmen auf der Bühne (r 14 bis 22 m) bei den Blickpunkten, nicht über der Mondfläche.
7. **Himmel als Platzhalter** ist mit L 37 flächig zu hell und zu satt für eine Nacht. Ziel nach AD: Horizont
   `#2F5A8F`, 30° hoch `#1A2A5E`. Die Kopfzeile liegt flach gedreht auf diesem Verlauf.
8. **Übergang bei 48 m:** Mit M5 sind die äusseren nahen Fichten schon dunkel. Die gemalten dahinter im selben Ton
   beginnen lassen, dann fällt die Grenze nicht auf.

## 10. Wie gemessen wurde

Skripte und Hilfsbilder liegen im Scratchpad
(`C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\pruefung-01\`: `mess.mjs`,
`boden.mjs`, `farbe.mjs`, `schatten.mjs`, Daumennägel, Stufenbilder, die fünf zusätzlichen Renderings unter
`render\`). Am Code, an der Szene und an den Vorschauen im Repo wurde nichts geändert, nichts committet.
