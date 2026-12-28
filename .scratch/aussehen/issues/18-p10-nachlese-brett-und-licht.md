# 18: P10 Nachlese Brett und Licht

**Status:** ready-for-agent
**Blocked by:** 15 (Nahtstellen)
**Blocks:** 20 (P9b: `levelfluss.js`), 22 (P8, zuletzt)

Rahmen, Schalter, Dateibesitz, Regeln und Lieferung stehen in `15-welle-3-nahtstellen.md`. Konzept: `spec.md`, «P10»
(Tabelle) und Zuschnitt vom 28.12. (Zeile 3). Kurzname: `p10`. Das Paket läuft neben 16, 19 und 21.

## Ziel

Die Reste an Steinen, Strahlen und Brett, die seit Welle 1 unter «zur 8 fehlt» stehen, einzeln zeigen und wählen
lassen: jeder Punkt ein Name, jeder am Handy vorher gegen nachher.

## Befunde

| Quelle (Gutachten vom 28.12., `gutachten/nacharbeit-2/`) | Befund | Punkt |
|---|---|---|
| elemente «Zur 8» 2 | Kardanringe, Pfeil des Kombinators, Füsse: alle unverändert zu fein | 1 |
| elemente «Filter», «Zur 8» 3 | Filter auf Sand: Farbe ja, Glas nein (Deckkraft 0,9, `elemente.js:1389`); Filter und Kristall fast gleich (Grün 90/194/80 gegen 104/205/81), es trennt nur der Bodenring, eine Haarlinie (0,008, `:1439`) | 2, 3 |
| elemente «Zur 8» 4 | Spiegelglas mit dem Himmel der Welt; Spiegel von der Kante | 4, 5 |
| elemente «Zur 8» 5, licht 5 | Fächer im Prisma im Bild nicht angekommen | 6 |
| licht «Zur 8» 2 | Rot und Blau sind auf Sand satte Bänder ohne heissen Kern (Blau im Kern 125/131/241) | 7 |
| licht «Zur 8» 3 | Weiss auf Sand rund 8 px breit, Blau rund 18 px (`ganz/welt-3-geloest.jpg`, Zeile 1100) | 8 |
| licht «Zur 8» 4 | Funken des Treffers gehen auf hellem Grund unter | 9 |
| animation «Welle 1, Neu 1 und 2» | Leeres Brett im Wechsel: Wüste 14,13–14,18 s, Planeten 12,26–12,31 s; Startpuls färbt die Teller auf Sand milchig (`film/welt-3-hoch/0927.jpg`) | 10, 11 |
| animation U-E1, «Zur 8» 2 | Welle der Schlusswelten: Planeten Doppelring 7,65–8,35 s, Linien glühen bis rund 8,6 s; Sterne bei 28,79 s nichts mehr; der Vulkan glüht über 1 s. Ob Nachglühen allein reicht, bezweifelt das Gutachten | 12, 13 |
| welle-1 animation Neu 4; welle-2 animation Vorschlag 5 | «Loch vor der Welle» auf Sand; laut Gutachten vom 26.12. «weitgehend zu und kann entfallen» | 14 |

## Umfang

Alles hinter Schaltern; kein Punkt ohne. Die Namen werden beim Laden gelesen (Geometrien und Shader entstehen
einmal), darum gilt jeder Wert für die ganze Sitzung. «Heller Grund» heisst überall `weltwerte.uWeltHell` (Meer,
Wüste; im Dorf, wo der Code es heute schon mitnimmt).

**Zu den Massen der Spec, am Code geprüft:** `SCHIENE` (`elemente.js:604`) hält fest, dass am Handy «eine Linie unter
0,026 zerfällt». Die Spec nennt für Ringe, Band und Füsse 0,02 und 0,03, ohne zu sagen, ob Halbmesser oder
Durchmesser. Massgeblich ist darum die sichtbare Breite: **keine Linie unter 0,03**. Wo das von der Spec abweicht,
steht es dabei.

1. **`fein`: feine Teile auf Mindestgrösse.** Formen bleiben (Entscheid des Nutzers).
   - Kardanringe: `TorusGeometry(0.26, 0.01, 8, 64)` (`:1488`), Rohr-Halbmesser 0,01 → **0,02** (Durchmesser 0,04; die
     Spec meint mit «Rohrstärke 0,02» das zweite Argument, der Durchmesser ist heute schon 0,02).
   - Füsse des Spiegels: `CylinderGeometry(0.012, 0.016, …)` (`:638`), Durchmesser 0,024/0,032 → **0,03/0,036**
     (Halbmesser 0,015/0,018). Als Halbmesser gelesen wären 0,03 so dick wie die Schiene breit ist (0,06): nicht bauen.
   - Pfeil des Kombinators: `makePfeil` (`:1532`), Massstab 1 → **1,5**, auf festem Sockel `arrowScaleFixed` 0,75 →
     **1,1**. Die Spitze bleibt innerhalb des Strichrings (`tellerRadius − 0,05`), sonst `arrowAt` (0,3) nach innen.
   - **Gelungen, wenn** jede dieser Linien im Format des Poco in der Standardsicht mindestens 2 Gerätepixel breit ist
     (Ausschnitt 4-fach, vorher gegen nachher) und kein Teil ein anderes durchdringt.
2. **`filterband`: Bodenring des Filters als Band.** `TorusGeometry(0.19, 0.008, 8, 48)` (`:1439`) → flaches,
   geschlossenes Band um denselben Halbmesser, **0,03 breit** (Spec: 0,02; unter 0,026 zerfällt es), Farbe und
   Leuchten wie heute (`ringMat`). Es ist das Zeichen, das Filter und Kristall trennt: Im Bild «Sandkorn»
   (`oberflaeche/filter-wueste.jpg`) muss man den roten Filter neben dem roten Kristall am Ring unterscheiden.
3. **`filterglas`: Filter auf hellem Grund mit Durchsicht und Glanzpunkt.** `FILTER_SATT.glas` (`:1389`): `opacity`
   0,9 → **0,78**, `clearcoat` 0,6 → **1,0**, `specularIntensity` 0,6 → **1,0**; `envMapIntensity` bleibt 0,5 (der
   helle Himmel wüsche die Farbe sonst wieder aus, das war der Grund der Nacharbeit). Die Farbe bleibt satt: Grün im
   Körper höchstens 10 Prozent heller als heute (90/194/80). **`filterglas-klar`** (gewinnt): `opacity` **0,66**. Die
   Form bleibt (Entscheid). **Gelungen, wenn** der Sockel durch den Körper zu ahnen ist und eine Fläche einen
   Glanzpunkt trägt, ohne dass der Filter wieder weisslich wird.
4. **`zenit`: Spiegelglas mit dem Himmel der Welt.** `SPIEGELGLAS.zenit` (`:231`) 0,2 → **0,3**, `grenze` bleibt 0,45.
5. **`knauf` ⚠ (nur Vergleich; streift die Wahl «Schiene schmal und ruhig», die Kante bleibt die dunkelste Stufe):**
   matter Knauf, Halbmesser 0,04, an beiden Enden der Schiene (`flacherSpiegel`, `:630`), Material der Kante
   (`MAT.spiegelkante`), nichts heller. Gezeigt in Übung 1 und am Meer von der Kante.
6. **`faecher`: Fächer im Prisma.** `FAECHER` (`:1252`): `ruhe` 0,08 → **0,16**, `licht` 0,9 → **1,3**;
   **`faecher-stark`** (gewinnt): **0,24** und **1,6**. Bleibt unter der Bloom-Schwelle (kein Aufblühen im Bild).
   Der Fächer mischt additiv: Auf hellem Grund prüfen und im Bericht sagen, ob dort etwas ankommt; nicht umbauen.
7. **`kern`: heisser Kern für Rot und Blau auf hellem Grund.** `BEAM.satt` (`strahlen.js:64–65`), Faktor `kern`:
   Rot 0,35 → **0,6**, Blau 0,4 → **0,65**; **`kern-heiss`** (gewinnt): **0,85** und **0,9**. Der Kommentar dort
   nennt das Risiko: Additives Licht kippt über Sand ins Orange und ins helle Violett. **Gelungen, wenn** die Mitte
   des Strahls im Querschnitt sichtbar heller ist als sein Band (Helligkeit +15 Prozent oder mehr) und der Farbton im
   Kern um höchstens 8 Grad wandert (Messung an `welt-3`, Zeile 1100, und am Meer, Zeile 1200, wie im Gutachten).
8. **`weissbreit`: Weiss und Gelb auf hellem Grund so breit wie die Farben.** `BEAM_EVEN_HELL` (`strahlen.js:105`),
   Breite (erster Wert): Weiss 1 → **1,6**, Gelb 1 → **1,3** als Anfang; abgleichen wie dort beschrieben (Breite auf
   halber Stärke, sieben parallele Strahlen auf Strand und Wüste). **Gelungen, wenn** Weiss und Gelb 16–20 px breit
   sind, wo Blau 18 px misst, und der weisse Kern nicht ausfranst. Dunkle Bretter bleiben pixelgleich (der Shader
   mischt nach `uWeltHell`).
9. **`funken`: Funken des Treffers auf hellem Grund 1,5-mal so gross.** `sprueh` (`levelfluss.js:501`) gibt der
   Grösse (`FUNKEN.groesse` 2,5) den Faktor `1 + 0,5 · uWeltHell` mit; die Funken der Feier bleiben, wie sie sind.
10. **`naht`: Wechsel ohne leeres Brett.** **Berichtigung der Spec:** Sie will die erste Lampe 60 ms vor dem Ende
    des Abbaus. Es gibt aber nur ein Brett zur Zeit (`game.objects`; `updateFlow` ruft `enterLevel` erst nach
    `flow.dauer`, `levelfluss.js:761`); zwei Sätze Steine für 60 ms wären unverhältnismässig. Stattdessen: Der Aufbau
    beginnt mit Vorsprung (`flow.t` rund 0,03 s: die erste Lampe steht im ersten Bild bei rund 25 Prozent), und der
    Abbau endet, sobald das letzte Element unter 10 Prozent ist. `wechselplan.js` bleibt die Quelle der Zeiten.
    **Gelungen, wenn** in der Zeitspur je Bild (Grösse aller `game.objects`) kein Bild ohne ein Element über
    10 Prozent vorkommt (heute 50 ms) und «Weiter bis spielbar» nicht länger wird (±0,04 s).
11. **`startpuls`: Startpuls auf hellem Grund ohne milchige Teller.** `makeInteractive` (`eingabe.js:452–466`): Auf
    hellem Grund treibt der Puls den Lichtrand der Flächen nicht mehr (`lit = u.hover`), nur den Strichring, bis
    Stufe **1,8** (heute `+ pulse · 2,2`). Dunkle Bretter unverändert. (Das ist nicht das abgewählte `strichring`
    aus Welle 2; der Strichring selbst bleibt, wie er ist.)
12. **`nachgluehen`: Welle des Steinbretts.** `steinwelle` (`brett.js:82`): `band` 0,15 → **0,95** (eine Linie
    leuchtet ab der Ankunft des Rings knapp 1 s und klingt aus), `nach` 1 → **2**. Höchstens halb so hell wie ein
    Strahlkern, wie heute. Die Form «Kreis» bleibt.
13. **`steinstoff` (begrenzte Variante mit Risiko): Welle der Planeten und Sterne aus eigenem Stoff.** Hinter der
    Front leuchten die Adern des Schiefers als Sternenstaub auf (`steinAder`, schon im Shader, `STEIN_GLUT_GLSL`
    `brett.js:329`), rund 1,0 s abklingend, in der Farbe der Welle zu 60 Prozent mit Weiss gemischt; die Sterne in
    den Adern blitzen in dreieinhalb statt zwei von fünf Zellen und 1,2 statt 0,8 s. Verträgt sich mit
    `nachgluehen`. **Risiko:** zwei Texturzugriffe mehr je Bildpunkt des Bretts, solange die Welle läuft; der
    Reviewer misst die Bildzeit beim Lösen in Planeten und Sternen. Fällt weg, wenn dort ein Bild über 33 ms neu
    dazukommt. Nur dieser eine Eingriff in den Shader des Bretts; keine neuen Netze, keine Teilchen.
14. **`atem`: tieferes Einatmen auf hellem Grund.** `LOESUNG.strahlen` (`loesungsplan.js:8`) 0,7 → **0,5**, nur wo
    `uWeltHell > 0,5` (Anwendung in `celebration`, `levelfluss.js:404–415`). Das Gutachten vom 26.12. hält das Loch
    für weitgehend zu: zuletzt bauen, eine Zeile; an der Vorschau nur zeigen, wenn man den Unterschied im Film sieht.

## Nicht im Umfang

- Roter Rand des festen Spiegels im Kegel (Zuschnitt, Zeile 3): gehört zu `weigern` in `feld.js` und steht in
  Ticket 16 (`nein-voll`).
- Kristall mit Innenleben, klares Glas am Kombinator (zurückgestelltes Paket «Kristall und Glas»); die Kante der
  Spiegel (entschieden: dunkelste Stufe); Formen von Filter und Kombinator.
- Ruhender Strahl strömt, Schein von unten im Vulkan (licht 8, zurückgestellt); harter weisser Strich an der
  Brettkante der Planeten (licht 9), grauer Schleier des Prismas auf Sand, heller Fleck neben frontalen Spiegeln im
  All (elemente 5, 6): keinem Paket zugeordnet, bleiben.
- Töne der Welle (Ticket 22), Vignette (Ticket 20).

## Tests und Proben

- `wechselplan`, `loesungsplan`, `strahlzeit`, `logic`, `testschnittstelle`, `typecheck`. Neu als reine Rechnung
  prüfbar: der Vorsprung von `naht` (kein Zeitpunkt, an dem alle Elemente unter 10 Prozent liegen; Mutation: Vorsprung
  0), die Wahl der Werte je Name (ein Test je Variante: der zweite Name gewinnt).
- Mit jedem Namen einzeln und mit `w3=p10` startet das Spiel ohne Shaderfehler (`offline`, leicht); dunkle Bretter
  sind bei `kern`, `weissbreit`, `funken`, `startpuls`, `atem`, `filterglas` pixelgleich zur Basis (eigener
  Pixelvergleich, Bergwald und Planeten).
- Reviewer, allein: `brett-probe` (Mechanik, Wechsel, Lösen) ohne Schalter und mit `PRISMA_SCHALTER='w3=p10'`, je in
  Wüste und Planeten.

## Beleg

Nach `uebergabe/welle-3/p10/`: Pixelvergleich ohne Schalter (Regel 3 in 15); je Name ein Paar «vorher/nachher» im
Format des Poco: `fein`, `filterband`, `filterglas`, `zenit`, `knauf`, `faecher` als Nahaufnahme (4-fach) und im
ganzen Brett; `kern` und `weissbreit` mit Querschnitt als Zahlen (Breite in px, RGB der Mitte, Farbton); `funken`,
`naht`, `startpuls`, `nachgluehen`, `steinstoff`, `atem` als enge Bögen (Abstand 33 ms) und Kurzfilm, dazu die
Zeitspur von `naht` und die Zeiten «letzter Zug bis Karte» und «Weiter bis spielbar» gegen die Basis.

## An der Vorschau

Eine Seite wie bei der Nacharbeit, je Punkt vorher gegen nachher, der Nutzer wählt je Punkt: 1 feine Teile; 2 Band
am Filter; 3 Filter als Glas (zwei Stufen); 4 Himmel im Spiegelglas; 5 ⚠ Knauf (nur Vergleich); 6 Fächer (zwei
Stufen); 7 heisser Kern (zwei Stufen; kippt die Farbe?); 8 Weiss und Gelb breiter; 9 Funken; 10 Wechsel ohne Lücke;
11 Startpuls; 12 Nachglühen; 13 Sternenstaub in den Schlusswelten; 14 Einatmen.

## Bericht

Wie in 15, «Was jeder Umsetzer abliefert»; dazu je Name der gebaute Wert, wo er von diesem Ticket abweicht und
warum, die gemessenen Breiten und Farbtöne zu 7 und 8, und ob `faecher` auf hellem Grund überhaupt zu sehen ist.
