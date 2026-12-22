# 01: Vorarbeit für Welle 1 (Verträge und Stubs, ohne sichtbare Änderung)

**Spec:** ../spec.md (Abschnitt «Pakete», Vorarbeit) · Umsetzungsschnitt: ../kritik/technik.md (ganz unten)

**Status:** ready-for-agent

**Blocks:** 02 bis 05 (Aufträge A «Steine», B «Licht», C «Drehen», D «Lösung und Wechsel»)

## Worum es geht

Welle 1 bauen vier Umsetzer gleichzeitig, jeder in eigenen Dateien. Damit sie sich nicht in die Quere kommen, legt
dieses Ticket vorher die Schnittstellen fest, über die sie miteinander reden: Felder am Modell, Stubs am Strahl, eine
Funken-Schnittstelle, ein Register der Weckstellen, Weltwerte je Himmel und ein Prädikat für die Sperren der Eingabe.

**Das Spiel sieht danach genau gleich aus und verhält sich genau gleich.** Jede neue Funktion ist leer oder liefert
den heutigen Wert. Wer hier etwas Sichtbares ändert, hat das Ticket verfehlt.

Ein Umsetzer, seriell, im Projektordner auf `feature/aussehen`. Kein Commit: Das macht, wer prüft und zusammenführt.

## Was zu bauen ist

Zeilennummern gelten für den Stand 9770058 (am Code gleich d44c752). Vor dem Ändern jede Stelle selbst lesen.

- [ ] **1. Vertrag der Felder am Modell** (`src/seite/brett/elemente.js`). Oben in der Datei ein Kommentar, der jedes
      Feld in `userData` nennt, das ein anderes Modul oder eine Probe liest oder schreibt: Name, Art, wer es setzt, wer
      es liest. Die Liste selbst erheben (Suche nach `userData.` und `u.` in `src/seite/` und `tests/`); bekannt sind
      mindestens `element`, `pivot`, `orient`, `update`, `gem`, `core`, `halo`, `ringSegs`, `lens`, `sockelRand`,
      `hit`, `hitGoal`, `wrong`, `wrongGoal`, `flash`, `hover`, `rotation`, `pulseT`, `weigern`. Leser sind unter
      anderem `aufloesung.js:178-197`, `szene.js:155-162`, `levelfluss.js:241-245`, `feld.js:229-249`, `eingabe.js`.
      Dazu vier neue Felder mit leerem Verhalten:

      | Feld | An | Art | Heute (Vorarbeit) | Später |
      |---|---|---|---|---|
      | `u.teller` | jedes drehbare Element (2D) | `Object3D` oder `null` | zeigt auf den **bestehenden** Knoten des Drehtellers; kein neuer Knoten, die Hierarchie bleibt | C senkt und hebt nur diesen Knoten |
      | `u.tellerRadius` | jedes drehbare Element (2D) | Zahl | der Wert, den `eingabe.js:200-201` heute aus `children[0].children[0].geometry.parameters.radiusTop` liest (Rückfall 0,38) | A setzt ihn beim Umbau der Geometrie; `eingabe.js` liest nur noch dieses Feld |
      | `u.stoss(staerke)` | Kristall (Ziel) | Funktion | tut nichts | A baut Federung und Aufblühen, B und D rufen sie |
      | `u.zeigt` | Kristall (Ziel) | Zahl 0 … 1 | steht auf 0, niemand schreibt oder liest | C schreibt (Schweben über dem Kristall), A liest |

      `eingabe.js:200-201` liest danach `u.tellerRadius` statt der Geometrie. Der Strichring muss denselben Radius
      haben wie heute, auf den Bruchteil genau (der Bildvergleich zeigt es). Würfel-Level bleiben, wie sie sind
      (`CUBE_MOUNT.ring`); dort sind `u.teller` und `u.tellerRadius` `null` bzw. unbenutzt.

- [ ] **2. Stubs am Strahl** (`src/seite/brett/strahlen.js`, an `beamView`):
      - `atem(k)`: Helligkeit aller Strahlen mal `k` (1 = heute). Stub: merkt sich `k` in einem Feld, wirkt nicht.
      - `puls(start, tempo)`: ein Lichtstoss, der bei der Weglänge `start` (Welteinheiten, wie die Wachstumsfront)
        beginnt und mit `tempo` Einheiten je Sekunde läuft. Stub: tut nichts.
      - `ankunft(rec)`: die Zeit auf der Uhr `beamView.time`, zu der die Front den Datensatz `rec` (Abschnittsende
        oder Ereignis) erreicht; liegt sie in der Vergangenheit, diese vergangene Zeit. Aus den bestehenden Feldern
        rechnen (`frontAt`, `BEAM.revealSpeed`, `start`, `birth`), passend zu `revealed(rec, dist)`: Es gilt
        `revealed` genau dann, wenn `beamView.time >= ankunft(rec)`. Das ist die einzige Funktion mit echtem Wert.
      Je ein Satz Kommentar zum Vertrag. Kein Uniform, kein Shader-Text, kein neues Material.

- [ ] **3. Funken-Schnittstelle** (`src/seite/levelfluss.js`, am bestehenden Funkenregen `celebration.rain`):
      `sprueh(ort, richtung, farbe, anzahl, verzug)`: `ort` Weltposition (`Vector3`), `richtung` Einheitsvektor oder
      `null` (alle Richtungen), `farbe` Schlüssel einer Spielfarbe wie in `COLOR_RGB`, `anzahl` Funken, `verzug`
      Sekunden bis zum Start. Sie nimmt Funken aus dem bestehenden Vorrat (kein zweites `Points`, kein neuer Shader).
      Stub: Die Funktion gibt es, sie ist exportiert wie die übrigen Namen des Moduls, und sie tut nichts. Im Kommentar
      festhalten, was D beim Füllen klären muss (Vorrat teilen mit `burst`, das alle Funken neu setzt).

- [ ] **4. Register der Weckstellen** (`src/seite/szene.js:137-164`, `sceneLoop`): `sceneLoop.weckstelle(name, pruef)`
      trägt eine Prüffunktion ein; `pruef()` gibt `true` (oder einen Text) zurück, solange etwas ansteht. `pending()`
      fragt nach den bestehenden Abfragen das Register ab und gibt den Namen der ersten Stelle zurück, die ansteht.
      Die bestehenden Abfragen bleiben, wo und wie sie sind, in derselben Reihenfolge und mit denselben Texten: Die
      Proben und das Sicherheitsnetz lesen diese Texte. Das Register ist am Ende der Vorarbeit leer. Danach fasst kein
      Auftrag `szene.js` mehr an; jedes Modul trägt seine Weckstelle selbst ein.

- [ ] **5. Weltwerte je Himmel** (`src/seite/brett/brett.js`, bei `boardTheme`): ein Objekt `weltwerte` mit Uniforms
      (`{ value }`), das alle Materialien teilen können, und je Himmel ein Satz Werte. Der Satz des gezeigten Himmels
      wird mit demselben Anteil überblendet wie das Brett (`boardTheme.anteil`, beim Überblenden mit dem Himmel).
      Vorerst drei Farben mit neutralen Werten, die nichts ändern, und niemand liest sie: `uWeltLicht`, `uWeltSchatten`,
      `uWeltKante` (je `Color`, Weiss), dazu `uWeltHell` (Zahl, 0: wie stark der Grund hell ist; B braucht es für den
      Saum auf Sand). Exportiert wie die übrigen Namen des Moduls, und in der Testschnittstelle sichtbar
      (`boardTheme: () => boardTheme` ist das Vorbild). Kein Material bekommt in der Vorarbeit ein `onBeforeCompile`
      oder ein neues Uniform: Das würde Programme ändern.

- [ ] **6. Ein Prädikat für die Sperren der Eingabe** (`src/seite/brett/feld.js`): `eingabeFrei()` (oder ein besserer
      deutscher Name nach `CONTEXT.md`) ersetzt die drei gleichen Abfragen `flow.state !== 'play'` in
      `feld.js:264` (`rotateElement`), `feld.js:324` (`weigern`) und `eingabe.js:42` (`pickElement`). Es liefert heute
      genau `flow.state === 'play'`. Die Sperre der Führung (`fuehrung.darf`) bleibt, wo sie ist. Im Kommentar steht,
      dass C hier den Schutz des Lösungsmoments einbaut (ab der Drehung, mit der die Logik gelöst meldet, bis die
      Tafel steht; Neustart, Menü und «Überspringen» bleiben frei).

## Regeln

- Nichts Sichtbares, kein neuer Durchgang, kein neues Programm (Shader), kein neues Licht, keine neue Textur.
- Keine Schalter in der Adresse: Es gibt nichts zu schalten.
- Namen deutsch und nach dem Glossar (`CONTEXT.md`), Kommentare knapp und im Stil der Datei.
- Typen: Wo eine `.ts`-Datei oder `// @ts-check` gilt, muss `typecheck` grün bleiben.
- `README.md`, `CONTEXT.md` und ADRs nur anfassen, wenn dort etwas falsch würde. Die sechs Punkte sind Vorbereitung,
  keine neuen Begriffe für den Nutzer.
- Keine Referenzbilder schreiben, nichts unter `tests/bildvergleich/` anfassen.

## Tests (gezielt, Regel «Gezielt prüfen» in `CLAUDE.md`)

Alle über `tools/leise.sh`, als leichte Läufe. Auf diesem Rechner ist `PRISMA_GPU=Intel` nötig (steht in
`.claude/settings.local.json`; wenn die Umgebung es nicht mitbringt, beim Aufruf setzen).

- `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 600 node tests/alle.mjs logic testschnittstelle typecheck`
- `PRISMA_GPU=Intel LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 1800 node
  tests/bildvergleich.mjs --gpu --sprache de --nur dorf,welt-1-2` muss **grün ohne neue Referenzen** sein.
  Bekannt: Einzelne Übungsbilder im Dorf schwanken von Lauf zu Lauf um wenige Pixel. Ein einzelnes rotes Dorf-Bild
  einmal wiederholen, bevor es als Fehler zählt.
- Ein neuer Node-Test, wo er ohne Browser geht (etwa das Register der Weckstellen als reine Funktion). Kein Test,
  der nur prüft, dass ein Stub nichts tut.

Der Reviewer lässt zusätzlich laufen: denselben Bildvergleich in SwiftShader (ohne `--gpu`), dazu
`tests/geschichte-probe.mjs --dorf` allein (die Führung hängt an den Sperren und an der Weckliste) und
`tests/ruhetakt-probe.mjs` allein (die Weckliste entscheidet über die Ruhe-Bildrate).

## Abnahme

- Bildvergleich grün ohne neue Referenzen, die drei Node-Tests grün.
- `git diff --stat` zeigt nur `src/seite/brett/elemente.js`, `strahlen.js`, `feld.js`, `brett.js`,
  `src/seite/levelfluss.js`, `szene.js`, `eingabe.js`, höchstens einen neuen Test und die Typen dazu.
- Der Umsetzer berichtet je Punkt: was er gebaut hat, wo er vom Ticket abgewichen ist und warum, und welche Felder
  der Vertrag am Ende nennt.

## Nachtrag (22.12.2026)

Die vier Tickets 02 bis 05 sind gegeneinander abgeglichen (Übersicht: `00-nahtstellen.md`). Damit sie auf denselben
Namen bauen, fehlt am Code der Vorarbeit noch das Folgende. Der Stand liegt uncommittet im Projektordner; der Nachtrag
kommt obendrauf, ein Umsetzer, seriell, kein Commit.

**Derselbe Grundsatz wie oben:** Nichts Sichtbares ändert sich, kein neues Programm, der Bildvergleich bleibt ohne neue
Referenzen grün. Jede neue Funktion ist leer oder liefert den heutigen Wert. Vor dem Ändern jede Stelle selbst lesen;
die Regeln oben gelten weiter. Ausnahme: Der Nachtrag darf die unten genannten Dateien ausserhalb der Liste der
Abnahme anfassen (`tools/spielserver.mjs`, `tests/spiegel-probe.mjs`, `tests/alle.mjs`, `src/seite/konfiguration.ts`,
zwei neue Module, ein neuer Test).

- [ ] **N1. `PRISMA_SCHALTER` für alle Werkzeuge** (`tools/spielserver.mjs`). Art: Umgebungsvariable, Wert wie
      `steine=1a&saum=farbig`. `seite(query)` (in `fertig`, gilt damit auch für `PRISMA_SPIEL`) hängt ihren Inhalt
      hinter `query` an: `[query, process.env.PRISMA_SCHALTER].filter(Boolean).join('&')`. Heute: ohne die Variable
      genau die Adresse wie bisher. Im Kopfkommentar der Datei nennen. Dazu `tests/spiegel-probe.mjs`: Dort hängen drei
      Stellen `?nointro&…` selbst hinter `seite()` (Funktion `oeffne`, der Lauf mit `ruhetakt=aus`, `url` im Zweig
      `bilder`); mit der Variable ergäbe das zwei Fragezeichen. Die Parameter stattdessen an `seite(…)` übergeben
      (`const seite = (datei, query = '') => (datei ? alt : spiel).seite(query)`). Mit einer Suche nach `seite(` in
      `tests/` und `tools/` prüfen, dass keine weitere Stelle selbst anhängt. Füllt später: niemand. Nutzt: alle vier
      Aufträge, die Aufnahmewerkzeuge unter `uebergabe/werkzeug/` (sie laden `spielserver.mjs` aus der Arbeitskopie).

- [ ] **N2. Weltwerte neu benannt und um zwei ergänzt** (`src/seite/brett/brett.js`). Ersetzt `uWeltLicht`,
      `uWeltSchatten`, `uWeltKante`:

      | Uniform | Art | Schlüssel in `weltSatz` | Neutral (heute überall) | Setzt später | Liest später |
      |---|---|---|---|---|---|
      | `uWeltBoden`, `uWeltHorizont`, `uWeltZenit` | `Color` (linear): Licht, das zum heutigen Raum dazukommt | `boden`, `horizont`, `zenit` | Schwarz (0, 0, 0) | A | A (Stein-Materialien) |
      | `uWeltAnteil` | Zahl 0 … 1: wie stark die drei Farben wirken; 0 heisst: der heutige Raum | `anteil` | 0 | A | A |
      | `uWeltHell` | Zahl 0 … 1: wie hell der Grund ist | `hell` | 0 | B | B (Saum), D (Saum der Funken) |
      | `uWeltAll` | Zahl 0 … 1: Brett im All | `all` | 0 | D | D (Welle des Steinbretts) |

      `weltSatz`, `WELT_NEUTRAL`, `weltwerte` und `weltwerteFolgen` ziehen mit (Farben mit `lerp`, die drei Zahlen
      linear, in einer Schleife über die Namen). `WELT_SAETZE` so setzen, dass je Himmel jeder Auftrag seine eigene
      Zeile hat, mit dem Besitzer als Kommentar am Zeilenende, alle acht Himmel ausgeschrieben:

      ```js
      milky: weltSatz({
        boden: [0, 0, 0], horizont: [0, 0, 0], zenit: [0, 0, 0], anteil: 0, // A «Steine»
        hell: 0,                                                            // B «Licht»
        all: 0,                                                             // D «Lösung»
      }),
      ```

      Der Kommentar über `weltSatz` nennt die neue Bedeutung. Der Test «Weltwerte» in `tests/logic.test.mjs` zieht
      mit: neue Namen, neutral ist 0 statt Weiss, je einmal auch `uWeltAnteil` und `uWeltAll` gemischt. Weiter liest
      kein Material die Werte.

- [ ] **N3. Die 45°-Marken des Spiegels hängen im Drehteller** (`src/seite/brett/elemente.js`, `makeMirror`): Die acht
      Marken kommen statt an `root` an `root.userData.teller` (die Schleife läuft genau dann, wenn es ihn gibt; die
      Gruppe des Tellers hat keine eigene Lage, die Marken stehen also, wo sie standen). Im Vertrag bei `teller`
      nachführen: «Scheibe, Zierring und die 45°-Marken des Spiegels; pivot und Leuchtring hängen am Modell. Das
      Drehen hebt und senkt teller, pivot und den Leuchtring gemeinsam um denselben Betrag.» Füllt später: A hängt
      neue Teile, die auf dem Teller liegen und nicht mitdrehen, in `u.teller`. Bewegt: C.

- [ ] **N4. `u.stoss` mit endgültiger Signatur** (`makeTarget`): `root.userData.stoss = (staerke = 1, opt = {}) => {};`
      Weiter leer. Vertrag: «`stoss (staerke = 1, { ring = true, antwort = false } = {})`: ohne `antwort` ein Treffer
      (Federung, mit `ring` der Sockelring), mit `antwort` die Antwort im Lösungsmoment (ohne Ring). Füllt: elemente.js
      (A). Ruft: feld.js (`updateTargetGoals`, B) für den Treffer, levelfluss.js (D) für die Antwort.»

- [ ] **N5. `u.fall` am Kristall** (`makeTarget`, `updateTarget`). Art: Zahl ≥ 0, Welteinheiten über der Schwebe.
      Heute: `root.userData.fall = 0`, und `updateTarget` zählt es zur Höhe des Steins
      (`u.gem.position.y = BEAM_Y + Math.sin(…) * 0.018 + u.fall`); mit 0 ist das Bild bitgleich. Vertrag: «Setzt:
      levelfluss.js (D, Fall der Kristalle im Aufbau). Liest: elemente.js.» Schreibt später: D. Hält die Zeile beim
      Umbau: A.

- [ ] **N6. `u.ringblitz` an drehbaren Elementen** (`src/seite/eingabe.js`, `makeInteractive`, neben `u.startPulse`):
      `u.ringblitz = (verzug = 0) => {};` Art: Funktion; nach `verzug` Sekunden blitzt der Leuchtring einmal kurz.
      Heute: leer. Im Vertrag bei den drehbaren Elementen eintragen: «Setzt: eingabe.js (C füllt). Ruft: levelfluss.js
      (D: mit der Lichtwelle und nach «Weiter»). Feste Elemente haben das Feld nicht.» `u.startPulse` bleibt, wie es
      ist. Im selben Zug im Vertrag bei `zeigt` schärfen: «Schreibt: eingabe.js (C). Liest: elemente.js (A).»

- [ ] **N7. Freigabe je Element und Verzug der Strahlen** (`src/seite/levelfluss.js`, Objekt `flow`; `feld.js`).
      Zwei Methoden an `flow`:
      - `bedienbar(el)`: Darf `el` jetzt bedient werden? Heute: `return this.state === 'play';` (ohne `el` ebenso).
        Füllt: D (im Zustand `'in'` wahr, sobald das Wachsen von `el` fertig ist; unter der Führung nie vor
        `fuehrung.start()`). Ruft: `eingabeFrei`.
      - `strahlVerzug()`: Sekunden, bis die Strahlen des Bretts wachsen dürfen. Heute: `return 0;`. Füllt: D (im
        Aufbau der Rest bis zu seinem Ende). Ruft: C in `rotateElement`, wenn ein Element schon im Aufbau dreht.

      In `feld.js` wird `eingabeFrei` zu `const eingabeFrei = (el) => flow.bedienbar(el);`. `rotateElement` und
      `weigern` übergeben ihr Element, `pickElement` fragt weiter ohne. Der Kommentar an `eingabeFrei` bleibt und
      nennt `flow.bedienbar`.

- [ ] **N8. `loesungBleibt()` und der Zweig «wieder verdreht»** (`feld.js`, `levelfluss.js`). In `feld.js` neben
      `eingabeFrei`: `const loesungBleibt = () => false;`, exportiert. Art: Prädikat «Bleibt ein gelöstes Level
      gelöst, wenn weitergedreht wird?». Heute: nie. In `updateFlow` bekommt der Zweig «wieder verdreht» die
      Bedingung dazu: `else if (!game.result.solved && flow.solved && !loesungBleibt())`; `levelfluss.js` importiert
      den Namen aus `./brett/feld.js`. Füllt: C (wahr mit `schutz=frei`). Den Zweig selbst besitzt D.

- [ ] **N9. Modul `src/seite/haptik.js`** (neu). Art: `const haptik = { einrasten() {}, treffer() {}, weigerung() {},
      geloest() {} }; export { haptik };`, je Funktion ein Kommentar, wer sie ruft (Einrasten und Weigerung: C;
      Treffer: `updateTargetGoals`, B; gelöst: der Akkord in `levelfluss.js`, D). Heute: alle vier leer, niemand ruft
      sie. In die Ladekette hängen (Test `logic`, Block «Module»): erste Importzeile des Moduls `import './ton.js';`,
      und in `levelfluss.js` kommt als erste Importzeile mit relativem Pfad `import './haptik.js';` vor den Import
      aus `./ton.js`. Kein Capacitor, kein `navigator.vibrate`. Füllt: C (im Browser bleibt es still).

- [ ] **N10. Modul `src/strahlzeit.js`** (neu, ohne THREE, ohne Dokument; Form wie `src/rezeptlage.js`: ein
      `export { … }` am Ende). Inhalt nur die Rechnung des Lichtstosses, damit B (Shader) und D (Zeitplan) dieselben
      Zahlen haben:

      | Name | Rechnung | Quelle |
      |---|---|---|
      | `STOSS` | `{ tempoMin: 40, wegzeitMax: 0.4, bilder: 30 }` | spec.md, Zeitleiste des Lösungsmoments; licht L2 |
      | `stossTempo(laengsterWeg)` | `Math.max(STOSS.tempoMin, laengsterWeg / STOSS.wegzeitMax)`, Einheiten je Sekunde | |
      | `stossLaenge(tempo)` | `tempo / STOSS.bilder`, Länge des Pakets | |
      | `stossAnkunft(weg, tempo)` | `weg / tempo`, Sekunden nach dem Start des Stosses | |
      | `stossDauer(laengsterWeg, tempo)` | `(laengsterWeg + stossLaenge(tempo)) / tempo`, Sekunden bis das Paket den längsten Weg verlassen hat | |

      Dazu `tests/strahlzeit.test.mjs` (Vorbild `tests/rezept.test.mjs`): Tempo 40 bis zu einem Weg von 16, darüber
      Weg durch 0,4; die Ankunft am Ende des längsten Wegs ist nie später als 0,4 s; die Dauer ist die Ankunft plus
      ein Dreissigstel. In `ALLE` von `tests/alle.mjs` die Zeile `strahlzeit: 'strahlzeit.test.mjs',` direkt nach
      `rezept`. Heute: Niemand importiert das Modul. Füllt später: B (zieht Front, Ende und Ausblenden dazu).
      Importiert: D.

- [ ] **N11. `wenigerBewegung()`** (`src/seite/konfiguration.ts`):
      `const wenigerBewegung = () => matchMedia('(prefers-reduced-motion: reduce)').matches;`, im `export` ergänzt.
      Art: Prädikat, bei jedem Aufruf frisch gelesen. Heute: Niemand ruft es (`ui.js` und die Geschichte bleiben, wie
      sie sind). Rufen später: A, C, D.

- [ ] **N12. Kommentare der Stubs auf den abgeglichenen Vertrag bringen** (kein Code):
      - `beamView.atem`: «gilt bis zum nächsten Aufruf oder bis ein Puls ausläuft (dann 1); dämpft nur vor der
        Pulsfront».
      - `beamView.puls`: «tempo > 0 startet, tempo ≤ 0 beendet sofort; endet von selbst, sobald das Paket den längsten
        Weg verlassen hat (stossDauer in src/strahlzeit.js), und stellt dabei den Atem auf 1; kein Rückgabewert».
      - `sprueh`: «Alle Regeln stehen hier, der Aufrufer prüft nichts: nichts unter der Führung
        (fuehrung.fuehrt(game.levelIndex)), nichts mit wenigerBewegung(), nichts ab der lösenden Drehung
        (game.result.solved).»

**Tests des Nachtrags** (wie oben, leichte Läufe über `tools/leise.sh`):
- `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 600 node tests/alle.mjs logic strahlzeit testschnittstelle typecheck`
- Der Bildvergleich von oben (`--gpu --sprache de --nur dorf,welt-1-2`): grün ohne neue Referenzen.
- Derselbe Lauf mit `--nur welt-1-2` und `PRISMA_SCHALTER='probe=1'`: grün (die Adresse stimmt, ein unbekannter
  Schalter ändert nichts).
- `GPU=1 LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 900 node
  tests/spiegel-probe.mjs bilder --welten milky`, einmal ohne und einmal mit `PRISMA_SCHALTER='probe=1'`: läuft durch.
- Der Reviewer wie oben; dazu die Probe `interaction` über `tests/screenshot.mjs` (Aufruf im Kopf von
  `tests/interaction-probe.js`), weil N3 und N7 den Spiegel und die Sperre berühren.

**Abnahme des Nachtrags:** die Tests grün; `git diff --stat` zeigt über die Liste oben hinaus nur
`tools/spielserver.mjs`, `tests/spiegel-probe.mjs`, `tests/alle.mjs`, `tests/strahlzeit.test.mjs`,
`src/strahlzeit.js`, `src/seite/haptik.js`, `src/seite/konfiguration.ts`. Der Bericht nennt je Punkt N1 bis N12, was
gebaut ist und wo er abweicht. `README.md` führt nach, wer zusammenführt (neuer Test, `PRISMA_SCHALTER`).

## Comments

- 22.12.2026 (Fable): Abgleich der Tickets 02 bis 05, daraus der Nachtrag N1 bis N12. N1 bis N3 sind Entscheide der
  Leitung (Schalter für Werkzeuge, Weltwerte, Drehteller). N4 bis N12 legen fest, was zwei Aufträge teilen:
  Signatur von `u.stoss`, `u.fall`, `u.ringblitz`, Freigabe je Element, der Zweig «wieder verdreht», Haptik, die
  Rechnung des Lichtstosses, «weniger Bewegung». Die Punkte 1 bis 6 oben sind gebaut und liegen uncommittet im
  Projektordner.
- 22.12.2026 (Fable): `u.zeigt` ist im Umsetzungsschnitt nur mit «Schweben über dem Kristall» beschrieben. Die Lesart
  hier (C schreibt 0 … 1, A liest) ist meine Auslegung; der Umsetzer von A oder C darf sie im eigenen Ticket schärfen.
- 22.12.2026 (Fable): Der Schritt «MSAA einziehen» aus dem Umsetzungsschnitt entfällt (Entscheid des Nutzers vom
  21.12.2026).
