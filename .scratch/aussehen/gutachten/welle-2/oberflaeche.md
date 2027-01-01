# Neubenotung «Oberfläche» nach Welle 2 (26.12.2026, Aufnahmen Stand cca6aff, nur Handy)

**Note neu: 7,5** (23.12.2026: 6,5; 21.12.2026: 6,5). Massstab unverändert, beurteilt nur hochkant. Belege ohne Pfad
liegen in `.scratch/aussehen/uebergabe/neu2/`; Masse in CSS-Punkten, aus den Standbildern gemessen (1081 × 2401 px,
Dichte 2,75; Genauigkeit rund 1 pt) oder aus `src/stil/` gelesen (Stand 27b6d90).

## Urteil

Welle 2 hat die drei Flächen ersetzt, die man in jedem Level sieht, und alle drei sind jetzt Studio-Arbeit: Die Kapsel
ist auf allen sechs Welten zu finden und antwortet auf den Finger, die Karte «Gelöst» ist ein Stück Glas mit einem
breiten «Weiter» statt eines Flecks, die Kopfzeile bricht nicht mehr um und zählt die Ziele mit. Schwarz nach «Üben»,
Geisterkarte über dem neuen Level und unsichtbare Zeichen auf Sand sind weg. Das ist ein ganzer Punkt.

Es ist keine 8, weil die Sorgfalt an den Rändern des Gebauten aufhört. In der Übersicht liegt der Wahlkreis des Dorfs
auf seiner eigenen Beschriftung, Ringe schneiden Zahlen. An der Unterkante stehen zwei Randmasse nebeneinander
(12 und 16 pt), Kapseln ragen 4 pt über Karte und Band hinaus. Der Hauptknopf hat fünf Satzarten. Der Abschluss einer
Welt ist eine Karte mit einer Zeile mehr und einem Sternbild von 35 × 22 pt. Auf dem Vulkan laufen Lavaadern durch die
Zielzeile. Dazu der Teil, den Welle 2 nicht angefasst hat: dunkler Fleck hinter dem Text der Reise, schwarze Scheiben,
Kicker in 10 px, Startbildschirm. Schlechter geworden ist nichts. Die 7,5 ist knapp erreicht: Level-Bildschirm und
Angebot liegen bei 8, Menü und Dorf bei 7,5, Übersicht und Reise bei 6,5 bis 7.

## Frühere Befunde

- **G1 «Gelöst»-Tafel: behoben, Weltabschluss teilweise.** Karte 360 × 109 pt, «GELÖST» links, «9 DREHUNGEN 1:14»
  rechts, «WEITER» 329 × 48 pt, kein Hof, kein Strahl im Text: `oberflaeche/karte-je-welt.jpg`, `karte-vulkan.jpg`.
  Steht in rund 0,13 s, Zahlen 120 ms später: `boegen/eng-karte-sand.jpg` (10,41–10,51 s). Abschluss: siehe Neu 5.
- **G2 vier Arten, Schrift lesbar zu machen: teilweise.** Kopfzeile mit Schleier von der Oberkante (164 pt,
  `oberflaeche.css` `#hud::before`), Karte und Kapsel aus `.glas`. Offen: Hof hinter dem Reisetext
  (`geschichte.css`, `#story .caption.mitte::before`; Film `reise-hoch` 21–29 s, Bild 1500) → P9b. Das Glas hat
  fünf Dichten: 0,88 (`.glas`), 0,8 (Band), 0,84 (Schild), 0,62 (Hinweis), 0,94 (Sprachliste, Rückfrage).
- **G3 kein Druckzustand, vier Hauptknöpfe: Druck behoben, Hauptknopf teilweise.** Knopf gibt nach (0,96), Ring 62 pt
  neben dem Daumen, Pfeil dreht einmal, nichts bleibt hängen: `oberflaeche/kapsel-gedrueckt-wueste-neustart.jpg`,
  `boegen/eng-kapsel-neustart.jpg` (18,53–19,05 s). `:active` nur noch in `baustein.css`, Hover hinter
  `(hover: hover)`. Hauptknopf: siehe Neu 4.
- **G4 doppelte Schichten in Übergängen: teilweise.** Levelwechsel sauber, Kopfzeile bleibt stehen:
  `boegen/welt-4-hoch-wechsel.jpg` (12,51–14,01 s). Start → Menü offen (P7b). Einstieg ins erste Level nicht
  bildgenau nachgeprüft.
- **G5 Typografie: teilweise.** Kopfzeile zweistufig (11 / 16 / 11 px), auch «JOHANNISWÜRMCHEN» auf einer Zeile
  (222 von 361 pt): `oberflaeche/kopf-laengster-titel.jpg`. Die Leiter fehlt weiter: 19 feste Schriftgrössen und
  29 Laufweiten in `src/stil/` (21.12.: 19 und 28). Unter 11 px, gegen die Regel der Spec: Kicker der Geschichte
  10 px bei 58 % (`geschichte.css:17`), `.menue-unter` 10 px, `.ueb-titel` 10 px, Sternkarte der Übersicht 8,5 px
  (`uebersicht.css`, Handy hoch), Etiketten im Menü 9 px.
- **G6 Kopfzeile, Wörter gegen Zeichen: behoben.** Rauten füllen sich beim Treffer und wachsen kurz auf rund das
  Anderthalbfache: `boegen/eng-raute-sand.jpg` (welt-3, 6,88–7,63 s). Im Dorf ohne Grad. Rest: siehe Neu 2.
- **G7 Marke, U-E1 Startbild, U-E2 leere erste Sekunden: offen** (P7b). `oberflaeche/start.jpg` unverändert, 0–2 s
  weiter dunkel und leer.
- **G8 drei Zeichensprachen: teilweise.** Kapsel einheitlich (22 pt, Strich 1,5). Schwarze Scheiben im Wegband der
  Reise offen (`.path .scheibe`, rgba(3,3,8,0.82)) → P9b. Hand: bleibt nach Entscheid.
- **G9 Schwarz nach «Üben»: behoben.** `boegen/einstieg-hoch-uebersicht.jpg`, 57–60 s: Himmel und Berge.
- **G10 gleiche Oberfläche je Welt: zurückgestellt.** **U-E3 Level gegen Welt: teilweise** (Neu 5).
- **Welle 1, Neu 1 bis 5: behoben.** Geisterkarte: Karte in 0,25 s weg (`boegen/eng-wechsel-sand.jpg`,
  13,76–13,91 s). Kopfzeile bleibt im Wechsel stehen, soweit das Raster von 0,25 s zeigt. «Weiter» 329 × 48 pt,
  17,5 pt über der Kapsel. Zeichen auf hellen Welten sichtbar (`oberflaeche/kapsel-je-welt.jpg`,
  `rezept-wueste.jpg`). Strahl endet an der Kartenkante (`oberflaeche/abschluss-sterne.jpg`). Neu 6 («Schliessen»
  oben rechts) ist entschieden.

## Neu aufgefallen

1. **Übersicht: Zeichen liegen aufeinander.** Der Wahlkreis des Dorfs (Radius rund 22 pt) überdeckt den Anfang von
   «IM DORF» und «2 / 4» bzw. «4 / 4»: `oberflaeche/uebersicht-dorf-offen.jpg`, `uebersicht-dorf-fertig.jpg`. Der
   Ring des Bergwalds schneidet «0 / 10», der Doppelring der Wüste berührt «WÜSTE»: `uebersicht-welt.jpg`.
   «POLARSTERN» steht 8 pt vom linken Rand, alles andere 16. Die Seite des Dorfs zeigt die Legende «Bestzeit /
   wenigste Drehungen», obwohl dort nichts gezählt wird; die Kacheln behalten die Höhe von zwei Zeilen mit leerer
   zweiter, gelöste Übungen tragen kein Zeichen, das untere Drittel ist leer. Schrift der Sternkarte 8,5 px. Der
   schwächste Bildschirm; ob die Ringe schon vor Welle 2 schnitten, habe ich nicht verglichen.
2. **Kopfzeile auf Vulkan und Planeten.** Helle Lavaadern laufen durch «ZIELE» und die Rauten, leer und voll sind
   auf Armlänge schwer zu unterscheiden: `oberflaeche/start-vulkan.jpg`, `karte-vulkan.jpg`. Ein Planet steht hinter
   dem «D» von «DIE PLANETEN»: `kopf-je-welt.jpg`. Auf dem Meer ist der Kicker dünn auf Beige, noch lesbar. Die
   Zielzeile ist dicht: Wort, Rauten, Punkt, vier Punkte von 5 pt, Wort, alles in 11 px.
3. **Zwei Ränder an der Unterkante.** Karte und Band stehen 16,4 pt von den Seiten, Kapsel und «Dorf überspringen»
   12,7 pt (`#controls`, `#btn-skip`: 12 px): Die Kapsel ragt rechts 4,4 pt über die Karte hinaus (Kanten bei 1036
   und 1048 px), im Dorf auf beiden Seiten: `oberflaeche/karte-vulkan.jpg`, `dorf-uebung-1-schritt-3.jpg`.
   «Schliessen» in der Übersicht hat 10,5 pt. In der Kapsel liegen die Zeichen 58 / 50 / 50 pt auseinander; der
   Abstand nach «Neustart» ist gewollt, liest sich ohne Trennstrich aber als ungleich.
4. **Der Hauptknopf hat fünf Satzarten.** Karte: 13 px, 400, 0,16 em, weisser Rand, 48 pt. Menü: 13 px, leicht,
   0,45 em, eigener Schimmer, 66 pt (`.menue-weiter`). Angebot: Gold gefüllt, 47 pt. Band: Gold gefüllt, 12 px,
   300, nur 85 × 35 pt (`.fuehrung-weiter`; unter dem Mass von 44 pt, drückt den Satz auf drei Zeilen mit «nicht.»
   allein): `oberflaeche/dorf-uebung-3-schritt-1.jpg`. Kachel «WEITER >» in der Übersicht. Im Dorf folgen goldenes
   «WEITER» (Band) und weisses «WEITER» (Karte) an derselben Stelle im Abstand von Sekunden
   (`oberflaeche/karte-dorf.jpg`); nach der Farbordnung richtig, im Gewicht nicht. «DORF ÜBERSPRINGEN» ist mit
   128 × 51 pt, zwei Zeilen und Schnitt 400 die lauteste Schrift der Unterkante, für einen Notausgang.
5. **Abschluss einer Welt bleibt klein.** Karte rund 166 pt hoch, der Kleine Wagen 35 × 22 pt (Bergwald rund 47 pt
   breit), Sterne 1 bis 1,5 pt, das Aufleuchten ein Punkt von rund 2 pt: `oberflaeche/abschluss-sterne.jpg`,
   `abschluss-bergwald.jpg`, `boegen/eng-abschluss-karte.jpg` (reise-hoch 11,65–11,85 s). Am Handy liest man
   Sprenkel, kein Sternbild. Die Karte steht in 0,35 s als Ganzes; «GELÖST» unter dem Satz der Welt sagt es
   zweimal. Bestwert: Zeile «NEUE BESTZEIT · WENIGER DREHUNGEN» in 11 px im Grauweiss der übrigen Schrift, der
   Schein der Zahl ist im Bogen nicht zu erkennen (`oberflaeche/karte-bestwert.jpg`, `boegen/eng-karte-bestwert.jpg`).
6. **Prolog: die wichtigste Zeile ist die leiseste.** «TIPPEN KNIPST NOAS LAMPE AN» steht in 11 px bei 74 % und
   pulsiert noch darunter, direkt unter der harten Kante des Vordergrunds mit der Baumreihe:
   `oberflaeche/prolog-tafel-2-lampe-wartet.jpg`. Die Kante wandert von Tafel zu Tafel durch die Textzone (rund
   y 630, 780, 835 pt), im Angebot liegt sie genau unter dem Kicker. «ein.» steht allein auf der dritten Zeile
   (`prolog-tafel-4.jpg`). Im Angebot steht «IM DORF» ein Bild vor dem Rest, «Überspringen» verschwindet hart
   (einstieg-hoch 53,24–53,94 s). Das Angebot selbst ist gut: ein goldener Knopf 361 × 47 pt, die Wahl leise darüber.
7. **Kleines.** Menü: Die zweite Zeile des Hauptknopfs wiederholt die Zeile darüber («Vulkan · 34 / 60»), der Ring
   berührt «4 / 10», durch die Sprachliste scheinen «STERNE» und «Sehr schwer» (`oberflaeche/menue-mitten-im-spiel.jpg`,
   `menue-sprachliste.jpg`). Die auf 55 % gedimmte Kapsel wird auf Lava und Fischen unruhig (`karte-vulkan.jpg`,
   `karte-meer.jpg`). Drei Fokusrahmen (1, 1,5, 2 px). «Das Dorf leuchtet» ohne Punkt, «Das Licht ist angekommen.» mit.

## Was zur 8 fehlt (nach Wirkung am Handy; Wirkung in Worten, Zehntel wären erfunden)

1. **Übersicht ohne Kollisionen** (Nacharbeit zu Welle 2). Beschriftungen frei von Ringen und Wahlkreis (Abstand
   mindestens 6 pt, Dorf-Etikett rechts neben dem Kreis ab Radius + 8 pt), «POLARSTERN» auf 16 pt, im Dorf Legende
   aus, Kacheln einzeilig mit einem Zeichen für «gelöst», Sternkarte mindestens 10 px. Wirkung gross: der einzige
   Bildschirm mit sichtbaren Fehlern.
2. **Start und Marke** (Welle 3, **P7b**). Erste zwei Sekunden, Startbild, ein Logo (G7, U-E1, U-E2, G4). Gross: der
   erste Eindruck.
3. **Reise und Kicker** (Welle 3, **P9b**). Schleier statt Hof, Kicker 11 px / 0,3 em / 86 %, Scheiben als Glas.
   Mittel bis gross: räumt G2, G5 und G8 im Einstieg ab.
4. **Ein Rand** (Nacharbeit). Kapsel, «Dorf überspringen» und «Schliessen» auf 16 pt, damit die Kanten mit Karte und
   Band fluchten. Mittel: in jedem Level zu sehen.
5. **Ein Hauptknopf** (Nacharbeit). `.menue-weiter` im Satz von `.k-haupt` (400, 0,16 em), «Weiter» im Band
   mindestens 44 pt hoch und im Schnitt 400, zweite Zeile im Menü ohne Wiederholung, «Dorf überspringen» als
   `.k-leise` auf einer Zeile. Mittel.
6. **Kopfzeile auf unruhigem Grund** (Nacharbeit). Schleier bis unter die Zielzeile halten (0,58 bis rund 85 pt,
   erst dann auslaufen) oder der Zielzeile einen dunklen Schatten geben; leere Rauten mit dunkler Aussenlinie. Am
   Vulkan und an den Planeten prüfen. Mittel: zwei von sechs Welten.
7. **Weltabschluss als Stufe** (Nacharbeit). Wagen rund 96 × 40 pt, Sterne ab 3 pt, Aufleuchten sichtbar; «GELÖST»
   in dieser Karte weglassen; Bestwert-Zeile mit eigenem Akzent. Mittel: selten, aber der Höhepunkt.
8. **Prolog** (Nacharbeit). Hinweis zur Lampe auf mindestens 86 %, der Puls nicht darunter; Kante des Vordergrunds
   weich und aus der Textzone; Kicker des Angebots mit dem Rest einblenden. Klein.
9. **Ein Glas, eine Schriftleiter** (ungeplant; die Spec hat den Schriftleiter als Paket gestrichen). Band, Schild
   und Hinweis auf `--glas`, Radien auf drei Stufen, Schriftgrössen auf rund acht Stufen ab 11 px. Am einzelnen
   Bild klein; es ist der Unterschied zwischen «sorgfältig» und «System».
10. **Englisch und 360 × 640 ansehen** (ungeplant). Ohne das gilt jede 8 nur für Deutsch am grossen Handy.

**Reicht das?** Die Nacharbeit allein (1, 4 bis 8) macht aus der knappen 7,5 eine sichere, nahe an der 8; der Fleck in
der Reise und der Start bleiben. Mit P9b und P7b erwarte ich die 8, sofern P7b gestalterisch trägt (ein neuer
Entwurf, kein Aufräumen) und Punkt 10 nichts Grobes zeigt. Ohne Punkt 9 ist es eine 8 am unteren Rand.

## Nicht geprüft

- Englisch und kleine Handys (360 × 640): nicht aufgenommen. Längere Wörter in Kopfzeile, «Dorf überspringen», Band
  und Menü sind das grösste Risiko für die Note.
- Am echten Gerät: Kontrast am Poco bei Tageslicht, Armlänge, Daumen über der Kapsel, hängender Hover. Ton und Haptik.
- Rückfrage «Von vorn», Finale und Epilog, Menü «Leicht geschafft» und «Alles geschafft», Prolog Tafel 5.
- Doppelte Schichten beim Einstieg ins erste Level (einstieg-hoch rund 66,5–67,2 s) und die zwei Logos von Start zu
  Menü: nicht Bild für Bild angesehen. Bögen im Raster von 0,25 s zeigen kürzeres Blinken nicht.
- Zeiten stammen aus Aufnahmen am Rechner, nicht vom Handy. Ich habe nichts gestartet und nicht selbst gespielt.
