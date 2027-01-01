# Gutachten «Steuerung», Stand nach Welle 3 (30.12.2026, Aufnahmen `neu4` vom Stand 26d8c2c, nur Handy)

**Note neu: 8,0, am unteren Rand** (28.12.2026: 7,5; 26.12.2026: 7,5; 23.12.2026: 7; 21.12.2026: 6). Massstab unverändert (1 = Hobby, 10 = Spitzenstudio). Rechnerisch stehe ich bei rund 7,8 bis 7,9; in halben Stufen ist das eine 8,0, aber keine sichere. Sie hängt an zwei Dingen, die kein Film zeigt: ob man den Aufsetzring am Poco neben einer echten Kuppe sieht und ob sich Schwung und Raste unter einem Finger so anfühlen, wie sie im Film aussehen. Fällt eines davon am Gerät durch, ist es eine 7,5 am oberen Rand.

Belege ab `.scratch/aussehen/uebergabe/neu4/`. Masse in Punkten bei 393 Breite (am Poco gerechnet 0,18 mm je Punkt, eine Kuppe wie im Vorgutachten rund 60 Punkte breit).

## Urteil

Welle 3 hat genau die zwei Reste angefasst, an denen die 8 im Vorgutachten hing, und beide sind im Kern erledigt. Die Kamera hat jetzt einen Weg zurück, der nichts kostet: «Sicht zurück» erscheint noch während des Ziehens, sitzt in Daumenhöhe neben der Kapsel, und ein Tipp fliegt das Brett in 1,0 bis 1,4 Sekunden heim. Dazu kommen ein kurzer Schwung nach dem Loslassen und eine Raste an den Vierteldrehungen, die (laut Code) auch einen verrutschten Tipp von selbst wieder gerade stellt. Und der Finger bekommt beim Aufsetzen eine Antwort: Ein feiner Ring steht ein bis zwei Bilder nach dem Druck um den Stein, auf ihm füllt sich später das lange Drücken, die Hand im Dorf zeigt dasselbe Zeichen in derselben Zeit, und der echte Ring ist dort jetzt so weiss wie der gezeigte. Die Zeichen sprechen zum ersten Mal eine Sprache: weisser Ring heisst «angenommen», die rote Doppelwelle heisst «steht fest» und nur noch das, «jetzt nicht» kommt ohne Rot.

Dass es nur knapp eine 8 ist, liegt an drei Stellen, an denen das Neue halb trägt. Erstens bleibt das Brett nach einem gewöhnlichen Wisch schräg stehen, und schräg ist es am Poco weiter angeschnitten (bei 45° ragt jede Seitenecke rund 55 Punkte aus dem Bild, eine Lampe steht halb im Rand); die Raste fängt nur 12° um die Vierteldrehungen. Der Schaden ist klein geworden, weil ein Tipp zurückführt, aber der Zustand, in dem die Kamera von selbst ruht, ist nicht der gute. Zweitens ist der Aufsetzring auf Sand sehr leise (Strich 0,27 mm, Leuchtdichte 1,44 zu 1, er ragt nur rund 1 mm über eine Kuppe); auf dunklen Brettern ist er gut (3,6 zu 1). Drittens ist «jetzt nicht» am Stein selbst fast nichts: ein Schein von 1,14 zu 1 und ein Wackeln unter dem Finger; die Botschaft tragen die Hand und der Puls am richtigen Stein.

Unverändert offen ist, was nicht im Auftrag stand oder abgewählt wurde: Haptik (weiter `null`, mit null gewertet), ungehörte Töne (mit null gewertet), der Neustart ohne Rückfrage und die zweite Geste für alle, die das Dorf überspringen (`waldhand` abgewählt; die zwei Sätze im Bergwald sagen nichts zu Tippen und langem Drücken). Ohne Haptik und ohne Hörprobe bleibt 8,0 die Decke dieses Blickwinkels; dort steht die Steuerung jetzt, mit wenig Luft.

## Messung

Filmuhr (`film/…/tipps.json`, `beobachtet.json`, `zeiten.json`). Der Stempel eines Tipps steht kurz vor dem Aufsetzen (in den scharfen Filmen `w3-…` rund 10 bis 30 ms, in den Filmen mit den Namen von `neu3` 53 bis 69 ms). Abstände enthalten den Weg der Aufnahme und sind Obergrenzen; über die Verzögerung des Touchscreens sagen sie nichts. «Bild steht» ist an den Einzelbildern gemessen (mittlere Abweichung zum ruhenden Bild im Brettbereich).

| Film, Eingabe | Stempel | erste sichtbare Antwort | weiter |
|---|---|---|---|
| w3-finger, Tipp auf drehbaren Spiegel (Sand) | 0,887 | Aufsetzring schwach bei 0,92, ganz ab 0,95 | steht bis zum Abheben; Spiegel dreht ab 1,05; «Ja»-Ring 1,10 bis 1,40 |
| weigern-dunkel, Tipp auf Prisma (Planeten) | 4,782 | Aufsetzring ab 4,85 | Prisma dreht ab 4,98; «Ja»-Ring 5,01 bis 5,33 |
| w3-finger, zweimal rasch | 2,436 und 2,802 | beide zählen (Stellung 2,585 und 2,951) | der zweite Aufsetzring liegt 2,87 bis 2,97 im auslaufenden Ring des ersten |
| w3-finger, langes Drücken (Sand) | 4,335 | Bahn ab 4,37 bis 4,40 | Bogen ab 4,57, geschlossen 4,77 bis 4,80, dreht 4,794 (Seite), im Bild 4,83 bis 4,87; Ring weg 4,93 |
| w3-finger, auf dem Stein ansetzen und ziehen | 6,535 | Bahn 6,63, Bogen beginnt 6,78 | bricht ab 6,85 bis 6,93, kein Zug; das Brett dreht, «Sicht zurück» 7,04 |
| uebung-1, langes Drücken im Dorf | 22,078 | Bahn bei rund 67 ms, Hand blendet bis rund 200 ms aus | Bogen ab 233 ms, geschlossen 433 bis 500 ms, dreht 533 ms; der Ring ist weiss |
| w3-nein-hell, fester Spiegel (Sand) | 0,818 | 0,97 erste rote Welle (rund 35 ms nach dem Abheben) | zweite 1,17 bis 1,45 |
| w3-nein-dunkel, fester Spiegel | 0,785 | 0,93 | zweite 1,13 bis 1,43 |
| w3-nein-dunkel, Lampe | 2,417 | 2,58 | zweite 2,78 bis 3,07 |
| w3-jetztnicht, drehbarer Spiegel, nicht dran | 2,818 | 2,97 Wackeln; Dunkel offen 3,02 bis 3,55 | Hand blendet 3,03 bis 3,10 ein, Kegel pulst 3,10 bis 3,37 |
| w3-jetztnicht, fester Spiegel, nicht dran | 5,952 | 6,10 rote Welle | zweite 6,30 bis 6,57 |
| w3-lektion, fester Spiegel im Kegel | 2,801 | 2,95 rote Welle | zweite 3,15 bis 3,42; Satz wechselt 3,42 bis 3,52; Hand am runden Spiegel 3,62 |
| w3-weiterruf, Tipp aufs gelöste Brett | 0,82 | 1,03 | Scheitel 1,17 bis 1,33, aus 1,57 |
| w3-start-tipp, Tipp aufs Startbild | 4,13 | Stern blitzt 4,19 (vor dem Abheben), Ring am Tipp 4,24 bis 4,39 | Menü blendet ab 4,54 |
| w3-sicht, Ziehen (201 Punkte in 1,2 s, 46°) | 0,803 | «Sicht zurück» 1,098 (ab 8° Drehung), blendet bis rund 1,3 ein | |
| w3-sicht, «Sicht zurück» | 3,518 | Druckzustand 3,62, Knopf weg 3,72 bis 3,82 | Bild bewegt sich ab rund 3,78 (rund 0,13 s nach dem Abheben), steht 4,87 |
| w3-loslassen, Schwung (87 Punkte in 0,35 s) | 0,785 | los bei rund 1,19 | läuft aus bis rund 2,0 bis 2,05 (0,8 s) |
| w3-loslassen, Raste (langsam bis rund 81°) | 2,651 | los bei rund 3,67 | steht gerade bei 90° ab rund 4,05 bis 4,1 (0,4 s) |
| w3-loslassen, «Sicht zurück» aus 90° | 5,167 | Bewegung ab rund 5,43 | steht rund 6,75 (1,4 s nach dem Abheben) |
| w3-sicht-dorf, Ziehen in Übung 2 | 1,603 | Hinweis zur Kamera geht 1,75 bis 1,82; «Sicht zurück» 1,923 | «Dorf überspringen» weicht (2,02 bis 2,08 beide übereinander), kommt 4,669 wieder |
| bedienung, «Neustart» (200 ms) | 18,079 | Druck 18,138 | ab 18,365, spielbar 19,423 (1,06 s; `neu3` 1,12 s) |

| Fläche, Zeichen | Mass | Beleg |
|---|---|---|
| «Sicht zurück» | im Bild rund 42 × 42, rund 10 links der Kapsel (im Stil 8) auf ihrer Mittellinie, 21 über dem unteren Rand; Mitte zu Mitte «Neustart» 56, zwischen den Tippflächen rund 13; Zeichen Fadenkreuz | `welle3/sicht.jpg` (319–433 × 2229–2343 px, Kapsel ab 461); `tipps.json` (137, 831); `src/stil/oberflaeche.css:288-293` |
| Aufsetzring (Bahn) | Halbmesser 36 (Durchmesser 73, rund 13 mm; ragt 4 bis 7 Punkte über eine Kuppe), Strich 1,5 (0,27 mm), Weiss 40 %, um den Stein, nicht um den Finger | `oberflaeche.css:191-192`; `eingabe.js:290`, `328-334` |
| Aufsetzring, Sichtbarkeit | Sand: Ring (231, 200, 171) auf Grund (212, 162, 113), Leuchtdichte 1,44 zu 1. Planeten: (130, 118, 118) auf (47, 31, 32), 3,6 zu 1. Zum Vergleich der volle Füllring auf Sand: 2,1 zu 1 bei Strich 3 | `film/w3-finger-hoch/0047.jpg` (500, 1060–1063), `0277.jpg`; `film/w3-nein-dunkel-hoch/0235.jpg` (451–454, 1200) |
| Rote Doppelwelle | Ring 1 bis 0,85 Einheiten in 0,21 s, Ring 2 ab 0,21 s bis 1,1 Einheiten in 0,3 s (rund 37 und 48 Punkte Halbmesser, der zweite ragt rund 18 Punkte über eine Kuppe) | `src/drehwerte.js:26-28`; `boegen/eng-w3-nein-hell-spiegel.jpg` |
| «jetzt nicht», Schein am Stein | Grund von (16, 25, 22) auf (24, 37, 31), 1,14 zu 1, rund eine Zelle weit | `film/w3-jetztnicht-hoch/0156.jpg` gegen `0172.jpg` (685–725 × 918–958) |
| Kamera | Ziehen 0,229° je Punkt (volle Breite = 90°); Raste 12° um 0, ±90, 180°; Schwung: Tempo der letzten 80 ms, höchstens 6 rad/s, Zeitkonstante 0,18 s; Heimflug 0,8 s + 0,25 s je rad; Zoom von Hand 0,8 bis 1,25, bleibt beim Heimflug | `eingabe.js:569-579`; `src/kamerawerte.js:5-12`; `src/seite/kamera.js:39-42, 125-141` |
| Brett bei 45° (Poco) | äussere Ecken rund 59 Punkte links und 53 rechts ausserhalb, also je gut eine Zelle; eine Lampe steht halb im rechten Rand. Ganz herausgezoomt (1,25) passte das Feld knapp (gerechnet, kein Film) | `welle3/sicht.jpg`, `welle3/sicht-klein.jpg` |

## Was zur 8 fehlte (sieben Punkte des Vorgutachtens)

1. **Kamera: «Sicht zurück», weiche Raste, Schwung. Weitgehend erledigt.** Knopf: `boegen/eng-w3-sicht.jpg` (erscheint 1,10 bis 1,30 s, noch im Ziehen), `boegen/eng-w3-sicht-zurueck.jpg` (3,52 bis 4,92 s), `welle3/sicht.jpg`. Schwung: `boegen/eng-w3-schwung.jpg` (los bei 1,23 s, dreht bis rund 2,0 s weich aus). Raste: `boegen/eng-w3-raste.jpg` (los bei 3,65 bis 3,70 s kurz vor der Vierteldrehung, steht gerade ab 3,95 bis 4,05 s; der Knopf bleibt, weil die Sicht um 90° gedreht ist). Dorf: `boegen/eng-w3-sicht-dorf.jpg`, `welle3/sicht-dorf.jpg`, `welle3/sicht-dorf-klein.jpg`; «Dorf überspringen» weicht und kommt wieder (4,669 s). Der Neustart ist nicht mehr der einzige Rückweg. **Rest:** Die Ruhelage nach einem gewöhnlichen Wisch ist schräg und angeschnitten (unten, «Aus `auffaellig.md`» und Neues 1). Die Raste bei 0° (verrutschter Tipp stellt sich gerade) steht im Code (`kamera.js:139`, `kamerawerte.js:19-22`) und in keinem Film.
2. **Antwort beim Aufsetzen neben der Kuppe, eigene Form für «Nein». Teilweise.** Der Ring beim Aufsetzen ist da, kommt rechtzeitig und ist mit dem Füllring ein Zeichen (`boegen/eng-w3-ring-kurz.jpg` 0,92 bis 1,08 s; `boegen/eng-w3-ring-lang.jpg` 4,37 bis 4,90 s). Auf dunklem Grund sieht man ihn (`boegen/eng-drehung-dunkel.jpg` 4,85 bis 5,01 s), auf Sand ist er zu leise (`boegen/eng-drehung-sand.jpg` 4,88 bis 5,05 s; Messung oben). «Nein» hat eine eigene Form: zwei Schläge statt eines Rings, auf Sand und im Dunkeln klar (`boegen/eng-w3-nein-hell-spiegel.jpg` 0,97 bis 1,45 s, `boegen/eng-w3-nein-dunkel-spiegel.jpg` 0,93 bis 1,43 s, Lampen ebenso). Die gewollte Weigerung in Schritt 2 des Dorfs läuft jetzt mit voller Welle über die Kuppe hinaus (`boegen/eng-w3-lektion-stein.jpg` 2,95 bis 3,42 s; im Film der Übung `boegen/eng-kegel-weigern.jpg` 7,71 bis 8,18 s). **Rest:** Sichtbarkeit des Aufsetzrings auf hellem Grund; die Drehung selbst und das «Nein» kommen weiter erst beim Abheben (bei der Drehung gewollt, wegen des langen Drückens).
3. **Zweite Geste ohne Dorf. Offen, Entscheid des Nutzers.** Die zwei Sätze im Bergwald lauten «Jetzt bist du dran. Bring jede Farbe zu ihrem Kristall.» und «Weisst du nicht mehr, was ein Kristall braucht? Tippe ihn an.» (`welle3/wald-level-1.jpg`, `welle3/wald-level-2.jpg`); zu Tippen und langem Drücken am Stein sagen sie nichts, und `waldhand` ist abgewählt. Wer «Gleich in den Wald» wählt oder das Dorf überspringt, erfährt vom langen Drücken weiter nichts. Es wiegt wenig (weitertippen führt zum selben Ziel), aber es ist nicht erledigt.
4. **Echter Ring im Dorf so hell wie der gezeigte. Erledigt.** `boegen/eng-ring-nebeneinander.jpg`: beide Reihen weiss, die Bahn steht bei der Hand ab 33 ms, beim Spieler ab 67 ms, der Bogen beginnt bei beiden um 233 ms und schliesst um 467 bis 500 ms. Damit ist auch «gleicher Schluss, anderer Anfang» erledigt.
5. **«Noch nicht dran» von «steht fest» unterscheiden. Erledigt, mit Preis.** Drehbare Steine und Kristalle, die nicht dran sind, bekommen kein Rot mehr (`boegen/eng-w3-jetztnicht-stein.jpg` 2,97 bis 3,55 s; Prisma in Übung 2: `boegen/eng-nicht-dran.jpg` 3,83 bis 4,30 s), feste behalten es (`boegen/eng-w3-jetztnicht-fest.jpg` 6,10 bis 6,57 s). Der Preis steht unter «Schlechter geworden».
6. **«Weiter» auf der Karte ruft so deutlich wie im Band. Erledigt.** `boegen/eng-w3-weiterruf.jpg` 1,03 bis 1,57 s: heller Rand, Wachsen, rund 0,5 s (vorher 0,2 s graues Aufhellen).
7. **Neustart ohne Rückweg. Offen, unverändert** (1,06 s bis spielbar, keine Rückfrage). Er wiegt weniger, weil er nicht mehr der Weg zur Ausgangssicht ist; neu steht aber «Sicht zurück» direkt neben ihm (Neues 4).

## Frühere Befunde, soweit sich etwas geändert hat

- **E1 Antwort erst beim Loslassen: teilweise behoben** (Punkt 2 oben). Beim Aufsetzen auf einen Stein, der drehen darf, steht der Ring; feste Steine und solche, die nicht dran sind, bekommen beim Aufsetzen nichts, was zur Sprache passt (kein Ring = nicht angenommen), aber wer einen festen Stein lange hält, sieht bis zum Abheben gar nichts (`eingabe.js:643, 711-716`; kein Film).
- **E4, verrutschtes Tippen:** weiter ohne Film; neu im Code: Ein Tipp, der mehr als 10 Punkte rutscht, dreht die Sicht ein wenig, und die Raste stellt sie beim Loslassen zurück, solange es unter 12° (52 Punkte) bleibt.
- **E6 Kamera im Hochformat: weitgehend behoben** (Punkt 1 oben).
- **E3, E5, E8, E10, U-G1:** unverändert (Neustart ohne Rückfrage; Haptik `null`, `src/seite/haptik.js:14`; Kapsel 16 Punkte vom Rand; Tippen im Aufbau ohne Film; zu früher Tipp mit hellem Ring).
- **U-G2:** offen (Punkt 3 oben).
- **Welle 1, Neu 3 («Ja» und «Nein» gleiche Form): behoben.** Auf dunklem Grund trennt jetzt auch die Form: ein weicher Ring gegen zwei Schläge (`boegen/eng-drehung-dunkel.jpg` 5,01 bis 5,33 s gegen `boegen/eng-w3-nein-dunkel-spiegel.jpg`). **Neu 4** (weisser Ring des «Ja» auf Sand mässig): unverändert (`boegen/eng-drehung-sand.jpg` 5,05 bis 5,35 s).
- **Nacharbeit, Neues 1 bis 4:** behoben (Punkte 4, 5, 6 oben). **Neues 5** (Wischen der Übersicht, Zurück-Geste von Android): unverändert ungeprüft. **Neues 7** (Kamera im Dorf ohne Rückweg): der Rückweg steht (`film/w3-sicht-dorf-hoch`, Heimflug 4,67 bis rund 5,7 s); ungelernt bleibt sie, der Hinweis steht nur in Übung 2 und geht mit der ersten Geste (1,75 bis 1,82 s), `kameraschritt` ist abgewählt.
- **Abbruch des langen Drückens durch Ziehen** (im Vorgutachten ohne Film): jetzt belegt, sauber (w3-finger 6,78 bis 6,93 s, der Bogen hält an und blendet aus, der Stein dreht nicht).

## Die neuen Rückmeldungen einzeln

**Aufsetzring (`aufsetzring`).** Rechtzeitig: ja, ein bis zwei Bilder nach dem Druck (0,92 bis 0,95 s bei Stempel 0,887). Ein Zeichen: ja, dieselbe Bahn, auf der sich der Füllring füllt, und die Hand im Dorf zeigt sie gleich. Bei einem gewöhnlichen Tipp blitzt kein Bogen auf (Füllen erst ab 180 ms). Neben der Kuppe: knapp. Der Ring hat 73 Punkte Durchmesser und liegt um den Stein; über eine Kuppe ragt er nur 4 bis 7 Punkte, und der Strich ist mit 1,5 Punkten und 40 % Weiss fein. Auf dunklen Brettern reicht das (3,6 zu 1), auf Sand nicht (1,44 zu 1): Dort sehe ich ihn im vergrösserten Standbild, am Handy unter einem Daumen würde ich nicht darauf wetten. Auf dichten Brettern läuft die Bahn durch die Nachbarsteine (`film/w3-nein-hell-hoch`, 4,20 s: durch die Lampe darüber); das stört nicht. Urteil: richtig gebaut, auf hellem Grund zu leise.

**Füllring.** Unverändert gut, jetzt im Dorf weiss; er schliesst und steht rund 50 ms, bevor der Stein dreht (`boegen/eng-w3-ring-lang.jpg` 4,77 bis 4,83 s).

**Rote Doppelwelle (`nein-doppelt`, `nein-voll`).** Sichtbar: ja, auf Sand als dunkles Rot, im Dunkeln als Licht; der zweite Ring ragt rund 18 Punkte über eine Kuppe. Rechtzeitig: 35 bis 50 ms nach dem Abheben, zusammen rund 0,5 s, im Takt des Wackelns. Als «Nein» ohne Farbe lesbar: ja, zwei Schläge gegen einen. In der Lektion am hell beleuchteten Spiegel überstrahlt der weisse Schein den ersten Schlag zum Teil (`boegen/eng-w3-lektion-stein.jpg` 2,95 bis 3,10 s), der zweite läuft frei darüber hinaus (3,22 bis 3,40 s); das reicht, die Beobachtung aus `auffaellig.md` stimmt, wiegt aber nichts. Der Satz wechselt erst nach dem Wackeln (3,42 bis 3,52 s): gut.

**«Jetzt nicht» (`jetztnicht`).** Als Satz verständlich: Der Stein wackelt, das Dunkel gibt ihn frei, die Hand blendet am richtigen Stein ein, dessen Kegel pulst golden (`boegen/eng-w3-jetztnicht-brett.jpg` 3,03 bis 3,37 s; `boegen/eng-falsch-1-brett.jpg` 3,90 bis 4,25 s). Am Stein selbst, dort, wo der Blick beim Tippen ist: fast nichts (Messung oben, 1,14 zu 1; das Wackeln eines Spiegels, den man von der Kante sieht, liegt unter dem Finger). Es funktioniert, weil die Hand als Bewegung am Rand des Blicks auftaucht; ein eigenes Zeichen ist es nicht. Mehr unter «Aus `auffaellig.md`».

**«Weiter» ruft (`weiterruf`).** Sichtbar, rechtzeitig (rund 80 ms nach dem Abheben), gleich laut wie im Band. Erledigt.

**Startbild (`tippantwort`).** Der Stern blitzt noch vor dem Abheben (4,19 s bei Stempel 4,13), an der Tippstelle läuft ein weisser Ring (`boegen/eng-w3-start-antwort.jpg` 4,24 bis 4,39 s), dann blendet das Menü. Passt zur Sprache des Bretts.

**«Sicht zurück» (`sicht`).** Erscheint, sobald die Sicht 8° verdreht ist, mit Druckzustand (Ring, 3,62 bis 3,72 s), geht mit dem Tipp; das Brett setzt sich rund 0,13 s nach dem Abheben in Bewegung. Das Fadenkreuz liest sich als «ausrichten» und ist mit «Neustart» nicht zu verwechseln. Bei 360 × 640 und im Dorf liegt nichts aufeinander (`welle3/sicht-klein.jpg`, `welle3/sicht-dorf-klein.jpg`).

**Schwung und Raste (`schwung`, `raste`).** Im Film weich und kurz: 0,8 s Auslauf, 0,4 s bis gerade, keine zwei Bewegungen hintereinander (der Schwung läuft gleich ins Ziel der Raste, `kamerawerte.js:44-48`). Ob das Tempo stimmt, entscheidet der Finger (Lücke).

**Eine Sprache?** Ja. Weisser Ring: angenommen (Bahn beim Aufsetzen, Füllen beim Halten, auslaufender Ring nach der Drehung; am gelösten Brett ein warmer Ring und «Weiter» ruft). Rote Doppelwelle mit Wackeln: steht fest, im Level wie im Dorf, und nur das. Wackeln ohne Rot, dazu Hand und Puls: jetzt nicht, dort. Zwei kleine Brüche: Der feine Ring beim Aufsetzen liegt als scharfer Kreis auf dem Bildschirm, der Ring nach der Drehung als weicher Kreis am Boden und beginnt kleiner (Halbmesser rund 20 statt 36 Punkte); bei 1,07 bis 1,10 s stehen kurz beide. Und «Nein» kommt erst beim Abheben, «Ja» schon beim Aufsetzen.

## Aus `auffaellig.md` geprüft

- **«Jetzt nicht» ist auf dem dunklen Brett schwach: stimmt.** Der Grund hellt um den Stein von (16, 25, 22) auf (24, 37, 31) auf, das ist ein Leuchtdichteverhältnis von 1,14 zu 1 über rund eine Zelle, 0,5 s lang (`film/w3-jetztnicht-hoch/0156.jpg` gegen `0172.jpg`). In `neu3` lief an derselben Stelle eine rote Welle, breiter als eine Kuppe (`neu3/boegen/eng-nicht-dran.jpg` 3,82 bis 4,13 s). Das Zeichen lebt jetzt von Hand und Puls, die 60 bis 150 ms später am richtigen Stein stehen. Solange die Hand kommt, reicht es. Ich würde dem Stein trotzdem ein eigenes, farbloses Zeichen geben, das über die Kuppe hinausreicht (etwa das Freigeben des Dunkels doppelt so hell oder ein einzelner grauer Ring, der nicht ausläuft, sondern zurückfällt).
- **Bei 45° gedrehter Ansicht sind die Ecken abgeschnitten: stimmt, und es ist die Ruhelage.** `welle3/sicht.jpg`: Die äusseren Ecken liegen rund 59 Punkte links und 53 Punkte rechts ausserhalb, die gelbe Lampe steht halb im rechten Rand; `welle3/sicht-klein.jpg` ebenso. Im Dorf sind nur leere Ecken betroffen (`welle3/sicht-dorf.jpg`), bei 360 × 640 liegt die vordere Ecke unter dem Band (`welle3/sicht-dorf-klein.jpg`). Entscheidend ist, wie man dorthin kommt: Ein Wisch von 100 bis 250 Punkten dreht um 23 bis 57°, die Raste fängt nur 12° um die Vierteldrehungen, also endet ein gewöhnlicher Wisch im angeschnittenen Bereich. Der Film der Bedienung zeigt es: Von 3 bis 18 s wird auf einem Brett gespielt, dessen Lampe rechts und dessen Ecken links fehlen (`boegen/bedienung-hoch-uebersicht.jpg`; `film/bedienung-hoch`, 7,3 bis 10,0 s), und im Film `w3-loslassen` bleibt das Brett nach dem Schwung bei rund 40° stehen (2,0 bis 2,6 s). Gerade (0°, 90°) passt es. Ein Abstand, der mit der Drehung wächst, ist laut `kamera.js:39` schon einmal verworfen worden («pumpte»); bleibt die Raste: Liesse man das Brett beim Loslassen immer zur nächsten Vierteldrehung gleiten (frei nur unter dem Finger), gäbe es keine angeschnittene Ruhelage mehr.
- **«Dorf überspringen» und «Sicht zurück» 0,1 s übereinander: stimmt** (`boegen/eng-w3-sicht-dorf.jpg` 2,02 bis 2,08 s), eine Überblendung, wiegt nichts.

## Schlechter geworden? (Stichproben gegen `neu3`)

- **«Nicht dran» am Stein selbst ist leiser als vorher.** Gewählt und im Sinn richtig (Rot heisst nur noch «steht fest»), aber die Antwort neben dem Finger ist von «unübersehbar» auf «kaum» gefallen (`neu3/boegen/eng-nicht-dran.jpg` gegen `neu4/boegen/eng-nicht-dran.jpg`).
- **Der erste Tipp nach einem Wisch kann verloren gehen (aus dem Code, kein Film).** Solange der Schwung läuft, hält ein Aufsetzen nur die Kamera an und zählt nicht als Tipp (`eingabe.js:632-635`): keine Drehung, kein Ring, keine Welle. Der Schwung endet erst unter 0,02 rad/s; im Film dauert er 0,8 s, und im letzten Drittel kriecht das Brett nur noch. Vor Welle 3 nahm das Brett einen Tipp sofort nach dem Ziehen an.
- **Sonst nichts.** Zeiten wie in `neu3` (Drehung rund 200 bis 220 ms nach dem Stempel, Weigerung 35 bis 50 ms nach dem Abheben, Füllring 180/220/50 ms, Neustart 1,06 gegen 1,12 s; `zeiten.md` zeigt nirgends mehr als 0,15 s). Kapsel, Karte und Band unverändert. Rasche Doppeltipps zählen beide (w3-finger 2,585 und 2,951 s).

## Neu aufgefallen

1. **Die Kamera ruht dort, wo das Brett nicht passt.** Siehe oben. Dazu: Eine Vierteldrehung braucht einen Wisch über die ganze Breite (0,229° je Punkt, `eingabe.js:570`) oder einen Schwung; die geraden Lagen, in denen alles passt, erreicht man also schwerer als die schrägen. Der Zoom von Hand bleibt beim Heimflug (Wunsch des Nutzers), für ihn gibt es weiter keinen Knopf zurück.
2. **Aufsetzring auf hellem Grund zu leise.** `boegen/eng-w3-ring-kurz.jpg` 0,95 bis 1,08 s; Messung oben. Gefilmt ist nur die Wüste; das Brett am Meer ist ähnlich hell. Ein dunkler Begleitstrich oder mehr Deckkraft auf hellem Grund (wie es die rote Welle schon unterscheidet, `eingabe.js:228`) würde reichen.
3. **Toter Tipp im auslaufenden Schwung** (oben, «Schlechter geworden»). Am Gerät prüfen; wenn er stört: den Schwung früher enden lassen (bei rund 0,15 rad/s) oder einen Tipp auf einen Stein zählen, sobald das Brett langsamer ist.
4. **«Sicht zurück» steht rund 13 Punkte neben «Neustart» ohne Rückfrage.** Mitte zu Mitte 56 Punkte (`welle3/sicht.jpg`). Der harmloseste Knopf der Leiste hat den einzigen als Nachbarn, der den Stand löscht. Die Flächen sind gross genug; es ist ein Grund mehr für E3 (Rückfrage oder Rückgängig), kein eigener Mangel.
5. **Langes Halten auf einem festen Stein ist bis zum Abheben stumm** (`eingabe.js:711-716`; kein Film). Die Weigerung könnte nach 450 ms von selbst kommen, so wie das lange Drücken von selbst dreht.
6. **Zwei Ringe, zwei Macharten.** Aufsetzring (scharf, auf dem Bildschirm, Halbmesser 36) und «Ja»-Ring (weich, am Boden, beginnt bei rund 20) lösen einander mit einem Sprung ab (`boegen/eng-w3-ring-kurz.jpg` 1,07 bis 1,12 s); bei raschen Tipps liegen sie 0,1 s ineinander (w3-finger 2,87 bis 2,97 s). Klein; schöner wäre, der auslaufende Ring begänne auf der Bahn.
7. **Gut gelöst, ohne Abzug:** Der Füllring bricht beim Ziehen sofort ab (w3-finger 6,85 s); der Schwung läuft direkt ins Ziel der Raste; der Hinweis zur Kamera geht mit der ersten Geste; «Dorf überspringen» weicht nur, solange der Knopf dort stünde; der Heimflug beginnt 0,13 s nach dem Abheben.

## Was zur nächsten Stufe fehlt (nach Gewicht)

Damit die 8,0 sicher wird:

1. **Abnahme am Poco:** Aufsetzring unter Daumen und Zeigefinger, Schwung und Raste, toter Tipp, Rand-Wisch gegen die Zurück-Geste von Android. Bringt keine Punkte, entscheidet aber, ob die Note hält.
2. **Kamera: keine angeschnittene Ruhelage** (Raste beim Loslassen immer zur nächsten Vierteldrehung, oder eine andere Lösung, bei der die Lampe am Rand nie fehlt). Rund 0,1. Entscheid des Nutzers, `raste-weit` und `zenit` standen nicht zur Wahl.
3. **Aufsetzring auf hellem Grund sichtbar machen.** Rund 0,05, wenige Zeilen; schliesst E1 für die angenommenen Steine ganz.
4. **Toter Tipp im Schwung.** Rund 0,03, wenige Zeilen.

Für eine 8,5:

5. **Haptik in der App** (Einrasten, Weigerung als Doppelstoss, Treffer, Gelöst sind schon verdrahtet, `haptik.geraet` fehlt). Rund 0,25 bis 0,3; ohne sie sehe ich keine 8,5.
6. **Hörprobe bestanden** (Tonpaar der Drehung, Schlag der Weigerung, `nein-schlag`, Tastenton). Rund 0,1.
7. **Zweite Geste ausserhalb des Dorfs** (heute abgewählt; denkbar bei Bedarf, etwa die Hand mit Füllring, wenn jemand einen Stein mehrmals ganz herumtippt). Rund 0,05 bis 0,1.
8. **Neustart mit Rückfrage oder Rückgängig.** Rund 0,05.
9. **«Jetzt nicht» mit eigenem Zeichen neben der Kuppe.** Rund 0,03.
10. **Weigerung beim langen Halten, Übergang der zwei Ringe.** Zusammen sehr klein.

## Was ich nicht beurteilen konnte

- **Gefühl am Gerät:** Verzögerung des Touchscreens (ein Tipp ist im Film ohnehin erst rund 0,1 s nach dem Loslassen zu sehen), Ruckeln, Reichweite mit einer Hand, Grösse einer echten Kuppe gegen den Aufsetzring. Die Züge im Film sind gleichförmige Bewegungen des Werkzeugs (353 ms und 1002 ms); über Schwung und Raste unter einem Finger, der beim Abheben nachzieht oder stockt, sagen sie nichts.
- **Haptik:** nur Code, mit null gewertet. **Töne** (auch die elf neuen, `nein-schlag`): in keiner Aufnahme zu hören, mit null gewertet, nicht als Mangel.
- **Nicht gefilmt:** Raste bei 0° (kleiner Wisch stellt sich gerade), verrutschte Tipps, ein Tipp während des Schwungs, langes Halten auf einem festen Stein, Zoom mit zwei Fingern (auch ob das Feld bei 45° ganz herausgezoomt passt), Neigung allein, «weniger Bewegung» (kein Schwung), die gedrehte Sicht in anderen Welten als Wüste und Dorf, der Aufsetzring am Meer, im Bergwald und am Vulkan, die Führung (Hand, Kegel) bei gedrehter Sicht im Dorf, Tippen im Aufbau.
- **360 × 640 und Handy quer:** für die Steuerung nur Standbilder (`welle3/sicht-klein.jpg`, `welle3/sicht-dorf-klein.jpg`), keine Bewegung. Englisch, Würfel-Level, linke Hand: nicht im Material.
- **Wischen vom Bildschirmrand:** Das Brett reicht bis an beide Ränder, und eine Vierteldrehung braucht die ganze Breite; ob die Zurück-Geste von Android dazwischenkommt, zeigt kein Film.

## Wie gemessen

Nur gelesen und gemessen, nichts am Code, an Tests oder an den Aufnahmen geändert. Ausschnitte und Farbwerte mit eigenen kleinen Node-Skripten ohne Fremdpakete (JPEG-Leser, Profil, Mittelwert, Bildruhe) in `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\389418316066\scratchpad\gutachten-w3\steuerung\`. Farbwerte stammen aus JPEG-Bildern der Filme; Leuchtdichten nach WCAG gerechnet. Die Lage der Brettecken bei 45° ist aus den sichtbaren Kanten in `welle3/sicht.jpg` verlängert (auf rund 10 Punkte genau).
