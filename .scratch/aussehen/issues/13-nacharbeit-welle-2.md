# 13: Nacharbeit zu Welle 2 (nach der Neubenotung vom 26.12.2026)

**Spec:** ../spec.md · Gutachten: ../gutachten/welle-2/ (`animation.md`, `spielfluss.md`, `steuerung.md`,
`oberflaeche.md`, `elemente.md`, `licht.md`; je der Abschnitt «Was zur 8 fehlt» und «Neu aufgefallen») · Aufnahmen
des Stands: ../uebergabe/neu2/ (`filme.md`, `auffaellig.md`) · Wahl des Nutzers: ../welle-2-wahl.md

**Status:** erledigt (gemergt als fceef98, 0e68946, 784357f am 26.12.2026; vom Nutzer am 26.12.2026 gewählt: alle zwölf)

**Blocked by:** nichts (12 ist gemergt)

## Rahmen

Drei Pakete, die nebeneinander laufen: **A Einstieg**, **B Dorf**, **C Oberfläche**. Jedes hat zwei Arten von Punkten:

- **Fehler (ohne Schalter):** etwas springt, steht doppelt oder erlischt in einem Bild. Es gibt genau eine richtige
  Lösung; sie gilt sofort für alle.
- **Vorschläge (hinter dem Schalter):** sichtbare Änderungen, die der Nutzer an einer Vorschau wählt. Schalter
  `?nach=<liste>` über `src/seite/nacharbeit.js` (`nacharbeit('<name>')` im Code, Klasse `html.nach-<name>` im CSS,
  `neu` = alle). **Ohne Schalter bleibt alles pixelgleich wie heute** (ausser den Fehlern). Die Namen stehen fest
  (Liste `NACHARBEIT` im Modul); kein Paket legt neue an.

Nur Handy (hochkant; Querformat des Handys darf nicht brechen). Keine neuen Konzepte, keine Punkte aus Welle 3
(P7b, P7c, P9a, P9b, P10, P8). Was der Nutzer am 25.12. verworfen hat (Schild, zweiter Kegel, Nicken, Strichring,
Namen der Knöpfe, Glocke, «Schliessen» unten), kommt nicht durch die Hintertür zurück; wo ein Vorschlag daran
streift (`ziel`, `rezept`), ist er bewusst kleiner und anders und steht als Frage in der Vorschau.

CSS der Vorschläge in eine eigene Datei je Paket (`src/stil/nach-a.css`, `nach-b.css`, `nach-c.css`, in
`src/stil/index.css` als letzte importiert), damit die Pakete sich nicht in die Quere kommen und das Aufräumen nach
der Wahl einfach bleibt. Fehler werden an Ort und Stelle behoben.

## Paket A: Einstieg (`src/seite/geschichte/`, `src/stil/geschichte.css`)

**Fehler**
- A1 **Angebot, harte Schnitte:** Nach der Wahl blenden beide Knöpfe in rund 180 ms aus (der Druckzustand des
  gewählten bleibt bis dahin sichtbar; der Tippring steht nie allein). Der Kicker «IM DORF» blendet mit dem Satz ein,
  nicht ein Bild vorher voll. «Überspringen» blendet in rund 200 ms aus (Ende des Prologs) und steht beim Weg vom Menü
  in den Prolog nicht voll über dem ausblendenden Menü, sondern kommt mit der ersten Tafel. Belege: `animation.md`
  (einstieg 53,25–53,92 s, 57,49–57,50 s, 10,31 s; einstieg-wald 57,80–57,85 s).
- A2 **Überblendungen mit einem Stern:** Ins Dorf (einstieg 57,62–57,89 s) und in den Wald (einstieg-wald
  59,9–60,3 s) stehen nie zwei Polarsterne, zwei Sternbilder oder zwei Schwärme Glühwürmchen zugleich: das Gemalte
  dieser Teile geht zuerst (rund 150 ms), dann die Blende. Die Länge der Blende (0,8 s) bleibt.
- A3 **Abschied vom Dorf, Textsprung:** Der Satz bleibt stehen, wenn «TIPPEN» verschwindet (uebung-4 27,38 → 27,41 s,
  rund 33 px); der Platz des Hinweises bleibt reserviert oder der Hinweis blendet aus, ohne den Fluss zu ändern.

**Vorschlag `prolog`**
- Die erste Fahrt des Prologs dauert rund 4 statt 6 s, und «Tippen» erscheint entsprechend früher (Ziel: die erste
  Drehung des Skripts fällt 5 bis 8 s früher; `spielfluss.md`, «zur 8» 4). Die übrigen Tafeln bleiben.
- Der Hinweis zur Lampe ist mindestens 86 % hell, auch im Tal seines Pulses (`oberflaeche.md`, «zur 8» 8).
- Die harte waagrechte Kante unter der Tannenreihe im Vordergrund (Tafeln 1, 4, 5, Angebot; schwarzer Streifen auf
  Tafel 3) läuft weich aus und liegt nicht mehr in der Textzone. Wenn das nur mit neuen Bildern ginge: nicht bauen,
  melden.

## Paket B: Dorf (`src/seite/fuehrung.js`, `src/seite/eingabe.js`, `src/seite/rezept.js`, `src/daten/level.js`, `src/logik.js`)

**Fehler**
- B1 **Kegel der Führung:** Der alte Lichtkegel geht in rund 200 ms weich aus statt in einem Bild (uebung-1
  8,40 → 8,41 s; `fuehrung.js` entfernt die alten Kegel sofort). Gilt für den Kegel beim Weigern und für den Wechsel
  von Schritt zu Schritt.
- B2 **Füllring schliesst:** Beim echten langen Drücken (im Dorf und in jedem Level) ist der Ring voll, bevor der
  Stein dreht, und steht rund 50 ms geschlossen (heute dreht der Spiegel bei 85 bis 90 %: uebung-1 22,76 s,
  nach-geloest 17,10 s). Die Schwelle des langen Drückens bleibt.
- B3 **Kegel zum Kristall rechtzeitig:** In «Mischung» wandert der Kegel in dem Bild zum Kristall, in dem das Licht
  dort ankommt, nicht 0,6 s später (`spielfluss.md`, «zur 8» 3).

**Vorschläge**
- `ring` **Ein Ring fürs lange Drücken:** Die zeigende Hand führt denselben Ring vor wie der echte (Halbmesser 36,
  gegen den Uhrzeigersinn, gleiche Dauer wie die Schwelle), immer in der Form, die sie heute in der Schleife nach
  drei Tipps hat. Auf blosses Tippen im Schritt «langes Drücken» antwortet nur ein Ring (heute zwei ineinander:
  uebung-1 12,66–13,56 s). Während des eigenen Drückens weicht die Hand zur Seite oder blendet aus, damit sie den
  echten Ring nicht verdeckt. Belege: `steuerung.md` («zur 8» 4), `animation.md` («zur 8» 4).
- `nein` **Falscher Stein im Dorf:** Wer einen Stein antippt, der gerade nicht dran ist, bekommt eine sichtbare
  Antwort auch im Abgedunkelten: das Weigern mit rotem Rand ist dort zu sehen (heute rund 0,12 s Wackeln im Dunkeln,
  uebung-2 3,78–3,95 s), die Hand zeigt sofort wieder vor, der Kegel des richtigen Steins pulst einmal
  (`steuerung.md` «zur 8» 5, `animation.md` «zur 8» 9).
- `ziel` **Ziel im Licht:** Der Stein, den der laufende Satz als Ziel nennt (der Kristall in Übung 1), ist von der
  Abdunkelung ausgenommen: kein zweiter Kegel, kein Rand, er bleibt nur so hell wie ohne Führung (`elemente.md`
  «zur 8» 4, `spielfluss.md` «zur 8» 3). Das streift den abgewählten zweiten Kegel und ist darum eine Frage.
- `rezept` **Rezept zur Erklärung:** In «Mischung» öffnet sich das Rezept am Kristall zum Satz «Rot und Grün ergeben
  Gelb» noch einmal und bleibt, solange der Satz steht (heute ist es dann schon weg). Kein Schild, nur das Rezept,
  wie es beim Antippen des Kristalls erscheint. Streift das abgewählte Schild und ist darum eine Frage.
- `kamerahinweis` **Hinweis zur Kamera nur einmal:** «Ein Finger dreht die Ansicht …» steht nur in Übung 2 (heute in
  sechs Schritten über drei Übungen, bis man einmal dreht).

Abnahme Dorf: Die Prüfung aller Stände der Führung («ohne Sackgasse», `tests/logic.test.mjs`) bleibt grün, mit jedem
Schalter einzeln und mit `neu`.

## Paket C: Oberfläche (`src/stil/`, `src/seite/oberflaeche/`, `index.html`, `src/seite/brett/elemente.js` nur für `filter`)

**Fehler**
- C1 **Zwei Kopfzeilen beim Schliessen der Übersicht:** Die Kopfzeile des Levels kommt erst, wenn die der Übersicht
  weg ist (bedienung 28,41 s, `film/bedienung-hoch/1638.jpg`).

**Vorschläge** (Masse und Belege in `oberflaeche.md`, «zur 8» 1 und 4 bis 7; `steuerung.md`, «zur 8» 6)
- `rand` **Ein Rand von 16 pt:** Kapsel, «Dorf überspringen» und «Schliessen» stehen 16 pt vom Rand und fluchten mit
  Karte, Band und «Mit Noa üben» (heute 12 bzw. 10,5 pt). Die sichere Zone des Handys (`safe-area`) bleibt beachtet.
- `uebersicht` **Übersicht ohne Kollisionen:** Beschriftungen frei von Ringen und Wahlkreis (Abstand mindestens 6 pt;
  das Etikett des Dorfs rechts neben dem Kreis ab Halbmesser + 8 pt), «POLARSTERN» 16 pt vom Rand, im Dorf keine
  Legende «Bestzeit / wenigste Drehungen» und Kacheln einzeilig mit einem Zeichen für «gelöst», Schrift der
  Sternkarte mindestens 10 px, Zahlen auf der Grundlinie ihrer Titel. Wischen zwischen den Welten greift auf der
  ganzen unteren Hälfte, nicht nur auf den Kacheln.
- `hauptknopf` **Ein Hauptknopf:** «Weiter» im Menü im Satz von `.k-haupt` (Schnitt 400, Laufweite 0,16 em), die
  zweite Zeile dort ohne Wiederholung des Textes darüber; «Weiter» im Band mindestens 44 pt hoch (heute 85 × 35 pt)
  und im selben Schnitt; «Dorf überspringen» als leiser Knopf auf einer Zeile.
- `kopf` **Kopfzeile auf unruhigem Grund:** Der Schleier hält seine Dichte bis unter die Zielzeile (rund 85 pt) und
  läuft erst dann aus; leere Rauten bekommen eine dunkle Aussenlinie. Prüfen an Vulkan, Planeten und Sternen; auf
  Sand und Meer darf kein dunkleres Band entstehen als heute.
- `abschluss` **Weltabschluss als Stufe:** Der Kleine Wagen auf der Karte rund 96 × 40 pt (heute 35 × 22), Sterne ab
  3 pt, das Aufleuchten des neuen Sterns sichtbar; «GELÖST» fällt in dieser Karte weg (der Satz der Welt trägt);
  die Zeile der Bestwerte («Neue Bestzeit», «Weniger Drehungen») bekommt einen eigenen Akzent (auch in der
  gewöhnlichen Karte).
- `filter` **Filter auf hellem Grund satter:** Auf Sand, Meer und im Dorf ist der Filter kein blasser Geist mehr
  (Weissanteil 0, Deckkraft rund 0,85, Eigenleuchten rund 0,3; die Form bleibt; `elemente.md` «zur 8» 3). Auf dunklen
  Brettern ändert sich nichts.

## Beleg je Paket

- **Ohne Schalter gleich:** Pixelvergleich im Handyformat vorher (Stand vor dem Paket) gegen nachher ohne Schalter für
  die Stände, die das Paket berührt (Werkzeug `uebergabe/werkzeug/fest-gleich.mjs` und `fest-vergleiche.mjs` als
  Vorlage); Abweichungen nur dort, wo ein Fehler behoben wurde, einzeln benannt.
- **Fehler behoben:** je Fehler ein enger Bogen Bild für Bild vorher gegen nachher (Werkzeuge `neu2-*`, `blatt.mjs`).
- **Vorschläge:** je Schalter Bilder oder ein enger Bogen heute gegen neu unter `uebergabe/welle-2/nach/<paket>/`.
- **Tests:** die Node-Tests der geänderten Teile, `typecheck`, Build; `geschichte-probe` (A: ganz, B: `--dorf`) im
  Handyformat ohne Schalter und mit `PRISMA_SCHALTER='nach=neu'`. Kein Bildvergleich gegen Referenzen, nichts im
  Desktopformat, nur Deutsch.
- **Bericht:** was lief, was nicht, was vom Ticket abweicht, was nicht ging.
