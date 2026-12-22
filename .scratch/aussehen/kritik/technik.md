# Kritik am Konzept: Technische Leitung (21.12.2026)

Geprüft wurde die erste Fassung von `spec.md`. Die Korrekturen sind in die zweite Fassung eingearbeitet.

## Urteil

Welle 1 ist mit three r147 und auf dem Handy machbar, aber nicht so, wie sie dasteht. Der Schnitt nach Paketen taugt nicht für parallele Arbeit: P1, P2 und P4 schreiben in dieselbe Funktion des Kristalls, P2 und P4 in denselben Strahl-Shader, P2, P3 und P4 in feld.js und in die Weckliste der Schleife. Zwei Punkte sind deutlich unterschätzt und beide vom Prüfer ohne Gegenprüfung ergänzt: das Abfliessen des alten Lichts (P2) und der Levelwechsel in 1,4 s (P4), dessen Zahlen rechnerisch nicht aufgehen. P1 enthält einen Widerspruch zur eigenen Regel (Kantenlicht) und nennt keine der Bedingungen, unter denen r147 mitten im Spiel Shader neu übersetzt. Ohne eine kleine Vorarbeit mit festen Verträgen, eine Wertetabelle je Paket und eine Regel für die Referenzbilder soll kein Auftrag starten. Alle Pfade unten gelten relativ zu C:/workspace/custom/prisma.worktrees/aussehen.

## Korrekturen

### Vorgehen (muss)

**Problem.** Die Pakete lassen sich nicht parallel auf eigenen Branches bauen, und «jedes Paket einzeln streichbar» stimmt technisch nicht. updateTarget wird von P1 (Aufblühen), P2 (Einschlag) und P4 (Antwort auf den Puls) umgeschrieben, dazu setzt die Feier dort flash. Der Strahl-Shader gehört P2 (Komet, Abfliessen) und P4 (Puls, Einatmen). feld.js teilen sich P2, P3 und P4. Jede neue Animation braucht einen Eintrag in sceneLoop.pending. P3 braucht den Teller aus P1, P4 den Puls aus P2.

**Änderung.** Das Vorgehen ersetzen: zuerst eine kleine Vorarbeit ohne sichtbare Änderung (Verträge und Stubs, siehe Umsetzungsschnitt), dann vier Aufträge nach Dateibesitz statt nach Paket, mit fester Reihenfolge beim Zusammenführen. Die Leitplanke umformulieren: einzeln abnehmbar ist ein Paket nur in dieser Reihenfolge; ein früheres Paket nachträglich zu streichen kostet Umbau. Für den Vergleich auf dem Gerät je Paket einen Schalter in der Adresse vorsehen, wie bei ?spiegel=alle und ?ruhetakt.

**Beleg.** src/seite/brett/elemente.js:438-467; src/seite/levelfluss.js:241; src/seite/brett/feld.js:200-249 und 262-353; src/seite/szene.js:141-164; .scratch/aussehen/spec.md:66-68, 75-76, 90-91, 140-142

### P1 (muss)

**Problem.** Das Konzept nennt keine Regel gegen Hänger durch neue Shader. In r147 wird ein Programm gelöscht, sobald kein Material es mehr hält. disposeTree gibt bei jedem Levelwechsel alle elementeigenen Materialien frei (Kristall, Glas, Blocker, Linsen). Am Leben halten die Programme nur die unsichtbaren Vorwärm-Elemente, je Art eines, gewählt nach el.type. Eine Variante mit anderem Programm (fest oder drehbar, Handy oder Desktop), eine später gesetzte Umgebung des Kristalls oder ein Wert, der clearcoat oder iridescence über null schaltet, übersetzt mitten im Spiel neu, auf dem Handy 10 bis 50 ms je Programm.

**Änderung.** In P1 als Bedingungen aufnehmen: Die eigene Umgebung des Kristalls entsteht im Seitenstart vor vorwaermElemente und hängt ab Erzeugung am Material. Keine Animation schaltet clearcoat, iridescence, transmission oder alphaTest über null und keine wechselt map, envMap, side oder flatShading. vorwaermElemente deckt jede Variante ab, nicht nur jede Art. Kein neues THREE-Licht, kein Tausch von scene.environment: beides übersetzt alle beleuchteten Programme neu. Dasselbe gilt für alle neuen Flächen aus P2 bis P4.

**Beleg.** src/seite/brett/feld.js:40-49; src/seite/schleife.js:204-236 und 259-270; src/seite/levelfluss.js:402-423; vendor/three-0.147.0/three.min.js (Setter von clearcoat und iridescence erhöhen version beim Wechsel über null; releaseProgram löscht bei usedTimes 0); selbst geprüft

### P1 (muss)

**Problem.** P1 verlangt «ein Kantenlicht im Shader der geteilten Materialien». Der bessere Vorschlag des Prüfers zu E1 ersetzt das Kantenlicht ausdrücklich durch echte Fasen: Es wirkt auf flachen Oberseiten bei der steilen Handy-Ansicht nicht, und ein heller Rand nach Blickwinkel ist schon das Zeichen für Schweben. Das Konzept bricht damit seine eigene Regel. Offen bleibt ausserdem, wo die drei Farben je Himmel stehen und wie sie beim Weltwechsel überblenden. Geteilt sind nur die Materialien in MAT; Blocker, Kristall und Glas haben je Element ein eigenes.

**Änderung.** Das Kantenlicht streichen. Die drei Farben als einen Satz Weltwerte je Himmel festlegen (ein gemeinsames Uniform-Objekt, überblendet mit dem Brett), den auch P2 (Stärke des Saums, heller Grund) und P4 (dunkler Saum der Funken, Stoff des Alls) lesen. Das onBeforeCompile muss für alle Stein-Materialien denselben Text haben, sonst entstehen mehr Programme. Den Glanz des Spiegels (30 Prozent Horizontfarbe, gleitende Streifen) im Shader aus Normale und Blick rechnen: MAT.mirror ist ein Material für alle Spiegel, ein Wert je Spiegel geht dort nicht.

**Beleg.** .scratch/aussehen/gutachten/elemente.md:39-43 (E1, Gegenprüfung und besserer Vorschlag); .scratch/aussehen/spec.md:59-60; src/seite/eingabe.js:72-90 und 159-168; src/seite/brett/elemente.js:83-100, 370-378, 773-775

### P1 (muss)

**Problem.** Aufbaukosten und Zeichenaufrufe fehlen ganz. Heute baut jede Fabrik je Element neue Geometrien; ein drehbarer Spiegel hat 17 Netze, 9 davon werfen Schatten, alle zählen im All noch einmal in der Spiegelung und beim Schweben als Überzug. P1 fügt T-Profil, Knäufe, Fasen, Kappen und Schauglas hinzu. Das nächste Level entsteht in Häppchen von 6 ms, der Rest in einem Bild (heute bis 135 ms gedrosselt, rund 40 ms auf dem Poco). Dazu liest makeInteractive den Radius des Tellers aus children[0].children[0].geometry.parameters.radiusTop: Mit einer gefasten Drehgeometrie fällt der Strichring still auf den falschen Radius.

**Änderung.** In P1 aufnehmen: Geometrien je Elementart einmal bauen und teilen (SHARED_GEOMETRIES), starre Teile gleichen Materials zu einem Netz zusammenfügen (mergeGeometries gibt es). Obergrenze: kein Element hat mehr Netze als heute, Ziel für den Spiegel höchstens 8. Vorher und nachher messen: Zeichenaufrufe je Level, «Level: Rest aufbauen» aus dem Protokoll der Arbeit, Startzeit. Den Radius des Tellers als Feld am Modell übergeben statt aus der Geometrie zu lesen.

**Beleg.** src/seite/brett/elemente.js:160-170, 257-303; src/seite/eingabe.js:171-183 und 200-201; src/seite/brett/feld.js:133-153 und 170

### P2 (muss)

**Problem.** «Altes Licht fliesst stromabwärts ab» ist kein Zusatz im Shader, sondern ein Umbau der Lebensdauer. Betroffen sind: aLife in drei Materialien, das Verfallen sterbender Abschnitte, das Aufräumen in tick, settleAt, fadeAt für Blitze, der Staub (kürzt nur vom Ende und teilt 32 bis 48 Abschnitte), die Lichtflecken (nur lebende) und das Erlöschen von Kristall, Prisma, Filter und Kombinator, das heute sofort geschieht. Der neue Strahl startet erst nach 0,17 s, das alte Ende sofort: «der Strahl schwenkt um» stimmt so nicht. Liegt der Tod in der Zukunft, liefert fadeAt Werte über 1. Der Befund stammt vom Prüfer ohne Gegenprüfung.

**Änderung.** Als eigenen Strang in P2 führen, zuletzt und einzeln streichbar. Die Zeitrechnung (Front, Ende, Ausblenden) in ein Modul ohne THREE auslagern, wie src/rezeptlage.js, mit Node-Test. Regeln festschreiben: ein Schnittort je Änderung (kleinste Weglänge der entfallenen Abschnitte, wie freshStart), Tod gleich jetzt plus Verzögerung der Drehung, kein Komet an sterbenden Abschnitten, ein Kristall hält «getroffen», bis das Ende ihn erreicht. Komet und farbiger Saum sind davon unabhängig und zuerst zu liefern.

**Beleg.** src/seite/brett/strahlen.js:34, 43-52, 77, 121-142, 601, 626-637, 685, 723-730, 750-754, 780-787; src/seite/brett/feld.js:209-226, 253, 278; src/seite/brett/elemente.js:518-522; .scratch/aussehen/gutachten/licht.md:227-239

### P4 (muss)

**Problem.** «Rollen im Aufbau» und «höchstens 1,4 s bis spielbar» gehen rechnerisch nicht zusammen. Mit den Werten der Gutachten (Abbau 0,3 s, Versatz 0,018 je Schritt, Wachsen 0,6 s, je Gruppe 0,12 s bei bis zu sechs Gruppen) dauert der Wechsel rund 1,94 s, länger als heute (1,84 s). Die Überlappung von altem und neuem Feld aus U-E3 ist ohne Gegenprüfung: Der Ablauf hat einen Satz Objekte, loadLevel entfernt das alte Feld sofort, alte und neue Elemente stünden in denselben Zellen ineinander, und die Geschichte hängt am Ende des Versinkens. Ein kürzeres Versinken lässt dem Vorab-Bauen weniger Zeit, der Rest fällt in ein Bild.

**Änderung.** Zahlen festlegen, die aufgehen, und «spielbar» definieren. Empfehlung: keine Überlappung zweier Felder in Welle 1. Abbau beginnt im ersten Bild (0,25 s, Versatz 0,018), Wachsen 0,45 s, Gruppenversatz 0,06 s, das ergibt rund 1,4 s. Zusätzlich gilt ein drehbares Element als bedienbar, sobald es selbst steht. story.holdEnter und sunk bleiben unverändert. Abnahme mit brett-probe mechanik und reise (keine neue Lücke über 100 ms) und der gemessenen Zeit «Level: Rest aufbauen».

**Beleg.** src/seite/levelfluss.js:295-299, 347-350, 353-399, 445-464; src/seite/brett/feld.js:141-198; src/seite/geschichte/geschichte.js:1786-1791; .scratch/aussehen/gutachten/animation.md:85-104 und 275-288

### P3 (muss)

**Problem.** «Der Lösungsmoment ist geschützt» sagt nicht, ab wann. flow.solved gilt erst, wenn alle Kristalle über 0,85 leuchten: nach der Verzögerung der Drehung (0,17 s), der Laufzeit des Strahls und rund 0,25 s Nachführen. In dieser Zeit dreht ein zweites Tippen die Lösung weiter weg; P4 verlängert die Zeit bis zur Tafel noch (Einatmen, Puls). P3 (Schutz) und P4 (Eingabe früher frei, kein stumm verschluckter Tipp) ändern dieselben drei Sperren. Im Dorf gilt die Sperre der Führung schon ab enterLevel, die Führung startet aber erst, wenn das Brett steht.

**Änderung.** Die Sperre als Zustand statt als Zeit festlegen: ab der Drehung, mit der die Logik gelöst meldet, bis die Tafel steht. Neustart, Menü und «Überspringen» bleiben frei (eine Probe tippt «Überspringen» mitten in der Feier). Das Element antwortet in der Sperre mit dem Druckzustand, ohne zu drehen. Alle Sperren laufen über ein Prädikat an einer Stelle, das der Auftrag «Drehen» besitzt; er liefert auch die Antwort auf zu frühe Tipps aus P4. Im Dorf keine frühere Freigabe vor fuehrung.start.

**Beleg.** src/seite/levelfluss.js:429-442; src/seite/brett/feld.js:263-264 und 323-324; src/seite/eingabe.js:42; src/seite/fuehrung.js:73 und 100-104; tests/geschichte-probe.mjs:2457-2466

### P3 (muss)

**Problem.** Die Drehung «als Feder» ist nicht festgelegt, und zwei bessere Vorschläge widersprechen sich: 5 Grad bei jedem Klick (Animation B1) gegen höchstens 3 Grad nur beim letzten Klick einer Folge (Steuerung E1). Eine numerisch gerechnete Feder mit Scheitel bei 90 ms verträgt den längsten Zeitschritt von 0,05 s nicht; in solchen Schritten spult auch der Bildvergleich vor. Die Probe der Bedienung liest den Winkel nach 700 ms und nach drei schnellen Klicks das Ziel.

**Änderung.** Die Feder als geschlossene Kurve über die Zeit seit dem Klick vorschreiben, die am Ende exakt auf dem Ziel steht. Bei einem Folgeklick die Geschwindigkeit aus der Kurve übernehmen und die unterbrochene Drehung ohne Überschwingen weiterführen. Den Wert (5 oder 3 Grad) entscheiden. ROTATE.beamDelay auf den ersten Durchgang durchs Ziel legen (rund 0,09 bis 0,11 s) und mit dem Abfliessen aus P2 abstimmen. Der Strahl macht das Überschwingen nicht mit.

**Beleg.** src/seite/schleife.js:35 und 161-165; src/seite/brett/feld.js:251-293; tests/interaction-probe.js:27 und 37-42; .scratch/aussehen/gutachten/animation.md:25-44; .scratch/aussehen/gutachten/steuerung.md:25-44

### P3 (sollte)

**Problem.** Schweben, Drücken und Schatten sind unterschätzt. Die Nachführung des Schwebens braucht rund 0,87 s bis zur Ruhe, nicht 120 ms; hebt sich das Element damit, wird die Schattenkarte beim Überfahren des Bretts dauernd neu gerechnet (alle Werfer, Desktop 2048, weiche Schatten). pointerdown setzt auch beim Finger das Schweben: Heben und Senken fielen zusammen. Die rote Welle fester Elemente entstünde in makeRefusing, das die Vorwärm-Elemente nicht durchlaufen. Dauerhafte Schmuckbewegung (Funkeln, Glanzstreifen) muss als Ruhe gelten, sonst entfällt die Ruhe-Bildrate.

**Änderung.** Für das Heben eine eigene Kurve mit festem Ende (120 ms) und Schatten nur, solange sich die Höhe ändert. Beim Finger kein Heben. Gesenkt wird nur der Teller-Knoten, nicht das ganze Element. Neue Flächen (auslaufender Ring, rote Welle) gehören in u.warmup und in die Vorwärm-Elemente; den Füllring beim Halten als DOM-Ring der Zeigehand bauen. Regel für ADR 0009: Kurze Antworten stehen in der Weckliste, dauerhafter Schmuck nicht und muss mit 30 Bildern ruhig wirken.

**Beleg.** src/seite/eingabe.js:25, 216-219, 234, 313; src/seite/szene.js:43-46; src/seite/bildschritte.js:16-24; src/seite/schleife.js:211-218; src/seite/brett/feld.js:305-315; src/seite/leistung.js:475-480; docs/adr/0009-ruhe-bildrate.md

### P4 (sollte)

**Problem.** «Das Steinbrett bekommt den Stoff des Alls» bindet die Wirkung an die Art des Bretts. Das Steinbrett ist aber auch der Rückfall für jeden Himmel ohne eigenes oder mit gescheitertem Brett; ADR 0010 hat aus demselben Grund die Spiegelung an den Himmel gebunden. Ein Notfall-Steinbrett am Strand bekäme sonst Sternpunkte. Als define gebaut entstünde beim Weltwechsel ein neues Programm.

**Änderung.** Die Wirkung am Himmel festmachen (wie spiegel: true) und als Uniform aus den Weltwerten schalten, nie als define. Das Nachglühen endet innerhalb der bestehenden Nachwirkzeit der Lichtwelle (8 s), sonst hält es die volle Bildrate, während der Spieler die Tafel liest. Der Puls in den Strahlen und das Einatmen sind in der Spiegelung auszuschalten: renderReflection sichert und setzt die Uniforms des Strahls je Bild.

**Beleg.** src/seite/brett/brett.js:76, 307-311, 2028-2031, 2124-2127; docs/adr/0010-spiegelung-nur-im-all.md (Entscheid, dritter Punkt); src/seite/leistung.js:478; src/seite/aufloesung.js:173-199; CONTEXT.md:45-49

### Vorgehen (muss)

**Problem.** Die Regel «es gelten die Werte aus dem besseren Vorschlag des Prüfers» ist mehrdeutig, wo ein Paket mehrere Befunde nennt. Beispiele: Überschwingen 5 gegen 3 Grad; auslaufender Ring 0,5 auf 0,8 Einheiten in 200 ms gegen 22 auf 38 Pixel in 350 ms; Puls nach Licht L2 (Einatmen 0,25 s auf 70 Prozent, Kern höchstens 1,3, Länge mindestens Tempo durch 30) gegen Animation B2 (40 Einheiten je Sekunde, gedeckelt auf 0,6 s, Einatmen 180 ms auf 80 Prozent). Der Kombinator beim Puls ist offen. Parallele Umsetzer wählen sonst verschieden.

**Änderung.** Je Paket eine Wertetabelle ins Konzept setzen: jede Zahl einmal, mit Quelle. Für den Puls technisch festlegen: ein Uniform im Raum der Weglänge wie die Wachstumsfront, damit folgt der Kombinator der Weglänge der Logik ohne Sonderregel. Mischfarbe des Kombinators steht in P1 (Austrittspfeil) und P2 (zeigt die Mischfarbe) doppelt: einem Auftrag zuweisen. Die schon geplanten Töne der Feier auf die Ankunftszeiten der Pulse legen.

**Beleg.** .scratch/aussehen/spec.md:9-10, 70-71, 77, 81-83, 90-91; .scratch/aussehen/gutachten/licht.md:45-64; .scratch/aussehen/gutachten/animation.md:45-64; .scratch/aussehen/gutachten/steuerung.md:65-84; src/seite/brett/strahlen.js:124; src/seite/levelfluss.js:218-219

### Vorgehen (muss)

**Problem.** Die Referenzbilder sind nicht geregelt. P1 und P2 ändern fast alle Levelbilder; schreiben parallele Branches dieselben JPEG neu, entstehen binäre Konflikte. Der Branch mit MSAA schreibt die GPU-Referenzen des Desktops neu und ändert szene.js, bildschritte.js und konfiguration.ts. Die Grösse «poco» (einzige mit Pixelverhältnis 2 wie echte Handys) deckt nur Start, Dorf und Welt 1 und 2: Wüste und All, um die es bei Sand und Sockeln geht, sind auf dem Handy nie im Bild. «handy» zeichnet mit Pixeldichte 1. Englische Referenzen veralten, weil nur Deutsch laufen soll.

**Änderung.** Festlegen: MSAA zuerst nach main und in feature/aussehen. Kein Auftrag schreibt Referenzen in seinem Branch; er liefert Vorher-Nachher-Bilder. Referenzen schreibt allein, wer zusammenführt, nach jedem Paket, erst SwiftShader, dann GPU. «poco» für die Abnahme um welt-3-4 und welt-5-6 erweitern. P3 und P4 müssen den Bildvergleich der ruhenden Ansichten grün lassen: Das ist ihre Rückfallprüfung.

**Beleg.** tests/bildvergleich.mjs:112; README.md:209-225; CLAUDE.md, Abschnitt Prüfläufe; git status des Stands C:/workspace/custom/prisma (geänderte tests/bildvergleich/referenz-gpu/desktop-*.jpg und en-desktop-*.jpg, szene.js, bildschritte.js, konfiguration.ts)

## Was fehlte

- Eine Leistungsabnahme je Paket: Startzeit (start-probe), Lücken beim Levelwechsel (brett-probe), Zeichenaufrufe je Level, Ruhe-Bildrate erreicht (ruhetakt-probe, leerlauf-probe). Das Konzept nennt nur Bilder und Filme als Abnahme.
- Eine Aussage zu den Würfel-Leveln. Die Fabriken haben eigene Zweige (inCube: Ring und Rahmen statt Teller und Sockel, placeInCube, Funken aus den Kristallen, Kugelschale), und es gibt Proben dafür (tests/cube-probe.js, tests/cube-click-probe.js). Mindestens: Sie laufen weiter, ohne veredelt zu werden.
- Eine Regel für «weniger Bewegung» des Systems. Der Spielcode wertet die Einstellung heute nicht aus; Feder, Rütteln, Stauchen und Puls brauchen eine ruhige Fassung.
- Ein Vertrag der Felder am Modell (userData), die andere Teile lesen: pivot, orient, update, gem, core, halo, ringSegs, lens, sockelRand, hit, flash. Darauf greifen aufloesung.js:178-197, szene.js:155-162, levelfluss.js:241-245, feld.js:229-249 und die Proben zu. P1 baut alle Fabriken um, ohne dass diese Liste irgendwo steht.
- Die Weckstellen nach ADR 0009: Jede neue kurze Animation (Druck, Einrasten, Einschlag, Puls, Einatmen, Rollen) braucht sceneLoop.wake und einen Eintrag in der Weckliste, sonst meldet das Sicherheitsnetz «Weckstelle fehlt» und die Proben schlagen an.
- Die Abnahme von P1 und P2 auf dem echten Handy mit Pixelverhältnis 2 in der Wüste und im All. Die Mindestgrösse von 0,05 Einheiten ist in Layout-Pixeln gerechnet; ob Fasen von 0,035 ohne Kantenglättung flimmern, zeigt nur das Gerät oder «poco».
- Das Leitbild verspricht «spürbar einrasten», Haptik steht aber erst in P8. Welle 1 liefert das nicht; heute vibriert nur das lange Drücken (eingabe.js:323).
- Der Levelwechsel bleibt in Welle 1 stumm: Die Töne für Abbau und Aufbau aus Animation B4 stehen in P8. Das sollte im Konzept als bewusste Lücke stehen.
- Die Anpassung der Proben als Teil der Pakete: tests/wackel-probe.js:66-80 prüft den Ausschlag um die senkrechte Achse und fällt mit dem seitlichen Rütteln; tests/interaction-probe.js liest den Winkel des Drehteils; die Führung im Dorf wartet in Schritten auf den Strahl und hängt damit an den Zeiten aus P2.

## Entscheide des Nutzers

- CONTEXT.md hält fest, dass Drehteller, Sockel und der Teller des Prismas überall gleich aussehen. P1 gibt ihnen das Licht der Welt. Empfehlung: Die Form bleibt gleich, das Licht folgt der Welt; an einem Vergleichsbild je Welt bestätigen und das Glossar nachführen.
- Die Weigerung ist in CONTEXT.md als kurzes Wackeln mit rotem Blitz beschrieben. P3 macht daraus seitliches Rütteln mit Ton und auf dem Handy einer roten Welle. Empfehlung: annehmen, aber die Lampe rüttelt entlang ihres Strahls, und das Glossar wird nachgeführt.
- Was gilt nach der Tafel: Bleibt das Brett bis «Weiter» oder Neustart gesperrt, oder darf weitergedreht werden und «Weiter» bleibt stehen? Empfehlung: gesperrt bis «Weiter» oder Neustart. Das ist ein Zustand weniger, Bestmarke und Zeit bleiben eindeutig.
- Überschwingen der Drehung: 5 Grad bei jedem Klick oder höchstens 3 Grad nur am Ende einer Folge. Empfehlung: 5 Grad am Ende, eine unterbrochene Drehung läuft ohne Überschwingen weiter; beides nebeneinander zeigen.
- Levelwechsel: Die Rollen mit 0,12 s je Gruppe und die Grenze von 1,4 s schliessen sich aus. Empfehlung: Gruppenversatz 0,06 s, keine Überlappung von altem und neuem Feld, drehbare Elemente bedienbar, sobald sie stehen.
- Kristall: Das Konzept geht direkt zur eigenen Umgebung mit drei Lichtleisten. Der Prüfer wollte sie nur, wenn die erste Stufe (sattes Material, Profil mit Tafel) nicht reicht. Empfehlung: erste Stufe zuerst zeigen; sie braucht kein neues Programm und keine neue Textur.
- Neustart als «Zurückspulen»: Empfehlung: aus Welle 1 herausnehmen und als eigenen kleinen Strang nach P4 zeigen. Er berührt Führung, Statistik, Bestmarke und die Proben, die den Neustart über den Levelwechsel erwarten.
- Englische Referenzbilder: Die Regel lautet, nur Deutsch laufen zu lassen; die englischen Referenzen aller Levelbilder veralten damit. Empfehlung: am Ende von Welle 1 einmal neu schreiben, sonst ist der englische Vergleich dauerhaft rot.
- Der Branch mit MSAA 4 liegt noch nicht in main. Empfehlung: vor Beginn von Welle 1 nach main bringen, damit die GPU-Referenzen des Desktops nur einmal neu entstehen.

## Umsetzungsschnitt für Welle 1

Alle Pfade relativ zu C:/workspace/custom/prisma.worktrees/aussehen.

VORARBEIT (ein Umsetzer, seriell, auf feature/aussehen, nach dem Einzug von MSAA; ohne sichtbare Änderung, Bildvergleich muss ohne neue Referenzen grün sein):
1. Vertrag der Felder am Modell als Kommentar oben in src/seite/brett/elemente.js, dazu neue Felder mit leerem Verhalten: u.teller (Knoten, den «Drehen» senkt und hebt), u.tellerRadius (ersetzt das Lesen in eingabe.js:200-201), u.stoss(staerke) am Kristall, u.zeigt (Schweben über dem Kristall).
2. Stubs an beamView in strahlen.js: atem(k), puls(start, tempo), ankunft(rec).
3. Funken-Schnittstelle in levelfluss.js: sprueh(ort, richtung, farbe, anzahl, verzug) auf dem bestehenden Vorrat.
4. Weckliste: ein Register an sceneLoop, in das Teile eine Prüffunktion eintragen; szene.js:141-164 ruft es auf. Danach fasst kein Auftrag szene.js an.
5. Weltwerte: ein gemeinsames Uniform-Objekt je Himmel in brett.js (boardTheme), überblendet mit dem Brett, vorerst mit den heutigen Werten.
6. Ein Prädikat für alle Sperren der Eingabe in feld.js, das die drei Abfragen ersetzt (feld.js:264, 324; eingabe.js:42).
Tests: node tests/alle.mjs logic testschnittstelle typecheck; Bildvergleich --gpu --sprache de --nur dorf,welt-1-2.

AUFTRAG A «Steine» (P1; aus P2 dazu: Mischfarbe des Kombinators, Fächer im Prisma, Linse in Strahlfarbe, Glaskanten aus der Spiegelung, Einschlag-Federung und Aufblühen des Kristalls).
Besitzt: src/seite/brett/elemente.js ganz (alle Fabriken, MAT, updateTarget); src/seite/texturen.js; src/seite/himmel/sterne.js (Umgebung des Kristalls); in src/seite/schleife.js nur vorwaermElemente (204-236) und aufbau im Seitenstart (259-270); in src/seite/aufloesung.js nur das Dämpfen von Kristall und Linsen (176-197); die Werte der drei Farben je Himmel in den Weltwerten.
Tests: Node logic (Block Module), testschnittstelle, typecheck. Bildvergleich --gpu --sprache de --nur dorf,welt-1-2,welt-3-4,welt-5-6, Grössen desktop und poco (rot ist gewollt; Vorher-Nachher liefern, keine Referenzen schreiben). Leichte Proben: spiegel-probe.mjs bilder, über screenshot.mjs die Proben interaction, wackel und cube-click. Reviewer zusätzlich allein: start-probe (Umgebung und Programme beim Start), brett-probe --nur mechanik (Lücken beim Aufbau), ruhetakt-probe (Funkeln zählt als Ruhe).

AUFTRAG B «Licht» (P2 ohne die Teile in A; dazu aus P4 der Shader-Teil von Puls und Einatmen).
Besitzt: src/seite/brett/strahlen.js ganz; neues Modul für die Zeitrechnung ohne THREE samt Node-Test; in src/seite/brett/feld.js nur recomputeBeams und updateTargetGoals (200-249); in src/seite/aufloesung.js nur die Uniforms des Strahls (173-175, 199). Ruft u.stoss und sprueh, fasst elemente.js und levelfluss.js nicht an.
Reihenfolge im Auftrag: farbiger Saum und Bodenschein, Komet, Blitze, Puls und Einatmen, zuletzt das Abfliessen als eigener, streichbarer Strang.
Tests: Node der neue Zeit-Test, logic (Block Module), testschnittstelle, typecheck; golden nicht (keine Logik berührt). Bildvergleich wie A. Leichte Probe: spiegel-probe.mjs bilder. Reviewer allein: spiegel-probe pruefe, leerlauf-probe, ruhetakt-probe, geschichte-probe --dorf (Schritte der Führung warten auf den Strahl).

AUFTRAG C «Drehen» (P3; aus P4 dazu: Antwort auf zu frühe Tipps).
Besitzt: src/seite/eingabe.js ganz; in src/seite/brett/feld.js ROTATE bis animateWeigern (251-353) und das Sperr-Prädikat; src/seite/ton.js (Tonpaar, Doppelschlag; die Aufrufe in geschichte/buehne.js:1516 und geschichte/geschichte.js:2023 behalten ihr Verhalten); den DOM-Ring fürs Halten (index.html, src/stil, Vorbild src/seite/fuehrung.js:344-345); tests/wackel-probe.js und tests/interaction-probe.js. Senkt und hebt nur u.teller.
Tests: Node rezept, testschnittstelle, typecheck. Bildvergleich --gpu --sprache de --nur dorf,welt-1-2 muss grün bleiben (ruhende Ansichten ändern sich nicht). Leichte Proben: interaction, wackel (umgeschrieben auf seitlichen Ausschlag), cube-click. Reviewer allein: geschichte-probe --dorf (langes Drücken, Weigerung unter der Sperre), ruhetakt-probe.

AUFTRAG D «Lösung und Wechsel» (P4 ohne Shader des Strahls und ohne frühe Tipps).
Besitzt: src/seite/levelfluss.js ganz (Feier, Funken, FLOW, changeLevel, enterLevel, updateFlow, warmupShaders); in src/seite/brett/brett.js nur stoneBoard (313-440); in src/seite/brett/feld.js nur buildElements, prepareLevel, loadLevel (110-198). Ruft atem, puls, ankunft, u.stoss und startPulse. geschichte.js bleibt unberührt (holdEnter, sunk).
Tests: Node testschnittstelle, typecheck, geschichte falls berührt. Bildvergleich --gpu --sprache de aller Welten muss in den Ansichten vor und nach dem Lösen grün bleiben. Leichte Probe: sprachwechsel-probe. Reviewer allein: geschichte-probe (alle Abläufe warten auf «Gelöst»; Überspringen in der Feier, Zeile 2457-2466), brett-probe --nur mechanik und reise, leerlauf-probe.

ÜBERSCHNEIDUNGEN. elemente.js ändert nur A; B, C und D lesen die Felder des Vertrags. feld.js ist nach Funktionen geteilt: B 200-249, C 251-353, D 110-198. aufloesung.js: A und B ändern benachbarte Zeilen in renderReflection, beim Zusammenführen von Hand prüfen. brett.js: A nur Werte der Weltwerte, D nur stoneBoard. schleife.js: nur A. szene.js: niemand nach der Vorarbeit. Neue Flächen jedes Auftrags hängen unsichtbar an den Vorwärm-Elementen oder an der Szene, mit endgültigen Parametern.

ZUSAMMENFÜHREN in feature/aussehen: Vorarbeit, dann A, B, C, D. A zuerst, weil es elemente.js umbaut und jedes Bild ändert; B danach, weil Saum, Treffer und Blitze an den neuen Materialien abgestimmt werden; C vor D, weil D die Antwort auf frühe Tipps und die Sperre nutzt; D zuletzt, weil es Puls (B) und Stoss (A) verdrahtet. B und C sind voneinander unabhängig und dürfen tauschen. Nach jedem Schritt: gezielte Tests auf dem zusammengeführten Stand, Referenzen neu schreiben (Deutsch, erst SwiftShader in tests/bildvergleich/referenz, dann GPU in referenz-gpu), Vorschau für den Nutzer. Am Ende von Welle 1 einmal der ganze Satz, weil es ein breiter Umbau ist.
