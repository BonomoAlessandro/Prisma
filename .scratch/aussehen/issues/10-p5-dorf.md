# 10: P5 Dorf (zeigen statt erklären: neuer Ablauf, zweiter Kegel, Schild, langes Drücken)

**Spec:** ../spec.md («Handy zuerst», Paket P5, Entscheide 2, 5, 8, 9) · Gewählte Texte (verbindlich):
../texte-welle-2-wahl.md; Abläufe je Schritt («Was du tust», «Sperre»): ../uebergabe/texte-welle-2/index.html ·
Befunde: ../gutachten/spielfluss.md (Z2, Z3, Z9, Z10, Z11, U-E1, U-E3), ../gutachten/animation.md (B9),
../gutachten/oberflaeche.md (G8), ../gutachten/welle-1/spielfluss.md («zur 8» 2 und 3, Neu 3, 4, 5),
../gutachten/welle-1/steuerung.md (Neu 5), ../gutachten/welle-1/elemente.md («zur 8» 3), ../kritik/nutzer.md (P5) ·
«Vorher»: ../uebergabe/welle-2/vorher/filme.md, Bögen `boegen/uebung-*-hoch-*.jpg`

**Status:** ready-for-agent

**Blocked by:** 07 (Schaltermodul, `.glas`, `knopfwerk`), 08 (eine Zeile in `eingabe.js` beim Tipp aufs gelöste
Brett, vor dem Rest), 09 (Einstieg ins Dorf; die Klasse `im-fall` hält Band und Führung zurück, bis das Brett steht)

**Blocks:** 11 (Kopfzeile im Dorf mit den neuen Titeln)

**Nahtstellen der Welle 2:** `06-welle-2-nahtstellen.md` (gilt vor diesem Ticket, wo beide sich widersprechen)

## Worum es geht

Das Dorf erklärt heute in 16 Schritten, 6 davon nur «Weiter». Drei der vier Übungen beginnen mit Lesen, der Lohn
eines Schritts liegt ausserhalb des Lichtkegels, in Übung 4 verschwindet das Rezept, bevor Rot ankommt, und wer in
Übung 1 statt lang zu drücken dreimal tippt, löst sie, ohne die Geste je zu sehen (Film `uebung-1-tippen-hoch`: die
Hand verschwindet nach dem ersten Tipp ab rund 13 s und kommt nicht wieder). P5 baut den gewählten Ablauf: zwölf
Schritte, zwei mit «Weiter», ein zweiter Kegel auf dem Ziel, ein Schild, das stehen bleibt, und eine Antwort auf
blosses Tippen im Schritt «langes Drücken».

## Befunde, die das Paket hebt

| Kennung | Befund | Antwort in diesem Ticket |
|---|---|---|
| spielfluss Z2, U-E1, welle-1 spielfluss «zur 8» 2 | der Lohn des Schritts liegt im Dunkeln; die Hand deckt den Kristall | Teil 2 (Hand 80 Prozent), Teil 3 (zweiter Kegel) |
| spielfluss Z3, welle-1 spielfluss Neu 3 | Rezept weg nach 4 s oder beim nächsten Tipp; man sieht nicht, wann Rot dazukommt | Teil 4 (Schild bleibt, Zutaten als Ring und Punkt) |
| spielfluss U-E3, welle-1 spielfluss «zur 8» 3, welle-1 steuerung Neu 5 | dreimal Tippen löst Übung 1 ohne langes Drücken, die Führung schweigt | Teil 5 (Entscheid 8, beide Fassungen) |
| welle-1 spielfluss Neu 5 | Band rund 0,7 s leer zwischen zwei Schritten | Teil 6 |
| spielfluss Z10, welle-1 spielfluss Neu 4, filme.md (`uebung-2` ab 0 s) | zwei Texte übereinander, der obere (Wischen, Zoomen, Kreispfeil) steht die ganze Übung | Teil 1 (ein Hinweis, eine Zeile, erst nach dem ersten Schritt) |
| spielfluss Z9, oberflaeche G8, animation B9 | Hand zu gross für Felder von 44 px, erscheint ohne Auftritt | Teil 2 |
| spielfluss Z11, welle-1 elemente «zur 8» 3 | der feste Spiegel weigert sich im vollen Licht; drehbare Steine im Dunkeln nicht zu erkennen | Teil 7 (einzeln schaltbar) |
| welle-1 spielfluss (Zählung) | 28 Tipps, davon 12 nur «Weiter» | Teil 1: 22 und 8 (gerechnet, unten) |

## Was P5 besitzt und was nicht

| Datei | P5 ändert |
|---|---|
| `src/stil/w2-p5.css` (neu) | alles hinter `html.w2-hand`, `.w2-kegel2`, `.w2-schild`, `.w2-lang`, `.w2-lang-nur`, `.w2-band` |
| `src/stil/index.css` | eine Importzeile am Ende |
| `src/seite/welle2.js` | eine Zeile in `KURZ`: `p5: ['ablauf', 'hand', 'kegel2', 'schild', 'lang-nur', 'band', 'nicken', 'schein']`, `p5` zu `neu` |
| `src/daten/level.js` | je Übung die Felder `schritteW2` und `nebenbeiW2` neben `schritte` und `nebenbei` (die bleiben wörtlich) |
| `src/logik.js` | neu `NEBENBEI_W2`, `schrittZiel(s)`, `schrittRichtungErlaubt(s, delta)`; `SCHRITT_WEITER`, `schrittErfuellt`, `schrittErlaubt` bleiben wörtlich |
| `src/seite/fuehrung.js` | Wahl der Liste beim Laden, zweiter Kegel, Hand (Lage, Auftritt, sofort wieder zeigen), Antwort auf Vorwärts-Tippen, Band ohne Lücke, Hinweis nach dem ersten Schritt, Tipp aufs Brett in einer Erklärung |
| `src/seite/rezept.js` | Stehenbleiben unter der Führung, Zustand der Zutaten, Aufflammen |
| `src/seite/eingabe.js` | der Rest: Richtung im Schritt «langes Drücken» (`pointerup`, heute Zeile 628), Füllring zum Vorzeigen (`halten`), Tipp auf das beleuchtete Ziel |
| `src/texte/sprache.js` | eine Funktion `titelErsatz(…)` für die zwei neuen Titel |
| `src/seite/brett/elemente.js`, `feld.js` | höchstens je ein Wert, den das Brett liest (`nicken`, `strichring`, `schein`); nur wenn es ohne Eingriff in Drehen und Weigern geht |
| `src/texte/de.json`, `en.json` | `fuehrung.w2.*` (unten) |
| `tests/` | `logic` (neuer Block für `schritteW2`, Test «keine Sackgasse»), `texte` (Listen in Zeile 115, 116, 136 ff., 152 ff.), Führungsteil von `geschichte-probe.mjs` |
| `uebergabe/werkzeug/` | neu `p5-film.mjs` (Drehbücher für den neuen Ablauf), `p5-bilder.mjs` |

Nicht anfassen: `index.html`, vorhandene Stildateien (`#band`, `#fuehrung`, `#rezept` stehen in `oberflaeche.css`
und werden in `w2-p5.css` überschrieben), `baustein.css`, `knopf.js`, `ui.js`, `geschichte.js`, die Bretter der
Übungen (Elemente, Lagen, Lösung), `SCHRITTE_MAX`, die Namen der Level (`Brechung`, `Farbenlehre` bleiben Kennung für
Titel und Bestwerte), die heutigen Schlüssel `fuehrung.schritt.*` und `fuehrung.nebenbei.*`, `film.mjs`.

## Schalter in der Adresse

| `?w2=` | Wirkung | «Aus» |
|---|---|---|
| `ablauf` | Teil 1: zwölf Schritte, gewählte Sätze und Titel, ein Hinweis | 16 Schritte, heutige Texte, zwei Hinweise |
| `hand` | Teil 2: Hand 80 Prozent am Handy, Auftritt und Abgang | Hand wie heute |
| `kegel2` | Teil 3: zweiter Lichtkegel auf dem Ziel (Vorschau 1) | ein Kegel |
| `schild` | Teil 4: Rezept bleibt unter der Führung stehen, Ring und Punkt, Aufflammen | 4 s, weg beim nächsten Tipp |
| `lang` | Teil 5, Entscheid 8 (a): Tippen dreht weiter, die Führung antwortet mit der Haltegeste | keine Antwort |
| `lang-nur` | Teil 5, Entscheid 8 (b): im Schritt «langes Drücken» dreht nur langes Drücken; die Antwort wie bei `lang`. Gewinnt, wenn beide stehen | wie `lang` bzw. heute |
| `band` | Teil 6: höchstens 0,25 s ohne Satz, Punkt mit Feder | rund 0,7 s leer |
| `nicken` | Teil 7: das Drehteil nickt im Takt der Hand (Vorschau 2) | ruht |
| `schein` | Teil 7: der Kegel nimmt beim Weigern des festen Spiegels den Schein zurück | bleibt |
| `strichring` | Teil 7: Strichring der drehbaren Steine heller unter der Abdunkelung (Vorschau 3) | wie heute |
| `p5` | alle ausser `lang` und `strichring` | – |

Kein neuer Ton (Konzept: «kein Tadel, kein Ton»). `ablauf` ohne `kegel2` ist erlaubt (die Felder `ziel` ruhen dann).

## Der Ablauf (gegen `src/daten/level.js` gerechnet)

Richtung 0 ist Osten, 2 Süden, 4 Westen, 6 Norden; ein Tipp dreht um +1, langes Drücken um −1; ein Spiegel steht
mit `rot` und `rot + 4` gleich. `ziel` ist neu: die Zelle des zweiten Kegels.

| Schritt | Schlüssel `fuehrung.w2.…` | `bei` | `weiter` | `ziel` | Was es braucht | Geprüft |
|---|---|---|---|---|---|---|
| 1.1 | `erstesLicht.1` | `2,4` | `strahl`, `trifft: '2,1'` | `5,4` | 1 Tipp (2 → 3) | Licht geht nach Norden zum festen Spiegel; den Kristall erreicht es in diesem Schritt nicht |
| 1.2 | `erstesLicht.2` | `2,1` | `antippen` | – | 1 Tipp, er weigert sich | eckiger Sockel stimmt |
| 1.3 | `erstesLicht.3` | `5,1` | `drehen`, `richtung: -1` | `5,4` | 1 langes Drücken (2 → 1), gelöst | drei Tipps vorwärts lösen auch (2 → 5) |
| 2.1 | `brechung.1` | `2,4` | `strahl`, `trifft: '4,4'` | `4,4` | 2 Tipps (3 → 5) | «bis» stimmt; nach dem ersten Tipp steckt das Licht nicht mehr im Block |
| 2.2 | `brechung.2` | `4,4` | `drehen` | – (drei Kristalle) | 1 Tipp (6 → 7), gelöst | «bis» bei genau einem Tipp |
| 3.1 | `farbenlehre.1` | `4,4` | `erklaerung` | – | «Weiter» | zu Beginn fällt Grün auf den roten Kristall, sein Ring flackert: stimmt |
| 3.2 | `farbenlehre.2` | `4,2` | `strahl`, `trifft: '4,0'`, `farbe: 'green'` | `4,0` | 2 Tipps (1 → 3) | der Satz nennt den Filter, beleuchtet ist der Spiegel |
| 3.3 | `farbenlehre.3` | `6,4` | `drehen` | `4,4` | 2 Tipps (1 → 3), gelöst | «ihren Spiegel»: steht im Strahl der roten Lampe, drei Felder unter ihr |
| 4.1 | `mischung.1` | `3,3` | `antippen` | – | 1 Tipp, das Schild erscheint | «Rot + Grün = Gelb» |
| 4.2 | `mischung.2` | `3,1` | `strahl`, `trifft: '3,3'`, `farbe: 'yellow'` | `3,3` | 2 Tipps (3 → 5) | «Grün ist schon da» stimmt (Quelle `0,3`) |
| 4.3 | `mischung.3` | `3,3` | `erklaerung` | – | «Weiter» | Kegel auf dem gelben Kristall |
| 4.4 | `mischung.4` | `5,2` | `drehen` | `6,2` | 1 Tipp (7 → 0), gelöst | «sein Strahl ist gelb» stimmt von Anfang an; «der zweite Kristall» stimmt (es gibt genau zwei); er liegt im Nachbarfeld |

**Zählung:** 12 Schritte, 2 mit «Weiter». Tipps im Skript: 3 + 3 + 5 + 5 = 16 auf Brett und Band, dazu 4 Karten und
2 Übergänge, zusammen **22, davon 8 nur «Weiter»** (2 im Band, 4 Karten, 2 Übergänge). Konzept: höchstens 24 und 8;
heute 28 und 12.

### Wo Satz und Brett oder Ablauf sich widersprechen

| Nr. | Stelle | Widerspruch | Was gebaut wird |
|---|---|---|---|
| S1 | 1.1 «Das Licht soll zum Kristall.» | Der Tipp bringt das Licht nur bis zum festen Spiegel und weiter zum hinteren; der beleuchtete Kristall bleibt dunkel | zweiter Kegel auf dem Kristall als Ziel der Übung (Z2), der Schritt endet wie heute am festen Spiegel; die Vorschau zeigt, ob das als Versprechen ohne Lohn wirkt |
| S2 | 1.3 «…, dann dreht er zurück.» | Dieser Spiegel wurde noch nie gedreht; gemeint ist «andersherum» | Satz bleibt (gewählt); Beobachtungsfrage 6 |
| S3 | 1.3 und die Abnahme «langes Drücken einmal ausgeführt» | Mit Fassung (a) lösen drei Tipps die Übung ohne die Geste | Fassung (b) im Kurznamen; mit (a) antwortet die Führung dreimal |
| S4 | 2.1 «Im Block bleibt es stecken.» | Stimmt nur vor dem ersten Tipp; danach wird das Licht zur Lampe zurückgeworfen, der Satz steht weiter | Satz bleibt; im Film ansehen |
| S5 | 2.2 und 4.4 «…, bis …» | Es braucht genau einen Tipp | Satz bleibt (stimmt auch nach einem Fehltipp rückwärts) |
| S6 | 2.2, Hinweis zur Kamera | Er erscheint nach dem ersten Schritt von Übung 2, und der zweite ist nach einem Tipp vorbei: im Skript steht er eine Lesepause lang | er gilt ab da in den Übungen 2 bis 4, je nach deren erstem geschafften Schritt, bis man die Ansicht einmal dreht |
| S7 | 3.1 gegen «jede Übung beginnt mit einer Handlung» und «der erste Tipp aufs Brett bewirkt etwas» | Übung 3 beginnt gewählt mit Lesen und «Weiter»; ein Tipp aufs Brett weigert sich heute mit Wackeln und Ton | in einer Erklärung wackelt nichts: «Weiter» leuchtet einmal auf (Teil 1); das Ziel heisst «der erste Tipp, den die Führung verlangt» |
| S8 | 3.2 «Der Filter lässt nur Grün durch.» | Der Filter (`2,2`) hat kein Licht, der Kegel liegt auf dem Spiegel | nur ein Kegel (wo man tippt); kein dritter |
| S9 | 4.4, zweiter Kegel | Ziel und Kombinator sind Nachbarn: die Kegel (0,78 und 0,6 Felder) überlappen um 0,38 Felder, die Hand hängt rechts unten über dem Zielfeld. Das Konzept prüfte nur zwei Felder Abstand | beide Kegel bleiben; liegt das Ziel im Feld rechts oder unten daneben, kommt die Hand gespiegelt von links (W9); Standbild als Beleg |

## Was zu bauen ist (Teile, je ein Commit)

- [ ] **1. Ablauf, Sätze, Titel, Hinweis** (`ablauf`).
  - `level.js`: `schritteW2` je Übung nach der Tabelle oben, `nebenbeiW2: ['kamera']` in den Übungen 2, 3 und 4.
    `logik.js`: `NEBENBEI_W2 = { kamera: { text: 'fuehrung.w2.kamera', ab: 1 } }` (`ab`: erst wenn so viele Schritte
    der Übung geschafft sind), `schrittZiel(s)` gibt `s.ziel ?? null`.
  - `fuehrung.js`, einmal beim Laden: Mit dem Schalter treten `schritteW2` und `nebenbeiW2` an die Stelle von
    `schritte` und `nebenbei` (so lesen Band, Kopfzeile und Proben überall die laufende Liste), und die Hinweise
    kommen aus `NEBENBEI_W2`. `fuehrung.kamera()` beendet den Hinweis wie heute. Der Hinweis zum Neustart entfällt.
  - Titel: `titelErsatz({ Brechung: () => t('fuehrung.w2.titel.brechung'), Farbenlehre: () => t('fuehrung.w2.titel.farbenlehre') })`
    in `sprache.js`; `levelTitel` fragt zuerst dort. Ohne Schalter ruft niemand die Funktion.
  - Tipp aufs Brett in einem Schritt `erklaerung`: kein Weigern, `knopfwerk.leuchte` am «Weiter» des Bands (W21).
- [ ] **2. Hand** (`hand`). Am Handy (Breite bis 520 px) 80 Prozent, um die Fingerspitze skaliert (W6); Zeichnung,
  Kontur und Faltenstriche bleiben. `naechsteHand()` meldet dem Schild die kleinere Fläche (W7). Auftritt und Abgang
  W8. Zuerst, weil der zweite Kegel in Übung 4 sonst an die Manschette stösst.
- [ ] **3. Zweiter Kegel** (`kegel2`). `zeigeKegel` zeichnet zu den Kegeln von `bei` einen auf `schrittZiel(s)`
  (W10 bis W12): kleiner, matter, ohne Aufwachsen, ohne Hand. Während des Wechsels (0,6 s) bleiben beide Kegel des
  geschafften Schritts stehen (`this.vorige` trägt auch das Ziel). Antippbar bleibt nur `bei`
  (`schrittErlaubt` unverändert); ein Tipp auf das Ziel weigert sich nicht und zeigt kein Rezept, die Hand zeigt
  sofort wieder vor (ohne die Pause von 5 s). Die Hand kommt gespiegelt nach W9.
- [ ] **4. Schild in Übung 4** (`schild`). `rezept.js`: Solange die Führung läuft, bleibt das Rezept stehen (keine
  Uhr, nicht weg beim nächsten Tipp), **bis sein Kristall erfüllt ist und kein Schritt mehr auf ihn zeigt** (in
  Übung 4: von 4.1 bis zum «Weiter» von 4.3). Je Zutat ein Zustand (W13 bis W16): fehlt (hohler Ring, pulst),
  angekommen (voller Punkt). Massgebend ist das sichtbare Ankommen am Ring des Kristalls (`arrive` der Ringstücke,
  gesetzt über `arriveGoal` in `feld.js:289`), nicht `game.result.hits`. Kommt die letzte Zutat an: Punkt füllt
  sich, «= Gelb» pulst einmal, der Kristall flammt auf (`userData.flash = 0.6`, den Hof trägt Welle 1). Nach Menü
  oder Übersicht steht es wieder da.
- [ ] **5. Langes Drücken** (`lang`, `lang-nur`; Entscheid 8, beide Fassungen).
  - Antwort in beiden: Dreht oder tippt jemand in einem Schritt mit `richtung: -1` vorwärts, zeigt die Hand sofort
    die Haltegeste (`data-art="halten"`, am Desktop den Rechtsklick), der Füllring füllt sich einmal am Element
    (neu `halten.zeige(el)`, 450 ms wie `INPUT.longPressMs`), und das Wort der Geste im Band («Drücke lang»,
    «Rechtsklicke», «Press and hold», «Right-click») leuchtet 0,4 s golden (W17, W18). Kein eigener Satz (Wahl), kein
    Wackeln, kein Ton. Dafür steht das Wort im Band in einem eigenen Element (ohne `innerHTML`).
  - `lang` (a): Der Tipp dreht wie heute; die Antwort folgt in `fuehrung.gedreht` (heute geschieht dort nichts).
  - `lang-nur` (b): Der Tipp dreht in diesem Schritt nicht. `schrittRichtungErlaubt(s, delta)` in `logik.js`
    (`!s?.richtung || Math.sign(delta) === s.richtung`), gefragt an jeder Stelle, die dreht (`pointerup` Zeile 628,
    langes Drücken Zeile 575, Tasten, falls es sie gibt). Langes Drücken und Rechtsklick drehen wie heute.
  - Test **«keine Sackgasse»** (Bedingung der Fassung b, unten).
- [ ] **6. Band** (`band`). Zwischen zwei Schritten höchstens 0,25 s ohne Satz (W19); die Kegel wechseln weiter in
  0,6 s. Der Punkt des geschafften Schritts füllt sich mit einer Feder (W20). «Weiter» erscheint mit dem Satz.
- [ ] **7. Einzeln schaltbar** (`nicken`, `schein`, `strichring`). Nicken W22, Schein W23, Strichring W24. Jeder Teil
  nur, wenn er ohne Eingriff in die Animation von Drehen und Weigern (Welle 1) geht: ein Wert am Objekt, den das
  Brett liest. Geht einer nicht so, entfällt er, und die Antwort sagt es.
- [ ] **8. Werkzeuge.** `p5-film.mjs`: Drehbücher `uebung-1` (mit `druecke`), `uebung-1-tippen` (dreimal `tippe`,
  dann `druecke`), `uebung-2` bis `uebung-4` für den neuen Ablauf, Lesezeiten wie `film.mjs`.

## Wertetabelle

| Nr. | Was | Wert | Quelle |
|---|---|---|---|
| W1 | Sätze Übung 1 | `fuehrung.w2.erstesLicht.1`: «Das Licht soll zum Kristall. {Tippe} den Spiegel an, er lenkt es um.» / «The light has to reach the crystal. {Tippe} the mirror, and it sends the light on.»; `.2`: «{Tippe} den Spiegel auf dem eckigen Sockel an und schau, was passiert.» / «{Tippe} the mirror on the square base and see what happens.»; `.3`: «Eckige Sockel stehen fest, runde drehen sich. {Drücke lang} auf diesen Spiegel, dann dreht er zurück.» / «Square bases stay put, round ones turn. {Drücke lang} this mirror to turn it back.» | texte-welle-2-wahl.md (dort `fuehrung.schritt.erstesLicht.1–3`) |
| W2 | Sätze Übung 2, Titel | `fuehrung.w2.titel.brechung`: «Drei Farben» / «Three Colors»; `brechung.1`: «{Tippe} den Spiegel, bis das Licht beim Prisma ankommt. Im Block bleibt es stecken.» / «{Tippe} the mirror until the light reaches the prism. The block just swallows it.»; `.2`: «Das Prisma teilt weisses Licht in Rot, Grün und Blau. {Tippe} es, bis jede Farbe ihren Kristall trifft.» / «The prism splits white light into red, green and blue. {Tippe} it until each color hits its crystal.» | ebenda |
| W3 | Sätze Übung 3, Titel | `fuehrung.w2.titel.farbenlehre`: «Buntes Glas» / «Colored Glass»; `farbenlehre.1`: «Der rote Kristall bekommt grünes Licht. Sein Ring flackert, die Farbe passt nicht.» / «The red crystal is getting green light. Its ring flickers because the color is wrong.»; `.2`: «Der Filter lässt nur Grün durch. {Tippe} den Spiegel, bis es den grünen Kristall trifft.» / «The filter only lets green through. {Tippe} the mirror until the green reaches its crystal.»; `.3`: «Die andere Lampe leuchtet rot. {Tippe} ihren Spiegel, bis Rot beim roten Kristall ankommt.» / «The other lamp shines red. {Tippe} its mirror until red reaches the red crystal.» | ebenda |
| W4 | Sätze Übung 4 | `mischung.1`: «{Tippe} den Kristall an. Er zeigt dir, welche Farben er braucht.» / «{Tippe} the crystal. It shows you which colors it needs.»; `.2`: «Grün ist schon da. {Tippe} den Spiegel, bis auch das Rot ankommt.» / «Green is already there. {Tippe} the mirror until the red arrives too.»; `.3`: «Rot und Grün ergeben Gelb. Licht mischt sich anders als Farbe aus dem Malkasten.» / «Red and green make yellow. Light mixes differently from paint.»; `.4`: «Der Kombinator mischt genauso, sein Strahl ist gelb. {Tippe} ihn, bis er den zweiten Kristall trifft.» / «The combiner mixes too, so its beam is yellow. {Tippe} it until the beam hits the second crystal.» | ebenda |
| W5 | Hinweis | `fuehrung.w2.kamera`: Finger «Ein Finger dreht die Ansicht, zwei Finger zoomen.» / «One finger turns the view, two fingers zoom.»; Maus «Ziehen dreht die Ansicht, das Mausrad zoomt.» / «Drag to turn the view, scroll to zoom.»; eine Zeile, 12 px auf 337 | ebenda; Mass von der Textseite (`MASS.hinweis`) |
| W6 | Hand | 80 Prozent am Handy (rund 55 → 44 px breit), Ursprung an der Fingerspitze | Konzept P5, 1 |
| W7 | Fläche der Hand für das Schild | Mitte 18 / 26 px neben dem Tipp-Punkt, Halbmesser 27 px (heute 22 / 32 / 34) | gemessen im Code: `fuehrung.js:360`, mal 0,8 |
| W8 | Auftritt, Abgang | 250 ms mit 10 px Anflug aus der Richtung des Ärmels; 160 ms ausblenden | Konzept P5, 1 |
| W9 | Hand gespiegelt | wenn `ziel` im Feld rechts oder unten neben `bei` liegt (heute nur 4.4) | **Ausgangswert**, Widerspruch S9 |
| W10 | Zweiter Kegel, Grösse | Halbmesser 0,6 Felder (rund 26 px; der erste 0,78, rund 34 px) | Konzept P5, 2; erster gemessen im Code: `fuehrung.js` `FUEHRUNG.kegel.radius` |
| W11 | Zweiter Kegel, Licht | Loch wie beim ersten, Schein mit halber Deckkraft | Konzept («matter»); Zahl **Ausgangswert** |
| W12 | Zweiter Kegel, Bewegung | kein Aufwachsen (der erste: `fz-kegel` 0,45 s), blendet in 200 ms ein | Konzept; Dauer **Ausgangswert** |
| W13 | Schild | rund 190 px breit, Platz wie heute (`besterPlatz`), heute 4 s | Konzept P5, 4; gemessen im Code: `rezept.js:26` |
| W14 | Zutat fehlt | hohler Ring in der Farbe der Zutat (Umriss 1,5 px), pulst in 1,6 s zwischen 55 und 100 Prozent | Konzept (1,6 s); Stärken **Ausgangswert** |
| W15 | Zutat kommt an | der Punkt füllt sich in 0,2 s, sobald `arrive` des Ringstücks 0,5 überschreitet | Konzept; Schwelle **Ausgangswert** |
| W16 | Erfüllt | «= Gelb» pulst einmal auf 115 Prozent in 0,4 s; `flash` 0,6 | Konzept P5, 4; Gutachten spielfluss Z3 |
| W17 | Antwort, Füllring | einmal, 450 ms, am Element des Schritts | gemessen im Code: `eingabe.js:28` (`longPressMs`) |
| W18 | Antwort, Wort | Farbe `#ffd98a`, 0,4 s, dann zurück in 0,3 s | Konzept P5, 5; Gold gemessen im Code: `oberflaeche.css:66` |
| W19 | Band | alter Satz aus in 100 ms, neuer ab 120 ms ein in 130 ms; heute rund 0,7 s leer | Konzept P5, 6 (höchstens 0,25 s); Aufteilung **Ausgangswert** |
| W20 | Punkt | füllt sich, Grösse auf 120 Prozent und zurück in 200 ms | Konzept P5, 6 |
| W21 | «Weiter» leuchtet | `knopfwerk.leuchte(el, 300)` | 07, Baustein; Widerspruch S7 |
| W22 | Nicken | 10 Grad in Drehrichtung im Takt der Hand (1,3 s), federt in 300 ms zurück | Konzept P5, 8; Takt gemessen im Code: `oberflaeche.css:121` |
| W23 | Schein beim Weigern | Schein des Kegels 0,5 s auf null, dann zurück | Konzept P5, 8; Gutachten spielfluss Z11 |
| W24 | Strichring | Stufe 1,4 unter der Abdunkelung (die bleibt bei 0,52) | Konzept P5, 8 (dort als Annahme) |
| W25 | Wechsel der Kegel, Pause der Hand | 0,6 s; 5 s | gemessen im Code: `fuehrung.js` `FUEHRUNG.wechsel`, `handPause`; bleiben |

## Wo das Konzept nicht aufging

1. **Gewählte Sätze unter vorhandenen Schlüsseln.** Die Wahl nennt `fuehrung.schritt.erstesLicht.1` usw. mit neuem
   Wortlaut; die alten Sätze müssen bis zur Abnahme der Vorschau bleiben. Gebaut wird unter `fuehrung.w2.…`; der
   Aufräumauftrag zieht sie auf die Schlüssel der Wahl um und löscht `.4` von Übung 1, `.3` und `.4` von Übung 2,
   `.4` von Übung 3 und `fuehrung.nebenbei.neustart`.
2. **Neue Titel und der Test `texte`.** Der Bereich `titel` muss genau die Namen der Level tragen
   (`tests/texte.test.mjs:129`); ein zweiter Titel passt dort nicht hinein. Darum `fuehrung.w2.titel.*` und
   `titelErsatz`. Die Namen `Brechung` und `Farbenlehre` bleiben als Kennung (Bestwerte, Übersicht).
3. **«Jede Übung beginnt mit einer Handlung»** gilt nach der Wahl für drei von vier (Widerspruch S7).
4. **«Der zweite Kegel ist geprüft, wo die Kegel zwei Felder auseinander liegen»** stimmt für 3.2, 3.3 und 4.2; in
   1.1 und 1.3 sind es drei Felder, in 4.4 eines (S9), in 2.1 zwei.
5. **«Das Rezept bleibt, bis der Kristall erfüllt ist».** Dann verschwände es in dem Augenblick, in dem der Satz
   «Rot und Grün ergeben Gelb» erscheint. Gebaut wird: Es bleibt, solange der Schritt auf den Kristall zeigt.
6. **Hinweis «erst nach dem ersten gelösten Schritt von Übung 2»** stünde nur einen Tipp lang (S6).
7. **Nicken und Strichring** brauchen einen Wert im Brett (`elemente.js`), das Welle 1 gehört. Nicht geprüft, ob
   das ohne Eingriff geht; darum Teil 7 mit Ausstieg.

## Zustände und Sonderfälle

- **Schritt schon erfüllt:** `beginneSchritt` überspringt wie heute Schritte, deren Strahl schon trifft (nie den
  letzten); der zweite Kegel springt mit.
- **Langes Drücken statt Tippen in einem Tipp-Schritt:** dreht rückwärts, ist erlaubt wie heute (2.1, 3.2, 4.2
  brauchen dann zwei Mal langes Drücken, auch das führt ans Ziel).
- **Fassung (b), Maus und Tasten:** Linksklick dreht in 1.3 nicht und zeigt die Antwort mit dem Wort des Geräts;
  Rechtsklick dreht. Gibt es eine Taste für «vorwärts», gilt für sie dasselbe, und es muss eine für «rückwärts»
  geben (sonst entfällt (b) für die Tastatur, und der Test sagt es).
- **Fassung (a), dreimal Tippen:** Die Übung ist gelöst, die Führung endet wie heute; die Antwort lief dreimal.
- **Tipp auf einen Stein ausserhalb des Schritts:** weigert sich wie heute (ausser in einer Erklärung, Teil 1, und
  auf dem Ziel, Teil 3).
- **Schild und Hand:** Das Schild weicht der Hand wie heute aus (`besterPlatz` bekommt die kleinere Fläche); es
  nimmt nie ein Tippen an.
- **Menü, Übersicht, Sprachwechsel mitten im Schritt:** Band, Hinweis, Titel und Schild schreiben sich neu; nach der
  Rückkehr stehen Kegel, Hand und Schild wieder.
- **«Dorf überspringen»:** bleibt in jedem Schritt erreichbar (auch in Fassung b der Ausweg).
- **«Weniger Bewegung»:** Hand ohne Anflug, kein Nicken, kein Pulsen (fehlende Zutat steht als Ring), Punkt und Wort
  ohne Feder, aber mit Farbe. **Stehende Zeit:** Endzustände.
- **Übung ausserhalb der Führung** (Wiederholen aus der Übersicht): wie heute; das Schild folgt dort der alten Regel.
- **Handy quer, Desktop:** Hand in voller Grösse, sonst gleich; je ein Belegbild.

## Was fest bleibt

Die vier Bretter und ihre Lösungen, die Sperre in jedem Schritt, das Gold der Führung, die Abdunkelung 0,52, Grösse
und Wachsen des ersten Kegels, der Ton `audio.schritt()` beim geschafften Schritt, «Dorf überspringen», kein Stand im
Dorf, die Zeilen z = 5 und 6 frei für das Band, `SCHRITTE_MAX = 4`, die Regeln der Schritt-Sätze im Test `texte`.

## Nicht in diesem Auftrag

Die Karte «Gelöst» im Dorf und ihre Sätze (08), der Einstieg ins Dorf (09), die Kopfzeile (11), der neue Satz am
Ende des Dorfs und die Hinweise im Bergwald (Welle 3), die Kamera als eigener Schritt (Z10, nicht gewählt), neue
Töne.

## Tests (gezielt, 06 Regeln 3 bis 5)

Umsetzer:

- `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/alle.mjs logic testschnittstelle texte typecheck`.
  Neu in `logic`, für `schritteW2`: dieselben Regeln wie für `schritte` (Zeilen 640 bis 780), dazu 3 / 2 / 3 / 4
  Schritte, genau zwei Erklärungen, `richtung: -1` nur in 1.3, jedes `ziel` ist ein Kristall oder das Prisma und
  nie gleich `bei`, die Zahl der Tipps je Schritt wie in der Tabelle oben.
- **Test «keine Sackgasse»** (in `logic`, reine Rechnung auf `logik.js`): Für jede Übung und jeden Schritt, von jedem
  Zustand aus, den die Sperre bis dahin zulässt (alle Folgen aus +1 und −1 am erlaubten Element, in Fassung b nur die
  erlaubte Richtung): Der Schritt lässt sich noch erfüllen, und die Übung lässt sich mit den folgenden Schritten
  lösen. Einmal für (a), einmal für (b).
- `PRISMA_SCHALTER='w2=p5' LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/sprachwechsel-probe.mjs`.
- Pixelvergleich ohne Schalter, Abweichung 0: jede Übung zu Beginn und in jedem heutigen Schritt (16 Bilder), dazu
  Übung 4 mit Rezept, Format Poco, `?t=12`.

Nur der Reviewer, allein:

- `GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30 900 node tests/geschichte-probe.mjs --dorf --handy` und
  `… --dorf --groesse 393x873 --dpr 2.75`, auf der Basis und mit `PRISMA_SCHALTER='w2=knoepfe,p6b,p7,p5'` (der
  Führungsteil `fuehrungIn` kennt dann zwei Kegel und die kleinere Hand). Dazu im Browser «keine Sackgasse» für
  Fassung (b): dreimal tippen löst 1.3 nicht, langes Drücken löst; mit der Maus ebenso (Linksklick, Rechtsklick).
- `brett-probe.mjs` und die Wackel-Probe nur, wenn Teil 7 das Brett berührt.

## Arbeitsweise

Branch `feature/aussehen-p5`, Arbeitskopie `../prisma.worktrees/p5`, von `feature/aussehen` nach dem Zusammenführen
von 08 und 09. Reihenfolge der Teile wie oben (Hand vor Kegel). Alte Zweige bleiben wörtlich. Kein Merge, kein Push.

## Lieferung für die Vorschau

- Filme aus `p5-film.mjs`, Ansicht `hoch`: `uebung-1`, `uebung-1-tippen` (einmal mit `lang`, einmal mit
  `lang-nur`), `uebung-2`, `uebung-3`, `uebung-4`, je mit `w2=knoepfe,p6b,p7,p5`; dazu `uebung-3` und `uebung-4`
  ohne `kegel2`, `uebung-1` ohne `nicken`, eine Übung mit `strichring`. «Vorher» liegt unter `vorher/film/`.
- Standbilder Poco, deutsch und englisch, je Schritt eines (12), dazu: 4.4 mit beiden Kegeln und der Hand (S9), 4.2
  mit Schild vor und nach dem Ankommen von Rot, der Hinweis zur Kamera, die Antwort auf das Tippen in 1.3.
- `uebergabe/welle-2/p5/masse.json`: Hand (Breite, Lage zur Fingerspitze), beide Kegel je Schritt (Mitte,
  Halbmesser, Abstand, Überlappung), Schild (Breite, Lage, Abstand zu Hand und Kegel), Zeilen je Satz im Band (de
  und en, höchstens drei), Hinweis (eine Zeile), gemessene Zeit ohne Satz zwischen zwei Schritten.
- Die Zählung der Tipps aus `beobachtet.json` neben der gerechneten (22 und 8).

## Beobachtungsfragen für das Poco F4 GT (Ja oder Nein)

1. Bewirkt in jeder Übung das erste Tippen, zu dem dich die Führung auffordert, etwas Sichtbares?
2. Siehst du unter der Hand noch, was du antippen sollst?
3. Hilft der zweite, mattere Kegel, das Ziel zu finden, ohne dass du ihn antippen willst?
4. Übung 1, erster Schritt: Stört es, dass der beleuchtete Kristall nach dem Tipp noch dunkel bleibt?
5. Übung 1: Verstehst du nach blossem Tippen ohne Text, dass du lang drücken sollst?
6. Übung 1: Ist «dann dreht er zurück» klar?
7. Fassung (b): Fühlt es sich wie eine Sperre an, dass Tippen dort nichts dreht?
8. Übung 2: Siehst du den Hinweis zur Kamera, und ist er weg, sobald du die Ansicht drehst?
9. Übung 3: Wirkt der Anfang mit Lesen und «Weiter» wie ein Halt?
10. Übung 4: Siehst du am Schild und am Kristall, in welchem Augenblick Rot dazukommt?
11. Übung 4, letzter Schritt: Sind Kombinator und zweiter Kristall unter Hand und Kegeln zu unterscheiden?
12. Ist das Band zwischen zwei Schritten je spürbar leer?
13. Wirkt das Nicken wie eine Drehung, die schon geschehen ist?
14. Erkennst du im Dunkeln, welche Steine sich drehen lassen (mit `strichring`)?

## Abnahme

- [ ] Ohne `?w2=` Abweichung 0 in den Bildern oben; alle heutigen Tests grün.
- [ ] Zwölf Schritte, zwei mit «Weiter»; das Skript braucht höchstens 22 Tipps, davon 8 nur «Weiter».
- [ ] Jeder Satz steht in beiden Sprachen in höchstens drei Zeilen im Band, der Hinweis in einer.
- [ ] Der Test «keine Sackgasse» ist für beide Fassungen grün (sonst fällt `lang-nur` aus dem Kurznamen).
- [ ] In `uebung-1-tippen` antwortet die Führung auf jeden Tipp; in `uebung-1` ist das lange Drücken einmal
  ausgeführt.
- [ ] In `uebung-4` steht das Schild von 4.1 bis zum «Weiter» von 4.3, und der Punkt für Rot füllt sich mit dem
  Ankommen am Ring.
- [ ] **Abnahmebedingung (Entscheid 9, noch nicht gewählt; Vorgabe nach der Empfehlung des Konzepts):** Eine
  Person, die Prisma nicht kennt, spielt das Dorf am Poco mit den gewählten Schaltern, ohne Hilfe. Notiert wird je
  Übung: Hat das erste Tippen gewirkt? Wo stand sie länger als 20 s? In Übung 1: nach wie vielen Tipps kam das lange
  Drücken? In Übung 4: Kann sie danach sagen, woraus Gelb entsteht? Kam sie ohne «Dorf überspringen» durch? Den Test
  richtet der Nutzer aus; P5 gilt erst danach als abgenommen. Er löst auch den offenen Punkt aus «Tutorial neu» ab.

**Gelungen ist es,** wenn in jedem der fünf Filme der erste verlangte Tipp etwas bewirkt, man in Übung 4 an Kristall
und Schild sieht, wann Rot dazukommt, und die fremde Person das lange Drücken ohne Hilfe findet.

## Offene Fragen

1. **Entscheid 8** (nur langes Drücken dreht, oder Tippen bleibt erlaubt). Vorgabe: (b) `lang-nur` im Kurznamen,
   wenn der Test «keine Sackgasse» besteht; (a) als `lang` daneben, beide Filme.
2. **Entscheid 9** (Test mit einer fremden Person). Vorgabe: Abnahmebedingung von P5 (oben).
3. **Zweiter Kegel in 1.1 auf dem Kristall** (S1). Vorgabe: ja; ohne ihn bleibt der Schritt wie gewählt.
4. **Hinweis zur Kamera über Übung 2 hinaus** (S6). Vorgabe: bis er einmal benutzt ist, in den Übungen 2 bis 4.
5. **Schild bis zum «Weiter» von 4.3** statt nur bis zur Erfüllung. Vorgabe: ja.
6. **Nicken und Strichring** (Vorschau 2 und 3). Vorgabe: `nicken` im Kurznamen, `strichring` nicht.

## Comments

24.12.2026 (Fable): Geschrieben nach der Textwahl (3dd9989). Gegen den Code gerechnet, nichts ausgeführt:
`src/daten/level.js:42–155` (alle vier Bretter, Drehungen bis zur Lösung, Nachbarschaften), `src/logik.js:608–689`,
`src/seite/fuehrung.js` (ganz), `rezept.js` (ganz), `eingabe.js:548–636`, `tests/texte.test.mjs:93–160`. Am Bogen
`uebung-4-hoch-uebersicht.jpg` gesehen: Schild unter dem Kristall von 4 bis 6 s, weg ab 7 s, bevor Rot ankommt
(9 bis 10 s); in 4.4 hängt die Hand rechts unter dem Kombinator, der zweite Kristall liegt im Feld rechts daneben.
**Nicht geprüft:** wohin das Licht nach dem jeweils ersten von zwei Tipps läuft (2.1 gerechnet: zurück zur Lampe;
3.2, 3.3, 4.2 nicht gerechnet), ob es Tasten zum Drehen gibt, wie Strichring und Drehteil im Brett gebaut sind
(`elemente.js`), wie breit das Schild mit drei Farben auf Englisch wird, ob `LEVELS` beim Laden von `fuehrung.js`
noch beschreibbar ist (die Probe schreibt heute `LEVELS[0].nebenbei`).
