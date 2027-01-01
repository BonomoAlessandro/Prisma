# Gutachten «Steuerung», Stand nach Welle 1 (23.12.2026, feature/aussehen e04ec31, nur Handy)

**Note neu: 7** (21.12.2026: 6). Massstab unverändert (1 = Hobby, 10 = Spitzenstudio). Belege ab `.scratch/aussehen/uebergabe/`.

## Urteil

Die Drehung hat jetzt Gewicht, und ihre Antwort kommt unter dem Finger hervor: Das Drehteil ist nach rund 70 ms im Ziel, schwingt 5 Grad über, und ein Ring läuft 0,35 s lang bis rund 45 px Halbmesser aus. Der neue Strahl startet 100 ms früher als vorher (70 statt 170 ms nach dem Loslassen). Auf dunklen Brettern ist das auf 390 px Breite klar zu sehen, auch die Weigerung (roter Ring, Wackeln). Der Lösungsmoment ist geschützt, der Neustart dauert 1,6 statt 2,4 s, der Füllring beim langen Drücken ist gebaut. Zur 8 fehlt die Schicht, die man am Handy in der Hand hat: Haptik gibt es im fertigen Stand gar keine (das Modul hat kein Gerät, und der frühere eine Tick beim langen Drücken ist weg), die Töne hat niemand gehört, beim Aufsetzen des Fingers liegt die Antwort weiter unter der Kuppe, und auf Sand trägt die rote Welle der Weigerung nicht. Kamera, Knöpfe und Hilfe ohne Dorf sind unverändert (spätere Wellen). Haptik und Töne habe ich mit null gewertet; halten beide am Gerät, was der Code verspricht, sehe ich einen halben Punkt mehr.

## Messung

Fertiger Stand, Filmuhr (`neu/film/…/tipps.json`, `zeiten.json`). Das Werkzeug schickt Aufsetzen und Loslassen direkt nacheinander (`werkzeug/spiel.mjs:51-52`); Druckzustand und Füllring kommen in diesen Filmen darum nicht vor.

| Film, Tipp | Tipp | erste sichtbare Antwort | Abstand | weiter |
|---|---|---|---|---|
| weigern-sand-hoch, Lampe | 1,267 | 1,350 (Ring, Wackeln) | 83 ms | Ring bis etwa 1,60, Wackeln bis 1,68 |
| weigern-sand-hoch, fester Spiegel | 2,934 | 3,017 | 83 ms | Ring erkennbar bis 3,13, Wackeln bis 3,30 |
| weigern-dunkel-hoch, Lampe | 1,283 | 1,367 | 84 ms | Ring kräftig bis 1,63 |
| weigern-dunkel-hoch, fester Spiegel | 2,950 | 3,034 | 84 ms | Ring bis 3,33 |
| weigern-sand-hoch, Drehung | 4,567 | 4,650 (Spiegel dreht) | 83 ms | im Ziel 4,72; Ring 4,73 bis 5,05 |
| weigern-dunkel-hoch, Drehung | 4,617 | 4,700 (Prisma), Ring 4,767 | 83 / 150 ms | neue Strahlen 4,78 bis 4,83; Ring bis 5,08 |

Die 83 ms sind eine Obergrenze: In allen sechs Fällen liegen genau zwei Bilder im Ruhetakt (2 × 33 ms) vor der Antwort, das ist der Weg der Aufnahme (zwei CDP-Aufrufe, Zeitstempel des zuletzt empfangenen Bilds). Im Spiel selbst gemessen, je Bild in der Seite, am Vorschau-Stand vom 22.12. mit Drehung 5 Grad (`material/drehen/fuellring2/film/tippdauer-hoch/messung.json`, fünf Tipps; Werte im fertigen Code gleich, `src/drehwerte.js:17-21`): Strichring auf 1,8 im ersten Bild nach dem Aufsetzen (13 bis 17 ms); Drehbeginn im ersten Bild nach dem Loslassen (15 bis 18 ms); Einrasten mit Ringblitz und Bodenring 81 bis 83 ms nach dem Loslassen; Bodenring sichtbar bis 416 ms; Füllring ab 197 bis 202 ms nach dem Aufsetzen, voll deckend ab 263 ms, Zurückdrehen bei 472 ms. Lücken im Bildtakt um die Tipps gibt es keine mehr (höchstens 34 ms; am 21.12. 120 bis 450 ms, damals auf dem alten Rechner).

Für einen üblichen Tipp von rund 110 ms heisst das: Die erste Antwort, die neben einer Fingerkuppe (25 bis 28 px Halbmesser) zu sehen ist, kommt rund 200 bis 240 ms nach dem Aufsetzen, also 80 bis 130 ms nach dem Loslassen (aus den Werten gerechnet: Ring über 30 px rund 45 ms nach dem Einrasten, dann noch 87 Prozent hell). Vorher gab es neben dem Finger nur den neuen Strahl, 170 ms nach dem Loslassen.

## Frühere Befunde

- **E1 Antwort erst beim Loslassen, Drehung ohne Gewicht: teilweise.** Gewicht behoben: `eng-drehung-sand.jpg` 4,65 bis 5,05 s, `eng-drehung-dunkel.jpg` 4,70 bis 5,08 s; Feder 5 Grad, Einrasten 70 ms (`src/drehwerte.js:19`, `src/seite/brett/feld.js:352-362`). Der Druckzustand ist da (13 bis 17 ms), am Handy aber nur der Strichring unter dem Finger; das Senken des Tellers gilt nur für die Maus (`src/seite/eingabe.js:379`). Tonpaar gebaut (`src/seite/ton.js:248-253`), ungehört.
- **E2 Zurückdrehen an unsichtbarer Schwelle, kein Rückgängig: teilweise.** Füllring gebaut: 36 px Halbmesser, 3 px Strich, ab 180 ms (`eingabe.js:236-274`, `src/stil/oberflaeche.css:137-139`); zu sehen nur am Vorschau-Stand (`material/drehen/boegen/fuellring-t620.jpg`, 5,25 bis 5,49 s), im fertigen Stand zeigt ihn kein Film. Die Geste bei Bedarf zeigen: nicht gebaut (zurückgestellt). Rückgängig: zurückgestellt.
- **E4 Rückmeldung unter dem Finger, Weigerung unsichtbar: teilweise.** Drehung behoben: Der Ring ragt über das Fingerzeichen hinaus (`neu/film/bedienung-hoch/0537.jpg` und `0542.jpg`, 9,75 und 9,83 s; `welt-5-hoch/0129.jpg`). Weigerung auf dunklem Brett behoben (`eng-weigern-dunkel-lampe.jpg` 1,37 bis 1,65 s, `-spiegel.jpg` 3,03 bis 3,33 s). Auf Sand nur halb: Wackeln 0,22 rad ist zu sehen (rund 3 bis 4 px an den Ecken), die rote Welle ist blassrosa und nur von 3,02 bis 3,13 s erkennbar, also solange der Finger noch daraufliegt (`eng-weigern-sand-spiegel.jpg`, `bedienung-hoch/0331.jpg`). Verrutschtes Tippen: unverändert 10 px (`eingabe.js:24`), kein Film.
- **E6 Kamera im Hochformat: offen, nicht Teil von Welle 1 (P9, Welle 3).** `boegen/bedienung-hoch-uebersicht.jpg`: von 2 bis 15 s ist das Brett rechts angeschnitten; `bedienung-hoch/0331.jpg`: Lampe am rechten Rand halb aus dem Bild. Kein Griff zurück.
- **E3 Neustart: teilweise (Nebenwirkung von P4a).** Tipp 15,318 s, Elemente stehen bei rund 16,1 s, Strahlen fertig bei 16,9 s: 1,6 statt 2,4 s (`bedienung-hoch/0918.jpg`, `0966.jpg`). Die Kamera fliegt weiter zurück (`src/seite/levelfluss.js:611`), kein Rückweg. «Zurückspulen» ist zurückgestellt.
- **E5 Haptik: offen.** Aufrufe für Einrasten, Treffer, Weigerung und gelöst sind gebaut (`feld.js:280`, `379`, `436`; `levelfluss.js:442`), aber `haptik.geraet` ist `null` (`src/seite/haptik.js:14`), das Paket fehlt in `package.json`, die Berechtigung im Manifest. Es vibriert heute nirgends.
- **E7 Schweben mit der Maus:** Desktop, nicht beurteilt.
- **E8 Knöpfe unten rechts: offen, nicht Teil von Welle 1 (P6, Welle 2).** Auf Sand weiter kaum zu finden (`weigern-sand-hoch/0242.jpg`, `bedienung-hoch/0918.jpg`), kein Druckzustand.
- **E9 Tastatur und Gamepad:** Desktop, PLAN 5.1, nicht beurteilt.
- **E10 Tippen im Aufbau: behoben laut Code, im fertigen Stand ohne Film.** Jedes Element ist bedienbar, sobald es selbst steht, vorher zeigt es den Druckzustand (`levelfluss.js:579-583`, `feld.js:308-313`).
- **U-G1 Lösungsmoment ungeschützt: behoben.** Gesperrt ab der lösenden Drehung bis «Weiter» oder Neustart (`feld.js:300`, `308-309`; Probe `tests/interaction-probe.js:112-127`; Vorschau-Stand `material/drehen/boegen/nachher-zu-schutz-hoch.jpg`).
- **U-G2 Hinweis ohne Dorf: offen, zurückgestellt** («Hilfe in den Welten»).

## Neu aufgefallen

1. **Der frühere Tick beim langen Drücken ist weg.** `navigator.vibrate(12)` (alt `eingabe.js:323`) wurde entfernt, der Ersatz hat kein Gerät. Im Browser auf Android ist das ein Rückschritt.
2. **Totes Tippen auf dem gelösten Brett.** Ein drehbares Element zeigt dort nur den Druckzustand unter dem Finger, beim Loslassen geschieht nichts (`eingabe.js:517`, `588-593`); am Vorschau-Stand sind die Bilder nach dem Tipp gleich (`nachher-zu-schutz-hoch.jpg` 3,45 bis 3,72 s, `nachher-zu-tafel-hoch.jpg` 5,45 bis 6,38 s). Nichts weist auf «Weiter».
3. **«Ja» und «Nein» haben dieselbe Form.** Auslaufender Ring und rote Welle teilen Grösse und Dauer (`drehwerte.js:21`, `eingabe.js:226-230`) und unterscheiden sich nur in der Farbe; auf Sand ist das weiss gegen blassrosa.
4. **Die Antworten sind additives Licht.** Auf Sand ist der weisse Ring mässig, der rote schwach; auf dunklen Brettern beide kräftig. Dasselbe gilt im Dorf bei halber Stärke: gut sichtbar (`uebung-1-hoch/0340.jpg`).
5. **Übung 1, Schritt «Drücke lang»:** Im Film lösen drei gewöhnliche Tipps den Schritt (11,07, 13,85 und 16,65 s, `uebung-1-hoch/0843.jpg`); das lange Drücken muss man dort nie ausführen. Kein Film des fertigen Stands zeigt ein langes Drücken.

## Was zur 8 fehlt (nach Wirkung am Handy)

1. **Haptik anschliessen und auf dem Poco abstimmen, dabei die Töne anhören.** `@capacitor/haptics` einbinden und `haptik.geraet` setzen, Berechtigung zum Vibrieren ins Manifest, im Browser `navigator.vibrate` als Rückfall (holt auch den verlorenen Tick zurück). Gehört zu Welle 1 (P3), vom Nutzer zurückgestellt: Nacharbeit, sobald die Bauumgebung steht.
2. **Weigerung auf hellen Brettern lesbar machen.** Die rote Welle dort nicht additiv, sondern deckend in sattem Dunkelrot, Beginn bei 0,7 statt 0,5 Einheiten (gleich ausserhalb der Kuppe), die ersten 120 ms volle Stärke; dazu eine eigene Form für «Nein» (zwei kurze Ringe statt einem). Nacharbeit Welle 1.
3. **Antwort beim Aufsetzen neben dem Finger.** Beim Drücken sofort ein feiner, ruhiger Ring knapp ausserhalb der Kuppe (0,65 Einheiten, rund 28 px, 40 Prozent hell, dasselbe Netz wie der auslaufende Ring), der beim Loslassen in den auslaufenden Ring übergeht und beim Ziehen in 120 ms erlischt. Nacharbeit Welle 1 (P3).
4. **Kamera im Hochformat.** Knopf «Sicht zurück», sobald die Sicht verdreht ist, und weiche Rasten. Geplant in Welle 3 (P9); fürs Handy lohnt es, das vorzuziehen.
5. **Knöpfe und «Weiter».** Kapsel und Druckzustand der Knopfreihe (P6, Welle 2); dazu als kleine Nacharbeit an Welle 1: Ein Tipp auf das gelöste Brett lässt «Weiter» einmal aufleuchten.

## Nicht geprüft

- Haptik und Töne (nur Code). Die echte Verzögerung des Touchscreens und die wahre Grösse der Fingerkuppe auf dem Poco.
- Druckzustand, Füllring, langes Drücken, Tippen im Aufbau und auf dem gelösten Brett im fertigen Stand: Dafür gibt es nur Filme des Vorschau-Stands vom 22.12. und die Bedienprobe (nicht von mir gestartet).
- Verrutschte Tipps, Tipps zwischen zwei Elementen, schnelle Tippfolgen, zwei Finger, Querformat, «weniger Bewegung», Würfel-Level.
- Helligkeit ohne Vergrösserung im Tageslicht: Die Bögen sind 1,5-fach vergrössert; auf Sand dürfte am Gerät weniger zu sehen sein als dort.
