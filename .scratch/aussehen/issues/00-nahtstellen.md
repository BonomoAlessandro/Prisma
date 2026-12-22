# 00: Nahtstellen von Welle 1 (Übersicht für A, B, C, D und fürs Zusammenführen)

**Spec:** ../spec.md · Umsetzungsschnitt: ../kritik/technik.md (ganz unten) · Tickets: 01 (Vorarbeit mit Nachtrag),
02 (A «Steine»), 03 (B «Licht»), 04 (C «Drehen»), 05 (D «Lösung und Wechsel»)

**Status:** ready-for-human (kein Bauauftrag: Nachschlagewerk; es gilt vor den Einzeltickets, wo sie sich widersprechen)

Stand 22.12.2026, nach dem Abgleich der vier Tickets. Grundsatz: **ein Besitzer je Sache.** Wer eine Sache nicht
besitzt, ruft oder liest sie nur, genau mit der Signatur hier. Fehlt in der eigenen Arbeitskopie ein Stub aus dieser
Liste: nicht nachbauen, sondern melden. Jede Abweichung steht im Bericht des Umsetzers.

## Nahtstellen

«Stand» ist der Stand auf `feature/aussehen`, sobald die Vorarbeit samt Nachtrag (Ticket 01) committet ist; davon
zweigen die vier Arbeitskopien ab.

### Am Modell (`userData`, Vertrag oben in `src/seite/brett/elemente.js`)

| Sache | Besitzer (füllt) | Wer ruft oder liest | Signatur und Regel | Stand |
|---|---|---|---|---|
| `u.stoss` am Kristall | A | B (Treffer, in `updateTargetGoals`), D (Antwort im Lösungsmoment) | `u.stoss(staerke = 1, { ring = true, antwort = false } = {})`. Treffer: `u.stoss(1)`, unter der Führung `u.stoss(1, { ring: false })`. Antwort: `u.stoss(1, { antwort: true })`, immer ohne Ring. A baut nur Bewegung und Sockelring, keine Sperrzeit (die hält B), kein Licht, keinen Ton. «Weniger Bewegung» behandelt A in der Funktion (keine Grössenänderung, der Ring bleibt). Weckstelle «Stoss» | Stub, leer, nimmt beide Argumente hin |
| `u.flash` am Kristall | A (klingt ab, zeichnet) | D und `geschichte.js` setzen es auf 1 | Bleibt das Licht der Antwort: D setzt `u.flash = 1` bei jeder Antwort, im alten wie im neuen Ablauf, und ruft im neuen dazu `u.stoss(1, { antwort: true })`. Regel in `updateTarget` (A): Nach einem Aufruf von `u.stoss` trägt `u.flash` nur noch Licht, bis es abgeklungen ist; die Grösse bestimmt dann allein der Stoss. Ohne Stoss skaliert `u.flash` wie heute | wie heute |
| `u.zeigt` am Kristall | C schreibt (0 … 1, weich), A liest (Farbbögen) | | Zahl. Weckstelle «Zeigt» bei C | steht auf 0 |
| `u.fall` am Kristall | D schreibt (Fall im Aufbau, nur `wechsel=voll`), `updateTarget` addiert es auf die Höhe des Steins | A hält die eine Zeile beim Umbau von `updateTarget` | Zahl ≥ 0, Welteinheiten über der Schwebe; 0: wie heute. Quelle: spec.md, P4a verweist auf animation B4, besserer Vorschlag Punkt 3 | Feld 0, wird schon addiert |
| `u.teller`, `u.pivot`, Strichring | A baut die Knoten, C bewegt sie | | C hebt und senkt `u.teller`, `u.pivot` und den eigenen Strichring gemeinsam um denselben Betrag (`position.y`), sonst nichts. A hängt jedes neue Teil, das auf dem Teller liegt und nicht mitdreht, in `u.teller`, was mitdreht, in `u.pivot`; A setzt die Höhe beider Knoten nur beim Bau. Was in `u.teller` hängt, bekommt in `makeInteractive` den Lichtrand unter dem Zeiger wie der Rest des Modells (ausser additiven Materialien und Linien) | die 45°-Marken des Spiegels hängen in `u.teller` |
| `u.tellerRadius` | A setzt | C liest (Strichring) | Zahl, Radius der Scheibe oben | gesetzt |
| `u.ringblitz` an drehbaren Elementen | C (in `makeInteractive`) | D | `u.ringblitz(verzug = 0)`: Nach `verzug` Sekunden blitzt der Strichring einmal 120 ms auf Stufe 1,8. D ruft `u.ringblitz?.(verzug)`: mit der Lichtwelle (Verzug = Abstand zum Ursprung durch 6,5; `loesung=neu`) und im ersten Bild nach «Weiter» und Neustart (Verzug 0; `wechsel=…`). **Feste Elemente haben das Feld nicht und blitzen nicht:** Rot ist allein «fest» und «nein», die Kristalle antworten schon selbst. Das Einrasten (2,5) löst C selbst aus | Stub, leer |
| `u.startPulse` | C | D (Puls zu Levelbeginn, wie heute) | unverändert; kein Ersatz für `u.ringblitz` | wie heute |

### Am Strahl (`src/seite/brett/strahlen.js`, `src/strahlzeit.js`)

| Sache | Besitzer | Wer ruft oder liest | Signatur und Regel | Stand |
|---|---|---|---|---|
| `beamView.ankunft(rec)` | B | D (T und Ankunft je Kristall) | Zeit auf `beamView.time`; `-Infinity`: war schon da, `Infinity`: kommt nie | echt |
| `beamView.atem(k)` | B | D | Helligkeit vor der Pulsfront mal `k`, ohne laufenden Puls überall. Gilt bis zum nächsten Aufruf **oder bis ein Puls ausläuft: dann stellt B selbst 1** | merkt sich `k` |
| `beamView.puls(start, tempo)` | B | D | `tempo` > 0: Der Stoss beginnt bei Weglänge `start` und läuft mit `tempo`. Er **endet von selbst**, sobald das Paket den längsten Weg verlassen hat (`stossDauer`), und stellt dabei den Atem auf 1. `tempo` ≤ 0: sofort aus. Kein Rückgabewert. `puls` prüft «weniger Bewegung» nicht: D ruft es dann nicht | leer |
| Rechnung des Stosses | B (`src/strahlzeit.js`) | D importiert, rechnet nichts davon selbst | `stossTempo(laengsterWeg)`, `stossLaenge(tempo)`, `stossAnkunft(weg, tempo)`, `stossDauer(laengsterWeg, tempo)`; längster Weg ist `beamView.maxEnd`. **Ein Ort:** `loesungsplan.js` (D) enthält nur, was der Feier gehört (Töne, Funken, Akkord, Tafel) | Modul mit diesen vier Funktionen und Test |
| Worauf D wartet | D | | Auf nichts von B. D zählt ab T auf der Uhr der Feier (`dt`): Atem 250 ms, dann `puls(0, stossTempo(beamView.maxEnd))`, Antwort je Kristall bei 250 ms + `stossAnkunft(r.worldDist, tempo)`. Danach ruft D `atem` und `puls` nur noch beim Abbruch (`puls(0, 0)`, `atem(1)`) und, mit «weniger Bewegung», `atem(1)` bei T+250 | |
| `recomputeBeams(instant, delay)`, `beamView.update(result, instant, delay)` | B | C (`rotateElement`), D (`loadLevel`) | Signaturen bleiben (der Bildvergleich hüllt `update` mit genau drei Argumenten ein). `ROTATE.beamDelay` gehört C; B liest die Verzögerung nur als `delay` | wie heute |
| Einschlag am Kristall | B (eigene kleine Funktion in `updateTargetGoals`, hinter `blitze=neu`) | | Beim echten Wechsel auf «getroffen»: `u.stoss`, `sprueh`. **Die Sperrzeit von 400 ms je Kristall hält allein B** (für Stoss und Funken zusammen). Neben `audio.hit`, ohne Schalter und ohne Sperrzeit: `haptik.treffer()` | Ton wie heute |

### Feier, Wechsel, Sperren (`src/seite/levelfluss.js`, `src/seite/brett/feld.js`)

| Sache | Besitzer | Wer ruft oder liest | Signatur und Regel | Stand |
|---|---|---|---|---|
| `sprueh` | D | B (zehn Funken je Einschlag) | `sprueh(ort, richtung, farbe, anzahl, verzug = 0)`. **Alle Regeln stehen in `sprueh`**, der Aufrufer prüft nichts: nichts unter der Führung, nichts mit «weniger Bewegung», nichts ab der lösenden Drehung (`game.result.solved`; damit hat auch der Einschlag bei T+0 keine Funken). D selbst geht für die Funken der Feier an `celebration.rain` | Stub, leer |
| `eingabeFrei(el)` | C | `rotateElement`, `weigern`, `pickElement` (alle C) | C baut hier die drei Zustände «frei», «antwortet nur», «zu» und den Schutz des Lösungsmoments. Für den Aufbau fragt es `flow.bedienbar(el)` | `(el) => flow.bedienbar(el)` |
| `eingabeStand(el)` | C (`feld.js`, neben `eingabeFrei`) | C (`pickElement` filtert mit `eingabeStand(el) !== 'zu'`) | Liefert `'frei'`, `'nur'` («antwortet nur»: Druckzustand, keine Drehung) oder `'zu'`. Fällt ohne Schalter auf `flow.bedienbar` zurück. D ruft es nicht | von C gebaut (Review 22.12.) |
| `flow.bedienbar(el)` | D | C (über `eingabeFrei`) | wahr im Zustand `'play'`; im Zustand `'in'`, sobald das Wachsen von `el` fertig ist; unter der Führung nie vor `fuehrung.start()`. **Ohne `el`:** wahr, sobald irgendein Element bedienbar ist (so fragt `pickElement` am Anfang); `pickElement` (C) lässt danach nur Kandidaten zu, für die `eingabeFrei(el)` gilt. «Wachsen begonnen» (für «antwortet nur») liest C an der Grösse des Modells, ohne neues Feld | `state === 'play'` |
| `flow.strahlVerzug()` | D | C (`rotateElement`) | Sekunden, bis die Strahlen des Bretts wachsen dürfen (0 im Zustand `'play'`). Dreht ein Element schon im Aufbau, ruft C wie `loadLevel`: `beamView.reset(); recomputeBeams(false, flow.strahlVerzug())`, statt mit `ROTATE.beamDelay` | gibt 0 |
| Zweig «wieder verdreht» in `updateFlow` | D (der Zweig), C (die Bedingung) | | D behält `&& !loesungBleibt()` in der Abfrage. `loesungBleibt()` steht in `feld.js` neben `eingabeFrei` und gehört C: wahr mit `schutz=frei`. **C ändert `levelfluss.js` nicht** | Abfrage steht, `loesungBleibt()` gibt `false` |
| «Die Tafel dieses Bretts steht» | D | C (Ende der Drehsperre) | `flow.solved && celebration.panelShown`. D hält: `panelShown` wird im selben Bild falsch, in dem `flow.solved` wahr wird, und wahr im ersten Bild der Tafel (`geschichte.js` setzt es im Dorf von aussen). Die Sperre von C ist damit ein Ausdruck ohne eigenen Speicher: `game.result.solved && !(flow.solved && celebration.panelShown)` | wie heute |
| Haptik | C (`src/seite/haptik.js`) | C (`einrasten`, `weigerung`), B (`treffer`), D (`geloest`, beim Akkord, in beiden Abläufen) | `haptik.einrasten()`, `haptik.treffer()`, `haptik.weigerung()`, `haptik.geloest()`. **Aufrufer rufen ohne eigene Bedingung** an der Stelle des zugehörigen Tons; ob etwas geschieht (App, Schalter von C, Ton an), entscheidet das Modul. Im Browser tut es nichts | Modul mit vier leeren Funktionen |

### Quer durch

| Sache | Besitzer | Wer ruft oder liest | Regel | Stand |
|---|---|---|---|---|
| Weltwerte (`weltwerte` in `brett.js`) | Vorarbeit (Form), Werte: A, B, D | A (`uWeltBoden`, `uWeltHorizont`, `uWeltZenit`, `uWeltAnteil`), B (`uWeltHell`), D (`uWeltHell` für den Saum der Funken, `uWeltAll`) | Das Objekt `{ value }` selbst einsetzen. In `WELT_SAETZE` setzt A je Himmel die Zeile der drei Farben und des Anteils, B nur `hell`, D nur `all`. Die Farben sind Licht, das dazukommt; Anteil 0 heisst: der heutige Raum. Lücken von W34 (Ticket 02): fehlt eine einzelne Farbe, ist sie Schwarz (nichts dazu); fehlt ein Himmel ganz (Dorf, Eishöhle), Anteil 0 | alle neutral (0) |
| «Unter der Führung» | | A nie, B (`ring: false`), C (Einrasten halb, Weigerung stumm), D (`sprueh`, Freigabe) | Überall `fuehrung.fuehrt(game.levelIndex)`: wahr, solange das gezeigte Brett eine geführte Übung ist, auch nach der lösenden Drehung. **Nie `fuehrung.aktiv()`:** Das wird in `fuehrung.gedreht` der lösenden Drehung falsch (`beenden`), also vor dem Treffer | wie heute |
| «Weniger Bewegung» | je Funktion ihr Besitzer | | Eine Abfrage: `wenigerBewegung()` aus `konfiguration.ts`. A in `u.stoss`, C für Feder und Weigerung, D in `sprueh`, im Zeitplan der Lösung (kein `puls`) und im Wechsel. B fragt nicht | Helfer vorhanden |
| Weckstellen (`sceneLoop.weckstelle(name, pruef)`) | jedes Modul seine | | Je Name einmal eintragen. Namen: A «Stoss»; B «Lichtstoss»; C «Druck», «Einrasten», «Zeigt»; D «Lösung», «Wechsel» (nur, was über die bestehenden Abfragen hinaus weckt). `szene.js` fasst niemand an | Register leer |
| Vorwärmen | A `vorwaermElemente`; C `makeInteractive` und `u.warmup`; D `warmupShaders`; B die drei Strahl-Materialien | | Jeder wärmt seine neuen Flächen selbst vor; `schleife.js` ändert nur A | wie heute |
| Ladekette der Module | | C, wer sonst ein Modul unter `src/seite/` anlegt | Der Node-Test `logic` (Block «Module») verlangt: Jedes Modul unter `src/seite/` steht in der Kette der ersten Importe. Ein neues kommt zwischen zwei Dateien desselben Besitzers (C: zwischen `eingabe.js` und `ton.js`). Module ohne THREE und ohne DOM liegen direkt unter `src/` und stehen nicht in der Kette. **Jedes Modul unter `src/seite/` muss im Build Code hinterlassen:** Ein Modul, das noch niemand ruft, entfernt Vite, und `logic` wird rot («fehlt in der Source-Map»); dann hilft ein Eintrag in `alsGlobal` (so bei `haptik.js`) | `haptik.js` hängt zwischen `ton.js` und `levelfluss.js` |
| Neue Module und Tests (Namen fest) | B: `src/strahlzeit.js`, `tests/strahlzeit.test.mjs`. C: `src/drehkurve.js`, `tests/drehkurve.test.mjs`. D: `src/wechselplan.js`, `src/loesungsplan.js`, je mit `tests/<name>.test.mjs` | | Schlüssel in `ALLE` von `tests/alle.mjs` gleich dem Modulnamen | `strahlzeit` eingetragen |
| Schalter in Werkzeugen | Vorarbeit | alle | Umgebungsvariable `PRISMA_SCHALTER` (wie `steine=1a&saum=farbig`); `seite()` in `tools/spielserver.mjs` hängt sie an jede Adresse. Kein Auftrag baut einen eigenen Weg; `QUERY` von `tests/screenshot.mjs` bleibt daneben gültig. Die Seite liest je Namen den ersten Treffer: Setzt ein Werkzeug einen Parameter schon selbst (`sky`, `spiegel`, `t`), überschreibt die Variable ihn nicht. `tests/offline.mjs` kennt sie nicht | vorhanden |
| Aufnahmewerkzeuge (`.scratch/aussehen/uebergabe/werkzeug/`, nicht in Git, nur im Projektordner) | niemand | alle | Kein Auftrag ändert `film.mjs`, `spiel.mjs`, `nah.mjs`, `blatt.mjs`, `boegen.mjs`. Neue Szenen in einer **neuen** Datei mit dem Namen des Auftrags vorn (`steine-…`, `licht-…`, `drehen-…`, `loesung-…`), die `spiel.mjs` importiert; Aufnahme mit `WT=<pfad>` und `PRISMA_SCHALTER` | |

## Schalter in der Adresse

Muster für alle: `?name=wert`, klein, ohne Umlaut, einmal beim Laden gelesen. Ohne Schalter und bei unbekanntem Wert
gilt «alt». Ein-Aus-Schalter haben den Wert `neu`. Bei einer Wahl ist der Wert der Name der Variante. Listen trennt
ein Komma. Je Auftrag gibt es höchstens einen **Sammelschalter**: sein Name mit dem Wert `neu` schaltet alles ein, je
in der empfohlenen Variante; ein einzelner Schalter daneben geht vor. Katalog-Varianten (`laterne`, `kugel`,
`glitzern`, `steinwelle`, `ursprung`) schaltet kein Sammelschalter.

| Schalter | Werte | Auftrag | Gelesen in | Wirkung |
|---|---|---|---|---|
| `steine` | Liste aus `masse`, `schiene`, `deckel`, `linse`, `blocker`, `kristall` (Kürzel `1a`); `mischung`, `faecher`, `spiegelung` (Kürzel `2b`); `fase`, `glas`, `prisma`, `welt`, `pfeil`, `schauglas` (Kürzel `1b`); Varianten `laterne`, `kugel`; Sammelkürzel `neu` = `1a,2b,1b` | A | `elemente.js` | Teile der Spielsteine einzeln |
| `glitzern` | `stern` (`facetten` erst mit der zweiten Stufe des Kristalls) | A | `elemente.js` | Sternblitz der Kristalle in Ruhe |
| `saum` | `farbig`, `boden` | B | `strahlen.js` | farbiger Anteil im Saum; dazu getönter Bodenschein |
| `komet` | `neu` | B | `strahlen.js` | Komet an der Front |
| `blitze` | `neu` | B | `strahlen.js` | Blitze mit 12 Prozent Weiss, Stern tritt zurück, Einschlag (`u.stoss`, `sprueh`) |
| `abfluss` | `neu` | B | `strahlen.js` | altes Licht fliesst ab |
| `licht` | `neu` | B | `strahlen.js` | Sammelschalter: alle vier, Saum auf `boden` |
| `drehen` | `0`, `3`, `5`; `neu` | C | Modul von C | neue Drehung, die Zahl ist das Überschwingen in Grad; `neu` ist der Sammelschalter: `drehen=5&weigern=ruetteln&schutz=frei` |
| `drehteile` | Liste aus `druck`, `feder`, `einrasten`, `fuellring`, `heben`, `ton`, `haptik` | C | Modul von C | nur mit `drehen`: zeigt nur diese Teile |
| `weigern` | `wackeln`, `ruetteln` | C | Modul von C | neue Weigerung |
| `schutz` | `frei`, `zu` | C | Modul von C | Schutz des Lösungsmoments; was nach der Tafel gilt |
| `wechsel` | `rollen`, `voll` | D | `levelfluss.js` | neuer Levelwechsel; `voll` mit Stauchen, Strecken und Fall |
| `loesung` | `neu` | D | `levelfluss.js` | Zeitleiste des Lösungsmoments |
| `steinwelle` | `gravur`, `adern`, `kreis` | D | `brett.js` | Katalog der Welle des Steinbretts |
| `ursprung` | `kristall` | D | `levelfluss.js` | Welle entspringt am letzten Kristall |

Ohne eigenen Schalter: `u.stoss`, das Lesen von `u.zeigt`, `beamView.atem` und `puls`, `u.ringblitz`, `sprueh`. Sie
wirken, sobald ein Aufrufer sie hinter seinem Schalter ruft. Die Haptik hängt am Schalter von C (`drehteile`).

Alles zusammen, für den zusammengeführten Stand:
`PRISMA_SCHALTER='steine=neu&licht=neu&drehen=neu&wechsel=voll&loesung=neu'` bzw. dieselbe Zeichenkette hinter `?`.
Bereits vergebene Namen der Seite (nicht neu belegen): `sky`, `t`, `spiegel`, `ruhetakt`, `ruhepunkte`, `takt`,
`diag`, `wagen`, `alles`, `sprache`, `perf`, `nointro`, `noadapt`, `ohnevorbereitung`, `ohnestrahl`, `ohneleuchten`.

## Geteilte Dateien und die Regel fürs Zusammenführen

Sonst gilt der Dateibesitz der Tickets. Wer zusammenführt, prüft diese Stellen von Hand.

| Datei, Stelle | Wer ändert was | Regel |
|---|---|---|
| `src/seite/brett/brett.js`, `WELT_SAETZE` | A die Zeile mit `boden`, `horizont`, `zenit`, `anteil`; B die Zeile `hell`; D die Zeile `all`, je Himmel | Je Zeile gilt die Fassung ihres Besitzers (der Kommentar am Zeilenende nennt ihn). Niemand ändert `weltSatz`, `weltwerte`, `weltwerteFolgen` |
| `src/seite/brett/brett.js`, Bretter | D: `stoneBoard`; für `ursprung=kristall` auch `shockUniforms` und in `mossBoard` und `clayBoard` die Stellen mit dem Abstand zur Brettmitte | Nur D. Ohne Schalter bitgleich |
| `src/seite/brett/feld.js` | B: `recomputeBeams`, `updateTargetGoals`. C: `eingabeFrei`, `loesungBleibt`, `ROTATE` bis `animateWeigern`. D: `buildElements`, `levelPrep`, `prepareLevel`, `dropPreparedLevel`, `loadLevel` | Je Funktion ihr Besitzer. Importe, `export` und `alsGlobal`: die Vereinigung aller Seiten |
| `src/seite/aufloesung.js`, `renderReflection` | A: Leuchtkörper dämpfen und zurücksetzen. B: Uniforms des Strahls sichern, neutral setzen, zurücksetzen | Beide Änderungen nehmen; Reihenfolge: erst sichern (A und B), dann zeichnen, dann alles zurück |
| `src/seite/brett/elemente.js` | A ganz. Der Vertrag oben kommt aus der Vorarbeit | Ändert A ein Feld des Vertrags, steht es im Bericht; B, C und D ändern die Datei nie |
| `src/seite/levelfluss.js` | D ganz (auch der Zweig «wieder verdreht») | C ändert hier nichts mehr |
| `src/strahlzeit.js` | B (zieht Front, Ende und Ausblenden dazu); D importiert nur | Die vier Funktionen des Stosses behalten Namen und Bedeutung |
| `src/seite/haptik.js` | C; B und D rufen nur | |
| `tests/alle.mjs`, `ALLE` | C eine Zeile `drehkurve` **direkt nach `rezept`**; D zwei Zeilen **am Ende nach `app`**; B keine (`strahlzeit` kommt aus der Vorarbeit) | Alle Zeilen behalten |
| `tests/logic.test.mjs`, Block «Schnittstellen für Welle 1» | B nimmt den Test «Strahl: ankunft …» nach `tests/strahlzeit.test.mjs` mit, wenn die Funktionen umziehen | Sonst ändert niemand den Block |
| `README.md`, `package.json`, `package-lock.json`, `android/`, `index.html`, `src/stil/oberflaeche.css`, `tests/app.test.mjs` | nur C | |
| `tools/spielserver.mjs`, `src/seite/szene.js`, `src/seite/konfiguration.ts`, `tests/bildvergleich/` | niemand | Referenzen schreibt, wer zusammenführt, und erst, wenn eine Variante Standard wird |

## Reihenfolge beim Zusammenführen

1. **Vorarbeit mit Nachtrag** (Ticket 01), geprüft und auf `feature/aussehen` committet. Erst danach die vier
   Arbeitskopien abzweigen.
2. **A «Steine»**, 3. **B «Licht»**, 4. **C «Drehen»**, 5. **D «Lösung und Wechsel»**. B und C dürfen tauschen.
3. Nach jedem Schritt auf dem zusammengeführten Stand: die geteilten Stellen oben von Hand, die gezielten Tests der
   beteiligten Tickets, der Bildvergleich **ohne Schalter grün ohne neue Referenzen** (Alt bleibt Standard; der Satz
   «Referenzen neu schreiben» im Umsetzungsschnitt gilt erst für das, was der Nutzer gewählt hat).
4. Nach B: `BEAM_EVEN`, Saum und Blitze an den neuen Materialien von A nachprüfen; der Blitz am Prisma rückt an die
   Eintrittsfläche, sobald der Fächer steht (Ticket 03, offene Frage 9).
5. Nach D: den ganzen Lösungsmoment einmal am Film gegen die Zeitleiste; dann die Vorschau P4b.

### Was erst nach dem Zusammenführen sichtbar wird

| Was | Braucht |
|---|---|
| Federung und Sockelring beim Treffer | A und B (`blitze=neu`) |
| Zehn Funken beim Treffer; dunkler Saum der Funken auf Sand | B und D |
| Farbbögen heller beim Schweben über dem Kristall | A und C |
| Heben und Senken mit den neuen Teilen (Fase, Pfeil) | A und C |
| Einatmen, Lichtpaket, Antwort des Kristalls, Drehsperre, Ringblitz mit der Welle | A, B, C und D |
| Frühe Freigabe je Element, Drehen im Aufbau, Blitz aller Strichringe nach «Weiter» | C und D |
| Haptik «Treffer» und «gelöst» | B bzw. D und C, nur in der App |
| Schon in einer Arbeitskopie allein | Fall der Kristalle (D), «weiterdrehen mit stehendem Weiter» (C), Levelwechsel ohne frühe Freigabe (D), Katalog des Steinbretts (D) |

## Nicht in Welle 1

- Rückfahrt der Kamera beim Abschluss einer Welt, grosse Tafel, Glasleiste «Gelöst»: P6, Welle 2. D verschiebt nur den
  Zeitpunkt der heutigen Tafel.
- Töne für Abbau und Aufbau im Levelwechsel: P8.
- Weicher Bodenschatten auf den Sandbrettern und acht statt sechs Striche am Strichring (Ticket 02, offene Frage 11):
  zurückgestellt, bis `masse` und `fase` auf Sand gezeigt sind.
- Zweite Stufe des Kristalls: nur auf Zuruf des Nutzers (Ticket 02).
- Ein Probe-Schalter für Puls und Einatmen ohne D; ein Ringblitz fester Elemente; ein Schalter «Vibration» im Menü.
- Neues Bild für «falsches Licht am Kristall»: Besitzer ist A; in Welle 1 bleibt der heutige Zustand, lesbar am neuen
  Stein und mit Nahaufnahme belegt. B löst dabei weder Stoss noch Funken aus.

## Offen

- **Haptik am Gerät:** Auf diesem Rechner fehlt die Bauumgebung für Android. Bis der Nutzer sie eingerichtet hat, ist
  die Haptik ungeprüft und der letzte, abtrennbare Teil von C. In der App gibt es keine Adresse: Für den Test braucht
  es dann einen Bau mit fest gesetzten Schaltern (`vite.config.mjs` gehört keinem Auftrag; macht, wer zusammenführt).
- **Drehen im Aufbau** (`flow.strahlVerzug`) lässt sich in keiner Arbeitskopie allein zeigen; die Regel oben ist eine
  Vorgabe und wird nach dem Zusammenführen von C und D am Film geprüft.
- **Licht der Antwort:** `u.flash` bleibt mit den heutigen Werten. Ob es im neuen Ablauf zu hell ist, zeigt die
  Vorschau von P4b; ändern würde es A.

## Comments

- 22.12.2026 (Fable): Abgleich der Tickets 02 bis 05 gegen den Code der Vorarbeit. Selbst entschieden, wo die Quellen
  nichts hergeben: Sperrzeit des Einschlags bei B; alle Regeln der Funken in `sprueh`; der Puls endet von selbst; feste
  Elemente ohne Ringblitz; Sammelschalter `steine=neu` und `drehen=neu`; `komet` und `abfluss` mit dem Wert `neu`
  statt `an`; die Variante «Ursprung» gehört ganz D; einzelne Lücke in W34 heisst Schwarz statt Anteil 0 (sonst
  bliebe der Vulkan, der zuerst gezeigt werden soll, ohne Wirkung).
- 22.12.2026 (Fable, Leitung): Die Entscheide des Abgleichs gelten, auch die Lücke in W34. Der Nachtrag N1 bis N12
  ist gebaut. Aus dem Bericht des Umsetzers nachgetragen: `flow.bedienbar()` ohne Element, Module müssen im Build Code
  hinterlassen, die Variable überschreibt keine Parameter eines Werkzeugs, Lichtrand der Teile im Teller. `README.md`
  ist mit der Vorarbeit nachgeführt (`PRISMA_SCHALTER`, `strahlzeit`, `haptik.js`).
