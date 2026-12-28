# 16: Welle 3, P9a «Kamera und Finger»

**Spec:** ../spec.md («P9a Kamera und Finger» und «Welle 3: Zuschnitt nach der Neubenotung vom 28.12.2026») · Rahmen,
Schalter, Dateibesitz, Regeln: `15-welle-3-nahtstellen.md` (gilt vor diesem Ticket) · Gutachten:
../gutachten/nacharbeit-2/`steuerung.md`, `spielfluss.md`, `animation.md`, `licht.md` · Aufnahmen des Stands:
../uebergabe/neu3/

**Status:** ready-for-agent

**Blocked by:** 15 (Schaltermodul `welle3.js` und leere `w3-p9a.css` liegen auf `feature/aussehen`)

**Blocks:** 17 (P7c baut in `fuehrung.js` auf diesem Stand weiter), 20 (P9b nutzt die Ringe in `eingabe.js`), 22 (P8)

## Ziel

Wer das Brett verdreht, findet mit einem Tipp zurück, und der Finger bekommt schon beim Aufsetzen eine Antwort, die
neben der Kuppe zu sehen ist. Im Dorf sieht das lange Drücken, das man selbst ausführt, so aus wie das vorgezeigte,
und Rot heisst im ganzen Spiel nur noch «steht fest».

## Befunde

Belege ab `.scratch/aussehen/uebergabe/neu3/`.

- **Kamera ohne Weg zurück** (`steuerung.md` E6, «zur 8» 1; `spielfluss.md` Z10): Das gedrehte Brett ist hochkant
  angeschnitten (`boegen/bedienung-hoch-uebersicht.jpg` 2 bis 18 s, `film/bedienung-hoch/0540.jpg`); zurück führt nur
  der Neustart, der den Stand löscht. Im Dorf lädt der Hinweis in Übung 2 zum Drehen ein, und danach bleibt das Brett
  verdreht (`film/uebung-2-hoch/0807.jpg`, 13,5 s). Kein Schwung, keine Raste.
- **Die ersten 0,2 s jeder Berührung sind stumm** (`steuerung.md` E1, Neu 2): Zwischen Aufsetzen und Drehung ist neben
  dem Stein nichts zu sehen (`boegen/eng-drehung-sand.jpg` 4,88 bis 5,05 s); der Füllring zeigt 210 bis 220 ms nichts
  (`boegen/eng-ring-nebeneinander.jpg`, unten erster Bogen bei 300 ms).
- **Der echte Füllring ist im Dorf grau, der vorgezeigte weiss** (`steuerung.md` Neu 1, `animation.md` Neu 2):
  `film/uebung-1-hoch/0564.jpg` (9,40 s) gegen `1360.jpg` (22,66 s). Im Level ist derselbe Ring weiss
  (`boegen/eng-ring-echt-level.jpg`).
- **Gleicher Schluss, anderer Anfang** (`steuerung.md` Neu 2): Die Hand füllt ab dem Aufsetzen gleichmässig in 450 ms,
  der echte Ring beginnt nach 180 ms und füllt in 220 ms.
- **«Ja» und «Nein» unterscheiden sich nur in der Farbe** (`steuerung.md`, Welle 1 Neu 3):
  `boegen/eng-weigern-dunkel-spiegel.jpg` 3,28 bis 3,60 s gegen `boegen/eng-drehung-dunkel.jpg` 5,13 bis 5,45 s.
- **Ein Rot, zwei Bedeutungen** (`spielfluss.md` Neu 1, `steuerung.md` Neu 3): Im Dorf bekommt auch ein drehbarer
  Stein, der nicht dran ist, die rote Welle (`boegen/eng-falsch-1-stein.jpg` 3,92 bis 4,23 s). Die Lektion selbst
  (Übung 1, Schritt 2, fester Spiegel im Lichtkegel) zeigt keine Welle und nur einen blassrosa Rand
  (`boegen/eng-kegel-weigern.jpg` 7,76 bis 8,25 s; `film/uebung-1-hoch/0474.jpg`).
- **Die rote Welle läuft am Brettrand über die Beete hinaus** (`licht.md`, «zur 8» 10):
  `boegen/eng-falsch-4-brett.jpg` 7,9 bis 8,1 s.
- **«Weiter» ruft in zwei Lautstärken** (`steuerung.md` Neu 4): im Band 0,5 s Wachsen und Leuchten
  (`boegen/eng-band-weiter.jpg` 3,90 bis 4,37 s), auf der Karte 0,2 s graues Aufhellen
  (`boegen/eng-weiter-leuchtet.jpg` 10,36 bis 10,53 s).
- **Lage von «Sicht zurück»** (`oberflaeche.md`, Absatz vor «Reicht das?»): Links der Kapsel steht im Dorf «Dorf
  überspringen», bei 360 pt Breite mit rund 26 pt Luft (`oberflaeche/schmal-dorf.jpg`).

## Was der Code heute macht (geprüft am Stand b360dfc)

- Kamera: `src/seite/kamera.js`. `updateCamera` (Z. 129) führt `userTheta`/`userPhi`/`userZoom` mit der Zeitkonstante
  0,09 s nach (Z. 138); es gibt kein Tempo nach dem Loslassen. Der Rückflug `cameraGoHome()` (Z. 123) existiert und
  läuft beim Levelwechsel (`levelfluss.js:611`): Dauer `0,8 + 0,25 · |theta|` s, also 0,8 s bei kleiner und rund 1,6 s
  bei halber Drehung; den Zoom behält er (Wunsch des Nutzers vom 19.11.2026). Ziehen: `dragCamera` in
  `src/seite/eingabe.js:507`, Ende des Ziehens: `endPointer` (Z. 538).
- Füllring: `halten` in `eingabe.js:265` bis 321, Werte `DREHWERTE.fuellring…` in `src/drehwerte.js:18` (36 px, ab
  0,18 s, ein 0,06 s, zu 0,05 s, aus 0,12 s), langes Drücken `INPUT.longPressMs` 450. Die Ebene `#halten` entsteht beim
  Laden vor `#hud` (`baue`, Z. 312); `#fuehrung` entsteht später und landet ebenfalls vor `#hud` (`fuehrung.js:646`),
  also **nach** `#halten`: Darum liegt das Abdunkeln (`.fz-dunkel`, Deckkraft 0,52) über dem echten Ring.
- Ring der Hand: `oberflaeche.css:159` bis 167 (`.fz-ring`, Schleife `fz-halten` 1,8 s: füllt von 35 bis 60 %).
- Auslaufende Ringe am Boden: `starteRing`, `roteWelle`, `ringe` in `eingabe.js:193` bis 248; Formen
  `DREHWERTE.ringFinger` (0,5 → 1,1 in 0,35 s) und `ringWeigernHell` (0,7 → 1,1 in 0,55 s, deckend).
- Weigern: `weigern()` in `src/seite/brett/feld.js:430` bis 449. Unter der Führung kein Schlag, keine Haptik; die rote
  Welle nur, wenn `fuehrung.nichtDran(el)` gilt (Z. 441), und das gilt nie für einen Stein im Lichtkegel
  (`fuehrung.js:259`). Der rote Rand blitzt über `WEIGERN.blitz` 4 (Z. 408, `animateWeigern` Z. 458).
- «Weiter» auf der Karte: `ui.weiterLeuchte()` (`oberflaeche/ui.js:364`) ruft `knopfwerk.leuchte(this.next, 300)`; im
  Band `fuehrung.zeigeWeiter()` mit `FUEHRUNG.weiter` (680 ms, 1,06-fach, heller Schein; `fuehrung.js:62`, `320`).

## Umfang

### Fehler (ohne Schalter)

1. **F1 Echter Füllring im Dorf über dem Abdunkeln.** `#halten` wird über `#fuehrung` gemalt und bleibt unter `#hud`
   (Band, Kopfzeile). Zwei Wege: `fuehrung.baueBild` setzt `#fuehrung` **vor** `#halten` ins Dokument, oder die
   Reihenfolge bleibt und nur die Malreihenfolge ändert sich. **Achtung:** Drei Regeln hängen als Geschwister-Selektor
   an der Reihenfolge (`#halten.drueckt ~ #fuehrung .fz-hand`, `oberflaeche.css:137`, dazu `:166` und `:167`); wer das
   Dokument umstellt, schreibt sie um, ohne dass sich an der Hand etwas ändert (15, Abschnitt CSS: Die Regel muss die
   ganze Hand treffen, sonst beginnt ihr Anflug neu). Gelungen, wenn der Ring beim eigenen Drücken in Übung 1, Schritt
   3 so weiss ist wie der vorgezeigte (Vergleich `film/uebung-1-hoch/0564.jpg` gegen `1360.jpg`) und die Zeitspur der
   Hand (Deckkraft und Lage je Bild) mit der Basis übereinstimmt. Ausserhalb des Dorfs ändert sich kein Pixel.

### Vorschläge (hinter Schaltern)

2. **`sicht`: Knopf «Sicht zurück».** Ein runder Knopf aus Glas (`.k-rund.glas`, 44 px), im Skript gebaut (kein neues
   Element in `index.html`), als Kind von `#controls` und damit mit der Kapsel ein- und ausgeblendet. Lage hochkant:
   links neben der Kapsel, 8 pt Abstand, auf ihrer Mittellinie (`position: absolute; right: calc(100% + 8px)`); Handy
   quer: über der Kapsel-Spalte mit 8 pt Abstand. Zeichen: Fadenkreuz in der Linienart der Kapsel (24er-Feld, Strich
   1,5: Kreis r 3,2 in der Mitte, vier Striche von 2,5 Länge bei 5, 12, 19); es darf nicht wie «Neustart» aussehen.
   - Sichtbar, solange `Math.hypot(goalTheta, goalPhi) > 0,14` (8 Grad) und kein Rückflug läuft; Ein- und Ausblenden
     200 ms, verborgen `inert`. Der Zoom zählt nicht mit und bleibt beim Rückflug erhalten.
   - Tipp: `cameraGoHome()` unverändert. **Abweichung von der Spec:** Dort stehen 0,8 s fest; der vorhandene, beim
     Levelwechsel abgenommene Rückflug braucht 0,8 s bis rund 1,6 s je nach Drehung. Er bleibt, eine halbe Drehung in
     0,8 s wäre ein Riss.
   - Geprüft wird beim Ziehen (`dragCamera`), beim Ende von Schwung und Raste und wenn `homing` endet, nicht je Bild.
   - **Im Dorf** (solange `#btn-skip` sichtbar ist) passt der Knopf nicht neben «Dorf überspringen»: Zwischen ihm und
     der Kapsel bleiben bei 393 pt Breite 16 pt und bei 360 pt rund 26 pt (`steuerung.md`, Tabelle der Flächen;
     `oberflaeche/schmal-dorf.jpg`), der Knopf braucht samt Abstand 52. Zwei Fassungen:
     - mit `sicht` allein: «Dorf überspringen» weicht, solange «Sicht zurück» sichtbar ist und beide sich berühren
       würden (Rechtecke messen; Ausblenden 200 ms, `inert`), und kommt nach dem Rückflug wieder.
     - **`sicht-band`** (zusätzlich): Im Dorf steht «Sicht zurück» als Zeile mit Zeichen und Wort am Platz des
       Hinweises zur Kamera über dem Band (`.band-neben`, Tippfläche 44 pt hoch, Schrift 12 px wie der Hinweis, Glas
       wie das Band; heute nimmt im Band nur «Weiter» Tippen an, `oberflaeche.css:92`); links der Kapsel steht dort
       nichts, «Dorf überspringen» bleibt. Ausserhalb des Dorfs wie oben.
   - Texte: neue Schlüssel `steuerung.sicht.titel` und `.name` («Sicht zurück» / «Reset view»).
   - Gelungen, wenn nach jedem Wischen am Handy ein Knopf zurück sichtbar ist, bei 360 × 640 nichts aufeinanderliegt
     und der Rand von 16 pt hält.
3. **`raste` und `raste-weit`: weiche Raste um die Vierteldrehungen.** Beim Loslassen (und am Ende des Schwungs)
   gleitet `goalTheta` zur nächsten Vierteldrehung (0, ±90, 180 Grad), wenn es weniger als 12 Grad (`raste`) bzw.
   15 Grad (`raste-weit`) davon entfernt ist; beide gesetzt: `raste-weit` gilt. Nur die Drehung, nicht die Neigung;
   während des Ziehens bleibt alles frei. Der Weg läuft über die vorhandene Nachführung (0,09 s). Gelungen, wenn ein
   fast gerades Brett nach dem Loslassen gerade steht und «Sicht zurück» dabei von selbst verschwindet.
4. **`schwung`: Schwung nach dem Loslassen.** Das Tempo der letzten rund 80 ms des Ziehens (Drehung und Neigung, in
   rad/s, höchstens 6) läuft nach dem Loslassen aus: `goal += v · dt`, `v` fällt mit der Zeitkonstante 0,18 s; unter
   0,02 rad/s endet er, die Grenzen der Neigung (`phiLimits`) gelten weiter. Ein neues Aufsetzen hält ihn sofort an.
   Mit «weniger Bewegung» kein Schwung. Solange er läuft, bleibt die Schleife wach (eigene Weckstelle); danach ruht
   sie wie heute.
5. **`aufsetzring`: Ring beim Aufsetzen und Füllring als ein Zeichen.** **Abweichung von der Spec** (dort ein eigener
   Ring von 0,65 Einheiten am Boden): Nach `steuerung.md` Neu 2 wären das zwei Ringe ineinander. Stattdessen bekommt
   der Füllring eine **Bahn**: ein zweiter, ganzer Kreis in `#halten` mit demselben Halbmesser (36), Strich 1,5 px,
   Weiss mit 40 % Deckkraft. Er erscheint mit dem Aufsetzen (ein in 60 ms, ohne Verzug, gleiche Startzeit wie der
   Zeitgeber), der Füllring füllt wie heute ab 0,18 s darauf. Beim Abheben nach einem Tipp und beim Ziehen geht die
   Bahn mit der Ebene in 120 ms (`fuellringAus`), während am Boden der auslaufende Ring startet. Nur für Finger und
   Stift und nur an Steinen, die drehen dürfen (dort, wo heute `halten.an` läuft, `eingabe.js:588`).
   - Die Hand zeigt dasselbe: zweiter Kreis im Bild der Hand (`fuehrung.baueBild`, nur mit Schalter), Schleife mit
     eigener Animation in `w3-p9a.css`: Bahn ab dem Aufsetzen (35 %), Füllen von 45 % bis 57,2 %, geschlossen bis
     60 %, aus bis 67 %. `halten.zeige` (Vorzeigen nach blossem Tippen) läuft mit Schalter in der echten Zeit (Bahn
     sofort, Füllen ab 0,18 s) statt gleichmässig über 450 ms.
   - Gelungen, wenn man beim Aufsetzen des Daumens einen feinen Ring um den Stein sieht, beim Tippen kein Bogen
     aufblitzt und gezeigter und echter Ring Bild für Bild gleich beginnen (`eng-ring-nebeneinander` neu).
6. **`nein-doppelt`: eigene Form für «Nein».** In `roteWelle` (`eingabe.js:243`) statt eines Rings zwei kurze, im Takt
   des Wackelns (`WEIGERN`: zwei Schwingungen in 0,42 s): Ring 1 von 0,5 auf 0,85 in 0,21 s, Ring 2 ab 0,21 s von 0,5
   auf 1,1 in 0,3 s; auf hellem Grund deckend wie heute (`deckt` 1,6, `voll` je 0,08 s). Das «Ja» bleibt ein Ring.
   Gelungen, wenn «Nein» auf einem dunklen Brett ohne die Farbe als Doppelschlag zu erkennen ist.
7. **`jetztnicht`: «jetzt nicht» im Dorf ohne Rot.** Ein Stein, der im laufenden Schritt nicht dran ist
   (`fuehrung.nichtDran`), bekommt weder die rote Welle noch den roten Blitz, wenn er drehbar oder ein Kristall ist;
   es bleiben Wackeln, das Freigeben des Dunkels, die Hand und der Puls am richtigen Stein. Ein fester Stein mit
   eckigem Sockel behält sein Rot (er steht ja fest). Stelle: `weigern()` in `feld.js`, Zeilen 435 bis 446.
8. **`nein-voll`: das volle «Nein» in der Lektion.** In Übung 1, Schritt 2 (fester Spiegel im Lichtkegel) läuft die
   rote Welle wie im Level, und der Rand bleibt rot statt blassrosa: Unter der Führung hellt der Blitz höchstens auf
   das 2-Fache auf (`WEIGERN.blitz` 4 nur ausserhalb), und der Schein des Kegels bleibt die ganze Welle über weg
   (`FUEHRUNG.schein.dauer` 500 → 600 ms). Der Punkt «roter Rand im Kegel kräftiger» des Zuschnitts steht damit hier
   und nicht in P10 (dieselbe Funktion). Gelungen, wenn in `eng-kegel-weigern` neu ein roter Ring über die Kuppe
   hinausläuft und der Rand im Einzelbild rot ist (R mindestens das Doppelte von G und B).
9. **`nein-schlag` (Ton, zählt erst nach der Hörprobe):** In demselben Schritt klingt der Schlag der Weigerung
   (`audio.weigern()`), und der Ton des geschafften Schritts (`audio.schritt()`) folgt erst 0,42 s später, damit nie
   zwei Töne auf einem Tipp liegen. Ohne `nein-voll` wirkungslos.
10. **`wellenrand`: Die rote Welle endet am Brettrand.** Der grösste Halbmesser eines auslaufenden roten Rings wird
    so begrenzt, dass sein äusserer Schein (Halbmesser geteilt durch 0,74) die Kante der Platte nicht überschreitet
    (Umriss des Bretts aus `brett.js`, im Dorf das Beet), mindestens aber `von` + 0,15. Kein Beschneiden im Shader
    (kein neues Programm). Gelungen an einem Stein in der Randreihe von Übung 4.
11. **`weiterruf`: «Weiter» auf der Karte ruft wie im Band.** `ui.weiterLeuchte` nimmt Dauer und Grösse von
    `FUEHRUNG.weiter` (680 ms, 1,06-fach), in Weiss statt Gold (Gold bleibt der Führung): Fläche rgba(255, 255, 255,
    0,3) im Scheitel, Schein `0 0 0 4px rgba(255, 255, 255, 0.28), 0 0 30px 8px rgba(255, 255, 255, 0.45)`. Mit
    «weniger Bewegung» nur das Leuchten. Nur die Funktion `weiterLeuchte`; der Rest von `ui.js` gehört P11.
12. **`kameraschritt` (Variante zu Entscheid 5, nur zusammen mit `sicht`):** Übung 2 beginnt mit einem Schritt «Sicht
    drehen»: Satz `fuehrung.nebenbei.kamera` im Band (kein neuer Wortlaut), kein Abdunkeln, das Brett antwortet wie
    in einer Erklärung nicht; geschafft, sobald die Sicht 20 Grad (0,35 rad) verdreht ist. Danach leuchtet «Sicht
    zurück» einmal auf, und der Hinweis nebenbei entfällt. Braucht eine neue Art `weiter: 'kamera'`
    (`src/logik.js`, `schrittErfuellt`), eine zweite Schrittliste für Übung 2 hinter dem Schalter
    (`src/daten/level.js`) und den Anschluss `fuehrung.kamera()`. **Risiko:** Der Nutzer hat am 23.12. zwölf Schritte
    und den Hinweis in einer Zeile gewählt; das ist ein dreizehnter Schritt und nur ein Vergleich. Zuletzt bauen;
    fällt weg, wenn der Test «keine Sackgasse» damit nicht grün wird.

## Nicht im Umfang

- Rückfahrt der Kamera im Lösungsmoment (abgewählt), Haptik, Neustart mit Rückfrage oder Zurückspulen, Zoom zurück.
- Der Anflug der tippenden Hand, Sätze, Band (P7c); der Rest von `ui.js` und alle Stile der Karte (P11).
- Desktop: Maus und Rechtsklick behalten ihr Verhalten; der Knopf darf dort erscheinen, wird aber nicht beurteilt.

## Tests und Proben

- Reine Rechnung in ein Modul ohne Szene (Vorschlag `src/kamerawerte.js`: Ziel der Raste, Schritt des Schwungs,
  Schwelle des Knopfs), neuer Test `tests/kamerawerte.test.mjs` (in `tests/alle.mjs` eintragen): Fang bei 11,9 und
  12,1 Grad, 15 Grad mit `raste-weit`, Schwung endet, Grenzen der Neigung, Schwelle 8 Grad. Jede Zahl muss einen
  Test kippen, wenn man sie ändert.
- `drehkurve` (falls `DREHWERTE` wächst), `logic` (Ladekette, Stil im Build, «keine Sackgasse» ohne Schalter, mit
  `jetztnicht`, `nein-voll` und `kameraschritt` je einzeln und zusammen), `testschnittstelle`, `texte`, `typecheck`.
- Proben, nur der Reviewer und allein: `geschichte-probe --handy --dorf` ohne Schalter und mit `w3=p9a`
  (die Prüfung der Hand und ihrer Schleife muss weiter gelten), `brett-probe` (`mechanik`) mit `w3=p9a` gegen die
  Basis: Der Schwung darf keine Lücke im Bildtakt bringen, und nach seinem Ende ruht die Schleife (Ruhe-Bildrate).

## Beleg

Nach `uebergabe/welle-3/p9a/`.

- **Ohne Schalter gleich:** Pixelvergleich (15, Regel 3) für Level je Welt in Ruhe, Kapsel, Karte «Gelöst», Dorf je
  Schritt; erwartet 0 ausser F1 (dort nur die Bilder mit sichtbarem Füllring, einzeln genannt).
- **Zeitspuren ohne Schalter gegen die Basis:** Hand im Dorf (Werkzeug `nach-b-hand.mjs`, `fest2-zeit.mjs` als
  Vorlage), Füllring im Level und im Dorf (Beginn, voll, Drehung).
- **Mit Schalter, vorher gegen nachher, 393 × 873:** Film `bedienung` (wischen, loslassen, «Sicht zurück») einmal je
  `sicht`, `sicht` + `raste` + `schwung`; im Dorf `uebung-2` mit `sicht` und mit `sicht,sicht-band`; enge Bögen
  `eng-ring-nebeneinander`, `eng-drehung-sand`, `eng-weigern-dunkel-spiegel`, `eng-falsch-1-stein`,
  `eng-kegel-weigern`, `eng-falsch-4-brett`, `eng-weiter-leuchtet` je alt und neu. Standbilder 360 × 640 und Handy
  quer mit sichtbarem Knopf (Level und Dorf).
- **Messung:** Winkel über die Zeit nach dem Loslassen (Schwung, Raste), Dauer des Rückflugs aus 30, 90 und 180 Grad.

## An der Vorschau

1. `sicht`: Knopf «Sicht zurück» übernehmen?
2. Im Dorf: «Dorf überspringen» weicht (`sicht`) oder Zeile über dem Band (`sicht-band`)?
3. `raste`: ohne, 12 Grad oder 15 Grad (`raste-weit`)? `schwung`: übernehmen? (Beides ist am Film nur zu ahnen:
   am Poco mit dem Schalter prüfen.)
4. `aufsetzring`: Bahn beim Aufsetzen übernehmen?
5. `nein-doppelt`: ein Ring oder zwei?
6. `jetztnicht` und `nein-voll`: Rot nur noch für «steht fest»? (je einzeln wählbar)
7. `wellenrand`, `weiterruf`: je übernehmen?
8. `kameraschritt`: Kamera als eigener Schritt in Übung 2 oder weiter der Hinweis in einer Zeile?
9. `nein-schlag`: erst nach der Hörprobe am Poco.

## Bericht

Wie in 15, «Was jeder Umsetzer abliefert». Dazu ausdrücklich: welchen Weg F1 genommen hat und was die Zeitspur der
Hand zeigt; ob `kameraschritt` gebaut ist; jede Stelle, an der ein Wert dieses Tickets nicht aufging (beide Zahlen).
