# Review Skybox Wald (Ticket 06, Teil B)

**Urteil: freigegeben mit Auflagen.** Code, Daten und Prüfläufe sind in Ordnung, der neue Wald ist in beiden Formaten
schneller als der alte; offen ist eine harte Grenze der Spec (Ecken im Bild), die quer bei herausgezoomter Kamera um bis
zu 3,2 % gerissen wird und gemeldet und entschieden sein muss, dazu drei Nachträge an Messanleitung und `messwerte.md`.

Reviewer: Claude Fable 5.2, 2.1.2027. Geprüfter Stand `3656047`; während des Reviews kamen `ab74939`, `c331b03` und
`bbfe92f` dazu, alle nur unter `.scratch/` (geprüft mit `git diff --name-only 3656047..HEAD`). Die Läufe liefen auf
`bbfe92f`, die Arbeitskopie war davor und danach sauber (nur `bilder/` unversioniert). Am Code, an Daten und an
Referenzen habe ich nichts geändert.

Gelesen heisst im Folgenden: nur am Code oder an den Daten nachvollzogen. Gemessen heisst: von mir in diesem Review
gelaufen oder nachgerechnet.

## Befunde

### Muss

**M1. Grenze «Ecken der Instanzen im Bild höchstens 50 000» wird quer mit Zoom gerissen (gemessen).**
`.scratch/skybox-wald/spec.md:58`, `.scratch/skybox-wald/messwerte.md:160`, `src/seite/kamera.js:42` (`zoomMax: 1.25`).
`messwerte.md` nennt als höchste Zahl quer «über alle Winkel» 48 162. Gezählt wurde dort in 24 Drehungen und 4 Neigungen,
ohne den Zoom von Hand (zwei Finger, Faktor 0,8 bis 1,25). Meine Zählung im Spiel (844 × 390, wie `cullInstances`, 120
Drehungen × 10 Neigungen je Zoom; in der Ausgangsansicht deckt sie sich mit dem Spiel, 47 981):

| Zoom | höchste Zahl der Ecken | wo | Ansichten über 50 000 |
| --- | --- | --- | --- |
| 1 | 48 762 | Drehung 267°, Neigung 0,93 | 0 von 1200 |
| 1,25 (ganz herausgezoomt) | **51 619** | Drehung 69°, Neigung 0,83 | **43 von 1200** |
| 0,8 | 46 722 | Drehung 267°, Neigung 0,93 | 0 von 1200 |

Fehlerfall: Handy quer, mit zwei Fingern ganz herauszoomen, die Sicht auf etwa 70° drehen: 90 Instanzen und 51 619
Ecken im Bild. Hochkant bleibt alles weit darunter (höchstens 34 408, mit Zoom 1,25 37 865). Dreiecke höchstens 24 916
(Grenze 60 000).
Gewicht: klein. Der alte Wald hat quer schon in der Ausgangsansicht 108 120 Ecken im Bild, und die Bildzeit des neuen
ist quer tiefer als die des alten (unten). Die Spec verlangt aber, dass eine gerissene Grenze gemeldet und nicht still
hingenommen wird. Nötig ist darum kein Code, sondern ein Nachtrag in `messwerte.md` und ein Entscheid: die Grenze gilt
für Zoom 1 (dann so in die Spec), oder es fallen vier bis fünf nahe Fichten bzw. rund 1700 Ecken der Kulisse weg (das
hiesse neu exportieren und rendern). Ich empfehle den Entscheid für Zoom 1.
Nicht geprüft: Würfel-Level (dort ist `cameraRig.zoom` nicht 1, `src/seite/kamera.js:205`), falls sie je vor dem Wald
stehen.

### Soll

**S1. Die Anleitung zur Zeitmessung startet einen leichten Lauf.** `tests/himmel-kosten.js:3-5`,
`.scratch/skybox-wald/messwerte.md:8`. Der Kopf sagt «für Zeiten allein», der Aufruf darunter setzt aber
`LEISE_ART=leicht`. Damit läuft die Messung neben bis zu drei anderen leichten Läufen. Fehlerfall, so eingetreten:
Während meiner Messungen liefen leichte Läufe aus der Arbeitskopie `prisma-vulkan` («leise: warte auf laufende leichte
Läufe»); mit dem dokumentierten Aufruf wäre die Bildzeit neben ihnen gemessen worden. Vermutlich stammt daher auch
der Unterschied zur Endfassung in `messwerte.md` (quer 2,28 bis 2,35 ms, bei mir allein 2,15 bis 2,20 ms am selben
Stand). Für Zeiten den Aufruf ohne `LEISE_ART` dokumentieren, mit `LEISE_ART=leicht` nur zum Zählen.

**S2. Die Grenze für quer ist vom Hochformat abgeleitet.** `.scratch/skybox-wald/messwerte.md:118`, `:163`, `:165`,
`.scratch/skybox-wald/spec.md:62`. Die 2,31 ms sind «Wald alt hochkant plus 5 %». Der alte Wald quer braucht 2,35 ms
(gemessen, unten), die Grenze quer ist also 2,47 ms. Die Aussage «quer am Rahmen, ohne Reserve» stimmt nicht: Der neue
Wald liegt quer 7 % unter dem alten, nicht an dessen Grenze. In `messwerte.md` richtigstellen, sonst wird beim nächsten
Himmel an der falschen Zahl gespart.

**S3. Die Zählung über alle Winkel ist nicht im Repo und zu grob.** `.scratch/skybox-wald/messwerte.md:119`, `:160`.
`tests/himmel-kosten.js` zählt nur die Ausgangsansicht; womit die 48 162 gezählt wurden, liegt nicht im Repo. In 15°-
Schritten entgeht das Maximum (48 762 bei 3°-Schritten), und der Zoom fehlt ganz (M1). Mein Skript liegt unter
`C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\review-wald\winkel.js` (nur lesend, über
`tests/screenshot.mjs` wie `himmel-kosten.js`); es gehört nach `tests/` oder in `himmel-kosten.js`, wenn die Grenze
weiter gelten soll.

### Hinweis

- **H1. Das Budget im Schema kennt den Rahmen der Spec nicht.** `tools/sky-schema.mjs:34-41`: `baseBytes` 2 MB,
  `baseGpuMB` 64, `totalGpuMB` 300. Fehlerfall: Ein neu gepackter Wald mit 1,9 MB `base` oder 60 MB Grafikspeicher
  besteht `logic.test.mjs`, reisst aber den Rahmen (1,40 MB, 45 MB). Der Rahmen der Spec ist nur durch Nachmessen
  gesichert. Vorab gespeichert sind 3 826 796 von 4 500 000 Bytes (gerechnet).
- **H2. Kein Test hält fest, dass der Shader ohne `on` gleich bleibt.** `src/seite/himmel/skybox.js:1327`, `:1355`,
  `tests/logic.test.mjs:2447-2455`. Nachgerechnet: Ohne `on` liefert `phase` genau die Texte `0.08`, `0.3`, `0.12`,
  der Shader des Dorfs ist also Zeichen für Zeichen der alte; mit `on` 0.8 (Wald) `0.2133`, `0.8`, `0.32`. Der Test
  prüft nur Schema und dass das Dorf kein `on` hat. Eine Zeile, die diese drei Texte prüft, würde einen späteren Umbau
  der Formel fangen.
- **H3. `kopflos.py skybox` mit nur einer Zahl.** `tools/blender/kopflos.py:26`: `rest[schritt[1] == 'band']` greift
  beim ersten Streifen auf `rest[1]`. Fehlerfall: `… -- skybox forest 24` rendert das ganze Bild (Minuten) und bricht
  dann mit `IndexError` ab. Beide Zahlen verlangen oder die zweite aus der ersten ableiten.
- **H4. `vorschau.py` eingebunden ohne `--`.** `tools/blender/vorschau.py:24` liest `sys.argv.index('--')` auch beim
  Einbinden; Zeile 25 verspricht «eingebunden ohne Argumente». Fehlerfall: `modellblatt` aus dem MCP in einem Blender
  ohne `--` in der Kommandozeile wirft `ValueError`. Über `kopflos.py -- ruf …` geht es.
- **H5. Am Desktop läuft für den Wald neu der Pinsel.** `tools/blender/szenen/forest/skybox.json` (`brush`, `mobile: 0`),
  `src/seite/bildschritte.js:457`. Am Handy ist er aus (gemessen: 79 Aufrufe mit und ohne Pinsel), am Desktop gilt
  `QUALITY.brush`; der alte Wald hatte keinen. Kosten am Desktop nicht gemessen (nicht im Rahmen, Handy massgeblich).
- **H6. `toonInstances` und `mistSheets` nutzt keine Skybox mehr** (Register gelesen: Dorf, Wald, Strand, Vulkan, Wüste,
  Eishöhle). Code und Schema dazu sind nach der Abnahme toter Ballast; vorher nicht entfernen, der alte Wald braucht sie.
- **H7. Zeichenaufrufe genau an der Grenze** (79 von 79, hochkant und quer, gemessen). Jede weitere Ebene (E12, Lichter
  von Noas Dorf) reisst sie.
- **H8. README** nennt `tests/himmel-kosten.js`, `kopflos.py`, `vorschau.py` und die Option `on` noch nicht, auch nicht
  in der Tabelle leicht/allein (Teil C). Spec E7 nennt noch `#D9F06A`, die Daten haben `color [0.2, 0.27, 0.0]`
  (Entscheid im Ticket 06).
- **H9. `smoothstep` mit vertauschten Kanten** (`skybox.js:1355`, `smoothstep(0.3, 0.12, ph)`) ist nach GLSL nicht
  definiert. Das stand schon vor diesem Branch so und läuft am Poco; kein Befund dieses Diffs.

### In Ordnung (geprüft)

- **Option `on`** (`src/seite/himmel/skybox.js:1327`, `:1355`; Commit 3266ffc): einzige Änderung unter `src/` (5 Zeilen).
  Ohne Angabe identischer Shader (H2, nachgerechnet). Kein Uniform, keine Arbeit je Bild. Schema
  `tools/sky-schema.mjs:111`: optional, Zahl von 0.1 bis 0.9; `0`, `0.95`, `NaN`, Text und `null` fallen durch (Test
  bzw. gelesen).
- **Register und `sw.js`** (gemessen): `checkSkies` mit Dateien ohne Fehler, `orphans` leer, `backgrounds/forest/` enthält
  genau `base.efaca6d9.js` (1 165 584 Bytes) und `hd.efaca6d9.js` (2 364 915 Bytes), die alten `d51b502b` sind
  gelöscht. `SKIES = '855e0cfa'` in `sw.js` ist der Hash von `backgrounds/skies.js` (nachgerechnet). In `skies.js` ist
  nur die Zeile des Walds geändert. `board`, `layers`, `brush` und `air` im Register sind gleich wie in `skybox.json`.
  `base` enthält `flora` (6 Modelle, 205 Instanzen, Licht) und `schwarm` (48 Orte, alle im Ring 12 bis 24 m).
- **`tests/himmel-kosten.js`** misst, was es sagt: Es wartet auf den fertigen Himmel (`screenshot.mjs`, `skyReady`),
  rechnet 40 Bilder am Stück und schliesst mit `readPixels` ab; die Schleife des Spiels läuft währenddessen nicht.
  Gezählt wird wie im Spiel (`count` aus `cullInstances`). Allein gemessen streut es um ± 0,03 ms, das reicht für die
  5 %. Grenzen: nur Ausgangsansicht (S3), Grafikspeicher misst es nicht (der kommt gerechnet aus `pack.mjs`, nur
  Texturen).
- **`tools/blender/`**: `anime.py` und `wald_mcp.py` verhalten sich für die bestehenden Stile wie bisher (`nacht` nur im
  Stil `forest`, `plan()` ist der herausgezogene alte Code; gelesen). `kopflos.py` gibt Fehler weiter (kein `_later`).
  Ganz gelesen: `kopflos.py`, `vorschau.py`, `kulisse.py`, Diff von `anime.py`, `stile.py`, `wald_mcp.py`, in `szene.py`
  Gelände, Streuung und Export. Nur überflogen: `fichte.py`, `ferne.py`, Materialien und Unterwuchs in `szene.py`.
  Python gibt es auf diesem Rechner ausserhalb von Blender nicht, eine Syntaxprüfung lief darum nicht.
- **Aussehen, soweit es die Daten verraten**: E4 (205 von 400 Instanzen, 6 Modelle), E6 (kein `mistSheets`, kein
  `toonInstances`, kein `fog`), E7 (50 Partikel), E8 (`stars` 0.3, `starsAboveHorizon`, neu `starsFrom: 6`), E10
  (`mobile: 0`), E11 (`moss` wie in `messwerte.md`) stimmen mit der Spec überein.

## Kostenrahmen

| Grösse | Grenze | `messwerte.md` | Nachmessung | Urteil |
| --- | --- | --- | --- | --- |
| `base` | 1,40 MB | 1 165 584 Bytes | 1 165 584 (`ls`, `checkSkies`) | eingehalten |
| `hd` | 4,0 MB | 2 364 915 Bytes | 2 364 915 (`ls`, `checkSkies`) | eingehalten |
| Grafikspeicher base | Ziel 43, höchstens 45 MB | 43 | 43 im Register (gerechnet von `pack.mjs`, nicht gemessen) | eingehalten |
| Grafikspeicher hd | 214 MB | 214 | 214 im Register (ebenso) | eingehalten, ohne Reserve |
| Zeichenaufrufe (Handy, Ausgangsansicht) | 79 | 79, quer 79 | 79, quer 79 (gemessen) | eingehalten, ohne Reserve |
| Dreiecke der Ebenen im Bild | 60 000 | 14 594, quer 23 600 | gleich; höchstens 24 916 über Winkel und Zoom | eingehalten |
| Ecken der Instanzen im Bild | 50 000 | 26 693, quer 47 981, höchstens 48 162 | gleich; höchstens 48 762 bei Zoom 1, **51 619 bei Zoom 1,25** | Ausgangsansicht eingehalten, mit Zoom gerissen (M1) |
| bildfüllende durchsichtige Ebenen | 0 | 0 | Register: nur `paintedInstances` und `glowParticles` (gelesen) | eingehalten |
| zusätzliche Renderpässe am Handy | 0 | 0 | Aufrufe mit und ohne Pinsel gleich (gemessen) | eingehalten |
| Partikel | 50 | 50 | `count: 50` (gelesen) | eingehalten |
| Zeit je Bild | alt plus 5 % | hochkant 2,09 / 2,03, quer 2,28 / 2,31 ms | hochkant 2,07 gegen alt 2,16; quer 2,18 gegen alt 2,35 ms | eingehalten (S2) |
| Ruhe-Bildrate 30 (ADR 0009) | ungestört | – | 30,1 Bilder je Sekunde (zwei Proben) | eingehalten |
| keine Spiegelung (ADR 0010) | – | – | nicht gelaufen (`spiegel-probe` war nicht Teil des Auftrags) | nur gelesen |

## Prüfläufe

Alle über `tools/leise.sh` mit Zeitgrenze, aus `C:\workspace\custom\prisma`, Stand `bbfe92f`.

| Nr. | Aufruf | Ergebnis |
| --- | --- | --- |
| 1 | `LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 1800 node --test tests/logic.test.mjs` | grün, 2109 Tests, 28 s |
| 2 | `LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 5400 node tests/bildvergleich.mjs --nur welt-1-2 --sprache de --groesse handy,quer,poco` | wie erwartet rot: 6 von 15 Bildern, siehe unten |
| 3 | `LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 900 node tests/offline.mjs` | grün, 38 Prüfungen, «Offline-Test bestanden» |
| 4 | `GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30 900 node tests/leerlauf-probe.mjs --handy --sky forest` | OK. Ruhe 30,1 Bilder je Sekunde, Zeichnen im Mittel 3,89 ms; Eingabe 59,8, keine Lücke über 33 ms; 9 Eingaben, erstes Bild je im nächsten Bildschirmbild |
| 5 | `GPU=1 LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 900 node tests/ruhetakt-probe.mjs --nur wald` | OK. 30,1 von 60,3 Bildern je Sekunde, Grund «Ruhe», nichts hält die Schleife wach |
| 6 | `GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30 900 node tests/brett-probe.mjs` | **1 Fehler**, siehe unten; Mechanik, Netz, Menü, Reise grün (längste Lücke 97 ms) |
| 7 | `GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30 900 node tests/brett-probe.mjs --nur formen` (Wiederholung) | grün, «Brett: in Ordnung» |
| 8 | `GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=forest' sh tools/leise.sh timeout -k 30 420 node tests/screenshot.mjs <name> 844 390 500 "$(cat tests/himmel-kosten.js)"`, allein, ebenso mit `393 873`, je in der Arbeitskopie von `main` und im Branch | Zahlen im nächsten Abschnitt |
| 9 | wie 8 mit `LEISE_ART=leicht` und `winkel.js` statt `himmel-kosten.js` (nur zählen), 844 × 390 und 393 × 873 | Zahlen in M1 |

Nicht gelaufen: Bildvergleich `dorf` (der Shader des Dorfs ist nachgerechnet gleich), Englisch, `desktop`, alles mit
`--gpu`, `spiegel-probe`.

**Zu 2, Bildvergleich.** Rot sind genau `welt-1-vor` und `welt-1-nach` in `handy`, `quer` und `poco` (91 bis 96 % der
Pixel, grösste Abweichung 155 bis 171). Grün mit 0 abweichenden Pixeln sind `reise`, `welt-2-vor` und `welt-2-nach`
in allen drei Grössen: Der Strand und die Reise sind unberührt. Differenzbilder angesehen: `handy-welt-1-vor`,
`quer-welt-1-nach`; dazu Felder in Bild und Referenz ausgezählt (`handy-welt-1-vor`, grösste Abweichung eines Kanals):

| Feld | Mittel | grösste | Deutung |
| --- | --- | --- | --- |
| Himmel unter dem Brett | 101,6 | 137 | neuer Wald |
| leeres Feld des Bretts | 8,7 | 14 | Brettfarbe E11 |
| Ziel rot, Ziel blau, Quelle | 3,7 / 2,1 / 2,6 | 13 / 19 / 11 | Steine gleich; Rest vom Brett am Rand der Felder |
| Strahl weiss, Strahl blau | 4,9 / 2,5 | 13 / 11 | gleich; helle Pixel 204 gegen 203, 129 gegen 136 |
| Knopfleiste quer (deckend) | 3,1 | 16 | gleich |
| Knopfleiste und Kopfzeile hochkant | 9,5 / 16,6 | 100 / 51 | durchscheinend über neuem Grund; helle Pixel der Zeichen 66 gegen 67 und 49 gegen 48, gleiche Lage |

Steine, Strahlen, Schrift und Knöpfe stehen an derselben Stelle und haben dieselbe Form; was dort abweicht, ist der
Grund, der durchscheint. Abweichungen ausserhalb von Himmel und Brett habe ich keine gefunden. Ausgezählt ist nur ein
Bild, die andern fünf sind an den Differenzbildern bzw. gar nicht einzeln geprüft.

**Zu 6, `brett-probe`.** Ausgabe des Fehlers:

```
  FEHLER raisedBed → clay (flach-heraus): 144 Bilder, im Kernquader keine Lücke (höchstens 1 Pixel, Kernquader mindestens 8570)
1 Fehler
```

Ein Pixel in einem Bild beim Übergang vom Hochbeet zur Lehmterrasse. Die Wiederholung (Lauf 7) war grün, auch dieser
Übergang. Keines der beiden Bretter, kein Code unter `src/seite/brett/` und keine ihrer Daten sind im Branch geändert;
das Moosbrett war in beiden Läufen in allen Übergängen ohne Lücke. Ich werte es als Wackler, der nicht vom Branch kommt.
Auf `main` habe ich ihn nicht nachgestellt: Das ist also begründet, nicht gemessen.

## Bildzeit alter Wald gegen neu

`tests/himmel-kosten.js` vom Branch, Handy mit Pixelverhältnis 2 (`MOBILE=1 DPR=2.75`), Chrome auf der Grafikkarte,
allein (ohne `LEISE_ART`), direkt nacheinander in der Folge alt, neu, neu, alt, alt, neu, neu, alt (quer, 11:51 bis
11:53) und alt, neu, neu, alt (hochkant, 11:53 bis 11:54). Alt ist `main` (9c25935) in einer eigenen Arbeitskopie im
Scratchpad, am Ende wieder entfernt.

| | alt quer | neu quer | alt hochkant | neu hochkant |
| --- | --- | --- | --- | --- |
| Zeit je Bild, einzelne Läufe (ms) | 2,33 / 2,33 / 2,39 / 2,34 | 2,18 / 2,17 / 2,15 / 2,20 | 2,15 / 2,16 | 2,08 / 2,05 |
| Mittel (ms) | **2,35** | **2,18** | 2,16 | 2,07 |
| neu gegen alt | | −7 % | | −4 % |
| Grenze alt plus 5 % (ms) | 2,47 | | 2,26 | |
| Zeichenaufrufe | 79 | 79 | 79 | 79 |
| Modelle, Instanzen im Bild | 4, 384 | 6, 83 | 4, 118 | 6, 34 |
| Ecken der Instanzen im Bild | 108 120 | 47 981 | 33 118 | 26 693 |
| Dreiecke der Instanzen im Bild | 191 232 | 23 600 | 58 568 | 14 594 |
| Dreiecke ganzes Bild | 576 308 | 408 548 | 443 644 | 399 542 |
| Texturen | 21 | 21 | 21 | 21 |

Die Zählwerte des neuen Walds sind dieselben wie in `messwerte.md` (Endfassung). Die Zeiten liegen bei mir tiefer als
dort (quer 2,18 statt 2,28 bis 2,31 ms, siehe S1); vergleichbar sind nur die Läufe dieser Tabelle untereinander.
Vor dem ersten Lauf jeder Reihe wartete `leise.sh` auf fremde leichte Läufe und startete erst danach; während der
Messungen lief über `leise.sh` nichts anderes.

## Zu den beiden Vorgaben

- **Kosten:** erfüllt. Der neue Wald ist kleiner (`base` −19 %, `hd` −48 %), braucht gleich viel Grafikspeicher und
  gleich viele Aufrufe und rechnet hochkant 4 %, quer 7 % schneller als der alte; die Ruhe-Bildrate hält. Offen ist
  nur M1.
- **Aussehen:** Dazu sagt dieses Review nur, was Code und Daten verraten (oben); die Gestaltung ist in `pruefung-02.md`
  geprüft, am Ende urteilt der Nutzer am Poco.

Temporäres (Protokolle aller Läufe, `zeit.sh`, `winkel.js`) liegt unter
`C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\825133483008\scratchpad\review-wald\`.
