# Aussehen und Spielgefühl auf Studio-Niveau (Konzept, zweite Fassung vom 21.12.2026; Wellen 2 und 3 fürs Handy gefasst am 23.12.2026)

Status: Welle 1 ist gebaut, vom Nutzer gewählt und am Handy für gut befunden (23.12.2026). Die Wellen 2 und 3 sind
nicht gebaut; über sie entscheidet der Nutzer. Übergabe und Stand: `STAND.md`.

Auftrag des Nutzers (21.12.2026): «Der Spielfluss (Tutorial) und wie die Spiegel etc. aussehen sollen richtig schön
aussehen. Es soll wirken, als wäre es von einem der renommiertesten Gamestudios. Die Animationen sollen spektakulär
sein, die Steuerung einfach und intuitiv.»

Grundlage:
- `gutachten/`: sechs Gutachten mit Gegenprüfung (Elemente, Licht, Animation, Spielfluss, Steuerung, Oberfläche), aus
  18 Filmen, 52 Nahaufnahmen und 66 Standbildern des Stands `main` d44c752.
- `kritik/`: drei Kritiken der ersten Fassung dieses Konzepts (Art Director, Technische Leitung, Anwalt des Nutzers).
  `kritik/technik.md` enthält den Umsetzungsschnitt für Welle 1.
- `gutachten/welle-1/`: sechs Neubenotungen nach Welle 1 (23.12.2026, Stand e04ec31, vor der Nacharbeit), nur am Handy
  hochkant, aus den Aufnahmen in `uebergabe/neu/`. Im Text unten als «welle-1 spielfluss», «welle-1 oberflaeche» usw.

Wo dieses Konzept einen Wert nennt, gilt dieser Wert. Wo es nur auf einen Befund verweist (z. B. «elemente E3»), gilt
der «bessere Vorschlag des Prüfers» dieses Befunds, sonst der Vorschlag des Gutachters. Vor dem Bau jedes Pakets
entsteht ein Ticket mit einer Wertetabelle: jede Zahl einmal, mit Quelle.

## Wo das Spiel steht

| Blickwinkel | 21.12. | 23.12. | Kern am 21.12. | Zwischenstand am Handy nach Welle 1 |
|---|---|---|---|---|
| Spielsteine | 5 | 6,5 | Formensprache klug, Ausführung nicht: schwarze formlose Sockel auf Sand, Spiegel als graue Platte und von oben ein Haarstrich, Kristalle blass | lesbar und einheitlich; Spiegel von der Kante dünn, Weltlicht kaum sichtbar, im Dorf liegen die Steine im Dunkeln |
| Licht und Strahlen | 6 | 7,5 | auf dunklen Welten stark; auf Sand bleichen die Farben aus; das Licht schaltet statt zu reisen | dunkle Bretter 8 bis 8,5; auf Sand gingen Komet, Trefferring und Lichtstoss fast unter (Ziel der Nacharbeit) |
| Animation | 6 | 7 | Reise und Lichtwellen je Welt haben Studio-Rang; Drehung, Treffer und Levelwechsel haben kein Gewicht | Drehung, Lösung und Wechsel haben Aufbau; Tafel, Zeigehand, Start und Landung der Reise unverändert, Ton ungehört |
| Spielfluss | 6 | 6 | sorgfältig; aber rund 95 s bis zur ersten Drehung, 6 von 16 Schritten sind Lesen, der Lohn liegt im Dunkeln | Einstieg unberührt: rund 79 s und elf Tipps bis zur ersten Drehung, davon 48,9 s Prolog |
| Steuerung | 6 | 7 | verzeihende Treffer; aber Antwort erst beim Loslassen, auf dem Handy alles unter dem Finger, keine Haptik | Antwort neben dem Finger; Haptik ohne Gerät, Töne ungehört, Kamera und Knöpfe unverändert |
| Oberfläche | 6,5 | 6,5 | eigenständig; aber kein Knopf hat einen gedrückten Zustand, «Gelöst» ist der schwächste Moment | nicht Teil von Welle 1; neben den neuen Steinen fällt sie stärker ab |

Ziel: jede Note mindestens 8. Die Spalte vom 23.12. ist die Neubenotung nach Welle 1, nur am Handy hochkant und vor der
Nacharbeit (elf Punkte für helle Bretter, `STAND.md`); danach ist nicht neu benotet. Nach Welle 2 benoten dieselben sechs
Blickwinkel am Handy neu. Was auch nach drei Wellen voraussichtlich unter 8 bleibt: Abschnitt «Was offen bleibt».

## Leitbild

**Licht ist die Hauptfigur, die Steine sind kleine optische Instrumente, und jede Berührung antwortet sofort.**

1. **Licht hat Laufzeit.** Man sieht es von der Lampe zum Kristall reisen, einschlagen und wieder abfliessen. Es
   behält auf Sand dieselbe satte Farbe wie vor dem Sternenhimmel.
2. **Glas hat Gewicht.** Jeder Stein hat eine dunkle Masse und eine helle Kante, steht in jeder Welt gleich gut und
   rastet beim Drehen sichtbar, hörbar und spürbar ein.
3. **Zeigen statt erklären.** Jede Übung beginnt mit einem Tippen, das gelingt; der Lohn steht im Licht.

### Ordnung der Farben und Materialien

| Was | Bedeutet |
|---|---|
| brünierter Stahl, Schiefer | die Masse jedes Steins |
| satiniertes kühles Silber | jede Kante und Fassung |
| kühlweisses Eigenlicht (Strichring, Streifen der Kopfschiene) | nur «drehbar» |
| Rot | nur «fest» und «nein» |
| Gold (#ffd98a) | nur Noa und die Führung (Band, Hand) |
| die sechs Spielfarben | nur Licht (Strahl, Linse, Kristall, Filter, Pfeil), nie Metall |

Helligkeitsleiter des Strichrings: Ruhe 1,0; Schweben 1,4; Drücken 1,8; Einrasten 2,5 für 120 ms; Lichtwelle und
Neustart 1,8 als laufender Puls. Der auslaufende Ring am Boden gehört allein dem angenommenen Zug, der rote Ring allein
dem «Nein».

### Rangordnung der Effekte

- **Drehung:** genau ein Lichtakzent, zwei Töne, ein Haptik-Impuls. Keine Teilchen, nichts über der Bloom-Schwelle
  ausser dem Ringblitz.
- **Treffer am Kristall:** Federung, Sockelring, zehn Funken, Ton.
- **Lösung:** Bloom-Stoss, Lichtwelle der Welt, Akkord. Das ist der einzige Höhepunkt.
- **Abschluss einer Welt:** zusätzlich die grosse Tafel mit dem Kleinen Wagen (und als Variante eine kleine Rückfahrt
  der Kamera).
- Schnelle Klickfolgen: Ringblitz und auslaufender Ring höchstens alle 200 ms, Überschwingen nur am Ende der Folge,
  Einschlag je Kristall höchstens alle 400 ms.

### Zeitleiste einer Drehung (R = Loslassen)

| Zeit | Was |
|---|---|
| beim Drücken | Strichring auf 1,8; am Desktop senkt sich der Teller aus der Schwebe-Hebung (0,04) in 60 ms. Kein Ton, keine Haptik. Langes Drücken: Ring mit 36 px Halbmesser füllt sich von 120 bis 450 ms |
| R+0 | die Logik dreht, die Feder startet, erster Ton des Paars (aufwärts für vorwärts, abwärts für rückwärts) |
| R+70 | **Einrasten:** Strichring 2,5 für 120 ms; ein Ring läuft am Boden aus (Desktop 0,5 auf 0,8 Einheiten in 200 ms, Finger bis 1,1 in 350 ms, damit er unter dem Finger hervorkommt); zweiter Ton; Haptik leicht; hier startet der neue Strahl und hier beginnt das alte Licht abzufliessen |
| R+90 | Scheitel der Feder, höchstens 5 Grad über dem Ziel (Wert: Entscheid an der Vorschau) |
| ab R+70 | Komet an der Front (Tempo 30, Anstieg 0,15, Schweif 0,75 Einheiten, Hof mal 1,6, Kern höchstens mal 1,4) |
| R+340 | das Drehteil ruht |
| bei Ankunft am Kristall | Stern blüht 170 ms und tritt in 400 ms zurück, Federung auf 1,14 in 280 ms, Sockelring 0,3 auf 0,75 in 400 ms, zehn Funken in Strahlrichtung, Trefferton, Haptik mittel |
| spätestens R+900 | alles steht still (ohne Treffer bei R+520) |

Die Feder ist eine geschlossene Kurve über die Zeit, die am Ende exakt auf dem Ziel steht; der Strahl macht das
Überschwingen nicht mit.

### Zeitleiste des Lösungsmoments (T = der letzte Strahl erreicht den letzten Kristall)

| Zeit | Was |
|---|---|
| T+0 | Einschlag am letzten Kristall wie bei jedem Treffer, ohne Funken; die Drehsperre beginnt |
| T+0 bis T+250 | **Einatmen:** Strahlen auf 70 Prozent, Bloom auf 85 Prozent. Kein Ton, kein Teilchen |
| T+250 | **Lichtstoss** startet an allen Lampen und läuft den Weg entlang (mindestens 40 Einheiten je Sekunde, längster Weg in höchstens 400 ms; Hof mal 1,8, Breite mal 1,5, Kern höchstens mal 1,3) |
| T+250 bis T+650 | jeder Kristall antwortet, wenn sein Paket ankommt (Stauchen 60 ms, Strecken 90 ms, Ausfedern 250 ms), mit 20 bis 30 Funken seiner Farbe, zusammen höchstens 90 |
| spätestens T+770 | **Akkord**, der einzige Höhepunkt: Bloom plus 65 Prozent, die Lichtwelle der Welt startet, Haptik «gelöst» |
| Akkord bis +1100 | die Welle läuft wie heute; wo sie ein Element erreicht, blitzt dessen Ring 120 ms. Nichts Neues beginnt |
| spätestens T+1670 | die Glasleiste «Gelöst» steigt in 420 ms; «Weiter» ist ab ihrem ersten Bild bedienbar; die Drehsperre endet |
| ab T+2400 | Ruhe |

Budget als Abnahmekriterium: vom letzten Strahl bis «Weiter» bedienbar höchstens 1,7 s (nie länger als heute), von
«Weiter» bis spielbar höchstens 1,4 s.

## Leitplanken

- **Veredeln, nicht ersetzen.** Abschnitt «Was fest bleibt».
- **Alt bleibt Standard, bis der Nutzer wählt.** Jede Änderung liegt hinter einem Schalter in der Adresse (wie früher
  `?spiegel=alle`), Geschmacksfragen kommen als Vergleich mit zwei bis vier Varianten.
- **Mindestgrösse.** Was der Spieler lesen muss, ist mindestens 0,05 Welteinheiten breit (knapp 2 Pixel auf dem Handy),
  jedes tragende Teil mindestens 0,03.
- **Kein zusätzlicher Durchgang je Bild**, nach jeder Bewegung Ruhe (ADR 0009). Kurze Antworten stehen in der
  Weckliste, dauerhafter Schmuck nicht.
- **Keine neu übersetzten Shader im Spiel.** Kein neues Licht, kein Tausch von `scene.environment`; keine Animation
  schaltet `clearcoat`, `iridescence`, `map`, `envMap` oder `side`; jede Variante ist vorgewärmt.
- **Farbe bleibt Farbe.** Kern höchstens mal 1,4, Weissanteil in Blitzen und Linsen höchstens 8 bis 12 Prozent.
- **Im Dorf leiser.** Unter der Führung keine Funken und kein Ring am Kristall, das Einrasten in halber Stärke, die
  Weigerung stumm und ohne rote Welle (das Funkeln je Schritt hat der Nutzer am 14.11.2026 entfernt).
- **Weniger Bewegung.** Mit der Systemeinstellung entfallen Feder, Rütteln, Stauchen, Lichtstoss und Funken; es
  bleiben Ringblitz, Ton und die Leiste sofort.
- **Würfel-Level** laufen unverändert weiter und werden nicht veredelt.

### Was fest bleibt

Reise, Lichtwellen der fünf Bretter (ab ihrem Start unverändert), Prolog als Scherenschnitt, Kleiner Wagen, Bretter
und Himmel, Regel «rund und weiss dreht, eckig und rot steht fest», Farbring der Kristalle, Rezept-Schild, Bloom.
Dazu ausdrücklich: schwarzer Rahmen und silbriges Glas des Spiegels (20.10.), rote Linie der festen Sockel in Lage,
Breite und Farbe (07.10.), Höhen der Sockel, Zeichnung der Zeigehand («Wahl B»), strikte Sperre der Führung in allen
Schritten (14.11.), dunkler Saum der Strahlen als Standard (10.11.), Werte der lesbaren Schrift (17.12.), das Tippen
im Einstieg in den Bergwald.

## Pakete

### Welle 1: was man tausendfach sieht und anfasst

Gebaut am 23.12.2026 samt Nacharbeit; Wahl des Nutzers, bekannte Reste und Schalter: Stand in `STAND.md`.

Reihenfolge: Vorarbeit, P1a, P2a, P3, P2b, P4a, P4b, P1b. Umsetzungsschnitt nach Dateibesitz: `kritik/technik.md`.

**Vorarbeit** (ohne sichtbare Änderung): Vertrag der Felder am Modell, Stubs am Strahl (`atem`, `puls`, `ankunft`),
Funken-Schnittstelle, Register der Weckstellen, Weltwerte je Himmel als ein Uniform-Objekt, ein Prädikat für alle
Sperren der Eingabe.

**P1a Spielsteine, erste Stufe** (elemente U-U2, E3, E6 Schritt 1, U-U1, E8, E4 Stufe 1)
- Die dunklen Massen werden brünierter Stahl und Schiefer statt Schwarz (dunkles Metall 0x4a4e5a, Metallwert 0,35,
  Rauheit 0,5; Stein 0x3a3d47, Rauheit 0,6; Blocker 0x4b4f5a, Rauheit 0,75).
- Spiegel: Kopfschiene als T-Profil, von oben ein heller Balken mit zwei Punkten; der leuchtende Streifen nur auf
  drehbaren Spiegeln, feste bekommen die Schiene in Silber.
- Prisma ohne den dunklen Deckel. Lampe mit Linse in der Strahlfarbe. Blocker mit silberner Kappe.
- Kristall: satte Körperfarbe ohne Weissanteil, Profil mit echter Tafel.

**P2a Farbe auf Sand** (licht L1): schmaler farbiger Anteil im Saum und getönter Bodenschein, hinter einem Schalter
mit drei Stufen (heute; schmaler farbiger Anteil; dazu Bodenschein). Vergleich im Format vom 10.11.: sieben parallele
Strahlen auf Strand, Wüste, Dorf und Milchstrasse, dazu eine Kreuzung. PLAN 1.5 führt genau das als offen.

**P3 Drehen mit Gewicht** (steuerung E1, E2a, E4, E5, E7, U-G1; animation B1, B7, B10): die Zeitleiste der Drehung,
Druckzustand, Füllring beim langen Drücken, Heben beim Schweben (Maus), Weigerung als ein Wertesatz (Entscheid an der
Vorschau: verstärktes Wackeln oder seitliches Rütteln), Schutz des Lösungsmoments. Dazu die Töne dieser Bewegungen
(Tonpaar, Schlag der Weigerung) und in der Android-App drei Haptik-Signale (Einrasten, Treffer, Weigerung).

**P2b Licht, das reist** (licht L3, L6, L10, U-E2, U-E3; als eigener, streichbarer Strang zuletzt: U-E1 Abfliessen):
Komet an der Front, Einschlag am Kristall, Kombinator zeigt die Mischfarbe, Prisma den Fächer, Blitze nur zu 12
Prozent weiss, Spiegelung im All bereinigt. Auch der Zustand «falsches Licht am Kristall» bekommt ein Bild.

**P4a Levelwechsel** (animation B4, U-E3): Abbau beginnt im ersten Bild nach «Weiter» (0,25 s), Wachsen 0,45 s, Rollen
im Aufbau (Lampen, Spiegel, zuletzt Kristalle) mit 0,06 s je Gruppe, zusammen rund 1,4 s; ein drehbares Element ist
bedienbar, sobald es selbst steht. Keine Überlappung zweier Felder.

**P4b Lösungsmoment** (licht L2; animation B2, U-E1, U-E2): die Zeitleiste oben, hinter einem Schalter. Funken aus den
Kristallen. Für Planeten und Sterne ein kleiner Katalog mit zwei bis drei Varianten der Welle des Steinbretts.
Varianten für den Nutzer: Ursprung der Welle am letzten Kristall statt in der Brettmitte.

**P1b Spielsteine, zweite Stufe** (elemente E2, E5, E6, E7, E9, E10): Fasen an Sockel und Teller (mindestens 0,03),
Glas des Spiegels mit gleitenden Streifen und höchstens 20 Prozent Zenitfarbe, gefastes Prisma, Licht der Welt in drei
Farben (zuerst am Vulkan zeigen). Als Varianten alt gegen neu: Filter als stehende Laterne, Kombinator als glatte
Kugel. Die zweite Stufe des Kristalls (eigene Umgebung mit drei Lichtleisten) nur, wenn die erste nicht reicht.

### Für die Wellen 2 und 3 gilt: Handy zuerst

- **Massstab ist das Handy hochkant** (Nutzer, 23.12.2026): Poco F4 GT, 393 × 873 Punkte, Blick steil von oben, Finger
  statt Maus. Jede Fläche wird dort entworfen, aufgenommen und abgenommen. Quer und Desktop bekommen dieselben
  Bausteine (Glas, Knopf, Zustände), behalten aber ihre heutige Anordnung; für den Desktop entstehen vorerst keine
  Aufnahmen und keine Tests, «quer» läuft im Bildvergleich nur mit.
- **Masse** stehen in Punkten bei 393 Breite, Höhen ab der Unterkante ohne sicheren Rand. Sie sind aus
  `src/stil/oberflaeche.css` und den Referenzbildern `handy-*` gerechnet, nicht am Gerät gemessen. Als Daumenzone gilt
  das untere Drittel (Annahme, am Poco zu prüfen). Keine Schrift unter 11 px; die Werte der lesbaren Schrift vom 17.12.
  bleiben.
- **Vorausgesetzt ist Welle 1, wie sie gebaut ist:** Das gelöste Brett ist bis «Weiter» geschützt, ein Tipp darauf
  antwortet mit einem hellen Ring; die Tafel «Gelöst» blendet in 0,25 s aus; die Kopfzeile bleibt im Wechsel stehen;
  der Levelwechsel ist «voll» mit Stauchen und Fall. Die Haptik ist im Browser still (nur ein Tick beim langen
  Drücken) und bleibt vorerst ungeprüft; die Töne von Welle 1 hat niemand bewusst gehört.
- **Alt bleibt Standard, bis der Nutzer wählt.** Jede sichtbare Änderung liegt hinter einem Schalter in der Adresse
  (Namen legt das Ticket fest). Je Paket gibt es eine Vorschauseite mit Filmen und Bildern vom Handy, vorher gegen
  nachher. Gewähltes wird Standard, Verworfenes kommt aus dem Code.
- **Texte** sind deutsch und englisch. Neue Sätze zeigt eine Vergleichsseite alt gegen neu, bevor gebaut wird; im
  Spiel stehen alt und neu unter eigenen Schlüsseln, bis gewählt ist.
- **Prüfen** gezielt nach `CLAUDE.md`: Bildvergleich mit `--nur`, `--sprache de`, `--groesse handy,poco`. Für Englisch
  je neue Fläche ein Bild mit dem längsten Text (Umbruch), kein englischer Bildvergleich.

#### Was am Handy nicht aufgeht, und was stattdessen gilt

| Im Konzept vom 21.12. | Am Handy | Stattdessen |
|---|---|---|
| «Gelöst» als Glasleiste in einer Zeile (P6) | Meldung, Drehungen, Zeit und Knopf brauchen nebeneinander rund 400 px, frei sind 329 | Glaskarte in zwei Zeilen, 361 × rund 110 px (P6b). Der Prüfer von G1 hatte hochkant schon «unter dem Brett, mit Glas» vorgesehen; die Kurzform im Konzept hat das verloren |
| Satz der Welt beim Abschluss in 18 px mit 0,3 em (U-E3) | «Die Planeten schimmern» misst so rund 320 bis 355 px | eigene Zeile in 16 px mit 0,24 em, rund 260 bis 295 px (P6b) |
| Gedrückter Knopf: 96 Prozent, Scheibe von 44 px (G3) | liegt ganz unter dem Daumen | zusätzlich ein Ring von 64 px, der 150 ms nachklingt (P6a) |
| Kapsel um die vier Knöpfe (G2, E8) | beginnt 8 px unter Band und Tafel; im Dorf drei bis vier Glasflächen auf 200 px | Band und Karte rücken auf 80 px, 16 px über der Kapsel; Ordnung des unteren Rands unten (P6a) |
| Kopfzeile nur als Frage in P6, zweistufig erst mit der Schriftleiter in P9 | der Titel bricht heute nach dem Gedankenstrich um, der Hof liegt als Fleck auf Sand | zweistufige Kopfzeile mit Schleier in Welle 2 (P6c) |
| Hand auf 80 Prozent als einer von mehreren Punkten (P5) | die Hand ist rund 55 px breit bei Feldern von 44 px; der zweite Kegel stösst in Übung 4 an ihre Manschette | Hand zuerst, dann der zweite Kegel (P5) |
| Hinweise nebenbei über dem Band (Z10) | drei Zeilen in 12 px direkt über dem Satz des Schritts | höchstens eine Zeile, erst nach einem gelösten Schritt (Entscheid 5) |
| «Tippe auf die Lampe» im Prolog (Z1) | Noa ist im Handyfilm rund 40 px hoch (aus dem Bogen geschätzt) | jeder Tipp irgendwo zählt (P7) |
| Angebot mit «Üben» als Hauptknopf (P7a) | zwei Umrissknöpfe von rund 90 und 138 px Breite; der Satz drängt zu «Gleich los» | ein Knopf über die ganze Breite, die Abkürzung als leise Zeile, neuer Satz (P7) |
| Prolog mit Noas Lampe erst in Welle 3 (P7b) | der Prolog ist 48,9 von 79 s bis zur ersten Drehung; P7a allein holt höchstens 3,5 s | Lampe und Kürzung nach Welle 2 (P7) |
| Kamera mit «Sicht zurück» am Ende von Welle 3 (P9) | hochkant ist das gedrehte Brett rechts angeschnitten, ohne Weg zurück | erstes Paket von Welle 3 (P9a); bis dahin lehrt das Dorf die Kamera nicht als Schritt |
| Knopf «Sicht zurück» links der Knopfreihe (E6) | im Dorf steht dort «Dorf überspringen» (gerechnet rund 7 px Überlappung) | Lage im Dorf an der Vorschau (P9a) |

#### Der untere Rand als ein Stück (393 × 873)

| Zone | Heute | Neu |
|---|---|---|
| Knopfreihe | vier Knöpfe von 44 px, Abstand 6 px, rechts und unten 16 px, ohne Fläche; Zeichen 18 px, Strich 1,2 | Glaskapsel 210 × 52 px, rechts und unten 12 px (Ton, Übersicht und Menü bleiben an ihrem Ort), «Neustart» mit 14 px Abstand links davon; Zeichen 22 px, Strich 1,5, 90 Prozent hell |
| Band der Führung | 361 px breit, Unterkante 72 px | Unterkante 80 px |
| «Gelöst» | Stapel aus drei Zeilen auf rundem Hof, rund 115 px hoch, Unterkante 72 px; «Weiter» 112 × 44 px, 13 px über «Neustart» | Glaskarte 361 × rund 110 px, Unterkante 80 px; «Weiter» 329 × 48 px, 32 px über der Tippfläche von «Neustart» |
| Im Dorf | Band, Hinweis in drei Zeilen, «Dorf überspringen», vier Knöpfe | Band, höchstens eine Zeile Hinweis, «Dorf überspringen» und Knöpfe in derselben Kapselform |

Im Level liegt alles Tippbare der Oberfläche zwischen 16 und 190 px ab der Unterkante (beim Abschluss einer Welt bis
rund 250 px). Solange die Karte «Gelöst» steht, tritt die Kapsel auf 55 Prozent Deckkraft zurück (Wert an der Vorschau).

### Welle 2: die ersten Minuten und die Flächen am Daumen

Welle 1 hat Spielfluss (6) und Oberfläche (6,5) nicht berührt; Welle 2 gilt diesen beiden Noten.

| Folge | Paket | Warum an dieser Stelle |
|---|---|---|
| 1 | V2 Textseite, Hörprobe, Aufnahme mit Haltezeit | Die Textseite sperrt P7 und P5 und kostet nur Lesezeit des Nutzers; sie läuft, während P6a gebaut wird |
| 2 | P6a Knöpfe und unterer Rand | kleinstes Paket ohne Text; liefert Hauptknopf und Kapsel, die P6b und P7 brauchen |
| 3 | P6b «Gelöst» als Glaskarte | der schwächste Moment der Oberfläche, und er kommt nach jedem Level |
| 4 | P7 Einstieg (P7a und der Prolog aus P7b) | grösster Hebel für den Spielfluss: 62 Prozent der Zeit bis zur ersten Drehung sind Prolog |
| 5 | P5 Dorf | zweiter Hebel; braucht die gewählten Sätze und Filme mit echtem langem Drücken |
| 6 | P6c Kopfzeile fürs Handy (aus P6 und P9) | zuletzt, weil die Kopfzeile im Dorf an den gewählten Titeln hängt und die Zeile der Ziele ein Wunsch des Nutzers ist |

Gegenüber dem 21.12. ist P6 geteilt (drei Vorschauen statt einer, jede einzeln abnehmbar), der Prolog aus P7b und die
zweistufige Kopfzeile aus P9 sind vorgezogen, und die Tafel im Dorf liegt bei P6b statt bei P5.

**V2 Vorarbeit** (ohne sichtbare Änderung im Spiel)
- **Textseite:** eine Vergleichsseite alt gegen neu, deutsch und englisch, für alle Sätze der Welle: Prolog (mit
  Lampen-Tipp in sechs, fünf oder vier Einstellungen), Angebot samt Knopftexten, Schritte und Titel der vier Übungen,
  Sätze der Tafel im Dorf, Satz am Dorfende, und für Welle 3 die Sätze im Bergwald. Ausgangsfassung sind die «besseren
  Vorschläge des Prüfers» in spielfluss Z1 bis Z8 und U-E3. Fest bleiben: Tonlage «Vorgelesen» samt «Aus den Kaminen
  steigt Rauch», höchstens vier Schritte je Übung, höchstens 18 Wörter und 105 Zeichen je Satz, Schlüssel und
  Bestwerte. Je Satz zeigt die Seite die Zeilenzahl im Band bei 393 Breite (14 px, rund 335 px Textbreite): höchstens
  drei.
- **Hörprobe:** Der Nutzer hört am Poco die Töne von Welle 1 (Tonpaar der Drehung, Doppelschlag der Weigerung,
  Akkord). Was nicht trägt, wird notiert, bevor Tastenton (P6a) und Glockenton (P6b) dazukommen.
- **Aufnahme mit Haltezeit:** Das Werkzeug schickt Aufsetzen und Loslassen heute direkt nacheinander
  (`werkzeug/spiel.mjs`); mit einer Haltezeit kommen Druckzustand, Füllring und langes Drücken in die Handyfilme.
  Damit entstehen die «Vorher»-Filme für Welle 2 neu am Stand nach der Nacharbeit (`einstieg-hoch`, `uebung-1` bis
  `uebung-4-hoch`, `bedienung-hoch`); die Aufnahmen in `uebergabe/neu/` sind von davor.

**P6a Knöpfe und unterer Rand**
- **Ziel:** Jeder Knopf antwortet sichtbar über den Finger hinaus, und der untere Rand ist ein geordnetes Stück.
- **Befunde:** oberflaeche G3, G2 (Kapsel), G8 (Zeichen); steuerung E8; welle-1 oberflaeche «zur 8» 2 und 3, Neu 3, 4
  und 6; welle-1 steuerung «zur 8» 5.
- **Gebaut wird:**
  - Zustände für alle Knöpfe: gedrückt 96 Prozent und hellere Fläche in 70 ms, Loslassen in 260 ms mit höchstens 2
    Prozent über das Ziel; runde Knöpfe 90 Prozent und eine Scheibe in 14 Prozent Weiss. Dazu am Tipp-Punkt ein Ring
    von 64 px, der 150 ms nachklingt. Überfahren nur unter `(hover: hover)`, ein Fokusrahmen von 2 px.
  - Ein Knopf-Baustein in drei Stufen. Haupt: Pille 48 px hoch, Schrift 13 px, Schnitt 400, Sperrung 0,16 em, Fläche
    rgba(10, 10, 24, 0.88), Rand 1 px rgba(255, 255, 255, 0.72); im Menü zweizeilig 64 px. Neben: gleiche Form,
    leiser Rand. Leise: nur Text mit 44 px Tippfläche. Gold bleibt der Führung und Noa.
  - Kapsel und Abstände nach der Tabelle oben; Glas wie das Rezept-Schild (Fläche rgba(8, 8, 16, 0.8), Rand 1 px
    rgba(232, 230, 240, 0.26)), ohne Unschärfe. «Dorf überspringen» und «Überspringen» in derselben Form.
  - Der Pfeil von «Neustart» dreht beim Tippen einmal in 450 ms.
  - Ein Tastenton, für «Weiter» eine Terz höher (animation B6); zählt erst nach einer Hörprobe am Poco.
  - Kein Haptik-Impuls an Knöpfen, solange die Vibration ungeprüft ist.
- **An der Vorschau:** (1) Knöpfe alt gegen neu als Film mit echtem Tippen ohne Fingerzeichen, auf Wüste und Vulkan.
  Empfehlung: neu. (2) Namen der vier Knöpfe einmal je Spielstand als Zeile über der Kapsel, 2,5 s: ja oder nein.
  Empfehlung: ja, weil Kreispfeil und Raster ausserhalb des Dorfs nie erklärt werden. (3) «Schliessen» der Übersicht:
  oben rechts wie heute, oder unten rechts am Ort der Kapsel (die Liste rückt dafür rund 60 px hoch). Empfehlung:
  unten, wenn die Sternkarte es verträgt.
- **Gelungen, wenn** man am Poco bei jedem Tipp auf einen Knopf einen Ring neben dem Daumen sieht, die vier Zeichen
  auf Sand und Lava auf Armlänge findet und nach dem Tippen kein Knopf hell hängen bleibt.
- **Hebt:** Oberfläche, Steuerung. **Abhängig von:** nichts; Voraussetzung für P6b und P7.

**P6b «Gelöst» als Glaskarte**
- **Ziel:** Der Lohn jedes Levels steht als ruhige Karte in Daumennähe, und der Abschluss einer Welt sieht grösser
  aus als ein Level.
- **Befunde:** oberflaeche G1, G2, U-E3; animation B5; spielfluss Z8; welle-1 oberflaeche «zur 8» 1, Neu 3 und 5;
  welle-1 licht «zur 8» 5; welle-1 steuerung Neu 2; kritik art-director P4 (Stufen).
- **Gebaut wird:**
  - Glaskarte am Ort des Bands: 361 px breit, Unterkante 80 px, Radius 16 px, Glas wie in P6a, kein Hof. Zeile 1:
    links die Meldung (15 px, Schnitt 400, 0,16 em), rechts die Drehungen (Zahl 20 px mit Tabellenziffern, Einheit
    11 px) und dahinter klein die Zeit (13 px). Zeile 2: «Weiter» als Hauptknopf über die ganze Breite, 329 × 48 px.
    Zusammen rund 110 px; eine neue Bestmarke bekommt eine eigene Zeile in 11 px dazwischen.
  - Auftritt: Die Karte steigt 12 px in 420 ms (cubic-bezier(0.16, 1, 0.3, 1)), die Zahlen 120 ms später, nur die
    Drehungen zählen in 300 ms hoch. «Weiter» greift ab dem ersten Bild. Der Abgang bleibt bei 0,25 s. Ein leiser
    Glockenton, wenn die Karte steht (Hörprobe). Die Zeitleiste des Lösungsmoments gilt unverändert.
  - Ein Tipp aufs gelöste Brett lässt zum hellen Ring aus Welle 1 «Weiter» einmal aufleuchten (300 ms).
  - Stufe «Welt geschafft»: dieselbe Karte mit zwei Zeilen darüber, dem Kleinen Wagen als Leiste (24 px hoch, der
    Stern der Welt blitzt auf und verbindet sich) und dem Satz der Welt in eigener Zeile (16 px, Schnitt 300,
    0,24 em). Aufbau in Schlägen: Satz bei 0 ms, Linie von 120 px bei 180 ms, Wagen bei 320 ms, Knopf bei 700 ms; ein
    Tipp beendet den Aufbau sofort. Rund 166 px hoch; die Oberkante liegt gerechnet 3 bis 12 px unter der vorderen
    Brettkante. Der Stern blitzt hier oder in der Reise, nicht an beiden Stellen.
  - Im Dorf steht in Zeile 1 ein Satz in normaler Schreibung (15 px), ohne Zeit und Drehungen; die Sätze kommen von
    der Textseite. Nach Übung 4 wie heute «Das Dorf leuchtet» mit «In den Bergwald».
  - Mit «weniger Bewegung» steht alles sofort.
- **An der Vorschau:** (1) Karte alt gegen neu auf Meer, Wüste, Vulkan und Planeten. Empfehlung: neu. (2) Die Zeit:
  klein hinter den Drehungen, nur bei neuer Bestzeit, oder gleich gross wie heute. Empfehlung: klein, weil die
  Drehungen der Massstab sind und die Zeit Hast schafft (Bewertung vom 17.12., Punkt 3). (3) Abschluss einer Welt: mit
  Wagen (166 px) oder nur Satz und Linie (rund 140 px); dazu als Versuch, dass die Kamera ab dem Akkord in 900 ms um 3
  Prozent zurückweicht (nicht in Welten mit Halt vor dem Land). Empfehlung: mit Wagen; die Kamera nur, wenn sie am
  Poco nicht pumpt.
- **Gelungen, wenn** auf Meer und Wüste kein dunkler Fleck mehr unter dem Brett liegt, kein Strahl durch die Schrift
  läuft, der Daumen «Weiter» ohne Hinsehen trifft und man beim Abschluss einer Welt ohne zu lesen sieht, dass mehr
  geschafft ist als ein Level.
- **Hebt:** Oberfläche (grösster Einzelposten), Animation, im Dorf den Spielfluss. **Abhängig von:** P6a; Entscheid 6
  und die Textseite für das Dorf (bis zur Wahl bleibt dort die heutige Meldung).

**P7 Einstieg: Noas Lampe, Angebot, kein leeres Bild** (P7a und der Prolog aus P7b)
- **Ziel:** Die erste wirksame Handlung liegt in der ersten halben Minute, und zwischen Angebot und erster Übung steht
  nie ein leeres Bild.
- **Befunde:** spielfluss Z1, Z4; oberflaeche G9, G4 (Einstieg ins Level), G3 (Angebot); welle-1 spielfluss «zur 8» 1;
  welle-1 oberflaeche «zur 8» 5; kritik art-director (Vorgehen), kritik nutzer P7.
- **Gebaut wird:**
  - Das erste wirksame Tippen knipst Noas Lampe an. In der Einstellung mit Noa steht statt «Tippen zum Weitergehen»
    der Hinweis von der Textseite; jeder Tipp irgendwo zählt; die Lampe glimmt im Takt von 1,2 s. Auf den Tipp folgen
    der Klick, der Strahl in 0,5 s und die Fahrt hinauf (die Akte «lamp» und «reach» gibt es).
  - Länge des Prologs nach Entscheid 3. «Überspringen» bleibt.
  - Angebot: «Mit Noa üben» als Knopf über die ganze Breite (361 × 48 px, Unterkante 24 px über dem sicheren Rand),
    16 px darüber «Gleich in den Wald» als leise Zeile (13 px, Tippfläche 44 px). Die Reihenfolge folgt dem Menü, wo
    der Hauptknopf zuunterst liegt. Neuer Satz nach Entscheid 4.
  - Der Himmel des Dorfs lädt vor, sobald das Angebot steht (für neue Spieler statt des Bergwalds). Nach «Üben»
    bleibt die Bühne stehen, bis er da ist, dann blendet sie über (0,8 oder 1,6 s: Wert an der Vorschau). Die Grenze
    der Warteschleife von 8 s wächst nach einer Messung am Poco; das Dorf belegt rund 300 MB Grafikspeicher.
  - Einstieg ins Dorf: Der Satz wartet wie heute auf ein Tippen, schliesst aber beim Beginn des Falls in 300 ms; die
    Kopfzeile kommt am Ende des Falls 10 px von oben in 560 ms, das Band 200 ms später. Kein Titel steht zweimal,
    kein Satz liegt als Schatten über dem Brett (heute bei 74,1 s).
- **An der Vorschau:** Film `einstieg-hoch` alt gegen neu. (1) «Mit Noa üben» in Gold oder als heller Hauptknopf.
  Empfehlung: Gold, weil der Knopf in die Führung führt und Gold laut Farbordnung Noa gehört. (2) Dauer der
  Überblendung.
- **Gelungen, wenn** im Skript am Handy (heute 79 s und elf Tipps bis zur ersten Drehung) die Lampe nach höchstens 25 s
  brennt, die erste Drehung mit vier Einstellungen nach höchstens 61 s und neun Tipps fällt (mit P5 unter 60 s und
  acht Tipps; aus dem Film gerechnet) und zwischen Angebot und Übung 1 kein Bild länger als 0,6 s ohne Inhalt steht.
  Die Wartezeit nach «Üben» ist am Poco gemessen.
- **Hebt:** Spielfluss (grösster Einzelposten), Oberfläche. **Abhängig von:** Textseite mit Entscheid 3 und 4; P6a.
  Die Ladestelle ist empfindlich: `geschichte-probe` mit Zeitmessung läuft beim Reviewer.

**P5 Dorf: zeigen statt erklären**
- **Ziel:** Jede Übung beginnt mit einem Tippen, das gelingt, und der Lohn jedes Schritts steht im Licht.
- **Befunde:** spielfluss Z2, Z3, Z9 (nur die Hand), Z10, Z11 (Rest im Dorf), U-E1, U-E3; animation B9; oberflaeche G8
  (Hand); welle-1 spielfluss «zur 8» 2 und 3, Neu 3, 4 und 5; welle-1 steuerung Neu 5; welle-1 elemente «zur 8» 3;
  kritik nutzer P5.
- **Gebaut wird, in dieser Folge:**
  1. Hand am Handy auf 80 Prozent (von rund 55 auf 44 px Breite), Auftritt 250 ms mit 10 px Anflug, Abgang 160 ms.
     Zeichnung, Kontur und Faltenstriche bleiben. Zuerst, weil die Manschette in Übung 4 heute rund 20 px über dem
     Kristall endet und der zweite Kegel sonst an sie stösst.
  2. Zweiter Lichtkegel auf dem Ziel: Halbmesser 0,6 Felder (26 px; der erste hat 0,78, also 34 px), matter, ohne
     Aufwachsen, ohne Hand. Beide Kegel bleiben während der 0,6 s des Wechsels stehen. Antippbar bleibt nur das
     Element des Schritts; ein Tipp auf das beleuchtete Ziel weigert sich nicht, die Hand zeigt sofort wieder vor.
  3. Ablauf nach der Textseite: zwölf statt sechzehn Schritte, nur zwei mit «Weiter», jede Übung beginnt mit einer
     Handlung. Die Sperre bleibt in allen Schritten.
  4. Übung 4: Das Rezept bleibt stehen, bis der Kristall erfüllt ist (das Schild ist rund 190 px breit, liegt unter
     dem Kristall und verdeckt nichts Antippbares). Eine fehlende Zutat ist ein hohler Ring, der in 1,6 s pulst, eine
     angekommene ein voller Punkt; der Zustand folgt dem sichtbaren Ankommen. Kommt Rot an, füllt sich der Punkt in
     0,2 s, «= Gelb» pulst einmal auf 115 Prozent in 0,4 s, der Kristall flammt mit `flash` 0,6 auf, getragen vom Hof.
     Seit der Nacharbeit zeigt der halb erfüllte Mischkristall die angekommene Farbe; ob der Wechsel von Grün zu Gelb
     im Dorf damit schon trägt, zeigt erst der neue «Vorher»-Film (ungesehen).
  5. Langes Drücken nach Entscheid 8. In beiden Varianten antwortet die Führung auf ein Tippen vorwärts sofort: Die
     Hand zeigt die Haltegeste, der Füllring füllt sich einmal, «Drücke lang» leuchtet 0,4 s golden. Kein Tadel, kein
     Ton.
  6. Band: zwischen zwei Schritten höchstens 0,25 s ohne Satz (heute rund 0,7 s leer); der Punkt des Schritts füllt
     sich mit einer Grössenfeder auf 120 Prozent in 200 ms.
  7. Hinweise nebenbei nach Entscheid 5.
  8. Einzeln schaltbar: Das Drehteil nickt im Takt der Hand 10 Grad und federt in 300 ms zurück; während der
     Weigerung des festen Spiegels nimmt der Kegel seinen Schein 0,5 s zurück; der Strichring der drehbaren Steine
     bleibt unter der Abdunkelung auf Stufe 1,4, damit die neuen Steine im Dorf zu sehen sind (Annahme: geht im
     Brett, die Abdunkelung von 0,52 selbst bleibt).
- **An der Vorschau:** Filme `uebung-1` bis `uebung-4-hoch` alt gegen neu, mit echtem langem Drücken. (1) Zweiter Kegel:
  ja oder nein, geprüft in Übung 3 und 4, wo die Kegel zwei Felder auseinander liegen. Empfehlung: ja. (2) Nicken des
  Drehteils: ja oder nein. Empfehlung: ja, wenn es am Poco nicht wie eine geschehene Drehung wirkt. (3) Strichring
  im Dunkeln: ja oder nein.
- **Gelungen, wenn** in jedem der vier Filme der erste Tipp aufs Brett etwas bewirkt, man in Übung 4 an Kristall und
  Schild sieht, wann Rot dazukommt, das lange Drücken in Übung 1 einmal ausgeführt ist und das Skript höchstens 24
  Tipps braucht, davon 8 nur «Weiter» (heute 28 und 12; gerechnet). Abnahmebedingung nach Entscheid 9: der Test mit
  einer Person, die Prisma nicht kennt.
- **Hebt:** Spielfluss, dazu Animation (Hand) und Spielsteine (Lohn im Licht). **Abhängig von:** Textseite mit
  Entscheid 2, Entscheide 5 und 8, Aufnahme mit Haltezeit, P6b (Tafel im Dorf).

**P6c Kopfzeile fürs Handy** (aus P6 und P9)
- **Ziel:** Der Titel bricht nie um, die Kopfzeile liegt ohne Fleck auf hellen Welten, und sie antwortet auf jeden
  Treffer, während der Finger das Brett deckt.
- **Befunde:** oberflaeche G2 (Schleier), G5 (erster Schritt), G6; spielfluss Z5; licht L9 (Wolke hinter dem Titel);
  welle-1 oberflaeche «zur 8» 4; welle-1 licht «zur 8» 5; kritik nutzer P6.
- **Gebaut wird:**
  - Zweistufig: die Welt als Kicker (11 px, 0,3 em, 86 Prozent Deckkraft), darunter der Name des Levels als Titel
    (16 px, 0,24 em; gerechnet bis rund 26 Zeichen auf 361 px), darunter die Zeile der Ziele (11 px). Zusammen rund
    63 px ab 24 px von oben.
  - Schleier vom oberen Rand statt Hof: 120 px hoch, von rgba(3, 3, 8, 0.58) über 0.30 bei der Hälfte auf 0. Das
    Brett beginnt bei rund 255 px.
  - Zeile der Ziele nach Entscheid 7. Mit Rauten: hinter dem Wort «Ziele» je Kristall eine neutrale Raute von 9 px,
    leer als Umriss von 1,5 px, getroffen gefüllt; sie füllen sich von links und wachsen beim Treffer in 420 ms auf
    das Anderthalbfache. Für Bildschirmleser bleibt «Ziele 0 / 3».
  - Im Dorf: Kicker «Im Dorf · Übung 2 von 4», Titel der Übung, Zeile der Ziele; kein Grad, weil die Übungen keinen
    eigenen haben. Damit steht oben eine Punktreihe weniger.
- **An der Vorschau:** Bilder vorher gegen nachher auf Meer, Wüste, Bergwald und im Dorf, dazu je ein englisches Bild
  mit dem längsten Titel. (1) Kopfzeile nach Entscheid 7. (2) Kicker in Schnitt 300 oder 400 auf hellen Welten.
  Empfehlung: 400 nur, wenn 300 am Poco bei Tageslicht nicht trägt.
- **Gelungen, wenn** kein Titel in zwei Zeilen steht (Prüfung über alle Titel beider Sprachen), auf Wüste und Meer
  kein grauer Fleck hinter der Kopfzeile liegt und sich beim Treffer oben etwas bewegt.
- **Hebt:** Oberfläche (von rund 7,5 auf 8), Licht (helle Welten ohne Wolke). **Abhängig von:** Entscheid 7; Titel der
  Übungen von der Textseite.

### Welle 3: was den übrigen Noten zur 8 fehlt

| Folge | Paket | Warum an dieser Stelle |
|---|---|---|
| 1 | P9a Kamera und Finger | der grösste sichtbare Rest der Steuerung am Handy; macht die Kamera als Schritt im Dorf erst möglich |
| 2 | P7c Vom Dorf in den Bergwald | bringt den Spielfluss von rund 7,5 auf 8; braucht das neue Dorf aus P5 |
| 3 | P10 Nachlese zu Welle 1 | sammelt die Reste der Neubenotung, ohne die Spielsteine und Animation stehen bleiben; hängt an nichts |
| 4 | P8 Töne: Stoffklang und Wechsel | hebt die Animation nur, wenn die Hörprobe am Handy trägt; darum nach allem Sichtbaren |
| 5 | P7b Startbildschirm und Marke | hebt den ersten Eindruck, verlängert aber den Start; das App-Zeichen muss vor dem Play Store stehen |
| 6 | P9b Reise und Schrift, Rest | kleine Eingriffe in abgenommene Abläufe mit dem geringsten Gewinn |

Gegenüber dem 21.12. ist P9 geteilt (die Kamera nach vorn, der Rest ans Ende), der Übergang in den Bergwald ist ein
eigenes Paket, und P10 ist neu. Die Schriftleiter als eigenes Paket entfällt: Ihre sichtbaren Teile stehen in P6b,
P6c und P9b, die Variablen entstehen dort, wo eine Datei ohnehin angefasst wird.

**P9a Kamera und Finger**
- **Ziel:** Wer das Brett verdreht, findet mit einem Tipp zurück, und der Finger bekommt schon beim Aufsetzen eine
  Antwort neben der Kuppe.
- **Befunde:** steuerung E6, E1 (Rest); spielfluss Z10; welle-1 steuerung «zur 8» 2 (Form), 3 und 4, Neu 3.
- **Gebaut wird:**
  - Knopf «Sicht zurück» (44 px, Glas) links der Kapsel, nur solange die Sicht mehr als 8 Grad verdreht ist; er
    fliegt in 0,8 s zur Standardsicht (den Rückflug gibt es).
  - Weiche Raste von 12 bis 15 Grad um die Vierteldrehungen, Schwung mit Zeitkonstante 0,18 s. Die Drehung bleibt
    frei.
  - Beim Aufsetzen ein feiner Ring knapp ausserhalb der Kuppe (0,65 Einheiten, rund 28 px, 40 Prozent hell), der
    beim Loslassen in den auslaufenden Ring übergeht und beim Ziehen in 120 ms erlischt.
  - Als Variante eine eigene Form für «Nein»: zwei kurze Ringe statt einem, weil Ja und Nein sich heute nur in der
    Farbe unterscheiden.
  - Wählt der Nutzer später die Kamera als Schritt (Entscheid 5), kommt er hier dazu: Schritt 1 der Übung 2,
    geschafft ab 20 Grad Drehung.
- **An der Vorschau:** Film `bedienung-hoch` alt gegen neu. (1) Raste und Schwung: ja oder nein. Empfehlung: ja. (2)
  Ring beim Aufsetzen: ja oder nein. Empfehlung: ja. (3) Form des «Nein». (4) Lage von «Sicht zurück» im Dorf.
- **Gelungen, wenn** nach einem Wischen am Poco immer ein Knopf zurück sichtbar ist und man beim Aufsetzen des
  Daumens einen Ring neben der Kuppe sieht.
- **Hebt:** Steuerung. **Abhängig von:** P6a (Kapsel).

**P7c Vom Dorf in den Bergwald**
- **Ziel:** Die Übergabe des Lichts an die Glühwürmchen ist zu sehen, kostet einen Tipp statt zwei, und der Bergwald
  beginnt nicht stumm.
- **Befunde:** spielfluss Z6, Z5 (Schwarm), Z7 (nur der Satz), U-E3 (Merker); steuerung U-G2; welle-1 spielfluss «zur
  8» 4 und 5.
- **Gebaut wird:**
  - Nach jeder gelösten Übung bleiben rund zwölf Glühwürmchen über den Beeten sitzen, als Schmuck und nicht als
    Zähler; sie glimmen so langsam, dass die Ruhe-Bildrate bleibt.
  - Nach «In den Bergwald» sammeln sie sich in 1,2 s über den Kristallen, der Lichtpunkt steigt mit der Kamera auf
    (Hebung 1,8 s wie heute). Der Satz des Dorfendes steht ohne «Tippen», solange Aufstieg und Laden dauern, und
    geht in den Untertitel des Bergwalds über, der wie heute auf ein Tippen wartet. Bei «Dorf überspringen» steigt
    der Schwarm vom Brettrand auf.
  - Nach Entscheid 10: je ein Satz im Band in den ersten zwei Leveln des Bergwalds in «Leicht», ohne Sperre, Kegel
    und Punkte, weg mit der ersten Drehung. Wer das Dorf überspringt oder Übung 1 ohne langes Drücken löst, bekommt
    den Satz zu Tippen und langem Drücken. Das braucht einen Modus des Bands ausserhalb der Führung.
- **An der Vorschau:** Film `uebung-4-hoch` ab «In den Bergwald», alt gegen neu; die Sätze von der Textseite.
- **Gelungen, wenn** der Übergang einen Tipp und bei geladenem Himmel höchstens 11 s braucht (heute 14,8 s, zwei Tipps,
  davon 3,3 s nur ein Satz vor fast leerem Himmel).
- **Hebt:** Spielfluss. **Abhängig von:** P5, Textseite, Entscheid 10.

**P10 Nachlese zu Welle 1**
- **Ziel:** Die Reste, die in den Neubenotungen unter «zur 8 fehlt» standen und in der Nacharbeit nicht beauftragt
  waren, einzeln zeigen und wählen lassen.
- **Befunde:** welle-1 elemente E2, U3, «zur 8» 1, 4 und 5; welle-1 licht U-E3, «zur 8» 1 (Funken); welle-1 animation
  Neu 1, 2 und 4, «zur 8» 4 und 5; `STAND.md`, «Bekannte Reste».
- **Gebaut wird**, jeder Punkt hinter einem eigenen Namen wie bei `?nach=`:

  | Punkt | Wert |
  |---|---|
  | feine Teile auf Mindestgrösse | Kardanringe Rohrstärke 0,02; Filterring als geschlossenes Band 0,02; Pfeil des Kombinators 1,5-fach; Füsse des Spiegels 0,03. Die Formen bleiben |
  | Spiegel von der Kante | matter Knauf mit Radius 0,04 an beiden Enden der Schiene; nur als Vergleich, weil der Nutzer die Schiene «schmal» und ruhig gewählt hat |
  | Spiegelglas mit dem Himmel der Welt | Zenitfarbe von 20 auf rund 30 Prozent, unter der Grenze 0,45 |
  | Fächer im Prisma | Wert an der Vorschau; in Welle 1 vorgesehen, im Bild nicht angekommen |
  | Funken des Treffers auf hellem Grund | 1,5-mal so gross |
  | Startpuls auf hellem Grund | nur der Strichring auf Stufe 1,8, ohne Füllung des Tellers |
  | Wechsel ohne leeres Brett | die erste Lampe des neuen Bretts beginnt 60 ms vor dem Ende des Abbaus |
  | Loch vor der Welle auf hellem Grund | Einatmen dort auf 50 statt 70 Prozent |
  | Welle des Steinbretts | Nachglühen der Rasterlinien von rund 0,4 auf 1,2 s; die Form «Kreis» bleibt |

- **An der Vorschau:** eine Seite wie bei der Nacharbeit, je Punkt vorher gegen nachher am Handy; der Nutzer wählt je
  Punkt.
- **Gelungen, wenn** die Spiegel in Übung 1 und am Meer von der Kante als Körper zu lesen sind und der Levelwechsel
  auf Sand ohne leeres Bild und ohne milchige Teller beginnt.
- **Hebt:** Spielsteine, Animation; sichert Licht. **Abhängig von:** Entscheid 12; sonst nichts, das Paket kann
  jederzeit laufen.

**P8 Töne: Stoffklang und Wechsel**
- **Ziel:** Die Lichtwelle jeder Welt klingt nach ihrem Stoff, und der Levelwechsel ist nicht mehr stumm.
- **Befunde:** animation B6 (Stufe 1), B4 (Ton); welle-1 animation B4 und B6; kritik art-director P8.
- **Gebaut wird:** je Welt und im Dorf ein Stoffklang, der mit dem Akkord startet und dem Ring folgt (1,2 bis 2 s,
  Anteile über 400 Hz, weil der Lautsprecher des Handys darunter kaum etwas wiedergibt); Ticks je Gruppe im Aufbau,
  drei absteigende Töne im Abbau. Zuerst erzeugt; trägt ein Klang nach zwei Hörproben nicht, fällt er weg oder wird
  ein kurzes aufgenommenes Geräusch (unter 30 Kilobyte). Kein Klangbett.
- **An der Vorschau:** Hörprobe am Poco je Welt über einen Schalter; je Klang nehmen oder weglassen.
- **Gelungen, wenn** der Nutzer jeden behaltenen Klang am Poco gehört und gewählt hat. Ohne Hörprobe zählt das Paket
  nicht.
- **Hebt:** Animation. **Abhängig von:** Hörprobe aus V2.

**P7b Startbildschirm und Marke**
- **Ziel:** Die ersten Sekunden zeigen Noas Dorf und die Sterne statt eines leeren dunklen Bilds, und die Marke hat
  ein Gesicht.
- **Befunde:** PLAN 1.3 (gewählt am 01.11.2026); spielfluss U-E2; oberflaeche U-E1, U-E2, G7, G4 (Start ins Menü);
  animation B8.
- **Gebaut wird:** der Startbildschirm «Sternbild über Noas Dorf» nach PLAN 1.3. Himmel, Bergketten und das Licht des
  Dorfs stehen ab dem ersten Bild; ein Tipp gilt ab 2,6 s, wer wartet, sieht die ganze Enthüllung bis rund 5,8 s. Der
  Kopf des Menüs blendet erst ein, wenn der Start unter 10 Prozent Deckkraft ist, damit nie zwei Schriftzüge stehen.
  Marke: der Schriftzug als Sternbild klein im Kopf des Menüs; das App-Zeichen in der Liniensprache des Spiels (flach,
  Linien 1,5 px, weisser Strahl und drei Linien in #ff5a50, #6eff8c, #6e96ff) in drei Varianten.
- **An der Vorschau:** Film des Starts alt gegen neu am Handy; drei App-Zeichen. Ob der Schriftzug als Sternbild bei
  393 Breite trägt, zeigt erst diese Vorschau (der Prototyp ist hier ungesehen).
- **Gelungen, wenn** ab dem ersten Bild etwas zu sehen ist, zwischen Start und Menü nie zwei Titel stehen und ein
  Wiederkehrer nicht später tippen kann als heute (bereit bei 4,3 s im Film).
- **Hebt:** Oberfläche, erster Eindruck im Spielfluss. **Abhängig von:** Entscheid 11.

**P9b Reise und Schrift, Rest**
- **Ziel:** Die Reise landet mit einem Akzent, und kein Text liegt mehr auf einem grauen Oval.
- **Befunde:** animation B11; oberflaeche G2 (Reise), G5 (Kicker), G8 (Scheiben); licht L9.
- **Gebaut wird:** Text und Punkte der Reise blenden in 400 ms aus, sobald getippt wird. Der Stern verblasst später (85
  bis 100 Prozent des Falls), das Brett glüht unter ihm 300 ms auf, dazu sein Glockenton eine Oktave tiefer; nur der
  erste Aufbau der Welt wächst von der Mitte. Die Reise wird nicht länger. Hinter dem Text der Reise liegt statt des
  Ovals ein gleichmässiger Schleier rgba(3, 3, 8, 0.22) über dem ganzen Himmel, 600 ms ein und aus; Kicker 11 px,
  0,3 em, 86 Prozent. Scheiben der Leiste als Glas. Vignette auf den Tagwelten zurückgenommen (Wert an der Vorschau).
- **An der Vorschau:** Film `reise-hoch` alt gegen neu; Vignette je Tagwelt. Empfehlung: neu, sofern der Nutzer den
  abgenommenen Fall des Lichts darin wiedererkennt.
- **Gelungen, wenn** am Handy kein Oval im Tageshimmel steht, der Abstieg ohne Schrift läuft und die Landung einen
  sichtbaren Schlusspunkt hat.
- **Hebt:** Animation, Oberfläche, Licht (Vignette). **Abhängig von:** nichts.

### Welle 3: Zuschnitt nach der Neubenotung vom 28.12.2026

Gilt vor den Paketbeschreibungen oben, wo beide sich widersprechen; was hier nicht steht, gilt wie oben. Grundlage: die
Gutachten unter `gutachten/nacharbeit-2/` am Stand 08814e8 (Aufnahmen `uebergabe/neu3/`).

| Blickwinkel | 26.12. | 28.12. | Was die Note hält | Nach Welle 3 erwartet |
|---|---|---|---|---|
| Spielsteine | 7 | 7 (oberer Rand) | lesbar, nicht begehrenswert; der Filter ist auf hellem Grund jetzt ein deckender Stein in fast der Farbe des Kristalls | 7,5; die 8 braucht das zurückgestellte Paket «Kristall und Glas» |
| Licht und Strahlen | 8 | 8 (knapp) | Rot und Blau auf Sand ohne heissen Kern, Weiss dort schmal | 8, gesichert |
| Animation | 7,5 | 7,5 (oberer Rand) | Start ins Menü mit zwei Schriftzügen, Reste im Brett auf Sand, Weg aus dem Dorf, Landung der Reise | 8 im Bild; der Ton bleibt ungehört |
| Spielfluss | 7 | 7 (obere Kante) | 15,5 s und zwei Tipps aus dem Dorf, Bergwald ohne ein Wort, nichts für alle, die das Dorf nicht spielen | 7,5; die 8 braucht den zurückgestellten Test mit einer fremden Person |
| Steuerung | 7,5 | 7,5 (sicher) | Kamera ohne Weg zurück, keine Antwort beim Aufsetzen neben der Kuppe | 8, knapp; sicher erst mit Hörprobe |
| Oberfläche | 7,5 | 7,5 (oberer Rand) | Start ohne Marke, Oval der Reise, Sternkarte des Menüs, Kopfzeile am Vulkan | 8 |

Verschlechtert hat die Nacharbeit nichts. Neu aufgerissen sind drei kleine Dinge, die unten eingeplant sind: Der
echte Füllring ist im Dorf grau (er liegt unter der Abdunklung), das Rot von «steht fest» steht im Dorf jetzt auch für
«jetzt nicht», und der Filter ist auf Sand vom Kristall gleicher Farbe schwer zu trennen.

**Sieben Pakete.** Gegenüber oben sind die Funde der Neubenotung in die Pakete eingearbeitet, und die Funde zur
Oberfläche, die in kein Paket passten, bilden das neue P11. Jede sichtbare Änderung liegt wieder hinter einem Namen in
der Adresse (`?w3=<liste>`), alt bleibt Standard, der Nutzer wählt an einer Vorschauseite. Eindeutige Fehler ohne
Schalter.

| Folge | Paket | Neu dazu (aus den Gutachten vom 28.12.) | Hebt |
|---|---|---|---|
| 1 | **P9a Kamera und Finger** | echter Füllring im Dorf über der Abdunklung und mit demselben Anfang wie der vorgezeigte; Ring beim Aufsetzen und Füllring als ein Zeichen; «jetzt nicht» im Dorf ohne Rot gegen «steht fest» mit Rot und Welle (Frage an der Vorschau), volles «Nein» auch in Übung 1, Schritt 2; rote Welle endet am Brettrand; Lage von «Sicht zurück» neben «Dorf überspringen» bei 360 pt Breite; «Weiter» auf der Karte ruft so deutlich wie im Band | Steuerung, Spielfluss |
| 2 | **P7c Vom Dorf in den Bergwald, mit Nachlese im Dorf** | die gewählten Sätze `fuehrung.wald.1` und `.2` und der neue Satz am Dorfende (Textwahl vom 23.12.); für alle, die das Dorf nicht spielen, als Vorschlag ohne Satz: Die Hand zeigt im ersten Level einmal Tippen und langes Drücken (der Nutzer hat «kein Satz zur Geste» gewählt, die Gutachten sehen hier die grösste Lücke: an der Vorschau entscheiden); Anflug der tippenden Hand (springt heute in einem Bild ins Bild); kein Wort allein auf der dritten Zeile des Bands neben «Weiter»; Rezept in Übung 4 von Schritt 1 bis «Weiter» durchgehend; Satzwechsel erst nach dem Wackeln; Einstiegssatz und Abschied im Dorf lesbar vor hellen Bergen; «TIPPEN» beim Abschied blendet aus | Spielfluss, Animation |
| 3 | **P10 Nachlese Brett und Licht** | heisser Kern für Rot und Blau auf Sand; Weiss und Gelb auf Sand so breit wie die Farben; Filter auf hellem Grund mit etwas Durchsicht und Glanzpunkt, Filterring als Band (trennt ihn vom Kristall); roter Rand des festen Spiegels im Kegel kräftiger; Welle der Planeten und Sterne aus eigenem Stoff als Variante neben dem längeren Nachglühen | Spielsteine, Licht, Animation |
| 4 | **P7b Start und Marke** | Antwort auf den Tipp im selben Bild; kein Text über Text vom Menü in den Prolog | Oberfläche, Animation, Spielfluss |
| 5 | **P9b Reise und Schrift** | wie oben; der dunkle Fleck hinter dem Satz gilt auch für den Einstiegssatz im Dorf (dieselbe Regel, mit P7c abstimmen) | Oberfläche, Animation, Licht |
| 6 | **P11 Nachlese Oberfläche** (neu) | Sternkarte des Menüs wie die der Übersicht (Ring frei von der Zahl, Schrift 10 px); Kopfzeile am Vulkan (Ader durch «ZIELE») und bei den Planeten (Planet hinter dem Titel) über einen Eingriff am Hintergrund; Abschluss einer Welt gestaffelt (Zahlen, Wagen, Stern nacheinander), Hof des Sterns frei vom Satz, Pille «Neue Bestzeit» ohne Rahmen und mit eigenem Auftritt, bei 360 × 640 keine verdeckte Brettreihe; Sprachliste deckend und am Rand von 16 pt, «Datenschutz» leiser; abgeblendete Kapsel unter der Karte; zwei Kopfzeilen beim Öffnen der Übersicht (0,1 s) und leerer Himmel beim Schliessen (0,3 s); Grundlinie «POLARSTERN»/«STERNE» | Oberfläche, Animation |
| 7 | **P8 Töne** | wie oben; zählt nur mit Hörprobe des Nutzers am Poco (über die Bereitstellung auf dem Handy und den Schalter) | Animation, Steuerung |

**Parallel baubar** (Dateibesitz): P9a (Eingabe, Kamera, `feld.js`), P10 (`elemente.js`, `strahlen.js`, Brett), P7b
(Start, Menükopf) und P11 (Stile der Oberfläche, Menü, Übersicht, Abschluss) nebeneinander; P7c (Führung, Band,
Geschichte) und P9b (Reise, Schleier) danach bzw. versetzt, weil sie dieselbe Regel für Text vor hellem Himmel
anfassen und P7c die Hand aus P9a braucht; P8 zuletzt.

**Entscheide.** 10 ist an der Textseite gefallen (zwei Sätze im Bergwald, kein Satz zur Geste). 11 (Startbild gegen
Prolog) und 12 (Nachlese) brauchen keine Antwort vorab: Beides wird gebaut und an der Vorschau gewählt. 5 (Kamera als
eigener Schritt im Dorf) wird mit «Sicht zurück» als Variante gezeigt.

**Was Welle 3 nicht erreicht** (einmal genannt, nicht eingeplant): Die Spielsteine bleiben ohne das Paket «Kristall
und Glas» bei höchstens 7,5, der Spielfluss ohne Test mit einer fremden Person ebenso. Beides hat der Nutzer am
26.12. zurückgestellt. Steuerung und Animation hängen für eine sichere 8 an der Hörprobe am Gerät; die Haptik bleibt
ungeprüft.

**Lücken der Neubenotung:** kein echtes Gerät, kein Ton; nicht gefilmt sind «Überspringen» im Prolog, «Dorf
überspringen», das Wischen der Übersicht von freier Fläche, Abschluss von Planeten und Sternen, Finale und Epilog in
Bewegung, Filter in Blau, Cyan, Magenta und Gelb auf Sand.

## Was offen bleibt, wenn alle drei Wellen gebaut sind

Erwartung als Schätzung. Nach der Nacharbeit ist nicht neu benotet; die Werte in Klammern sind angenommen.

| Blickwinkel | 23.12. | nach Welle 2 | nach Welle 3 | Was dann noch fehlt |
|---|---|---|---|---|
| Spielsteine | 6,5 (mit Nacharbeit rund 7) | 7 | 7,5 | Filter und Kombinator behalten auf Wunsch des Nutzers die alte Form; die zweite Stufe des Kristalls ist nicht geplant; das Weltlicht ist an Meer und Wüste kaum zu sehen |
| Licht und Strahlen | 7,5 (rund 8) | 8 | 8 | der ruhende Strahl steht still (zurückgestellt); das Urteil «auf Sand» ist am Poco bei Tageslicht nicht bestätigt |
| Animation | 7 (rund 7,5) | 7,5 | 8, wenn die Töne tragen, sonst 7,5 | Ton ungehört; das Überschwingen ist am Handy nicht zu sehen und bleibt so |
| Spielfluss | 6 | 7,5 | 8 mit der Brücke aus P7c und bestandenem Test mit einer fremden Person, sonst 7,5 | Hilfe beim Feststecken; alle Zeiten stammen von einem Skript, das sofort tippt |
| Steuerung | 7 | 7,5 | 7,5; die 8 erst mit geprüfter Haptik und gehörten Tönen | Haptik ohne Gerät; kein «Rückgängig» |
| Oberfläche | 6,5 | 7,5 bis 8 | 8 | Englisch und kleine Handys (360 × 640) sind ungeprüft; Menü und Übersicht behalten ihre Form |

Unter 8 bleiben voraussichtlich zwei Noten, eine dritte ist unsicher:
- **Spielsteine** (rund 7,5). Welle 2 und 3 fassen die Steine nur in P10 und im Dorf an. Zur 8 fehlt nach dem
  Gutachten, dass die Steine begehrenswert sind und nicht nur lesbar. Die zwei Wege dorthin sind verworfen (Laterne,
  Kugel) oder nur als Reserve vorgesehen (zweite Stufe des Kristalls mit eigener Umgebung). Will der Nutzer hier die 8,
  braucht es ein eigenes Paket für Kristall und Spiegelglas.
- **Steuerung** (rund 7,5). Der Gutachter wertet Haptik und Töne mit null und sieht einen halben Punkt, wenn beide am
  Gerät halten. Die Haptik ist gebaut, aber ohne Gerät (`haptik.geraet` ist leer); sie bleibt nach dem Entscheid vom
  22.12. ungeprüft, bis die Bauumgebung für Android steht.
- **Animation** (7,5 oder 8). Der Ton war am 21.12. ein Hauptgrund für die 6 und ist bis heute ungehört.

Reste aus Welle 1 und wo sie liegen: Brett im Wechsel kurz leer, Startpuls milchig, grössere Funken, Lücke vor der
Welle, Fächer im Prisma, feine Teile: P10. Totes Tippen aufs gelöste Brett: Ring gebaut, «Weiter» leuchtet in P6b.
Töne ungehört: Hörprobe in V2. Hingenommen und in keinem Paket: heller Fleck im Spiegelbild neben einem festen
Spiegel, Sockel roter Kristalle als rotes Quadrat, Taste C mit der Linse.

## Zurückgestellt

- **Hilfe in den Welten** (Hilfe bei Zögern, Regel für die ersten Level, Glühwürmchen als Hinweis): eigenes Vorhaben
  mit eigenem Grilling, zusammen mit Bestmarke und Hinweis aus der Bewertung vom 17.12. Einen Befund vom Handy gibt es
  dagegen nur für einen kleinen Teil: Nach welle-1 spielfluss erreicht der Spielfluss die 8 nicht ohne je einen Satz im
  Band in den ersten zwei Leveln des Bergwalds. Ob dieser Teil herausgelöst wird, ist Entscheid 10; alles Übrige
  bleibt zurückgestellt.
- Knopf «Rückgängig», erzwungene Vierteldrehungen, freier letzter Schritt in Übung 4, Kantenlicht im Shader,
  Umgebungstextur je Welt, Verschieben des Bilds beim Lösen, Akzentfarbe je Welt, Lichtflocken im ruhenden Strahl.
- Neustart als «Zurückspulen»: eigener kleiner Strang nach P4.
- Tastatur und Gamepad auf dem Brett: PLAN 5.1.
- **Haptik prüfen und abstimmen:** Die Aufrufe sind gebaut, das Gerät fehlt. Zurückgestellt vom Nutzer (22.12.2026),
  bis die Bauumgebung für Android steht.
- **Desktop und Handy quer:** die Anordnung der neuen Flächen dort (einzeilige Glasleiste nach G1, Heben beim
  Schweben, Aufnahmen und Tests), bis der Nutzer den Desktop wieder dazunimmt.
- Zweite Stufe des Kristalls (eigene Umgebung mit drei Lichtleisten): weiter nur als Reserve.

Verworfen von den Prüfern und in keinem Paket: Hochzählen der Zeit, automatisches Weitergehen der Tafel, Puls auf dem
Strahl je Schritt, Flug des Schwarms zum Haus, farbige Rauten, Unschärfe hinter Glas, Schleier vom unteren Rand,
Klangbett je Welt, Zoom zur Fingermitte, Hand als Umrisslinie, wandernder Schriftzug vom Start ins Menü.

## Entscheide

### Entschieden vom Nutzer (21.12.2026)

1. **Umfang:** Gebaut wird Welle 1. Über Welle 2 und 3 entscheidet er danach.
2. **Kantenglättung:** Der Stand mit MSAA 4 auf `feature/kantenglaettung` ist verworfen («alles im aktuellen Branch
   kannst du verwerfen und ignorieren»). Welle 1 entsteht ohne Kantenglättung am Desktop. Folge für P1b: Fasen von 0,03
   können am Desktop flimmern; das zeigt die Vorschau, breitere Fasen sind die erste Abhilfe.
3. **Farbiger Saum:** darf als Versuch neben dem gewählten dunklen Saum gebaut werden (P2a, hinter einem Schalter).
4. **Lösungsmoment:** wird geschützt. Bis die Tafel steht, dreht ein Tippen nichts weg. Was danach gilt (weiterdrehen
   mit stehendem «Weiter», oder gesperrt bis «Weiter»), zeigt die Vorschau; Empfehlung: weiterdrehen erlaubt.

### Entschieden vom Nutzer (22. und 23.12.2026)

- **Welle 1:** die Wahl je Frage an der Vorschau und alle elf Punkte der Nacharbeit; Kopfschiene «schmal» (`STAND.md`).
- **Handy zuerst:** Das Spiel ist in erster Linie fürs Handy gedacht; vorerst keine Aufnahmen und keine Tests für den
  Desktop.
- **Vibration:** bleibt vorerst ungeprüft; die Bauumgebung für Android wird dafür jetzt nicht eingerichtet.

### Offen: Entscheide des Nutzers vor dem Bau

«Entscheid 1» bis «Entscheid 12» in den Paketen meint diese Liste. Die Entscheide 2 bis 4 fallen an der Textseite.

**Vor Welle 2**

| Nr. | Frage | Varianten | Empfehlung und Grund |
|---|---|---|---|
| 1 | Umfang und Reihenfolge von Welle 2 | (a) neuer Zuschnitt: V2, P6a, P6b, P7, P5, P6c. (b) wie am 21.12.: P5, P6, P7a; Prolog und Kopfzeile erst in Welle 3. (c) nur ein Teil, etwa nur die Oberfläche | (a). Der Prolog ist 48,9 von 79 s bis zur ersten Drehung; (b) holt davon höchstens 3,5 s |
| 2 | Sätze und Titel im Dorf | (a) wie heute. (b) nach den Prüfern: zwölf Schritte, zwei mit «Weiter», Titel «Erstes Licht», «Drei Farben», «Buntes Glas», «Zwei Lampen», ein Satz je Übung auf der Tafel. Je Satz einzeln wählbar | (b). Heute sind sechs von sechzehn Schritten Lesen, und das erste Antippen des Bretts ist ein «Nein» |
| 3 | Prolog kürzen | Lampen-Tipp in allen Varianten. (a) sechs Einstellungen. (b) fünf. (c) vier: Satz 1 wörtlich, Satz 2 mit der Lampe, Satz 4 und 5 bleiben, der Inhalt von Satz 6 wandert ins Angebot | (c). Zwei Tipps und rund 15 s weniger; die Tonlage und die Begründung der sechs Welten bleiben |
| 4 | Angebot nach dem Prolog | (a) wie heute: zwei gleiche Knöpfe, Satz «wollen gleich los». (b) «Mit Noa üben» als Hauptknopf, «Gleich in den Wald» als leise Zeile, neuer Satz. (c) für neue Spieler gar keine Abkürzung | (b). Knopf und Satz widersprechen sich sonst, und Wiederkehrer behalten die Abkürzung |
| 5 | Kamera im Dorf | (a) eigener Schritt in Übung 2: wischen, geschafft ab 20 Grad. (b) ein Hinweis in einer Zeile, erst nach dem ersten gelösten Schritt von Übung 2; der Hinweis zum Neustart entfällt. (c) wie heute: drei Zeilen über dem Band | (b) jetzt, (a) erst mit «Sicht zurück» aus P9a. Hochkant ist das gedrehte Brett angeschnitten, und heute führt nichts zurück |
| 6 | Zeit und Drehungen der Übungen | (a) überall weg, auf der Tafel und in der Übersicht; die Bestwerte bleiben gespeichert. (b) nur auf der Tafel weg. (c) wie heute | (a). Eine vorgesagte Lösung misst nichts, und die Zahlen tauchten sonst in der Übersicht wieder auf |
| 7 | Kopfzeile | (a) wie heute. (b) zweistufig mit Schleier, Zeile «Ziele 0 / 3 · Grad» unverändert. (c) wie (b), die Ziele als neutrale Rauten hinter dem Wort. Dazu: Grad hinter den Zielen behalten oder weglassen | (c) mit Grad, im Dorf ohne. Der Titel bricht nie um, die Rauten antworten sichtbar, während der Finger das Brett deckt, und der Grad steht, wo der Nutzer ihn am 09.11. bestellt hat |
| 8 | Langes Drücken in Übung 1 | (a) Tippen bleibt erlaubt, die Führung antwortet mit der Haltegeste. (b) in diesem Schritt dreht nur langes Drücken; ein Tippen antwortet mit der Haltegeste | (b). Es ist am Handy die einzige unsichtbare Geste und spart später bis zu sieben Tipps je Prisma; heute lösen drei gewöhnliche Tipps die Übung, ohne dass man sie je ausführt. Bedingung: der Test «keine Sackgasse» besteht |
| 9 | Test mit einer Person, die Prisma nicht kennt (offen seit 10.11.) | (a) vor Welle 2 am heutigen Stand. (b) als Abnahmebedingung von P5 am neuen Stand. (c) weiter offen lassen | (b). Sonst wird das Tutorial geprüft, das P5 gerade ersetzt |

**Vor Welle 3**

| Nr. | Frage | Varianten | Empfehlung und Grund |
|---|---|---|---|
| 10 | Brücke nach dem Dorf | (a) «Hilfe in den Welten» bleibt ganz zurückgestellt. (b) je ein Satz im Band in den ersten zwei Leveln des Bergwalds, in P7c | (b). Nach welle-1 spielfluss bleibt der Spielfluss sonst bei rund 7,5 |
| 11 | Startbild gegen Prolog | Im gewählten Startbild erreicht der Strahl den Polarstern, im Prolog heisst es «das Licht kommt nicht weit». (a) so lassen, als Vorausblick auf das Ende. (b) der Strahl im Startbild endet vor dem Stern. (c) PLAN 1.3 zurücknehmen | (a), als Annahme: Der Prototyp ist für dieses Konzept nicht angesehen worden |
| 12 | Nachlese P10 | (a) bauen, je Punkt wählen. (b) nur die Punkte zu den Steinen. (c) nicht bauen | (a). Ohne sie bleiben Spielsteine und Animation, wo sie nach der Nacharbeit stehen |

### An der Vorschau

Wellen 2 und 3: Die Fragen stehen je Paket unter «An der Vorschau». Welle 1 (gewählt am 23.12.2026, `STAND.md`):
Jedes Element der Spielsteine einzeln, Stärke der Drehfeder (ohne, 3 oder 5 Grad), Weigerung (Wackeln verstärkt oder
Rütteln), Ursprung der Lichtwelle, Welle des Steinbretts, Levelwechsel, Glitzern der Kristalle in Ruhe (Sternblitz
oder wandernde Facetten, nicht beides), Filter-Laterne und Kugel des Kombinators.

## Vorgehen

1. Je Paket ein Ticket unter `issues/` mit Wertetabelle, betroffenen Tests und Beobachtungsfragen für das Handy.
2. Umsetzung durch Opus 5.6 in getrennten Arbeitskopien nach Dateibesitz (`kritik/technik.md`), Zusammenführen in der
   Reihenfolge oben. Kein Auftrag schreibt Referenzbilder; das tut, wer zusammenführt.
3. Fable prüft jedes Paket als Vorfilter gegen die Zeitleisten und das Leitbild (lückenlose Filme mit 60 Bildern je
   Sekunde, Handygrösse). Die Abnahme macht der Nutzer: an der Vorschau mit Varianten und am Poco über den Schalter.
4. Leistungsabnahme je Paket: Startzeit, Lücken beim Levelwechsel, Zeichenaufrufe, Ruhe-Bildrate.
5. Merge nach `main` und Push nur auf das Go des Nutzers. Danach Glossar, PLAN und betroffene ADRs nachführen.
