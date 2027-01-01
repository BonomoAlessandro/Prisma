# Skybox Wald: Konzept Art Direction

Stand 1.1.2027, Branch `feature/skybox-wald`. Gegenstück: das Konzept «Szene und Technik» des zweiten Designers.
Dieses Papier legt fest, wie der Bergwald aussehen soll und woran man misst, ob er gelungen ist. Wie es gebaut wird,
steht im anderen Konzept.

## 0. Massstab und Spielregeln

**Zwei gleichrangige Vorgaben des Nutzers:**

1. Der Wald soll danach aussehen, «als wäre er von einem der renommiertesten Gamestudios der Welt». Die Latte ist
   also nicht «besser als heute», sondern: Ein Standbild vom Handy hält neben dem Strand und neben Referenzen wie
   Alba, Firewatch oder einem Nachthintergrund von Ghibli stand.
2. Rechenleistung, Grösse und Akkuverbrauch dürfen nicht wachsen. Die Wirkung kommt darum aus Farbe, Form, Licht und
   Komposition des gemalten Panoramas, nicht aus bewegten Effekten oder vielen nahen Objekten.

**Kennzeichnung der Gestaltungsmittel** (steht im ganzen Papier in eckigen Klammern):

| Zeichen | Bedeutung | Kosten im Spiel |
|---|---|---|
| **[P]** | gemalt im Panorama | keine (das Bild ist ohnehin da) |
| **[S]** | vom Spiel gezeichnet, unbewegt (nahe Bäume, Brett) | Geometrie je Bild, keine Animation |
| **[B]** | bewegt im Spiel | Akku je Bild; nur wo es die Welt trägt, immer mit einer Fassung ohne Bewegung |

**Massgebliche Ansicht:** Handy hochkant (393 × 873), Blick steil von oben. Dort liegt die Kopfzeile auf 0 bis 15 %
der Höhe, das Brett auf 31 bis 69 %, die Knöpfe unten rechts auf 92 bis 98 %. Frei für die Welt sind die Bänder
15 bis 31 % und 69 bis 92 % sowie schmale Ränder links und rechts. Jede Regel unten wird zuerst an dieser Ansicht
geprüft, erst danach flach gedreht.

**Messwerte:** Alle Hex-Werte sind sRGB, gemessen im Bild aus dem Spiel (nach Belichtung und Tonkurve), Mittel über
8 × 8 Pixel. L ist die Helligkeit L* (0 schwarz, 100 weiss), H der Farbton in Grad. Zielwerte sind Richtwerte mit
einer Toleranz von rund ± 5 L und ± 10° H; massgeblich ist das Verhältnis der Töne untereinander.

---

## 1. Stilanalyse Strand: was den Zeichenstil der Insel ausmacht

Gemessen an `ist-beach-handy-flach.png`, `ist-beach-quer-flach.png`, `bilder/Strand.png`, `bilder/StrandUebergang.png`.

### 1.1 Formensprache

- **Felsen sind geschliffene Körper aus ebenen Flächen.** Jeder Block zeigt 5 bis 9 Flächen, jede Fläche hat genau
  einen Ton, die Kanten dazwischen sind hart. Im Code ist das ein grobes Ikosaeder, 14 mal schräg abgeschnitten
  (`boulder()` in `szenen/beach/szene.py`). Risse sind einzelne dünne dunkle Linien, kein Netz.
- **Gross, mittel, klein.** Der Felshaufen besteht aus Blöcken im Verhältnis von etwa 1 : 0,5 : 0,2. Die Blöcke
  stossen aneinander und bilden zusammen einen einzigen grossen Umriss. Dasselbe bei den Pflanzen: Palme (hoch,
  schlank), Baum (breit), Busch (niedrig).
- **Blattmassen bestehen aus lesbaren Einzelblättern.** Ein Busch ist eine Wolke aus rund 40 bis 80 Blattformen, jede
  etwa ein Zwölftel der Krone gross, jede in einem von drei Tönen. Keine Konturlinien. Die hellen Blätter sitzen
  gehäuft oben auf der Sonnenseite. Das ergibt den Pinselcharakter: Es sieht aus wie einzeln gesetzte Tupfer.
- **Stämme haben eine Geste.** Palmstämme sind gebogen und geneigt, nie senkrecht und nie gleich.
- **Der Boden ist eine grosse ruhige Fläche mit wenigen, klaren Kleinformen:** Fussspuren, Steine, Grasbüschel,
  Ranken. Sie bedecken unter 5 % des Sands.

### 1.2 Farbdrehbuch

| Stelle | Hex | L | H | Rolle |
|---|---|---|---|---|
| Fels im Licht | `#AF7751` | 55 | 24° | warmes Licht |
| Fels im Schatten | `#735F6D` | 43 | 318° | violetter Schatten |
| Fels, tiefer Schatten | `#353447` | 23 | 243° | blauviolett |
| Fuge zwischen Blöcken | `#202238` | 14 | 235° | dunkelster Ton im Bild |
| Laub im Licht | `#797A20` | 50 | 61° | gelbgrün |
| Laub Mittelton | `#495319` | 33 | 70° | grün |
| Laub im Schatten | `#2F3B19` | 23 | 81° | oliv |
| Stamm im Licht | `#A57049` | 52 | 25° | warm wie der Fels |
| Sand | `#DDB391` | 76 | 27° | hellste grosse Fläche |
| Wasser | `#63AFA9` | 67 | 175° | Gegenfarbe zum Sand |
| Brett (Sandstein) | `#D9BB98` | 78 | 32° | hell und warm auf Türkis |

Was daraus folgt:

- **Warm im Licht, kalt im Schatten.** Das Licht ist orange (H 24° bis 60°), der Schatten violett bis blau (H 235° bis
  320°). Zwischen Licht und Schatten desselben Materials liegt ein Sprung im Farbton von 60° und mehr, nicht nur in
  der Helligkeit.
- **Der Farbkreis ist fast ganz besetzt:** Orange, Gelbgrün, Türkis, Blauviolett. Ein Paar von Gegenfarben trägt das
  Bild (Sand und Fels orange gegen Wasser türkis).
- **Schatten sind nie schwarz.** Der dunkelste Ton hat L 14 und kommt nur in Fugen vor. Grosse Schattenflächen liegen
  bei L 23 bis 43 und sind farbig. Im Code: `schatten` in `stile.py`, Grundlicht `PLANT_AMBIENT`, `SKY_LIGHT`.
- **Drei Töne je Material** (Licht, Mittelton, Schatten), dazu ein seltener Akzent. Das ganze Bild liest sich in vier
  Helligkeitsgruppen.

### 1.3 Licht

Die Sonne steht 7° über dem Horizont und kommt von der Seite (`SUN_ELEV`, Farbe 1,0 / 0,56 / 0,30). Jede Form hat
dadurch eine klare Lichtseite und eine klare Schattenseite mit harter Grenze. Das Himmelslicht hellt die Schatten
blau auf. Gesprenkeltes Licht unter den Palmen (helle Flecken am Fuss der Felsen) gibt Leben, ohne Detail zu kosten.

### 1.4 Pinselcharakter

Harte Kanten an den Formen (Facetten, Blätter), weiche Verläufe in den grossen Flächen (Sand, Wasser, Himmel). Der
Kuwahara-Filter (`pinsel` 0,28°) fasst Feines zu flachen Farbflecken zusammen. Entscheidend: Er bekommt klare Formen
mit klaren Tonstufen zu fressen. Nur dann entstehen Pinselstriche. Auf weichem Rauschen erzeugt derselbe Filter
Schlieren.

### 1.5 Detaildichte, Ruheflächen, Tiefe

- Rund zwei Drittel des Bilds sind ruhig (Wasser, Sand, Himmel). Das Detail sammelt sich an wenigen Stellen: am
  Felshaufen, am Buschrand, an der Schaumlinie.
- Das Brett liegt vor der ruhigsten Fläche der Welt (Lagune) und hebt sich doppelt ab: 11 L heller und im Farbton
  fast gegenüber (32° gegen 175°).
- Drei Tiefenebenen: nah (Objekte des Spiels, scharf), mittel (Insel), fern (Inselchen, Wolken im warmen Dunst). Jede
  Ebene ist heller und näher an der Farbe des Himmels als die davor.
- Es gibt etwas zu entdecken: Felshaufen, Fische, Schaum, Fussspuren. Die Welt ist ein Ort, keine Tapete.

---

## 2. Diagnose Wald: warum er heute weniger professionell wirkt

Gemessen an `ist-forest-handy.png`, `ist-forest-handy-flach.png`, `ist-forest-quer-flach.png`,
`tools/blender/sky/anime/full.jpg`.

| Stelle heute | Hex | L | H |
|---|---|---|---|
| Waldboden | `#15323B` | 19 | 194° |
| Baumschatten am Boden | `#050B0F` | 3 | 204° |
| Fichte, Lichtseite | `#2B5769` | 35 | 197° |
| Fichte, Schattenseite | `#254E5F` | 31 | 198° |
| Nebelfleck | `#4875AB` | 48 | 213° |
| Brett, Feld | `#1D4A57` | 29 | 193° |
| Hintergrund der Kopfzeile | `#16283C` | 16 | 212° |

1. **Eine einzige Farbe.** Alles liegt zwischen H 193° und 213°. Der Farbverlauf nach Helligkeit (`stops` im Stil
   `anime`) färbt jedes Material gleich: Moos, Fels, Schnee und Nebel unterscheiden sich nur in der Helligkeit. Der
   Strand spannt rund 300° des Farbkreises auf, der Wald 20°. Es gibt kein Warm gegen Kalt. Der Code sagt es selbst:
   Fels musste dunkel werden, «hell gemalt wirkte er wie Schnee».
2. **Schwarze Schatten.** Die Baumschatten haben L 3 und bedecken in der Ansicht von oben rund ein Drittel der
   unteren Bildhälfte. Am Strand ist der dunkelste Ton L 14 und kommt nur in Fugen vor.
3. **Schatten als Streifen.** Der Mond steht 31° hoch, die Schatten sind 1,7 mal so lang wie die Bäume und alle
   parallel. Von oben sieht man schwarze Tigerstreifen (`ist-forest-handy.png`, untere Hälfte). Sie sind das
   lauteste Muster im Bild, lauter als das Brett, und sie laufen schräg wie Lichtstrahlen und Gitter.
4. **Fichten ohne Körper.** Lichtseite und Schattenseite liegen 4 L auseinander, im gleichen Farbton. Von oben sind
   die Kronen einfarbige gezackte Sterne, die wie ausgeschnittenes Papier auf dem Boden liegen. Es gibt eine Grösse,
   eine Form, keine Stämme, keine Geste.
5. **Gleichmässige Streuung.** 1464 nahe Fichten stehen in gleichmässigem Abstand (Poisson-Raster). Das ergibt ein
   Tapetenmuster ohne Gruppen, ohne Lichtung, ohne Weg.
6. **Der Boden ist Schliere.** Der Malfilter bekommt weiches Rauschen und macht daraus Wolken. Man erkennt keinen
   Gegenstand und keinen Massstab. Die hellen Nebelflecken sind formlose Kleckse (`ist-forest-handy.png`, 18 bis
   28 % der Höhe). Der helle Stein darin wird als Spielobjekt gelesen.
7. **Berge aus Teig.** Die Kette ist weich gewölbt, ohne Flächen und Kanten, rundum gleich hoch und gleich gezackt.
   Es gibt keinen Hauptgipfel. Im Spiel sind die Gipfel schmutzig graubeige (`#75777D`, `ist-forest-quer-flach.png`
   oben links und rechts), im Panorama weiss: ein Ton, der in keiner Palette vorkommt. Am Fuss der Berge liegt eine
   harte waagrechte Nebelkante wie eine Wasserlinie.
8. **Kein Blickpunkt.** Weder von oben noch flach gibt es eine Stelle, die das Auge anzieht, und nichts zu entdecken.
9. **Das Brett ist getarnt.** Das Feld (L 29, H 193°) liegt genau zwischen Boden (L 19) und Fichten (L 33) im
   gleichen Farbton. Der untere Rand des Bretts löst sich auf, die Farne am Rand verschmelzen mit den Fichten
   dahinter. Am Strand trennen 11 L und 143° Farbton das Brett von der Welt.
10. **Unruhe hinter der Schrift.** Die Kopfzeile steht auf dunklem Grund und ist lesbar, aber hinter den zwei Zeilen
    der Anleitung liegen Baumspitzen und helle Flecken in der Grösse der Buchstaben.
11. **Kein Pinsel im Nahbereich.** Die nahen Fichten sind flache Farbflächen ohne Tupfer und ohne Facetten. Der
    Stilbruch zum gemalten Panorama ist im Querbild unten sichtbar.

### 2.1 Was ein Studio dieser Klasse anders machen würde

| Thema | Heute | Studio |
|---|---|---|
| Komposition | Gelände und Bäume aus Rauschen und Raster, rundum gleich | Ein entworfener Ort: Lichtung, Rahmen aus Baumgruppen, ein Hauptgipfel. Zuerst als Skizze in drei Grautönen, dann erst Detail |
| Farbdrehbuch | Verlauf nach Helligkeit in einer Farbe | Nacht als Farbe, nicht als Fehlen von Licht: kühles Mondlicht, violette Schatten, ein warmer Akzent mit festem Flächenanteil |
| Formensprache | weiche Hügel, weiche Berge, flache Zacken | Ein Vokabular für alles: ebene Flächen mit harten Kanten (Fels, Berg), gestufte Massen (Fichte), jeweils gross, mittel, klein |
| Ruheflächen | Muster überall, auch hinter Schrift und Brett | Rund 60 % ruhig, bewusst dort, wo Schrift und Brett liegen |
| Detailhierarchie | überall gleich viel (wenig und verschmiert) | Detail nur an Blickpunkten und an Licht-Schatten-Grenzen; drei bis fünf Tiefenebenen mit klaren Tonstufen |
| Rundumsicht | jede Richtung gleich | Eine Hauptrichtung, zwei ruhigere, dazwischen Pausen |
| Kosten | 1464 nahe Bäume, zwei bewegte Nebellagen | Weniger nahe Objekte, dafür gestaltet; Stimmung aus dem gemalten Bild |

---

## 3. Zielbild

### 3.1 Stimmung und Tageszeit

Was die Geschichte vorgibt: Der Prolog spielt am Abend und in der Nacht im Dorf («über den Dächern funkeln die
Sterne»). Glühwürmchen tragen das Licht in den Bergwald: «Irgendwo über den Tannen schläft der erste Stern.» Der
Kleine Wagen steht 60° hoch geradeaus am Himmel und ist bei Nacht anders gezeichnet als bei Tag. Das Moosbrett hat
der Nutzer am 9.11.2026 im Mondlicht gewählt (Variante «Blaugrün»). Die Levelnamen heissen «Mondaufgang»,
«Waldnacht», «Nebelwald».

| | A «Mondnacht in Farbe» (Empfehlung) | B «Blaue Stunde» |
|---|---|---|
| Bild | Klare Vollmondnacht, gemalt wie eine Nacht bei Ghibli: mintkühles Licht, indigoviolette Schatten, wenige warme Akzente | Spätes Abendlicht, am Horizont noch ein Band in Pfirsich und Rosa, erste Sterne |
| Dafür | Geschichte, Sterne, Glühwürmchen und Moosbrett passen unverändert. Eigener Charakter neben dem Strand | Warm und Kalt fallen leichter, näher am Strand |
| Dagegen | Braucht Disziplin, damit die Nacht nicht wieder einfarbig wird | «Der Stern schläft» braucht dunklen Himmel. Wald und Meer wären beide Dämmerung. Das Mondbrett müsste neu |

**Empfehlung: A.** Der Stil der Insel ist nicht «Abendrot», sondern: klare Körper, drei Töne, farbige Schatten,
Temperaturkontrast, Ruheflächen. Das lässt sich in der Nacht vollständig einlösen. Das Gegenstück zum Paar
Orange gegen Violett am Strand ist im Wald **Mintgrün im Licht gegen Indigoviolett im Schatten**, mit Ocker und dem
Gelbgrün der Glühwürmchen als kleinem warmem Akzent.

Leitsatz für das Bild: **Eine Mondlichtung im Bergwald. Das Brett schwebt über einer hellen, ruhigen Lichtung, der
dunkle Wald rahmt sie, dahinter steigen Nebel, Bergrücken und ein kantiger Hauptgipfel in Stufen auf.**

### 3.2 Licht

- **Hauptlicht Mond [P]:** Richtung wie heute (von links, leicht von vorn). Die Lampe steht 45° hoch statt 31°,
  damit die Schatten höchstens so lang wie die Bäume sind und kompakte Formen bilden. Die gemalte Mondscheibe darf
  bei rund 32° bleiben. Eine Abweichung bis 15° zwischen Lampe und Scheibe ist üblich und fällt nicht auf, weil man
  Scheibe und Schatten von oben nie zugleich sieht. Lichtfarbe leicht mint (etwa 0,78 / 0,95 / 1,0).
- **Fülllicht Himmel [P]:** kräftig und indigoblau, damit Schatten bei L 18 bis 22 und H 215° bis 250° landen.
  Richtwert wie am Strand (`SKY_LIGHT` 0,35, Grundlicht 0,18 bis 0,35).
- **Kantenlicht [P] [S]:** schmale helle Kante `#A8E0CF` auf der Mondseite von Baumstufen und Felsen. Nur dort, nie
  rundum.
- **Kein Schwarz:** Ausserhalb der Spielsteine ist kein Fleck dunkler als `#10193A` (L 10). Flächen unter L 12
  machen höchstens 3 % des Bilds aus.
- **Vier Helligkeitsgruppen im ganzen Bild:** dunkle Waldmassen L 12 bis 24, Mitteltöne (Fichten im Licht, Brett)
  L 28 bis 40, helle Ruhefläche (Lichtung, Nebel) L 42 bis 58, Glanzlichter (Mond, Schnee, Kanten, Pilze, Strahl)
  L 80 bis 96 auf höchstens 3 % der Fläche.

### 3.3 Farbpalette

Zielwerte im Spielbild. «Akzent» heisst: kleine Fläche, bewusst gesetzt.

| Material | Licht | Mittelton | Schatten | Akzent |
|---|---|---|---|---|
| Fichte nah [S] | `#3F8F8A` (L 55, H 176°) | `#1D4F63` (L 31, H 197°) | `#162F52` (L 19, H 215°) | Kante `#A8E0CF`, Kern `#10193A` |
| Fichte mittlere Ferne [P] | `#3C7F86` | `#235572` | `#1A3160` | |
| Fichte fern [P] | `#3F6A9E` (eine Fläche, nur Umriss) | | | |
| Stamm [S] [P] | `#7A6A78` | | `#332B4A` | |
| Lichtung, Gras und Moos [P] | `#3F7F8F` (L 50) | `#2C6178` (L 39) | Baumschatten `#1D2E5E` (L 20, H 224°) | dürres Gras `#8B8356` |
| Nadelstreu unter Bäumen [P] | | `#4A4560` (warmes Grauviolett) | | |
| Fels nah (Granit) [P] | `#7F9DB8` (L 63) | `#4D5F8C` | `#2A2C5C` | Fuge `#141633`, Flechte `#9A8F55`, Mooskappe `#3F8A72` |
| Bodennebel über der Lichtung [P] | `#5B83B8` (L 54, H 214°) | | | |
| Nebelbänke [P] | `#A9CBE6` (L 80) | `#6F9BCB` | `#3F5F9C` | |
| Berge, Fels [P] | `#6E86B4` | | `#3A4682` | Dunst `#4A6FA8` |
| Berge, Schnee [P] | `#CFE3F2` (L 89, nie reinweiss) | | `#6F8CC6` | |
| Himmel [P] | Horizont mondseitig `#4C82A8` | Horizont `#2F5A8F`, 30° hoch `#1A2A5E` | Zenit `#0E1433` | Wolkenrand `#9DBBDD`, Wolkenkörper `#2B3A6C` |
| Mond [P] | `#FFF3D0` (leicht warm) | Hof `#BFE0E8` | | |
| Warme Akzente | Glühwürmchen `#D9F06A` [B] | Ocker `#8B8356` bis `#9A8F55` [P] | | Fenster im Tal `#F2B765` [P] |
| Brett, Feld [S] | Spitzen `#6FB39A`, Mondkante `#BFE8DA` | Feld `#1E5850` (L 34, H 172°), Polster `#2B6B5C` | Erde der Seite `#1A1730` | Pilze `#DCEFEA` |

Regeln zur Palette:

- **Farbton als Rangordnung:** Das Brett ist das Grünste (H 158° bis 172°), die Fichten sind blaugrün bis blau
  (176° bis 215°), Lichtung und Nebel blau (192° bis 215°), Schatten indigo bis violett (215° bis 250°), Akzente
  warm (35° bis 70°).
- **Temperatursprung je Material:** Zwischen Licht und Schatten einer Fichte liegen rund 40° Farbton und 35 L.
  Heute sind es 1° und 4 L.
- **Warmer Anteil:** 2 bis 6 % der Bildfläche in der Ansicht von oben, nicht mehr. Er kommt aus dürrem Gras,
  Flechten, Nadelstreu und Stämmen [P] und aus den Glühwürmchen [B].
- **Sättigung:** In den Schatten bleibt die Farbe satt (Indigo), in den Glanzlichtern wird sie blass. Grau kommt
  nicht vor.

### 3.4 Formensprache

**Fichten [S] nah, [P] fern**

- Gestufte Körper statt Scherenschnitt: 5 bis 7 Etagen aus kantigen, leicht hängenden Astmassen, nach oben kleiner.
  Jede Etage hat eine helle Oberseite zur Mondseite, einen Mittelton und eine dunkle Unterseite. Die obere Etage
  wirft einen Schatten auf die untere.
- Von oben gesehen ist jede Krone eine Rosette aus Ringen mit einer hellen und einer dunklen Hälfte. Man liest
  sofort, woher das Licht kommt.
- Drei Grössen im Verhältnis 1 : 0,65 : 0,35, dazu je Baum eine leichte Neigung oder ein schiefer Wipfel. Bei jedem
  dritten Baum ist im unteren Drittel der Stamm sichtbar.
- Der Pinselcharakter steckt in der Form und in den drei festen Tönen je Ecke oder Fläche, nicht in einem Filter
  je Bild. Das kostet im Spiel nichts.
- Richtwert: höchstens halb so viele nahe Bäume wie heute (heute 1464), dafür jeder mit Körper. Dreiecke und
  Zeichenaufrufe zusammen nicht über dem heutigen Stand.

**Felsen [P]**

- Derselbe Baukasten wie am Strand: Blöcke aus 5 bis 9 ebenen Flächen, harte Kanten, ein Ton je Fläche, Gruppen in
  gross, mittel, klein, die sich berühren.
- Zwei Materialien je Block: Mooskappe auf den Oberseiten, Granit an den Seiten. Das ist das Waldmotiv
  schlechthin und gibt Grün gegen Blauviolett auf kleinem Raum.
- Nahe Felsen bleiben niedrig (bis rund 1,5 m), damit sie gemalt im Panorama reichen und kein eigenes Modell
  brauchen.

**Berge [P]**

- «Der Fels vom Strand, tausendmal grösser»: grosse geschliffene Flächen, je Massiv 5 bis 9 lesbare Ebenen in zwei
  Tönen (Mondseite, Schattenseite), harte Grate. Schnee liegt nur auf flachen Bändern und Oberseiten.
- Ein Hauptgipfel, asymmetrisch, geradeaus in der Ausgangsrichtung (± 20°), höchstens 25° hoch, damit der Kleine
  Wagen darüber frei steht. Zwei Nebengipfel mit 0,6 der Höhe, der Rest der Kette mit 0,3. Auf mindestens einem
  Drittel des Umkreises sind die Berge niedrig oder fern.
- Keine waagrechte Nebelkante am Fuss: Nebelbänke in verschiedenen Höhen, die sich überlappen, mit weicher
  Oberkante.

**Boden [P]**

- Grosse Tonfelder in drei Stufen mit klaren Rändern statt Rauschen: Moospolster als rundliche Inseln, Gras als
  Büschel aus wenigen Strichen, Nadelstreu als dunkler Ring unter jeder Baumgruppe.
- Ein schmaler Wildpfad in S-Form quert die Lichtung. Er ist die Führungslinie von unten ins Bild zum Brett und
  weiter zum Waldrand.
- Farbschwankung des Malfilters tief halten (`rauschen` höchstens 0,008 statt 0,02). Flecken sollen aus Formen
  kommen, nicht aus Rauschen.

### 3.5 Komposition rund ums Brett

Die Kamera dreht frei. Darum ist die Komposition in Ringen um die Brettmitte gedacht, nicht als ein einziges Bild.

| Ring | Was dort ist | Im Bild hochkant von oben | Ton |
|---|---|---|---|
| 0 Lichtung | Gras, Moos, Bodennebel, Pfad. Keine stehenden Bäume | Unter dem Brett und als heller Saum rundum, reicht von etwa 18 % bis 88 % der Höhe | hell und ruhig, L 42 bis 58 |
| 1 Blickpunkte | Vier niedrige Gruppen im Abstand von rund 90°, verschieden gross | Je Drehung sind eine oder zwei in den freien Bändern über und unter dem Brett zu sehen | mittlere Töne, wenig Glanzlicht |
| 2 Waldrand | Drei Baumgruppen (5 bis 7, 3, 1 bis 2 Bäume) mit zwei Lücken | Kronen ragen vom oberen und unteren Rand herein, 6 bis 10 sind ganz oder teilweise sichtbar | dunkel, L 12 bis 36 |
| 3 Hangwald | Geschlossene Waldmassen in zwei bis drei Rücken, dazwischen Nebel | erst flach gedreht | je Rücken heller und blauer |
| 4 Berge, Himmel | Hauptgipfel, Nebengipfel, Mond, Sterne | erst flach gedreht | Schnee hell, Himmel dunkel |

Daraus ergibt sich von selbst eine **Vignette aus der Welt**: helle Mitte, dunkler Rand. Die weisse Schrift oben
und die Knöpfe unten stehen auf dunklem, ruhigem Wald, das Brett auf heller, ruhiger Lichtung. Der helle Kern ist
unregelmässig geformt, kein Kreis, endet aber in jeder Drehung vor der Kopfzeile.

**Die vier Blickpunkte in Ring 1 [P]:**

1. gross: Felsgruppe mit Mooskappen und einem liegenden Stamm, daran eine Handvoll blasser Pilze (Echo der Pilze
   auf dem Brett)
2. mittel: ein kleiner Tümpel oder eine Bachschlaufe mit zwei, drei Glanzlichtern des Monds, gemalt und unbewegt
3. mittel: eine einzelne alte Fichte mit sichtbarem Stamm, frei in der Lichtung, mit kompaktem Schatten [S]
4. klein: ein Baumstumpf im Farn

**Flach gedreht** zeigt das Bild fünf Stufen hintereinander, im Wechsel dunkel und hell: Brett und Baumgruppen
(dunkel), Nebel der Lichtung (hell), erster Waldrücken (dunkel), Nebelbank (hell), Berge (mittel mit hellem Schnee)
vor dunklem Himmel. Die Fichtenwipfel zeichnen sich als scharfer Umriss vor dem jeweils helleren Nebel ab. Das ist
der Aufbau von Firewatch und trägt auch ohne ein einziges Detail.

**Rundum drei Akte:** geradeaus der Hauptgipfel unter dem Kleinen Wagen; auf der Mondseite ein offenes Tal mit
Nebelmeer und dem Mond darüber; auf der dritten Seite ein dunkler, naher Hang als Pause.

**Blickführung:** Pfad von unten zum Brett, Lichtseiten aller Kronen zeigen zum Mond, die Lücken im Waldrand öffnen
sich zum Hauptgipfel und zum Mond. Der hellste Fleck der Welt in der Ansicht von oben ist nie heller als L 65 und
liegt nie im Band der Kopfzeile.

### 3.6 Bewegtes: was bleibt, was geht, was ohne Bewegung besteht

| Mittel | Art | Urteil | Fassung ohne Bewegung |
|---|---|---|---|
| Glühwürmchen (heute 50 Punkte) | [B] | Bleiben, sie tragen die Geschichte. Nicht mehr als heute. Statt im Ring in zwei bis drei Schwärmen bei den Blickpunkten und am Waldrand, nie direkt am Umriss des Bretts | Gemalte gelbgrüne Punkte mit kleinem Hof bei den Blickpunkten |
| Nebellagen (heute zwei bewegte Flächen über das ganze Bild) | [B] | Höchstens eine, lieber keine. Der Nebel der Lichtung ist gemalt | Das gemalte Bild besteht allein; das ist die Grundfassung |
| Sterne, Kleiner Wagen | [B], vorhanden | unverändert | |
| Mondkante auf dem Brett | [S], vorhanden | unverändert | |
| Wasser im Tümpel | [P] | gemalt und still, keine Wasserebene | ist schon unbewegt |
| Wind in den Bäumen, ziehende Wolken, Pinselfilter je Bild | | nicht verlangt | |

Grundsatz: Das Standbild ohne jede Bewegung muss die Abnahme bestehen. Bewegung ist Zugabe.

### 3.7 Startwerte für den Malstil (zur Abstimmung mit «Szene und Technik»)

Der Stil `anime` wechselt vom Farbverlauf (`stops`) auf die Farben der Szene wie Strand und Dorf. Startwerte, nach
Augenmass an die Palette heranzuführen: `saettigung` 1,25; `schatten` (0,020 / 0,024 / 0,085); `glut` (0,80 / 0,95 /
1,0); `knie` 0,75; `spitze` 0,88; `rauschen` 0,006; `pinsel` 0,22 (Fichtenwipfel sind feiner als Palmwedel);
`himmel` bleibt `mondnacht`. Die Mondscheibe rund dreimal so gross wie echt (Durchmesser um 1,6°) mit weichem Hof.
Wolken nur unter 35° Höhe und nicht im Feld des Kleinen Wagens (geradeaus ± 25°, über 30°).

### 3.8 Reihenfolge nach Wirkung

Falls die Arbeit in Stufen geht, bringt diese Reihenfolge am meisten je Aufwand:

1. Farbe und Schatten (Malstil ohne `stops`, Fülllicht, Mond 45°): entfernt Einfarbigkeit und Tigerstreifen [P]
2. Lichtung und Baumgruppen statt Raster: schafft Ruheflächen und Rahmen, senkt die Zahl naher Bäume [P] [S]
3. Fichten mit Körper und drei Tönen [S]
4. Boden mit klaren Formen und die vier Blickpunkte [P]
5. Berge mit Flächen und Hauptgipfel, gestufte Nebelbänke [P]

---

## 4. UI und UX

### 4.1 Brett gegen Welt

- Richtmass ist der Strand: Brett und Umgebung trennen 11 L und ein grosser Sprung im Farbton.
- Im Wald ist das Brett die dunklere, grünere, sattere Form auf der helleren, blaueren, ruhigen Lichtung:
  Feld L 34 (H 172°) gegen Saum L 45 bis 55 (H 200° bis 215°). **Mindestens 10 L Unterschied am ganzen Umriss**,
  dazu rund 30° Farbton.
- Zwei Linien fassen das Brett zusätzlich: die silbrige Mondkante der Moospolster (`#BFE8DA`) oben und die dunkle
  Erdseite (`#1A1730`) unten.
- Das Feld wird gegenüber heute eine Spur grüner und 5 L heller (`#1D4A57` nach `#1E5850`). Die Wahl «Blaugrün» vom
  9.11.2026 bleibt im Charakter erhalten; der Schritt ist nötig, weil die Welt nun selbst Blaugrün trägt. Das ist
  eine Geschmacksfrage für den Nutzer (Abschnitt 6).
- Farne am Brettrand stehen vor dem hellen Saum der Lichtung, nicht vor Fichten. Nahe Baumgruppen berühren den
  Umriss des Bretts in der Ansicht von oben nicht.

### 4.2 Gitter, Spielsteine, Lichtstrahl

- **Gitter:** weisse Linien auf einem Feld mit L 34 bleiben wie heute gut lesbar. Das Feld selbst bleibt ruhig
  (Moostextur mit höchstens ± 4 L).
- **Spielsteine:** unverändert. Die Welt darf nichts zeigen, was wie ein Stein aussieht: keine runden, fast weissen
  Flecken in Steingrösse nahe am Brett (heute der helle Stein im Nebelfleck). Pilze in der Welt sind kleiner und
  matter als die auf dem Brett.
- **Weisser Strahl:** braucht dunklen, ruhigen Grund. Auf dem Feld gegeben. Die Welt enthält keine geraden hellen
  oder schwarzen Linien, die länger als ein Viertel der Bildbreite sind (heute die Schattenstreifen).
- **Farbige Strahlen:** Sie laufen über den Brettrand hinaus (siehe `bilder/Strand.png`). Kritisch ist der blaue
  Strahl auf blauem Nebel. Darum bleibt der Saum der Lichtung bei höchstens L 58 und mässiger Sättigung, und kein
  Teil der Welt ist so hell wie der Kern eines Strahls. Prüfen mit einem Level, in dem ein blauer Strahl das Brett
  verlässt.
- **Glühwürmchen:** gelbgrün wie heute, klein, nie in der Nähe grüner Kristalle am Brettrand gehäuft.
- **Überstrahlen:** Glanzlichter der Welt bleiben unter der Schwelle des Leuchtens wie am Strand (`spitze` 0,88).

### 4.3 Kopfzeile

- Hinter der Schrift (oberste 15 % der Höhe) liegt in der Ansicht von oben in jeder Drehung dunkler Waldrand:
  L höchstens 35, Schwankung im Band höchstens 15 L, keine hellen Flecken und keine harten Kanten in der Grösse der
  Buchstaben. Die Kronen dort verschmelzen zu Massen; ihre Lichtseiten sind im Band gedämpft (das ergibt sich, wenn
  die Lücken im Waldrand nicht breiter als ein Drittel der Bildbreite sind).
- Kontrast der weissen Schrift zum Grund mindestens 7 : 1 (dünne Versalien, kleine Grösse). Bei L 35 sind es 7,8.
- Flach gedreht liegt die Schrift auf Hangwald oder Himmel (L 8 bis 38). Schnee (L 89) kommt nur in den Gipfeln vor
  und bleibt in der Ausgangsansicht unter der Kopfzeile.

### 4.4 Was am Handy zählt

- **Helligkeit:** Ein Handy im Freien zeigt unter L 12 nichts mehr. Der Median der Ansicht von oben steigt von heute
  rund L 22 auf L 30 bis 36. Die Nacht bleibt Nacht, weil der Himmel und der Waldrand dunkel sind, nicht weil alles
  dunkel ist.
- **Grösse der Formen:** Eine Krone misst in der Ansicht von oben mindestens 40 CSS-Pixel, eine Etage mindestens 6.
  Kleineres fasst der Malfilter ohnehin zusammen.
- **Trennung über Helligkeit:** Alles Wichtige (Brett gegen Welt, Schrift gegen Grund) trennt sich auch im
  Graustufenbild. Der Farbton kommt dazu, er trägt es nicht allein.
- **Übergang nah und fern:** Die vom Spiel gezeichneten Fichten und die gemalten haben dieselben drei Töne und
  dieselbe Lichtseite. Flach gedreht erkennt man nicht, wo die Grenze liegt.
- **Übergang der Welten:** Beim Überblenden vom Dorf (Indigo, warme Fenster) und zum Strand (Abend) wirkt der Wald
  als kühle, grüne Nacht dazwischen. Die warmen Fenster des Dorfs im fernen Tal knüpfen an den Prolog an
  (Geschmacksfrage).

---

## 5. Abnahmekriterien

Geprüft an Bildern aus dem Spiel, Deutsch, Grössen `handy` und `poco` hochkant von oben, dazu `handy` flach und
`quer` flach; die Ansicht von oben in acht Drehungen (alle 45°).

**A. Studio-Niveau (oberstes Kriterium)**

1. **Nebeneinander-Test:** Ein Standbild vom Handy (von oben) liegt neben dem Bild vom Strand und neben je einem
   Bild aus Alba, Firewatch und einem Nachthintergrund von Ghibli. Der Reviewer beantwortet fünf Fragen mit Ja:
   Gibt es einen entworfenen Ort mit Blickpunkt? Liest sich das Bild in drei bis vier Helligkeitsgruppen? Gibt es
   Warm gegen Kalt? Haben Fichten, Felsen und Berge dieselbe kantige, gestufte Formensprache? Liegen Schrift und
   Brett auf Ruheflächen? Ein Nein heisst: nicht abgenommen.
2. **Gehört zum Strand:** Wald und Strand nebeneinander wirken wie aus derselben Hand (drei Töne je Material,
   farbige Schatten, harte Formkanten, weiche Flächen).
3. **Daumennagel-Test:** Auf 49 × 109 Pixel verkleinert ist das Brett die klarste Form, der Rahmen aus Wald ist
   erkennbar, es gibt keine Streifen.

**B. Farbe und Licht**

4. Mindestens drei Farbfamilien mit je eigenem Anteil: kühles Licht (H 160° bis 215°), Schatten (H 215° bis 260°),
   warm (H 30° bis 75°) auf 2 bis 6 % der Fläche.
5. Kein Fleck ausserhalb der Spielsteine dunkler als L 10; unter L 12 liegen höchstens 3 % der Fläche.
6. Kein Schattenstreifen und keine gerade Linie der Welt länger als ein Viertel der Bildbreite.
7. Jede nahe Krone zeigt drei Töne und eine Lichtseite zum Mond; Licht und Schatten liegen mindestens 25 L und 30°
   Farbton auseinander.
8. Keine graubeigen Gipfel, kein reines Weiss in der Welt, keine waagrechte Nebelkante.

**C. Komposition**

9. In der Ansicht von oben sind mindestens 55 % der Fläche ausserhalb des Bretts ruhig (keine Formkante, Schwankung
   unter 8 L in einem Fenster von 40 CSS-Pixeln).
10. In jeder der acht Drehungen ist mindestens ein und sind höchstens zwei Blickpunkte in den freien Bändern zu
    sehen; nie liegt einer unter der Kopfzeile.
11. Bäume stehen in Gruppen mit Lücken, in drei Grössen; kein gleichmässiges Raster.
12. Flach gedreht sind fünf Tiefenstufen im Wechsel dunkel und hell zu zählen; der Hauptgipfel zeigt ebene Flächen
    mit harten Graten; das Feld um den Kleinen Wagen ist frei von Wolken, die Sterne sind zu sehen.

**D. UI**

13. Im Graustufenbild trennen mindestens 10 L das Brett von der Welt, auf mindestens 90 % des Umrisses, in allen
    acht Drehungen.
14. Band der Kopfzeile: Grund höchstens L 35, Schwankung höchstens 15 L, Kontrast der Schrift mindestens 7 : 1, in
    allen acht Drehungen und in der flachen Ansicht.
15. Weisser Strahl, ein roter, ein grüner und ein blauer Strahl über den Brettrand hinaus sind auf einen Blick
    lesbar; nichts in der Welt wird mit einem Spielstein verwechselt.
16. Kein sichtbarer Stilbruch zwischen gezeichneten und gemalten Bäumen.

**E. Kosten (gleichrangig mit A)**

17. **Download:** `backgrounds/forest` zusammen nicht grösser als heute (6,0 MB; `base` 1,44 MB, `hd` 4,56 MB), die
    Budgets in `tools/sky-schema.mjs` bleiben unverändert.
18. **Grafikspeicher:** nicht über dem heutigen Wert des Walds im Register.
19. **Kosten je Bild:** nicht mehr nahe Instanzen, Dreiecke, Zeichenaufrufe und bewegte Ebenen als heute (1464
    Bäume, 50 Leuchtpunkte, zwei Nebellagen); die Probe mit Bildzeiten am Handy ist nicht langsamer als die Basis.
20. **Ohne Bewegung bestanden:** Die Kriterien A bis D sind an einem Standbild ohne Glühwürmchen und ohne bewegten
    Nebel erfüllt.

**F. Am Gerät**

21. Der Nutzer beurteilt am Poco hochkant, zuerst von oben. Sein Urteil zum Zeichenstil («wie die Insel») schliesst
    die Abnahme ab.

---

## 6. Offene Geschmacksfragen für den Nutzer

1. **Nacht bleibt?** Empfehlung: Mondnacht in Farbe (A). Die Alternative «Blaue Stunde» wäre wärmer, bricht aber
   mit Sternen, Mondbrett und dem Wechsel zum Abend am Meer.
2. **Lichtung statt Dickicht:** Unter dem Brett liegt neu eine helle Lichtung, der Wald rückt an den Rand. Das ist
   die grösste sichtbare Änderung und zugleich die, die Ruhe, Lesbarkeit und tiefere Kosten bringt. Einverstanden?
3. **Wie viel Warm?** Empfehlung: zurückhaltend (dürres Gras, Flechten, Stämme, Glühwürmchen). Stärker ginge mit
   einigen goldenen Lärchen in Gruppen; nah am Brett nur, wenn das ohne Mehrkosten geht, sonst nur gemalt in der
   Ferne.
4. **Brett eine Spur grüner:** vom gewählten Blaugrün zu einem Moosgrün-Türkis, damit es sich von der Welt abhebt.
5. **Lichter von Noas Dorf** als kleine warme Punktgruppe im fernen Tal: ja oder nein?
6. **Mond grösser als echt** (rund dreimal): ja oder nein?
