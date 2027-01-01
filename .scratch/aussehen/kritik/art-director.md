# Kritik am Konzept: Art Director (21.12.2026)

Geprüft wurde die erste Fassung von `spec.md`. Die Korrekturen sind in die zweite Fassung eingearbeitet.

## Urteil

Ganz umgesetzt hebt das Konzept Steine, Licht und Berührung deutlich, erreicht den Eindruck «renommiertes Studio» aber nicht sicher, weil es eine Sammlung von rund 60 Befunden ist und keine Choreografie: Die beiden wichtigsten Momente (Drehung und Lösung) werden von je drei Paketen mit widersprüchlichen Werten beschrieben, und die Regel «es gilt der bessere Vorschlag des Prüfers» löst das nicht auf. Im Kleinen ist es überladen: Eine Drehung, die einen Kristall trifft, löst nach heutigem Text rund zwölf Effekte in 600 ms aus, obwohl der Nutzer am 14.11.2026 ein Funkeln am Element nach dem Test auf dem Poco wieder entfernt hat. Im Grossen ist es zu zaghaft: Die Lichtwelle entsteht weiter in der leeren Brettmitte statt am Kristall, der Lösungsmoment steigert sich über das Spiel nicht, und Ton und Haptik, die zur Hälfte von «spektakulär» und «spürbar» gehören, stehen in Welle 3. Die Reihenfolge der Wellen stimmt im Grundsatz, aber P1 ist als ein Paket zu gross, und das zehn Sekunden lange schwarze Bild am Einstieg bleibt bis zuletzt. Mit den zwei verbindlichen Zeitleisten unten, einer Rangordnung der Effekte (Drehung, Treffer, Lösung) und einer festen Material- und Farbordnung ist das Ziel erreichbar.

## Korrekturen

### P4 (muss)

**Problem.** Der Lösungsmoment hat keine gemeinsame Zeitleiste und kein Zeitbudget. P4 verlängert ihn (Einatmen, Lichtstoss), P6 setzt die Leiste nach animation B5 weiter 1,2 s nach dem Akkord an, und P3 sperrt das Drehen, «bis die Tafel steht». Nach dem heutigen Text ergibt das im ungünstigen Fall 250 + 600 + 120 + 1200 + 420 = 2590 ms Sperre; heute sind es gemessen 1,38 bis 1,84 s bis «Gelöst». Dazu trifft der Einschlag aus P2 (Federung, Ring, zehn Funken) genau in das Einatmen aus P4, und derselbe Kristall federt innert einer halben Sekunde zweimal. Das ist ein Stapel, kein Höhepunkt.

**Änderung.** Diese Zeitleiste verbindlich in die Spec aufnehmen (T = 0: Die Front des letzten Strahls erreicht den letzten Kristall; gilt für Desktop und Handy). T+0: Einschlag am letzten Kristall wie bei jedem Treffer (Federung 1,0 auf 1,14 und zurück in 280 ms, Sockelring 0,3 auf 0,75 Einheiten in 400 ms, Trefferton, Haptik mittel), aber ohne die zehn Funken; die Raute in der Kopfzeile füllt sich; die Drehsperre beginnt. T+0 bis T+250: Einatmen, alle Strahlen von 100 auf 70 Prozent, Bloom auf 85 Prozent, der Trefferstern tritt zurück, kein neuer Ton, kein Teilchen, die Kristalle schrumpfen nicht (die 92 Prozent aus animation B2 entfallen). T+250: Der Lichtstoss startet an allen Lampen, Tempo mindestens 40 Einheiten je Sekunde und so hoch, dass der längste Weg in höchstens 400 ms durchlaufen ist; Paketlänge mindestens 0,7 Einheiten und mindestens Tempo durch 30; Hof mal 1,8, Breite mal 1,5, Kern höchstens mal 1,3; hinter dem Paket stehen die Strahlen wieder auf 100 Prozent. T+250 bis T+650: Jeder Kristall antwortet bei Ankunft seines Pakets (Stauchen 60 ms auf 85 Prozent Höhe, Strecken 90 ms auf 135 Prozent, Ausfedern 250 ms) mit 20 bis 30 Funken seiner Farbe, zusammen höchstens 90, Lebensdauer höchstens 1,2 s; Töne mit mindestens 80 ms Abstand. Letzte Antwort plus 120 ms, spätestens T+770: Akkord als einziger Höhepunkt; im selben Bild Bloom plus 65 Prozent (Anstieg 120 ms) mit Radius 0,85, Start der Lichtwelle der Welt, Haptik «gelöst». Akkord bis Akkord+1100: Die Welle läuft mit 6,5 Einheiten je Sekunde; wo der Ring ein Element erreicht, blitzt dessen Strichring oder roter Rand 120 ms; im All glüht die Gravur 1,2 s nach. In dieser Zeit beginnt nichts Neues. Akkord+900, spätestens T+1670: Die Glasleiste steigt 12 px in 420 ms; «Weiter» ist ab ihrem ersten Bild bedienbar (auch mit Enter), die Drehsperre endet hier, ein einzelner leiser Glockenton; 120 ms später blenden die Zahlen ein, nur die Drehungen zählen in 300 ms hoch. Ab T+2400: Ruhe, nur noch der Nachklang des Bretts. Budget als Abnahmekriterium: vom letzten Strahl bis «Weiter» bedienbar höchstens 1,7 s (nie länger als heute), von «Weiter» bis spielbar höchstens 1,4 s. Abschluss einer Welt: gleich bis zum Akkord, dann die grosse Tafel erst ab Akkord+1600 (Satz 0, Linie +180, Kleiner Wagen +320, Knopf +700 ms). Im Dorf dieselbe Zeitleiste, die Leiste trägt den Satz statt der Zahlen.

**Beleg.** spec.md:87, :90-91, :109-110; gutachten/licht.md:63 (Einatmen 0,25 s), animation.md:63 (Puls gedeckelt auf 0,6 s, Kristalle 92 Prozent), animation.md:123 (Beginn bei 1,2 s), oberflaeche.md:44 (420 ms); src/seite/levelfluss.js:31-41 (step 0,2, chordPause 0,12, panelDelay 1,2); src/seite/brett/brett.js:70 (6,5 Einheiten je Sekunde); material/filme.md:15-19 (1,38 s, 1,50 s, 1,84 s); Bogen material/boegen/welt-3-loesen.jpg (Tafel bei 17,33 s mitten im Nachklang über dem Brett).

### P3 (muss)

**Problem.** Die Drehung, die der Spieler tausendfach sieht, ist als Stapel beschrieben. Zusammen mit P2 feuern bei einer Drehung mit Treffer: Druckzustand, Tonpaar, Klack, Blitz des Strichrings, Lichtring am Boden, Welle um den Finger, Feder, Komet, Abfliessen, Blitze an jeder Umlenkung, Federung des Kristalls, Sockelring, zehn Funken, Stern, Trefferton. Zwei Ringe (Boden 0,5 auf 0,8 Einheiten und Finger 22 auf 38 px) sind dieselbe Idee doppelt, drei Töne fallen in 90 ms, und die Vorwegnahme gibt es zweimal (Senken beim Drücken und zwei Bilder Gegendrehung). Wann der neue Strahl startet, steht nirgends; heute startet er nach 170 ms.

**Änderung.** Eine Rangordnung in die Leitplanken schreiben: Die Drehung hat genau einen Lichtakzent, zwei Töne und einen Haptik-Impuls, keine Teilchen und nichts über der Bloom-Schwelle ausser dem Ringblitz; Teilchen gibt es erst beim Treffer; Bloom-Stoss und Welle nur bei der Lösung; Kamera nur beim Abschluss einer Welt. Dazu diese Zeitleiste verbindlich (R = 0: Loslassen). Beim Drücken, im selben Bild: Strichring auf das 1,8-Fache; am Desktop senkt sich das Drehteil aus der Schwebe-Hebung (0,04) in 60 ms auf 0; kein Ton, keine Haptik; wird aus dem Drücken ein Kameraziehen, in 120 ms zurück. Langes Drücken: Ring mit 36 px Halbmesser füllt sich von 120 bis 450 ms. R+0: Die Logik dreht, die Feder startet, erster Glaston (Tonpaar aufwärts für vorwärts, abwärts für rückwärts); keine Gegendrehung. R+70 (erster Durchgang durchs Ziel) ist das Einrasten, alles im selben Bild: Strichring auf das 2,5-Fache für 120 ms; ein einziger Ring läuft am Boden aus, am Desktop 0,5 auf 0,8 Einheiten in 200 ms, bei Berührung bis 1,1 Einheiten in 350 ms, damit er unter dem Finger hervorkommt (die Welle in Pixeln entfällt); zweiter Ton des Paars an Stelle des Klacks; Haptik leicht; hier startet der neue Strahl (Verzögerung von 170 auf 70 ms) und hier beginnt das alte Licht stromabwärts abzufliessen. R+90: Scheitel höchstens 5 Grad über dem Ziel, bei schnellen Folgen nur beim letzten Klick. Ab R+70: Komet an der Front mit Tempo 30 (Anstieg 0,15, Schweif 0,75 Einheiten, Hof mal 1,6, Kern höchstens mal 1,4), Blitze an Umlenkungen wie heute mit 12 Prozent Weiss, keine Ticks; das alte Licht ist spätestens 300 ms nach R+70 fort, dazu 150 ms Nachglimmen bei 30 Prozent. R+340: Das Drehteil ruht. Bei Ankunft an einem Kristall (meist R+150 bis R+400, nur beim echten Wechsel auf «getroffen», je Kristall höchstens einmal in 400 ms): Stern blüht 170 ms und tritt in 400 ms zurück, Federung auf 1,14 in 280 ms, Sockelring 0,3 auf 0,75 Einheiten in 400 ms, zehn Funken in Strahlrichtung für 500 ms, Trefferton, Haptik mittel. Spätestens 500 ms nach der Ankunft, in der Regel bei R+900, steht alles still; eine Drehung ohne Treffer ist bei R+520 vorbei.

**Beleg.** spec.md:75-76, :81-85; gutachten/animation.md:43 (5 Grad, Klack bei 90 ms, Gegendrehung, Bodenring), steuerung.md:43 (Tonpaar, 3 Grad nur beim letzten Klick), steuerung.md:83 (Welle 22 auf 38 px), licht.md:83 (Komet, Einschlag); src/seite/brett/feld.js:251-254 (Dauer 0,26 s, beamDelay 0,17 s).

### Vorgehen (muss)

**Problem.** Die Regel «wo ein Befund genannt ist, gelten die Werte des besseren Vorschlags des Prüfers» ist nicht ausführbar, weil mehrere Pakete Befunde aus verschiedenen Gutachten nennen, deren Prüfer sich widersprechen. Weigerung in P3: seitliches Rütteln um 0,09 Einheiten bei 9 Hertz über 360 ms ohne Eindrücken, gegen Wackeln um 0,15 Radiant über 0,5 s mit 4 Prozent Einfedern, gegen Wackeln um 0,22 Bogenmass. Strahl in P2: Tempo 30 gegen Versuch mit 22, Ring 0,3 auf 0,75 in 400 ms mit zehn Funken gegen 0,3 auf 0,7 in 250 ms mit acht, Abfliessen ohne Grenze gegen höchstens 0,3 s. Leiste in P6: Knopf zuerst und beide Zahlen in 400 ms gegen Leiste als Ganzes und nur Drehungen in 300 ms. Hand: 80 Prozent in P5 gegen 85 Prozent aus oberflaeche G8 in P6. Der Umsetzer müsste raten.

**Änderung.** Die Regel ersetzen: Je Paket steht in der Spec eine Wertetabelle mit genau einem Wert je Grösse und der Quelle; wo zwei Prüfer abweichen, entscheidet die Spec ausdrücklich. Für Drehung und Lösung gelten die beiden Zeitleisten dieser Prüfung. Festlegen: Weigerung als seitliches Rütteln nach animation B7 (auf dem Handy mit rotem Ring, der wie beim Einrasten bis 1,1 Einheiten ausläuft, dazu der dumpfe Doppelschlag); die Werte aus spielfluss Z11 und steuerung E4 entfallen, aus Z11 bleibt nur das Abdunkeln des Lichtkegels für 0,5 s im Dorf. Hand auf dem Handy 80 Prozent, ein Wert.

**Beleg.** spec.md:9-10; gutachten/animation.md:163, spielfluss.md:243, steuerung.md:83; licht.md:83 gegen animation.md:83 und licht.md:227-235; animation.md:123 gegen oberflaeche.md:44; spielfluss.md:203 gegen oberflaeche.md:182.

### P8 (muss)

**Problem.** Das Leitbild verlangt, dass ein Stein «sichtbar, hörbar und spürbar» einrastet, aber Haptik und die Töne für Aufbau, Tafel und Lichtwelle stehen in Welle 3. Auf dem Handy liegt P3 fast ganz unter dem Finger: Der Strichring hat 0,35 Einheiten Halbmesser, also rund 13 px im Hochformat; das Senken um 0,015 Einheiten ist unter einem Pixel; 5 Grad Überschwingen sind an der Spitze des 0,92 breiten Spiegels 0,04 Einheiten, also 1,5 px. «Glas hat Gewicht» kann auf dem Handy nur aus Licht ausserhalb des Fingers, Ton und Haptik kommen. Zudem würde der Nutzer in Welle 1 Zeitabläufe stumm abnehmen, die mit Ton später neu abgestimmt werden müssen; animation B4 nennt den Ton ausdrücklich als Teil des Levelwechsels.

**Änderung.** Die drei Haptik-Signale der Android-App (Einrasten leicht, Treffer mittel, Weigerung als Doppelimpuls, dazu «gelöst») nach P3 in Welle 1 ziehen. Jedes Paket bringt die Töne seiner eigenen Bewegung mit: P3 das Tonpaar und den Doppelschlag der Weigerung, P4 die Ticks je Gruppe im Aufbau und die drei absteigenden Töne im Abbau, P6 den Glockenton der Leiste und den Tastenton. In P8 bleibt nur der Stoffklang der Lichtwelle je Welt. In P3 festhalten, dass auf Geräten mit Finger das Senken und das Überschwingen nicht als Wirkung zählen und die Abnahme auf dem Poco am auslaufenden Ring, am Ton und an der Haptik hängt.

**Beleg.** spec.md:36-37, :124-125; gutachten/animation.md:43 (Gegenprüfung B1: Einsinken ein Pixel oder weniger; im Hochformat rund 38 px je Einheit), animation.md:103 (Ton als Punkt 4 des Levelwechsels), animation.md:205 (Titel B10); src/seite/eingabe.js:200-206 (Halbmesser des Strichrings); Bild material/standbilder/handy-welt-3-vor.jpg (Steine rund 20 px).

### P1 (muss)

**Problem.** P1 verlangt «ein Kantenlicht im Shader der geteilten Materialien». Der Prüfer von elemente E1 hat genau das verworfen (helle Kontur durch echte Fasen «statt durch ein Kantenlicht»), weil es auf flachen Oberseiten in der steilen Handy-Ansicht unter 1 Prozent wirkt und weil ein heller Rand nach Blickwinkel heute das Zeichen für «du zeigst darauf» ist. Ein dauerhaftes Kantenlicht entwertet das Schweben-Zeichen. Zugleich nennt P1 licht L7, dessen Prüfer «eine Umgebung je Weltgruppe» vorschlägt, während P1 und «Zurückgestellt» neue Umgebungstexturen ausschliessen.

**Änderung.** Das Kantenlicht aus P1 streichen; die helle Kante kommt allein aus den Fasen in satiniertem Silber (mindestens 0,03 breit). licht L7 aus der Befundliste von P1 nehmen und nur seinen Inhalt übernehmen, der ohne Textur geht: Die drei Farben je Welt (Boden, Horizont, Zenit) zuerst im Vulkan zeigen, wo der orange Schein von unten am meisten bringt.

**Beleg.** spec.md:57-61, :134; gutachten/elemente.md:43 (dritter Schritt des besseren Vorschlags) und die Gegenprüfung zu E1 (elemente.md:25-42); licht.md:163; src/seite/eingabe.js:159-168 (Material des Rands beim Schweben).

### Leitbild (sollte)

**Problem.** Es fehlt eine Ordnung, welche Farbe und welches Material was bedeutet; die Pakete entscheiden sie einzeln und verschieden. P1 macht alles Metall kühl silbern, oberflaeche G3 will «Gold allein der Führung», spielfluss Z4 will «Mit Noa üben» im Gold des «Weiter»-Knopfs. Die Kopfschiene jedes Spiegels soll einen Streifen «in Farbe und Helligkeit des Strichrings» tragen, also auch auf festen Spiegeln das Zeichen für «drehbar». Das Glas bekommt 30 Prozent Horizontfarbe; in der Wüste ist das Sandfarbe auf Sand, wovor der Prüfer Licht warnt (höchstens 20 Prozent, Spiegel tarnen sich auf Sand).

**Änderung.** Ins Leitbild eine Tabelle aufnehmen: brünierter Stahl und Schiefer sind die Masse; satiniertes kühles Silber ist jede Kante und Fassung; kühlweisses Eigenlicht heisst nur «drehbar»; Rot heisst nur «fest» und «nein»; Gold (#ffd98a) gehört nur Noa und der Führung (Band, Hand, «Mit Noa üben»), alle anderen Hauptknöpfe sind weiss; die sechs Spielfarben trägt nur Licht (Strahl, Linse, Kristall, Filter, Pfeil), nie Metall. Daraus folgt: Der leuchtende Streifen der Kopfschiene nur auf drehbaren Spiegeln, feste Spiegel bekommen die Schiene in satiniertem Silber ohne Eigenlicht. Das Spiegelglas auf den Tagwelten höchstens zu 20 Prozent und mit der Zenitfarbe statt der Horizontfarbe tönen.

**Beleg.** spec.md:58-65, :112, :120; gutachten/elemente.md:83 (Streifen in Farbe des Strichrings), elemente.md:63 (30 Prozent Horizont), licht.md:163 und licht.md:269 (höchstens 20 Prozent, Tarnung auf Sand), oberflaeche.md:66-83 (G3), spielfluss.md:103; src/stil/oberflaeche.css:58-75 (Gold der Führung); Bild material/nah/welt-3-nah.jpg.

### P4 (sollte)

**Problem.** Der Höhepunkt bricht die Kette von Ursache und Wirkung, die das Leitbild verspricht. Der Lichtstoss läuft von der Lampe zum Kristall, danach entsteht die Lichtwelle «wie heute» in der Brettmitte, wo oft kein Stein steht. Im Bogen der Wüste taucht der Ring bei 15,93 s in der leeren Mitte auf, die Kristalle stehen links und rechts aussen. Hier ist das Konzept zu zaghaft.

**Änderung.** Als Variante für den Nutzer bauen: Die Welle entspringt am Kristall, der zuletzt antwortet (ein Uniform für den Mittelpunkt an den Stellen der Brett-Shader, die heute mit dem Abstand zur Mitte rechnen; die Reichweite wächst um den Abstand des Kristalls zur Mitte, das Tempo bleibt). Gegen «Mitte» in Bergwald und Wüste zeigen. Wird sie verworfen, als Brücke mindestens die Sockelringe aller Kristalle beim Akkord gleichzeitig auslaufen lassen (0,3 auf 1,2 Einheiten in 300 ms).

**Beleg.** spec.md:90-91; gutachten/animation.md:45-63 (Beobachtung B2 und Gegenprüfung: brett.js:415, :500, :1027, :1191, :1382, :1466, :1743); Bogen material/boegen/welt-3-loesen.jpg (15,93 bis 16,53 s).

### P4 (sollte)

**Problem.** Der Lösungsmoment steigert sich nicht über das Spiel. P6 unterscheidet Level und Weltabschluss nur in der Tafel; auf dem Brett geschieht bei Level 1 und beim letzten Level einer Welt dasselbe, und die Kamera steht immer still. Die vom Prüfer zugelassene kleine Rückfahrt der Kamera fehlt im Konzept ohne Begründung; sie steht auch nicht unter «Zurückgestellt».

**Änderung.** Drei Stufen festschreiben. Level: Zeitleiste wie oben, Kamera ruht. Abschluss einer Welt: zusätzlich weicht die Kamera ab dem Akkord in 900 ms um 3 Prozent zurück (nicht in Welten mit Halt vor dem Land) und bleibt dort bis «Weiter», die grosse Tafel mit dem Kleinen Wagen folgt, und die Rückfahrt geht in die Reise über. Finale: unverändert. Die Rückfahrt als Variante gegen «ohne» zeigen.

**Beleg.** spec.md:89-95, :109-110, :132-136; gutachten/animation.md:63 (Punkt 5: Kamera 3 Prozent in 900 ms als Versuch), oberflaeche.md:254-266 (kein Unterschied zwischen Level und Welt); src/seite/kamera.js:38 (Vermerk zum früheren Pumpen).

### P1 (sollte)

**Problem.** P1 fasst zehn Befunde an acht Steinarten zusammen und ist damit nicht «einzeln abnehmbar»; es ändert alle Referenzbilder auf einmal. Es springt beim Kristall gleich auf die zweite Stufe (eigene Umgebung mit drei Lichtleisten), die der Prüfer Elemente nur vorsieht, «wenn die erste nicht reicht». Fasen von 0,03 Einheiten sind am Desktop rund 3 px; ohne die entschiedene Kantenglättung flimmern sie, und die Vorschau wird am falschen Bild beurteilt.

**Änderung.** P1 teilen. P1a (zuerst, klein): Materialwerte der dunklen Massen, Kopfschiene des Spiegels, Deckel des Prismas weg, Linse in der Lampenfarbe, Blocker heller mit Kappe, Kristall in der ersten Stufe (satte Körperfarbe, echte Tafel). P1b: Fasen an Sockel und Teller, Rahmen und Glas des Spiegels, gefastes Prisma, Filter als Laterne, Kombinator, Schauglas; die zweite Stufe des Kristalls nur, wenn die erste in der Vorschau nicht reicht. Vorher MSAA 4 aus dem anderen Branch nach feature/aussehen holen, damit die Vorher/Nachher-Bilder im Zielzustand entstehen.

**Beleg.** spec.md:50-51, :57-71; gutachten/elemente.md:103 (zwei Stufen beim Kristall), elemente.md:267-286 (Reihenfolge des Prüfers nach Wirkung je Aufwand; «Aufnahmen mit der entschiedenen Kantenglättung» als fehlendes Material).

### Vorgehen (sollte)

**Problem.** Die Reihenfolge schiebt zwei Dinge zu weit nach hinten und ordnet Welle 1 nicht. Der Auftrag nennt den Spielfluss zuerst, aber 95 s bis zur ersten Drehung und bis zu zehn Sekunden schwarzes Bild nach «Üben» bleiben in Welle 3; ein schwarzes Bild dieser Länge wirkt stärker nach Hobby als jeder Mangel an den Steinen. In Welle 1 fehlt eine Reihenfolge, obwohl P4 auf P2 (Puls im Strahl-Shader) und P3 (Ringblitz, Sperre) baut und drei Pakete denselben Kristall anfassen (P1 Aussehen, P2 Einschlag, P4 Antwort).

**Änderung.** Welle 1 in dieser Folge: P1a, dann aus P2 die Farbe auf Sand (licht L1), dann P3 mit Haptik, dann der Rest von P2 (Komet, Einschlag, Abfliessen), dann P4, zuletzt P1b. Die Choreografie des Kristalls (Treffer 1,14, Antwort 0,85 und 1,35, es gilt jeweils der grössere Ausschlag) gehört einem Paket, nämlich P2; P4 ruft sie nur auf. Aus P7 nach Welle 2 vorziehen: kein schwarzes Warten nach «Üben», das Angebot mit «Mit Noa üben» als Hauptknopf und der gekürzte Prolog mit dem wirksamen ersten Tippen. Der neue Startbildschirm bleibt in Welle 3.

**Beleg.** spec.md:3-5, :19, :55, :97, :115-122; gutachten/spielfluss.md:289-303 (Reihenfolge des Prüfers), oberflaeche.md:202 (schwarzes Bild verkürzen), animation.md:289 (empfohlene Reihenfolge).

### Vorgehen (sollte)

**Problem.** Das Konzept übergeht einen Entscheid des Nutzers, der gegen seine Richtung spricht: Das Funkeln am Element als Rückmeldung je Schritt hat er nach dem Test auf dem Poco am 14.11.2026 wieder entfernt. P1 bis P4 fügen Ringblitz, auslaufenden Ring, Funken bei jedem Treffer und reihum blitzende Facetten hinzu, dazu bleibt der Sternblitz der Kristalle alle 2,5 bis 4 s. Die Abnahme «durch Fable anhand der Bilder» kann Bewegung, Takt und Gefühl nicht beurteilen; die Gutachten nennen lückenlose Filme mit 60 Bildern je Sekunde, Tonspur und echtes Handy als fehlendes Material.

**Änderung.** Jedes Paket von Welle 1 in zwei Stärken zeigen (zurückhaltend und voll), zuerst auf dem Poco. In Ruhe nur eine Art Glitzern je Kristall: entweder der Sternblitz oder die wandernden Facetten, nicht beides. Abnahme der Bewegung nur an lückenlosen Filmen mit 60 Bildern je Sekunde und Ton in Handygrösse, geprüft gegen die beiden Zeitleisten (jede Marke höchstens ein Bild daneben), und am Gerät durch den Nutzer; Standbilder gelten nur für P1.

**Beleg.** CONTEXT.md:470-472 (Funkeln abgelöst nach dem Poco-Test); spec.md:66-67, :140-142; gutachten/animation.md:293-302 und licht.md:273-280 (fehlendes Material); gutachten/elemente.md:103 (Sternblitz bleibt).

### P3 (kann)

**Problem.** Der Strichring trägt nach dem Konzept neun Bedeutungen: Dauerzeichen «drehbar», Puls zum Levelbeginn, Schweben, Drücken, Einrasten, Ankunft der Lichtwelle, Antwort auf zu frühes Tippen im Aufbau, Quittung beim Neustart und Antwort während der Sperre im Lösungsmoment. Ohne Abstufung liest der Spieler alles als dasselbe Aufleuchten. Ein Druckzustand ohne Drehung während der Feier sieht wie ein Fehler aus.

**Änderung.** Eine Helligkeitsleiter festlegen: Ruhe 1,0; Schweben 1,4; Drücken 1,8; Einrasten 2,5 für 120 ms; Welle und Neustart 1,8 als laufender Puls. Der auslaufende Ring am Boden ist allein dem angenommenen Zug vorbehalten, der rote Ring allein dem «Nein». Während der Feier zeigt ein Tippen auf das Brett keinen Druckzustand, sondern lässt nach dem Akkord die Leiste sofort erscheinen.

**Beleg.** spec.md:81-87, :94-95; gutachten/steuerung.md:227-240 (Druckzustand in der Sperrzeit), steuerung.md:123 (Quittung beim Neustart), animation.md:63 und :275-287 (Ringblitz bei Welle und bei frühem Tippen); src/seite/eingabe.js:196-222.

## Was fehlte

- Eine Rangordnung der Effekte als Leitplanke: was eine Drehung, ein Treffer und eine Lösung höchstens einsetzen dürfen. Ohne sie wächst jedes Paket für sich und der Höhepunkt verliert den Abstand zum Alltag.
- Die Regel für schnelle Klickfolgen: welche Effekte sich zusammenfassen (Ringblitz und auslaufender Ring höchstens alle 200 ms, Überschwingen nur am Ende, Einschlag je Kristall höchstens alle 400 ms). Im Konzept steht nur die Feder.
- Der Zustand «falsches Licht am Kristall»: wie er aussieht und ob er einen Einschlag bekommt. P2 beschreibt nur den richtigen Treffer; für die Lesbarkeit des Rätsels ist der falsche ebenso wichtig.
- Die Fassung «weniger Bewegung» für das Brett: welche Teile der beiden Zeitleisten dann entfallen (Feder, Funken, Lichtstoss, Rückfahrt der Kamera) und was bleibt (Ringblitz, Ton, Leiste sofort).
- Die Würfel-Level und die Eishöhle: Kein Paket sagt, ob die neuen Steine, der stehende Filter, der Lichtstoss und die Zeitleiste dort gelten. Die Gutachten hatten dazu kein Material.
- Der Übergang vom Band der Führung zur Glasleiste im Dorf: Beide stehen am selben Ort. Es braucht einen Wechsel an Ort und Stelle (Inhalt blendet in 180 ms, die Fläche bleibt), sonst stehen zwei Glasflächen nacheinander auf.
- Ein Massstab für das Ziel: Das Konzept nennt die Noten 5 bis 6,5 von heute, aber keine Zielnote und keine Nachprüfung. Nach Welle 1 dieselben sechs Blickwinkel mit denselben Drehbüchern neu benoten lassen.
- Die Töne der neuen Schläge im Lösungsmoment: ob das Einatmen still ist, wie der Lichtstoss klingt und wie die Antworten bei mehr als vier Kristallen in den Akkord aufgehen.

## Entscheide des Nutzers

- Stärke des Überschwingens beim Drehen: ohne, 3 Grad oder 5 Grad. Empfehlung: 5 Grad am Desktop; auf dem Handy trägt nicht die Feder, sondern der auslaufende Ring, der Ton und die Haptik, dort also gegen «ohne» prüfen.
- Ursprung der Lichtwelle: Brettmitte wie heute oder der Kristall, der zuletzt antwortet. Empfehlung: am Kristall, als Variante in Bergwald und Wüste neben der heutigen Fassung ansehen, weil die Wellen abgenommen sind.
- Tippen auf das Brett während der Feier: dreht weg wie heute, ist gesperrt oder lässt die Leiste sofort erscheinen. Empfehlung: Bis zum Akkord geschieht nichts, danach holt ein Tippen die Leiste sofort; nach der Leiste darf weiter gedreht werden und «Weiter» bleibt stehen.
- Haptik schon in Welle 1 zusammen mit dem Drehen statt in Welle 3. Empfehlung: ja, weil das Einrasten auf dem Handy sonst unter dem Finger liegt; braucht den Test auf dem Poco.
- Leuchtender Streifen auf der Kopfschiene nur bei drehbaren Spiegeln, feste Spiegel mit silberner Schiene ohne Eigenlicht. Empfehlung: ja, das schärft die Regel «weisses Licht dreht, roter Rand steht fest».
- Gold nur für Noa und die Führung: «Mit Noa üben» in Gold, «Weiter» im Level und alle anderen Hauptknöpfe in Weiss. Empfehlung: ja.
- Rückfahrt der Kamera um 3 Prozent nur beim Abschluss einer Welt. Empfehlung: als Variante gegen «ohne» zeigen; im Level bleibt die Kamera in jedem Fall ruhig.
- Einstieg vorziehen: kein schwarzes Warten nach «Üben», Angebot mit Hauptknopf und gekürzter Prolog schon in Welle 2, der neue Startbildschirm bleibt in Welle 3. Empfehlung: ja.
- Stärke der Effekte insgesamt: Nach dem entfernten Funkeln vom 14.11.2026 jedes Paket von Welle 1 in einer zurückhaltenden und einer vollen Fassung auf dem Poco ansehen. Empfehlung: Drehung zurückhaltend, Treffer und Lösung voll.
- Glitzern der Kristalle in Ruhe: der heutige Sternblitz alle 2,5 bis 4 s oder die neuen wandernden Facetten. Empfehlung: die Facetten, der Sternblitz entfällt, damit das Brett in Ruhe wirklich ruhig ist.
