# Neubenotung «Oberfläche» nach Welle 3 (30.12.2026, Stand 26d8c2c, Aufnahmen `neu4`, nur Handy hochkant)

**Note neu: 7,5, am oberen Rand** (28.12.2026: 7,5; 26.12.2026: 7,5, knapp; 23.12.2026: 6,5; 21.12.2026: 6,5). Die 8
ist einen Fehler entfernt: Ohne den Bergzug hinter dem Menü nach einem frühen Tipp (Punkt 1 unter «Was zur 8 fehlt»)
wäre es eine 8 am unteren Rand. Massstab unverändert, beurteilt bei 393 × 873, Gegenprobe 360 × 640. Belege ohne Pfad
liegen in `.scratch/aussehen/uebergabe/neu4/`, Vergleiche in `…/neu3/`. Masse in CSS-Punkten, selbst aus den
Standbildern gemessen (1081 × 2401 px, Dichte 2,75, Genauigkeit rund 1 pt; klein 1080 × 1920, Dichte 3) oder aus
`src/stil/` gelesen (seit 26d8c2c ist unter `src/` nichts geändert). Kontraste nach WCAG, hellste Pixel der Schrift
gegen den Grund daneben, selbst gemessen und mit `ankunft*/kontrast.json` verglichen. Zeiten in Sekunden ab Filmbeginn.

## Urteil

Welle 3 hat die beiden Stellen getroffen, an denen ein Fachkollege am 28.12. sofort hängen blieb. Der Start ist vom
schwächsten Bildschirm (6) zu einem der besten geworden: Nachthimmel, Lichtstrahl aus dem Dorf, Polarstern, der
Schriftzug als Sternbild, das sich zeichnet. Das ist ein Entwurf und kein Aufräumen, und er erzählt in fünf Sekunden,
worum es im Spiel geht (`oberflaeche/start.jpg`, `boegen/eng-w3-start-enthuellung.jpg`). Im Text der Reise ist das
dunkle Oval weg, der Kicker lesbar, die Scheiben des Wegbands sind nicht mehr schwarz. Dazu ist fast alles Kleine
erledigt, das in keinem Paket stand: Sternkarte des Menüs, Sprachliste, «Datenschutz», Pille, Luft am Abschluss,
Grundlinie in der Übersicht, das Wort allein im Band neben «Weiter».

Für die 8 reicht es trotzdem knapp nicht, aus drei Gründen. Erstens hat der neue Start einen neuen Fehler gebracht:
Wer tippt, bevor die Enthüllung fertig ist, hat im Menü danach einen hellen, blockigen Bergzug hinter «LEICHT / noch
nicht begonnen» stehen, bis er weitergeht (`film/w3-start-tipp-hoch/0362.jpg`, 6,49 s). Das sieht aus wie ein
Darstellungsfehler, trifft genau die Leute, die die frühe Einladung zum Tippen einlädt, und liegt auf dem zweiten
Bildschirm, den jeder sieht. Zweitens ist der Text der Reise über den beiden hellen Himmeln weiter schwach: 2,2 bis
2,5 : 1 über der Wüste, 2,5 bis 2,9 : 1 am Meer, bei 15 px im leichten Schnitt. Die schlechteste Stelle ist besser
als vorher, die Mitte des Satzes über der Wüste aber eher schwächer, weil dort früher das Oval abdunkelte. Drittens
steht unverändert, was Welle 3 nicht angefasst oder der Nutzer verworfen hat: Adern durch die Kopfzeile am Vulkan,
der Planet hinter dem «D», die unruhige abgeblendete Kapsel, fünf Dichten Glas, 18 Schriftgrössen.

Teilnoten: Start für sich 8 bis 8,5, mit frühem Tipp ins Menü 7; Menü ruhend 8 (28.12.: 7,5), beim Öffnen über einem
hellen Level 7; Karte «Gelöst» mit Pille und Abschluss 8,5; Kapsel 8, abgeblendet 7; Level-Bildschirm 8, am Vulkan
7,5; Übersicht 8; Dorf und Band 8; Prolog und Angebot 8; Reise 7,5 (28.12.: 6,5 bis 7; dunkle Welten 8, helle 7);
System aus Glas und Schrift 7,5. Schlechter als am 28.12. ist ausser dem Bergzug nur Kleines (siehe unten).

## Was am 28.12. zur 8 fehlte

1. **Start und Marke (G7, U-E1, U-E2, G4): erledigt, mit einem neuen Fehler.** Motiv, Marke und Ablauf stehen (siehe
   «Die neuen Teile», 1). Zwei Schriftzüge im Übergang gibt es nicht mehr: Das Startbild blendet 4,5 bis 4,7 s aus,
   das Menü steht ab rund 4,9 s, «PRISMA» im Kopf des Menüs kommt erst ab rund 5,24 s (`boegen/eng-w3-start-antwort.jpg`).
   Leere erste Sekunden: teilweise. Der Himmel mit Sternen steht ab dem ersten Bild, bis 2,1 s geschieht aber nichts
   (`boegen/eng-w3-start-enthuellung.jpg`). Neu: der Bergzug hinter dem Menü nach frühem Tipp (unten, A1).
2. **Reise und Kicker (G2, G5, G8): zu drei Vierteln erledigt.**
   - Oval: weg (`ankunft/vergleich-hell.jpg`, `ankunft/ankunft-3-heute.png`). Stattdessen ein Schleier über das ganze
     Bild.
   - Kicker: 11 px bei 86 % statt 10 px bei 58 % (`geschichte.css:63`). Gemessen Bergwald 9,1 bis 9,6 : 1 (neu3: 4,9
     bis 5,2), Planeten 12,3 (5,7), Meer 2,5 bis 2,9 (2,0 bis 2,4), Wüste 2,1 bis 2,2 (1,6 bis 2,0).
   - Scheiben: durchscheinend grau mit feinem Rand (`geschichte.css:29`, Füllung 0,55). Über der Wüste 48 % der
     Helligkeit des Grunds (neu3: 19 %), Bergwald 44 %, Meer 51 %. Sie lesen sich als Zeichen im Bild, nicht mehr als
     Löcher.
   - Satz über hellem Himmel: offen (unten, A5).
   - Einstiegssatz im Dorf: offen. «TIPPEN» steht weiter unmittelbar auf dem Schneegipfel
     (`oberflaeche/einstieg-dorf-satz.jpg`).
3. **Sternkarte des Menüs: erledigt.** Zwischen «4 / 10» und dem Ring liegen 4 pt (neu3: 0,7 pt), der Ring misst 16 pt
   und atmet auf das 1,12-Fache statt auf das 1,25-Fache (`menue.css`, `menue-atmen`), am Scheitel bleiben rund 3 pt.
   Etiketten 11 px, Versalhöhe 8 pt (neu3: 9 px), dieselbe Schrift wie in der Übersicht
   (`oberflaeche/menue-mitten-im-spiel.jpg`, `menue-im-dorf.jpg`; 360 × 640: `welle3/sprachliste-klein.jpg`, Ring frei).
4. **Kopfzeile am Vulkan, Planet hinter dem «D»: offen, unverändert.** Adern laufen weiter durch «DER VULKAN» und
   «ZIELE» (`oberflaeche/kopf-vulkan-anfang.jpg`, `kopf-je-welt.jpg`). `kopfgrund` hat der Nutzer verworfen; der Mangel
   ist damit gewählt, aber er bleibt der sichtbarste im Spiel selbst.
5. **Band, «Weiter» und Satz: neben «Weiter» erledigt, ohne «Weiter» offen.** Übung 3 steht in drei gleich langen
   Zeilen, kein Wort allein (`oberflaeche/dorf-uebung-3-schritt-1.jpg`, 360 × 640: `welle3/band-uebung-3-klein.jpg`).
   Die Regel gilt aber nur mit Knopf (`oberflaeche.css:86`, `#band.mit-weiter`). Ohne Knopf steht «braucht.» allein auf
   der zweiten Zeile (`oberflaeche/dorf-uebung-4-schritt-1.jpg`), im Bergwald «… Tippe / ihn an.»
   (`welle3/wald-level-2.jpg`).
6. **Ein Glas, eine Schriftleiter: offen, unverändert.** Fünf Dichten: 0,88 (`.glas`), 0,8 (Band,
   `oberflaeche.css:71`), 0,84 (Rezept `:204`, Kacheln der Übersicht `uebersicht.css:102`), 0,62 (Hinweis zur Kamera
   `:97`), 0,94 (Meldung der Übersicht `uebersicht.css:175`, Rückfrage des Menüs `menue.css:197`); nur die Sprachliste
   ist jetzt deckend. Sichtbar wird es weiter dort, wo Hinweis und Band 3 pt auseinanderstehen und eine Kuh durch
   beide scheint (`oberflaeche/dorf-uebung-2-schritt-2.jpg`). 18 feste
   Schriftgrössen von 8 bis 24 px (darunter 10,5, 11,5, 12,5, 13,5) und 27 Laufweiten. Unter 11 px stehen noch der
   Basis-Kicker (10 px) und `.menue-unter` (10 px).
7. **Sprachliste und Kopf des Menüs: erledigt.** Die Liste ist deckend (`sprachliste.css`, `rgb(8, 8, 22)`), ihre
   rechte Kante steht bei 1036 px auf dem Rand von 16,4 pt, bündig mit der Linie unter den Graden
   (`oberflaeche/menue-sprachliste.jpg`). «Datenschutz» in 11 px, Gross- und Kleinschreibung, deutlich leiser.
8. **Abgeblendete Kapsel: offen, unverändert.** Am Vulkan gehen die Zeichen in den Adern fast unter, am Meer schwimmen
   Fische durch die Kapsel (`oberflaeche/karte-je-welt.jpg`, `welle3/abschluss-meer-klein.jpg`). `kapsel-ruhig` hat der
   Nutzer verworfen.
9. **Abschluss und Pille, Feinschliff: vier von sechs erledigt.**
   - Luft: 9,5 pt zwischen Wagen und Satz (neu3: 5,8 pt; `oberflaeche/abschluss-wueste.jpg`, Wagen bis 1858 px, Satz
     ab 1884 px).
   - Hof: endet bei rund 1886 px, also an der Oberkante der Schrift; kein Buchstabe liegt mehr darin.
   - Pille: ohne Rahmen und Fläche, eindeutig ein Abzeichen (siehe «Die neuen Teile», 3).
   - 360 × 640, Abschluss: Oberkante der Karte bei 437 pt statt 395 pt; kein Stein mehr verdeckt, nur die
     Vorderkante des Bretts (`welle3/abschluss-wueste-klein.jpg`, `abschluss-meer-klein.jpg`).
   - 360 × 640, Karte mit Pille: offen. Oberkante bei 426 pt wie in neu3, gegen 451 pt ohne Pille (unten, A6).
   - Dorf-Abschluss: offen. «Das Dorf leuchtet» weiter in Gross- und Kleinschreibung, ohne Sternbild
     (`oberflaeche/karte-dorf-abschied.jpg`).
10. **Übersicht, Kleines: eines von drei erledigt.** «POLARSTERN» und «STERNE» stehen auf einer Grundlinie
    (`oberflaeche/uebersicht-je-dorf.jpg`, y ≈ 541 px). Offen: Die Legende «Bestzeit / wenigste Drehungen» steht
    weiter über einer ganz gesperrten Welt (`uebersicht-je-sterne.jpg`); das untere Drittel der Dorfseite ist leer.

Aus den früheren Befunden dazu: **Neu 6 (Prolog, Tafel 4): teilweise.** «ein.» steht nicht mehr allein, die dritte
Zeile heisst jetzt «Licht ein.» (`oberflaeche/prolog-tafel-4.jpg`, 360 × 640: `welle3/prolog-klein-tafel-4.jpg`). Zwei
kurze Wörter unter zwei vollen Zeilen sind besser als eines, aber kein ruhiger Umbruch. `auffaellig.md` nennt «zwei
volle Zeilen»; an beiden Standbildern sind es drei. **Neu 7:** Ring an der Zahl und Sprachliste behoben, abgeblendete
Kapsel und «Das Dorf leuchtet» offen.

## Die neuen Teile

1. **Startbild als erster Eindruck: 8 bis 8,5.** Tiefblauer Himmel, unten eine Bergsilhouette mit einem Dorflicht,
   davon ein Lichtstrahl schräg nach oben zum Polarstern, darunter «PRISMA» als Sternbild aus Punkten und Linien,
   Untertitel, «TIPPEN ZUM STARTEN» (`oberflaeche/start.jpg`, `welle3/start-bereit.jpg`). Das Bild hat ein Motiv, eine
   Marke und dieselbe Zeichensprache wie Menü und Übersicht. Ablauf (`film/w3-start-warten-hoch`): Strahl 2,16 bis
   3,4 s, Polarstern 3,4 bis 3,7 s, Einladung ab 3,76 s, Sternbild bis rund 5,7 s, dann der Untertitel, Ruhe ab
   6,96 s. Die Einladung kommt früh genug, niemand muss die Enthüllung absitzen. Masse: Sternbild von 93 bis 987 px,
   je rund 34 pt Rand; Untertitel 5,75 : 1, Einladung 4,45 : 1. Bei 360 × 640 hält der Aufbau
   (`welle3/start-klein.jpg`). Einwände, alle klein:
   - Die Bergsilhouette ist flach und allgemein; sie ist das Einzige im Bild, das nach Platzhalter aussieht.
   - Der Strahl ist hinter Schriftzug und Einladung ausgespart; das liest sich an den Kanten als Unterbruch.
   - Das «I» besteht aus drei Punkten und ist schwächer als die anderen Buchstaben.
   - Bis 2,1 s steht nur der Himmel. Wer bei rund 4,5 s tippt, hat erst «PR» und den Anfang des «I» gesehen
     (`boegen/eng-w3-start-antwort.jpg`).
2. **Menükarte: 8.** Die Karte ist aufgeräumt und jetzt dieselbe Zeichnung wie in der Übersicht (oben, Punkt 3). Stand
   «neu» mit «Alle Sterne schlafen» und Stand «geschafft» mit ganz gezogenem Sternbild sind beide stimmig
   (`oberflaeche/menue-neu.jpg`, `menue-alles-geschafft.jpg`). Rest: Das Raster der Karte endet weiter hart an einer
   senkrechten Kante bei x = 44 und 1036 px, ohne Auslauf; bei 360 × 640 steht «Alle Sterne schlafen» nah am Knopf
   (`welle3/menue-neu-klein.jpg`).
3. **Pille: 8,5.** «✦ NEUE BESTZEIT · WENIGER DREHUNGEN» als bläulich-weisse Zeile mit Schein, links bündig mit
   «GELÖST», ohne Rahmen und ohne Fläche (`oberflaeche/karte-bestwert.jpg`, `oberflaeche.css:311`). Sie sieht nicht
   mehr antippbar aus und ist nicht mehr die einzige getönte Fläche. Im Film steht die Karte ab 2,68 s fest
   (Oberkante 1318 px), die Zeile ist freigehalten, die Pille blendet 3,08 bis 3,22 s ein
   (`film/w3-pille-hoch`, `boegen/eng-w3-pille.jpg`): kein Sprung, und der Lohn kommt einen Takt nach der Karte.
4. **Abschluss: 8,5.** Der Takt trägt: Karte mit Satz und Knopf 2,92 s, Zahlen zählen ab 3,12 s hoch, das Sternbild
   zeichnet sich 3,42 bis 3,9 s, der neue Stern blitzt bis rund 4,2 s; der Platz des Sternbilds ist von Anfang an
   frei, nichts rückt nach (`boegen/eng-w3-abschluss-takt.jpg`). Luft und Hof wie oben in Punkt 9. Bei 360 × 640 steht
   der Wagen links neben Satz und Zahlen statt darüber; das ist die richtige Lösung für niedrige Schirme.
5. **Text der Reise mit Schleier, Kicker, Scheiben: 7,5.** Auf den vier dunklen Welten ist das die ruhigste Fassung
   bisher: Kicker, Satz, «TIPPEN» und das Wegband stehen frei im Bild, Satz 11 bis 17 : 1
   (`ankunft/ankunft-1-heute.png`, `ankunft/vergleich-dunkel.jpg`). Über Wüste und Meer reicht der Schleier nicht
   (unten, A5). Er dunkelt ausserdem das ganze Bild ab, also auch den Stern und die Glühwürmchen, um die es in dem
   Moment geht (`ankunft/vergleich-hell.jpg`). Das Oval zu streichen war richtig; der Preis ist, dass es über hellem
   Himmel jetzt keine Stelle mehr gibt, an der der Satz sicher steht.

## Schlechter geworden? Die Punkte aus `auffaellig.md`

- **A1 Bergzug hinter «LEICHT / noch nicht begonnen»: stimmt, neu, wiegt schwer.** Ein hell-bläulicher, blockiger,
  unscharfer Bergzug steht im unteren Drittel des Menüs, etwa von 72 bis 86 % der Höhe, hinter «LEICHT», «noch nicht
  begonnen» und «Alle Sterne schlafen» (`film/w3-start-tipp-hoch/0362.jpg`, 6,49 s). Mittlere Helligkeit im Feld
  hinter «LEICHT»: 30 bei 4,6 s, 41 bis 45 von 5,0 bis 7,4 s, also bis zum Tipp auf «Beginnen»; sie geht nicht von
  selbst weg. Dasselbe bei 360 × 640 (44, `film/w3-start-tipp-klein-hoch`). Wer wartet, bekommt ihn nicht: 9 in
  `film/w3-start-warten-hoch` und in `film/einstieg-hoch/0371.jpg`; in neu3 gab es ihn nie
  (`neu3/film/einstieg-hoch/0393.jpg`). Es ist also ein Fehler nur nach frühem Tipp, vermutlich ein Rest der
  Bergsilhouette des Startbilds (am Code nicht geprüft). Gewicht: gross. Er sieht nach kaputt aus, nicht nach
  unfertig, und wer das Spiel zum zweiten Mal öffnet, tippt früh.
- **A2 Menü über dem Vulkan, «BIMSSTEIN» und «PRISMA»: stimmt, nicht neu, wiegt klein bis mittel.** Rund eine Sekunde
  (1,15 bis 2,1 s) stehen Karte und Texte des Menüs über hellem Brett und Lava, bevor der Himmel dicht ist
  (`film/w3-menue-hoch/0060.jpg`, `0083.jpg`, `boegen/eng-w3-menue-auf.jpg`). Die Kopfzeile des Levels blendet aus,
  während «PRISMA» einblendet; beide sind für 0,1 bis 0,2 s halb zu sehen, aber nicht am selben Ort (35 und 54 pt von
  oben), es gibt kein Durcheinander von Buchstaben. Dasselbe zeigte neu3 über der Wüste
  (`neu3/film/bedienung-hoch/1781.jpg` gegen `neu4/film/bedienung-hoch/1663.jpg`, je 0,6 s nach dem Tipp). Kein
  Rückschritt, aber ein alter Mangel, der jetzt auffällt, weil das Schliessen sauber ist (`boegen/eng-w3-menue-zu.jpg`).
- **A3 Leerer dunkler Verlauf beim Schliessen der Übersicht über der Wüste: stimmt, neu, wiegt klein.** Von rund
  28,08 bis 28,7 s steht nur der Himmel mit dem dunklen Verlauf der Kopfzeile, dessen Unterkante man sieht, ohne
  Kopfzeile und ohne Kapsel (`boegen/eng-uebersicht-schliessen.jpg`). In neu3 kam die Kapsel ab 28,34 s und die
  Kopfzeile ab 28,61 s. Dass beides jetzt mit dem Brett kommt, ist richtig; der Verlauf müsste dann auch mit ihnen
  kommen. 0,6 s, nur auf hellen Welten zu sehen.
- **A4 Satz der Übergabe über Dach, Fenstern und Schneebergen: stimmt, wiegt klein bis mittel, leicht schlechter als
  neu3.** «Jetzt hat Noa den Dreh raus. Die Glühwürmchen nehmen das Licht mit.» erscheint ab rund 1,85 s während der
  Kamerafahrt, liegt bis 2,0 s über Dach und Fenstern und bei 2,3 s auf den Schneebergen, Glühwürmchen fliegen
  hindurch (`film/w3-uebergabe-hoch/0138.jpg`, `boegen/eng-w3-uebergabe-abflug.jpg`). Gegen den Schnee gemessen 3,7 : 1,
  gegen den mittleren Grund 10,5 : 1. Ab rund 3,2 s steht er ruhig im dunklen Himmel, bis zum Tipp bleiben gut sechs
  Sekunden; verloren geht nichts. In neu3 kam der Satz erst im Himmel, mit einem Rest Berg dahinter
  (`neu3/boegen/eng-abschied-dorf.jpg`, 23,39 s; dort nur alle 0,5 s ein Bild). Einmal im Spiel, rund 1,3 s unruhig.
- **A5 Kontrast der Reiseschrift über Wüste und Meer: Zahlen stimmen, wiegt mittel.** Selbst gemessen an
  `ankunft/ankunft-3-heute.png` (Wüste): Kicker 2,13 bis 2,23 : 1 (`kontrast.json`: 2,20), Satz 2,25 bis 2,49 (2,31),
  «TIPPEN» 2,25 bis 2,35 (2,32). Meer (`ankunft/ankunft-2-heute.png`): Kicker 2,49 bis 2,89 (2,57), Satz 2,69 bis 3,47
  (schlechteste Stelle 2,61). Bei 360 × 640 über der Wüste Kicker 1,98 bis 2,10, Satz 2,13 bis 2,32. Vorher (neu3):
  Wüste Kicker 1,6 bis 2,0, Satz im Mittel 2,75, an der hellsten Stelle neben dem Oval 1,67; Meer Satz 2,3 bis 5,0.
  Gewonnen ist die schlechteste Stelle, verloren die Mitte. Alles liegt unter 3 : 1; für 15 px im Schnitt 300 wären
  4,5 : 1 der übliche Wert. Im Standbild am Bildschirm ist der Satz lesbar, weil der Textschatten die Kanten hält; im
  Tageslicht am Gerät erwarte ich Mühe. `schleier-dicht` hat der Nutzer verworfen, die Schwäche ist also gewählt. Sie
  bleibt der Grund, warum die Reise bei 7,5 steht und nicht bei 8.
- **A6 360 × 640, Karte mit Pille verdeckt die unterste Reihe: stimmt, nicht neu, wiegt klein bis mittel.**
  Oberkante der Karte mit Pille 426 pt, in neu3 gleich; sie deckt die vordere Kante und den grössten Teil der
  untersten Reihe (`oberflaeche/schmal-karte-bestwert.jpg`). Der Abschluss ist auf demselben Schirm 42 pt tiefer
  gerückt und deckt keinen Stein mehr; nur die Karte mit Pille ist stehen geblieben. Betrifft nur sehr niedrige
  Schirme.

Sonst nichts schlechter: Ein Pixelvergleich aller Standbilder in `oberflaeche/` zwischen neu3 und neu4 zeigt
Unterschiede nur an den erwarteten Stellen (Start, Etiketten des Menüs, Übersicht, Karte mit Pille, Abschluss klein,
Prolog Tafel 4, Band Übung 3) und in bewegten Hintergründen. Die Ränder von 16 pt halten.

## Neu aufgefallen

1. **Reise ans Meer, Hintergrund hinter dem Text.** Beim Halt sind Bäume und Farn in der unteren Bildhälfte senkrecht
   verzogen, mit einer gewellten Kante (`ankunft/ankunft-2-heute.png`, `ankunft-klein/ankunft-2-heute.png`, untere
   Hälfte). Der Schleier verdeckt das nicht. Es wirkt wie ein verschmiertes Standbild und gehört in den Bereich
   «Welten», trifft aber das Bild, in dem der Satz gelesen wird.
2. **Umbrüche ohne Regel.** `text-wrap` gilt im Band nur neben «Weiter» und in den Tafeln des Prologs. Daneben stehen
   Wörter allein: «braucht.» (`oberflaeche/dorf-uebung-4-schritt-1.jpg`), «… Tippe / ihn an.»
   (`welle3/wald-level-2.jpg`), im Text der Reise bei 360 × 640 «Strand.» allein auf einer vierten Zeile
   (`ankunft-klein/ankunft-2-heute.png`, 44 pt breit), bei 393 pt «erste Stern.» auf der dritten
   (`ankunft/ankunft-1-heute.png`, 73 pt breit).
3. **Sprachliste über dem Untertitel bei 360 × 640.** Die Oberkante der Liste läuft mitten durch «DIE STERNE» und
   schneidet «Schwer» (`welle3/sprachliste-klein.jpg`); bei 393 pt schneidet sie «Schwer» und den Untertitel
   ebenfalls (`oberflaeche/menue-sprachliste.jpg`). Für eine Aufklappliste üblich, sehr klein.
4. **«POLARSTERN STERNE».** Seit beide auf einer Grundlinie stehen, liegen sie mit rund 11 pt Abstand nebeneinander
   und lesen sich in der Übersicht als ein Wortpaar (`oberflaeche/uebersicht-je-sterne.jpg`, y ≈ 541 px). Sehr klein;
   im Menü stehen sie versetzt, dort stimmt es.
5. **Strahlen durch den einblendenden Text der Reise.** Von 4,58 bis 5,18 s läuft der Lichtstrahl durch Kicker und
   Satz, während sie einblenden (`boegen/eng-w3-reise-wueste-text.jpg`). Laut `auffaellig.md` wie in neu3; ich sehe es
   als kurze, gewollte Überblendung, kein Mangel.
6. **Quer (nicht benotet).** Im Ordner liegen acht Querbilder vom 30.12. Nichts ist gebrochen; «DATENSCHUTZ» steht
   dort noch in Versalien (`oberflaeche/quer-menue.jpg`), hochkant in Gross- und Kleinschreibung.

## Was zur 8 fehlt (nach Gewicht am Handy)

1. **Bergzug hinter dem Menü nach frühem Tipp (A1).** Ein Fehler, keine Gestaltung. Bringt allein den halben Punkt:
   Ohne ihn ist es eine 8 am unteren Rand. Beim Beheben auch die Tippzeiten zwischen «gilt» und «ruht» prüfen;
   gefilmt sind nur zwei.
2. **Reiseschrift über Wüste und Meer (A5).** Ziel mindestens 3 : 1 an der schlechtesten Stelle, ohne das Oval
   zurückzuholen: Schnitt 400 statt 300 für Satz und Kicker über hellem Himmel, ein kräftigerer Textschatten oder ein
   Schleier, der nur in der Texthöhe dichter wird und Stern und Glühwürmchen frei lässt. Bringt rund 0,2 und macht
   die 8 sicher; hebt die Reise von 7,5 auf 8.
3. **Kopfzeile am Vulkan, Planet hinter dem «D».** Unverändert, zwei von sechs Welten. Bringt rund 0,1 bis 0,2. Es
   bräuchte einen Eingriff am Hintergrund unter der Kopfzeile; `kopfgrund` ist verworfen, der Punkt steht also nur
   noch zur Wahl, wenn der Nutzer ihn wieder aufnimmt.
4. **Öffnen des Menüs über einem hellen Level (A2) und leerer Verlauf beim Schliessen der Übersicht (A3).** Den
   Himmel zuerst dicht machen und Karte und Texte danach bringen; den Verlauf mit der Kopfzeile bringen. Zusammen
   rund 0,1.
5. **Satz der Übergabe (A4) und «TIPPEN» auf den Gipfeln im Dorf.** Beide Sätze erst zeigen, wenn die Kamera im
   Himmel steht, oder tiefer bzw. höher setzen. Rund 0,1.
6. **Abgeblendete Kapsel.** Unverändert, `kapsel-ruhig` verworfen. Unter 0,1.
7. **Umbrüche:** `text-wrap: balance` oder `pretty` auch im Band ohne «Weiter», im Text der Reise und für Tafel 4.
   Unter 0,1, aber billig.
8. **360 × 640: Karte mit Pille** so tief wie den Abschluss setzen (A6). Unter 0,1, nur niedrige Schirme.
9. **Ein Glas, eine Schriftleiter.** Entscheidet nicht über die 8, aber darüber, ob sie hält, wenn Neues dazukommt.
10. **Kleines:** Bergsilhouette und «I» des Startbilds, Aussparung des Strahls, Auslauf des Rasters der Menükarte,
    Dorf-Abschluss im Satz der Welten, Legende über gesperrter Welt, leeres Drittel der Dorfseite, «POLARSTERN
    STERNE», «DATENSCHUTZ» quer.

**Reicht das?** Mit Punkt 1 allein ist es eine 8 am unteren Rand. Mit Punkt 2 dazu ist sie sicher. Die Punkte 3 bis
5 würden sie Richtung 8,5 heben; für eine 8,5 müsste ausserdem Punkt 9 angegangen sein.

## Nicht beurteilbar

- Querformat und Desktop: nicht benotet (Massstab nur hochkant; die acht Querbilder habe ich nur auf Brüche
  angesehen). Das Startbild liegt quer nicht vor.
- Am echten Gerät nichts: Lesbarkeit im Tageslicht am Poco (Reiseschrift über Wüste und Meer, Einladung des
  Startbilds mit 4,45 : 1, zweite Zeile des Hauptknopfs, abgeblendete Kapsel), sichere Zonen mit Gestenleiste,
  Ladezeit vor dem ersten Bild des Startbilds. Ton und Haptik.
- Bergzug-Fehler: nur zwei Tippzeiten gefilmt (früh bei rund 4,5 s, spät nach der Ruhe). Ab wann er ausbleibt und ob
  er auch bei einem Spielstand mit Fortschritt («Weiter» statt «Beginnen») kommt, zeigt das Material nicht.
- Reise im Film nur Meer, Wüste und Planeten; die Ankunft der sechs Welten sonst nur als Standbild. `kontrast.json`
  für klein nennt für Planeten und Sterne Tiefstwerte von 2,07 und 2,39; am Standbild
  (`ankunft-klein/ankunft-5-heute.png`) sehe ich dort nichts Auffälliges, vermutlich Schrift über einzelnen hellen
  Sternen. Nicht weiter verfolgt.
- Abschluss einer Welt mit Bestwert, Karte der letzten Welt mit Finale und Epilog, Rückfrage «Von vorn»: nicht
  aufgenommen.
- Englisch, Breiten unter 360 pt, Sprachliste über etwas anderem als dem Menü.
- Die Ursache des Bergzugs und des verzogenen Hintergrunds am Meer: am Code nicht geprüft (Auftrag: nur am Material
  urteilen).
