# Gutachten «Steuerung», Stand nach Welle 2 (26.12.2026, feature/aussehen edf156a, Aufnahmen cca6aff, nur Handy)

**Note neu: 7,5** (23.12.2026: 7; 21.12.2026: 6). Massstab unverändert (1 = Hobby, 10 = Spitzenstudio). Belege ab `.scratch/aussehen/uebergabe/neu2/`; Masse in Punkten bei 393 Breite (am Poco gerechnet 0,18 mm je Punkt).

## Urteil

Der halbe Punkt ist verdient: Was der Finger auf dem Brett und an den Knöpfen tut, bekommt jetzt auf jedem Grund eine Antwort, die man sieht. Die Weigerung trägt auf Sand (dunkelroter Ring, der ausserhalb der Kuppe beginnt), die Knöpfe sind eine Kapsel, die man auf Sand findet und die beim Drücken nachgibt, «Weiter» ist 329 × 48 Punkte gross und liegt in Daumenhöhe, das tote Tippen aufs gelöste Brett ist weg, und das lange Drücken ist zum ersten Mal im fertigen Stand zu sehen und wird im Dorf wirklich ausgeführt. Zur 8 fehlen dieselben drei Dinge wie am 23.12., nur stehen sie jetzt allein da: Die Kamera schneidet das gedrehte Brett an und hat keinen Weg zurück, beim Aufsetzen liegt die Antwort unter der Kuppe, und in der Hand geschieht nichts. Haptik (ohne Gerät) und Töne (ungehört, jetzt samt Tastenton) habe ich wie bisher mit null gewertet. Neu sind Unsauberkeiten genau in der Lektion der zweiten Geste: Der Ring fürs lange Drücken hat drei Gestalten, und der echte schliesst sich nie ganz.

## Messung

Filmuhr (`film/…/tipps.json`, `zeiten.json`, `beobachtet.json`). Der Stempel eines Tipps wird gesetzt, bevor das Aufsetzen abgeschickt ist (`werkzeug/neu2-film.mjs:37`); bei «100 ms» Haltezeit meldet die Seite die Drehung 186 bis 219 ms nach dem Stempel (nach-geloest, acht Tipps), der Finger hebt also rund 170 bis 200 ms nach dem Stempel ab. Alle Abstände enthalten den Weg der Aufnahme (bis zwei Bilder) und sind Obergrenzen.

| Film, Tipp | Stempel | erste sichtbare Antwort | nach Stempel / nach Abheben | weiter |
|---|---|---|---|---|
| weigern-sand, Drehung | 4,865 | 5,10 Spiegel dreht; 5,17 Ring | 235 / rund 50 ms; Ring 305 ms | Ring neben der Kuppe bis rund 5,40 |
| weigern-dunkel, Drehung | 4,849 | 5,10 Prisma; 5,15 Ring | 251 / rund 65 ms | neue Strahlen 5,17 bis 5,21 |
| weigern-sand, fester Spiegel | 3,083 | 3,32 Ring und Wackeln | 237 / rund 50 ms | kräftig bis 3,52, sichtbar bis über 3,68 |
| weigern-dunkel, fester Spiegel | 3,083 | 3,30 | 217 / rund 30 ms | Ring bis 3,62 |
| bedienung, «Neustart» (200 ms gehalten) | 18,412 | 18,49 gedrückt (Seite); 18,53 Ring, voll 18,58 | 79 / schon beim Drücken | sauber ab 18,84; Pfeil dreht bis 19,05; spielbar 19,81 |
| nach-geloest, langes Drücken | 16,546 | 16,86 erster Bogen des Füllrings | 314 ms | dreht bei 17,10 bis 17,13 (Seite: 17,08), Ring dann rund 90 % |
| nach-geloest, Tipp unter der Karte | 10,081 | 10,31 «Weiter» hellt auf, Ring am Stein | 230 / rund 45 ms | hellste Stelle 10,38 bis 10,41, vorbei 10,51 |
| uebung-1, blosses Tippen in Schritt 3 | 12,164 | 12,41 Hand und goldenes «Drücke lang»; 12,46 Füllring | 246 / rund 60 ms | Ring voll 12,91 |

| Fläche | Mass | Beleg |
|---|---|---|
| Kapsel | 210 × 52, je 12 vom rechten und unteren Rand; vier Knöpfe 44 × 44 (7,8 mm), Abstand 6, «Neustart» 14 | `src/stil/oberflaeche.css:243-254`, `baustein.css:33`; `oberflaeche/karte-wueste.jpg` (577 × 140 px) |
| «Weiter» auf der Karte | 329 × 48, Mitte 116 über dem unteren Rand, 32 über der Tippfläche von «Neustart» | `oberflaeche.css:276-302`; `karte-wueste.jpg` (904 × 130 px) |
| Ring am Tipp-Punkt | Durchmesser 64, also 4 bis 7 ausserhalb einer Kuppe von 25 bis 28 Halbmesser; 70 ms an, 150 ms aus | `baustein.css:62-65`, `knopf.js:16-19` |
| Füllring / Ring der zeigenden Hand | Halbmesser 36 gegen 22 (28 mal 0,8); gegen den Uhrzeigersinn in 0,27 s gegen im Uhrzeigersinn in 0,81 s | `drehwerte.js:17`, `eingabe.js:305`; `fuehrung.js:491`, `oberflaeche.css:130, 145-146` |
| Brett | Zellen 44 bis 49; Trefferzylinder rund 38 plus 26 Toleranz, wirksam rund 52; Ziehen ab 10, langes Drücken 450 ms | `eingabe.js:28-30, 151`; `karte-wueste.jpg` |
| Übersicht | Kacheln 177 × 51, Pfeile 44, «Schliessen» 44 oben rechts (Mitte 32 von oben), Stationen mindestens 44 | `oberflaeche/uebersicht-welt.jpg`; `uebersicht.js:326` |
| «Dorf überspringen» | 128 × 51, 13 vom linken Rand, 30 neben der Kapsel, ohne Rückfrage | `oberflaeche/dorf-uebung-1-schritt-3.jpg`; `geschichte.js:287` |

## Frühere Befunde

- **E1 Antwort erst beim Loslassen, Drehung ohne Gewicht: teilweise, Rest unverändert.** Das Gewicht steht und hat seit der Nacharbeit einen Grössenstoss von 112 Prozent (`drehwerte.js:28`; `boegen/eng-drehung-sand.jpg` 5,10 bis 5,46 s). Beim Aufsetzen gibt es weiter nur Strichring 1,8 und den Lichtkreis von 42 Punkten, beides unter dem Finger (`eingabe.js:149`, `461-463`, `580`). Der Ring neben der Kuppe steht in P9a. Tonpaar ungehört.
- **E2 Zurückdrehen an unsichtbarer Schwelle, kein Rückgängig: weitgehend behoben.** Der Füllring ist im fertigen Stand belegt (`eng-lang-level.jpg` 16,86 bis 17,13 s). Das Dorf verlangt die Geste und antwortet auf blosses Tippen ohne Tadel (`eng-hand-nur-tippen.jpg`; `fuehrung.js:213-221`, `247-250`). Offen: die Geste bei Bedarf ausserhalb des Dorfs und Rückgängig (beide zurückgestellt), dazu die Mängel am Ring (Neu 1 und 2).
- **E4 Rückmeldung unter dem Finger, Weigerung unsichtbar: behoben bis auf den Druckpunkt.** Sand: `eng-weigern-sand-spiegel.jpg` 3,32 bis 3,68 s, `-lampe.jpg` 1,52 bis 1,88 s (deckend dunkelrot ab 0,7 Einheiten, `drehwerte.js:24`, `eingabe.js:245`). Dunkel: `eng-weigern-dunkel-spiegel.jpg` 3,30 bis 3,62 s. Verrutschtes Tippen: Schwelle unverändert 10 Punkte, kein Film.
- **E6 Kamera im Hochformat: offen (P9a, Welle 3).** `boegen/bedienung-hoch-uebersicht.jpg`: von 2 bis 18 s ist das Brett rechts angeschnitten; `film/bedienung-hoch/0542.jpg`: Lampe am rechten Rand. Kein Griff zurück, kein Schwung, keine Raste (`kamera.js:123-141`). Zurück führt nur der Neustart (20 s), und der löscht den Stand.
- **E3 Neustart: teilweise, unverändert.** 1,1 s vom Abheben bis spielbar (18,72 bis 19,81 s), die Kamera fliegt zurück, kein Rückweg. Neu: 14 statt 6 Punkte Abstand zu «Ton», der Pfeil dreht einmal (`eng-kapsel-neustart.jpg` 18,76 bis 19,05 s). «Zurückspulen» bleibt zurückgestellt.
- **E5 Haptik: offen.** `haptik.geraet` ist `null` (`src/seite/haptik.js:14`), `@capacitor/haptics` fehlt (`package.json:25-27`), das Manifest verlangt nur das Internet (Zeile 40). Der Tick beim langen Drücken ist im Browser zurück (`eingabe.js:594`); in der App vibriert nichts.
- **E7, E9:** Desktop, nicht beurteilt.
- **E8 Knöpfe unten rechts: behoben.** Auf Sand gut zu finden (`eng-kapsel-neustart.jpg`, `oberflaeche/kapsel-gedrueckt-wueste-neustart.jpg`), Druckzustand mit 90 Prozent, 14 Prozent Weiss und Ring; nichts bleibt hell hängen (18,84 s). Ohne Namen: Entscheid des Nutzers. Rest siehe Neu 5.
- **E10 Tippen im Aufbau:** behoben laut Code (`feld.js:308-313`), weiter ohne Film.
- **U-G1 Lösungsmoment ungeschützt: behoben**, und jeder Tipp antwortet: `film/nach-geloest-hoch/0434.jpg` (7,2 s, heller Ring am Spiegel nach dem zu frühen Tipp bei 6,95 s); Karte 1,6 s nach dem lösenden Zug (6,37 bis 7,97 s).
- **U-G2 Hinweis ohne Dorf: offen.** Zurückgestellt; der Satz im Bergwald aus P7c deckt einen Teil.
- **Welle 1, Neu 1 (Tick weg):** im Browser behoben. **Neu 2 (totes Tippen aufs gelöste Brett): behoben** (`eng-weiter-leuchtet.jpg` 10,31 bis 10,51 s). **Neu 3 («Ja» und «Nein» gleiche Form): teilweise**, auf Sand jetzt verschieden (deckend rot 0,55 s gegen weisses Licht 0,35 s), auf dunklen Brettern weiter nur die Farbe (Variante in P9a). **Neu 4 (Antworten sind additives Licht):** für das «Nein» behoben, der weisse Ring des «Ja» bleibt auf Sand mässig (`eng-drehung-sand.jpg` 5,17 bis 5,40 s). **Neu 5 (Schritt «Drücke lang»): behoben** (`film/uebung-1-hoch` 12,16 bis 22,72 s).

## Neu aufgefallen

1. **Ein Zeichen, drei Gestalten.** Die zeigende Hand füllt einen kleinen Ring (22 Punkte) im Uhrzeigersinn in 0,8 s (`eng-hand-lang.jpg` 9,28 bis 10,21 s), der echte Füllring ist gross (36), läuft dagegen und ist nur 0,27 s zu sehen (`eng-lang-druecken.jpg` 22,53 bis 22,76 s). Auf blosses Tippen laufen beide ineinander (`eng-hand-nur-tippen.jpg` 12,66 bis 13,56 s); erst die Schleife nach dem dritten Tipp zeigt die wahre Form (`eng-hand-schleife.jpg` 17,90 bis 18,30 s). Gelehrt wird so eine andere Geste, als das Spiel ausführt.
2. **Der Füllring schliesst sich nie.** Der Spiegel dreht bei rund 90 Prozent, der Ring blendet offen aus (`eng-lang-level.jpg` 17,10 auf 17,13 s; `eng-lang-druecken.jpg` 22,76 auf 22,79 s). Vermutlich beginnt die Animation ein Bild nach dem Zeitgeber (`eingabe.js:277-278`, `586-595`). Das Versprechen «voll heisst zurück» hat so keinen Schlusspunkt.
3. **Im Dorf bleibt ein Tipp auf den falschen Stein fast ohne Antwort.** Das Prisma, das noch nicht dran ist, wackelt im Dunkeln rund 0,12 s lang erkennbar (`eng-nicht-dran.jpg` 3,78 bis 3,90 s), ohne Ring und ohne Ton (`feld.js:434-438`), und die Hand zeigt nicht neu. Unter einem Finger ist das «Tippen nicht erkannt». Auch die gewollte Weigerung in Schritt 2 liegt ganz unter der Kuppe (`eng-kegel-weigern.jpg` 7,78 bis 7,90 s); der Kegel geht danach in einem Bild aus (8,40 auf 8,41 s).
4. **Die Hand bleibt beim eigenen Drücken stehen** und deckt den Ring unten rechts (`eng-lang-druecken.jpg` 22,53 bis 22,79 s).
5. **Die Kapsel steht am Mindestmass.** 44 Punkte mit 6 Punkten Abstand sind die untere Grenze; der Ring ragt nur 4 bis 7 Punkte über eine Kuppe und liegt unter einem Daumen meist ganz. Die Antwort kommt darum erst nach dem Abheben (Pfeil, Zeichen, Übersicht). Das reicht, ist aber knapp.
6. **Übersicht:** Wischen greift nur auf den Kacheln (`uebersicht.js:606-627`), im Dorf ist das ein Streifen von 109 Punkten Höhe (`oberflaeche/uebersicht-dorf-fertig.jpg`). «Schliessen» liegt oben rechts ausser Reichweite des Daumens (Entscheid des Nutzers; in der App schliesst die Zurück-Taste, `geschichte.js:2514`).
7. **Der Tastenton ist ohne Hörprobe übernommen** (`welle-2-wahl.md`); die Hörprobe aus V2 steht für alle Töne aus.

## Was zur 8 fehlt (nach Wirkung am Handy)

1. **Kamera: Knopf «Sicht zurück» ab 8 Grad Verdrehung, weiche Raste, Schwung.** Bringt rund 0,25. **Welle 3, P9a.**
2. **Ring beim Aufsetzen neben der Kuppe (0,65 Einheiten) und eigene Form für «Nein».** Bringt rund 0,15. **Welle 3, P9a.**
3. **Hörprobe am Poco** (Tonpaar, Schlag der Weigerung, Tastenton); was nicht trägt, leiser oder weg. Bringt bis 0,25, ohne Bau. **Nacharbeit zu Welle 2** (offene Vorarbeit V2, beim Nutzer).
4. **Ein Ring für das lange Drücken:** Die Hand zeigt immer die Form der Schleife (36, gegen den Uhrzeigersinn, 450 ms), auf blosses Tippen läuft nur ein Ring, der echte läuft bis 100 Prozent und blitzt beim Auslösen kurz, die Hand weicht, solange der Spieler drückt. Bringt rund 0,1. **Nacharbeit zu Welle 2.**
5. **Falscher Stein im Dorf:** Die Hand zeigt sofort wieder vor (`zeigeSofort` gibt es), der Kegel pulst einmal; weiter ohne Ton und ohne Rot. Bringt rund 0,05. **Nacharbeit zu Welle 2.**
6. **Übersicht:** Wischen auf der ganzen unteren Hälfte ab der Zeile mit den Pfeilen. Bringt wenig, kostet wenig. **Nacharbeit zu Welle 2.**
7. **Haptik anschliessen** (`@capacitor/haptics`, Berechtigung zum Vibrieren, am Poco abstimmen). Bringt rund 0,25. **Ungeplant** (vom Nutzer zurückgestellt, bis die Bauumgebung steht).
8. **Zweite Geste ohne Dorf:** der Satz zu Tippen und langem Drücken im Bergwald. Bringt rund 0,1. **Welle 3, P7c**; die Geste bei Bedarf und Rückgängig bleiben zurückgestellt.

**Ist die 8 erreichbar?** Mit Nacharbeit und Welle 3 allein steht die Note auf der Kippe (7,5 plus rund 0,5 aus den Punkten 1, 2, 4, 5, 6 und 8), und nur, wenn der Nutzer P9a ganz wählt und es am Poco hält. Eine belastbare 8 gibt es mit der bestandenen Hörprobe dazu (Punkt 3), die keinen Bau kostet. Fällt sie aus oder durch, braucht es die Haptik (Punkt 7). Mit beidem sehe ich 8,5. Ohne Hörprobe und ohne Haptik würde ich nach Welle 3 im Zweifel bei 7,5 bleiben.

## Nicht geprüft

- **Haptik:** nur Code, es gibt kein Gerät; mit null gewertet. **Töne** (Tonpaar, Weigerung, Tastenton, «Weiter» eine Terz höher): in keiner Aufnahme zu hören; mit null gewertet, nicht als Mangel.
- Alles am echten Gerät: Verzögerung des Touchscreens, Grösse von Kuppe und Daumen, Reichweite, Gestenleiste und Zurück-Wischen von Android am Rand (Kapsel 12 Punkte vom Rand, Brett bis an beide Ränder), Ruckeln. Die Filme stammen von einem Laptop mit künstlichen Berührungen; die Abstände oben sind Obergrenzen samt Aufnahmeweg.
- Verrutschte Tipps, Tipps zwischen zwei Steinen, schnelle Folgen, zwei Finger und Zoom, Tippen im Aufbau: kein Film.
- Druckzustand der Steine beim Aufsetzen: bei 100 ms Haltezeit im Film nicht zu trennen, nur aus dem Code.
- Querformat, «weniger Bewegung», Würfel-Level, Englisch, kleine Handys (360 × 640).
