# 26: Nachlese zu Welle 3 nach der Wahl: das Gewählte wird Standard, das Verworfene fällt weg, der Schalter `?n3=` fällt weg

**Spec:** ../spec.md · Wahl: ../nachlese-welle-3-wahl.md (wörtlich) · Vorschläge: 25-nachlese-welle-3-vorschlaege.md ·
Berichte der Umsetzer: ../uebergabe/welle-3/n3-a/bericht.md, ../uebergabe/welle-3/n3-b/bericht.md · Vorbild für Ablauf
und Beleg: 23-welle-3-wahl-fest.md · Übergabe: ../STAND.md, Abschnitt «Stand 31.12.2026»

**Status:** ready-for-human (31.12.2026: umgesetzt, reviewt und lokal nach `feature/aussehen` gemergt, 6f011f1; Bericht `uebergabe/welle-3/fest4/bericht.md`. Aus dem Review dazu: Tests 1ced453, Behebung «neues Brett im Wisch» 868489e. Es fehlt die Abnahme am Poco)

**Blocked by:** nichts (25 ist gemergt, b151477)

## Ziel

Ohne jeden Schalter verhält und zeigt sich das Spiel genau so wie heute (Stand `feature/aussehen`, im Code b151477) mit

`?n3=raste-immer,ring-hell,reise-schnitt,reise-schatten,satz-spaet,umbruch`

(im Folgenden «die Wahl», 6 Namen). Den Schalter `?n3=` und `src/seite/nachlese3.js` gibt es danach nicht mehr. Das ist
ein reiner Umbau: Am gewählten Aussehen und Verhalten ändert sich nichts, auch nichts «zum Besseren». Die einzige
erlaubte Ausnahme steht unter Umfang, Punkt 3.

## Umfang

1. **Gewähltes wird Standard** (`raste-immer`, `ring-hell`, `reise-schnitt`, `reise-schatten`, `satz-spaet`,
   `umbruch`): Jede Abfrage `nachlese3('<name>')` und jede Klasse `.n3-<name>` dieser Namen fällt weg, der neue Zweig
   bleibt allein stehen. Der alte Zweig, den er ersetzt hat, wird gelöscht samt allem, was dann niemand mehr braucht
   (Funktionen, Konstanten, CSS-Regeln, Testfälle). Prüfe jeden Kandidaten am Code, bevor du löschst. Stellen:
   `src/kamerawerte.js`, `src/seite/kamera.js`, `src/seite/eingabe.js` (Raste, Gleiten, Tipp im Gleiten, Ring),
   `src/stil/oberflaeche.css` (Begleitstrich des Rings), `src/seite/geschichte/geschichte.js`, `daten.js`,
   `src/stil/geschichte.css` (Reise: Klasse `.hell`, Schnitt, Schatten; Satz der Übergabe; Umbruch), `src/seite/szene.js`
   (Importzeile).
2. **Verworfenes fällt weg** (`sicht-passt`, `menue-grund`): Zweig, Zustände (`cameraRig.passt` und alles, was nur der
   angepasste Abstand braucht), CSS (`src/stil/menue.css`), der Aufbau «zuerst der Grund» in
   `src/seite/oberflaeche/menue.js` samt den Korrekturen dazu, und ihre Tests. Es bleibt genau, was das Spiel heute ohne
   diese zwei Namen tut.
3. **Eine Regel für die Raste (einzige erlaubte Vereinfachung):** Mit `raste-immer` als Standard gibt es zwei Wege zur
   geraden Ansicht: die alte 12-Grad-Raste in `kameraLos` (Ziel wird direkt gesetzt) und das Gleiten aus `kameraRuht`.
   Prüfe, ob die alte Raste wegfallen kann, so dass `kameraRuht` alles übernimmt. Das ist nur zulässig, wenn die Sicht
   danach in jedem Schritt gleich läuft wie heute mit der Wahl (Winkel je Bild aus 3, 8 und 11 Grad, mit und ohne
   «weniger Bewegung»); der einzige erlaubte Unterschied ist, dass ein Tipp innerhalb der alten 12 Grad dann wie überall
   erst unter `tippBis` zählt. Läuft die Sicht nicht gleich, bleibt die alte Raste, und du sagst im Bericht warum. In
   beiden Fällen als **eigener letzter Commit**, damit der reine Umbau davor für sich belegt ist.
4. **Schalter weg:** `src/seite/nachlese3.js` und sein Import fallen weg. Die Importkette (`tests/logic.test.mjs`:
   jedes Modul importiert zuerst das vorherige) muss wieder ohne dieses Glied stimmen: Die erste Importzeile von
   `szene.js` ist dann wieder die aus `./konfiguration.ts`.
5. **Namen:** Wo ein Name nur wegen des Schalters «immer», «spaet», «hell», «n3» o. ä. heisst (Konstanten wie
   `RASTE_IMMER`, `satzSpaet`, CSS-Variablen, Klassen), bekommt er den schlichten Namen des ersetzten Teils, sofern das
   ohne Verwechslung geht. `.hell` an der Schrift der Reise darf bleiben (es beschreibt den Himmel, nicht den Schalter).
6. **CSS:** Regeln ohne `.n3-…` dorthin, wo sie fachlich stehen; wo sie eine alte Regel überschreiben, ersetzt die neue
   die alte: keine doppelten Regeln, keine Spezifitäts-Krücken. Achtung bei `umbruch`: Die Regel schlägt heute über ihre
   Spezifität ein `text-wrap: pretty` der Szene; nach dem Umzug muss der Umbruch gleich bleiben.
7. **Tests:** Tests des Gewählten laufen ohne Schalter weiter, Tests des Verworfenen fallen weg, nichts wird zahnlos.
   - `tests/nachlese3-oberflaeche.test.mjs`: Was bleibt (Reise, Satz, Umbruch), wandert in die fachlich passenden
     Tests (`reise.test.mjs`, `uebergabe.test.mjs`, ein Stiltest) oder die Datei bekommt einen Namen ohne «nachlese3»;
     `tests/alle.mjs` und README anpassen.
   - `tests/uebergabe.test.mjs`: Der Beginn des Satzes steht als Zahl im Test (1,4 s), nicht als Verweis auf den Wert
     aus dem Code (die Lücke M27 aus dem Review: Standard `satz` 0,6 → 0,9 blieb grün). Der Test «kostet höchstens
     0,3 s» bleibt.
   - `tests/kamerawerte.test.mjs`, `tests/drehkurve.test.mjs`: Fälle «ohne Schalter» (alte Raste allein, kein Gleiten,
     Ring ohne Begleitstrich) fallen weg oder werden zum Standardfall; die Fälle zu `sicht-passt` fallen weg; alle
     Tests zum Gleiten, zur Umkehr, zum Rückflug, zu «weniger Bewegung» und zum Tipp im Gleiten bleiben.
   - `tests/nachlesewerte.test.mjs`: Der Test «Die Werte stehen fest» bekommt die neuen festen Werte dazu, wo sie in
     `nachlesewerte.js` liegen.
   - Gegenproben: Für jeden der sechs Namen mindestens eine Mutation am Code, die einen Test rot macht (Liste im
     Bericht).
8. **Kommentare und Doku:** Verweise auf `?n3=…` und auf Tickets als Begründung in Kommentaren berichtigen (der
   Kommentar beschreibt, was der Code tut, nicht seine Geschichte). `README.md` (Tests, Adress-Schalter, Steuerung) und
   `CONTEXT.md` nachführen (Gleiten zur Vierteldrehung, Tipp im Gleiten, Ring auf hellem Grund, Schrift der Reise über
   hellem Himmel). `CLAUDE.md` und `.scratch/aussehen/STAND.md` fasst der Auftraggeber selbst an.
9. **Nicht anfassen:** `tests/bildvergleich/referenz*/` (kein `--write`; die Referenzen sind veraltet), `bilder/`,
   `main`, die Vorschauseiten unter `.scratch/aussehen/uebergabe/` (nur lesen; bestehende Werkzeuge benutzen, neue
   dorthin mit Vorsilbe `fest4-`). Nichts pushen, nichts nach `feature/aussehen` mergen: das macht der Auftraggeber nach
   dem Review.

## Arbeitsweise

- Arbeitskopie `../prisma.worktrees/fest4` (Branch `feature/aussehen-n3-fest`, im Code gleich wie b151477). «Vorher» ist
  `../prisma.worktrees/n3-vorher` (im Code gleich, losgelöst; dort nichts ändern, nur bauen und aufnehmen).
- In Schritten: Steuerung (`raste-immer`, dann `sicht-passt` weg, dann `ring-hell`), Oberfläche (`reise-*`,
  `satz-spaet`, `umbruch`, dann `menue-grund` weg), dann `nachlese3.js` weg und Doku; zuletzt Punkt 3. Je Schritt ein
  Commit mit grünem Bau und den Node-Tests des Teils.
- Nur das Handy: keine Aufnahmen und Tests im Desktopformat, Bildvergleich gegen Referenzen gar nicht, Englisch nur
  über `texte`. Schwere Läufe über `tools/leise.sh` mit Zeitgrenze (Regeln in `CLAUDE.md`, Abschnitt Prüfläufe).
- Wer pausieren muss: Stand committen, `uebergabe/welle-3/fest4/pause.md` mit Befehlen und offenem Rest schreiben.

## Beleg (Abnahme)

«Vorher» aus `n3-vorher` mit `PRISMA_SCHALTER='n3=<die Wahl>'`, «nachher» aus `fest4` ohne Schalter; hochkant
393 × 873, dazu 360 × 640, wo unten genannt. Die Werkzeuge der Umsetzer wiederverwenden
(`uebergabe/werkzeug/n3a-schritt.mjs`, `n3a-beleg.mjs`, `n3b-schritt.mjs`, `n3b-gleich.mjs`, `n3b-umbruch.mjs`; für
ganze Bilder die `fest-*`-Werkzeuge aus Ticket 23).

- **Schritt für Schritt mit angehaltener Uhr** (Oberfläche, Klassen, Ton, Zeitmarken, Kamera; erwartet: 0 Unterschiede
  ausser den Grössen, die auch «vorher» gegen «vorher» streuen: Lichtfluss, Bloom, Funken, Lichtpunkte): Drehen und
  Loslassen im Bergwald und in der Wüste (langsam aus 40 Grad, rascher Wisch, Aufsetzen im Schwung, Tipp im Gleiten,
  «Sicht zurück» im Gleiten), dasselbe mit «weniger Bewegung», Übung 2 im Dorf; Aufsetzring in Wüste, Meer und
  Planeten (kurz und lang gedrückt); Übergabe Dorf → Bergwald (beide Grössen, nach allen Übungen und nach «Dorf
  überspringen»: dort ist der Satz einzeilig, das war bisher nicht belegt); Reise Bergwald → Meer und Meer → Wüste
  (beide Grössen), dazu eine Reise in eine dunkle Welt; Menü öffnen und schliessen in Wüste und Vulkan (muss gleich
  sein wie heute ohne Schalter); Prolog und Band der Übungen (Umbruch).
- **Umbruch:** dieselben 35 Texte wie im Bericht von Paket B, beide Breiten: Zeilen gleich wie vorher mit der Wahl.
- **Ganze Bilder** an den Ruhepunkten dieser Abläufe: Abweichung 0 oder so gross wie «vorher» gegen «vorher».
- **Proben mit Bildtakt** lässt der Reviewer laufen, nicht du.

## Bericht

`uebergabe/welle-3/fest4/bericht.md`: Commits, je Name was gelöscht und was umbenannt wurde, Entscheid zu Punkt 3 mit
Zahlen, Beleg mit Zahlen, Tests und Gegenproben, was ungeprüft blieb.
