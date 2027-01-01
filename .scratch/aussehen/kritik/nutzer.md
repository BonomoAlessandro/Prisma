# Kritik am Konzept: Anwalt des Nutzers (21.12.2026)

Geprüft wurde die erste Fassung von `spec.md`. Die Korrekturen sind in die zweite Fassung eingearbeitet.

## Urteil

Das Konzept hält seine eigene Leitplanke «Veredeln, nicht ersetzen» nicht durch: An mindestens neun Stellen greift es in etwas ein, das der Nutzer ausdrücklich gewählt oder auf dem Poco abgenommen hat (strikte Sperre, Titel und Sätze der Übungen, dunkler Saum, Wackeln der Weigerung, Kopfzeile vom 09.11., Texte des Prologs, Angebot, entferntes Funkeln, Lichtwellen), und nennt das nirgends als Eingriff. Die Gutachten haben diese Risiken fast alle benannt («braucht sein Ja», «als Vergleich zeigen»); im Konzept sind sie zu festen Inhalten der Pakete geworden. Das Verfahren «Paket annehmen oder streichen, Abnahme durch Fable anhand der Bilder» passt nicht zur Arbeitsweise des Nutzers, der bisher immer aus Varianten gewählt und auf dem Poco abgenommen hat; genau so entstand die verworfene Überarbeitung der Wellen am Strand. In dieser Form ist das Konzept nicht baureif: Sieben Fragen muss der Nutzer vor dem Bau entscheiden, P7 enthält zudem drei neue Funktionen, die kein Aussehen sind. Unbedenklich und sofort baubar sind nur die Teile ohne Geschmacksrisiko (Antwort im ersten Bild, Druckzustand der Knöpfe, kein Schwarz nach «Üben», Füllring beim langen Drücken).

## Korrekturen

### Vorgehen (muss)

**Problem.** Die Abnahme passt nicht zur Arbeitsweise des Nutzers. (a) «Jedes Paket annehmen oder streichen» ist zu grob: P1 bündelt rund zehn Änderungen an sieben Elementen, er kann die Filter-Laterne nicht ablehnen und die Kopfschiene behalten. Bisher wählte er immer aus drei bis acht Varianten (Bretter, Lichtwellen, Hand, Strahlen, Texte, Ladezeichen, Schrift). (b) «Nichts geht nach main, bevor der Nutzer das Paket gesehen hat»: Gesehen ist kein Go. (c) Die Abnahme auf dem Poco fehlt ausser bei P8, obwohl jede frühere Abnahme dort geschah und Filme aus Desktop-Chrome die 20 Pixel grosse Drehung unter dem Finger, die Hand, den zweiten Kegel und die Energie nicht zeigen. (d) «Gestalterische Abnahme durch Fable anhand der Bilder» steht dort, wo bisher die Wahl des Nutzers stand. (e) MSAA 4 liegt uncommittet im anderen Arbeitsbaum; die Vorschauen von feature/aussehen zeigen Fasen von 0,03 und die Kopfschiene ohne die entschiedene Kantenglättung.

**Änderung.** Abschnitt «Vorgehen» neu schreiben: Jede einzelne Änderung hinter einem Schalter in der Adresse (wie ?spiegel=alle, ?ruhetakt), alt bleibt Standard, bis der Nutzer wählt. Geschmacksfragen als Vergleich mit zwei bis vier Varianten im Format der früheren Wahl. Je Paket ein Stand für den Poco mit eigener APP_VERSION und Beobachtungsfragen im Ticket. Fable ist Vorfilter, nicht Abnahme. «Merge nach main und Push nur auf das Go des Nutzers», Commits wie bisher. Kantenglättung zuerst nach main, dann feature/aussehen darauf setzen.

**Beleg.** .scratch/aussehen/spec.md:50-51 und 140-142; .scratch/tutorial-neu/STAND.md Abschnitt «Arbeitsweise»; PLAN.md:126 (Poco-Abnahme), 218-227 (Wahl aus vier Varianten); git: feature/kantenglaettung zeigt auf 44ccfe0 und ist schon in HEAD, die MSAA-Änderungen stehen nur im Status des anderen Arbeitsbaums

### P5 (muss)

**Problem.** «Letzter Schritt von Übung 4 ohne Sperre» hebt die strikte Führung auf, die der Nutzer im Grilling vom 14.11.2026 gewählt und auf dem Poco abgenommen hat. Sie holt genau das Problem zurück, das die Spec als Grund für die Sperre nennt: «Wer etwas anderes dreht als das Markierte, steht vor einem Satz, der nicht mehr zum Brett passt.» Im freien Schritt kann der Spieler den Spiegel (3,1) wegdrehen, der Kristall (3,3) verliert sein Gelb, und der Satz zum Kombinator stimmt nicht mehr. Das Gutachten selbst stuft die Wirkung als gering ein.

**Änderung.** Aus P5 streichen und als Frage vor dem Bau führen. Empfehlung: Die Sperre bleibt in allen Schritten; der zweite Lichtkegel auf dem Ziel erfüllt den Zweck. Falls der Nutzer den freien Zug doch will, erst nach dem offenen Test mit einer fremden Person und mit dem Test «keine Sackgasse unter erlaubten Handlungen» für den freien Schritt.

**Beleg.** .scratch/tutorial-neu/spec.md:19 und 56-64; CONTEXT.md:195-201 («Sperre»); src/daten/level.js:135-141; gutachten/spielfluss.md Z9 (Prüfer: Wirkung gering, «Hand sofort» und Sperre nach dem Poco-Test gewählt)

### P2 (muss)

**Problem.** «Farbiger Saum und Bodenschein» ersetzt den «Dunklen Saum», den der Nutzer am 10.11.2026 aus vier Varianten gewählt hat, und verschiebt den Abgleich «alle Strahlen gleich dick» (BEAM_EVEN, sein Wunsch vom selben Tag). Das Konzept führt es als festen Inhalt. Der Prüfer konnte nicht klären, ob unter den vier Varianten schon eine farbige war; dann wäre der Vorschlag bereits einmal abgelehnt. Das ist dasselbe Muster wie die verworfenen Wellen am Strand: eine auf dem Papier bessere Fassung von etwas, das er gewählt hat.

**Änderung.** Vor dem Bau die Vorschau vom 10.11. (Artifact 4bkF9EMhK9UgfWYxuogP3w) öffnen und im Konzept festhalten, welche vier Varianten es waren. Bau nur hinter einem Schalter mit drei Stufen (heute; schmaler farbiger Anteil; dazu getönter Bodenschein). Vergleich im Format von damals: sieben parallele Strahlen auf Strand, Dorf und Milchstrasse, dazu Wüste und eine Kreuzung Rot mal Grün, Desktop und Poco. Der neue Abgleich von BEAM_EVEN gehört zum Paket. Der dunkle Saum bleibt Standard, bis der Nutzer wählt.

**Beleg.** PLAN.md:218-227; git 0f25004 («Gewählt aus vier Varianten: Dunkler Saum»); src/seite/brett/strahlen.js:55-69; gutachten/licht.md L1 Risiko und Gegenprüfung

### P5 (muss)

**Problem.** Das Konzept setzt neue Titel («Drei Farben», «Buntes Glas», «Zwei Lampen»), 12 bis 13 neue Schritte mit neuen Sätzen, einen Kamera-Schritt und den Wegfall des Neustart-Hinweises als beschlossen. Die Titel Brechung, Farbenlehre und Mischung stehen in der Tabelle des Grillings vom 14.11.; alle Sätze hat der Nutzer am 13.11. über eine Vergleichsseite in der Tonlage «Vorgelesen» gewählt. Kamera und Neustart sind in der Übergabe ausdrücklich offen («Entscheid nach dem Test»), mit seinem Einwand, dass sonst niemand den Neustart-Hinweis sieht. «Tafel ohne Zeit und Drehungen» verlangt zudem, die Bestwerte der Übungen aus der Übersicht zu nehmen (Entscheid 24 der Geschichte); das steht nicht im Konzept.

**Änderung.** P5 beginnt mit einer Vergleichsseite alt gegen neu für alle Titel und Sätze, deutsch und englisch, wie bei PLAN 1a.2; gebaut wird erst nach seiner Wahl. Im Konzept festhalten: Schlüssel und Bestwerte bleiben, höchstens vier Schritte je Übung, höchstens 18 Wörter. Kamera-Schritt, Neustart-Hinweis und Zahlen der Übungen in der Übersicht als eigene Fragen führen.

**Beleg.** PLAN.md:343-350 und 351-362; .scratch/tutorial-neu/spec.md:46-51; .scratch/tutorial-neu/STAND.md:83-85; .scratch/noa-geschichte/spec.md:50; src/texte/de.json:303-306; gutachten/spielfluss.md Z5, Z8 (Machbarkeit), Z10

### P7 (muss)

**Problem.** «Prolog mit vier Einstellungen» kürzt Texte, die der Nutzer gewählt hat. Auch die Fassung des Prüfers streicht Satz 3 («Im Dorf erzählt man sich, dass der Polarstern jedes Licht sieht. Heute will Noa es ausprobieren …»), also den Grund der ganzen Geschichte, dazu «Er ist der einzige Stern, der immer am selben Platz bleibt» und die Bitte «Hilf mit, das Licht hinzubringen». Das Angebot verliert seine Frage (Entscheid 18) und bekommt neue Knopftexte. Das Gold für «Mit Noa üben» widerspricht P6 und der Bewertung vom 17.12. («Gold bleibt der Führung vorbehalten»). Am Dorfende fällt das Warten auf ein Tippen weg, obwohl Text im ganzen Spiel auf den Leser wartet.

**Änderung.** P7 teilen. P7a ohne Text, sofort baubar: Himmel des Dorfs vorladen, kein Schwarz nach «Üben», «Üben» als Hauptknopf im Stil aus P6, Einstiegssatz blendet vor dem Band aus. P7b nur nach einer Vergleichsseite alt gegen neu: Prolog mit sechs Einstellungen und Lampen-Tippen, mit fünf oder mit vier; Satz des Angebots; Satz am Dorfende mit Mindeststandzeit. Das Tippen im Einstieg in den Bergwald bleibt (bei der Abnahme von Ticket 11 verlangt).

**Beleg.** src/texte/de.json:183-198; PLAN.md:343-350; .scratch/noa-geschichte/spec.md:42; src/seite/geschichte/geschichte.js:1577-1582 («bis der Spieler tippt», Abnahme Ticket 11); .scratch/ui-bewertung/BEWERTUNG.md:189; gutachten/spielfluss.md Z1, Z4, Z6 (Gegenprüfungen)

### P7 (muss)

**Problem.** «Erste Level im Bergwald: je ein Satz im Band, Hilfe bei Zögern» ist kein Veredeln, sondern drei neue Funktionen: das Band ausserhalb der Führung (laut Glossar gibt es die Führung nur im Dorf; beide Übergaben sagen «Tipps in den sechs Welten gehören nicht in dieses Vorhaben»), ein Hilfesystem (in der Bewertung vom 17.12. als Punkt 4 mit anderem Mechanismus vorgeschlagen, Status needs-triage, nie entschieden) und über den Vorschlag des Prüfers eine neue Regel im Werkzeug, die die ersten Level des Bergwalds umstellt. Die Reihenfolge folgt den Regeln des Nutzers vom 28. und 29.10. (steigend, höchstens zwei Plätze), die Titel hängen am Platz.

**Änderung.** Aus P7 herausnehmen und unter «Zurückgestellt» als eigenes Vorhaben «Hilfe in den Welten» mit eigenem Grilling führen, zusammen mit Punkt 3 und 4 der Bewertung (Bestmarke, Hinweis). In P7 bleibt nur der Übergang vom Dorf in den Bergwald.

**Beleg.** .scratch/tutorial-neu/STAND.md:87; CONTEXT.md:169-180 («Führung … nur im Dorf»); .scratch/ui-bewertung/BEWERTUNG.md:3 und 144-158; PLAN.md:44-47; gutachten/spielfluss.md Z7 Gegenprüfung (Regel des Werkzeugs, Titel gehören zum Platz)

### P3 (muss)

**Problem.** Die Weigerung ist nicht eindeutig bestimmt und greift in Abgenommenes ein. Das Konzept verweist auf drei Befunde, deren Prüfer drei verschiedene Lösungen nennen: Wackeln um 0,15 Radiant in 0,5 s mit dumpfem «Tock» (spielfluss Z11), Rütteln in der Brettebene mit trockenem Doppelschlag bei 500 bis 700 Hertz, ausdrücklich nicht dumpf (animation B7), Wackeln um 0,22 Radiant mit roter Welle auf Geräten mit Finger (steuerung E4). Die Regel «es gelten die Werte des Prüfers» ergibt hier nichts Eindeutiges. Das heutige Wackeln (0,1 Radiant, 0,42 s) hat der Nutzer auf dem Gerät abgenommen. Unter der Sperre im Dorf weigern sich auch drehbare Elemente, bewusst ohne Blitz und «ohne Tadel»; rote Welle, Ton und Stoss wären dort ein Tadel für jeden Fehltipp.

**Änderung.** Einen Wertesatz festlegen und im Konzept ausschreiben. Für die Führung ausdrücklich regeln: unter der Sperre keine rote Welle, kein Ton (höchstens halbe Lautstärke nach Hörprobe), keine Haptik. Wackeln verstärkt gegen Rütteln als Film vorher und nachher zeigen, auf dem Poco in Übung 1 Schritt 2 und in einer Welt. Glossar «Weigerung» nachführen.

**Beleg.** src/seite/brett/feld.js:296-301; CONTEXT.md:51-58 und 195-201; .scratch/tutorial-neu/spec.md:81-82; gutachten/spielfluss.md Z11, animation.md B7, steuerung.md E4 (je «Besserer Vorschlag des Prüfers»)

### P2 (muss)

**Problem.** Einschlag am Kristall (Ring auf dem Sockel, Funken in Strahlrichtung, Federung auf 1,14) aus P2 und Einrasten als Licht (Strichring blitzt auf das 2,5-Fache, Lichtring läuft aus) aus P3 feuern im Dorf genau dann, wenn ein Schritt geschafft ist. Das ist das «kurze Funkeln am Element», das der Nutzer nach dem Poco-Test am 14.11. wieder herausnahm; seither sind nur Punkt und leiser Ton die Rückmeldung. Das Konzept sagt nicht, wie sich P2 und P3 unter der Führung verhalten. Dazu kommen aus P5 das nickende Drehteil und der federnde Punkt.

**Änderung.** In P2 und P3 einen Absatz «Im Dorf» aufnehmen. Empfehlung: Unter der Führung keine Funken und kein Ring am Kristall, das Einrasten in halber Stärke; die volle Fassung nur als Frage an den Nutzer mit einem Film von Übung 1 auf dem Poco, alt gegen neu. Die Vorschau von P2 und P3 muss die vier Übungen enthalten, nicht nur die Welten.

**Beleg.** CONTEXT.md:470-472 («Funkeln», abgelöst nach dem Poco-Test); .scratch/tutorial-neu/issues/01-geruest-und-aussehen.md:21-22 (Commit 3c570a6); gutachten/licht.md L3 und animation.md B1, B9 (Prüfer: Lichtpunkt «liegt nah an dem Funkeln»)

### P4 (sollte)

**Problem.** Das Konzept verspricht «danach die Lichtwelle der Welt wie heute», verändert aber ihren Rahmen: Die Strahlen sinken vorher auf 70 Prozent, ein Lichtstoss mit bis zu 70 Prozent mehr Leuchten läuft voraus, die Funken sind neu, die Welle und «Gelöst» beginnen bis 0,85 s später. Für Planeten und Sterne kommt eine neue Welle des Steinbretts dazu; das Gutachten sagt selbst «braucht die Abnahme des Nutzers wie die anderen Wellen». Die Lichtwellen hat der Nutzer je Welt aus Katalogen gewählt und am 09.11. auf dem Poco abgenommen. Von allen Paketen liegt dieses am nächsten bei der verworfenen Überarbeitung der Wellen am Strand.

**Änderung.** P4 teilen: P4a Levelwechsel (Antwort im ersten Bild, Rollen, höchstens 1,4 s), P4b Lösungsmoment hinter einem Schalter. Abnahmebedingung für P4b: Jede der fünf gewählten Wellen sieht ab ihrem Start gleich aus wie heute (Film nebeneinander je Welt, das Meer zuerst, Desktop und Poco). Die Welle des Steinbretts als eigener kleiner Katalog mit zwei bis drei Varianten. Neustart als «Zurückspulen» bleibt Variante, wie im Konzept.

**Beleg.** PLAN.md:126 und 162-163; .scratch/aussehen/spec.md:89-95; gutachten/animation.md U-E1 (Risiko), licht.md L2 (Risiko: «Gelöst» bis 0,5 s später), steuerung.md E3 (Versinken und Wachsen als Markenzeichen)

### P1 (sollte)

**Problem.** P1 enthält Ersatz, nicht nur Veredelung, und nennt die Entscheide nicht, die es schützen muss. Der Filter wird vom schwebenden, drehenden Kristall zur stehenden Laterne mit Kappe (kein besserer Vorschlag des Prüfers, also gilt die Form des Gutachters), der Kombinator vom Vielflächner zur glatten Kugel, der Kristall wird auf 60 Prozent abgedunkelt, obwohl PLAN 1.5 die Zielfarben auf einen Blick lesbar haben wollte. Die angehobenen Materialien machen Sockel und Teller auf den fünf dunklen Brettern zu grauen Flächen. Der Satz «Die dunklen Massen werden … statt Schwarz» lässt offen, ob der schwarze Rahmen des Spiegels vom 20.10. bleibt.

**Änderung.** Im Konzept ausschreiben, was fest bleibt: Rahmen des Spiegels schwarz (frameBlack), silbriges Glas mit Streifen (20.10.), Spiegel auf dem Handy mindestens so hell wie heute (08.10.), rote Linie in Lage, Breite und Farbe, keine Eckakzente (07.10.), Höhen der Sockel. Reihenfolge des Prüfers übernehmen: Materialwerte, Kopfschiene, Deckel des Prismas, Linse in Lampenfarbe, Blocker, Kristall Stufe 1, erst dann Fasen und Glas. Filter-Laterne und Kugel als Varianten alt gegen neu, nicht als Bestandteil. Vergleich je Element auf allen sieben Brettern, Desktop und Poco.

**Beleg.** src/seite/brett/elemente.js:84-98 und 273-286; git c1d3136, 7580329, 06905d8; gutachten/elemente.md E7 (Risiko), U-U2 (Risiko), E4 (Risiko), Bemerkung des Prüfers Punkt 2 und Reihenfolge

### P6 (sollte)

**Problem.** «Der Grad verschwindet aus dem Level» und «Rauten statt Ziele 0 / 3» ändern die Kopfzeile, die der Nutzer am 09.11.2026 so bestellt hat («der Grad steht hinter den Zielen»). «Statt» widerspricht ausserdem dem Vorschlag des Prüfers, bei dem das Wort «Ziele» bleibt und neutrale Rauten folgen. Für das Dorf ergeben P5 und P6 zwei verschiedene Kopfzeilen: «Im Dorf – Titel» mit «Übung 2 / 4 · Ziele 0 / 3» (spielfluss Z5) gegen «Im Dorf · Übung 1 von 4» als Kicker (oberflaeche G6). P6 und P9 fassen zudem Schriftwerte an, die er erst am 17.12. an einer Vorschau gewählt hat.

**Änderung.** Eine Kopfzeile je Fall (Level, Dorf) im Konzept festlegen und als Frage an den Nutzer mit Bildern vorher und nachher auf Wüste, Meer und Bergwald führen, Handy hochkant eingeschlossen. Die Werte der lesbaren Schrift vom 17.12. gelten als fest; der Knopf-Baustein übernimmt sie. Titel und Kicker nur mit eigener Vorschau, auch englisch.

**Beleg.** git 4b923bd (09.11.2026, «Grad hinter den Zielen»); README.md:663-665; .scratch/ui-bewertung/BEWERTUNG.md:112-119 und Punkt 11; gutachten/oberflaeche.md G5, G6 (Risiko), spielfluss.md Z5 (besserer Vorschlag)

### P5 (sollte)

**Problem.** Der zweite Lichtkegel auf dem Ziel ändert die Bedeutung, die der Nutzer abgenommen hat: Heute heisst ein Kegel «hier tippen» und das Abdunkeln (nach dem Poco-Test auf 0,52 gestellt) «gesperrt». Ein beleuchtetes Ziel, das sich beim Antippen weigert, bringt das «Nein» zurück, das P5 vermeiden will. Bei der Hand widersprechen sich die Quellen: 80 Prozent auf dem Handy (spielfluss Z9), 15 Prozent kleiner und ohne Faltenstriche (oberflaeche G8); die Faltenstriche gehören zur gezeichneten Hand «Wahl B». Das Konzept führt die Hand unter «bleibt» und ändert sie in P5 und P6.

**Änderung.** Den zweiten Kegel sichtbar anders festlegen (kleiner, matter, ohne Aufwachsen, ohne Hand) und als Schalter bauen; Abnahme auf dem Poco in Farbenlehre und Mischung hochkant, wo die Kegel zwei Felder auseinander liegen. Für die Hand einen Wert nennen und die Zeichnung unverändert lassen (Kontur und Faltenstriche); Grösse, weicher Auftritt und Nicken einzeln schaltbar.

**Beleg.** CONTEXT.md:189-193 («Lichtkegel»); src/seite/fuehrung.js:42 (dunkel 0,52 nach dem Poco-Test) und :318 («Wahl B des Nutzers»); .scratch/tutorial-neu/STAND.md:45-48; gutachten/spielfluss.md U-E1 (Risiko), oberflaeche.md G8, animation.md B9

## Was fehlte

- Eine Liste «Eingriffe in Entscheide des Nutzers» im Konzept selbst: je Eingriff der Entscheid mit Datum und Quelle, ob Veredelung oder Ersatz, und wann er darüber entscheidet. Die Gutachten nennen diese Risiken fast alle, das Konzept hat sie beim Verdichten weggelassen.
- Der Test mit einer Person, die Prisma nicht kennt, ist seit dem 10.11. und 15.11. offen. P5 baut das Tutorial um, bevor er stattgefunden hat. Entweder vorher am heutigen Stand testen oder ihn mit den Beobachtungsfragen aus Ticket 03 zur Abnahmebedingung von P5 machen.
- Das Verhalten der neuen Effekte aus P2, P3 und P4 unter der Führung im Dorf (Sperre, Abdunkeln, kein Funkeln, kein Tadel).
- Der Rückweg: Schalter je Änderung für den Vergleich auf dem Gerät und eine Regel, wie ein schon angenommenes Paket wieder herausgenommen wird, wenn der Nutzer später sagt «die Version vorher sieht besser aus».
- Energie: Komet, Abfliessen, Feder und Einschlag halten das Bild je Zug länger wach. Das Konzept verlangt nur «kommt zur Ruhe». Es fehlt ein Akkuvergleich auf dem Poco wie am 15.11. (ADR 0009, 30 bis 35 Prozent weniger Strom waren das abgenommene Ergebnis) und die Angabe, welche Proben mit Bildtakt der Reviewer fährt.
- «Weniger Bewegung» (prefers-reduced-motion) für alle neuen Animationen; das Spiel beachtet die Einstellung heute durchgehend.
- Englisch: Jeder neue Satz und Titel braucht die englische Fassung. Der Bildvergleich läuft nach Vorgabe des Nutzers nur deutsch, die Länge englischer Sätze im Band und auf Knöpfen muss also gezielt geprüft werden.
- Würfel-Level im Vorrat: Dort gibt es Ringe und Rahmen statt Sockel und Teller, alle Steine schweben. Das Konzept sagt nicht, ob die Elemente dort die alte Form behalten.
- Nachführen der festen Dokumente: Glossar (Weigerung, Lichtkegel, Schritt, Im Dorf, Hinweis nebenbei, Angebot), PLAN.md mit einem eigenen Punkt, eine ADR für jeden umgestossenen Entscheid, eine Statuszeile in der Spec und Tickets unter .scratch/aussehen/.
- Die Einordnung gegenüber dem Play Store (PLAN 4): Neun Pakete verschieben ihn, Screenshots und Titelgrafik werden nach P1 und P2 ungültig, und das App-Zeichen aus P9 sollte vor der Veröffentlichung feststehen.
- Beim geschützten Lösungsmoment fehlen die zwei Varianten für die Zeit nach der Tafel (Brett bleibt gesperrt bis «Weiter», oder es darf weiter gedreht werden und «Weiter» bleibt stehen). Das Weiterdrehen unter der Tafel ist heute Absicht (src/stil/oberflaeche.css:214).
- Die Frage aus dem Gutachten zum gewählten Startbildschirm: Dort erreicht der Strahl den Polarstern, im Prolog heisst es danach «Aber das Licht kommt nicht weit».

## Entscheide des Nutzers

- VOR DEM BAU – Umfang und Reihenfolge: Alle drei Wellen jetzt oder zuerst nur Welle 1, und vor oder nach dem Play Store? Empfehlung: Nur Welle 1 freigeben, beginnend mit den Teilen ohne Geschmacksrisiko (P3, Levelwechsel aus P4, Materialwerte und Kopfschiene aus P1); über Welle 2 und 3 nach der ersten Abnahme entscheiden; das App-Zeichen vor dem Store festlegen.
- VOR DEM BAU – Soll die Sperre im letzten Schritt von «Mischung» fallen? Empfehlung: Nein. Die strikte Führung bleibt in allen Schritten, der zweite Lichtkegel genügt.
- VOR DEM BAU – Neue Titel der Übungen und neue Sätze (12 bis 13 Schritte, nur noch zwei mit «Weiter»)? Empfehlung: Den Ablauf «erst handeln, dann erklären» annehmen, Titel und Sätze aber an einer Vergleichsseite alt gegen neu wählen wie am 13.11.; die neuen Titel passen zur Tonlage «Vorgelesen» und sind eindeutig, die Schlüssel und Bestwerte bleiben.
- VOR DEM BAU – Kamera als eigener Schritt in «Brechung», und fällt der Hinweis zum Neustart im Dorf weg? Empfehlung: Kamera-Schritt ja. Den Neustart-Hinweis nicht streichen, sondern einzeln und später zeigen (nach dem ersten gelösten Schritt von «Farbenlehre»), weil das Dorf der einzige Ort ist, der ihn lehrt.
- VOR DEM BAU – Zeit und Drehungen der Übungen: nur auf der Tafel weg oder auch in der Übersicht? Empfehlung: An beiden Orten weg; die Zahlen einer vorgesagten Lösung sagen nichts, und nur auf der Tafel zu streichen wäre halb.
- VOR DEM BAU – Prolog von sechs auf vier Einstellungen kürzen und das Angebot ohne Frage? Empfehlung: Das Tippen, das Noas Lampe anknipst, ja. Kürzen höchstens auf fünf: Der Satz «… dass der Polarstern jedes Licht sieht» bleibt, ebenso die Frage im Angebot; «Üben» wird Hauptknopf im Stil des Menüs, nicht in Gold. Wahl an einer Vergleichsseite.
- VOR DEM BAU – Übergang Dorf in den Bergwald: Darf der Satz «Jetzt hat Noa den Dreh raus …» ohne Tippen weitergehen? Empfehlung: Ja, aber mit mindestens 4 s Standzeit; das Tippen im Einstieg in den Bergwald bleibt, wie bei der Abnahme verlangt.
- VOR DEM BAU – Sätze im Band und Hilfe bei Zögern im Bergwald, samt neuer Regel für die Reihenfolge der ersten Level? Empfehlung: Nicht in diesem Vorhaben. Eigenes Grilling zusammen mit Bestmarke und Hinweis aus der Bewertung vom 17.12.
- VOR DEM BAU – Farbiger Saum statt des gewählten dunklen Saums überhaupt versuchen? Empfehlung: Ja, als Versuch hinter einem Schalter und nur der schmale Anteil; vorher prüfen, ob am 10.11. schon eine farbige Variante dabei war. War sie dabei, den Versuch lassen.
- VOR DEM BAU – Lösungsmoment schützen: Ruht das Drehen, bis die Tafel steht, und was gilt danach? Empfehlung: Bis zur Tafel ruht es; danach darf weiter gedreht werden, «Weiter» bleibt stehen, weil das Level gespeichert ist.
- AN DER VORSCHAU – Spielsteine je Element einzeln: graue statt schwarze Massen, Kopfschiene und gleitende Streifen am Spiegel, Prisma ohne Deckel, Kristall dunkel-satt, Blocker mit Kappe, Lampe mit farbiger Linse, Filter als Laterne, Kombinator als Kugel. Empfehlung: Materialwerte, Kopfschiene, Prisma ohne Deckel und farbige Linse annehmen, wenn Sockel und Teller auf dem Poco im Dorf und im All nicht als graue Flecken wirken; Laterne und Kugel nur, wenn sie ihm gefallen, sonst bleibt die heutige Form.
- AN DER VORSCHAU – Stärke der Drehfeder: ohne, 3 Grad oder 5 Grad über dem Ziel. Empfehlung: 3 Grad; die beiden Prüfer nennen 3 und 5, und «verspielt» ist das genannte Risiko.
- AN DER VORSCHAU – Weigerung: heutiges Wackeln verstärkt oder seitliches Rütteln, mit oder ohne Ton. Empfehlung: Wackeln verstärkt (0,15 Radiant, 0,5 s) mit trockenem, leisem Ton; unter der Sperre im Dorf stumm und ohne rote Welle.
- AN DER VORSCHAU – Zweiter Lichtkegel auf dem Ziel, Hand auf dem Handy kleiner, nickendes Drehteil; jeweils auf dem Poco. Empfehlung: Zweiter Kegel ja, kleiner und matter; Hand auf 85 Prozent mit unveränderter Zeichnung; das Nicken nur, wenn es nicht wie eine geschehene Drehung aussieht.
- AN DER VORSCHAU – Lösungsmoment je Welt alt gegen neu (Einatmen, Lichtstoss, Funken aus den Kristallen) und die neue Welle des Steinbretts in zwei bis drei Varianten. Empfehlung: Nur annehmen, wenn die gewählten Wellen ab ihrem Start unverändert aussehen; am Meer zuerst prüfen. Für das Steinbrett das Nachglühen der Rasterlinien, ohne Lichtkreis im Raum.
- AN DER VORSCHAU – Levelwechsel mit Rollen und Neustart als «Zurückspulen» gegen Versinken und Wachsen. Empfehlung: Levelwechsel annehmen, wenn er nicht länger dauert als heute; beim Neustart zuerst nur die kleine Stufe (Kamera bleibt, Welle halbiert), das Versinken ist ein Markenzeichen.
- AN DER VORSCHAU – «Gelöst» als Glasleiste, grosser Auftritt nur am Ende einer Welt, Kopfzeile ohne Grad und mit Rauten, Schleier oben, Kapsel um die Knöpfe, drei Knopfstufen; Bilder vorher und nachher auf Wüste, Meer und Bergwald. Empfehlung: Glasleiste, Kapsel und Druckzustände annehmen. Den Grad im Level stehen lassen, bis er die Bilder gesehen hat; das Wort «Ziele» bleibt, Rauten dahinter. Der Auftritt am Weltende darf das Erwachen des Sterns nicht doppeln: Der Stern blitzt nur an einer Stelle.
- AN DER VORSCHAU – Ton und Haptik (P8): Hörprobe je Welle, drei Signale auf dem Poco. Empfehlung: Stufe 1 (Stoffklang der Welle, ein Tastenton) zuerst; jeden Klang weglassen, der nach zwei Hörproben nicht trägt; Haptik an den Tonschalter koppeln, kein neuer Schalter.
- AN DER VORSCHAU – Kamera mit weichen Rasten und Knopf «Sicht zurück», Vignette auf Tagwelten, Marke aus drei Varianten, Startbildschirm mit Tippen ab 2,6 s. Empfehlung: Knopf «Sicht zurück» ja; Rasten nur, wenn sie auf dem Poco nicht bevormunden; die Marke zusammen mit dem gewählten Startbildschirm «Sternbild über Noas Dorf» entscheiden.
