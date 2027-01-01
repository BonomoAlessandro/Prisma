# 14: Nacharbeit zu Welle 2 nach der Wahl: alle zwölf Vorschläge werden Standard, der Schalter `?nach=` fällt weg

**Spec:** ../spec.md · Wahl: ../nacharbeit-welle-2-wahl.md (wörtlich; alle zwölf «Übernehmen») · Auftrag der
Nacharbeit: 13-nacharbeit-welle-2.md · Vorbild für Ablauf und Beleg: 12-welle-2-wahl-fest.md (dasselbe für `?w2=`) ·
Übergabe: ../STAND.md, die zwei Abschnitte zur Nacharbeit zu Welle 2

**Status:** erledigt (gemergt als 323e6ee und c369ea9 am 27.12.2026; Beleg `uebergabe/welle-2/fest2/bericht.md`)

**Blocked by:** nichts (13 ist gemergt: fceef98, 0e68946, 784357f)

## Ziel

Ohne jeden Schalter verhält und zeigt sich das Spiel genau so wie heute (Stand `feature/aussehen`, db2bd1e) mit
`?nach=neu`, also mit
`?nach=prolog,ring,nein,ziel,rezept,kamerahinweis,rand,uebersicht,hauptknopf,kopf,abschluss,filter`.
Den Schalter `?nach=`, `src/seite/nacharbeit.js` und `src/stil/nach-a.css`, `nach-b.css`, `nach-c.css` gibt es danach
nicht mehr. Das ist ein reiner Umbau: Am gewählten Aussehen und Verhalten ändert sich nichts, auch nichts «zum
Besseren».

## Umfang

1. **Gewähltes wird Standard:** Jede Abfrage `nacharbeit('<name>')` (heute 14 Stellen in `brett/elemente.js`,
   `eingabe.js`, `fuehrung.js`, `geschichte/buehne.js`, `geschichte/daten.js`, `geschichte/geschichte.js`,
   `oberflaeche/menue.js`, `oberflaeche/uebersicht.js`, `oberflaeche/ui.js`) und jede Klasse `html.nach-<name>` fällt
   weg, der neue Zweig bleibt allein stehen. Der alte Zweig, den er ersetzt hat, wird gelöscht samt allem, was dann
   niemand mehr braucht (Funktionen, Konstanten, CSS-Regeln, Texte in `de.json` und `en.json`, Testfälle). Die
   Prüfberichte nennen schon Kandidaten: bei `prolog` das fast unsichtbare Gras vor Noas Hügel und die stets
   berechneten `boden`-Stufen (`buehne.js` um 217–218, 289), die Klasse `.eigen`; bei `ring` die alte kleine
   Schleife der Hand; bei `kamerahinweis` der Hinweis in den Übungen 3 und 4; bei `uebersicht` die Legende des Dorfs
   und die zweizeiligen Kacheln; bei `hauptknopf` die alten Texte `menue.wohin.*`, soweit ungenutzt; bei `abschluss`
   `wagenBild` (kleiner Wagen) und das sichtbare «GELÖST» am Abschluss; bei `filter` der Zweig `() => 0`. Prüfe jeden
   Kandidaten am Code, bevor du löschst: Was `?nach=neu` heute noch benutzt, bleibt.
2. **Namen:** Wo ein Name nur wegen des Schalters «neu», «NEU», «nach», «gross» o. ä. heisst (`NEU` in
   `uebersicht.js`, `wagenGross`, Keyframes `nach-ziel`, Klassen der Hand aus `halten.fuerHand`), bekommt er den
   schlichten Namen des ersetzten Teils, sofern das ohne Verwechslung geht.
3. **CSS:** Die Regeln aus `src/stil/nach-a.css`, `nach-b.css`, `nach-c.css` wandern ohne `html.nach-…` in die
   Dateien, in die sie fachlich gehören (`geschichte.css`, `oberflaeche.css`, `uebersicht.css`, `menue.css`,
   `baustein.css` …). Wo sie eine alte Regel überschreiben, ersetzt die neue die alte: keine doppelten Regeln, keine
   Spezifitäts-Krücken. Die drei Dateien und ihre `@import` in `index.css` fallen weg. Achtung Spezifität:
   `html.nach-x .a` schlägt heute `.a.b`; nach dem Umzug muss das Bild trotzdem gleich bleiben (dafür ist der
   Pixelvergleich da). Achtung auch auf die Falle aus Paket B: Eine Regel mit Geschwister-Selektor an einer Klasse, die
   beim Tippen wechselt, kann eine laufende Animation neu starten; nach dem Umzug die Hand im Dorf je Bild gegen
   vorher messen (Werkzeug `uebergabe/werkzeug/nach-b-hand.mjs`).
4. **Schaltermodul:** `src/seite/nacharbeit.js` löschen, den Import in `src/seite/szene.js` entfernen (die Regel
   «jedes Modul importiert zuerst das vorherige» in `tests/logic.test.mjs` muss grün bleiben), die Liste der Module
   im README und in den Tests nachführen. `ruhe.wartend` in `szene.js` bleibt (der frühe Hinweis des Prologs braucht
   es jetzt immer).
5. **Tests und Proben:** `tests/logic.test.mjs` (die zwei Tests der Führung «mit jedem Schalter»: sie laufen künftig
   einmal auf dem Standard; die Abdeckung der Regeln und des ganzen Durchspielens bleibt, nichts wird zahnlos),
   `tests/rezept.test.mjs`, `tests/geschichte-probe.mjs` (kennt heute `kamerahinweis`, `rezept`, den frühen Hinweis
   und die eigene Abfrage des Schalters: an den Standard anpassen), `tests/app-probe.mjs` (der Schritt zu
   `hauptknopf` läuft immer), `tests/sprachwechsel-probe.mjs`, `tests/texte.test.mjs`, `tools/spielserver.mjs`
   (prüfen, was dort `nach` meint; nur anfassen, wenn es der Schalter ist). `PRISMA_SCHALTER` als Mechanik der
   Werkzeuge bleibt (andere Schalter wie `?t=` laufen darüber).
6. **Kommentare und Doku:** Verweise auf `?nach=…` und auf «Ticket 13» als Begründung in Kommentaren berichtigen (der
   Kommentar beschreibt, was der Code tut, nicht seine Geschichte). `README.md` (Aufbau, Tests, Adress-Schalter) und
   `CONTEXT.md` nachführen, soweit sie Ersetztes beschreiben oder Neues fehlt (z. B. der Umriss des Ziels, die zweite
   Zeile des Hauptknopfs). `CLAUDE.md` und `.scratch/aussehen/STAND.md` fasst der Auftraggeber selbst an.
7. **Nicht anfassen:** `tests/bildvergleich/referenz*/` (kein `--write`), `bilder/`, `main`, die Werkzeuge unter
   `.scratch/aussehen/uebergabe/` (nur lesen und benutzen; neue Werkzeuge dorthin mit Vorsilbe `fest2-` sind in
   Ordnung).

## Beleg (Abnahme)

- **Pixelvergleich im Handyformat (hochkant 393 × 873, dazu 360 × 640 und Handy quer für Kapsel, Karte, Kopfzeile,
  «Dorf überspringen»):** «vorher» aus der Arbeitskopie `../prisma.worktrees/schau-c` (784357f, im Code gleich wie
  der Ausgangsstand) mit `PRISMA_SCHALTER='nach=neu'`, «nachher» aus der eigenen Arbeitskopie ohne Schalter. Die
  Werkzeuge und Stände aus Ticket 12 wiederverwenden (`uebergabe/werkzeug/fest-gleich.mjs`, `fest-vergleiche.mjs`,
  `fest-diff.mjs`, `fest-gruppen.mjs`, `fest-ablauf.mjs`, `fest-blatt.mjs`; dort waren es 192 Stände) und um die
  Stände ergänzen, die die Nacharbeit neu zeigt: Prolog jede Tafel und Angebot (weicher Rand, heller Lampenhinweis),
  Epilog; im Dorf jeder Schritt mit Umriss des Ziels, die Hand mit dem echten Ring, die Antwort auf den falschen
  Stein, das stehende Rezept, Übung 2/3/4 mit und ohne Kamerahinweis; Menü in den Lagen mitten/neu/im
  Dorf/wiederholt/geschafft; Übersicht je Welt gewählt und Dorf; Kopfzeile je Welt; Karte «Gelöst» mit Bestmarke;
  Abschluss je Welt (auch unter 860 px Höhe); Filter auf Wüste, Meer, Dorf und einem dunklen Brett. Mit fester Zeit
  (`?t=`). Erwartet: Abweichung 0. Jede Abweichung einzeln erklären (als Erklärung zählt nur Streuung der Rasterung,
  und nur wenn «vorher» gegen «vorher» dieselbe Streuung zeigt).
- **Verhalten in der Zeit** (das sieht der Pixelvergleich mit fester Zeit nicht): Deckkraft und Lage je Bild, vorher
  mit `nach=neu` gegen nachher ohne Schalter, für die Hand im Dorf (Wiederkommen nach einem Tipp, Vorzeigen des
  Rings), den frühen Hinweis im Prolog (Zeitpunkt je Tafel), das Schliessen der Übersicht (Kopfzeile und Schleier)
  und das Ausblenden der Knöpfe des Angebots.
- **Kontaktbogen** der «nachher»-Bilder (je Bereich einer: Oberfläche, Einstieg, Dorf, Welten) unter
  `uebergabe/welle-2/fest2/`.
- **Tests:** `logic`, `testschnittstelle`, `texte`, `app`, `geschichte`, `rezept`, `drehkurve`, `loesungsplan`,
  `speicher`, `typecheck`; Build ohne neue Warnung; Proben im Handyformat: `geschichte-probe --handy --dorf` und
  `--handy --grad leicht`, `app-probe`, `sprachwechsel-probe`. Kein Bildvergleich gegen Referenzen, nichts im
  Desktopformat, nichts auf Englisch ausser `texte`.
- `grep -rn "nacharbeit\|nach-\(a\|b\|c\)\.css\|html\.nach-\|nach=" src tests tools README.md CONTEXT.md docs` findet
  nichts mehr, was den Schalter meint.

## Bericht

Was gelaufen ist und mit welchem Ergebnis, was nicht gelaufen ist, jede Abweichung im Pixelvergleich und in den
Messungen, was gelöscht wurde (Zeilen je Datei) und jede Stelle, an der du unsicher warst, ob etwas noch gebraucht
wird. Nichts beschönigen; ein Agent ist nicht die Abnahme.
