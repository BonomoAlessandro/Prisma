# 20: P9b Reise und Schrift

**Status:** ready-for-agent
**Blocked by:** 15 (Nahtstellen), 16 (P9a: `eingabe.js`, Ringe), 18 (P10: `levelfluss.js`, Aufbau), 21 (P11: `bildschritte.js`)
**Blocks:** 22 (P8, zuletzt)

Rahmen, Schalter, Dateibesitz, Regeln und Lieferung stehen in `15-welle-3-nahtstellen.md`. Konzept: `spec.md`, «P9b»
und Zuschnitt vom 28.12. (Zeile 5). Kurzname: `p9b`. Das Paket läuft neben 17 (P7c); beide fassen
`geschichte.js` an, nach Funktionen getrennt (Tabelle in 15).

## Ziel

Die Reise landet mit einem Akzent, der Abstieg läuft ohne Schrift, und kein Satz liegt mehr auf einem dunklen Oval:
weder auf der Reise noch beim Einstieg ins Dorf.

## Befunde

| Quelle (Gutachten vom 28.12., `gutachten/nacharbeit-2/`) | Befund | Punkt |
|---|---|---|
| animation B11, Vorschlag 5 | Landung ohne Akzent: Stern über dem Brett bei 32,29 s (`film/reise-hoch/1916.jpg`), weg bei 32,64 s, das Brett «steht stumm da», Strahlen ab 32,94 s | 2, 3 |
| animation B11, oberflaeche G2 | Der dunkle runde Fleck hinter dem Satz steht 21,8–29,8 s im hellen Himmel (`boegen/eng-abschluss-reise.jpg`, `film/reise-hoch/1418.jpg`) | 4 |
| oberflaeche Neu 7 | Einstieg ins Dorf: «TIPPEN» direkt über hellen Schneegipfeln, der Hof zeigt Stufen (`oberflaeche/einstieg-dorf-satz.jpg`, `film/einstieg-hoch/3090.jpg`); «hängt an derselben Regel» | 4 |
| oberflaeche G5 | Kicker der Geschichte 10 px bei 58 Prozent (`geschichte.css:17`), unter der Grenze von 11 px | 5 |
| oberflaeche G8 | Schwarze Scheiben im Wegband | 6 |
| licht «Zur 8» 7 | Vignette auf den Tagwelten | 7 |

## Was der Code heute macht (Stand b360dfc)

- `story.travel` (`src/seite/geschichte/geschichte.js:987`): Untertitel der Ankunft, Flug 6 s, `anhalten()` wartet
  auf den Tipp und leert nur die Aufforderung; danach `await sunk`, dann schwebt das Licht, solange die neue Welt
  einblendet (bis 8 s); erst `fall` ruft `close()`, und `#story` blendet 0,8 s aus (`geschichte.css:11`). Der Satz
  steht also nach dem Tipp weiter.
- `story.fall` (`:1809`): 2,8 s (`STORY_FLUG.fall`), Deckkraft des Lichts `1 − smoothstep(k, 0.72, 0.95)`, das Level
  wächst ab `k > 0,6` (`enterLevel(index)`, ohne Zeitplan: diagonale Welle `waveDelay`, `levelfluss.js:587`). Am Ende
  geschieht nichts. Bahn und Tempo des Falls hat der Nutzer abgenommen (Tickets 11 und 12, «gleichmässig im Bild»;
  `geschichte-probe` prüft das mit `pruefeFallImBild`).
- Untertitel der Ankunft: `#story .caption.mitte::before` (`geschichte.css:73–77`) malt ein Oval (Ellipse 46 × 24
  Prozent, 0,5) und einen Verlauf vom unteren Rand (0,6 bis 34 Prozent Höhe). `fillCaption` (`:2011`) setzt `.mitte`.
- Leiste: `#story .path .scheibe { fill: rgba(3, 3, 8, 0.82) }` (`geschichte.css:31`).
- Vignette: `LOOK.vignette` = 0,55 (`konfiguration.ts:70`), fest als `uVignette` (`bildschritte.js:40`, `:92`).

## Umfang

Kein Punkt ohne Schalter.

1. **`reisetext`: Der Abstieg läuft ohne Schrift.** Mit dem Tipp, der das Anhalten beendet (`anhalten` in `travel`
   und in `enter`), blenden Kicker, Satz und Leiste in **400 ms** aus (heute bleiben sie bis zum Fall und gehen dann
   in 0,8 s). Schwebt das Licht danach noch, weil die Welt einblendet, schwebt es ohne Text. Der Tipp bekommt damit
   seine Antwort sofort und unabhängig vom Laden. Nichts wird länger. Gebaut in `anhalten` (`:2052`, eine Wahl am
   Aufruf), nicht in `enter`: Dessen Anfang gehört Ticket 17.
2. **`landung`: Schlusspunkt des Falls** (berührt den abgenommenen Fall aus den Tickets 11 und 12: **Bahn, Tempo
   und Dauer bleiben**, `pruefeFallImBild` muss unverändert grün sein). Drei Teile, ein Name:
   - Das Licht verblasst später: `smoothstep(k, 0.72, 0.95)` → **`smoothstep(k, 0.85, 1.0)`**.
   - Das Brett glüht auf, wo es ankommt: ein weicher Lichtkreis in der Brettmitte, Halbmesser **0,6 → 2,4**
     Einheiten in **300 ms**, Deckkraft 0,5 → 0, kühles Weiss; auf hellem Grund als deckende Farbe wie
     `ringWeigernHell`, nur hell statt rot. Mit den vorgewärmten Ringen aus `eingabe.js` (`starteRing`, `:228`,
     Material des Lichtkreises: kein neues Programm, kein Ruck). **Nicht** über `shockUniforms`: Die Uhr der
     Lichtwelle (`shockClock`, `brett.js:92`) liefe sonst weiter, und Meer, Dorf und Moos spielten ihre ganze Welle.
   - Nur dieser erste Aufbau wächst von der Mitte: Verzug `hypot(x − 3, z − 3) · 0,05 s` statt `(x + z) · 0,035 s`
     (grösster Verzug 0,21 s statt 0,42 s; die Zeit bis «spielbar» wird nicht länger). Alle anderen Aufbauten
     (Weiter, Neustart, Übersicht) bleiben. Der Startpuls folgt derselben Reihenfolge.
   - Mit «weniger Bewegung» und `?t=`: kein Lichtkreis, Aufbau wie heute.
   - **Gelungen, wenn** im engen Bogen 32,2–33,0 s kein Bild steht, in dem weder Licht noch Lichtkreis noch ein
     wachsender Stein zu sehen ist (heute rund 0,3 s).
3. **`landeton` (Ton, zählt nur mit Hörprobe; gehört zum Kurznamen `toene`):** beim Aufglühen der Glockenton des
   Sterns dieser Welt eine Oktave tiefer: `audio.stern(n, 0, { oktave: 0.5 })`, Lautstärke 0,04 (der Stern selbst
   0,05), dafür eine Wahl `oktave` in `audio.stern` (`ton.js`, eine Zeile). Tiefster Grundton 220 Hz (Stern 1),
   höchster 440 Hz; die Teiltöne bei 2 und 2,76 liegen über 400 Hz. Nur mit `landung`. Nicht das abgewählte `glocke`
   (das war ein Ton zur Karte). Beleg ohne Gehör: wie in Ticket 22 beschrieben.
4. **`schleier`: gleichmässiger Schleier statt Oval,** für alle Ankünfte (Reise, Einstieg in eine Welt, Einstieg ins
   Dorf; mit `uebergabe` aus Ticket 17 auch der Abschied im Dorf). Hinter dem Satz liegt **rgba(3, 3, 8, 0.22)** über
   dem ganzen Bild, **600 ms** ein und aus; das Oval entfällt, der Verlauf vom unteren Rand unter der Leiste bleibt,
   der Schatten der Schrift bleibt. Weg: Klasse an `#story`, wenn der Untertitel `.mitte` trägt (`fillCaption`), und
   dessen `background-color` (die Transition gibt es, `geschichte.css:11`). **`schleier-dicht`** (gewinnt): **0,32**.
   **Gelungen, wenn** im Tageshimmel kein Fleck steht und «TIPPEN» an der hellsten Stelle (Schnee im Dorf, Sand,
   Meer) einen Kontrast von mindestens 4,5 zu 1 hat; die Messung entscheidet mit, welche Stufe an die Vorschau geht.
5. **`kicker`: Kicker der Geschichte** (`#story .kicker`): 10 px, 0,5 em, `--ink-dim` (58 Prozent) → **11 px,
   0,3 em, rgba(232, 230, 240, 0.86)**. Gewicht bleibt 300 (das abgewählte `kicker-400` kommt nicht zurück). Der
   Kicker der Bühne (`.scene .kicker`, 12 px) bleibt. Prüfen: «Kapitel 5 · Planeten» und der längste englische
   Kicker passen bei 360 pt auf eine Zeile.
6. **`scheiben`: Scheiben der Leiste als Glas.** `.path .scheibe`: `fill` rgba(3, 3, 8, 0.82) → **rgba(8, 8, 16,
   0.55)** mit feinem Rand **rgba(232, 230, 240, 0.2)**, 1 px (`vector-effect: non-scaling-stroke`). Die Zeichen
   bleiben (Strich 1,3). Vor Sand und vor Nacht prüfen, dass das Zeichen der wartenden Welt (32 Prozent) lesbar
   bleibt.
7. **`vignette`: Vignette auf den Tagwelten zurück.** `uVignette` folgt je Bild `uWeltHell`: 0,55 auf dunklen
   Brettern, **0,35** auf hellen (Meer, Wüste), gleitend im Überblenden der Welten. **`vignette-leicht`**
   (gewinnt): **0,2**. Bergwald, Vulkan, Planeten, Sterne und das Dorf bleiben pixelgleich. Ein Uniform, kein neues
   Programm.

## Nicht im Umfang

- Länge, Bahn und Tempo von Reise und Fall; die Rückfahrt der Kamera im Lösungsmoment (abgewählt).
- Der Abschied im Dorf und der Weg in den Bergwald (Ticket 17); hier nur die Regel für den Grund hinter dem Satz.
- Eine Schriftleiter für das ganze Spiel (oberflaeche Vorschlag 6: «die Spec hat die Schriftleiter gestrichen»).
- Abschluss einer Welt, Übersicht, Menü (Ticket 21); Klang der Reise (Ticket 22).

## Tests und Proben

- `geschichte`: Der Untertitel ist nach dem Tipp zu (Reise und Einstieg), auch wenn die Welt noch lädt; `.mitte` an
  `#story` folgt dem Untertitel und ist nach `close()` weg. Mutation: Klasse nie entfernen; `close()` erst im Fall.
- `logic`/`wechselplan`: Verzug «von der Mitte» als reine Funktion (Mitte 0, Ecken gleich, grösster Verzug kleiner
  als heute); nur der Aufbau aus `fall` nimmt ihn. `testschnittstelle`, `typecheck`.
- Reviewer, allein: `geschichte-probe --handy` (Reise, Einstieg; mit `pruefeFallImBild`) ohne Schalter und mit
  `PRISMA_SCHALTER='w3=p9b'`; dazu `--dorf` einmal mit dem Schalter (Einstiegssatz).

## Beleg

Nach `uebergabe/welle-3/p9b/`: Pixelvergleich ohne Schalter (Regel 3 in 15) samt Zeitspur der Deckkraft von `#story`
und des Lichts über Reise und Fall gegen die Basis; Film `reise-hoch` alt gegen neu, enger Bogen 29–34 s (33 ms);
Ankunft in Meer, Wüste, Bergwald, Planeten und Einstieg ins Dorf je alt, `schleier`, `schleier-dicht` mit gemessenem
Kontrast von Satz und «TIPPEN»; Leiste vor Sand und vor Nacht 4-fach; Vignette je Tagwelt in drei Stufen als ganze
Bilder (Ecken und Mitte mit RGB); 360 × 640 für Satz, Leiste und Kicker.

## An der Vorschau

1. Abstieg ohne Schrift: ja oder nein.
2. Landung mit späterem Verblassen, Lichtkreis und Aufbau von der Mitte: Erkennst du den abgenommenen Fall darin
   wieder?
3. Schleier statt Oval, und welche Stufe (0,22 oder 0,32)?
4. Kicker, Scheiben: ja oder nein.
5. Vignette je Tagwelt: wie heute, 0,35 oder 0,2?
6. Ton der Landung: bei der Hörprobe (Ticket 22).

## Bericht

Wie in 15, «Was jeder Umsetzer abliefert»; dazu die gemessenen Kontraste je Welt und Stufe, die Zeiten der Reise alt
gegen neu (Tipp, Text weg, Fall beginnt, Licht weg, erstes Element, spielbar) und der Weg, den das Aufglühen nimmt.
