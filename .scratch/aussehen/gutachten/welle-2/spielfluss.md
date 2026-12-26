# Neubenotung «Spielfluss: Einstieg und Tutorial» nach Welle 2 (26.12.2026, `feature/aussehen` 27b6d90, im Code gleich cca6aff)

Massstab wie am 21. und 23.12.2026 (1 = Hobby, 10 = Spitzenstudio). Beurteilt nur im Handyformat 390 × 844, hochkant. Belege ohne weitere Angabe unter `.scratch/aussehen/uebergabe/neu2/` (Filme `film/<name>/` mit `marken.json`, `tipps.json`, `beobachtet.json`; Bögen `boegen/`; Standbilder `oberflaeche/`); «nach Welle 1» ist `uebergabe/neu/`. Zeiten in Sekunden ab Filmbeginn, alle von einem Skript.

## Note

**Note neu: 7** (23.12.2026: 6; 21.12.2026: 6).

Welle 2 hat genau in meinem Blickwinkel gebaut, und das meiste sitzt: Von vierzehn früheren Befunden sind vier behoben (Z4, Z8, Z11, U-E3), sechs teilweise (Z1, Z3, Z5, Z10, U-E1 und, weitgehend, Z2), vier offen (Z6, Z7, Z9, U-E2; alle vier liegen in Welle 3 oder sind zurückgestellt). Das Dorf ist jetzt ein Tutorial, das man einem Studio zutraut: zwölf Schritte statt sechzehn, nur zwei mit «Weiter», das erste Tippen in Übung 1 dreht einen Spiegel, das erste «Nein» des Spiels ist ein gewolltes (fester Spiegel, Schritt 2), das lange Drücken wird wirklich ausgeführt, und statt einer Stoppuhr steht ein Satz. Das Angebot ist eindeutig, die dunkle Ladepause ist weg, und das erste Tippen mit Wirkung liegt bei 27,5 s statt bei 79 s.

Für mehr als 7 reicht es aus vier Gründen nicht. Erstens fällt die erste Drehung im Skript immer noch erst nach 70,6 s und zehn Tipps; der Prolog ist mit 44,4 s weiter 63 Prozent dieser Zeit (Ziel von P7: höchstens 61 s). Zweitens ist der Weg aus dem Dorf unverändert: 16 s, zwei Tipps, rund 4 s ein Satz vor leerem Himmel, danach ein Bergwald ohne ein einziges Wort; wer «Gleich in den Wald» wählt, bekommt nie eine Geste gezeigt. Drittens ist der Mischmoment ohne Schild und ohne zweiten Kegel (beides abgewählt) nur halb sichtbar. Viertens hat den neuen Ablauf noch kein Mensch gespielt, obwohl das die Abnahmebedingung von P5 war (Entscheid 9). Schlechter geworden ist nichts Wesentliches; der Hinweis zur Kamera steht jetzt länger als vorher (siehe Neu 4).

## Gemessene Zeiten (Handy, Skript)

| Messung | nach Welle 1 | heute | Beleg |
|---|---|---|---|
| Start bis erstes Tippen mit Wirkung | rund 79 s (erste Drehung) | 27,5 s (Noas Lampe, vierter Tipp); möglich ab 24,2 s | `einstieg-hoch/tipps.json` 27,49; Marke `tafel-2` 24,18; `boegen/eng-lampe.jpg` |
| Start bis erste Drehung | rund 79 s, elf Tipps | 70,6 s, zehn Tipps | Marke `erste-drehung` 70,58 |
| davon Prolog (Grad gewählt bis Angebot) | 48,9 s (62 %), sechs Tafeln | 44,4 s (63 %), fünf Tafeln, 110 Wörter | 9,63 → 54,02; `src/texte/de.json` |
| «Mit Noa üben» bis Übung 1 spielbar | 12,6 s, davon 3,5 s dunkel | 9,9 s, kein dunkles Bild (Blende 0,9 s) | 57,22 → 67,12; `boegen/eng-blende-dorf.jpg` |
| Übung 1 spielbar bis erste Drehung | 4,9 s, zwei Tipps («Weiter», Spiegel) | 3,5 s, ein Tipp | 67,12 → 70,58 |
| Dorf: Schritte, davon nur «Weiter» | 16, 6 | 12, 2 | `src/daten/level.js:51-127` |
| Dorf: nötige Tipps, davon nur «Weiter» | 28, 12 | 22, 8 (2 im Band, 4 auf der Karte, 2 im Abschied) | `uebung-1…4-hoch/tipps.json` ohne die fünf absichtlichen Fehltipps |
| Dorf: Dauer der vier Übungen | 77 s | 96 s mit Umwegen, bereinigt rund 78 s | Marken; Umwege: 10 s (Ü1), 6 s (Ü2), 2 s (Ü3) |
| letzter Tipp bis Karte, Dorf | 1,67 bis 2,00 s | 1,85 bis 2,10 s (Ü1 mit langem Drücken 2,38 s) | `uebung-1…4-hoch` |
| letzter Tipp bis Karte, Welten | 1,67 bis 2,05 s | 1,80 bis 2,20 s | `welt-1…6-hoch` |
| Tipp auf «Weiter» bis spielbar, Welten | 1,12 bis 1,48 s | 1,25 bis 1,56 s | Tipp → `naechstes`; darin 0,1 s Haltezeit des neuen Werkzeugs |
| «Weiter» im Dorf bis Band steht / spielbar | rund 0,85 s / nicht gemessen | rund 0,9 s / 1,3 bis 1,4 s | `boegen/uebung-1-hoch-wechsel.jpg` (27,73 → 28,66 → 29,06) |
| «In den Bergwald» bis Level 1 | 14,8 s, zwei Tipps | 16,0 s, zwei Tipps (ohne Warten des Skripts 9,8 s) | `uebung-4-hoch`: 21,89 → 37,91 |
| «Weiter zum Meer» bis Meer | 18,6 s, ein Tipp | 17,1 s bis spielbar (Marke `meer` 19,3 s), ein Tipp | `reise-hoch`: 15,26 → 32,39 |
| «Gleich in den Wald» bis Level 1 | nicht gefilmt | 11,8 s, ein Tipp, davon 1,7 s ohne Text | `einstieg-wald-hoch`: 57,54 → 69,33 |

**Wo das Skript die Zahlen verfälscht.** Es tippt 3,3 s nach jedem Hinweis und immer richtig. Im Prolog erscheint der Satz sofort, der Hinweis «Tippen» aber erst nach der Fahrt (4,0 bis 6,1 s je Tafel bei 15 bis 27 Wörtern): Ein geübter Leser ist vorher fertig und wartet, ein Kind braucht länger als das Skript. Die 70,6 s sind darum für Erwachsene etwa richtig, für Kinder zu kurz. Im Dorf ist es umgekehrt: Das Skript liest nicht. Ein Mensch liest zwölf Sätze und zögert; ich rechne mit zwei bis drei Minuten für das Dorf statt 78 s. Die Zeiten für Karte und Levelwechsel sind Spielzeiten und gelten. Der Abschied vom Dorf ist gegenüber Welle 1 nicht langsamer geworden; die 1,2 s sind längeres Warten des Skripts.

## Frühere Befunde

- **Z1** (erste Handlung zu spät): **teilweise.** Die Lampe brennt nach dem vierten Tipp bei 27,65 s (`einstieg-hoch/beobachtet.json`; Strahl ab 27,76 s in `eng-lampe.jpg`), der Hinweis «Tippen knipst Noas Lampe an» ist klar (`oberflaeche/prolog-tafel-2-lampe-wartet.jpg`). Die erste Drehung bleibt bei 70,6 s; gewählt sind fünf Tafeln statt der empfohlenen vier.
- **Z2** (Dorf erklärt, erstes Antippen ist ein «Nein»): **weitgehend behoben.** Übung 1, 2 und 4 beginnen mit einer Handlung, die gelingt (`uebung-1-hoch`: Tipp 3,58, Schritt 2 bei 3,79). Übung 3 beginnt weiter mit Lesen und «Weiter» (so gewählt); ein Tipp aufs Brett weigert sich dort nicht mehr, sondern lässt «Weiter» aufleuchten (`boegen/eng-band-weiter.jpg`). Bis zur ersten Handlung vergehen in Übung 3 im Skript rund 7 s.
- **Z3** (Rezept verschwindet, Mischmoment unsichtbar): **teilweise.** Schritt 3 erklärt jetzt am Kristall («Rot und Grün ergeben Gelb»), der Kegel liegt ab 10,08 s auf ihm (`uebung-4-hoch/0660.jpg`), die Raute füllt sich bei 9,62 s. Aber: Das Rezept ist wie früher mit dem ersten Tipp auf den Spiegel weg (da bei 7,40 s, `0444.jpg`; weg bei 8,0 s), Rot kommt bei 9,47 s unter der Abdunkelung an, und der Kristall ist vorher gelbgrün und nachher gelb (`0558.jpg` gegen `0588.jpg`). Schild und zweiter Kegel sind abgewählt.
- **Z4** (Angebot, Schwarz nach «Üben»): **behoben.** Goldener Hauptknopf über die ganze Breite, leise Zeile darüber, Satz als Einladung (`oberflaeche/angebot.jpg`); die Blende zeigt durchgehend Himmel und Dorf (57,5 bis 58,4 s), kein Satz liegt mehr als Schatten über dem Brett (`einstieg-hoch/3815.jpg`, 66,7 s).
- **Z5** (Anleitung statt Noas Welt): **teilweise.** Titel «Drei Farben», «Buntes Glas» (dazu «Mischung», so gewählt), Kopfzeile geordnet ohne Grad (`oberflaeche/dorf-uebung-1-schritt-1.jpg`), die Karte spricht in Noas Ton. Der sitzende Schwarm fehlt (P7c).
- **Z6** (Dorf → Bergwald): **offen, nicht Teil von Welle 2** (P7c). 16,0 s, Tipps bei 27,18 und 34,98, von 23,4 bis 27,4 s nur der Satz vor fast leerem Himmel (`boegen/eng-abschied-dorf.jpg`).
- **Z7** (keine Hilfe nach dem Dorf): **offen** (Sätze in P7c, der Rest zurückgestellt). «Moospolster» und «Farnwedel» stehen ohne Band da (`welt-1-hoch/beobachtet.json`: `band` leer; `boegen/welt-1-hoch-uebersicht.jpg`, 11 s).
- **Z8** (Gelingen vermessen): **behoben.** «Das Licht ist angekommen.» und «Weiter», keine Zeit, keine Drehungen (`oberflaeche/karte-dorf.jpg`); in der Übersicht stehen die Übungen ohne Werte (`oberflaeche/uebersicht-dorf-offen.jpg`).
- **Z9** (Hilfe nimmt nie ab): **offen.** Die Hand ist kleiner (rund 41 px bei Feldern von 43 px, `dorf-uebung-1-schritt-1.jpg`), kommt aber in allen zehn Handlungsschritten sofort; der freie letzte Zug ist zurückgestellt.
- **Z10** (Kamera und Neustart als Kleingedrucktes): **teilweise.** Eine Zeile statt drei, der Neustart-Hinweis ist weg. Geübt wird die Kamera weiter nicht, und einen Weg zurück gibt es erst mit P9a.
- **Z11** (Wackeln des festen Spiegels): **behoben**, soweit ein Film es zeigt. Der Schein weicht, der rote Rand und das Wackeln sind von 7,76 bis 7,95 s zu sehen (`boegen/eng-kegel-weigern.jpg`). Es bleibt ein Ereignis auf 44 px.
- **U-E1** (der Lohn liegt im Dunkeln): **teilweise.** Nur in Übung 4 steht der Lohn danach im Kegel. In Übung 3 leuchten beide Zielkristalle unter der Abdunkelung auf (`uebung-3-hoch/0672.jpg`, 11,2 s). Der zweite Kegel ist abgewählt.
- **U-E2** (Startbildschirm): **offen, nicht Teil von Welle 2** (P7b). Bereit bei 3,95 s, bis 2 s dunkel, nichts von Noa (`boegen/einstieg-hoch-uebersicht.jpg`).
- **U-E3** (langes Drücken nicht gesichert): **behoben.** Im Schritt dreht nur langes Drücken; auf blosses Tippen antworten Hand, Füllring und das goldene «Drücke lang» (`boegen/eng-hand-nur-tippen.jpg`), ab dem dritten Tipp zeigt die Hand die Geste in Schleife, bei 22,7 s dreht der Spiegel zurück (`boegen/eng-lang-druecken.jpg`). Auch im Level belegt (`boegen/eng-lang-level.jpg`).
- **Welle 1, Neu 3** (Mischkristall vorher und nachher gelb): teilweise, siehe Z3. **Neu 4** (schneller Wechsel verpufft): behoben für Übung 2 und 4 (erste Handlung nach rund 3,5 s), offen für Übung 3. **Neu 5** (leeres Band): behoben, rund 0,1 s ohne Satz (`boegen/eng-band-wechsel.jpg`, 3,88 bis 3,95 s).

## Neu aufgefallen am Stand von Welle 2

1. **Die einzige Stelle im Dorf, an der ein Neuling hängen bleiben kann, ist ungetestet.** Im Schritt «langes Drücken» geht es nur mit der einen unsichtbaren Geste weiter (`src/seite/fuehrung.js:206-250`). Die Antwort der Führung ist gut, aber die ersten zwei Antworten zeigen zwei Ringe ineinander (`eng-hand-nur-tippen.jpg`, 12,7 bis 12,9 s), und der einzige andere Ausweg heisst «Dorf überspringen». Das ist die richtige Wette; ob sie aufgeht, weiss erst ein Mensch am Gerät.
2. **Wer «Gleich in den Wald» wählt, lernt nichts und bekommt nichts gesagt.** Nach 11,8 s steht «Moospolster» mit Prisma und drei Farben da, ohne Band, ohne Hand (`einstieg-wald-hoch/4184.jpg`). Tippen findet man; das lange Drücken und das Rezept am Kristall findet so niemand. Laut Textwahl bleibt das auch in Welle 3 so (kein Satz zur Geste), `spec.md` P7c sagt das Gegenteil: Widerspruch klären.
3. **Drei Lesehalte hintereinander vor der ersten Drehung.** Angebot (13 Wörter), Einstiegssatz (23 Wörter, wartet auf Tippen, 58,3 bis 64,2 s), Satz im Band (13 Wörter). Zwischen «Mit Noa üben» und der ersten Drehung liegen 13,4 s, in denen der Spieler eine Sache schon zweimal gelesen hat: dass Noa hinter dem Haus übt.
4. **Der Hinweis zur Kamera steht zu lange.** Er kommt ab Übung 2 in jedem Schritt ab dem zweiten und geht erst, wenn man einmal dreht (`fuehrung.js:110-119`, `281-293`); in `uebung-4-hoch` steht er von 4 bis 17 s über drei Schritte hinweg, auch über der Erklärung zum Mischen (`0660.jpg`). Wer nie dreht, hat ihn in sechs Schritten vor sich.
5. **Übung 1 nennt ein Ziel, das im Dunkeln liegt.** «Das Licht soll zum Kristall», im Kegel steht nur der Spiegel, der Kristall ist abgedunkelt und wird nie gezeigt (`uebung-1-hoch/0200.jpg`). Man kommt trotzdem weiter; aber das Ziel des ganzen Spiels wird im ersten Satz nur behauptet.
6. **Abschied vom Dorf: Der Satz springt beim Tippen nach unten,** weil «Tippen» verschwindet (`eng-abschied-dorf.jpg`, 26,91 gegen 27,41 s). Ein Ruck genau im Moment der Eingabe.
7. **«Dorf überspringen» liegt ohne Rückfrage in der Daumenzone** (`geschichte.js:1857-1867`; `dorf-uebung-1-schritt-1.jpg`, unten links). Schon vorher so und nicht gefilmt; ein Fehltipp kostet das ganze Dorf, zurück führt nur die Übersicht.
8. **Gut gelöst:** Der Weltabschluss sieht grösser aus als ein Level (Satz, Kleiner Wagen, «Weiter zum Meer»; `oberflaeche/abschluss-bergwald.jpg`), und «Gleich in den Wald» zeigt in der Ladezeit den sich zeichnenden Wagen statt eines leeren Bilds (`boegen/eng-blende-wald.jpg`, 58,3 bis 59,8 s). Die rund 2 s ohne Text stören mich darum nicht. Der Rhythmus von Level zu Level ist unverändert gut.

## Was zur 8 fehlt (nach Wirkung am Handy)

1. **Der Weg aus dem Dorf und die Brücke in den Bergwald.** Übergabe des Lichts sichtbar, ein Tipp statt zwei, höchstens 11 s; je ein Satz im Band in «Moospolster» und «Farnwedel». Dazu der Satz zu Tippen und langem Drücken für alle, die das Dorf nicht gespielt haben (Neu 2; braucht den Entscheid des Nutzers, weil die Textwahl ihn ausschliesst). Bringt rund einen halben Punkt. **Welle 3, P7c.**
2. **Der Test mit einer Person, die Prisma nicht kennt** (Entscheid 9, offen seit 10.11.), am Poco, mit Blick auf: Lampe als eigene Tat erlebt? Langes Drücken beim ersten oder erst nach der Schleife? Mischen verstanden? Erstes Level im Bergwald ohne Hilfe? Ohne ihn vergebe ich die 8 nicht, egal was gebaut wird. **Ungeplant** (kein Bau, eine Stunde des Nutzers).
3. **Mischmoment und Ziel im Licht, innerhalb der Wahl.** (a) In «Mischung» wandert der Kegel in dem Bild zum Kristall, in dem Rot ankommt, nicht 0,6 s später. (b) Zur Erklärung «Rot und Grün ergeben Gelb» öffnet sich das Rezept am Kristall noch einmal, bis «Weiter». (c) Das Ziel eines Schritts wird von der Abdunkelung ausgenommen, ohne Kegel (Übung 1 und 3). (b) und (c) streifen die abgewählten Punkte «Schild» und «zweiter Kegel» und gehören darum als Frage an die Vorschau. Bringt rund einen Viertelpunkt. **Nacharbeit zu Welle 2.**
4. **Sekunden vor der ersten Drehung, ohne die fünf Tafeln anzutasten.** Erste Fahrt von 6 auf rund 4 s (`move` in `src/seite/geschichte/daten.js:458-468`), der Hinweis «Tippen» schon, sobald der Satz 2,5 s steht. Holt im Skript 5 bis 8 s (erste Drehung bei rund 63 bis 65 s). **Nacharbeit zu Welle 2**, die Fahrtdauer klein, der frühere Hinweis nur, wenn er die Ladestellen des Prologs nicht stört (`geschichte.js:1204-1217`; Zeitprobe beim Reviewer). Mehr holt nur ein Entscheid des Nutzers: vier Tafeln, oder der Einstiegssatz läuft ohne eigenes Tippen während des Falls (rund 6 s und ein Tipp; er hat das Warten bei einer Abnahme selbst verlangt). **Ungeplant.**
5. **Kleines Aufräumen im Dorf:** Kamera-Hinweis nur in Übung 2 (oder höchstens bis zum Ende der Übung, in der er zuerst stand); Platz für «Tippen» im Abschied reservieren, damit der Satz nicht springt; die ersten zwei Antworten auf blosses Tippen mit einem Ring statt zweien. Bringt wenig Note, nimmt aber drei Stolperstellen. **Nacharbeit zu Welle 2.**
6. **Die ersten vier Sekunden.** Startbild mit Noas Dorf statt Dunkel. Bringt rund einen Viertelpunkt beim ersten Eindruck. **Welle 3, P7b.** Der Rückweg der Kamera (**P9a**) gehört dazu, weil das Dorf zum Drehen einlädt.

**Ist die 8 erreichbar?** Ja, aber knapp und nicht durch Bauen allein: 7 heute, rund 7,5 mit P7c, 8 mit der Nacharbeit (Punkte 3 bis 5), P7b und einem Test mit einer fremden Person, der keine neue Sackgasse zeigt. Ohne Test bleibe ich bei 7,5. Was auch dann unter Studio-Niveau bleibt: über eine Minute bis zur ersten Drehung (solange fünf Tafeln und der Einstiegssatz mit eigenem Tippen stehen) und keine Hilfe beim Feststecken in den Welten (zurückgestellt). Für eine sichere 8 bräuchte es eines von beidem: die erste Drehung unter 60 s oder eine freiwillige Hilfe im Bergwald.

## Nicht geprüft

- **Ein Mensch.** Kein Test mit einer fremden Person; alle Zeiten stammen von einem Skript, alle Urteile über «versteht man» sind meine Annahme.
- **Das Gerät.** Aufgenommen auf einem Laptop: Ladezeit nach «Mit Noa üben», nach «In den Bergwald» und vor der Reise am Poco unbekannt (im Film lädt der Waldhimmel 4,2 s, verdeckt vom Lesen). Langes Drücken am echten Bildschirm (450 ms, `eingabe.js:29`), Vibration und Kontextmenü des Browsers ebenso.
- **Ton.** Die Filme sind stumm: Klick der Lampe, Ton je Schritt, Tastenton.
- **Suchendes Spiel.** Level 2 und 3 des Bergwalds mit Fehlversuchen; ein Spieler von «Gleich in den Wald» über das erste Level hinaus; ein Fehltipp auf «Dorf überspringen» (nur aus dem Code); «Überspringen» im Prolog.
- **Wiederkehrer, höhere Grade, Englisch, Handy quer, Desktop.** Nicht angesehen; quer und Desktop sind laut Auftrag kein Massstab.
- **Eigene Bögen** habe ich nicht erstellt (nichts gestartet); geprüft an den vorhandenen Bögen, an Einzelbildern der Filme und an `beobachtet.json`.
