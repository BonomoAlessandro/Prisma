# Aussehen und Spielgefühl auf Studio-Niveau (Konzept, zweite Fassung vom 21.12.2026)

Status: Welle 1 vom Nutzer am 21.12.2026 freigegeben, noch nichts gebaut. Übergabe und nächste Schritte: `STAND.md`.

Auftrag des Nutzers (21.12.2026): «Der Spielfluss (Tutorial) und wie die Spiegel etc. aussehen sollen richtig schön
aussehen. Es soll wirken, als wäre es von einem der renommiertesten Gamestudios. Die Animationen sollen spektakulär
sein, die Steuerung einfach und intuitiv.»

Grundlage:
- `gutachten/`: sechs Gutachten mit Gegenprüfung (Elemente, Licht, Animation, Spielfluss, Steuerung, Oberfläche), aus
  18 Filmen, 52 Nahaufnahmen und 66 Standbildern des Stands `main` d44c752.
- `kritik/`: drei Kritiken der ersten Fassung dieses Konzepts (Art Director, Technische Leitung, Anwalt des Nutzers).
  `kritik/technik.md` enthält den Umsetzungsschnitt für Welle 1.

Wo dieses Konzept einen Wert nennt, gilt dieser Wert. Wo es nur auf einen Befund verweist (z. B. «elemente E3»), gilt
der «bessere Vorschlag des Prüfers» dieses Befunds, sonst der Vorschlag des Gutachters. Vor dem Bau jedes Pakets
entsteht ein Ticket mit einer Wertetabelle: jede Zahl einmal, mit Quelle.

## Wo das Spiel steht

| Blickwinkel | Note | Kern |
|---|---|---|
| Spielsteine | 5 | Formensprache klug, Ausführung nicht: schwarze formlose Sockel auf Sand, Spiegel als graue Platte und von oben ein Haarstrich, Kristalle blass |
| Licht und Strahlen | 6 | auf dunklen Welten stark; auf Sand bleichen die Farben aus; das Licht schaltet statt zu reisen |
| Animation | 6 | Reise und Lichtwellen je Welt haben Studio-Rang; Drehung, Treffer und Levelwechsel haben kein Gewicht |
| Spielfluss | 6 | sorgfältig; aber rund 95 s bis zur ersten Drehung, 6 von 16 Schritten sind Lesen, der Lohn liegt im Dunkeln |
| Steuerung | 6 | verzeihende Treffer; aber Antwort erst beim Loslassen, auf dem Handy alles unter dem Finger, keine Haptik |
| Oberfläche | 6,5 | eigenständig; aber kein Knopf hat einen gedrückten Zustand, «Gelöst» ist der schwächste Moment |

Ziel: jede Note mindestens 8. Nach Welle 1 benoten dieselben sechs Blickwinkel mit denselben Drehbüchern neu.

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

### Welle 2: Tutorial und Oberfläche

**P5 Dorf: zeigen statt erklären** (spielfluss Z2, Z3, Z5, Z8, Z10, U-E1, U-E3; animation B9). Beginnt mit einer
Vergleichsseite alt gegen neu für alle Sätze und Titel, deutsch und englisch; gebaut wird nach der Wahl.
- Jede Übung beginnt mit einer Handlung; nur noch zwei Schritte mit «Weiter». Die Sperre bleibt in allen Schritten.
- Zweiter, kleinerer und matterer Lichtkegel auf dem Ziel: Der Kristall leuchtet im Licht auf.
- Übung 4: Das Rezept bleibt stehen, bis der Kristall erfüllt ist.
- Tafel im Dorf ohne Zeit und Drehungen, mit einem Satz. Hand: Auftritt und Abgang weich, auf dem Handy 80 Prozent,
  Zeichnung unverändert.

**P6 «Gelöst», Knöpfe, Flächen** (oberflaeche G1, G2, G3, G6, G8, U-E3; animation B5; steuerung E8): «Gelöst» als
Glasleiste am Ort des Bands, der grosse Auftritt nur beim Abschluss einer Welt; Schleier oben und Glas als die zwei
Flächen; Kapsel um die vier Knöpfe; ein Knopf-Baustein mit gedrücktem Zustand; Tastenton und Glockenton der Leiste.
Kopfzeile (Grad, Rauten hinter «Ziele») als Frage mit Bildern.

**P7a Einstieg ohne Warten** (spielfluss Z4; oberflaeche G9): Himmel des Dorfs vorladen, kein Schwarz nach «Üben»,
«Üben» als Hauptknopf.

### Welle 3

**P7b Prolog und Start:** Startbildschirm «Sternbild über Noas Dorf» (PLAN 1.3, gewählt am 01.11.2026); Prolog, in
dem das erste wirksame Tippen Noas Lampe anknipst (Kürzung nur nach Vergleichsseite); Dorf → Bergwald.
**P8 Stoffklang** der Lichtwelle je Welt. **P9** Kamera (weiche Rasten, Knopf «Sicht zurück»), Schriftleiter, Marke,
Vignette auf Tagwelten, Landung der Reise.

## Zurückgestellt

- **Hilfe in den Welten** (Sätze im Band im Bergwald, Hilfe bei Zögern, Regel für die ersten Level): eigenes Vorhaben
  mit eigenem Grilling, zusammen mit Bestmarke und Hinweis aus der Bewertung vom 17.12.
- Knopf «Rückgängig», erzwungene Vierteldrehungen, freier letzter Schritt in Übung 4, Kantenlicht im Shader,
  Umgebungstextur je Welt, Verschieben des Bilds beim Lösen, Akzentfarbe je Welt, Lichtflocken im ruhenden Strahl.
- Neustart als «Zurückspulen»: eigener kleiner Strang nach P4.
- Tastatur und Gamepad auf dem Brett: PLAN 5.1.

## Entscheide

### Entschieden vom Nutzer (21.12.2026)

1. **Umfang:** Gebaut wird Welle 1. Über Welle 2 und 3 entscheidet er danach.
2. **Kantenglättung:** Der Stand mit MSAA 4 auf `feature/kantenglaettung` ist verworfen («alles im aktuellen Branch
   kannst du verwerfen und ignorieren»). Welle 1 entsteht ohne Kantenglättung am Desktop. Folge für P1b: Fasen von 0,03
   können am Desktop flimmern; das zeigt die Vorschau, breitere Fasen sind die erste Abhilfe.
3. **Farbiger Saum:** darf als Versuch neben dem gewählten dunklen Saum gebaut werden (P2a, hinter einem Schalter).
4. **Lösungsmoment:** wird geschützt. Bis die Tafel steht, dreht ein Tippen nichts weg. Was danach gilt (weiterdrehen
   mit stehendem «Weiter», oder gesperrt bis «Weiter»), zeigt die Vorschau; Empfehlung: weiterdrehen erlaubt.

Vor Welle 2 zu entscheiden: neue Sätze und Titel im Dorf (Vergleichsseite), Kamera als eigener Schritt, Zeit und Drehungen der
Übungen auch in der Übersicht weg, Prolog kürzen, Kopfzeile.

### An der Vorschau

Jedes Element der Spielsteine einzeln, Stärke der Drehfeder (ohne, 3 oder 5 Grad), Weigerung (Wackeln verstärkt oder
Rütteln), Ursprung der Lichtwelle, Welle des Steinbretts, Levelwechsel, Glitzern der Kristalle in Ruhe (Sternblitz
oder wandernde Facetten, nicht beides), Filter-Laterne und Kugel des Kombinators.

## Vorgehen

1. Je Paket ein Ticket unter `issues/` mit Wertetabelle, betroffenen Tests und Beobachtungsfragen für das Handy.
2. Umsetzung durch Opus 5.5 in getrennten Arbeitskopien nach Dateibesitz (`kritik/technik.md`), Zusammenführen in der
   Reihenfolge oben. Kein Auftrag schreibt Referenzbilder; das tut, wer zusammenführt.
3. Fable prüft jedes Paket als Vorfilter gegen die Zeitleisten und das Leitbild (lückenlose Filme mit 60 Bildern je
   Sekunde, Handygrösse). Die Abnahme macht der Nutzer: an der Vorschau mit Varianten und am Poco über den Schalter.
4. Leistungsabnahme je Paket: Startzeit, Lücken beim Levelwechsel, Zeichenaufrufe, Ruhe-Bildrate.
5. Merge nach `main` und Push nur auf das Go des Nutzers. Danach Glossar, PLAN und betroffene ADRs nachführen.
