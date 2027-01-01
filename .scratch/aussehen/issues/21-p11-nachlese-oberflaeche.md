# 21: P11 Nachlese Oberfläche

**Status:** ready-for-agent
**Blocked by:** 15 (Nahtstellen)
**Blocks:** 20 (P9b: `bildschritte.js`), 22 (P8, zuletzt)

Rahmen, Schalter, Dateibesitz, Regeln und Lieferung stehen in `15-welle-3-nahtstellen.md`. Konzept: Zuschnitt vom
28.12. in `spec.md` (Zeile 6; das Paket ist neu, oben in der Spec steht dazu nichts). Kurzname: `p11`. Das Paket
läuft neben 16, 18 und 19.

## Ziel

Die Funde der Neubenotung zur Oberfläche, die in kein anderes Paket passen: Menü, Abschluss einer Welt, Sprachliste,
Kapsel unter der Karte, Übersicht, Kopfzeile vor unruhigem Hintergrund. Lauter kleine Dinge; zusammen der Unterschied
zwischen «sorgfältig» und «System».

## Befunde

| Quelle (Gutachten vom 28.12., `gutachten/nacharbeit-2/`) | Befund | Punkt |
|---|---|---|
| oberflaeche Neu 1 | Sternkarte des Menüs: Ring (rund 9 pt) steht 2 pt unter «4 / 10», atmet auf 1,25 und stösst an die Zahl; bei 360 × 640 berührt er den Schrägstrich in Ruhe (`schmal-menue.jpg`). Etiketten 9 px, in der Übersicht 10 px | 1 |
| oberflaeche Vorschlag 4, `STAND.md` | Vulkan: Lavaader durch «ZIELE»; Planeten: Planet hinter dem Titel. «Mit dem Schleier ist es ausgereizt» | 2 |
| animation Neu 4 | Abschluss einer Welt, alles zugleich: Karte 12,08 s, Wagen 12,18–12,41, Zahlen 12,25–12,48, Stern 12,45–12,65; «der Lohn für zehn Level dauert 0,55 s» | 3 |
| oberflaeche Neu 5, `STAND.md` | 8 pt zwischen Wagen und Satz, der Hof des neuen Sterns liegt auf dem «F» von «FLIMMERT» (`abschluss-wueste.jpg`); bei 360 × 640 deckt die Karte die vorderste Reihe samt Lampe (`schmal-abschluss.jpg`) | 4, 5 |
| oberflaeche Neu 4, animation Neu 4 | Pille «Neue Bestzeit»: Rahmen und Rundung wie der Knopf 15 pt darunter, sieht antippbar aus; steht ab dem ersten Bild (19,30 s) | 6 |
| oberflaeche Neu 2 | Sprachliste: Menü scheint durch (0,94), 8,7 pt vom rechten Rand statt 16; «DATENSCHUTZ» in 12 px Versalien lauter als jedes Etikett der Karte | 7, 8 |
| oberflaeche Neu 3 | Kapsel unter der Karte bei 55 Prozent: am Vulkan gehen die Zeichen unter, auf Sand und Meer ein Fleck (`film/abschluss-vulkan-hoch/0918.jpg`) | 9 |
| oberflaeche «Offen» | Prolog, Tafel 4: «ein.» allein auf der dritten Zeile (`prolog-tafel-4.jpg`) | 10 |
| animation 5 und Neu 5, `STAND.md` | Übersicht öffnen: zwei Kopfzeilen 25,13–25,21 s; schliessen: Kopfzeile und Kapsel 28,54–28,84 s vor leerem Himmel; danach 1,8 s nicht wieder zu öffnen | F1–F3 |
| oberflaeche Neu 6 | «POLARSTERN» und «STERNE» auf Grundlinien 2,5 pt auseinander (`uebersicht-je-dorf.jpg`, y 553 und 546 px) | F4 |
| `STAND.md` | `.ueb-haken`: gesetzt sind 13 px, die 16 wirkten nie | F5 |

## Umfang

### Ohne Schalter (eindeutige Fehler)

- **F1 Zwei Kopfzeilen beim Öffnen der Übersicht.** Wie C1 der Nacharbeit beim Schliessen: Der Schleier kommt
  sofort, die Schrift der Übersicht (`.ueb-kopf`) erst, wenn die Kopfzeile des Levels unter 10 Prozent ist. Zeitspur
  der beiden Deckkräfte: nie beide über 10 Prozent.
- **F2 Schliessen ohne leeren Himmel.** `story.resume` (`geschichte.js:673`) zeigt Kopfzeile und Kapsel sofort und
  senkt dann 1,8 s den Blick. Neu kommen beide erst, wenn das Brett im Bild ist (ab der halben Fahrt, rund 0,9 s),
  und blenden wie nach dem Fall ein (`imFall`, 560 ms). Die Fahrt selbst bleibt.
- **F3 Übersicht gleich wieder öffnen.** `toOverview` (`:499`) lehnt ab, solange `running` gilt, also während der
  ganzen Rückfahrt. Neu darf «Übersicht» die Rückfahrt abbrechen (`gazeRun` löst einen laufenden Blick ab), der Blick
  hebt sich von dort, wo er ist. **Grenze:** nur dieser eine Fall (Rückfahrt nach Schliessen); braucht es mehr als
  das Abbrechen des Blicks und ein Merkmal am Zustand, nicht bauen und berichten. Test in `geschichte`: schliessen,
  0,3 s später öffnen, Zeit und Bestwert des Levels bleiben richtig (`resume` verschiebt `startedAt`).
- **F4 Grundlinie in der Sternkarte der Übersicht.** `name()` in `uebersicht.js` (Aufrufe `:344` und `:366`): Stehen
  die Namen von Stern 6 und Polarstern beide über ihrem Stern und weniger als 4 px auseinander, bekommen sie
  dieselbe Grundlinie (die höhere).
- **F5 `.ueb-haken`:** die tote Angabe entfernen, das Bild bleibt (Pixelvergleich der Dorfseite).

### Hinter Schaltern

1. **`menuekarte`: Sternkarte des Menüs wie die der Übersicht.** `karteBild` (`menue.js:377`): Ring `max(7, 2.2 · s)`
   bleibt, Atmen 1,25 → **1,12** (`menue.css:115`); der Abstand des Etiketts (`abstand`, heute `clamp(2s + 8, 11,
   20)`) ist mindestens `ring · 1,12 + 6`. Etiketten hochkant 9 → **10 px**, die Zahl darunter 9 → **10 px**
   (`menue.css:230–231`). **Gelungen, wenn** bei 393 × 873 und 360 × 640 zwischen Ring am Scheitel und Zahl
   mindestens 3 px frei sind, kein Etikett ein anderes oder den Rand der Karte berührt («Bergwald» zuerst prüfen) und
   beide Karten nebeneinander gleich gesetzt sind.
2. **`kopfgrund` (begrenzte Variante mit Risiko): Kopfzeile am Vulkan und bei den Planeten.** Der Eingriff am
   Hintergrund ist ein Glied im letzten Bildschritt (`bildschritte.js`, FinalShader, bei der Vignette `:90–92`): Im
   Band unter der Kopfzeile wird das Bild vor dem Tonemapping gedämpft, `col *= 1 − uKopf · smoothstep(0.80, 0.90,
   uv.y)`; `uKopf` = **0,35** mal Anteil von Vulkan bzw. Sonnensystem (`skyTheme.weight`), sonst 0 (dann rechnet das
   Glied genau mal 1: ohne Schalter pixelgleich). **`kopfgrund-stark`** (gewinnt): **0,55**. Nur hochkant; quer 0.
   Der Schleier der Kopfzeile (`#hud::before`) bleibt. **Risiken:** (a) Es dämpft alles im Band, auch Steine und
   Strahlen, wenn man heranzoomt; (b) der Schritt läuft in jedem Bild: Der Reviewer misst die Bildzeit; (c) Lava und
   Planet werden nicht verschoben, nur leiser. Kommt die Ader trotzdem durch «ZIELE», im Bericht sagen; das Panorama
   wird nicht neu gerendert und die Bahn der Planeten nicht geändert. **Gelungen, wenn** «ZIELE» und der Titel an
   den zwei Stellen der Aufnahmen einen Kontrast von mindestens 4,5 zu 1 zum hellsten Pixel dahinter haben.
3. **`abschluss-takt`: Abschluss einer Welt gestaffelt.** Reihenfolge Zahlen, Wagen, Stern, zusammen rund 1,2 s:
   Karte und Satz ab 0 (wie heute); Zahlen blenden ab **120 ms** und zählen bis **420 ms**; der Wagen ab **420 ms**
   Stern für Stern (je 60 ms, die wachen zuerst); Linie und Blitz des neuen Sterns ab **900 ms**, sein Hof hält bis
   rund 2,0 s. `KARTE` (`ui.js:54`): `aufbau` 500 → **1300**, `blitz` 520 → **900**; die Verzögerungen im CSS
   (`oberflaeche.css:361–366`) entsprechend. «Weiter» steht und wirkt weiter ab dem ersten Bild, ein Tipp daneben
   beendet den Aufbau sofort (`tippBeendet`). Nur am Abschluss; die Karte im Level bleibt.
4. **`abschluss-luft`: Hof frei vom Satz.** Zwischen Wagen und Satz 8 → **12 pt** (`#solved-wagen`,
   `margin-bottom` 4 → 8); die Karte wird dabei nicht höher («alle Höhen fest», `oberflaeche.css:297`): Die 4 pt
   kommen vom Abstand über «Weiter» (12 → 8). Der Hof des neuen Sterns überdeckt in Ruhe keinen Buchstaben und am
   Scheitel des Aufleuchtens (`karte-hof`, Massstab 1,9) höchstens 2 px; reicht die Luft nicht, Scheitel auf **1,5**.
   Prüfen an Meer und Wüste (`STAND.md`: «der Schein reicht bis an den Titel»).
5. **`abschluss-klein`: bei 360 × 640 keine verdeckte Brettreihe.** Unter 700 px Höhe steht der Wagen (24 px hoch)
   links neben dem Satz in derselben Zeile statt darüber; die Karte wird rund 38 px niedriger. **Gelungen, wenn** bei
   360 × 640 Lampe und Kristallfüsse der vordersten Reihe frei sind (`schmal-abschluss.jpg` als Vergleich) und der
   längste Satz (de und en) noch in die Zeile passt; sonst im Bericht sagen, was fehlt.
6. **`pille`: «Neue Bestzeit» als Abzeichen.** `#solved > .best` (`oberflaeche.css:322–326`): ohne Fläche und ohne
   Rand (`background-color` und `box-shadow` weg, `padding` 0), nur Stern und Schrift in #dfe4ff mit dem Schein von
   heute. Eigener Auftritt nach dem Zählen: ab **450 ms** in 240 ms von unten (6 px) und aus Deckkraft 0, der Stern
   davor von 1,6-fach auf 1. Am Abschluss einer Welt bleibt sie, wie heute, nur vorgelesen.
7. **`sprachliste`: deckend und auf dem Rand.** `.menue-sl` (`sprachliste.css`): Grund rgba(8, 8, 22, 0.94) →
   **rgb(8, 8, 22)**; `RAND` (`sprachliste.js:61`) 8 → **16**; die rechte Kante der Liste steht auf der rechten Kante
   des Schalters, aus dem sie kommt (heute rund 9 pt weiter aussen).
8. **`datenschutz-leise`:** `.menue-datenschutz` hochkant (`menue.css:240`): 12 px Versalien → **11 px, Gross- und
   Kleinschreibung, Sperrung 0,04 em**, Farbe wie heute (`--ink-leise`). Tippfläche (44 px) und Ort bleiben.
9. **`kapsel-ruhig`: abgeblendete Kapsel unter der Karte.** `body.is-solved :is(#controls, #btn-skip)`
   (`oberflaeche.css:368`): Die Kapsel behält ihr Glas (Deckkraft 1), nur ihre Zeichen gehen auf **0,45**; «Dorf
   überspringen» (nur Text) bleibt bei 0,55. Gilt für alle Kinder der Kapsel, auch für «Sicht zurück» aus Ticket 16.
10. **`tafelzeile`: kein Wort allein in der letzten Zeile des Prologs.** `text-wrap: pretty` an `#story .scene
    .line`. Alle fünf Tafeln in de und en bei 393 und 360 pt zeigen: Die Zahl der Zeilen bleibt je Tafel gleich
    (`.lines` ist mindestens zwei Zeilen hoch, der Hinweis darunter darf nicht springen).

## Nicht im Umfang

- «Das Dorf leuchtet» im Satz der Welten (oberflaeche Vorschlag 9): nicht im Zuschnitt; der Satz im Dorf ist am
  25.12. so gewählt (`dorf-satz`).
- Eine Glasdichte und eine Schriftleiter für alles (Vorschlag 6: gestrichen); zweite Zeile des Hauptknopfs.
- Übersicht: Legende über gesperrter Welt, leeres unteres Drittel der Dorfseite, Titel springt beim Wischen (sehr
  klein). Start und Menükopf (Ticket 19). Band und Karte im Dorf (Tickets 16, 17).
- Namen über den Knöpfen, «Schliessen» an anderem Ort, Zeit nur bei Bestzeit, Kopf ohne Grad (abgewählt).
- `position: relative` an `#solved-satz` und die Warteschlange von `tools/leise.sh` (`STAND.md`): bleiben auf der
  Aufräumliste.

## Tests und Proben

- `geschichte` (F2, F3: Reihenfolge Blick/Kopfzeile, erneutes Öffnen, Bestwert), `testschnittstelle`, `texte`,
  `typecheck`, `app`.
- Neu als reine Rechnung: Abstand des Etiketts in `karteBild` (für alle `s` von 0,8 bis 6: Ring am Scheitel plus
  3 px kleiner als der Abstand; Mutation: Atmen 1,25), die Takte von `abschluss-takt` (Blitz nach dem letzten Stern
  des Wagens, `aufbau` nach dem Blitz).
- Zeitspur statt Standbild (Regel 3 in 15) für F1, F2 und die Karte: ohne Schalter Deckkraft von Karte, Wagen,
  Zahlen und Stern je Bild wie auf der Basis.
- Reviewer, allein: `brett-probe` (Lösen) am Vulkan ohne Schalter und mit `PRISMA_SCHALTER='w3=p11'` (Bildzeit von
  `kopfgrund`); `geschichte-probe --handy` mit dem Schalter (Abschluss, Übersicht).

## Beleg

Nach `uebergabe/welle-3/p11/`: Pixelvergleich ohne Schalter (auch Vulkan und Planeten: `uKopf` 0); Menü und
Übersicht nebeneinander 4-fach, bei 393 und 360 pt, Ring am Scheitel; Kopfzeile am Vulkan und bei den Planeten in
drei Stufen mit Kontrast, dazu ein Bild herangezoomt mit einem Stein im Band; Abschluss von Meer, Wüste und Vulkan
als Film alt gegen neu und enger Bogen 0–2,2 s, bei 360 × 640 als Bild; Karte mit Pille als Bogen; Sprachliste offen
mit Kanten in px; Kapsel unter der Karte in allen sechs Welten; Tafeln 1–5 in de und en; Zeitspuren zu F1 und F2.

## An der Vorschau

1. Sternkarte des Menüs: ja oder nein.
2. Kopfzeile am Vulkan und bei den Planeten: wie heute, 0,35 oder 0,55? Stört die Dämpfung beim Heranzoomen?
3. Abschluss gestaffelt: Fühlt es sich wie Lohn an oder wie Warten?
4. Mehr Luft um den Wagen; Karte auf kleinen Handys mit Wagen neben dem Satz.
5. Pille ohne Rahmen mit eigenem Auftritt.
6. Sprachliste; «Datenschutz» leiser.
7. Kapsel unter der Karte: Glas dicht, Zeichen leiser.
8. Umbruch der Tafeln.

## Bericht

Wie in 15, «Was jeder Umsetzer abliefert»; dazu die gemessenen Abstände zu 1 und 4, die Kontraste zu 2 je Stufe, die
Höhe der Karte bei 360 × 640 vorher und nachher und, was an F3 gebaut oder gelassen wurde.
