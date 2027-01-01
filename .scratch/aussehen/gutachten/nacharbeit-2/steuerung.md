# Gutachten «Steuerung», Stand nach der Nacharbeit zu Welle 2 (28.12.2026, feature/aussehen 08814e8, Aufnahmen `neu3`, nur Handy)

**Note neu: 7,5** (26.12.2026: 7,5; 23.12.2026: 7; 21.12.2026: 6). Massstab unverändert (1 = Hobby, 10 = Spitzenstudio). Belege ab `.scratch/aussehen/uebergabe/neu3/`; Masse in Punkten bei 393 Breite (Standbilder mit 2,75 Pixeln je Punkt; am Poco gerechnet 0,18 mm je Punkt).

## Urteil

Die Zahl bleibt, der Stand dahinter ist besser: Am 26.12. war die 7,5 knapp, heute ist sie sicher. Die Lektion der zweiten Geste ist aufgeräumt. Die Hand zeigt denselben Ring, den das Spiel beim Drücken zeichnet (gleicher Halbmesser, gleiche Richtung, gleiche Dauer bis zum Schluss), auf blosses Tippen läuft nur noch ein Ring, die Hand weicht dem eigenen Finger, und der echte Ring schliesst sich und steht rund 50 ms, bevor der Stein dreht, im Dorf wie im Level. Der Tipp auf den falschen Stein hat zum ersten Mal eine Antwort, die man neben einem Finger sieht und die «nicht hier, dort» sagt: Das Dunkel öffnet sich, eine rote Welle läuft über die Kuppe hinaus, die Hand steht sofort am richtigen Stein, und dessen Kegel pulst. Die Hauptknöpfe sind gross, liegen in Daumenhöhe und haben einen gemeinsamen Rand von 16 Punkten.

Für eine 8 reicht das nicht, weil die Nacharbeit die zwei grossen Reste gar nicht berühren sollte. Die Kamera schneidet das gedrehte Brett weiter an und hat keinen Weg zurück ausser dem Neustart, der den Stand löscht; das ist der eine Punkt, den jeder Fachkollege als Erstes nennt. Und der Finger bekommt beim Aufsetzen weiter nichts, was neben der Kuppe zu sehen wäre: Die ersten rund 0,2 Sekunden jeder Berührung bleiben für das Auge stumm, beim Tippen bis zum Abheben, beim langen Drücken bis der Füllring beginnt. Beides steht in P9a. Haptik (kein Gerät angeschlossen) und Töne (ungehört) habe ich wie bisher mit null gewertet.

Neu aufgerissen hat die Nacharbeit wenig, aber nicht nichts: Der echte Füllring ist im Dorf grau, weil er unter dem Abdunkeln der Führung liegt, während der vorgezeigte weiss darüber liegt; gelehrt und ausgeführt sehen so immer noch nicht ganz gleich aus, und das an der einzigen Stelle, wo man die Geste lernt. Und «noch nicht dran» trägt dasselbe Rot wie «steht fest», auch am runden Sockel des Spiegels, den Schritt 3 gleich danach lang gedrückt haben will. Das sind kleine Punkte; sie kosten die Note nichts, gehören aber vor der 8 weg.

## Messung

Filmuhr (`film/…/tipps.json`, `zeiten.json`, `beobachtet.json`). Der Stempel eines Tipps steht vor dem Aufsetzen; die Seite meldet den Druck 53 bis 69 ms danach und bei «100 ms» Haltezeit das Abheben weitere 120 bis 140 ms später (uebung-1: Druck 12,232, ab 12,365). Alle Abstände enthalten den Weg der Aufnahme und sind Obergrenzen. Gegen den 26.12. hat sich an den Zeiten der Antworten nichts verschoben, ausser beim Füllring.

| Film, Eingabe | Stempel | erste sichtbare Antwort | weiter |
|---|---|---|---|
| weigern-sand, fester Spiegel | 3,049 | 3,28 Ring und Wackeln (231 ms nach Stempel, rund 45 ms nach dem Abheben) | kräftig bis 3,50, sichtbar über 3,65 hinaus |
| weigern-sand, Drehung | 4,832 | 5,07 Spiegel dreht; 5,13 Ring | Ring neben der Kuppe bis rund 5,43 |
| weigern-dunkel, fester Spiegel | 3,066 | 3,28 | Ring bis 3,60 |
| weigern-dunkel, Drehung | 4,849 | 5,08 Prisma; 5,13 Ring | Ring bis 5,45 |
| bedienung, «Neustart» (200 ms) | 18,395 | Druck 18,464; Ring ab 18,51, voll 18,56 | ab 18,698; Pfeil dreht 18,78 bis 19,00; spielbar 19,814 (1,12 s nach dem Abheben) |
| nach-geloest, langes Drücken im Level | 16,579 | Druck 16,632; erster Bogen 16,85 (218 ms nach dem Druck) | geschlossen 17,03 bis 17,05, steht bis 17,11; dreht 17,075 (Seite), im Bild 17,11 bis 17,13; Ring weg 17,20 |
| uebung-1, langes Drücken im Dorf | 22,211 | Druck 22,28; Hand blendet 22,43 bis 22,51; erster Bogen 22,49 bis 22,51 (rund 220 ms) | geschlossen 22,69 bis 22,71, steht bis 22,76; dreht 22,742 (Seite), im Bild 22,76 bis 22,78; Ring weg 22,86 |
| uebung-1, blosses Tippen in Schritt 3 | 12,164 | ab 12,365; Hand und goldenes «Drücke» 12,41 (45 ms nach dem Abheben) | ihr Ring 12,66 bis 13,11, ein einziger; weg 13,21 |
| falsch-1, drehbarer Spiegel, nicht dran | 3,682 | 3,92 rote Welle, Dunkel offen, Hand am richtigen Stein (rund 50 ms nach dem Abheben) | Welle bis 4,23; Kegel pulst 4,03 bis 4,25; Dunkel zu 4,63; Hand geht 6,48 bis 6,65 |
| uebung-2, Prisma, nicht dran | 3,582 | 3,82 rote Welle | Welle bis 4,13, ab 3,87 breiter als eine Kuppe |

| Fläche | Mass | Beleg |
|---|---|---|
| Kapsel | rund 210 × 50, je 16 vom rechten und unteren Rand (26.12.: 12); vier Knöpfe 44 × 44, Abstand 6, «Neustart» 14 | `oberflaeche/dorf-uebung-3-schritt-1.jpg` (460–1036 × 2218–2356 px), `oberflaeche/kapsel-gedrueckt-wueste-neustart.jpg` |
| «Weiter» auf der Karte | 328 × 47, Mitte 116 über dem unteren Rand, 25 über der Kapsel | `oberflaeche/karte-wueste.jpg` (89–991 × 2018–2148 px) |
| «Weiter» im Band (Dorf) | 85 × 44 (26.12.: 85 × 35), Mitte 121 über dem unteren Rand, 33 über der Kapsel | `oberflaeche/dorf-uebung-3-schritt-1.jpg` (771–1006 × 2008–2128 px); `src/stil/oberflaeche.css:85-89` |
| Hauptknopf im Menü | 360 × 63, 20 über dem unteren Rand, zweite Zeile «Level 5 · Bimsstein»; «Von vorn» 44 hoch, 9 darüber (bei 360 × 640 rund 3), mit Rückfrage | `oberflaeche/menue-mitten-im-spiel.jpg` (45–1036 × 2172–2345 px), `oberflaeche/schmal-menue.jpg`; `src/stil/baustein.css:27`, `menue.css:153-155`, `menue.js:201-207` |
| «Mit Noa üben» | 360 × 47, 24 über dem unteren Rand; «Gleich in den Wald» als leiser Knopf, Trefferfläche 17 darüber | `oberflaeche/angebot.jpg` |
| Ring der Hand und Füllring | beide Halbmesser 36, gegen den Uhrzeigersinn, Strich 3, weiss. Hand: füllt ab dem Aufsetzen in 450 ms. Echt: beginnt 180 ms nach dem Druck, füllt in 220 ms, steht 50 ms | `src/stil/oberflaeche.css:159-162, 177`; `src/drehwerte.js:18`; `src/seite/eingabe.js:278-284` |
| Brett | Ziehen ab 10, langes Drücken 450 ms, Toleranz 26 (unverändert); Zellen bei 360 Breite rund 37 bis 45 | `src/seite/eingabe.js:27-30`; `oberflaeche/schmal-level.jpg` |
| Übersicht | Kacheln 177 × 51 (bei 360 × 640: 160 × 43), Pfeile 44, «Schliessen» 44 oben rechts, 16 vom Rand. Wischen greift ab der Zeile mit den Pfeilen (ab rund 520 von 873), auf der Seite des Dorfs also auf rund 350 statt 109 Punkten Höhe | `oberflaeche/uebersicht-je-dorf.jpg`, `oberflaeche/schmal-uebersicht.jpg`; `src/seite/oberflaeche/uebersicht.js:635-645` |
| «Dorf überspringen» | 52 hoch, Schrift 16 vom Rand, 16 neben der Kapsel, ohne Rückfrage | `src/stil/geschichte.css:219-228`; `src/seite/geschichte/geschichte.js:1938` |

## Frühere Befunde (Gutachten vom 26.12.)

**Abschnitt «Frühere Befunde»**

- **E1 Antwort erst beim Loslassen: unverändert.** Zwischen Stempel und Drehung ist neben dem Stein nichts zu sehen (`boegen/eng-drehung-sand.jpg` 4,88 bis 5,05 s, erste Bewegung 5,07 s; `boegen/eng-drehung-dunkel.jpg` bis 5,07 s). Beim Aufsetzen gibt es weiter nur Strichring und Lichtkreis unter dem Finger (`eingabe.js:461-463`, `584-585`). Gewicht und Grössenstoss der Drehung stehen. Trifft P9a (Ring beim Aufsetzen).
- **E2 Zurückdrehen an unsichtbarer Schwelle: behoben bis auf die Reichweite.** Der Füllring schliesst jetzt (unten, Neu 2 vom 26.12.). Offen bleiben die Geste ausserhalb des Dorfs (U-G2, P7c) und ein Rückgängig (zurückgestellt).
- **E4 Rückmeldung unter dem Finger, Weigerung unsichtbar: behoben bis auf den Druckpunkt, unverändert.** Sand: `boegen/eng-weigern-sand-spiegel.jpg` 3,28 bis 3,65 s. Dunkel: `boegen/eng-weigern-dunkel-spiegel.jpg` 3,28 bis 3,60 s. Verrutschtes Tippen weiter ohne Film.
- **E6 Kamera im Hochformat: offen, unverändert (P9a).** `boegen/bedienung-hoch-uebersicht.jpg`: von 2 bis 18 s ist das Brett links und rechts angeschnitten; `film/bedienung-hoch/0540.jpg` (9,0 s): Lampe am rechten Bildrand, linke Ecke abgeschnitten. Auch im Dorf bleibt das Brett nach dem Ziehen verdreht, bis die Übung wechselt (`boegen/uebung-2-hoch-uebersicht.jpg` 12 bis 20 s). Kein Knopf zurück, kein Schwung, keine Raste; zurück führt nur der Neustart (19 s).
- **E3 Neustart: unverändert.** 1,12 s vom Abheben bis spielbar (18,698 bis 19,814 s), ohne Rückfrage und ohne Rückweg. Abstand zu «Ton» 14 Punkte, der Pfeil dreht einmal (`boegen/eng-kapsel-neustart.jpg` 18,78 bis 19,00 s).
- **E5 Haptik: offen, unverändert.** `haptik.geraet` ist `null` (`src/seite/haptik.js:14`). Festgelegt, kein Arbeitsvorschlag.
- **E7, E9:** Desktop, nicht beurteilt.
- **E8 Knöpfe unten rechts: behoben, leicht besser.** Die Kapsel steht jetzt 16 statt 12 Punkte vom Rand und fluchtet mit Karte und Band (`oberflaeche/karte-wueste.jpg`, `oberflaeche/dorf-uebung-3-schritt-1.jpg`). Druckzustand wie am 26.12. (`boegen/eng-kapsel-neustart.jpg` 18,51 bis 18,76 s).
- **E10 Tippen im Aufbau:** laut Code behoben, weiter ohne Film.
- **U-G1 Lösungsmoment: behoben.** Der zu frühe Tipp (6,982 s) bekommt einen hellen Ring am Spiegel (`boegen/nach-geloest-hoch-loesen.jpg`, 7,28 s), die Karte steht bei 8,005 s.
- **U-G2 Hinweis ohne Dorf: offen.** Wer «Gleich in den Wald» wählt oder das Dorf überspringt, erfährt vom langen Drücken nichts. Trifft P7c (Satz im Bergwald).
- **Welle 1, Neu 1 bis 5:** Stand wie am 26.12. Neu 3 («Ja» und «Nein» gleiche Form): auf dunklen Brettern weiter nur die Farbe (`boegen/eng-weigern-dunkel-spiegel.jpg` 3,28 bis 3,60 s gegen `boegen/eng-drehung-dunkel.jpg` 5,13 bis 5,45 s); Variante in P9a. Neu 4: der weisse Ring des «Ja» bleibt auf Sand mässig (`boegen/eng-drehung-sand.jpg` 5,13 bis 5,43 s).

**Abschnitt «Neu aufgefallen»**

1. **Ein Zeichen, drei Gestalten: weitgehend behoben.** Grösse, Richtung und Schlusspunkt stimmen überein: Die Hand füllt ihren Ring von 9,05 bis 9,50 s (`boegen/eng-ring-hand.jpg`), der echte ist bei 22,69 bis 22,71 s geschlossen (`boegen/eng-ring-echt.jpg`), nebeneinander in `boegen/eng-ring-nebeneinander.jpg` (beide voll bei rund 500 ms). Auf blosses Tippen läuft nur noch der Ring der Hand (`boegen/eng-hand-nur-tippen.jpg` 12,66 bis 13,16 s, vorher zwei ineinander), und sie zeigt von Anfang an die Form der Schleife (`boegen/eng-hand-lang.jpg`, `boegen/eng-hand-schleife.jpg` 17,90 bis 18,30 s). Rest: Helligkeit und Takt, siehe Neues 1 und 2.
2. **Der Füllring schliesst sich nie: behoben.** Level: voll bei 17,03 bis 17,05 s, steht bis 17,11 s, erst dann kippt der Spiegel (`boegen/eng-ring-echt-level.jpg`). Dorf: voll bei 22,69 bis 22,71 s, Drehung im Bild ab 22,76 bis 22,78 s (`boegen/eng-ring-echt.jpg`).
3. **Falscher Stein im Dorf fast ohne Antwort: behoben.** Prisma in Übung 2: rote Welle 3,82 bis 4,13 s, ab 3,87 s breiter als eine Kuppe (`boegen/eng-nicht-dran.jpg`, vorher 0,12 s Wackeln im Dunkeln). Spiegel in Übung 1: Welle, offenes Dunkel, Hand und Puls am richtigen Stein (`boegen/eng-falsch-1-brett.jpg` 3,92 bis 4,25 s; `boegen/eng-falsch-1-hand.jpg`). Fester Spiegel, Kombinator und Kristall ebenso (`boegen/eng-falsch-1-fest.jpg` 7,80 bis 8,12 s; `boegen/eng-falsch-4-brett.jpg` 3,90 bis 4,20 s; `boegen/eng-falsch-4-kristall.jpg` 7,78 bis 8,06 s). **Teil zwei unverändert:** Die gewollte Weigerung in Schritt 2 (der Stein im Kegel) ist nur der feine rote Rand des Sockels und liegt ganz unter der Kuppe (`boegen/eng-kegel-weigern.jpg` 7,80 bis 8,25 s); dort läuft keine Welle, weil der Stein im Kegel steht (`fuehrung.js:259`, `feld.js:437-441`). Der Kegel geht jetzt weich (8,41 bis 8,56 s).
4. **Die Hand bleibt beim eigenen Drücken stehen: behoben.** Sie blendet 150 bis 230 ms nach dem Druck aus (`boegen/eng-ring-echt.jpg` 22,43 bis 22,51 s), gerade bevor der Ring beginnt.
5. **Die Kapsel steht am Mindestmass: unverändert** (44 mit 6 Abstand; der Ring ragt 4 bis 7 Punkte über eine Kuppe). Reicht, ist knapp; nur am Gerät zu entscheiden.
6. **Übersicht, Wischen nur auf den Kacheln: laut Code behoben, im Film nicht belegt.** `uebersicht.js:635-645` nimmt jede Berührung ab der Zeile mit den Pfeilen. Alle vier Wische des Films beginnen aber auf einer Kachel (`film/uebersicht-hoch/tipps.json`: Start bei y 599; `beobachtet.json` meldet jedes Mal eine gedrückte Kachel, 4,30, 6,544, 8,799 und 11,665 s). «Schliessen» oben rechts: unverändert (Entscheid des Nutzers).
7. **Tastenton ohne Hörprobe: unverändert,** beim Nutzer.

**Abschnitt «Was zur 8 fehlt» (acht Punkte):** 1 Kamera: offen. 2 Ring beim Aufsetzen und Form des «Nein»: offen. 3 Hörprobe: steht aus. 4 Ein Ring für das lange Drücken: gebaut, Rest unten. 5 Falscher Stein: gebaut. 6 Wischen: gebaut (unbelegt). 7 Haptik: offen. 8 Zweite Geste ohne Dorf: offen.

## Neu aufgefallen

1. **Der echte Ring ist im Dorf grau.** Der vorgezeigte Ring ist rein weiss (`film/uebung-1-hoch/0564.jpg`, 9,40 s), der echte beim eigenen Drücken etwa halb so hell (`film/uebung-1-hoch/1360.jpg`, 22,66 s; `boegen/eng-ring-nebeneinander.jpg`, untere Reihe). Grund: Die Ebene des Füllrings liegt unter dem Abdunkeln der Führung (Deckkraft 0,52), die Hand samt ihrem Ring darüber (`eingabe.js:312`, `fuehrung.js:48`, `633-638`, `646`). Im Level ist derselbe Ring weiss (`boegen/eng-ring-echt-level.jpg` 16,86 bis 17,11 s). Die Nacharbeit wollte «denselben Ring»; an der Stelle, wo man ihn lernt, ist es noch nicht derselbe. Neu sichtbar geworden, weil Grösse und Richtung jetzt stimmen.
2. **Gleicher Schluss, anderer Anfang.** Die Hand füllt ab dem Aufsetzen gleichmässig in 450 ms, der echte Ring zeigt 210 bis 220 ms nichts und holt dann in rund 200 ms auf (`boegen/eng-ring-nebeneinander.jpg`: oben erster Bogen bei 67 ms, unten bei 300 ms; `eingabe.js:278-284`, `drehwerte.js:15-18`). Der Grund ist gut (ein gewöhnlicher Tipp soll keinen Bogen aufblitzen lassen), und die Hand, die weicht, ist im Dorf schon eine Antwort. Im Level aber ist das erste Fünftel einer Sekunde stumm, zusammen mit E1. P9a plant einen Ring beim Aufsetzen mit rund 28 Pixeln; neben dem Füllring mit 36 wären das wieder zwei Ringe ineinander. Beides muss dort als ein Zeichen entworfen werden.
3. **«Noch nicht dran» sieht aus wie «steht fest».** Dieselbe rote Welle samt Wackeln trifft den drehbaren Spiegel auf rundem Sockel (`boegen/eng-falsch-1-stein.jpg` 3,92 bis 4,23 s) und den festen (`boegen/eng-falsch-1-fest.jpg`; im Spiel `boegen/eng-weigern-dunkel-spiegel.jpg`). In Übung 1 ist der runde genau der Spiegel, den Schritt 3 lang gedrückt haben will, und Schritt 2 lehrt an demselben Rot «eckige Sockel stehen fest, runde drehen sich». Hand und Puls sagen deutlich «dort»; die Farbe sagt «nie». Ausserhalb des Dorfs weigert sich nie ein runder Sockel. Klein, vom Nutzer so gewählt; es gehört in die Frage nach der Form des «Nein» (P9a), nicht zurück an den Anfang.
4. **«Weiter» ruft in zwei Lautstärken.** Ein Tipp aufs Brett in einer Erklärung lässt «Weiter» im Band 0,5 s wachsen und leuchten (`boegen/eng-band-weiter.jpg` 3,90 bis 4,37 s); derselbe Tipp unter der Karte «Gelöst» hellt den Knopf nur 0,2 s grau auf (`boegen/eng-weiter-leuchtet.jpg` 10,36 bis 10,53 s). Gleiche Botschaft, im Band unübersehbar, auf der Karte unter einem Daumen leicht zu verpassen.
5. **Wischen in der Übersicht drückt die Kachel.** Zu Beginn jedes Wischs zeigt die Kachel unter dem Finger rund 0,1 s den Druckzustand (`boegen/eng-uebersicht-wischen.jpg` 6,58 bis 6,65 s; `beobachtet.json` 6,544 bis 6,649 s), dann folgen die Kacheln dem Finger. Üblich und harmlos, weil unter dem Finger. Offen ist etwas anderes: Ein Wisch vom Bildschirmrand ist unter Android die Zurück-Geste, und «Zurück» schliesst in der App die Übersicht. Ob das am Poco stört, zeigt kein Film (Lücke).
6. **Hauptknöpfe: gut.** «Weiter» und «Beginnen» im Menü (360 × 63), «Mit Noa üben» (360 × 47) und «Weiter» auf der Karte (328 × 47) liegen in Daumenhöhe und füllen die Breite; «Weiter» im Band ist auf 44 Höhe gewachsen und steht 33 Punkte über der Kapsel. «Von vorn» sitzt bei 360 × 640 nur rund 3 Punkte über dem Hauptknopf (`oberflaeche/schmal-menue.jpg`); weil es zurückfragt, ist das vertretbar. Nichts zu bemängeln.
7. **Die Kamera bleibt im Dorf ungelernt und ohne Rückweg.** Der Hinweis steht nur noch in Übung 2 (`oberflaeche/dorf-uebung-2-schritt-2.jpg`), was ruhiger ist. Wer dort zieht, steht aber vor einem verdrehten Brett ohne Weg zurück (`film/uebung-2-hoch/0807.jpg`, 13,5 s), und der Neustart setzt die Übung auf Schritt 1. Der Hinweis lädt also zu etwas ein, das man nicht rückgängig machen kann. Gehört zu E6, wiegt im Dorf aber schwerer als im Level.

## Was zur 8 fehlt (nach Wirkung am Handy)

1. **Kamera: «Sicht zurück», weiche Raste, Schwung.** Wiegt am schwersten, rund 0,25. **Welle 3, P9a.** Im Dorf mitdenken (Lage des Knopfs neben Band und «Dorf überspringen»; Neues 7).
2. **Antwort beim Aufsetzen neben der Kuppe, eigene Form für «Nein».** Rund 0,15. **Welle 3, P9a.** Dabei den Ring beim Aufsetzen und den Füllring als ein Zeichen entwerfen (Neues 2), und die gewollte Weigerung in Schritt 2 des Dorfs über die Kuppe hinaus sichtbar machen (früher Befund 3, Teil zwei).
3. **Zweite Geste ohne Dorf:** der Satz zu Tippen und langem Drücken im Bergwald. Rund 0,1. **Welle 3, P7c.** Geste bei Bedarf und Rückgängig bleiben zurückgestellt.
4. **Echter Ring im Dorf so hell wie der gezeigte** (Ebene des Füllrings über das Abdunkeln). Rund 0,05, wenige Zeilen. **Neu, keinem Paket zugeordnet;** passt zu P9a, weil der Ring dort ohnehin angefasst wird.
5. **«Noch nicht dran» von «steht fest» unterscheiden** (etwa ohne Rot, nur Wackeln, Hand und Puls; oder über die Formen aus P9a). Klein. **Neu;** als vierte Frage an die Vorschau von P9a hängen.
6. **«Weiter» auf der Karte ruft so deutlich wie im Band.** Sehr klein. **Neu, keinem Paket zugeordnet.**
7. **Neustart ohne Rückweg.** Wiegt weniger, sobald Punkt 1 steht (heute ist er der einzige Weg, die Sicht zurückzuholen). **Keinem Paket zugeordnet,** «Zurückspulen» ist zurückgestellt.

Die Pakete P10, P8, P7b und P9b treffen keinen offenen Befund der Steuerung (P8 nur mittelbar über die Hörprobe).

**Welche Note ist ohne Haptik und ohne Hörprobe höchstens möglich?** Eine 8,0, und nur knapp: wenn P9a ganz gewählt und gebaut wird (Kamera, Ring beim Aufsetzen, Form des «Nein»), der Satz aus P7c steht, die Punkte 4 bis 6 mitkommen und die Kamera sich am Poco so anfühlt, wie die Spec sie beschreibt. Fehlt davon ein grosser Teil (P9a ohne Raste und Schwung, oder ohne den Ring beim Aufsetzen), bleibt es bei 7,5. Über 8 kommt dieser Blickwinkel ohne Haptik und ohne gehörte Töne nicht; mit einer bestandenen Hörprobe wäre die 8 sicher, mit beidem sähe ich 8,5.

## Lücken des Materials

- **Haptik:** nur Code, mit null gewertet. **Töne** (Tonpaar der Drehung, Schlag der Weigerung, Tastenton, Ton des geschafften Schritts): in keiner Aufnahme zu hören, mit null gewertet, nicht als Mangel.
- **Echtes Gerät:** Verzögerung des Touchscreens, Grösse von Kuppe und Daumen, Reichweite mit einer Hand, Gestenleiste und Zurück-Wischen von Android am Rand (Kapsel und Kacheln 16 Punkte vom Rand, das Brett bis an beide Ränder; Wischen in der Übersicht vom Rand), Ruckeln. Die Filme stammen von einem Laptop mit künstlichen Berührungen.
- **Wischen in der Übersicht von freier Fläche:** kein Wisch des Films beginnt neben den Kacheln oder auf der leeren unteren Fläche der Dorfseite; die Aussage «greift überall» stützt sich auf den Code.
- **Kameragefühl:** Die Züge im Film sind gleichförmige Bewegungen des Werkzeugs (1,4 und 1,1 s); über Trägheit und Genauigkeit unter einem Finger sagen sie nichts. Zoom mit zwei Fingern: kein Film.
- **Druckzustand der Steine beim Aufsetzen:** bei rund 130 ms Haltezeit im Film nicht vom Loslassen zu trennen, nur aus dem Code.
- **Nicht gefilmt:** verrutschte Tipps (Schwelle 10 Punkte), Tipps zwischen zwei Steinen, schnelle Folgen, Abbruch des langen Drückens durch Ziehen oder einen zweiten Finger (der Ring soll sofort anhalten, `eingabe.js:564, 624`), langes Drücken in einem Schritt, der Tippen verlangt, Tippen im Aufbau, gesperrte Kacheln, «Dorf überspringen» ausgelöst, die Rückfrage zu «Von vorn».
- **360 × 640 und Handy quer:** nur Standbilder (`oberflaeche/schmal-…`, `quer-…`), keine Bewegung, kein Druckzustand. Würfel-Level, «weniger Bewegung», Englisch, linke Hand: nicht im Material.
- **Erlernbarkeit:** am Film und am Code beurteilt; ein Test mit einer fremden Person ist zurückgestellt.
