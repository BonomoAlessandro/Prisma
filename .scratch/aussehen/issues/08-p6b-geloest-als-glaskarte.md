# 08: P6b «Gelöst» als Glaskarte (Level, Abschluss einer Welt, Dorf)

**Spec:** ../spec.md («Handy zuerst», Tabelle «Der untere Rand als ein Stück», Paket P6b, Entscheid 6) · Befunde:
../gutachten/oberflaeche.md (G1, G2, U-E3), ../gutachten/animation.md (B5), ../gutachten/spielfluss.md (Z8),
../gutachten/welle-1/oberflaeche.md («zur 8» 1, Neu 3 und 5), ../gutachten/welle-1/licht.md («zur 8» 5),
../gutachten/welle-1/steuerung.md (Neu 2), ../kritik/art-director.md (P4, Stufen)

**Status:** ready-for-agent

**Blocked by:** 07 (Schaltermodul `welle2.js`, Bausteine `.glas` und `.k-haupt`, `knopfwerk.leuchte`, Kapsel)

**Blocks:** P5 (eine Zeile in `eingabe.js` vor dem Rest), P6c (`ui.js`)

**Nahtstellen der Welle 2:** `06-welle-2-nahtstellen.md` (gilt vor diesem Ticket, wo beide sich widersprechen)

## Worum es geht

«Gelöst» ist heute ein loser Stapel aus Meldung, Zahlen und einem kleinen Knopf mit einem dunklen Hof dahinter. Auf
hellen Welten liegt der Hof als Fleck unter dem Brett, Strahlen laufen durch die Schrift, und «Weiter» (rund 189 × 44)
sitzt 12 Punkte über «Neustart». P6b macht daraus eine Glaskarte am Platz des Bands: oben, was war, unten ein Knopf
über die ganze Breite. Der Abschluss einer Welt bekommt eine eigene, sichtbar grössere Stufe, das Dorf einen Satz
statt Zahlen.

## Befunde, die das Paket hebt

| Kennung | Befund | Antwort in diesem Ticket |
|---|---|---|
| oberflaeche G1, welle-1 licht «zur 8» 5 | Hof hinter «Gelöst» liegt als dunkle Wolke auf hellen Welten | Teil 1 (Glas, kein Hof) |
| oberflaeche G2, welle-1 oberflaeche «zur 8» 1 | Stapel ohne Fläche, Strahl läuft durch die Schrift | Teil 1 |
| oberflaeche U-E3, welle-1 oberflaeche Neu 3 | «Weiter» klein und dicht über «Neustart» | Teil 1 (329 × 48, 32 darüber) |
| welle-1 oberflaeche Neu 5 | Bestmarke in 10 px | Teil 1 (11 px, eigene Zeile) |
| animation B5 | Tafel blendet nur ein, Zahlen stehen einfach da | Teil 2 (Auftritt, Zählen) |
| welle-1 steuerung Neu 2 | Tipp aufs gelöste Brett sagt nicht, wo es weitergeht | Teil 3 («Weiter» leuchtet auf) |
| art-director P4 | Level und Abschluss einer Welt sehen gleich aus | Teil 4 (Stufe «Welt geschafft») |
| spielfluss Z8 | Zeit und Drehungen bewerten im Dorf, wo es nichts zu bewerten gibt | Teil 6 (Satz statt Zahlen) |

## Was P6b besitzt und was nicht

| Datei | P6b ändert |
|---|---|
| `src/stil/w2-p6b.css` (neu) | alles hinter `html.w2-karte` und den weiteren Namen unten |
| `src/stil/index.css` | eine Importzeile am Ende |
| `src/seite/welle2.js` | eine Zeile in `KURZ`: `p6b: ['karte', 'welt-wagen', 'dorf-satz']`, `glocke` zu `toene`, `p6b` zu `neu` |
| `src/seite/oberflaeche/ui.js` | `showSolved`, `geloestTexte`, `hideSolved`, neu `weiterLeuchte`, in `advance` eine Zeile (Aufbau beenden), in `sprachwechsel` nur «Gelöst» |
| `src/seite/levelfluss.js` | in `celebration`: am Akkord (bei `haptik.geloest()`) die Rückfahrt, beim Aufruf `ui.showSolved(…)` das Argument für den Auftritt und die Glocke, in `cancel` das Zurücksetzen |
| `src/seite/eingabe.js` | eine Zeile in `pointerup` beim Tipp aufs gelöste Brett (bei `geloestRing`, heute Zeile 630) |
| `src/seite/geschichte/geschichte.js` | neu `story.geloestStufe()` neben `solvedText()` (das bleibt wörtlich), der Aufruf von `fillPath` für die Leiste der Reise |
| `src/seite/kamera.js` | ein Faktor `cameraRig.feier` am Abstand (nur `rueckfahrt`) |
| `src/seite/oberflaeche/uebersicht.js` | Werte der Übungen verbergen (nur `dorf-uebersicht`) |
| `src/seite/ton.js` | eine Funktion `audio.glocke(when = 0)` |
| `src/texte/de.json`, `en.json` | drei Schlüssel `geschichte.dorf.geloest.1` bis `.3` (Namen der Textwahl) |

Nicht anfassen: `index.html` (die zwei neuen Elemente baut `ui.js`), vorhandene Stildateien, `baustein.css`,
`knopf.js`, `src/loesungsplan.js`, `buehne.js`, `daten.js`, `fuehrung.js`, `spielstand.js`, vorhandene Werkzeuge.

## Schalter in der Adresse

| `?w2=` | Wirkung | «Aus» |
|---|---|---|
| `karte` | Teile 1 bis 4: Glaskarte, Auftritt, Zählen, «Weiter» leuchtet, Kapsel tritt zurück; Zeit klein hinter den Drehungen; Abschluss mit Satz und Linie | Stapel mit Hof wie heute |
| `zeit-best` | zu `karte`: Zeit nur bei neuer Bestzeit | Zeit immer klein |
| `zeit-gross` | zu `karte`: Zeit so gross wie die Drehungen, mit Einheit (gewinnt gegen `zeit-best`) | Zeit immer klein |
| `welt-wagen` | zu `karte`: Abschluss einer Welt mit dem Kleinen Wagen | Abschluss nur mit Satz und Linie |
| `rueckfahrt` | Kamera weicht am Abschluss einer Welt zurück (Versuch) | Kamera steht |
| `dorf-satz` | zu `karte`: im Dorf ein Satz, keine Zeit, keine Drehungen (gewählt, Entscheid 6 für die Karte) | Dorf wie ein Level |
| `dorf-uebersicht` | Bestwerte der Übungen auch in der Übersicht verborgen | Übersicht wie heute |
| `glocke` | Glockenton, wenn die Karte steht | stumm wie heute |
| `p6b` | `karte`, `welt-wagen` und `dorf-satz` | – |

## Was zu bauen ist (Teile, je ein Commit)

- [ ] **1. Die Karte** (`karte`). In `w2-p6b.css`: `#solved` wird ein Raster in Glas (K1 bis K9), der Hof
  (`#solved::before`) entfällt. Die vorhandenen Elemente bleiben mit ihren Kennungen (`#solved-msg`, `#solved-best`,
  `#solved-stats`, `#btn-next`; Proben lesen sie); `ui.init` baut unter dem Schalter zwei weitere davor, beide leer und
  `hidden`: `#solved-wagen` (`aria-hidden`) und `#solved-satz`. Anordnung über benannte Flächen des Rasters
  (`"wagen wagen" "satz satz" "msg stats" "best best" "knopf knopf"`), keine weiteren Hüllen. `#btn-next` bekommt
  `.k-haupt` (07) und füllt die Innenbreite. Feste Zeilenhöhen in Pixeln (die natürliche Zeilenhöhe der Schrift würde
  die Karte um rund 10 Punkte strecken). `geloestTexte` baut `#solved-stats` unter dem Schalter neu: zuerst die
  Drehungen (Zahl, Einheit), dahinter klein die Zeit (K4, K5); mit `zeit-best` die Zeit nur, wenn `neueBestzeit`
  gilt; mit `zeit-gross` beide wie heute, Drehungen zuerst. Die Bestmarke steht in `#solved-best` als eigene Zeile
  (K9), die bessere Zahl trägt weiter `.best`. `#solved` bleibt `pointer-events: none` ausser dem Knopf: ein Tipp auf
  das Glas fällt aufs Brett durch (und löst Teil 3 aus). Die Kapsel tritt zurück (K13).
- [ ] **2. Auftritt und Zählen** (`karte`). `ui.showSolved(index, stats, { auftritt })`; nur der Aufruf aus
  `celebration.update` setzt `auftritt`. Die Karte hebt sich nach K10, die Zahlen folgen nach K11, nur die Drehungen
  zählen hoch. Die zählende Zahl ist `aria-hidden`, der Endwert steht vom ersten Bild an als nur vorlesbarer Text
  daneben (`#solved` ist `aria-live`; Vorbild `.ueb-sr` der Übersicht). **«Weiter» wirkt ab dem ersten Bild.**
  Ohne `auftritt` (Rückkehr aus Menü oder Übersicht, Sprachwechsel), unter «weniger Bewegung» und bei stehender Zeit
  (`FIXED_TIME`) steht alles sofort im Endzustand. Abgang wie heute (K12), ohne Weg.
- [ ] **3. «Weiter» antwortet auf den Tipp aufs Brett** (`karte`). `ui.weiterLeuchte()` ruft
  `knopfwerk.leuchte($('btn-next'), 300)` (K14). `eingabe.js` ruft es in `pointerup` bei jedem Tipp (kein Ziehen) auf
  die Szene, solange `ui.solvedVisible()` gilt: auf einen Stein zusätzlich zum Ring aus Welle 1, auf eine leere
  Stelle allein.
- [ ] **4. Stufe «Welt geschafft»** (`karte`, mit `welt-wagen` der Wagen). `story.geloestStufe()` gibt
  `{ stufe: 'level' | 'abschluss' | 'dorf', satz, weiter, wagen }`: `'abschluss'` genau dort, wo `solvedText()` heute
  den Satz eines Kapitels oder des Dorfs liefert (`ch.done`, `STORY_DORF.done`); `wagen` ist `null` (Dorf, kein
  Stern) oder `{ wach: [...], neu }` mit derselben Zuordnung und demselben Stand wie `fillPath`
  (`geschichte.js:1954`). Die Karte zeigt dann über Zeile 1 den Weltsatz und die Linie (K15), mit `welt-wagen` und
  einem Wagen darüber die kleine Sternfigur (K16), gezeichnet in `ui.js` aus `wagen.form` und `wagen.linien`
  (`geschichte/daten.js`), ohne die Zeichen der Welten und ohne Ränder. Zeile 1 behält «Gelöst» und die Zahlen.
  Aufbau in Takten (K17); **ein Tipp irgendwo oder Enter beendet den Aufbau sofort** und löst sonst nichts aus;
  «Weiter» ist bis dahin `inert`. Der neue Stern blitzt nur beim ersten Abschluss der Welt; mit `welt-wagen` zeigt
  die Leiste der Reise (`#story .path`) ihn dann schon wach, ohne `neu`. Das Erwachen des Sterns am Himmel bleibt.
  **Keine eigene Zeile für die Bestmarke in dieser Stufe** (die bessere Zahl ist hervorgehoben): Die Karte bliebe
  sonst nicht unter der Brettkante.
- [ ] **5. Rückfahrt der Kamera** (`rueckfahrt`, Versuch). Nur bei `'abschluss'` einer Welt: `cameraRig.feier` geht
  ab dem Akkord nach K18 von 1 auf 1,03 und bleibt bis «Weiter»; zurück auf 1 bei Wechsel, Neustart und «wieder
  verdreht», ohne Sprung. Nicht in Welten mit Halt vor dem Land (`cameraStop`, `kamera.js:59–68`), nicht unter
  «weniger Bewegung». Eine Multiplikation am Abstand in `updateCamera` (`kamera.js:160`), nichts je Bild sonst.
- [ ] **6. Dorf** (`dorf-satz`, `dorf-uebersicht`). Mit `dorf-satz` gibt `geloestStufe()` in den Übungen 1 bis 3
  `'dorf'` mit dem Satz `geschichte.dorf.geloest.<n>` (K19, K20); die Karte zeigt ihn in Zeile 1 über die ganze Breite, ohne
  Zeit, Drehungen und Bestmarke, darunter «Weiter». Nach Übung 4 wie heute «Das Dorf leuchtet» mit «In den Bergwald»
  in derselben Form. Ohne `dorf-satz` sind die Übungen Level-Karten mit «Gelöst» und Zahlen, das Ende des Dorfs ein
  `'abschluss'` ohne Wagen. Mit `dorf-uebersicht` zeigt die Übersicht an den Kacheln der Übungen und in der Summe des
  Dorfs keine Zeit und keine Drehungen (`uebersicht.js`, bei `mitZeit` und `mitDr`); gespeichert wird weiter.
- [ ] **7. Glocke** (`glocke`). `audio.glocke(when)` nach K21, ausgelöst beim Aufruf `ui.showSolved` aus der Feier,
  so dass sie klingt, wenn der Knopf steht (Level: nach dem Auftritt; Abschluss: am Takt des Knopfs).

## Wertetabelle

Masse in Punkten der Oberfläche bei 393 Breite, Höhen ab dem unteren Rand ohne Sicherheitsrand («safe»).

| Nr. | Was | Wert | Quelle |
|---|---|---|---|
| V1 | `#solved` heute | Unterkante `max(72px, calc(safe + 64px))`, Spalte mit 18 Abstand, `pointer-events: none`, Einblenden 0,9 s | gemessen im Code: `oberflaeche.css:217–225` |
| V2 | Abgang heute | 0,25 s | gemessen im Code: `oberflaeche.css:227` |
| V3 | Meldung heute | 12 px, Sperrung 0,6 em, Grossschrift | gemessen im Code: `oberflaeche.css:228` |
| V4 | Hof heute | `#solved::before` | gemessen im Code: `oberflaeche.css:230–235` |
| V5 | Zahlen heute | Abstand 28; Zahl 20 px, feste Ziffernbreite; Einheit 11 px, Sperrung 0,2 em | gemessen im Code: `oberflaeche.css:237–240` |
| V6 | «Weiter» heute | 12 px, Sperrung 0,18 em, Innenabstand 13 28, Rand rgba(232, 230, 240, 0.45), Fläche rgba(3, 3, 8, 0.55); «WEITER ZUM MEER» rund 189 × 44 | gemessen im Code: `oberflaeche.css:242–250`; Grösse gemessen im Referenzbild `poco-welt-1-nach` (Konzept: 112 × 44, das ist «WEITER» allein) |
| V7 | Bestmarke heute | 10 px, Sperrung 0,4 em | gemessen im Code: `oberflaeche.css:255–258` |
| V8 | Stapel heute | rund 120 hoch, Unterkante 72; «Weiter» 12 über der Tippfläche von «Neustart» (72 − 60) | Höhe gemessen im Referenzbild (Konzept: rund 115); Abstand gemessen im Code (Konzept: 13) |
| V9 | Zeitpunkt der Tafel | 0,9 s nach dem Akkord (`LOESUNG.tafelNach`), beim Würfel `CELEBRATE.panelDelay` 1,2 s; unter «weniger Bewegung» am Akkord | gemessen im Code: `src/loesungsplan.js`, `levelfluss.js:38` |
| V10 | Handy quer heute | Meldung als Zeile oben, Zahlen verborgen | gemessen im Code: `oberflaeche.css:266–278`, `geschichte.css:200` |
| V11 | Vordere Brettkante | rund 255 bis 258 | gemessen in den Referenzbildern `poco-welt-1-nach`, `poco-dorf-uebung-2` |
| K1 | Karte | Breite 361 (links und rechts 16; breiter Schirm: `min(361px, 100% - 32px)`, mittig), Unterkante `calc(max(16px, safe) + 64px)` = 80, Radius 16, Glas nach 07 (W11 bis W13), kein Hof | Konzept P6b; Unterkante wie das Band (07, W19) |
| K2 | Innenrand | oben und unten 12, seitlich 16, je mit dem Rand von 1 (`box-sizing: border-box`, `padding: 11px 15px`); Innenbreite 329 | gerechnet: nur so gehen 361 und 329 zusammen |
| K3 | Zeile 1, Meldung links | Höhe 24 (`line-height: 24px`), 15 px, Gewicht 400, Sperrung 0,16 em, Grossschrift, `var(--ink)` | Konzept P6b; Höhe gerechnet |
| K4 | Zeile 1, Drehungen rechts | Zahl 20 px mit fester Ziffernbreite, Einheit 11 px (Sperrung wie V5), dazwischen 6 | Konzept P6b; V5 |
| K5 | Zeile 1, Zeit | 13 px, feste Ziffernbreite, `var(--ink-leise)`, 12 hinter der Einheit, ohne das Wort «Zeit» (fürs Vorlesen mit) | Konzept P6b (13 px); Abstand und Farbe **Ausgangswert** |
| K6 | Abstand Zeile 1 zum Knopf | 14 | gerechnet aus K8 |
| K7 | «Weiter» | `.k-haupt` (07, W28), 329 × 48; Unterkante bei 92, also 32 über der Tippfläche von «Neustart» (60) | Konzept, Tabelle «unterer Rand» |
| K8 | Höhe der Karte, Level | 110 = 12 + 24 + 14 + 48 + 12; Oberkante 190 | Konzept (rund 110; «alles Tippbare zwischen 16 und 190») |
| K9 | Bestmarke | eigene Zeile zwischen Zeile 1 und Knopf: 11 px, Sperrung 0,3 em, Zeilenhöhe 16, 6 unter Zeile 1; Karte dann 132 | Konzept (11 px, eigene Zeile); Rest **Ausgangswert** |
| K10 | Auftritt | 12 Punkte von unten und Deckkraft 0 auf 1 in 420 ms, `cubic-bezier(0.16, 1, 0.3, 1)` | Konzept P6b |
| K11 | Zahlen | 120 ms nach der Karte, da in 200 ms; Drehungen zählen von 0 in 300 ms (auslaufend), Zeit steht | Konzept P6b; 200 ms **Ausgangswert** |
| K12 | Abgang | 0,25 s, nur Deckkraft | Konzept («bleibt»); V2 |
| K13 | Kapsel, solange die Karte steht | Deckkraft 0,55 (`html.w2-karte body.is-solved #controls`), über den vorhandenen Übergang von 0,6 s | Konzept, Tabelle; **Ausgangswert**, Wahl an der Vorschau |
| K14 | Aufleuchten von «Weiter» | einmal 300 ms: Rand `#fff` und 10 % Weiss über der Fläche (07, W22), kein Stauchen | Konzept (300 ms); Aussehen **Ausgangswert** |
| K15 | Abschluss: Weltsatz und Linie | Satz 16 px, Gewicht 300, Sperrung 0,24 em, Grossschrift, eine Zeile, mittig, Zeilenhöhe 20; darunter 8 bis Zeile 1, darin 4 unter dem Satz die Linie 120 × 1, mittig, in `var(--glas-rand)`; Karte 138, Oberkante 218 | Konzept P6b (Satz, Linie 120; «rund 140»); Abstände gerechnet |
| K16 | Abschluss: Wagen | wahre Form 24 hoch, damit 42 breit (`wagen.form` misst 112 × 64, Massstab 0,375), mittig, 4 über dem Satz; Sterne als Punkte von 3 (wach `var(--ink)`, schlafend 35 %), Linien 1 px zwischen wachen; der neue Stern wächst einmal auf das 2,2-Fache und zurück in 600 ms, seine Linie zieht sich in 400 ms; Karte 166, Oberkante 246 | Konzept P6b (24 hoch, 166); Form und Blitz **Ausgangswert** |
| K17 | Abschluss: Takte | Satz 0 ms, Linie 180 ms, Wagen 320 ms, Zeile 1 und Knopf 700 ms; jedes Teil da in 300 ms; Drehungen zählen ab 820 ms | Konzept P6b; 300 ms **Ausgangswert** |
| K18 | Rückfahrt | Abstand mal 1,03 in 900 ms ab dem Akkord, weich an beiden Enden | ../kritik/art-director.md P4; Konzept P6b (Versuch) |
| K19 | Dorf, Satz | 15 px, Gewicht 400, normale Schreibung, Sperrung 0,02 em, mittig über die Innenbreite, Zeilenhöhe 24; Karte 110 | Konzept P6b (15 px, normale Schreibung); Sperrung **Ausgangswert** |
| K20 | Dorf, Texte | `geschichte.dorf.geloest.1`: «Das Licht ist angekommen.» / «The light has arrived.»; `.2`: «Drei Farben aus einem Strahl.» / «Three colors from one beam.»; `.3`: «Jede Farbe an ihrem Platz.» / «Every color in its place.» | Gutachten spielfluss Z8; vom Nutzer gewählt (../texte-welle-2-wahl.md, 23.12.2026) |
| K21 | Glocke | `audio._bell(STERN_HZ[5], { when, gain: 0.022, attack: 0.004, decay: 1.6, partials: [[1, 1], [2, 0.14]], wet: 0.8 })` (880 Hz); `when` 0,42 s (Level) bzw. 1,0 s (Abschluss) | Konzept («leiser Glockenton»), animation B5; Zahlen **Ausgangswert** für die Hörprobe |

## Wo das Konzept nicht aufging

- **«Weiter» heute 13 Punkte über «Neustart»:** Im Code sind es 12 (V8). Der Knopf ist heute nicht 112 breit, sondern
  je nach Text bis rund 189 (V6).
- **361 breit und Knopf 329 breit:** geht nur auf, wenn der Rand von 1 zum Innenrand von 16 zählt (K2); sonst wäre
  der Knopf 327.
- **«Rund 110» und «rund 166»:** gehen nur mit festen Zeilenhöhen auf (K3, K8, K15, K16). Mit der natürlichen
  Zeilenhöhe der Schrift würde der Abschluss rund 172 bis 176 hoch und stiesse an die vordere Brettkante (V11). Mit
  166 bleiben 9 bis 12 Punkte Luft (Konzept: 3 bis 12).
- **Bestmarke am Abschluss:** Die eigene Zeile (22 mehr) läge mit 188 über der Brettkante. Am Abschluss gibt es sie
  nicht, die bessere Zahl bleibt hervorgehoben (Teil 4).
- **«Kleiner Wagen als Leiste, 24 hoch»:** In wahrer Form ist der Wagen bei 24 Höhe nur 42 breit. Die Zeichen der
  Welten haben darin keinen Platz; gebaut wird eine kleine Sternfigur aus Punkten und Linien (K16), nicht `fillPath`
  (das zeichnet mit Rändern und Zeichen von 19 px).
- **Abschluss ohne Wagen:** 166 − 24 − 4 = 138 (Konzept: «rund 140»).
- **Ein langer Satz in Zeile 1:** «DIE PLANETEN SCHIMMERN» oder «DAS DORF LEUCHTET» passen in 15 px nicht neben die
  Zahlen (rund 257 + 155 gegen 329). Darum bekommt jeder Abschluss, auch das Ende des Dorfs, die Stufe mit eigenem
  Satz; es gibt keinen Zustand «Karte ohne Stufe».
- **«Der Stern blitzt hier oder in der Reise»:** gebaut ist «hier» (mit `welt-wagen`), die Leiste der Reise zeigt ihn
  dann wach. Ohne `welt-wagen` blitzt er wie heute in der Reise.
- **Weltsatz auf Englisch:** «THE DESERT IS SHIMMERING» (24 Zeichen) ist bei 16 px und 0,24 em auf rund 313 von 329
  geschätzt. Passt er im Standbild nicht in eine Zeile, gilt für alle Weltsätze die Sperrung 0,18 em (beide Werte in
  die Antwort).

## Zustände und Sonderfälle

- **Level in der Geschichte:** Meldung «Gelöst», Drehungen, Zeit, «Weiter» (oder «Zur Übersicht» beim Wiederholen).
- **Abschluss einer Welt:** Teil 4. Auch beim Wiederholen von Level 10 dieselbe Stufe, dann ohne Blitz (der Stern ist
  schon wach). Nach der letzten Welt dieselbe Stufe mit dem ganzen Wagen; das Finale selbst bleibt unberührt.
- **Im Dorf:** Teil 6. Der Satz je Übung ist gewählt (23.12.2026); bis zur Abnahme der Vorschau bleibt ohne `dorf-satz` die heutige
  Meldung mit Zahlen.
- **Ausserhalb der Geschichte** (`next.hidden`): Karte nur mit Zeile 1 («Level gelöst», Zahlen), 48 hoch.
- **Würfel-Level:** dieselbe Karte, Zeitpunkt wie heute (V9).
- **«Weniger Bewegung»:** Karte, Zahlen und alle Takte des Abschlusses stehen sofort; kein Zählen, kein Blitz (der
  neue Stern steht wach), keine Rückfahrt.
- **Geschütztes gelöstes Brett (Welle 1):** unverändert; der Tipp darauf dreht nichts, zeigt den Ring und lässt
  «Weiter» aufleuchten. «Neustart» wirkt weiter, auch bei Deckkraft 0,55.
- **«Wieder verdreht», Neustart, Wechsel während des Auftritts oder Aufbaus:** Karte weg wie heute, laufendes Zählen
  und Takte abgebrochen, beim nächsten Lösen von vorn.
- **Rückkehr aus Menü oder Übersicht** (`story.resume`): Karte steht sofort im Endzustand, ohne Auftritt.
- **Sprachwechsel bei stehender Karte:** alle Texte der Karte folgen (`ui.sprachwechsel`), auch der nur vorlesbare
  Endwert; nichts in der alten Sprache bleibt im Dokument.
- **Handy quer** (V10): Anordnung wie heute, ohne Glas und ohne Wagen. Alle Regeln der Karte gelten nur ausserhalb
  von `@media (max-height: 500px)`; am Abschluss steht dort der Weltsatz an der Stelle der Meldung. Prüfen, dass das
  Skript von `index.html` die Abfrage mit Pixelwert auch in der verneinten Form umrechnet.
- **Desktop:** Karte 361 breit, mittig, gleiche Unterkante; Schweben am Knopf nach 07.
- **Englisch, längster Text:** Knopf «BACK TO OVERVIEW», deutsch «WEITER ZU DEN STERNEN» (21 Zeichen, rund 218 von
  281 zwischen den Innenabständen); Weltsatz siehe oben; Dorf «Three colors from one beam.». Je ein Standbild.
- **Sicherheitsrand unten:** K1 hängt wie Band und Kapsel an `env(safe-area-inset-bottom)`.
- **Lange Zahlen:** «128 Drehungen» und «12:34» passen neben «GELÖST» (gerechnet rund 250 von 329). Mit `zeit-gross`
  sind es gerechnet rund 300 bei kurzen und rund 323 bei langen Zahlen: Bleiben zwischen Meldung und Zahlen weniger
  als 12 Punkte, fällt das Wort «Zeit» weg (fürs Vorlesen bleibt es).

## Was fest bleibt

- Die Zeitleiste des Lösungsmoments (`src/loesungsplan.js`) und der Zeitpunkt der Tafel (V9).
- Was «Weiter» tut, `ui.advance`, Enter als «Weiter», `story.preloadNext`, die Texte der Kapitel
  (`geschichte.kapitel.*`), `geloest.*`.
- `solvedText()` und der ganze alte Zweig ohne Schalter; die Kennungen `#solved-msg`, `#solved-best`,
  `#solved-stats`, `#btn-next`.
- Was gespeichert wird (Bestwerte auch im Dorf, Test `speicher`).
- Das Erwachen des Sterns am Himmel, die Reise, das Finale.
- Der Abgang in 0,25 s und die stehende Kopfzeile beim Wechsel (Welle 1).

## Nicht in diesem Auftrag

- Knöpfe, Kapsel, Bausteine, Ring (07); das Band und die Führung im Dorf (P5); die Kopfzeile (P6c); Prolog und
  Angebot (P7).
- Der Entscheid 6 für die Übersicht (die Sätze der Karte sind gewählt, K20).
- Die Rückfahrt in Welten mit Halt vor dem Land; ein Umbau der Reise oder der Bühne.
- Referenzbilder, Bildvergleich, Aufnahmen im Desktopformat über das eine Belegbild hinaus.

## Tests (gezielt, Regel «Gezielt prüfen» in `CLAUDE.md`)

Umsetzer, alles als leichte Läufe:

- `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/alle.mjs logic testschnittstelle texte typecheck
  geschichte loesungsplan speicher`. Dazu ein Node-Test für `geloestStufe()` (Level, Abschluss mit und ohne neuen
  Stern, Ende des Dorfs, Übungen mit und ohne `dorf-satz`), wo `tests/geschichte.test.mjs` die Geschichte schon ohne
  Browser fasst.
- `PRISMA_SCHALTER='w2=knoepfe,p6b,dorf-satz' LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node
  tests/sprachwechsel-probe.mjs` und einmal ohne Schalter.
- **Pixelvergleich ohne Schalter** (06, Regel 3), neue Datei `uebergabe/werkzeug/p6b-gleich.mjs`: «Gelöst» am Meer;
  «Gelöst» mit Bestmarke; Abschluss am Meer (Level 10); Dorf, Übung 1 gelöst; Ende des Dorfs; Übersicht auf der Seite
  des Dorfs; ein Level in Ruhe. Basis gegen eigenen Stand, Abweichung 0. Lässt sich eine Szene mit stehender Zeit
  nicht ruhig aufnehmen, sie weglassen und nennen.
- **Masse mit Schalter** (`masse.json`, Format Poco): Karte und jede Zeile in den drei Stufen, «Weiter», Abstand zu
  «Neustart», dazu **die vordere Brettkante am Abschluss jeder Welt und an einem Würfel-Level** gegen die Oberkante
  der Karte (Luft in Punkten; unter 3 ist ein Befund).

Nur der Reviewer, allein (die Karte kommt in der Feier, das kann den Bildtakt berühren):

- `PRISMA_SCHALTER='w2=knoepfe,p6b' sh tools/leise.sh timeout -k 30 900 node tests/brett-probe.mjs` und dasselbe mit
  `…,rueckfahrt`; je gegen die Basis, wenn eine Lücke kommt.
- `PRISMA_SCHALTER='w2=knoepfe,p6b' GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30 900 node
  tests/geschichte-probe.mjs --handy --welten 2` und `… --dorf --groesse 393x873 --dpr 2.75` mit `dorf-satz`. Die
  Probe liest am Ende einer Welt den Satz in `#solved-msg`; mit der Karte steht er in `#solved-satz`. Solche
  Meldungen sind erwartet: nicht anpassen, auflisten (die Prüfungen zieht der Aufräumauftrag nach der Wahl nach).

## Arbeitsweise

- Eigene Arbeitskopie vom Stand **nach** 07: `git worktree add ../prisma.worktrees/p6b -b feature/aussehen-p6b
  feature/aussehen` (sobald 07 dort zusammengeführt ist; sonst sagt die Leitung, von welchem Stand), dort `npm ci`.
- Commits im Branch sind erlaubt (je Teil einer, deutsch, im Stil des Verlaufs). **Kein Merge, kein Push.**
- `bilder/` und die vorhandenen Dateien unter `.scratch/aussehen/uebergabe/` nicht anfassen; neue Werkzeuge heissen
  `p6b-…`.

## Lieferung für die Vorschau

Nach 06, «Was jeder Umsetzer abliefert». Alle Aufnahmen «nachher» mit `knoepfe` dazu (die Karte steht auf der
Kapsel). Für die drei Fragen der Vorschau:

1. **Karte alt gegen neu** auf Meer, Wüste, Vulkan, Planeten: Drehbücher `geloest-meer`, `geloest-wueste`,
   `geloest-vulkan`, `geloest-planeten` (in `film.mjs` vorhanden: lösen, stehen lassen, aufs Brett tippen, «Weiter»),
   vorher ohne Schalter, nachher mit `w2=knoepfe,karte`. Dazu je ein Standbild im Format Poco. Empfehlung: neu.
2. **Zeit:** drei Standbilder desselben gelösten Levels mit `w2=knoepfe,karte`, `…,zeit-best` (einmal mit, einmal
   ohne neue Bestzeit) und `…,zeit-gross`. Empfehlung: klein hinter den Drehungen.
3. **Abschluss einer Welt:** Drehbuch `geloest-welt` mit `w2=knoepfe,karte` (Satz und Linie, 138),
   `w2=knoepfe,karte,welt-wagen` (166) und `…,welt-wagen,rueckfahrt`; dazu Standbilder mit dem längsten Weltsatz auf
   Deutsch und Englisch. Empfehlung: mit Wagen; die Rückfahrt nur, wenn am Poco nichts pumpt.

Dazu: `geloest-dorf` mit und ohne `dorf-satz`, Standbilder der Übungen 1 bis 3 und des Endes auf Deutsch und Englisch,
die Übersicht mit `dorf-uebersicht`, je ein Belegbild Handy quer und Desktop, ein Würfel-Level.

## Beobachtungsfragen für das Poco F4 GT (Ja oder Nein)

1. Meer und Wüste: Ist unter dem Brett kein dunkler Fleck mehr?
2. Läuft kein Strahl mehr durch die Schrift von «Gelöst»?
3. Trifft der Daumen «Weiter», ohne dass du hinsiehst?
4. Wirkt «Weiter» schon, während die Karte noch kommt?
5. Kommst du nie mehr aus Versehen auf «Neustart»?
6. Liest du die Drehungen auf einen Blick, und stört die kleine Zeit daneben nicht?
7. Ist das Hochzählen der Drehungen ruhig (kein Zappeln)?
8. Tipp aufs gelöste Brett: Siehst du, dass «Weiter» antwortet?
9. Findest du «Neustart» noch, wenn die Kapsel zurückgetreten ist?
10. Abschluss einer Welt: Ist er sichtbar grösser als ein gelöstes Level?
11. Erkennst du im kleinen Wagen, welcher Stern neu ist?
12. Bleibt am Abschluss die vordere Brettkante frei?
13. Rückfahrt (Versuch): Ist die Bewegung ruhig, ohne Pumpen?
14. Dorf mit Satz: Fehlen dir Zeit und Drehungen dort nicht?
15. Stockt nichts, wenn die Karte kommt (auch am Vulkan)?
16. Hörprobe (getrennt, `…,glocke`): Ist die Glocke leise und kommt sie, wenn die Karte steht?

## Abnahme

- Tests und Pixelvergleich grün, `masse.json` innerhalb 1 Punkt der Wertetabelle; Luft zur Brettkante in jeder Welt
  genannt.
- Review durch Fable an lückenlosen Filmen in Handygrösse; danach Vorschauseite und Wahl des Nutzers, zuletzt das Poco
  (Fragen 1 bis 15; Frage 16 in der Hörprobe).
- **Gelungen ist es** (Konzept), wenn auf Meer und Wüste kein dunkler Fleck mehr unter dem Brett liegt, kein Strahl
  durch die Schrift läuft, der Daumen «Weiter» blind trifft und der Abschluss einer Welt sichtbar grösser ist.

## Offene Fragen

Der Umsetzer baut mit der Vorgabe und fragt nicht zurück.

1. **Entscheid 6 (Zeit und Drehungen der Übungen).** Vorgabe: beide Seiten hinter Schaltern (`dorf-satz`,
   `dorf-uebersicht`). Seit der Textwahl vom 23.12.2026 ist der Satz auf der Karte gewählt (`dorf-satz` im Kurznamen);
   offen ist nur die Übersicht. Empfehlung an den Nutzer bleibt (a): überall weg.
2. **Steht «Gelöst» am Abschluss noch in Zeile 1?** Vorgabe: ja («dieselbe Karte mit zwei Zeilen darüber»).
3. **Wagen in wahrer Form (42 × 24) oder gestreckt?** Vorgabe: wahre Form. Ist der neue Stern am Poco nicht zu
   erkennen (Frage 11), ist die Alternative `karte` ohne Wagen, nicht ein grösserer Wagen (kein Platz).
4. **Tipp während des Aufbaus.** Vorgabe: beendet nur den Aufbau, auch wenn er dort landet, wo «Weiter» erscheinen
   wird.
5. **Abschluss beim Wiederholen.** Vorgabe: dieselbe Stufe wie beim ersten Mal, ohne Blitz.
6. **Punkt am Satzende im Dorf.** Die drei Sätze aus Z8 haben einen, «Das Dorf leuchtet» hat keinen. Vorgabe: so
   lassen; die Textseite gleicht an.
7. **Rückfahrt und die Probe «am Ende einer Welt beginnt nichts vor Weiter».** Vorgabe: Die Rückfahrt ist Teil der
   Feier, nicht der Reise. Meldet die Probe sie, entscheidet die Leitung.

## Comments

23.12.2026 (Fable): Geschrieben gegen `feature/aussehen` @ 536c3c9, nur gelesen und gerechnet, nichts ausgeführt.
Gemessen in zwei veralteten Referenzbildern (die Geometrie stimmt noch): Band auf 72, «Weiter» rund 189 × 44,
Stapel rund 120 hoch, vordere Brettkante bei rund 255 bis 258. Nicht geprüft: echte Textbreiten (alle Breiten sind
aus Zeichenzahl und Sperrung geschätzt), die Brettkante in den übrigen Welten und beim Würfel, welche Welten einen
Halt vor dem Land haben, ob eine Szene «gelöst» mit stehender Zeit ruhig aufzunehmen ist.

24.12.2026 (Fable): Nach der Textwahl des Nutzers (../texte-welle-2-wahl.md) nachgeführt: Die drei Sätze im Dorf
stehen unter `geschichte.dorf.geloest.1` bis `.3` (vorher `geloest.dorf.*`, Wortlaut gleich), `dorf-satz` gehört zum
Kurznamen `p6b`; offen bleibt nur `dorf-uebersicht`. Sonst nichts geändert.
