# Neubenotung «Oberfläche» nach der Nacharbeit zu Welle 2 (28.12.2026, Stand 08814e8, Aufnahmen `neu3`, nur Handy)

**Note neu: 7,5** (26.12.2026: 7,5, knapp; 23.12.2026: 6,5; 21.12.2026: 6,5). Massstab unverändert, beurteilt hochkant
bei 393 × 873, dazu 360 × 640 und Handy quer als Gegenprobe. Belege ohne Pfad liegen in
`.scratch/aussehen/uebergabe/neu3/`; Masse in CSS-Punkten, aus den Standbildern gemessen (1081 × 2401 px, Dichte 2,75;
Genauigkeit rund 1 pt) oder aus `src/stil/` gelesen (Stand 514cbe4; seit 08814e8 ist kein Code geändert). Zeiten in
Sekunden ab Filmbeginn.

## Urteil

Die Nacharbeit hat geliefert, was sie versprach, und nichts schlechter gemacht. Der Rand von 16 pt hält an allen
Stellen, an denen ich gemessen habe (Karte, Band, Kapsel, «Schliessen», «Überspringen», Kacheln, Angebot). Die Übersicht
ist vom schwächsten Bildschirm zu einem ordentlichen geworden: kein Zeichen liegt mehr auf einem anderen, auch nicht
bei 360 × 640 und quer. Der Abschluss einer Welt ist jetzt als eigene Stufe zu erkennen (ein Sternbild von rund
100 × 41 pt statt Sprenkeln), der Hauptknopf im Menü sagt, wohin er führt, der Hinweis zur Lampe ist lesbar, die
Kante unter den Tannen ist weg. Aus der knappen 7,5 ist eine sichere am oberen Rand geworden.

Eine 8 ist es nicht, und zwar aus zwei Gründen. Erstens steht alles noch, was die Nacharbeit nicht anfassen durfte:
der leere, dunkle Startbildschirm ohne Marke (`oberflaeche/start.jpg`), das dunkle Oval hinter dem Text der Reise auf
hellem Himmel (`film/reise-hoch/1418.jpg`, 24,0 s), Kicker in 10 px bei 58 %, schwarze Scheiben im Wegband. Das sind
der erste Eindruck und jeder Weltwechsel, also nichts Nebensächliches. Zweitens hat die Nacharbeit dort aufgehört, wo
das Ticket aufhörte: Die Sternkarte der Übersicht ist aufgeräumt, die Sternkarte des Menüs, dieselbe Zeichnung eine
Seite davor, hat weiter 9 px Schrift und einen Ring, der beim Atmen in die Zahl läuft. Das Band bricht den Satz neben
«Weiter» weiter auf drei Zeilen mit einem Wort allein. Am Vulkan laufen weiter Adern durch «ZIELE». Fünf Dichten Glas,
19 Schriftgrössen und 27 Laufweiten sind unverändert.

Teilnoten: Karte «Gelöst», Abschluss, Kapsel, Angebot und Prolog 8; Level-Bildschirm 8, am Vulkan 7,5; Übersicht 7,5
bis 8 (26.12.: 6,5 bis 7); Dorf 7,5 bis 8; Menü 7,5; Reise 6,5 bis 7; Start 6. Ein Fachkollege fände im Spiel selbst
kaum noch etwas Wesentliches, am Start und in der Reise aber sofort.

## Frühere Befunde (Gutachten vom 26.12.2026)

- **G1 «Gelöst»-Tafel, Weltabschluss: behoben.** Karte unverändert gut (`oberflaeche/karte-je-welt.jpg`). Abschluss:
  siehe Neu 5 dort unten.
- **G2 vier Arten, Schrift lesbar zu machen: unverändert teilweise.** Hof hinter dem Reisetext steht
  (`film/reise-hoch/1418.jpg`, 24,0 s; `geschichte.css:75`) → P9b. Das Glas hat weiter fünf Dichten: 0,88 (`.glas`),
  0,8 (Band, `oberflaeche.css:71`), 0,84 (Rezept), 0,62 (Hinweis zur Kamera), 0,94 (Sprachliste). Sichtbar wird das, wo
  zwei aufeinandertreffen: Hinweis zur Kamera und Band, 3 pt auseinander (`oberflaeche/dorf-uebung-2-schritt-2.jpg`).
- **G3 Druckzustand, Hauptknopf: Druck behoben, Hauptknopf weitgehend behoben** (siehe Neu 4).
- **G4 doppelte Schichten in Übergängen: teils behoben.** Schliessen der Übersicht: Kopf der Übersicht bis 28,53 s
  weg, Kopfzeile des Levels ab 28,58 s (`boegen/eng-uebersicht-schliessen-kopf.jpg`). Beim Öffnen liegen beide rund
  0,07 s übereinander (25,13–25,19 s, `boegen/eng-uebersicht-oeffnen-kopf.jpg`); am Handy kaum zu sehen. Start → Menü
  offen: bei 6,75 s steht das Menü schon schwach hinter dem Startbild (`film/einstieg-hoch/0328.jpg`) → P7b.
- **G5 Typografie: unverändert teilweise.** 19 feste Schriftgrössen (8 bis 24 px, darunter 10,5, 11,5, 12,5, 13,5) und
  27 Laufweiten in `src/stil/` (26.12.: 19 und 29). Unter 11 px: Kicker der Geschichte 10 px bei 58 %
  (`geschichte.css:17`), `.menue-unter` 10 px, `.ueb-titel` 10 px, Etiketten der Sternkarte im Menü 9 px
  (`menue.css:230`), Sternkarte der Übersicht jetzt 10 px (vorher 8,5; `uebersicht.css:273`), Legende 10,5 px.
- **G6 Kopfzeile, Wörter gegen Zeichen: behoben** (wie am 26.12.).
- **G7 Marke, U-E1 Startbild, U-E2 leere erste Sekunden: unverändert offen** (P7b). `oberflaeche/start.jpg`: Schriftzug
  mit dunklem Balken, sonst nichts.
- **G8 drei Zeichensprachen: unverändert teilweise.** Schwarze Scheiben im Wegband (`film/reise-hoch/1418.jpg`,
  `oberflaeche/einstieg-dorf-satz.jpg`) → P9b.
- **G9 Schwarz nach «Üben»: behoben** (Stichprobe `film/einstieg-hoch/3090.jpg`, 54,5 s: Himmel und Berge). **G10:
  zurückgestellt. U-E3 Level gegen Welt: behoben** (Neu 5).
- **Neu 1, Übersicht, Zeichen aufeinander: behoben.** Etikett des Dorfs steht 8 pt rechts neben dem Wahlkreis, «POLARSTERN»
  16 pt vom Rand, Dorf ohne Legende, Kacheln einzeilig mit Haken bzw. «ÜBEN ›» und Schloss
  (`oberflaeche/uebersicht-je-dorf.jpg`, `uebersicht-dorf-offen.jpg`). Abstand Zahl zu Wahlkreis 5 bis 6,5 pt bei
  Bergwald, Planeten, Sternen (`uebersicht-je-bergwald.jpg`, `-planeten.jpg`, `-sterne.jpg`); Wüste und Meer mit Etikett
  unter dem Ring frei. Auch bei 360 × 640 mit Doppelring (`schmal-uebersicht.jpg`) und quer (`quer-uebersicht.jpg`).
  Rest: unteres Drittel der Dorfseite leer (190 pt), siehe Neues 6.
- **Neu 2, Kopfzeile auf Vulkan und Planeten: teils behoben.** Leere Rauten sind mit dunkler Aussenlinie auf jeder Welt
  von vollen zu unterscheiden, am deutlichsten auf Meer und Wüste (`oberflaeche/kopf-anfang-treffer.jpg`). Am Vulkan
  läuft weiter eine helle Ader durch «ZIELE» und die erste Raute (`kopf-vulkan-anfang.jpg`, x 380–430 px, y 190–260 px;
  `kopf-je-welt.jpg`): gedämpft, aber sie bleibt das Hellste in der Zeile. Der Planet steht weiter hinter dem «D» von
  «DIE PLANETEN». Auf Meer und Wüste ist kein dunkleres Band entstanden als am 26.12. (Vergleich `neu2/` und `neu3/`,
  je `oberflaeche/kopf-je-welt.jpg`). Die Zielzeile ist so dicht wie zuvor.
- **Neu 3, zwei Ränder: behoben.** Kapsel, Karte, Band: rechte Kante bei 1036 px (16,4 pt); «DORF ÜBERSPRINGEN» beginnt
  bei 17 pt, «Schliessen» 16 pt von oben und rechts (`oberflaeche/karte-bestwert.jpg`, `dorf-uebung-3-schritt-1.jpg`,
  `uebersicht-je-dorf.jpg`). Der Abstand Neustart–Ton in der Kapsel ist weiter grösser (gewollt, weiter ohne Trennung).
- **Neu 4, fünf Satzarten des Hauptknopfs: weitgehend behoben.** Menü, Karte und Band setzen «WEITER» gleich (13 px,
  400, 0,16 em). Zweite Zeile im Menü «Level 5 · Bimsstein» bzw. «Übung 3 · Buntes Glas», keine Wiederholung
  (`oberflaeche/menue-mitten-im-spiel.jpg`, `menue-im-dorf.jpg`). «Weiter» im Band 86 × 44 pt. «Dorf überspringen»
  einzeilig und leise. Offen: der Knopf im Band lässt dem Satz nur rund 230 pt, «nicht.» steht weiter allein auf der
  dritten Zeile (`dorf-uebung-3-schritt-1.jpg`); goldenes «WEITER» (Band) und weisses (Karte) folgen sich im Dorf weiter.
- **Neu 5, Abschluss bleibt klein: behoben.** Wagen 100 × 41 pt, wache Sterne rund 4,5 pt, schlafende 3 pt, Hof des
  neuen Sterns deutlich; «GELÖST» fällt weg (`oberflaeche/abschluss-je-welt.jpg`, `abschluss-wueste.jpg`). Im Film:
  Karte 17,45 s, Wagen 17,55 s, Zahlen bis 17,81 s, Stern blitzt 17,84–18,2 s (`boegen/eng-abschluss-wueste.jpg`).
  Bestwert als Pille (Neues 4).
- **Neu 6, Prolog: weitgehend behoben.** Hinweis zur Lampe hell und ohne Kante darunter
  (`oberflaeche/prolog-tafel-2-lampe-wartet.jpg`); Kicker des Angebots blendet mit dem Satz ein (47,02–47,4 s,
  `boegen/eng-angebot-kicker.jpg`). Offen: «ein.» allein auf der dritten Zeile (`prolog-tafel-4.jpg`); im Angebot steht
  hinter dem Kicker noch ein schwacher Rest der Baumreihe (`angebot.jpg`, y 1720–1760 px).
- **Neu 7, Kleines: eines von fünf behoben.** Behoben: Wiederholung in der zweiten Zeile. Unverändert: Ring an der
  Zahl im Menü (Neues 1), durchscheinende Sprachliste (Neues 2), unruhige abgeblendete Kapsel (Neues 3), drei
  Fokusrahmen (1, 1,5, 2 px; am Handy ohne Belang), «Das Dorf leuchtet» ohne Punkt.

## Neu aufgefallen

1. **Die Sternkarte des Menüs ist nicht mit aufgeräumt.** Der Ring der laufenden Welt (Radius rund 9 pt) steht 2 pt
   unter «4 / 10» bzw. «0 / 10» und atmet auf das 1,25-Fache (`menue.css:115`): am Scheitel stösst er an die Zahl
   (`oberflaeche/menue-mitten-im-spiel.jpg`, `menue-im-dorf.jpg`; bei 360 × 640 berührt er den Schrägstrich schon in
   Ruhe, `schmal-menue.jpg`). Etiketten 9 px, in der Übersicht 10 px. Zwei Fassungen derselben Karte, eine Seite
   auseinander, eine sauber, eine nicht.
2. **Sprachliste.** «STERNE» und «Sehr schwer» scheinen durch das Glas (0,94), die Liste steht 8,7 pt vom rechten Rand
   statt 16 und rund 9 pt weiter aussen als das Zeichen des Knopfs, aus dem sie kommt
   (`oberflaeche/menue-sprachliste.jpg`, Kanten bei 1057 und 1032 px). «DATENSCHUTZ» beginnt bei 14 pt und ist in 12 px Versalien an der besten Stelle des Bildschirms lauter als
   jedes Etikett der Karte.
3. **Abgeblendete Kapsel unter der Karte.** Bei 55 % gehen die vier Zeichen am Vulkan in den Adern fast unter
   (`film/abschluss-vulkan-hoch/0918.jpg`, 15,3 s; `oberflaeche/karte-je-welt.jpg`), auf Sand und Meer wird die Kapsel
   ein bräunlicher bzw. grauer Fleck mit Dünen und Fischen darin. Durch die Karte selbst scheint die Lava ebenfalls
   leicht (`abschluss-je-welt.jpg`, Vulkan). Die Kapsel bleibt bedienbar; schön ist der Zustand nur auf dunklen Welten.
4. **Bestwert-Pille.** Sie ist lesbar und hat ihren Akzent (`oberflaeche/karte-bestwert.jpg`; steht ab dem ersten Bild
   der Karte, 19,30 s, `boegen/eng-karte-bestwert.jpg`). Zwei Einwände: Mit Rahmen und voller Rundung hat sie die Form
   des Knopfs «WEITER» 15 pt darunter und sieht antippbar aus; und ihr Blauviolett (`rgba(170,180,255,0.17)`) ist die
   einzige getönte Fläche der Oberfläche neben dem Gold der Führung. Ohne Rahmen, nur Stern und Schrift in diesem Ton,
   wäre sie eindeutig ein Abzeichen. Am Abschluss einer Welt gibt es sie nicht (nur ein Stern vor der besseren Zahl);
   davon liegt kein Bild vor.
5. **Abschluss: eng oben, klein auf niedrigen Schirmen.** Zwischen Wagen und Satz bleiben 8 pt, der Hof des neuen
   Sterns liegt auf dem «F» von «FLIMMERT» und einem «T» am Meer (`oberflaeche/abschluss-wueste.jpg`,
   `abschluss-je-welt.jpg`; abschluss-wueste 17,9–19 s). Unter 860 pt Höhe schrumpft der Wagen auf 34 pt
   (`oberflaeche.css:372`), also in jedem Browser mit Adressleiste und in allen Filmen: dort sitzt er gedrängt unter
   der Kartenkante (`film/reise-hoch/0788.jpg`, 13,5 s). Bei 360 × 640 deckt die Karte die vorderste Reihe samt Lampe
   und zwei Kristallfüssen (`schmal-abschluss.jpg`), mit Pille die vordere Kante (`schmal-karte-bestwert.jpg`): das
   gelöste Bild, der Lohn, ist dort angeschnitten. «Das Dorf leuchtet» ist als einziger Abschluss in Gross- und
   Kleinschreibung, ohne Sternbild und ohne Punkt gesetzt (`karte-dorf-abschied.jpg`).
6. **Übersicht, Kleines.** «POLARSTERN» und «STERNE» stehen nebeneinander auf Grundlinien, die 2,5 pt auseinanderliegen
   (`oberflaeche/uebersicht-je-dorf.jpg`, y 553 und 546 px): liest sich als verrutscht. Die Legende «Bestzeit /
   wenigste Drehungen» steht auch über einer ganz gesperrten Welt (`uebersicht-je-sterne.jpg`). Dorfseite: unteres
   Drittel leer.
7. **Einstiegssatz im Dorf.** «TIPPEN» steht unmittelbar über hellen Schneegipfeln und während der Kamerafahrt darauf
   (`film/einstieg-hoch/3090.jpg`, 54,5 s; `oberflaeche/einstieg-dorf-satz.jpg`); der Hof des Polarsterns zeigt Stufen.
8. **360 × 640 und quer halten.** Menü, Übersicht, Level, Karte, Dorf passen ohne Umbruch und ohne Kollision
   (`schmal-*.jpg`). «Dorf überspringen» wechselt unter 385 pt Breite von Versalien auf Gross-/Kleinschreibung
   (`schmal-dorf.jpg` gegen `dorf-uebung-3-schritt-1.jpg`); vertretbar. Quer bricht nichts, ist aber die Notfassung:
   Meldung und Bestwert als nackte Schrift auf Sand (Bestwert 9 px), Knopf 4 pt von der Oberkante, kein Wagen, keine
   Zahlen (`quer-abschluss.jpg`, `quer-karte-bestwert.jpg`); das Band deckt die vordere Brettkante (`quer-dorf.jpg`).
9. **Zweite Zeile des Hauptknopfs: lesbar, an der Untergrenze.** 11 px, Schnitt 300, 0,22 em, 66 %
   (`menue.css:149`). Im Standbild klar (`menue-mitten-im-spiel.jpg`); bei Tageslicht am Gerät würde ich Schnitt 400
   oder 80 % prüfen.

## Was zur 8 fehlt (nach Wirkung am Handy)

1. **Start und Marke.** Leere erste Sekunden, Startbild ohne Motiv, zwei Schriftzüge im Übergang (G7, U-E1, U-E2, G4).
   Gross: der erste Eindruck. → **P7b**. Trägt nur, wenn P7b ein Entwurf ist und kein Aufräumen.
2. **Reise und Kicker.** Oval hinter dem Text, Kicker 10 px / 58 %, schwarze Scheiben (G2, G5, G8). Gross bis mittel:
   bei jedem Weltwechsel. → **P9b**. Der Einstiegssatz im Dorf (Neues 7) hängt an derselben Regel
   (`.caption.mitte::before`) und sollte in P9b ausdrücklich mitgeprüft werden; im Paket steht er nicht.
3. **Sternkarte des Menüs wie die der Übersicht.** Ring frei von der Zahl (auch am Scheitel des Atmens), Etiketten
   10 px. Mittel: der zweite Bildschirm, den jeder sieht. → **keinem Paket zugeordnet**; klein.
4. **Kopfzeile am Vulkan (und Planet hinter dem «D»).** Mittel: zwei von sechs Welten. → **keinem Paket zugeordnet**.
   Mit dem Schleier ist es ausgereizt; es bräuchte einen Eingriff am Hintergrund (Adern und Planet unter der Kopfzeile
   dämpfen oder verschieben).
5. **Band: «Weiter» und Satz.** Kein Wort allein auf der dritten Zeile (Knopf unter den Satz oder Satz kürzer). Klein
   bis mittel. → **keinem Paket zugeordnet**; P7c baut einen neuen Modus des Bands und wäre der Ort dafür.
6. **Ein Glas, eine Schriftleiter.** Band, Rezept, Hinweis und Sprachliste auf eine Dichte; Schriftgrössen auf rund
   acht Stufen ab 11 px. Am einzelnen Bild klein, im Ganzen der Unterschied zwischen «sorgfältig» und «System».
   → **keinem Paket zugeordnet** (die Spec hat die Schriftleiter gestrichen; P9b streift nur den Kicker).
7. **Sprachliste und Kopf des Menüs.** Liste dicht und auf dem Rand, «Datenschutz» leiser. Klein. → **neu**.
8. **Abgeblendete Kapsel.** Unter der Karte auf hellen und unruhigen Welten das Glas dicht lassen und nur die Zeichen
   dämpfen. Klein. → **neu**.
9. **Abschluss und Pille, Feinschliff.** 4 pt mehr Luft zwischen Wagen und Satz, Hof frei von der Schrift, Pille ohne
   Rahmen, Dorf-Abschluss im gleichen Satz wie die Welten. Klein. → **neu**. Die verdeckte Brettreihe bei 360 × 640
   wiegt mittel für kleine Geräte und ist ebenfalls keinem Paket zugeordnet.
10. **Übersicht, Kleines** (Grundlinie «POLARSTERN», Legende auf gesperrter Welt). Sehr klein. → **neu**.

Zu beachten für Welle 3: **P9a** stellt einen Knopf «Sicht zurück» links neben die Kapsel. Dort steht im Dorf «Dorf
überspringen», bei 360 pt Breite mit rund 26 pt Luft (`schmal-dorf.jpg`); das Paket braucht einen Platz, der den Rand
und die Unterkante nicht wieder aufreisst. **P10** und **P8** berühren diesen Blickwinkel nicht.

**Reicht das?** Mit P7b und P9b allein erwarte ich die 8, am unteren Rand und unter der Bedingung, dass P7b
gestalterisch trägt. Sicher wird sie mit den Punkten 3 bis 5, die klein sind und in keinem Paket stehen. Punkt 6
entscheidet nicht über die 8, aber darüber, ob sie hält, wenn Neues dazukommt.

## Lücken des Materials

- Am echten Gerät nichts: Kontrast am Poco bei Tageslicht (zweite Zeile des Hauptknopfs, Kicker, abgeblendete Kapsel,
  Kopfzeile am Meer), Armlänge, sichere Zonen mit Gestenleiste. Ton und Haptik.
- Abschluss einer Welt **mit** Bestwert (Stern vor der Zahl) und Karte der letzten Welt samt Finale und Epilog: nicht
  aufgenommen. Rückfrage «Von vorn»: nicht aufgenommen.
- Reise nur Bergwald → Meer; Ankunftssätze auf Wüste, Vulkan und im All nicht gesehen.
- Menü über einem laufenden Level bei Tag (Wüste, Meer) nur im Film `bedienung-hoch`, kein Standbild; Sprachliste nur
  über dem Menü «mitten im Spiel».
- Kopfzeile mit längstem Titel nur auf einer Welt (`kopf-laengster-titel.jpg`, hier nicht neu vermessen); bei
  360 × 640 nur Wüste und Dorf.
- Breiten unter 360 pt (320 × 568) und Schirme zwischen 640 und 860 pt Höhe ausser den Filmen (844): keine
  Standbilder. Englisch ist nicht Gegenstand.
- Start → Menü und Öffnen der Übersicht nur an einzelnen Bildern bzw. einem Bogen geprüft. Ich habe nichts gestartet
  und nicht selbst gespielt; Zeiten stammen vom Laptop.
