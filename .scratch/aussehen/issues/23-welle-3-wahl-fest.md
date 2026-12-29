# 23: Welle 3 nach der Wahl: das gewählte Sichtbare wird Standard, das Verworfene fällt weg, die Töne bleiben hinter `?w3=`

**Spec:** ../spec.md (Welle 3) · Wahl: ../welle-3-wahl.md (wörtlich, mit den Listen «wird Standard», «fällt weg»,
«bleibt hinter `?w3=`») · Nahtstellen der Schalter: 15-welle-3-nahtstellen.md · Pakete: 16 bis 22 · Vorbild für Ablauf
und Beleg: 12-welle-2-wahl-fest.md und 14-nacharbeit-welle-2-fest.md · Übergabe: ../STAND.md, Abschnitt «Stand
29.12.2026»

**Status:** ready-for-agent

**Blocked by:** nichts (16 bis 22 sind gemergt)

## Ziel

Ohne jeden Schalter verhält und zeigt sich das Spiel genau so wie heute (Stand `feature/aussehen`, f6a0a05) mit

`?w3=startbild,tippantwort,ein-titel,prologrein,einladung-frueh,sicht,raste,schwung,aufsetzring,nein-doppelt,jetztnicht,nein-voll,weiterruf,fein,filterband,kern,funken,naht,nachgluehen,steinstoff,menuekarte,abschluss-takt,abschluss-luft,abschluss-klein,pille,sprachliste,datenschutz-leise,tafelzeile,uebergabe,wuermchen,waldsatz,bandzeile,nachwackeln,reisetext,landung,kicker,scheiben,schleier`

(im Folgenden «die Wahl», 38 Namen). Mit `?w3=toene` (oder einzelnen Ton-Namen) verhält und klingt es danach genau so
wie heute mit der Wahl plus denselben Ton-Namen. Das ist ein reiner Umbau: Am gewählten Aussehen und Verhalten ändert
sich nichts, auch nichts «zum Besseren».

## Umfang

1. **Gewähltes wird Standard** (38 Namen): Jede Abfrage `welle3('<name>')` (heute 68 Stellen in 13 Dateien, die
   meisten in `nachlesewerte.js`, `fuehrung.js`, `geschichte/geschichte.js`, `oberflaeche/ui.js`, `ton.js`,
   `eingabe.js`) und jede Klasse `html.w3-<name>` dieser Namen fällt weg, der neue Zweig bleibt allein stehen. Der alte
   Zweig, den er ersetzt hat, wird gelöscht samt allem, was dann niemand mehr braucht (Funktionen, Konstanten,
   CSS-Regeln, Texte in `de.json` und `en.json`, Bilder, Testfälle). Prüfe jeden Kandidaten am Code, bevor du löschst:
   Was die Wahl heute noch benutzt, bleibt. Beispiele zum Nachsehen: das alte Startbild und der zweite Titel
   (`startbild`, `ein-titel`), Fassung A der Einladung (`einladung-frueh` ist Fassung B und gewinnt), das Oval hinter
   der Schrift der Reise (`schleier` ersetzt es), der Weg vom Dorf in den Bergwald mit zwei Tipps (`uebergabe`), die
   alte Sternkarte im Menü (`menuekarte`), der alte Takt des Abschlusses, die alte Zeile «Neue Bestzeit» (`pille`).
2. **Verworfenes fällt weg** (27 Namen, siehe Wahl): Zweig, CSS, Texte, Bilder und Tests dieser Varianten löschen; es
   bleibt, was die Wahl heute zeigt. Wo ein verworfener Name mit einem gewählten verflochten ist (etwa `weiter-unten`
   gegen `bandzeile`, `schleier-dicht` und `vignette` gegen `schleier`, `kern-heiss` gegen `kern`, `faecher` gegen
   `filterband`, `sicht-band` gegen `sicht`, `raste-weit` gegen `raste`, `uebergabe-ruhig` gegen `uebergabe`,
   `waldhand` gegen `waldsatz`), bleibt genau das Verhalten der Wahl. Die drei Entwürfe für ein neues App-Zeichen
   (P7b) kommen nicht ins Spiel: Falls davon etwas unter `src/` oder `public/` liegt, löschen; das heutige Zeichen
   bleibt unverändert.
3. **Töne bleiben Schalter** (13 Namen, siehe Wahl): `src/seite/welle3.js` bleibt bestehen, kennt aber nur noch diese
   13 Namen und den Kurznamen `toene` (die übrigen Listen, `neu`, die Paket-Kurznamen und `NUR_GENANNT` fallen weg;
   Kopfkommentar anpassen). Die Abfragen der Ton-Namen in `ton.js`, `levelfluss.js`, `eingabe.js`,
   `geschichte.js` usw. bleiben, wie sie sind; wo ein Ton heute an einem gewählten sichtbaren Namen hängt (`landeton`
   an `landung`, `nein-schlag` an `nein-voll`, `ticks` an `naht`), hängt er danach nur noch an seinem eigenen Namen.
   Was in `src/stil/w3-p8.css` zu den Tönen gehört, bleibt hinter seiner Klasse.
4. **Namen:** Wo ein Name nur wegen des Schalters «neu», «W3», «w3» o. ä. heisst (Funktionen, Konstanten, Keyframes,
   Textschlüssel), bekommt er den schlichten Namen des ersetzten Teils, sofern das ohne Verwechslung geht.
5. **CSS:** Die Regeln aus `src/stil/w3-p9a.css`, `w3-p7c.css`, `w3-p10.css`, `w3-p7b.css`, `w3-p9b.css`,
   `w3-p11.css` wandern ohne `html.w3-…` in die Dateien, in die sie fachlich gehören. Wo sie eine alte Regel
   überschreiben, ersetzt die neue die alte: keine doppelten Regeln, keine Spezifitäts-Krücken. Die Dateien und ihre
   `@import` in `index.css` fallen weg (`w3-p8.css` nur, wenn darin nichts zu den Tönen übrig bleibt). Achtung
   Spezifität: `html.w3-x .a` schlägt heute `.a.b`; nach dem Umzug muss das Bild trotzdem gleich bleiben. Achtung auch
   auf die Falle aus Welle 2: Eine Regel an einer Klasse, die beim Tippen wechselt, kann eine laufende Animation neu
   starten; darum die Messungen in der Zeit unten.
6. **Tests und Proben:** Tests des Gewählten laufen ohne Schalter weiter, Tests des Verworfenen fallen weg, nichts
   wird zahnlos. Betroffen sind mindestens `tests/uebergabe.test.mjs`, `reise.test.mjs`, `klangwerte.test.mjs`,
   `kamerawerte`, `nachlesewerte`, `oberflaechenplan`, `startbild`, `wechselplan`, `logic.test.mjs`,
   `texte.test.mjs`, `testschnittstelle`, `geschichte.test`, `app.test`, `tests/geschichte-probe.mjs` (kennt heute
   `uebergabe` über `PRISMA_SCHALTER`: an den Standard anpassen), `ruhetakt-probe`, `start-probe`, `app-probe`,
   `brett-probe`. `PRISMA_SCHALTER` als Mechanik der Werkzeuge bleibt.
7. **Kommentare und Doku:** Verweise auf `?w3=…` und auf Tickets als Begründung in Kommentaren berichtigen (der
   Kommentar beschreibt, was der Code tut, nicht seine Geschichte); für die Töne bleibt der Verweis auf `?w3=`.
   `README.md` (Aufbau, Tests, Adress-Schalter) und `CONTEXT.md` nachführen, soweit sie Ersetztes beschreiben oder
   Neues fehlt (z. B. Sicht zurück, Raste, Schwung, Aufsetzring, Schleier, Übergabe). `CLAUDE.md` und
   `.scratch/aussehen/STAND.md` fasst der Auftraggeber selbst an.
8. **Nicht anfassen:** `tests/bildvergleich/referenz*/` (kein `--write`; die Referenzen sind bis nach Welle 3
   veraltet), `bilder/`, `main`, die Vorschauseite und die Hörseite unter `.scratch/aussehen/uebergabe/` (nur lesen;
   bestehende Werkzeuge benutzen, neue Werkzeuge dorthin mit Vorsilbe `fest3-`). Nichts pushen, nichts nach
   `feature/aussehen` mergen: das macht der Auftraggeber nach dem Review.

## Arbeitsweise

- Arbeitskopie `../prisma.worktrees/fest3` (Branch `feature/aussehen-w3-fest`, im Code gleich wie f6a0a05). «Vorher» ist
  `../prisma.worktrees/w3-vorher` (im Code gleich wie f6a0a05, losgelöst; dort nichts ändern, nur bauen und aufnehmen).
- In Schritten nach Paket vorgehen (P7b, P9a, P10, P11, P7c, P9b), je Schritt ein Commit mit grünem Bau und den
  Node-Tests des Teils; so lässt sich eine Abweichung einem Schritt zuordnen. Zuletzt `welle3.js` kürzen, CSS-Dateien
  entfernen, Doku.
- Nur das Handy: keine Aufnahmen und Tests im Desktopformat, Bildvergleich gegen Referenzen gar nicht, Englisch nur
  über `texte`. Schwere Läufe über `tools/leise.sh` mit Zeitgrenze (Regeln in `CLAUDE.md`, Abschnitt Prüfläufe).
- Wer pausieren muss: Stand committen, `uebergabe/welle-3/fest3/pause.md` mit Befehlen und offenem Rest schreiben.

## Beleg (Abnahme)

- **Pixelvergleich im Handyformat** (hochkant 393 × 873, dazu 360 × 640 für Abschluss, Band, Menü und Wald): «vorher»
  aus `w3-vorher` mit `PRISMA_SCHALTER='w3=<die Wahl>'`, «nachher» aus `fest3` ohne Schalter. Die Werkzeuge und
  Stände aus Ticket 14 wiederverwenden (`uebergabe/werkzeug/fest-gleich.mjs`, `fest-vergleiche.mjs`, `fest-diff.mjs`,
  `fest-gruppen.mjs`, `fest-ablauf.mjs`, `fest-blatt.mjs`; dort 283 Stände) und um die Stände ergänzen, die Welle 3
  neu zeigt: Startbild und Einladung, Prolog; Knopf «Sicht zurück», Aufsetzring, Zeichen für «Nein», «jetzt nicht»
  im Dorf, rote Welle der Lektion, Ruf von «Weiter»; je Welt ein Brett mit Filter, Rot und Blau auf hellem Grund,
  Funken beim Treffer, Wechsel mittendrin, Schluss der Planeten und Sterne; Menü mit Sternkarte, Abschluss je Welt
  (auch 360 × 640), Abzeichen «Neue Bestzeit», Sprachliste offen, Einstellungen, Tafeln; Übergabe Dorf → Bergwald in
  jedem Schritt, Glühwürmchen, die Sätze der ersten zwei Level im Bergwald, Band in den Übungen 3 und 4; Reise
  zwischen zwei Welten mit Schleier, Kicker, Scheiben und Landung. Mit fester Zeit (`?t=`). Erwartet: Abweichung 0.
  Jede Abweichung einzeln erklären (als Erklärung zählt nur Streuung der Rasterung, und nur wenn «vorher» gegen
  «vorher» dieselbe Streuung zeigt).
- **Verhalten in der Zeit** (das sieht der Pixelvergleich mit fester Zeit nicht), vorher mit der Wahl gegen nachher
  ohne Schalter: Start (Antwort beim Aufsetzen, Zeitpunkt der Einladung, Menü weg vor dem Prolog), Kamera (Raste und
  Schwung: Winkel je Bild nach dem Loslassen; «Sicht zurück»), Aufsetzring und «Nein» (Deckkraft je Bild), Wechsel
  des Levels (`naht`: kein leeres Brett, Zeiten von Abbau und Aufbau), Abschluss (Takt), Dorf (Satz nach dem Wackeln,
  Hand), Übergabe (ein Tipp, Dauer), Reise (Satz geht mit dem Tipp, Landung, Schleier ein und aus). Die Messwerkzeuge
  der Pakete liegen unter `uebergabe/werkzeug/` und `uebergabe/welle-3/<paket>/`.
- **Töne unverändert:** mit `w3=toene` nachher gegen «die Wahl plus `toene`» vorher: Zahl der Knoten und Aufrufe der
  Tonkette je Ablauf (Werkzeuge `uebergabe/werkzeug/p8-*.mjs`, Vergleichswerte in `uebergabe/welle-3/p8/`), dazu ohne
  Schalter nachher gegen die Wahl vorher (kein neuer Ton ohne Schalter).
- **Kontaktbogen** der «nachher»-Bilder (je Bereich einer: Start, Dorf und Übergabe, Welten und Licht, Oberfläche,
  Reise) unter `uebergabe/welle-3/fest3/`.
- **Tests:** alle Node-Tests der betroffenen Teile (`logic`, `testschnittstelle`, `texte`, `app`, `geschichte`,
  `uebergabe`, `reise`, `klangwerte`, `kamerawerte`, `nachlesewerte`, `oberflaechenplan`, `startbild`, `wechselplan`,
  `loesungsplan`, `rezept`, `drehkurve`, `speicher`, `typecheck`); Bau ohne neue Warnung; Proben im Handyformat:
  `geschichte-probe --handy --dorf`, `--grad leicht`, `--fall`, `--menue`, `--uebersicht`, `app-probe`,
  `sprachwechsel-probe`. Die Proben mit Bildtakt (`ruhetakt-probe`, `start-probe`) lässt der Reviewer laufen.
- `grep -rn "welle3\|w3-\|w3=" src tests tools README.md CONTEXT.md docs` findet nur noch, was die Töne meint.

## Bericht

`uebergabe/welle-3/fest3/bericht.md`: was gelaufen ist und mit welchem Ergebnis, was nicht gelaufen ist, jede
Abweichung im Pixelvergleich und in den Messungen, was gelöscht wurde (Zeilen je Datei) und jede Stelle, an der du
unsicher warst, ob etwas noch gebraucht wird. Nichts beschönigen; ein Agent ist nicht die Abnahme.
