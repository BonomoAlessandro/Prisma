# 11: P6c Kopfzeile fürs Handy (zweistufig, Schleier, Rauten)

**Spec:** ../spec.md («Handy zuerst», Paket P6c, Entscheid 7) · Befunde: ../gutachten/oberflaeche.md (G2 Schleier, G5,
G6), ../gutachten/spielfluss.md (Z5), ../gutachten/licht.md (L9), ../gutachten/welle-1/oberflaeche.md («zur 8» 4),
../gutachten/welle-1/licht.md («zur 8» 5), ../kritik/nutzer.md (P6) · «Vorher»:
../uebergabe/welle-2/vorher/kopfzeile/ (`bogen.jpg`, `kopfzeile.json`, `titel.json`), Tabelle in `filme.md`

**Status:** ready-for-agent

**Blocked by:** 08 (`ui.js`), 10 (Titel der Übungen), 09 (die Kopfzeile fliegt nach dem Fall ein; die Regel dort
erfasst alle Zeilen von `#hud`)

**Blocks:** nichts in Welle 2

**Nahtstellen der Welle 2:** `06-welle-2-nahtstellen.md` (gilt vor diesem Ticket, wo beide sich widersprechen)

## Worum es geht

Die Kopfzeile schreibt Welt und Level in eine Zeile («Der Bergwald – Johanniswürmchen»). Bei 393 Punkten Breite
brechen 26 von 244 deutschen Titeln in zwei Zeilen um (`titel.json`), die Kopfzeile wächst dann von 41 auf 60 px. Auf
hellen Welten liegt hinter ihr ein dunkler runder Hof (`bogen.jpg`: auf dem Meer ein grauer Fleck über die halbe
Breite). Und während der Finger das Brett deckt, ändert sich oben nur eine Ziffer. P6c stellt die Welt als kleine
Zeile über den Namen des Levels, ersetzt den Hof durch einen Schleier vom oberen Rand und lässt je Kristall eine
Raute auf den Treffer antworten. Welche Fassung gilt, hat der Nutzer noch nicht gewählt (Entscheid 7): Alle stehen
hinter Schaltern.

## Befunde, die das Paket hebt

| Kennung | Befund | Antwort in diesem Ticket |
|---|---|---|
| oberflaeche G6, welle-1 oberflaeche «zur 8» 4, `titel.json` | 26 von 244 Titeln zweizeilig; die Kopfzeile springt zwischen 41 und 60 px | Teil 1 (zweistufig, kein Umbruch) |
| oberflaeche G2, licht L9, welle-1 licht «zur 8» 5 | Hof als Wolke auf Wüste und Meer | Teil 2 (Schleier) |
| spielfluss Z5 | im Dorf drei Zeilen und zwei Punktreihen (Grad oben, Schritte unten); «Übung 2 / 4» als dritte Zeile | Teil 3 (Kicker «Im Dorf · Übung 2 von 4», kein Grad) |
| oberflaeche G5, kritik nutzer P6 | oben antwortet nichts auf einen Treffer | Teil 4 (Rauten) |

## Was P6c besitzt und was nicht

| Datei | P6c ändert |
|---|---|
| `src/stil/w2-p6c.css` (neu) | alles hinter `html.w2-kopf`, `.w2-rauten`, `.w2-kopf-ohne-grad`, `.w2-kicker-400` |
| `src/stil/index.css` | eine Importzeile am Ende |
| `src/seite/welle2.js` | eine Zeile in `KURZ`: `p6c: ['kopf', 'rauten']`, `p6c` zu `neu` |
| `src/seite/oberflaeche/ui.js` | `hudTexte` (Kicker, Titel, Grad), `showGoal` (Rauten), `showHud` und `wechsel` nur, soweit die Rauten zurückgesetzt werden |
| `src/seite/geschichte/geschichte.js` | neu `story.kopfTeile(index)` neben `hudText` (das bleibt wörtlich) |
| `src/texte/de.json`, `en.json` | `kopf.dorfKicker`, `kopf.zieleWort` |
| `tests/` | Kopfzeilen-Teil von `geschichte-probe.mjs`, `logic` und `texte`, soweit betroffen |
| `uebergabe/werkzeug/` | neu `p6c-kopf.mjs` (Standbilder und Masse), `p6c-titel.mjs` (Umbruch über alle Titel beider Sprachen) |

Nicht anfassen: `index.html` (den Kicker und die Rauten baut `ui.js`; ohne Schalter steht kein neues Element im
Dokument), `oberflaeche.css` (die Regeln von `#hud` werden in `w2-p6c.css` überschrieben), `fuehrung.js` und das
Band, «Gelöst» (08), `kopf.titel`, `kopf.uebung`, `kopf.ziele`, `welle2-kopf.mjs`.

## Schalter in der Adresse

| `?w2=` | Entscheid 7 | Wirkung | «Aus» |
|---|---|---|---|
| (keiner) | (a) | wie heute | – |
| `kopf` | (b) | Teile 1 bis 3: zweistufig, Schleier, Zeile «Ziele 0 / 3 · Grad» unverändert; im Dorf Kicker mit der Übung, kein Grad | eine Zeile mit Hof |
| `rauten` | (c) mit `kopf` | Teil 4: Rauten statt Ziffern in der Zeile der Ziele (wirkt auch ohne `kopf`) | «Ziele 0 / 3» |
| `kopf-ohne-grad` | Zusatzfrage | zu `kopf`: der Grad fällt auch in den Welten weg | Grad hinter den Zielen |
| `kicker-400` | Vorschau 2 | Kicker im Schnitt 400 statt 300 | 300 |
| `p6c` | (c) mit Grad | `kopf`, `rauten` (Empfehlung des Konzepts) | – |

## Was zu bauen ist (Teile, je ein Commit)

- [ ] **1. Zweistufig** (`kopf`). `story.kopfTeile(index)` gibt `{ kicker, titel }`: in einer Welt den Namen der Welt
  und `levelTitel`, im Dorf `kopf.dorfKicker` und den Titel der Übung. `ui.hudTexte` legt mit dem Schalter in einem
  Level der Geschichte einmal `#hud-kicker` als erstes Kind von `#hud` an, schreibt Kicker und Titel getrennt und
  lässt den alten Zweig sonst wörtlich. Masse W1 bis W8. Der Titel bricht nie um (`white-space: nowrap`); die
  Prüfung über alle Titel ist Teil 5. Ausserhalb der Geschichte (Würfel, Tutorial über die Testschnittstelle, ein
  einzelnes Level) bleibt die Kopfzeile einzeilig, der Kicker verborgen.
- [ ] **2. Schleier statt Hof** (`kopf`). `#hud::before` wird mit dem Schalter ein Verlauf vom oberen Rand des
  Bildschirms über die ganze Breite (W9, W10); der Schatten der Schrift (`oberflaeche.css:170`) bleibt. Gilt für
  jede Kopfzeile, auch die einzeilige.
- [ ] **3. Dorf** (`kopf`). Kicker «Im Dorf · Übung 2 von 4» (W11), Titel der Übung (mit 10: «Drei Farben»), Zeile
  der Ziele **ohne Grad**; die Unterzeile «Übung 2 / 4» entfällt (der Hinweis einer Übung ohne Führung bleibt in
  `.sub`). Mit `kopf-ohne-grad` fällt der Grad auch in den Welten weg.
- [ ] **4. Rauten** (`rauten`). `showGoal(lit, total)` baut hinter dem Wort «Ziele» (`kopf.zieleWort`) je Kristall
  eine Raute (W12 bis W17), `aria-hidden`; der Text «Ziele 0 / 3» bleibt für Bildschirmleser im selben Element,
  unsichtbar. Die Rauten füllen sich von links (sie zählen, sie gehören keinem bestimmten Kristall). Wächst `lit`,
  wächst die neu gefüllte Raute einmal; fällt `lit`, leert sich die rechte gefüllte ohne Wachsen. Beim Levelwechsel
  (`showHud`) stehen alle leer, ohne Bewegung.
- [ ] **5. Werkzeuge und Prüfung.** `p6c-titel.mjs`: jede der 244 Kopfzeilen der Geschichte in beiden Sprachen bei
  393 × 873 und Pixeldichte 2,75, Breite von Kicker, Titel und Zeile der Ziele, Zahl der Zeilen; Ergebnis
  `titel.json` wie «Vorher» (verlangt: `umbruch` leer). `p6c-kopf.mjs`: Standbilder wie `welle2-kopf.mjs`, dazu
  Bergwald und die längsten englischen Titel.

## Wertetabelle

Höhen und Breiten in Punkten bei 393 Breite; `#hud` hat links und rechts 16 px, also 361 nutzbar.

| Nr. | Was | Wert | Quelle |
|---|---|---|---|
| W1 | Oberkante | `max(24px, env(safe-area-inset-top))`, wie heute | gemessen im Code: `oberflaeche.css:5` |
| W2 | Kicker | 11 px, Sperrung 0,3 em, Grossbuchstaben, Schnitt 300, `--ink` mit 86 Prozent, Zeile 16 px hoch | Konzept P6c; Zeilenhöhe **Ausgangswert** |
| W3 | Titel | 16 px, Sperrung 0,24 em (3,84 px), Schnitt 300, Zeile 22 px, 3 px unter dem Kicker, einzeilig | Konzept P6c; Abstand **Ausgangswert**. Heute 13 px mit 6,72 px Sperrung (`kopfzeile.json`) |
| W4 | Zeile der Ziele | 11 px, 0,22 em, 6 px unter dem Titel, Zeile 16 px | gemessen im Code: `oberflaeche.css:168`; bleibt |
| W5 | Höhe zusammen | 16 + 3 + 22 + 6 + 16 = 63 px, Unterkante bei 87 | Konzept («rund 63 px ab 24»). Heute 41 (Unterkante 65), zweizeilig 60, im Dorf 68,8 (`kopfzeile.json`) |
| W6 | Längster Titel deutsch | «Johanniswürmchen», «Asteroidengürtel» (16 Zeichen): gerechnet 190 bis 231 px | Zeichenbreite aus `kopfzeile.json` (0,50 bis 0,66 em je Grossbuchstabe) |
| W7 | Längster Titel englisch | «Tracks in the Sand», «Night in the Woods» (18 Zeichen): gerechnet 214 bis 260 px; «Orbital Resonance» (17) | Länge aus `src/texte/en.json`, Breite gerechnet |
| W8 | Grenze | rund 25 Zeichen auf 361 px; kein Titel beider Sprachen ist länger als 18 | Konzept («rund 26»), nachgerechnet |
| W9 | Schleier, Lage | vom oberen Rand des Bildschirms (auch über dem sicheren Rand), ganze Breite, 120 px hoch | Konzept P6c |
| W10 | Schleier, Verlauf | rgba(3, 3, 8, 0.58) oben, 0.30 bei der Hälfte, 0 unten | Konzept P6c. Heute Hof `radial-gradient`, in der Mitte 0.72 (`oberflaeche.css:173–178`) |
| W11 | Kicker im Dorf | `kopf.dorfKicker`: «{kapitel} · Übung {n} von {N}» / «{kapitel} · Lesson {n} of {N}»; «IM DORF · ÜBUNG 2 VON 4» gerechnet rund 223 px | Konzept P6c; Wortlaut **Ausgangstext** (nicht auf der Textseite) |
| W12 | Raute | Quadrat mit 6,4 px Kante, um 45 Grad gedreht (9 px über die Ecken), Abstand 6 px, 8 px hinter dem Wort | Konzept (9 px); Abstände **Ausgangswert** |
| W13 | Raute leer | Umriss 1,5 px in `--ink-hinweis`, ohne Füllung | Konzept P6c |
| W14 | Raute gefüllt | Fläche `--ink` (neutral, keine Lichtfarbe) | Konzept; Grundsatz aus `oberflaeche.css:17–19` (Rot, Grün, Blau sind Lichtfarben) |
| W15 | Treffer | die neue Raute füllt sich und wächst auf 150 Prozent und zurück, zusammen 420 ms | Konzept P6c |
| W16 | Verlust | leert sich in 120 ms, ohne Wachsen | **Ausgangswert** |
| W17 | Breite der Zeile mit Rauten | höchstens 5 Kristalle je Level (gezählt über alle 244): 5 Rauten sind 69 px; mit «Ziele», Punkt, Grad «Sehr schwer» gerechnet rund 280 px | gezählt aus `src/logik.js` (`LEVELS`), gerechnet |
| W18 | Wort vor den Rauten | `kopf.zieleWort`: «Ziele» / «Goals» | **Ausgangstext** |
| W19 | Kicker 400 | Schnitt 400 statt 300 | Konzept, Vorschau 2 |
| W20 | Handy quer (Höhe bis 500 px) | Kicker und Titel in einer Zeile (Kicker vorn, 1 em Abstand), Schleier 72 px; Oberkante 8 px wie heute | **Ausgangswert**; heutige Regeln gemessen im Code: `oberflaeche.css:179–187` |

## Wo das Konzept nicht aufging

1. **«Block `#hud` in `index.html`»** (06) braucht es nicht: Kicker und Rauten baut das Skript, damit ohne Schalter
   kein Element dazukommt. `index.html` bleibt unberührt.
2. **Rauten und Schalterregel.** 06 verlangt je Zweig genau einen Namen. `rauten` wirkt darum auch ohne `kopf` (in der
   einzeiligen Kopfzeile); die Fassung (c) ist `kopf,rauten`.
3. **Die Zeile der Ziele für Bildschirmleser.** Mit Rauten gibt es das sichtbare Wort «Ziele» ohne Zahlen; dafür
   braucht es einen eigenen Schlüssel (`kopf.zieleWort`), `kopf.ziele` bleibt für den gesprochenen Text.
4. **Schleier in der Mitte der Schrift.** Der Titel liegt bei rund 50 px von oben, dort deckt der Schleier noch
   rund 0.33; der Hof hatte 0.72. Ob Schrift mit Schatten auf Sand und Meer bei Tageslicht trägt, zeigt erst das
   Poco (Beobachtungsfragen 2 und 3); die Zahlen sind die des Konzepts.
5. **Höhe.** Zweistufig ist die Kopfzeile immer 63 px hoch: 22 px mehr als heute bei kurzen Titeln, 3 px mehr als
   heute bei den 26 langen, 6 px weniger im Dorf. Das Brett beginnt laut Konzept bei rund 255 px und bleibt frei.

## Zustände und Sonderfälle

- **Levelwechsel:** Die Kopfzeile bleibt stehen und wird umgeschrieben (fest aus Welle 1); Kicker und Titel
  wechseln ohne Bewegung, die Rauten stehen leer.
- **Wechsel der Welt:** nur der Kicker ändert sich; kein eigener Effekt.
- **Einflug nach dem Fall (09, Teil 4):** erfasst den Kicker mit (er ist eine Zeile von `#hud`).
- **Alle Ziele getroffen:** `.goal.done` hellt wie heute auf; alle Rauten gefüllt, die letzte wächst wie jede.
  Danach übernimmt «Gelöst» (08).
- **Treffer geht verloren, mehrere Treffer in einer Drehung:** je Aufruf von `showGoal` höchstens eine wachsende
  Raute (die rechte der neu gefüllten), die anderen füllen sich ohne Wachsen.
- **Sprachwechsel:** `hudTexte` schreibt Kicker, Titel und das Wort neu; die Rauten behalten ihren Stand.
- **Würfel, Tutorial ausserhalb der Geschichte, einzelnes Level:** einzeilig wie heute, mit Schleier; Rauten ja.
- **Menü und Übersicht offen:** Kopfzeile verborgen wie heute.
- **«Weniger Bewegung» und stehende Zeit:** Rauten füllen sich ohne Wachsen.
- **Handy quer:** W20; «Gelöst» ersetzt dort wie heute die Kopfzeile (`body.is-solved`). **Desktop:** zweistufig,
  mittig; je ein Belegbild.

## Was fest bleibt

Oberkante und Schatten der Schrift, die Zeile der Ziele in Schrift und Lage, die Form des Grads (Punkte und Wort),
die stehende Kopfzeile beim Wechsel, der gesprochene Text «Ziele 0 / 3», das Band und seine Punkte, keine Schrift
unter 11 px, keine Lichtfarbe in der Kopfzeile.

## Nicht in diesem Auftrag

Die Wahl in Entscheid 7, Zähler oder Rauten im Band, eine Kopfzeile für Menü und Übersicht, der Kicker des
Einstiegs («Im Dorf · Erstes Licht», 09), die Titel der Übungen selbst (10).

## Tests (gezielt, 06 Regeln 3 bis 5)

Umsetzer:

- `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/alle.mjs logic testschnittstelle texte typecheck`.
- `PRISMA_SCHALTER='w2=p6c' LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/sprachwechsel-probe.mjs`.
- `p6c-titel.mjs` in beiden Sprachen: kein Umbruch, keine Zeile breiter als 361 px.
- Pixelvergleich ohne Schalter, Abweichung 0: die zwölf Bilder von `welle2-kopf.mjs` (kurz und lang auf Sand, Lava,
  Meer, Dorf 1 bis 4, längster Bergwald und Planeten), Format Poco, `?t=12`.

Nur der Reviewer, allein:

- `GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30 900 node tests/geschichte-probe.mjs --handy --welten 2` und
  `… --dorf --groesse 393x873 --dpr 2.75`, auf der Basis und mit `PRISMA_SCHALTER='w2=neu'` (die Probe liest dann
  Kicker und Titel getrennt).
- `brett-probe.mjs` einmal mit `w2=p6c`: Die wachsende Raute fällt auf denselben Augenblick wie das Einrasten; keine
  Lücke, die auf der Basis nicht kommt.

## Arbeitsweise

Branch `feature/aussehen-p6c`, Arbeitskopie `../prisma.worktrees/p6c`, von `feature/aussehen` nach dem
Zusammenführen von 10. Je Teil ein Commit. Alte Zweige bleiben wörtlich. Kein Merge, kein Push.

## Lieferung für die Vorschau

- Standbilder Poco aus `p6c-kopf.mjs`, je in den Fassungen (a) ohne Schalter, (b) `kopf`, (c) `kopf,rauten`, dazu
  `kopf,rauten,kopf-ohne-grad` und `kopf,kicker-400`: Meer, Wüste, Vulkan, Bergwald, Planeten, Dorf Übung 1 bis 4;
  je mit dem längsten Titel deutsch («Johanniswürmchen», «Asteroidengürtel») und englisch («Tracks in the Sand»,
  «Night in the Woods»), ganz und als Ausschnitt der Kopfzeile wie `vorher/kopfzeile/*-nah.jpg`; ein Bogen wie
  `vorher/kopfzeile/bogen.jpg`.
- Ein Film `bedienung-wueste` und `bedienung-vulkan` (Drehbücher von `film.mjs`, Ansicht `hoch`) mit `w2=knoepfe,p6c`:
  Rauten beim Treffer und beim Verlust.
- `uebergabe/welle-2/p6c/masse.json` und `titel.json`: Lage und Höhe von Kicker, Titel, Zeile der Ziele je Bild,
  Breite des längsten Titels je Sprache, Unterkante der Kopfzeile, Abstand zum Brett; je ein Belegbild Handy quer
  und Desktop.

## Beobachtungsfragen für das Poco F4 GT (Ja oder Nein)

1. Liest du Welt und Level auf einen Blick, ohne dass die Kopfzeile lauter wirkt als das Brett?
2. Ist die Schrift auf der Wüste und am Meer im Tageslicht lesbar?
3. Siehst du hinter der Kopfzeile noch einen Fleck?
4. Deckt der Schleier oben etwas vom Bild zu, das dir fehlt?
5. Merkst du am oberen Rand, dass ein Kristall getroffen ist, während der Finger auf dem Brett liegt?
6. Liest du an den Rauten so schnell wie an «0 / 3», wie viele Ziele fehlen?
7. Fehlt dir der Grad, wenn er weg ist?
8. Im Dorf: Ist «Übung 2 von 4» im Kicker genug, und fehlt die Punktreihe des Grads nicht?
9. Trägt der Kicker in Schnitt 300 auf hellen Welten (sonst 400)?
10. Springt die Kopfzeile beim Wechsel zwischen zwei Leveln noch in der Höhe?

## Abnahme

- [ ] Ohne `?w2=` Abweichung 0 in den zwölf Bildern; alle heutigen Tests grün.
- [ ] `titel.json`: kein Titel in zwei Zeilen, in beiden Sprachen (488 Kopfzeilen).
- [ ] Masse W2 bis W5 auf 1 px; Unterkante der Kopfzeile in jedem Level der Geschichte bei 87.
- [ ] Auf Wüste und Meer ist die Abdunkelung hinter der Kopfzeile über die ganze Breite gleich (kein Hof).
- [ ] Bildschirmleser lesen «Ziele 1 / 3» auch mit Rauten.
- [ ] Im Dorf stehen oben keine Punkte des Grads und keine dritte Zeile.

**Gelungen ist es,** wenn kein Titel in zwei Zeilen steht, auf Wüste und Meer kein grauer Fleck hinter der
Kopfzeile liegt und sich beim Treffer oben etwas bewegt.

## Offene Fragen

1. **Entscheid 7** (wie heute, zweistufig, zweistufig mit Rauten; Grad ja oder nein). Vorgabe: (c) mit Grad im
   Kurznamen, im Dorf ohne Grad; alle Fassungen als Bilder.
2. **Kicker 300 oder 400** (Vorschau 2). Vorgabe: 300; 400 nur, wenn 300 am Poco bei Tageslicht nicht trägt.
3. **Wortlaut «Im Dorf · Übung 2 von 4»** und «Ziele» allein stehen nicht auf der Textseite. Vorgabe: so bauen, in
   den englischen Bildern zeigen.

## Comments

24.12.2026 (Fable): Gegen den Code gelesen, nichts ausgeführt ausser dem Zählen der Zeichen in den Textdateien und
der Kristalle je Level: `index.html:85–98`, `oberflaeche.css:1–41`, `:166–190`, `ui.js:96–173`,
`geschichte.js:2036–2046`. Am Bogen `vorher/kopfzeile/bogen.jpg` gesehen: der Hof als dunkles Oval auf Sand und Meer,
zwei Zeilen bei «Der Bergwald – Johanniswürmchen» und «Die Planeten – Asteroidengürtel», im Dorf drei Zeilen. Die
Breiten W6, W7, W11 und W17 sind aus den gemessenen Breiten von heute gerechnet, nicht gemessen; die Zeilenhöhen in
W2 und W3 setzen voraus, dass `#hud` keine eigene Zeilenhöhe erbt (heute 19 px bei 13 px Schrift). **Nicht
geprüft:** wann `showGoal` gegenüber dem sichtbaren Ankommen des Strahls gerufen wird, die Lage der Kopfzeile am
Desktop, welche Level die längsten englischen Titel tragen.
