# 05: Auftrag D «Lösung und Wechsel» (P4a Levelwechsel, P4b Lösungsmoment)

**Spec:** ../spec.md (Zeitleiste des Lösungsmoments, Pakete P4a und P4b, Leitplanken, «Was fest bleibt») ·
Umsetzungsschnitt: ../kritik/technik.md (ganz unten, «AUFTRAG D», dazu die Korrekturen «P4 (muss)» und «P4 (sollte)») ·
Befunde: ../gutachten/animation.md (B2, B4, U-E1, U-E2, U-E3), ../gutachten/licht.md (L2)

**Status:** ready-for-agent

**Blocked by:** 01 (mit dem Nachtrag vom 22.12.2026)

**Nahtstellen zu A, B und C:** `00-nahtstellen.md` (gilt vor diesem Ticket, wo beide sich widersprechen)

**Zusammenführen:** zuletzt, nach 02 (A «Steine»), 03 (B «Licht») und 04 (C «Drehen»). D ruft `u.stoss` aus A,
`puls`, `atem` und `ankunft` aus B, `u.ringblitz` und `haptik.geloest` aus C und nutzt die Sperre aus C. Gebaut wird
gleichzeitig mit A, B und C, gegen die Stubs der Vorarbeit (Abschnitt «Gegen welche Stubs D baut»).

## Worum es geht

«Lösung» ist der einzige Höhepunkt des Spiels (spec.md, Rangordnung der Effekte). Heute trägt ihn die Lichtwelle
allein: Das Licht selbst feiert nicht, die Funken sind bunter Staub über dem Brett, in den zwei letzten Welten läuft nur
ein grauer Ring. Und zwischen zwei Rätseln antwortet das Brett nach «Weiter» erst nach rund 0,45 s und nimmt 1,84 s lang
keine Eingabe an.

D baut zwei Stufen, **einzeln vorzeigbar und einzeln schaltbar**:

1. **P4a Levelwechsel:** kürzer, antwortet im ersten Bild, die Elemente kommen in Rollen.
2. **P4b Lösungsmoment:** die Zeitleiste aus spec.md (Einatmen, Lichtstoss, Antwort der Kristalle, Akkord, Welle, Tafel),
   Funken aus den Kristallen, ein kleiner Katalog für die Welle des Steinbretts, als Variante der Ursprung der Welle am
   letzten Kristall.

Alt bleibt Standard: Ohne Schalter in der Adresse verhält sich das Spiel genau wie heute.

## Was D besitzt und was nicht

Zeilen gelten für den Stand 9770058 (vor der Vorarbeit, sie verschiebt sie); Funktionsnamen zählen, jede Stelle vor
dem Ändern selbst lesen.

**D besitzt:**
- `src/seite/levelfluss.js` ganz: `CELEBRATE`, `createSparkRain` (Funkenregen mit `rain.sprueh`), `createShockShell`,
  `celebration`, `sprueh`, `FLOW`, `waveDelay`, `waveLength`, `changeLevel`, `restartLevel`, `enterLevel`,
  `warmupShaders`, `updateFlow`.
- In `src/seite/brett/brett.js` nur `stoneBoard` (Zeilen 309 bis 397; die Angabe «313 bis 440» im Umsetzungsschnitt
  reicht in das Wasser des Gezeitenbeckens hinein, das gehört nicht dazu).
- In `src/seite/brett/feld.js` nur `buildElements`, `levelPrep`, `prepareLevel`, `dropPreparedLevel`, `loadLevel`.
- Neu: zwei Module ohne THREE samt Node-Test (Vorbild `src/rezeptlage.js`): `src/wechselplan.js` mit
  `tests/wechselplan.test.mjs` und `src/loesungsplan.js` mit `tests/loesungsplan.test.mjs`. In `ALLE` von
  `tests/alle.mjs` zwei Zeilen **am Ende, nach `app`** (C trägt nach `rezept` ein, so stossen die Zeilen nicht
  zusammen).

**Zwei Stellen ausserhalb von `stoneBoard`, die D in `brett.js` besitzt** (beim Zusammenführen von Hand prüfen):
- Weltwerte: in `WELT_SAETZE` je Himmel die eine Zeile `all` (Abschnitt «Steinbrett»). Den Weltwert `uWeltAll` selbst
  bringt der Nachtrag der Vorarbeit mit; `weltSatz`, `weltwerte` und `weltwerteFolgen` ändert niemand. Die Zeile der
  Farben gehört A, die Zeile `hell` B.
- Nur für die Variante «Ursprung am letzten Kristall»: `shockUniforms` und die Stellen der Brett-Shader von Bergwald
  (`mossBoard`) und Wüste (`clayBoard`), die mit dem Abstand zur Brettmitte rechnen. **Der Besitz dafür ist erteilt**
  (22.12.2026; kein anderer Auftrag fasst diese Stellen an). Es bleibt ein Eingriff ins Feste und steht darum zuletzt
  und einzeln streichbar.

**D fasst nicht an:** `elemente.js` (A), `strahlen.js`, `aufloesung.js` und `src/strahlzeit.js` (B; D importiert die
Rechnung des Stosses nur), `eingabe.js`, `ton.js`, `haptik.js` (C) und in `feld.js` alles ab `recomputeBeams` samt
`eingabeFrei` und `loesungBleibt` (B, C), `szene.js`, `schleife.js`, `kamera.js`, `oberflaeche/ui.js`, `src/stil/`,
`index.html`, `tools/spielserver.mjs`, `geschichte/geschichte.js` (lesend geprüft: `sinkTo`, `sunk`, `holdEnter`
bleiben, wie sie sind).

**Was andere von D lesen und darum Namen und Bedeutung behält:**
- `celebration.active` (wahr ab Beginn des Lösungsmoments bis zu seinem Ende), `celebration.panelShown` (wahr ab dem
  ersten Bild der Tafel; `geschichte.js` setzt es in `dorfEnde` von aussen auf wahr, damit keine Tafel mehr kommt).
  **Zusage an C:** `panelShown` wird im selben Bild falsch, in dem `flow.solved` wahr wird (heute in
  `celebration.start`); «die Tafel dieses Bretts steht» ist damit `flow.solved && celebration.panelShown`, und daran
  endet die Drehsperre von C. Weiter:
  `celebration.rain.alive`, `celebration.rain.points`, `celebration.rain.burst(farben)` (das Finale ruft es),
  `celebration.cancel()`.
- `CELEBRATE.shockSpeed`, `.shockWidth`, `.shockReach` (`geschichte.js`, `brett.js` `clayBoard`).
- `flow.state`, `flow.solved`, `flow.solveStats`, `flow.record`, `flow.next`; `flow.state` wird wie heute erst `'play'`,
  wenn alles steht (daran hängen `fuehrung.start`, `ui.advance`, `rezept`, die ruhigen Stellen in `szene.js`).
- `flow.bedienbar(el)` und `flow.strahlVerzug()` (Stubs aus dem Nachtrag der Vorarbeit, **D füllt beide**; C ruft sie
  über `eingabeFrei(el)` und in `rotateElement`).
- In `updateFlow` der Zweig «wieder verdreht»: Er gehört D, seine Bedingung behält `&& !loesungBleibt()` (Nachtrag;
  das Prädikat steht in `feld.js` und gehört C).
- `window.__prisma.celebrating()` und `solvedPanel()` (Proben).

## Gegen welche Stubs D baut

| Schnittstelle der Vorarbeit | In der Arbeitskopie von D | Nach dem Zusammenführen |
|---|---|---|
| `beamView.ankunft(rec)` | echter Wert: T und die Ankunft je Kristall lassen sich rechnen | unverändert |
| `beamView.atem(k)` | merkt sich `k`, die Strahlen bleiben hell | B: Strahlen sinken auf 70 Prozent |
| `beamView.puls(start, tempo)` | tut nichts: kein Lichtpaket im Bild | B: das Paket läuft den Weg entlang, endet von selbst und stellt den Atem auf 1 |
| `stossTempo`, `stossLaenge`, `stossAnkunft`, `stossDauer` aus `src/strahlzeit.js` | echte Werte (Nachtrag der Vorarbeit) | unverändert; B darf die Werte nachziehen, nicht die Namen |
| `u.stoss(staerke = 1, { ring, antwort })` am Kristall | leer: der Kristall bewegt sich bei der Antwort nicht, `u.flash` lässt ihn wie heute aufleuchten und wachsen | A: Stauchen, Strecken, Ausfedern; `u.flash` trägt dann nur noch Licht |
| `u.fall` am Kristall | Zahl, `updateTarget` zählt sie schon zur Höhe: der Fall ist in der Arbeitskopie zu sehen | unverändert (A behält die Zeile) |
| `sprueh(ort, richtung, farbe, anzahl, verzug)` | **D füllt sie** | B ruft sie für die zehn Funken des Treffers |
| Weltwerte `uWeltHell`, `uWeltAll` | `uWeltHell` 0 in jeder Welt: der dunkle Saum der Funken ist unsichtbar. `uWeltAll` 0, bis D die Zeile `all` setzt | B setzt `hell`: Saum auf Sand |
| `sceneLoop.weckstelle(name, pruef)` | vorhanden; D trägt «Lösung» und «Wechsel» ein, soweit nötig | unverändert |
| `eingabeFrei(el)` in `feld.js` | fragt `flow.bedienbar(el)`: Die frühe Freigabe je Element wirkt schon. Tippen in der Feier dreht weg und bricht ab | C: Schutz des Lösungsmoments, Antwort auf zu frühe Tipps |
| `loesungBleibt()` in `feld.js` | `false`: «wieder verdreht» wie heute | C: `true` mit `?schutz=frei` |
| `u.ringblitz(verzug = 0)` an drehbaren Elementen (`eingabe.js`) | leer: kein Blitz | C: der Strichring blitzt 120 ms auf Stufe 1,8 |
| `u.startPulse(verzug)` (`eingabe.js`) | der heutige Puls zu Levelbeginn (1,1 s, nur drehbare Elemente); D ruft ihn wie heute | unverändert |
| `haptik.geloest()` (`src/seite/haptik.js`) | leer | C: in der App ein Signal, im Browser nichts |
| `wenigerBewegung()` (`konfiguration.ts`) | echter Wert | unverändert |

**In der Arbeitskopie von D zu sehen und vorzeigbar:** der ganze Levelwechsel samt früher Freigabe und Fall der
Kristalle, im Lösungsmoment der Takt (Töne, Funken aus den Kristallen, Bloom, Welle, Zeitpunkt der Tafel), der Katalog
des Steinbretts, die Variante des Ursprungs. **Erst auf dem zusammengeführten Stand:** Einatmen der Strahlen,
Lichtpaket, Bewegung des Kristalls, Saum der Funken, Drehsperre, Antwort auf zu frühe Tipps, Drehen im Aufbau mit
richtig wachsenden Strahlen, Ringblitz in 120 ms, Haptik. Die Vorschau von P4b für den Nutzer entsteht darum erst nach
dem Zusammenführen.

**Anschlüsse an A, B und C** (abgeglichen am 22.12.2026; dieselben Namen stehen in den Tickets 02 bis 04 und in
`00-nahtstellen.md`. Jeder Aufruf steht schon im Code von D und trifft in der Arbeitskopie den Stub: **Beim
Zusammenführen wird nichts von Hand verdrahtet.**)

| An | Anschluss |
|---|---|
| A | **Antwort des Kristalls:** D ruft `u.stoss(1, { antwort: true })` (Stauchen, Strecken, Ausfedern, immer ohne Ring; «weniger Bewegung» behandelt A selbst) und setzt dazu **weiter `u.flash = 1`**, im alten wie im neuen Ablauf: `u.flash` ist das Licht der Antwort. Nach einem Aufruf von `u.stoss` lässt A `u.flash` nur noch leuchten, die Grösse bestimmt der Stoss. |
| A | **Fall der Kristalle** (P4a, Stufe `voll`): D schreibt `u.fall` (Welteinheiten über der Schwebe, zuletzt genau 0); `updateTarget` zählt es seit dem Nachtrag zur Höhe des Steins. Das Feld gibt es nur am Kristall. |
| B | **Einatmen und Stoss:** `atem(k)` dämpft nur vor der Pulsfront, dahinter stehen die Strahlen auf 100 Prozent; Puls und Einatmen sind in der Spiegelung aus; `atem` und `puls` haben keinen eigenen Schalter. `puls(start, tempo)` **endet von selbst**, sobald das Paket den längsten Weg verlassen hat (`stossDauer`), und stellt dabei den Atem auf 1. D wartet auf nichts von B und zählt allein auf der Uhr der Feier; nach dem Start ruft D weder `atem` noch `puls`, ausser beim Abbruch (`puls(0, 0)`, `atem(1)`). Kein Rückgabewert. |
| B | **Eine Rechnung:** Tempo, Paketlänge, Ankunft und Dauer des Stosses stehen nur in `src/strahlzeit.js` (`stossTempo`, `stossLaenge`, `stossAnkunft`, `stossDauer`; aus dem Nachtrag, B besitzt das Modul). D importiert sie in `loesungsplan.js` und rechnet sie nicht nach. `loesungsplan.js` enthält nur, was der Feier gehört: Töne, Funken, Akkord, Tafel. |
| B | **«Weniger Bewegung»:** `puls` prüft die Einstellung nicht. D ruft `puls` dann nicht und stellt bei T+250 selbst `atem(1)`. |
| B | **Funken des Treffers:** B ruft `sprueh` bei jedem Einschlag ohne eigene Prüfung. Alle Regeln stehen in `sprueh` (unten). |
| B, C | **Sperrzeit und Haptik des Treffers** gehen D nichts an: Die 400 ms hält B, `haptik.treffer()` ruft B. |
| C | **Freigabe:** `eingabeFrei(el)` (C) fragt `flow.bedienbar(el)`; D füllt nur diese Methode. Dreht ein Element schon im Aufbau, ruft C `beamView.reset(); recomputeBeams(false, flow.strahlVerzug())`: `flow.strahlVerzug()` liefert im Zustand `'in'` die Sekunden bis zum Ende des Aufbaus (denselben Wert, den `loadLevel` als `beamDelay` bekam, minus die verstrichene Zeit), sonst 0. |
| C | **Ende der Sperre:** C liest `flow.solved && celebration.panelShown` (Zusage oben). |
| C | **«Wieder verdreht»:** Der Zweig bleibt bei D, klein und an einer Stelle, mit `&& !loesungBleibt()` in der Bedingung. C ändert `levelfluss.js` nicht. |
| C | **Ringblitz:** D ruft `u.ringblitz?.(verzug)` an jedem Element des Bretts: mit der Lichtwelle (`?loesung=neu`, Verzug = Abstand zum Ursprung durch 6,5) und im ersten Bild nach «Weiter» und Neustart (`?wechsel=…`, Verzug 0). Feste Elemente haben das Feld nicht und blitzen nicht. `u.startPulse?.(verzug)` zum Levelbeginn bleibt, wie es ist. |
| C | **Haptik «gelöst»:** D ruft `haptik.geloest()` an der Stelle von `audio.chord`, im alten wie im neuen Ablauf, ohne eigene Bedingung (das Modul entscheidet: App, Schalter von C, Ton an). |

## Schalter in der Adresse

Gelesen wie `?spiegel=alle` (`konfiguration.ts`) und `?ruhetakt` (`leistung.js`): einmal beim Laden über
`new URLSearchParams(location.search)`, als Konstante oben in `levelfluss.js` (für das Steinbrett in `brett.js`). Ohne
Schalter und mit unbekanntem Wert gilt alt. Die Namen sind mit den anderen Aufträgen abgeglichen (alle Schalter von
Welle 1: `00-nahtstellen.md`); sie fallen beim Aufräumen wieder weg. D hat keinen Sammelschalter: Die zwei Stufen
`wechsel` und `loesung` sind die Schalter.

| Schalter | Werte | Wirkung |
|---|---|---|
| `?wechsel=` | `rollen` | P4a: neue Zeiten, Abbau ab dem ersten Bild, Rollen, Freigabe je Element |
| | `voll` | wie `rollen`, dazu Stauchen und Strecken im Wachsen und der Fall der Kristalle |
| `?loesung=` | `neu` | P4b: die Zeitleiste samt Funken aus den Kristallen und neuem Bloom-Stoss |
| `?steinwelle=` | `gravur`, `adern`, `kreis` | Katalog der Welle des Steinbretts (nur Planeten und Sterne) |
| `?ursprung=` | `kristall` | die Welle entspringt am letzten Kristall statt in der Brettmitte |

Die Schalter sind unabhängig: `?steinwelle=` und `?ursprung=` wirken auch mit dem alten Ablauf, damit der Nutzer jede
Frage einzeln vergleichen kann. Beispiel für das Poco: `…/?wechsel=voll&loesung=neu&steinwelle=adern`.

**Proben und Filme** bekommen die Schalter über die Umgebungsvariable `PRISMA_SCHALTER` (etwa
`PRISMA_SCHALTER='loesung=neu&wechsel=voll'`): `seite()` in `tools/spielserver.mjs` hängt sie an jede Adresse. Das
bringt der Nachtrag der Vorarbeit mit; D ändert `tools/spielserver.mjs` nicht.

## Stufe 1: P4a Levelwechsel

Gilt für den Weg `changeLevel` → `updateFlow` → `enterLevel`, also «Weiter» innerhalb einer Welt, Übung zu Übung im
Dorf und Neustart. **Nicht** für die Geschichte: Versinkt das Feld unter `story.holdEnter` (`story.sinkTo`) oder ruft
`geschichte.js` selbst `enterLevel` (Einstieg, Landung der Reise), gelten die alten Werte (offene Frage 3). Würfel-Level
(`board.dim === 3`) immer alt.

**Rechnung** (Feld 7 × 7, also 12 Diagonalschritte; Verzug eines Elements = Diagonalschritt × 0,018 s + Platz seiner
Gruppe × 0,06 s):

| | Rechnung | Summe |
|---|---|---|
| Abbau | 0,25 + 12 × 0,018 | 0,466 s |
| Aufbau bis zum letzten drehbaren Element (Kombinator, 5. von 6 Gruppen) | 0,45 + 12 × 0,018 + 4 × 0,06 | 0,906 s |
| **«Weiter» bis spielbar** | 0,466 + 0,906 (+ ein Bild Übergang) | **1,372 s** (1,39 s) |
| Aufbau ganz (Kristalle, 6. Gruppe) | 0,45 + 12 × 0,018 + 5 × 0,06 | 0,966 s |
| «Weiter» bis alles steht | 0,466 + 0,966 | 1,432 s («rund 1,4 s») |
| heute zum Vergleich | (0,4 + 12 × 0,035) + (0,6 + 12 × 0,035) | 1,84 s |

**«Spielbar»** heisst: Jedes drehbare Element ist bedienbar. Das Budget von 1,4 s gilt für diesen Zeitpunkt, im
ungünstigsten Level. Ein übliches Level mit drei Gruppen (Lampen, Spiegel, Kristalle) steht ganz nach 1,25 s.

Zu bauen:

- [ ] **Zeitplan als reine Funktion** (neues Modul ohne THREE, `src/wechselplan.js`): aus den Elementen eines
      Bretts den Verzug je Element für Abbau und Aufbau, den Zeitpunkt «steht» je Element, «spielbar» und die
      Gesamtdauer. Node-Test: Für jedes flache Level in `LEVELS` ist «spielbar» höchstens 1,4 s, kein Element beginnt
      zu wachsen, bevor das letzte alte versunken ist, und die alten Werte ergeben 0,82 s und 1,02 s.
- [ ] **Abbau ab dem ersten Bild** (`changeLevel`, `updateFlow`): Im ersten Bild nach dem Klick ist am Element mit dem
      kleinsten Verzug eine Änderung zu sehen (heute läuft die Kurve `easeInCubic` unsichtbar an). Dazu die Vorwegnahme
      aus U-E3: 40 ms auf 104 Prozent, dann hinunter; beides zusammen dauert 0,25 s. Die Kurve des Abstiegs ist frei.
      Im selben ersten Bild blitzen die Strichringe (U-E3, Punkt 1): `u.ringblitz?.(0)` an jedem Element des alten
      Bretts (bis C zusammengeführt ist, ohne Wirkung).
- [ ] **Rollen im Aufbau** (`enterLevel`, `updateFlow`): Reihenfolge Lampen, Spiegel, Prismen, Filter, Kombinatoren,
      zuletzt Kristalle; Blocker kommen mit den Lampen. Eine Gruppe ohne Element belegt keinen Platz. Innerhalb der
      Gruppe läuft die Diagonale wie heute. Das Wachsen behält seine Kurve (`easeOutBack`).
- [ ] **Keine Überlappung zweier Felder:** Der Ablauf behält einen Satz Objekte. `loadLevel` entfernt das alte Feld wie
      heute, wenn es ganz versunken ist; erst dann wächst das neue.
- [ ] **Freigabe je Element:** `flow.bedienbar(el)` (Stub aus dem Nachtrag, D füllt ihn) ist wahr im Zustand `'play'`,
      und mit `?wechsel=…` im Zustand `'in'`, sobald das Wachsen dieses Elements fertig ist; ohne Element nur im
      Zustand `'play'`. Im Dorf unter der Führung (`fuehrung.fuehrt(game.levelIndex)`) nie vor `fuehrung.start()`,
      also erst mit `'play'` (technik.md, P3 muss). `flow.state`, der Puls der Strichringe zum Levelbeginn
      (`u.startPulse`) und `warmupShaders` bleiben am Ende des ganzen Aufbaus. Die Antwort auf zu frühe Tipps baut C.
- [ ] **Strahlen** wachsen wie heute, wenn alles steht (`beamDelay` von `loadLevel` = Dauer des Aufbaus).
      `flow.strahlVerzug()` (Stub aus dem Nachtrag, D füllt ihn) liefert im Zustand `'in'` den Rest dieser Dauer,
      sonst 0: C nutzt ihn, wenn ein früh freigegebenes Element schon im Aufbau dreht.
      `adaptiveResolution.hold` in `changeLevel` auf die neuen Dauern nachführen.
- [ ] **Stufe `voll`, Stauchen und Strecken** (B4, Punkt 2): im Wachsen kurz Höhe 112 Prozent bei Breite 94 Prozent,
      dann Ruhe. Den Zeitpunkt nennt keine Quelle: am Scheitel der heutigen Kurve.
- [ ] **Stufe `voll`, Fall der Kristalle** (B4, Punkt 3): Der Stein fällt aus 0,4 Einheiten in seine Schwebe. D
      schreibt dafür `u.fall` am Kristall (Feld aus dem Nachtrag der Vorarbeit, `updateTarget` zählt es zur Höhe);
      am Ende des Falls, beim Abbruch und beim Entfernen des Felds steht es genau auf 0.
- [ ] **`story.holdEnter` und `story.sunk` unverändert:** Am Ende des Versinkens ruft `updateFlow` wie heute
      `story.sunk()` statt `enterLevel`; `changeLevel` während des Versinkens ändert nur das Ziel.
- [ ] **Vorab-Bauen:** Der Abbau dauert 0,47 s statt 0,82 s, `prepareLevel` hat also weniger Zeit, und der Rest fällt
      in ein Bild («Level: Rest aufbauen»). Vorher und nachher messen lassen (Tests). Steigt der Wert, darf D das
      nächste Level derselben Welt schon mit der Tafel vorab bauen (`prepareLevel` aus der Feier, das Ziel aus `story`
      gelesen), ohne `geschichte.js` zu ändern.
- [ ] **Messpunkte** für Probe und Film: `flow.zeiten = { weiter, spielbar, steht }` (ms nach `performance.now()`).

Der Levelwechsel bleibt in Welle 1 **stumm**: Die Töne für Abbau und Aufbau aus B4 stehen in P8. Das ist eine bewusste
Lücke, kein Versäumnis.

## Stufe 2: P4b Lösungsmoment

### Die Zeitleiste (verbindlich, aus spec.md; T = der letzte Strahl erreicht den letzten Kristall)

| Zeit | Was | Wer |
|---|---|---|
| T+0 | Einschlag am letzten Kristall wie bei jedem Treffer, ohne Funken | A und B; D verwirft die Funken (unten) |
| T+0 | die Drehsperre beginnt | C |
| T+0 bis T+250 | **Einatmen:** Strahlen auf 70 Prozent, Bloom auf 85 Prozent. Kein Ton, kein Teilchen | D steuert (`atem`, `bloomPass`); Shader B |
| T+250 | **Lichtstoss** startet an allen Lampen und läuft den Weg entlang: mindestens 40 Einheiten je Sekunde, längster Weg in höchstens 400 ms | D holt das Tempo aus `stossTempo` (`src/strahlzeit.js`) und ruft `puls(0, tempo)`; der Stoss endet von selbst (B) |
| | Hof mal 1,8, Breite mal 1,5, Kern höchstens mal 1,3 | B |
| T+250 bis T+650 | jeder Kristall antwortet, wenn sein Paket ankommt: Stauchen 60 ms, Strecken 90 ms, Ausfedern 250 ms | D ruft `u.stoss` zur Ankunft; Bewegung A |
| | mit 20 bis 30 Funken seiner Farbe, zusammen höchstens 90, und seinem Ton | D |
| spätestens T+770 | **Akkord**, der einzige Höhepunkt: Bloom plus 65 Prozent, die Lichtwelle der Welt startet | D |
| | Haptik «gelöst» | D ruft `haptik.geloest()`; das Modul gehört C (Ticket 04, Teil 9) |
| Akkord bis +1100 | die Welle läuft wie heute; wo sie ein Element erreicht, blitzt dessen Ring 120 ms. Nichts Neues beginnt | D ruft `u.ringblitz?.(verzug)`; Form des Blitzes C |
| spätestens T+1670 | die Glasleiste «Gelöst» steigt in 420 ms | P6, Welle 2: nicht D |
| | «Weiter» ist ab ihrem ersten Bild bedienbar | D (Zeitpunkt der Tafel) |
| | die Drehsperre endet | C, an `flow.solved && celebration.panelShown` |
| ab T+2400 | Ruhe (nur noch der Nachklang des Bretts) | D: kein Funke lebt länger |

**Budget als Abnahmekriterium:** vom letzten Strahl bis «Weiter» bedienbar höchstens 1,7 s, von «Weiter» bis spielbar
höchstens 1,4 s (Stufe 1).

### Was D baut

- [ ] **Zeitplan als reine Funktion** (neues Modul ohne THREE, `src/loesungsplan.js`): aus den Weglängen der
      Ankünfte (`rec.worldDist`) und dem längsten Weg die Ankunft je Kristall (Tempo und Ankunft **importiert** aus
      `src/strahlzeit.js`, nicht nachgerechnet), die Töne mit Mindestabstand, die Funken je Kristall, Akkord und
      Tafel. Node-Test mit einem, drei und sieben Kristallen, kurzen und langen Wegen: Akkord nie nach T+770,
      Tafel nie nach T+1670, höchstens 90 Funken, Töne mindestens 80 ms auseinander.
- [ ] **Auslöser T** (`updateFlow`): Sobald die Logik gelöst meldet, ist T die späteste `beamView.ankunft(rec)` über
      die `arrivals` aller Ziele; der Lösungsmoment beginnt, wenn `beamView.time` sie erreicht (`-Infinity` heisst: das
      Licht war schon da, also sofort). Heute beginnt er rund
      0,25 s später (alle Ziele über 0,85 hell): Diese tote Zeit wird das Einatmen. `flow.solved`, `rezept.aus()`,
      `flow.solveStats` und `story.markSolved` wie heute, nur zu T+0. Ab T zählt der Ablauf auf der eigenen Uhr der
      Feier (`dt`), nicht auf der Uhr der Strahlen: Mit `?t=` steht jene, und `__prismaDebug.settle` muss den Ablauf wie
      heute in Schritten von 0,05 s bis ans Ende spulen können.
- [ ] **Einatmen:** `beamView.atem` in 250 ms von 1 auf 0,7, `bloomPass.strength` auf 85 Prozent. Den Atem stellt
      der auslaufende Puls selbst auf 1 (B); D ruft danach kein `atem`. Den Bloom führt D selbst zurück.
- [ ] **Lichtstoss:** Tempo = `stossTempo(beamView.maxEnd)` (der grössere Wert von 40 und längster Weg durch 0,4 s;
      der längste Weg ist der aller Strahlen, so rechnet auch B). Ankunft am Kristall = T+250 ms +
      `stossAnkunft(rec.worldDist, tempo)`. Der Puls endet von selbst; D beendet ihn nur beim Abbruch.
- [ ] **Antwort je Kristall** zur Ankunft seines Pakets: `u.stoss(1, { antwort: true })`, sein Ton wie heute (`audio.hit`, Oktave 2, über den
      eigenen Ausgang `audio.bus()`, damit ein Abbruch ihn verstummen lässt), seine Funken. Liegen zwei Ankünfte näher
      als 80 ms, rückt der spätere Ton nach; was so nicht bis T+650 passt, entfällt (offene Frage 8).
- [ ] **Akkord:** 120 ms nach der letzten Antwort, spätestens T+770: `audio.chord`, daneben `haptik.geloest()` (auch
      im alten Ablauf, an der Stelle des heutigen Akkords), Bloom plus 65 Prozent mit dem
      heutigen Anstieg und Abklingen, Bloom-Radius von 0,55 auf 0,85 und weich zurück, die Lichtwelle wie heute
      (`shockUniforms`, Farbe, Tempo, Breite und Reichweite unverändert), `arbeit.merke('Lichtwelle')`.
- [ ] **Ringblitz mit der Welle:** `u.ringblitz?.(verzug)` an jedem Element des Bretts, Verzug = Abstand zum Ursprung
      der Welle durch 6,5.
- [ ] **Tafel:** `ui.showSolved` bei Akkord + 900 ms, spätestens T+1670. Mehr baut D an der Tafel nicht (unten).
- [ ] **Funken** (`sprueh` füllen, U-E2): je Kristall 30 Funken, bei mehr als drei Kristallen 90 geteilt durch ihre
      Zahl (abgerundet). Sie sprühen aus dem Stein in alle Richtungen, werden von der Luft gebremst und sinken
      (Vorbild `burstFrom`). Grösse 2,5-fach über das bestehende Attribut `aSize`, kein zweites Programm. Der Vorrat
      bleibt einer: `sprueh` nimmt freie Funken, ohne lebende zu überschreiben, bremst je Funke statt über das
      gemeinsame `drag` und weckt die Schleife selbst (`sceneLoop.wake`; der Kommentar der Vorarbeit an `sprueh` nennt
      diese Punkte). `burst` (alt, Finale) und `burstFrom` (Würfel) bleiben, wie sie sind. Zufall nur aus dem eigenen Generator des Funkenregens, nie `Math.random` (der
      Bildvergleich zieht mit `?t=` eine feste Folge).
- [ ] **Dunkler Saum der Funken** auf hellem Grund: ein zweites Punkte-Objekt mit normaler Mischung auf derselben
      Geometrie, Deckkraft wie der Saum der Strahlen mal `uWeltHell` (Uniform aus den Weltwerten). In `warmupShaders`
      aufnehmen, nur sichtbar, solange Funken leben.
- [ ] **Regeln in `sprueh`** (alle hier, B ruft ohne eigene Prüfung): Solange die Führung das Level führt
      (`fuehrung.fuehrt(game.levelIndex)`), tut `sprueh` nichts, auch für Aufrufe von B. `fuehrung.aktiv()` taugt
      dafür nicht: Es wird mit der lösenden Drehung falsch. Mit «weniger Bewegung» (`wenigerBewegung()`) tut
      `sprueh` ebenfalls nichts. Ab der lösenden Drehung (`game.result.solved`) verwirft `sprueh` Aufrufe von aussen:
      Der Einschlag bei T+0 hat keine Funken, die Funken gehören dann der Feier (die Feier sprüht über einen eigenen
      Weg im Modul, nicht über den Export).
- [ ] **Abbruch** (`celebration.cancel`, wieder verdreht, `changeLevel`, «Überspringen»): `puls(0, 0)`, `atem(1)`, Bloom
      und Radius zurück, geplante Töne aus, wartende Funken verworfen, Welle und Nachglühen des Steinbretts aus. Mit C
      kann vor der Tafel nichts mehr wegdrehen; in der Arbeitskopie von D geht es noch und muss sauber enden.
- [ ] **Messpunkte:** `celebration.zeiten = { t0, stoss, akkord, tafel }` (ms nach `performance.now()`).

**Tafel «Gelöst» in Welle 1.** Die Zeitleiste nennt die Glasleiste; die ist P6 (Welle 2: Form und Ort am Band, Steigen
um 12 px in 420 ms, Zahlen versetzt, Hochzählen, Glockenton, grosse Tafel beim Abschluss einer Welt, im Dorf keine
Zeit; oberflaeche G1 und U-E3). **D baut davon nur den Zeitpunkt.** «Weiter» ist heute schon im ersten Bild bedienbar
(`setShown` nimmt `.hidden` und `inert` weg, der Knopf hat `pointer-events: auto`, `ui.advance` und Enter prüfen nur
`solvedVisible()`); das bleibt so. Die Tafel selbst bleibt, wie sie ist (`#solved`, Blende 0,9 s, runder Hof).

**Kamera und grosse Tafel: nicht in Welle 1.** Die kleine Rückfahrt beim Abschluss einer Welt (spec.md, Rangordnung,
«als Variante») und die grosse Tafel gehören zu P6 (Welle 2; Entscheid der Leitung vom 22.12.2026). D baut beides
nicht, `kamera.js` fasst in Welle 1 niemand an.

### Steinbrett: Katalog für Planeten und Sterne (U-E1)

Das Steinbrett bleibt, seine Welle bekommt den Stoff des Alls. Drei Varianten zur Wahl, alt (grauer Ring) bleibt
Standard:

| `?steinwelle=` | Was |
|---|---|
| `gravur` | Wo der Ring ankommt, glühen die gravierten Rasterlinien und die Einlegelinie in der Wellenfarbe auf und klingen in 1,2 s aus (ease-out) |
| `adern` | wie `gravur`, dazu blitzen in den Adern des Steins für 0,8 s einzelne Sternpunkte auf |
| `kreis` | wie `adern`, dazu läuft der Ring bei den Sternen über den Rand hinaus als feiner Lichtkreis im Raum weiter und verblasst nach 2 Einheiten |

Bedingungen:
- **Am Himmel festmachen, nicht am Brett.** Es gibt nur ein Steinbrett (`boardTheme.stone`): Es ist auch der Rückfall
  für jeden Himmel ohne oder mit gescheitertem Brett. Die Wirkung schaltet der Weltwert `uWeltAll` (aus dem Nachtrag
  der Vorarbeit, heute überall 0): D setzt die Zeile `all` auf 1 in den Sätzen `milky` und `solar` von `WELT_SAETZE`
  (die Himmel mit `spiegel: true`), sonst bleibt sie 0; überblendet wird wie bei den anderen Weltwerten. Solange
  `?steinwelle=` fehlt, hat der Wert keine Wirkung. Er liest weder `QUALITY.reflections` noch `?spiegel=alle`. **Nie als define:** Das gäbe beim Weltwechsel
  ein neues Programm. Auch die Variante ist ein Uniform.
- **Nur die Feier löst es aus.** Die Stärke ist ein Uniform, das die Feier beim Akkord setzt und am Ende, beim Abbruch
  und in `changeLevel` auf 0 stellt. `story.shock` (Landung der Reise, Finale) lässt denselben Ring über das Steinbrett
  laufen und darf das Nachglühen nicht auslösen.
- **Zeit:** nach der Ankunft des Rings wie bei den anderen Brettern (`uShockT` − Abstand / `SHOCK_SPEED`); alles endet
  weit innerhalb der bestehenden Nachwirkzeit von 8 s (`SHOCK_REST_S`), sonst hielte es die volle Bildrate, während der
  Spieler die Tafel liest.
- **Helligkeit:** unter der Bloom-Schwelle ausser an der Ringfront, damit die gespiegelten Strahlen sichtbar bleiben.
- **Ohne Schalter bitgleich:** Der Zusatz steht hinter einer Abfrage des Uniforms. Der Lichtkreis im Raum ist ein neues
  Netz mit eigenem Material (nicht in der Spiegelung, `LAYER_NO_REFLECT`): mit endgültigen Parametern unsichtbar an
  der Szene und in `warmupShaders`.

### Variante: Ursprung der Welle am letzten Kristall (`?ursprung=kristall`)

Die Welle entspringt am Kristall, der zuletzt antwortet, statt in der leeren Brettmitte (kritik/art-director.md, P4
sollte). Ein Uniform für den Mittelpunkt (Vorgabe 0, 0: jedes Bild wie heute) an den Stellen, die heute mit dem Abstand
zur Mitte rechnen; die Reichweite wächst um den Abstand des Kristalls zur Mitte, das Tempo bleibt. Der Verzug des
Ringblitzes folgt dem Ursprung. Gezeigt wird gegen «Mitte» im Bergwald und in der Wüste; nur dort wird gebaut
(`mossBoard` samt Blumen und Moos, `clayBoard` samt `uWave`), dazu das Steinbrett. In jedem anderen Brett bleibt die
Mitte. Am Ende, beim Abbruch und in `changeLevel` zurück auf 0, 0. Zuletzt bauen, einzeln streichbar.

## Wertetabelle

Die Zeitleiste oben ist die Quelle der Zeiten. Hier steht jeder Wert, den D im Code setzt, genau einmal. Werte, die A, B
oder C setzen, stehen in deren Tickets (hier nur zur Abgrenzung genannt).

| Wert | Zahl | Quelle |
|---|---|---|
| **P4a** | | |
| Abbau eines Elements | 0,25 s | spec.md, P4a |
| Vorwegnahme im Abbau | 40 ms auf 104 Prozent, in den 0,25 s enthalten | animation U-E3, Punkt 1; «enthalten» ist Auslegung |
| Versatz je Diagonalschritt | 0,018 s | technik.md, P4 (muss); animation B4, Prüfer Punkt 1 |
| Wachsen eines Elements | 0,45 s | spec.md, P4a |
| Kurve des Wachsens | wie heute (`easeOutBack`, c = 1,6) | animation B4, Prüfer («das Wachsen bleibt») |
| Versatz je Gruppe | 0,06 s | spec.md, P4a |
| Reihenfolge | Lampen, Spiegel, Prismen, Filter, Kombinatoren, Kristalle | animation B4, Prüfer Punkt 1 |
| Blocker | mit den Lampen | animation B4, Vorschlag («Lampen und feste Teile»); Auslegung |
| Stauchen und Strecken (`voll`) | Höhe 112 Prozent, Breite 94 Prozent | animation B4, Prüfer Punkt 2 |
| Fall der Kristalle (`voll`) | aus 0,4 Einheiten | animation B4, Prüfer Punkt 3 |
| Budget «Weiter» bis spielbar | höchstens 1,4 s | spec.md, Zeitleiste |
| **P4b** | | |
| Einatmen | 250 ms, Strahlen 70 Prozent, Bloom 85 Prozent | spec.md, Zeitleiste |
| Tempo des Lichtstosses | mindestens 40 Einheiten je Sekunde, längster Weg in höchstens 400 ms | spec.md, Zeitleiste |
| Funken je Kristall | 20 bis 30, zusammen höchstens 90 | spec.md, Zeitleiste |
| Funken: Start, Bremse, Leben | 2,5 bis 5 Einheiten je Sekunde; Luftwiderstand 1,8 je Sekunde; 1,2 bis 1,8 s, keiner über T+2400 | animation U-E2; Bremse aus `burstFrom`; Grenze aus der Zeitleiste |
| Funken: Grösse | 2,5-fach | animation U-E2 |
| Saum der Funken | Deckkraft 0,4 (`BEAM.shade`) mal `uWeltHell` | animation U-E2 («wie der Saum der Strahlen»); technik.md, P1 (Weltwerte) |
| Ton der Antwort | Oktave 2, Lautstärke 0,04 (wie heute) | `levelfluss.js`, `celebration.start` |
| Mindestabstand der Töne | 80 ms | kritik/art-director.md, P4 (muss) |
| Akkord | 120 ms nach der letzten Antwort, spätestens T+770 | spec.md, Zeitleiste; 120 ms wie heute (`chordPause`) |
| Bloom-Stoss | plus 65 Prozent; Anstieg 120 ms und Abklingen wie heute | spec.md, Zeitleiste; `celebration.update` |
| Bloom-Radius | 0,55 auf 0,85, in 0,9 s weich zurück | licht L2 (Prüfer: 0,85; Dauer aus dem Vorschlag) |
| Lichtwelle | 6,5 Einheiten je Sekunde, Breite 0,16, Reichweite `PLATE` × 0,72 (unverändert, rund 1,1 s) | `brett.js` `SHOCK_SPEED`, `CELEBRATE` |
| Verzug des Ringblitzes | Abstand zum Ursprung durch 6,5 | animation B2, Prüfer Punkt 4 |
| Tafel | Akkord + 900 ms, spätestens T+1670 | spec.md, Zeitleiste; kritik/art-director.md, P4 (muss) |
| Budget letzter Strahl bis «Weiter» | höchstens 1,7 s | spec.md, Zeitleiste |
| Nachwirkzeit des Bretts | 8 s (`SHOCK_REST_S`, unverändert) | technik.md, P4 (sollte) |
| Steinbrett: Nachglühen der Gravur | 1,2 s, ease-out | animation U-E1 |
| Steinbrett: Sternpunkte in den Adern | 0,8 s | animation U-E1 |
| Steinbrett: Lichtkreis im Raum | verblasst nach 2 Einheiten | animation U-E1 |
| **Nicht D (zur Abgrenzung)** | | |
| Lichtpaket im Strahl (B) | Hof mal 1,8, Breite mal 1,5, Kern höchstens mal 1,3; Länge 0,7 Einheiten, mindestens Tempo durch 30 | spec.md, Zeitleiste; licht L2, Prüfer |
| Antwort des Kristalls (A) | 60, 90 und 250 ms; Höhe 85 und 135 Prozent, Breite 110 Prozent | spec.md, Zeitleiste; animation B2 |
| Ringblitz (C) | 120 ms, Helligkeit 1,8 | spec.md, Zeitleiste und Helligkeitsleiter |

### Widersprüche der Quellen (je eine Zeile, es gilt der Wert der Tabelle)

1. Einatmen: licht L2 250 ms auf 70 Prozent, animation B2 180 ms auf 80 Prozent und Kristalle auf 92 Prozent. Es gilt
   die Zeitleiste; die 92 Prozent entfallen.
2. Lichtstoss: animation B2 40 Einheiten je Sekunde, gedeckelt auf 0,6 s; licht L2 16 Einheiten je Sekunde in
   höchstens 0,7 s. Es gilt die Zeitleiste (mindestens 40, höchstens 400 ms).
3. Bloom-Stoss: heute plus 110 Prozent, licht L2 plus 35 (Gutachter) und plus 60 bis 70 Prozent (Prüfer). Es gilt
   plus 65.
4. Zahl der Funken: licht L2 je 40, animation U-E2 20 bis 30 und rund 90. Ab fünf Kristallen schliessen sich «mindestens
   20» und «höchstens 90» aus: Die 90 gelten.
5. Leben der Funken: animation U-E2 1,2 bis 1,8 s, licht L2 und der Art Director höchstens 1,2 s. Es gilt U-E2,
   begrenzt durch «ab T+2400 Ruhe».
6. Abstand der Töne: licht L2 (Risiko) etwa 0,12 s, Art Director 80 ms, spec.md schweigt. Es gelten 80 ms: Im Fenster
   von 400 ms haben so sechs Töne Platz.
7. Tafel: animation B5 lässt sie 1,2 s nach dem Akkord beginnen. Es gilt die Zeitleiste (900 ms nach dem Akkord).
8. «Nie länger als heute»: Heute steht die Tafel bei T + 0,25 + (Kristalle − 1) × 0,2 + 0,12 + 1,2 s, mit einem
   Kristall also bei T+1,57 s. Mit einem Kristall und einem Weg über 12 Einheiten kommt sie neu bis 0,1 s später.
   Es gilt das Budget von 1,7 s.
9. Levelwechsel: animation B4 0,12 s je Gruppe und «Gesamtdauer wie heute», U-E3 Abbau 300 ms und Überlappung von
   altem und neuem Feld. Es gelten spec.md und technik.md (0,06 s, 0,25 s, keine Überlappung).
10. «Zusammen rund 1,4 s» und «höchstens 1,4 s bis spielbar»: Ganz aufgebaut sind es 1,43 s; das Budget zählt am
    letzten drehbaren Element (1,37 s).
11. Drehsperre: Die Zeitleiste lässt sie bei T+0 beginnen, technik.md (P3 muss) schon mit der lösenden Drehung. Das
    entscheidet Ticket 04; D liefert nur das Ende.
12. Tippen in der Feier: technik.md will den Druckzustand ohne Drehung, der Art Director «nach dem Akkord kommt die
    Tafel sofort». spec.md nennt es nicht; D baut kein «Tafel sofort».
13. «Lichtwellen ab ihrem Start unverändert» und der neue Bloom-Stoss (plus 65 statt plus 110 Prozent, Radius 0,85):
    Uniforms und Shader der Wellen bleiben, ihr Bild im Bloom ändert sich. Darum eine Beobachtungsfrage je Welt.
14. Ringblitz: Zeitleiste 120 ms, Helligkeitsleiter «1,8 als laufender Puls», der heutige `startPulse` dauert 1,1 s.
    Die Form gehört C.
15. Steinbrett: animation U-E1 will bei den Sternen den Lichtkreis im Raum, kritik/nutzer.md empfiehlt «ohne». Der
    Katalog zeigt beides.

## Bedingungen

- **Lichtwellen der fünf Bretter** (Dorf, Bergwald, Meer, Wüste, Vulkan) ab ihrem Start unverändert: `uShock`,
  `uShockColor`, `uShockT`, Tempo, Breite, Reichweite und Farbe wie heute, solange `?ursprung=` fehlt.
- **Reise unverändert**, ebenso Einstieg, Landung und Finale: alter Levelwechsel unter `story.holdEnter` und bei
  `enterLevel` aus der Geschichte; `story.shock`, `story.pulse` und der Funkenregen des Finales
  (`celebration.rain.burst`) wie heute.
- **Im Dorf leiser:** Unter der Führung keine Funken. Der Ring am Kristall ist Sache von A und B. Die Übungen behalten
  ihre Lichtwelle und den Akkord.
- **«Weniger Bewegung»** (`wenigerBewegung()` aus `konfiguration.ts`, Nachtrag der Vorarbeit; zu Beginn jedes Ablaufs
  gelesen): Es entfallen Lichtstoss (D ruft `puls` nicht), Stauchen (behandelt A in `u.stoss`; D ruft wie immer) und
  Funken (verwirft `sprueh`), im Levelwechsel Vorwegnahme, Stauchen und Strecken und der Fall. Es
  bleiben Ringblitz, Ton und die Tafel sofort. Auslegung für D, bis der Nutzer entscheidet (offene Frage 2): Einatmen
  bleibt (nur Helligkeit), alle Kristalle antworten bei T+250 zugleich nur mit ihrem Ton, Akkord 120 ms danach,
  Lichtwelle und Bloom-Stoss bleiben, die Tafel kommt mit dem Akkord.
- **Würfel-Level** (`cubeView.size`, `board.dim === 3`) unverändert: Kugelschale, `burstFrom`, alter Wechsel, bei
  jedem Schalter.
- **Kein zusätzlicher Durchgang je Bild**, danach Ruhe (ADR 0009). Alles Neue läuft, während `celebration.active`
  oder `rain.alive` gilt, während des Wechsels oder innerhalb der Nachwirkzeit der Lichtwelle; das steht schon in der
  Weckliste. Was darüber hinaus weckt, trägt D über `sceneLoop.weckstelle` ein (Namen «Lösung» und «Wechsel», je
  einmal). `szene.js` fasst D nicht an.
- **Keine neu übersetzten Shader im Spiel.** Neue Programme (Saum der Funken, Lichtkreis im Raum) stehen in
  `warmupShaders`. Jede Variante ist ein Uniform. Kein neues Licht, keine neue Textur, keine Schatten für die neuen
  Effekte.
- **Ohne Schalter bitgleich**, auch dort, wo ein bestehender Shader ein Uniform dazubekommt (Steinbrett, Funken).
- **Der Levelwechsel bleibt stumm** (bewusste Lücke bis P8).

## Was fest bleibt (spec.md, die Punkte, die diesen Auftrag berühren)

> Reise, Lichtwellen der fünf Bretter (ab ihrem Start unverändert), […] Kleiner Wagen, Bretter und Himmel, […] Bloom.

Dazu aus den Leitplanken: «Veredeln, nicht ersetzen», «Alt bleibt Standard, bis der Nutzer wählt», «Würfel-Level laufen
unverändert weiter und werden nicht veredelt», «Im Dorf leiser». Das Steinbrett selbst ist entschieden (PLAN.md, Punkt
1.1: Milchstrasse und Sonnensystem behalten es); gemeint ist nur seine Welle. Die Tafel «Gelöst» bleibt in Welle 1, wie sie ist.

## Tests (gezielt, Regel «Gezielt prüfen» in `CLAUDE.md`)

Alle über `tools/leise.sh`. In der Arbeitskopie fehlt `.claude/settings.local.json`: `PRISMA_GPU=Intel` beim Aufruf
setzen. Bildvergleich nur auf Deutsch. **Keine Referenzbilder schreiben**, nichts unter `tests/bildvergleich/` anfassen.

**Der Umsetzer** (leichte Läufe, `LEISE_ART=leicht`):
- `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 600 node tests/alle.mjs logic strahlzeit testschnittstelle
  typecheck` und die zwei neuen Tests der Zeitpläne; `geschichte` nur, falls `geschichte.js` doch berührt würde.
- `PRISMA_GPU=Intel LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 1800 node
  tests/bildvergleich.mjs --gpu --sprache de --nur dorf,welt-1-2,welt-3-4,welt-5-6`: **grün ohne neue Referenzen**, in
  allen Ansichten vor und nach dem Lösen. Zweimal: ohne Schalter (alt ist unverändert) und mit
  `PRISMA_SCHALTER='wechsel=voll&loesung=neu&steinwelle=kreis&ursprung=kristall'` (die ruhenden Ansichten ändern sich
  auch neu nicht: Die Tafel ist dieselbe, Funken und Nachglühen sind vorbei). Das ist die Rückfallprüfung dieses
  Auftrags. Ein einzelnes rotes Dorf-Bild einmal wiederholen, ein wackelnder Lauf mit `--jobs 1`.
- `LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 900 node
  tests/sprachwechsel-probe.mjs --gpu`.

**Nur der Reviewer** (Proben mit Zeitmessung, allein, ohne `LEISE_ART`; je ohne und mit `PRISMA_SCHALTER`):
- `GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30 900 node tests/geschichte-probe.mjs`: Alle Abläufe warten auf
  «Gelöst»; der Ablauf «Überspringen gleich nach dem Lösen» (im Dorf, sucht `celebrating() && !solvedPanel()`, liest
  `celebration.active && !celebration.panelShown`) darf nach dem Tippen keine Tafel mehr zeigen.
- `… node tests/brett-probe.mjs --nur mechanik` und `--nur reise`: keine neue Lücke über 100 ms.
- `… node tests/leerlauf-probe.mjs`: Nach dem Lösungsmoment ruht das Bild wieder.
- Denselben Bildvergleich in SwiftShader (ohne `--gpu`, leicht).
- **Leistungsabnahme:** «Level: Rest aufbauen» aus dem Protokoll der Arbeit (`__prismaDebug.arbeit.log`, nur mit
  `window.__arbeitAn = true` vor dem Laden) auf `feature/aussehen` und im Branch, je für einen Wechsel innerhalb der
  Welt; dazu die längste Lücke im Bildtakt von «Weiter» bis spielbar.
- Eine einzelne Lücke über 100 ms kommt auf diesem Rechner schon auf der Basis vor: wiederholen und mit der Basis
  vergleichen. Es zählt nur ein Fehler, der auf der Basis nicht kommt. Während der Läufe den Rechner wach halten.

## Arbeitsweise

- Eigene Arbeitskopie, abgezweigt von `feature/aussehen`, **nachdem die Vorarbeit dort committet ist**:
  `git worktree add ../prisma.worktrees/loesung -b feature/aussehen-loesung feature/aussehen`, dort `npm ci`.
- Commits im Branch sind erlaubt (kleine, je Stufe). Kein Merge, kein Push, kein Rebase auf andere Aufträge.
- Reihenfolge: Schalter und Zeitpläne mit Tests, P4a `rollen`, P4a `voll`, `sprueh`, Zeitleiste P4b, Katalog des
  Steinbretts, zuletzt die Variante «Ursprung».
- Namen deutsch und nach dem Glossar (`CONTEXT.md`), Kommentare knapp im Stil der Datei. `README.md`, `CONTEXT.md`,
  `PLAN.md` und ADRs führt nach, wer zusammenführt; D nennt im Bericht, was dort nachzuführen ist (Schalter, neue
  Tests, «Lichtwelle» im Glossar).
- Nach dem Zusammenführen von A, B und C ist nichts mehr zu verdrahten (alle Aufrufe stehen schon, Tabelle
  «Anschlüsse»). D (oder wer zusammenführt) prüft den ganzen Lösungsmoment einmal am Film, dazu das Drehen im Aufbau.

## Lieferung für die Vorschau

Die Werkzeuge liegen nur im Projektordner (`.scratch/aussehen/uebergabe/werkzeug/`, nicht in Git) und nehmen mit
`WT=<pfad>` die Arbeitskopie auf; Ausgabe mit `ZIEL=<ordner>` nach `uebergabe/<ordner>/`. Die bestehenden Dateien dort
ändert kein Auftrag; braucht D eine Szene, die sie nicht hergeben, entsteht eine neue Datei mit dem Namen des
Auftrags vorn (etwa `loesung-abbruch.mjs`). Start aus dem Projektordner,
über `tools/leise.sh` als leichter Lauf, höchstens zwei Filme gleichzeitig. «Vorher» und «nachher» kommen aus derselben
Arbeitskopie: ohne und mit `PRISMA_SCHALTER`.

- **Filme** aus denselben Drehbüchern, je `desktop` und `hoch` (Handygrösse): `welt-1` bis `welt-6` und `reise`, dazu
  `uebung-1` für das Dorf. Beispiel: `WT=../prisma.worktrees/loesung ZIEL=loesung-nachher PRISMA_SCHALTER='…'
  LEISE_ART=leicht sh tools/leise.sh node .scratch/aussehen/uebergabe/werkzeug/film.mjs welt-3 hoch`.
- **Kontaktbögen** «loesen» und «wechsel» mit `boegen.mjs` (je Film `<film>-loesen.jpg` und `<film>-wechsel.jpg`). Für
  die Prüfung gegen die Zeitleiste zusätzlich mit `blatt.mjs` Bild für Bild von T−0,2 s bis T+2,6 s und von «Weiter»
  bis 1,6 s danach.
- **Gemessene Zeiten** je Film aus `celebration.zeiten` und `flow.zeiten` als kleine Tabelle (T bis Tafel, «Weiter»
  bis spielbar).
- **Aus der Arbeitskopie:** P4a ganz (`rollen` gegen `voll` gegen alt), der Katalog des Steinbretts in `welt-5` und
  `welt-6`, die Variante «Ursprung» in `welt-1` und `welt-3`. **Erst nach dem Zusammenführen:** P4b alt gegen neu je
  Welt, das Meer zuerst.
- Der Film `reise` muss vorher und nachher gleich aussehen (Nachweis für «Reise unverändert»).

## Beobachtungsfragen für das Handy (Poco F4 GT; Ja ist gut, ausser wo es anders steht)

**Stufe 1, `?wechsel=rollen` und `?wechsel=voll`:**
1. Bewegt sich das Brett sofort, wenn du «Weiter» tippst?
2. Ist der Wechsel spürbar kürzer als heute, ohne gehetzt zu wirken?
3. Siehst du, dass zuerst die Lampen, dann die Spiegel und zuletzt die Kristalle kommen?
4. Kannst du einen Spiegel drehen, sobald er steht, noch bevor die Kristalle da sind? (nach dem Zusammenführen)
5. Ging dir ein Tippen verloren? (Nein ist gut.)
6. Ruckelt der Wechsel im Vulkan oder bei den Planeten? (Nein ist gut.)
7. `voll`: Wirken das kurze Strecken und der Fall der Kristalle verspielt? (Nein ist gut.)
8. Im Dorf von Übung zu Übung: Kommen Hand und Lichtkegel wie heute erst, wenn das Brett steht?
9. Ist die Reise in die nächste Welt genau wie heute?

**Stufe 2, `?loesung=neu`** (nach dem Zusammenführen):
1. Siehst du das Licht von den Lampen zu den Kristallen laufen, bevor die Welle kommt?
2. Bleiben die Strahlen dabei farbig, auch bei den Planeten mit den vielen weissen Strahlen?
3. Antwortet jeder Kristall genau dann, wenn sein Licht ankommt?
4. Kommen die Funken sichtbar aus den Kristallen, und siehst du sie auch auf Sand (Meer, Wüste)?
5. Ist der Akkord mit der Welle ein einziger, klarer Höhepunkt?
6. Sieht die Welle am Meer ab ihrem Start gleich aus wie heute? Danach dasselbe im Bergwald, in der Wüste, im Vulkan
   und im Dorf.
7. Kommt «Weiter» mindestens so früh wie heute?
8. Dreht ein Tippen aufs Brett vor der Tafel nichts mehr weg?
9. Ruckelt das Bild beim Akkord? (Nein ist gut.)
10. Im Dorf, Übung 1: Ist die Lösung ruhig, ohne Funken?

**Steinbrett, `?steinwelle=gravur`, `adern`, `kreis`** (Planeten und Sterne):
1. Antwortet das Brett jetzt sichtbar auf die Lösung?
2. Bleiben die gespiegelten Strahlen dabei gut zu sehen?
3. Welche der drei Varianten soll es sein, oder keine?

**Ursprung, `?ursprung=kristall`** (Bergwald und Wüste):
1. Liest du die Welle jetzt als Folge des letzten Kristalls?
2. Sieht die Welle dabei so gut aus wie aus der Mitte?

## Abnahme

- Ohne Schalter ist alles wie heute: Bildvergleich aller Welten grün ohne neue Referenzen, die Proben des Reviewers
  ohne neuen Fehler.
- Mit Schaltern: derselbe Bildvergleich grün; die zwei neuen Node-Tests, `testschnittstelle` und `typecheck` grün.
- **Budget gemessen:** letzter Strahl bis «Weiter» bedienbar höchstens 1,7 s, «Weiter» bis spielbar höchstens 1,4 s,
  in jeder Welt, Desktop und Handygrösse.
- Im Film stimmt jede Marke der Zeitleiste auf höchstens ein Bild (nach dem Zusammenführen).
- Keine neue Lücke über 100 ms beim Levelwechsel und im Lösungsmoment; «Level: Rest aufbauen» nicht grösser als auf
  der Basis oder begründet.
- Kein Shader wird im Spiel neu übersetzt; nach dem Lösungsmoment ruht das Bild wieder.
- Dorf, Reise, Finale, Würfel-Level und «weniger Bewegung» wie unter «Bedingungen».
- `git diff --stat` gegen `feature/aussehen` zeigt nur `src/seite/levelfluss.js`, `src/seite/brett/brett.js`,
  `src/seite/brett/feld.js`, die zwei neuen Module mit ihren Tests, `tests/alle.mjs` und die Typen dazu. Nicht
  `tools/spielserver.mjs`, nicht `src/strahlzeit.js`.
- Der Umsetzer berichtet je Stufe: was gebaut ist, wo er vom Ticket abgewichen ist und warum, welche Anschlüsse an A, B
  und C er nur gegen den Stub prüfen konnte, die gemessenen Zeiten, und was er nicht prüfen konnte.
- Fable prüft als Vorfilter gegen die Zeitleiste. Die Abnahme macht der Nutzer an der Vorschau und am Poco.

## Offene Fragen

An den Nutzer:
1. **Tafel in Welle 1.** D verschiebt nur ihren Zeitpunkt; sie blendet weiter in 0,9 s ein und steht damit erst rund
   2,6 s nach dem letzten Strahl ganz da («Weiter» ist ab dem ersten Bild bedienbar). Soll die Blende schon in Welle 1
   kürzer werden (Stil, ausserhalb dieses Auftrags)? Empfehlung: nein, das ist P6.
2. **«Weniger Bewegung».** spec.md sagt nicht, ob Lichtwelle und Bloom-Stoss dann bleiben und wann «die Leiste sofort»
   ist. Angenommen ist: Beide bleiben, die Tafel kommt mit dem Akkord.
3. **Landung und Einstieg.** Bekommt das erste Level nach einer Reise den neuen Aufbau mit Rollen? Angenommen ist
   nein (die Reise steht unter «Was fest bleibt», ihre Landung ist P9). Folge: Das erste Level einer Welt wächst wie
   heute, alle weiteren mit Rollen.

An die Koordination (Tickets 01 bis 04), **geklärt am 22.12.2026** bis auf 8:
4. **Fall der Kristalle:** Das Feld `u.fall` kommt mit dem Nachtrag der Vorarbeit, der Fall wird gebaut (er steht
   im Konzept: spec.md P4a verweist auf animation B4, dort Punkt 3 des Prüfers).
5. **Variante «Ursprung»:** Der Besitz für `shockUniforms` und die Stellen in `mossBoard` und `clayBoard` ist erteilt,
   hinter dem Schalter, zuletzt und einzeln streichbar. Ob sie bleibt, entscheidet der Nutzer an der Vorschau. Wird
   sie verworfen, nennt der Art Director eine Brücke (Sockelringe aller Kristalle laufen beim Akkord aus, 0,3 auf
   1,2 Einheiten in 300 ms); die gehörte A und B und ist nicht in Welle 1.
6. **`PRISMA_SCHALTER`** bringt der Nachtrag der Vorarbeit mit.
7. **Anschlüsse:** alle entschieden, siehe Tabelle «Anschlüsse». Der Puls endet von selbst; D setzt weiter `u.flash`;
   feste Elemente blitzen bei der Lichtwelle nicht; die Haptik «gelöst» gehört C und wird von D gerufen; die
   Rechnung des Stosses steht einmal, in `src/strahlzeit.js`; «unter der Führung» ist überall `fuehrung.fuehrt`.
8. **Viele Kristalle.** Wie Antworten bei mehr als sechs dicht folgenden Tönen in den Akkord aufgehen, nennt keine
   Quelle (kritik/art-director.md, «Was fehlte»). Angenommen ist: Was nicht bis T+650 passt, entfällt.
9. **Rückfahrt der Kamera** und grosse Tafel: P6, nicht in Welle 1.
10. **Blitz aller Strichringe im ersten Bild nach «Weiter»** (animation U-E3, Punkt 1): D ruft `u.ringblitz?.(0)`
    (Stufe 1, Abbau); zu sehen, sobald C zusammengeführt ist.

## Comments

- 22.12.2026 (Fable, Abgleich mit 02 bis 04; Übersicht `00-nahtstellen.md`): Alle Anschlüsse sind entschieden und
  rufen feste Namen; nach dem Zusammenführen wird nichts von Hand verdrahtet. Neu aus dem Nachtrag der Vorarbeit:
  `u.fall`, `u.ringblitz`, `flow.bedienbar`, `flow.strahlVerzug`, `loesungBleibt()`, `haptik.geloest()`, `uWeltAll`,
  `wenigerBewegung()`, `PRISMA_SCHALTER` und `src/strahlzeit.js` (D importiert die Rechnung des Stosses und rechnet
  sie nicht mehr selbst). Der Puls endet von selbst, D setzt weiter `u.flash`, der Zweig «wieder verdreht» bleibt bei
  D. `sprueh` trägt alle Regeln, auch «weniger Bewegung». Der Fall der Kristalle und der Blitz nach «Weiter» werden
  gebaut, die Variante «Ursprung» hat ihren Besitz; Kamera und grosse Tafel stehen «nicht in Welle 1».
- 22.12.2026 (Fable): Beim Schreiben lag die Vorarbeit uncommittet und ungeprüft im Projektordner. Die Namen hier
  (`eingabeFrei`, `sprueh` und `rain.sprueh`, `sceneLoop.weckstelle`, `weltwerte`, `WELT_SAETZE`, `weltSatz`,
  `weltwerteFolgen`, `beamView.atem`, `puls`, `ankunft`) stammen aus diesem Stand; ändert die Prüfung der Vorarbeit
  einen davon, gilt der neue. Die Zeilen des Umsetzungsschnitts für `levelfluss.js` und `feld.js` stimmen am Stand
  9770058; `stoneBoard` reicht dort von 309 bis 397, nicht von 313 bis 440.
- 22.12.2026 (Fable): Auslegungen in diesem Ticket, die keine Quelle wörtlich trägt: Blocker in der Gruppe der Lampen;
  leere Gruppen belegen keinen Platz («bis zu sechs Gruppen»); die Vorwegnahme von 40 ms liegt in den 0,25 s;
  «spielbar» zählt am letzten drehbaren Element; Stauchen und Strecken am Scheitel der heutigen Kurve; `sprueh`
  verwirft Aufrufe von aussen ab der lösenden Drehung (die Zeitleiste nennt nur den letzten Kristall); zwei Stufen
  `rollen` und `voll` für den Levelwechsel; der alte Levelwechsel in der Geschichte.
- 22.12.2026 (Fable): `fuehrung.aktiv()` wird mit der lösenden Drehung falsch (`fuehrung.beenden`). «Unter der Führung»
  heisst für den Lösungsmoment darum `fuehrung.fuehrt(index)`.
- 22.12.2026 (Fable): Die Marke `letzter-zug` der Filme ist der Klick, nicht T. Zwischen beiden liegen die Verzögerung
  der Drehung und die Laufzeit des Strahls. Das Budget von 1,7 s wird darum an `celebration.zeiten` gemessen.
