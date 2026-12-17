# Bewertung der Oberfläche (17.12.2026)

Status: needs-triage

Stand: Punkt 2 umgesetzt (17.12.2026, `feature/lesbare-schrift`), die übrigen Punkte sind offen.

Durchgesehen aus zwei Blickwinkeln: **Gamedesign** (Spielfluss, Motivation, erste Minute, Wiederspielen) und
**UI/UX** (Lesbarkeit, Bedienung, Einheitlichkeit). Grundlage:

- alle Referenzbilder des Bildvergleichs (`tests/bildvergleich/referenz-gpu/`, Stand `feature/kantenglaettung`):
  Start, Prolog, Menü, Übersicht, Reise, vier Übungen im Dorf, sechs Welten vor und nach dem Lösen, Epilog; Desktop
  1280 × 800, Handy 390 × 844, quer 844 × 390;
- eigene Aufnahmen von Zuständen ohne Referenzbild (`bilder/`: Menü eines neuen Spielers, Angebot «Üben / Gleich los»;
  dazu die Liste der Sprachen auf dem Handy);
- der Code der Oberfläche (`src/stil/*.css`, `src/seite/oberflaeche/`, `eingabe.js`, `kamera.js`, `texte/de.json`),
  SPEC, PLAN und die Spec von Noas Geschichte, damit nichts vorgeschlagen wird, was schon entschieden ist.

Nicht geprüft: echtes Spielen über längere Zeit, Ton, ein echtes Handy und Spieltests mit fremden Personen.
Zeitangaben auf den Bildern (0:00) kommen aus dem Test, nicht aus dem Spiel.

## Gesamturteil

Prisma wirkt hochwertig und eigenständig: eine klare Bildsprache, ein Kernspiel, das man ohne Erklärung versteht,
und eine Geschichte, die Menü, Übersicht und Reisen über das Sternbild zusammenhält. Die grösste Schwäche ist nicht
der Entwurf, sondern die **Lesbarkeit der kleinen Dinge**. Bedienelemente und Hinweise sind oft 8,5–10 px gross,
gesperrt in Grossbuchstaben und halb durchsichtig gesetzt. Auf hellen Welten (Wüste, Meer) verschwinden sie fast.
Im Gamedesign fehlen zwei Dinge, die Puzzlespiele im Store heute meist haben: ein **Massstab für «gut gelöst»**
(Wiederspielwert) und eine **Hilfe beim Feststecken** (Abbrüche in den schweren Graden). Beides lässt sich mit dem
bauen, was schon da ist: dem Löser und der Führung aus dem Dorf.

## Was stark ist (behalten)

- **Eigene Welt je Kapitel:** Brett und Himmel wechseln (Moos, Gezeitenbecken, Lehm, Basalt, Glas im All). Jede Welt
  sieht man sofort, und das trägt den Fortschritt besser als jede Zahl.
- **Sternbild als roter Faden:** Der Kleine Wagen ist zugleich Karte im Menü, Übersicht des Grads und Leiste in der
  Reise. Der Fortschritt ist so Teil der Geschichte.
- **Kernspiel:** Tippen dreht um 45°, langes Drücken bzw. Rechtsklick zurück. Strahlen werden sofort neu gezogen,
  Ziele leuchten auf. Rund mit Leuchtring heisst drehbar, eckig mit Rand heisst fest, und zu Beginn jedes Levels
  pulsieren die drehbaren Elemente. Diese Formensprache ist klar.
- **Farben ohne Farbsehen:** Der Ring der Ziele hat für jede Grundfarbe einen festen Platz (Rot links, Grün rechts,
  Blau vorne). Mischziele lassen sich so auch ohne Farbsehen lesen, und die Punkte des Grads unterscheiden sich in
  der Form, nicht in der Farbe. Das ist gut gelöst.
- **Führung im Dorf:** Lichtkegel, Hand am Element und Band unten zeigen die Aufgabe dort, wo sie zu tun ist.
- **Sorgfalt:** ARIA-Texte, `prefers-reduced-motion`, 44 px grosse Knöpfe, sichere Ränder (`safe-area`) und eigene
  Layouts für hochkant und quer.

## Verbesserungen, nach Wirkung geordnet

| Nr. | Thema | Wirkung | Aufwand |
|---|---|---|---|
| 1 | Knöpfe unten rechts auf hellen Welten kaum sichtbar | hoch | klein |
| 2 | Bedienelemente und Hinweise zu klein und zu blass | hoch | klein |
| 3 | Massstab für «gut gelöst»: kleinste Zahl Drehungen | hoch | mittel |
| 4 | Hilfe beim Feststecken: Hinweis mit Lichtkegel | hoch | mittel |
| 5 | Weg bis zum ersten Zug (rund zehn Tipps) | hoch | klein bis mittel |
| 6 | Drei verschiedene Stile für den Hauptknopf | mittel | klein |
| 7 | Lesehof hinter Kopfzeile und «Gelöst» wirkt auf hellen Welten wie ein Fleck | mittel | klein |
| 8 | Dorf: drei Punktreihen mit drei Bedeutungen, zu viel Text auf einmal | mittel | klein |
| 9 | Handy hochkant: das Feld nutzt den Platz nicht | mittel | klein (prüfen) |
| 10 | Spiegelung im All verdoppelt Strahlen | mittel | klein bis mittel |
| 11 | Kopfzeile: Grad ohne Nutzen, Titel bricht auf dem Handy um | klein | klein |
| 12 | Menü: «Von vorn» neben «Weiter», «Datenschutz» oben auf dem Handy | klein | klein |
| 13 | Vor Steam: Auswahl auf dem Brett und kleine Einstellungen | Voraussetzung | mittel |

### 1. Knöpfe unten rechts auf hellen Welten kaum sichtbar

**Befund:** Neustart, Ton, Übersicht und Menü sind dünne Linien-Icons (18 px, Strich 1,2) in `--ink-dim` (58 %
Deckkraft), ohne Hintergrund (`#controls` in `src/stil/oberflaeche.css`). Vor Sand und Wasser sind sie kaum zu sehen
(`desktop-welt-3-vor.jpg`, `desktop-welt-2-vor.jpg`, `handy-welt-3-vor.jpg`), im Bergwald liegen Farne darunter
(`desktop-welt-1-vor.jpg`). Bei «Dorf überspringen» und «Überspringen» im Prolog ist es dasselbe.

**Warum es zählt:** Neustart und Menü braucht der Spieler genau dann, wenn er feststeckt. Ein Knopf, den man suchen
muss, macht das Gefühl schlimmer.

**Vorschlag:** Die Reihe bekommt eine ruhige dunkle Kapsel. Die Icons werden heller und etwas kräftiger:

```css
#controls { padding: 4px; border-radius: 999px; background: rgba(3, 3, 8, 0.5);
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
#controls button { color: rgba(232, 230, 240, 0.86); }
#controls svg { width: 20px; height: 20px; stroke-width: 1.5; }
```

Dasselbe gilt für `#btn-skip` und `#story .scene .skip`. Die Kapsel ist auf jeder Welt gleich, damit braucht es keine
Farben je Himmel.

### 2. Bedienelemente und Hinweise zu klein und zu blass

**Befund:** Viele Texte, die man lesen oder antippen soll, sind 8,5–10 px gross, gesperrt (0,3–0,6 em) und in
Grossbuchstaben in `--ink-dim` gesetzt:

- `#solved button` 10 px: «Weiter zum Meer», der Knopf nach jedem Level;
- `#story .scene .skip` 9 px («Überspringen»), `#story .tap` und `#story .scene .hint` 9 px («Klicken»,
  «Klicken zum Weitergehen»);
- `#hud .goal` 10 px, `.tier` 9 px («Ziele 0 / 3 · ●○○○ Leicht»);
- im Menü auf dem Handy `.menue-sprache` und `.menue-datenschutz` 8,5 px, `.menue-unter` 8,5 px;
- Start: «Klicken zum Starten» 10 px.

**Warum es zählt:** Gesperrte Grossbuchstaben sehen edel aus, lesen sich aber langsamer. Bei langen deutschen
Wörtern («Weitergehen», «Überspringen») wird das schlimmer. Auf einem Handy in der Sonne oder für ältere Spieler
werden solche Texte unlesbar. Die Spec verlangt «elegant», nicht «klein».

**Vorschlag:** Eine Typo-Regel für das ganze Spiel:

- Alles, was man antippen soll: mindestens 12 px, in `--ink` statt `--ink-dim`, Laufweite höchstens 0,2 em.
- Hinweise («Tippen», «Klicken zum Weitergehen»): mindestens 11 px.
- Gesperrte Grossbuchstaben nur für Titel und Kicker (Spieltitel, Weltname, «Kapitel 2 · Das Meer»). Knöpfe in
  normaler Schreibung oder nur leicht gesperrt.

Das ändert den Look kaum und bringt am meisten Lesbarkeit für den Aufwand.

**Umgesetzt** (17.12.2026, Branch `feature/lesbare-schrift`): Der Nutzer hat es anhand einer Vorschau mit Bildern
vorher/nachher aus dem Spiel gewählt. Die Werte stehen direkt in den Regeln von `src/stil/`, die Regel und drei
Helligkeiten (`--ink-knopf`, `--ink-leise`, `--ink-hinweis`) in `grund.css`. Abweichungen von der Vorschau:
- Auf dem Handy quer behält der Knopf bei «Gelöst» seinen knappen Innenabstand.
- Die Zeile im Knopf «Weiter» des Menüs hat quer 10 px, sonst 11 px.
- Auf Handys bis 340 px Breite haben Datenschutz und Sprache 11 px. Mit 12 px blieben auf 320 px nur 4 px Luft zum
  Titel, auf 360 px sind es 24 px.

Nicht angefasst: Titel und Kicker, die Beschriftungen der Karte im Menü und «Neue Bestzeit».

### 3. Massstab für «gut gelöst»: kleinste Zahl Drehungen

**Befund:** «Gelöst» zeigt Zeit und Drehungen (`desktop-welt-3-nach.jpg`), die Übersicht die Bestwerte je Level.
Ob 5 Drehungen gut sind, erfährt der Spieler nie.

**Warum es zählt (Gamedesign):** Ohne Massstab gibt es keinen Grund, ein gelöstes Level noch einmal zu spielen.
Die Übersicht mit «Wiederholen» und Bestwerten ist schon gebaut, aber nichts treibt den Spieler dorthin. Mit einer
erreichbaren Bestmarke wird aus 240 Leveln ein zweites, freiwilliges Spiel, ohne Druck für den, der nur die
Geschichte will. Die Zeit ist dafür der schlechtere Massstab: Sie schafft Hast, und Hast passt nicht zu einem ruhigen
Lichtspiel.

**Vorschlag:**

- Die kleinste Zahl Drehungen je Level vorab mit dem Löser rechnen. `tools/solver.mjs` zählt mit `clicksTo` schon
  die Klicks bis zu einer Lösung (je Element der kürzere Drehweg, passend zu ±45°). Das Minimum über alle Lösungen
  kommt in die Leveldaten.
- «Gelöst»: «4 Drehungen · bestmöglich» (still hervorgehoben), sonst «6 Drehungen · möglich sind 4».
- Übersicht: Eine gelöste Kachel mit Bestmarke bekommt ein kleines Zeichen (z. B. einen Ring um den Punkt), eine
  Welt mit allen Bestmarken einen goldenen Stern im Sternbild. Das ist ein Ziel für die ganze Reise, das zur
  Geschichte passt.
- Drehungen zuerst und gross, die Zeit kleiner daneben.

### 4. Hilfe beim Feststecken: Hinweis mit Lichtkegel

**Befund:** Wer in «Schwer» oder «Sehr schwer» nicht weiterkommt, kann nur neu starten oder aufhören. Ein Level
überspringen geht nicht: Die Kette sperrt alle späteren.

**Warum es zählt:** Auf dem Handy ist Feststecken der häufigste Grund, ein Puzzlespiel zu löschen. Weil die Kette
sperrt, endet die Geschichte für den Spieler an diesem Level.

**Vorschlag:** Ein freiwilliger Hinweis, der baut, was schon da ist:

- Nach einer Weile ohne Fortschritt (z. B. 2–3 Minuten) erscheint unten ein leiser Knopf «Hinweis». In den Grad-
  Stufen «Leicht» und «Mittel» kann er früher kommen.
- Der Hinweis nimmt die Lösung, die dem aktuellen Stand am nächsten liegt (`clicksTo` vom aktuellen Stand aus), und
  zeigt mit der Führung aus dem Dorf (Lichtkegel, Hand, Satz im Band) **ein** Element, das falsch steht, mit der
  Richtung.
- Ein Level, das mit Hinweis gelöst wurde, zählt als gelöst, aber ohne Bestmarke (siehe 3). So bleibt der Anreiz,
  es selbst zu schaffen.

### 5. Weg bis zum ersten Zug

**Befund:** Ein neuer Spieler tippt bis zur ersten Drehung etwa zehnmal: Start, «Beginnen», sechs Tafeln Prolog
(130 Wörter), «Üben», Einstieg ins Dorf. Im Menü wählt er zuerst unter vier Graden, bevor er das Spiel kennt
(`bilder/desktop-menue-neu.jpg`). Im Angebot sind «Üben» und «Gleich los» gleich gewichtet
(`bilder/desktop-angebot.jpg`). Wer «Gleich los» nimmt, lernt das lange Drücken und die Kamera nie kennen.

**Warum es zählt:** Die erste Minute entscheidet im Store, ob ein Spiel bleibt. Die Geschichte ist eine Stärke, aber
sie soll Lust aufs Spielen machen und es nicht hinauszögern.

**Vorschlag:**

- Beim allerersten Start (kein Stand in keinem Grad) gleich vom Startbildschirm in den Prolog von «Leicht». Das Menü
  kommt erst danach, wenn man es braucht (Esc, Knopf, Ende des Grads).
- Den Prolog auf drei bis vier Tafeln straffen. Tafel 6 («Hilf mit …») gehört ins Angebot.
- Im Angebot ist «Üben» der Hauptknopf (gefüllt), «Gleich los» der leise daneben.
- Wer «Gleich los» wählt, bekommt im ersten Level des Bergwalds einmal den Hinweis zum langen Drücken bzw.
  Rechtsklick im Band. Die Führung kann das schon.

### 6. Drei verschiedene Stile für den Hauptknopf

**Befund:** Der Hauptknopf sieht an drei Stellen anders aus. Im Menü ist er eine dunkle Pille mit hellem Rand und
Schein («Weiter»/«Beginnen»), in der Führung eine goldene, gefüllte Pille («Weiter» im Band), bei «Gelöst» ein
dünner Umriss mit 10 px Schrift («Weiter zum Meer»). Dabei ist der Knopf bei «Gelöst» der, den man am häufigsten
drückt: 60-mal je Grad.

**Vorschlag:** Ein Stil für die Hauptaktion überall, am besten der aus dem Menü (Pille mit Schein), und ein zweiter,
leiser für Nebenaktionen («Von vorn», «Gleich los», «Abbrechen»). Gold bleibt der Führung vorbehalten. Dann ist auch
klar: Gold heisst «das lernst du gerade».

### 7. Lesehof hinter Kopfzeile und «Gelöst» wirkt auf hellen Welten wie ein Fleck

**Befund:** Hinter der Kopfzeile und der Meldung «Gelöst» liegt ein runder, weicher, dunkler Hof (`#hud::before`,
`#solved::before`). Auf dunklen Welten sieht man ihn nicht. Auf Sand und Strand erscheint er als grauer Fleck oben
in der Mitte (`desktop-welt-3-vor.jpg`, `desktop-welt-2-vor.jpg`) und über dem Brett (`desktop-welt-3-nach.jpg`).

**Vorschlag:** Für die Kopfzeile einen Verlauf über die ganze Breite (oben dunkel, nach unten aus), wie eine
Vignette im Film. Er wirkt gewollt statt fleckig und hält überall gleich. Für «Gelöst» dieselbe Kapsel wie bei
Nr. 1 (dunkel, leicht unscharf) statt eines Hofs ohne Kante.

### 8. Dorf: drei Punktreihen mit drei Bedeutungen, zu viel Text auf einmal

**Befund:** In jeder Übung stehen drei Fortschrittsanzeigen gleichzeitig (`desktop-dorf-uebung-1.jpg`): oben
«●○○○ Leicht» (Grad), darunter «Übung 1 / 4» und im Band «● ◎ ○ ○» (Schritte der Übung). Grad und Schritte
sehen gleich aus. In Übung 2 steht über dem Band zusätzlich ein Hinweis mit drei Anweisungen auf einmal (Kamera
ziehen, zoomen, Kreispfeil oder R), während der Schritt selbst gerade eine Handlung verlangt
(`desktop-dorf-uebung-2.jpg`).

**Vorschlag:**

- Im Dorf keinen Grad zeigen: Die Übungen haben keinen eigenen, angezeigt wird der gewählte.
- Die Schritte im Band als feine Leiste oder als «2 / 4» statt als Punkte, damit sie nicht wie die Grad-Punkte
  aussehen.
- Hinweise nebenbei einzeln und erst dann zeigen, wenn sie passen: Kamera nach dem gelösten Schritt, Neustart erst,
  wenn der Spieler mehrmals gedreht hat, ohne näher zu kommen.

### 9. Handy hochkant: das Feld nutzt den Platz nicht

**Befund:** Auf dem Handy hochkant nimmt das Brett gut 40 % der Höhe ein. Darüber und darunter bleibt viel Himmel
leer, und die Elemente sind nur gut 25 px gross (`handy-welt-3-vor.jpg`, `handy-dorf-uebung-1.jpg`). Die Kamera passt
die **ganze Platte samt Rand** in die Breite (`fitCameraDistance` in `src/seite/kamera.js`: `halfW = PLATE * 0.52`,
`PLATE = BOARD + 1.4`).

**Vorschlag (prüfen):** Hochkant auf das 7 × 7-Feld statt auf die Platte passen. Der Rand ist Schmuck und darf seitlich
angeschnitten sein. Das bringt rechnerisch bis etwa 20 % grössere Elemente und Tippziele. Ob es gut aussieht, zeigt
nur ein Bild je Welt. Die Bretter haben verschieden breite Ränder, und ein angeschnittener Rand muss nach Absicht
aussehen, nicht nach Fehler.

### 10. Spiegelung im All verdoppelt Strahlen

**Befund:** Auf den glänzenden Brettern der Planeten und Sterne spiegeln sich die Strahlen. Neben einem Strahl liegt
dann eine zweite, versetzte Linie gleicher Farbe (`desktop-welt-5-nach.jpg`: grün links; `desktop-welt-6-vor.jpg`:
blau und cyan). Im Puzzle ist der Strahl die Information, und eine Geisterlinie liest man leicht als zweiten Strahl.

**Vorschlag:** Die Spiegelung bleibt (ADR 0010), aber Strahlen werden darin deutlich schwächer und unschärfer als der
Himmel. Oder sie verblassen mit dem Abstand zur Platte. Das ist eine Frage der Lesbarkeit, nicht der Energie, die
ADR 0010 regelt.

### 11. Kopfzeile: Grad ohne Nutzen, Titel bricht auf dem Handy um

**Befund:** Jedes Level zeigt «●○○○ Leicht», obwohl der Grad für den ganzen Durchgang gilt und im Menü gewählt wird.
Auf dem Handy bricht der Titel wegen der Sperrung von 0,42 em um («Der Bergwald – / Waldmeister»,
`handy-welt-1-nach.jpg`).

**Vorschlag:** Den Grad aus der Kopfzeile nehmen (er steht in Menü und Übersicht). Auf dem Handy höchstens 0,25 em
sperren, damit Welt und Titel in eine Zeile passen.

### 12. Menü: «Von vorn» neben «Weiter», «Datenschutz» oben auf dem Handy

**Befund:** Auf dem Desktop steht das zerstörende «Von vorn» direkt neben dem Hauptknopf (`desktop-menue.jpg`).
Eine Rückfrage fängt Fehlgriffe ab, trotzdem gehört es nicht an die wichtigste Stelle. Auf dem Handy steht
«Datenschutz» oben links neben dem Titel, gleich gewichtet wie die Sprache (`handy-menue.jpg`).

**Vorschlag:** «Von vorn» beim Grad unterbringen (kleiner Textlink unter seinem Stand) statt neben «Weiter».
«Datenschutz» auf dem Handy nach unten, wo es auf dem Desktop schon steht.

### 13. Vor Steam: Auswahl auf dem Brett und kleine Einstellungen

**Befund:** Die Elemente auf dem Brett lassen sich nur mit Maus oder Finger drehen. Mit Tastatur geht nur das Drumherum
(R, M, L, Esc, Enter). Für Steam ist eine volle Controller-Steuerung geplant (PLAN 5.1). Einstellungen hat das
Spiel bewusst keine, die Sprache steht allein in der Ecke.

**Vorschlag fürs Grilling zu 5.1:**

- Eine sichtbare Auswahl auf dem Brett: der Lichtring vom Hover. Steuerkreuz oder Pfeile springen zum nächsten
  drehbaren Element in der Richtung, A/Enter dreht vor, B/Umschalt+Enter zurück. Das hilft auch Tastaturspielern und
  der Barrierefreiheit.
- Steam-Spieler erwarten ein kleines Einstellungsfeld: Musik und Effekte getrennt, Vollbild, Sprache. Das kann die
  Sprache aus der Ecke aufnehmen.

## Bewusst entschieden: nur zur Wiedervorlage

Diese Punkte fielen in der Durchsicht auf, sind aber Entscheide des Nutzers. Sie stehen hier nur, falls sie mit
den Punkten oben neu zu wägen sind.

- **Stand in der Welt während des Levels** («Level 4 / 10»): steht seit dem 09.11.2026 auf Wunsch des Nutzers nicht
  mehr in der Kopfzeile. Im Spiel weiss der Spieler darum nicht, wie weit es bis zur nächsten Reise ist. Falls es
  wiederkommen soll, dann ohne Text: zehn feine Punkte unter dem Titel, der jetzige hell.
- **Reisen nicht überspringbar** (Entscheid 28 der Spec, 30.10.2026): Wer alle vier Grade spielt, sieht jede Reise
  viermal. Denkbar: überspringbar ab dem zweiten geschafften Grad, oder Tippen beschleunigt sie.
- **Strahlen nur nach Farbe:** Die Ziele sind ohne Farbsehen lesbar (Platz je Grundfarbe), die Strahlen nicht. Wo sich
  ein roter und ein grüner Strahl kreuzen (`desktop-welt-5-nach.jpg`), sehen Menschen mit Rot-Grün-Schwäche zwei
  gleiche Linien. Später vielleicht ein Schalter für ein feines Muster im Strahl je Grundfarbe.

## Vorgeschlagene Reihenfolge

1. **Schnelle Runde (CSS, ein bis zwei Tage):** Nr. 1, 2, 6, 7, 8 und 11. Danach die Referenzbilder neu schreiben.
   Fast jedes Bild ändert sich.
2. **Spielwert:** Nr. 3 (Bestmarke), danach Nr. 4 (Hinweis), weil der Hinweis die Bestmarke nutzt.
3. **Erste Minute:** Nr. 5 mit einem Spieltest durch eine fremde Person, der ohnehin noch offen ist
   (`.scratch/tutorial-neu/STAND.md`).
4. **Prüfen mit Bildern:** Nr. 9 und 10, je ein Vorher-Nachher-Bild je Welt.
5. **Mit Steam:** Nr. 13 im Grilling zu PLAN 5.1.
