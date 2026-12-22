# Gutachten «Elemente und Material» (21.12.2026, Stand main d44c752)

Note des Gutachters 4.5, nach der Gegenprüfung 5 (1 = Hobby, 10 = Spitzenstudio). Belege unter `material/` und `sicht/` liegen in `.scratch/aussehen/uebergabe/` (nicht in Git; die Filme selbst sind nicht dabei, siehe `STAND.md`).

## Urteil

Note 4,5 von 10. Die Spielsteine sind klug gedacht, aber noch nicht schön: Die Regeln der Formensprache (rund mit weissem Strichring heisst drehbar, eckig mit rotem Rand heisst fest, drei Farbbögen am Kristall) sind auf Studio-Niveau, die Ausführung ist es nicht. Auf den hellen Brettern (Meer, Wüste) stehen die Steine als tiefschwarze, formlose Scheiben und Quadrate, im All verschwinden ihre Körper ganz, und übrig bleiben rote Drahtquadrate und weisse Kreise, die wie Hilfslinien eines Editors wirken. Der Spiegel, das wichtigste Stück, ist in allen sechs Welten dieselbe blaugraue Platte im schwarzen Rahmen und liest sich wie ein Bildschirm; von der Kante gesehen, also in der steilen Handy-Ansicht schon in der ersten Übung, ist er ein Haarstrich. Kristall, Prisma und Filter sind blasse, milchige Vielflächner statt Glas und Edelstein, während Strahlen, Bretter und der Lösungsmoment daneben deutlich hochwertiger aussehen. Die Hauptursache ist technisch klein: Alle Welten teilen eine einzige, fast schwarze Studio-Umgebung, und kein Stein hat Fasen, die Licht fangen. Mit einer Lichtstimmung je Welt, Fasen und hellen Kanten, einem Spiegel, der seine Welt spiegelt, und einem echten Brillantschliff ist Note 8 erreichbar, ohne die Bildrate zu belasten.

## Leitidee

Jeder Spielstein ist ein kleines optisches Präzisionsinstrument aus geschwärztem Stahl, Messing und geschliffenem Glas, wie aus der Werkstatt eines Optikers. Daran misst sich jede Änderung mit drei Fragen: Ist der Stein aus der Spielkamera, also schräg von oben und auf dem Handy fast senkrecht, auf einen Blick lesbar (was ist es, wohin zeigt es, darf ich es drehen)? Hat er eine dunkle Masse und eine helle Kante, sodass er auf Sand, auf Moos und im All gleich gut steht? Und trägt er das Licht seiner Welt, statt überall dasselbe Studio zu spiegeln? Die bestehende Formensprache (rund und weiss heisst drehbar, eckig und rot heisst fest, Farbbögen am Kristall, Pfeile am Prisma) bleibt unangetastet und wird veredelt, nicht ersetzt.

## Stärken (bleiben)

- Die Formensprache «rund mit weissem Strichring = drehbar, eckig mit rotem Rand = fest» ist durchgehend und selbst bei 25 Pixeln Grösse lesbar. Sie bleibt. Beleg: sicht/steine-hoch-wueste.jpg und src/seite/eingabe.js:197-210.
- Der Farbring der Kristalle mit einem festen Platz je Grundfarbe (Rot links, Grün rechts, Blau vorn) erklärt die Mischung ohne Text und ohne Farbsehen. Das ist eine Idee, wie sie Nintendo machen würde. Beleg: material/nah/welt-3-nah.jpg (weisser Kristall mit drei Bögen) und src/seite/brett/elemente.js:331-354.
- Die drei farbigen Pfeile auf dem Teller des Prismas zeigen schon ohne Licht, wohin welche Farbe fällt. Beleg: material/nah/welt-4-prism.jpg.
- Der Kombinator mit seiner kardanischen Fassung ist das einzige Stück, das schon wie ein Instrument wirkt und eine eigene, unverwechselbare Silhouette hat. Die Idee bleibt und wird zum Vorbild für die anderen Steine. Beleg: material/nah/welt-3-combiner.jpg.
- Der gelöste Zustand auf den dunklen Brettern ist bereits spektakulär: Kristalle mit Sternblitz, Lichtpunkte auf den Spiegeln, Spiegelbilder der Strahlen im Brett. Beleg: material/nah/welt-6-geloest-nah.jpg und material/nah/welt-4-geloest-nah.jpg.
- Die Lampe mit ihren Kühlrippen ist als Silhouette sofort klar, auch klein und von oben. Beleg: material/nah/welt-2-source.jpg.
- Die Sparsamkeit im Code ist richtig und muss bleiben: geteilte Geometrien, kein echtes Durchlicht (es würde die Szene je Bild ein zweites Mal zeichnen), Schatten nur bei Änderungen. Alle Vorschläge unten halten sich daran. Beleg: src/seite/brett/elemente.js:368-369 und 186-200.

## Befunde

### E1 Eine einzige dunkle Studio-Umgebung für sechs Welten macht die Steine zu schwarzen Löchern

Wirkung hoch (Prüfer: hoch), Aufwand mittel (Prüfer: gross), Urteil des Prüfers: **teilweise**

**Beobachtung.** Am Meer und in der Wüste sind Drehteller, Sockel, Lampengehäuse und der Deckel des Prismas reines Schwarz ohne jede Form: keine Kante, kein Glanzlicht, keine Oberseite. Im All verschwinden dieselben Körper im schwarzen Brett. Ursache im Code: Alle Welten spiegeln denselben fast schwarzen Raum (Boden 0,002, Himmel 0,03) mit wenigen Leuchtflächen, und die Metalle haben Metallwert 1, zeigen also nur, was die Umgebung hergibt. Die Bretter dagegen leuchten aus ihren eigenen Shadern. Steine und Brett leben deshalb in zwei verschiedenen Lichtwelten: ein warmes Abendlicht-Brett, darauf Steine aus einem dunklen Fotostudio. Bei Monument Valley oder Supercell trägt jede Figur das Licht ihrer Szene; genau das fehlt hier und ist der grösste einzelne Grund für den Eindruck «aufgesetzt».

**Vorschlag.** Jede Welt bekommt ihre eigene Lichtstimmung für die Steine, und jeder Stein bekommt eine helle Kante. (1) Umgebung je Welt aus derselben Funktion wie heute, nur mit drei Farben und einer Hauptleuchte je Himmel. Startwerte, am Bild abzustimmen: Meer Boden (0,55 / 0,42 / 0,28), Horizont (0,75 / 0,45 / 0,35), Zenit (0,35 / 0,45 / 0,65); Wüste Boden (0,60 / 0,40 / 0,20), Horizont (0,80 / 0,60 / 0,35), Zenit (0,45 / 0,55 / 0,75); Bergwald Boden (0,03 / 0,08 / 0,09), Zenit (0,10 / 0,16 / 0,28) mit einer kühlen Leuchtfläche aus der Richtung des Monds; Vulkan Boden (0,50 / 0,14 / 0,02), damit die Glut von unten an den Steinen liegt; im All der heutige Raum mit Boden 0,01. Die Leuchtflächen bleiben unter Stärke 3,2 wie heute, damit nichts ungewollt in den Bloom kippt. (2) Zweiton-Regel: Jeder Stein hat eine dunkle Masse und eine helle Kontur. Dunkles Metall neu als geschwärzter Stahl (Farbe 0x30333c, Metallwert 0,9, Rauheit 0,45), dazu Fasen und Ringe in warmem Messing (0xc9a86a, Metallwert 1, Rauheit 0,28) oder Silber (0xb9bac4 wie heute). (3) Kantenlicht in den geteilten Materialien: im Fragment-Shader outgoingLight += uKante * pow(1.0 - saturate(dot(normal, viewDir)), 3.0), mit uKante je Welt (im All kühl 0,10, auf Sand warm 0,05). So hat jeder Stein auf jedem Grund einen sichtbaren Umriss.

**Umsetzung.** sterne.js: ENV_ROOM um einen Eintrag je Himmel erweitern (am besten als Angabe neben der Brett-Angabe des Himmels), buildEnvironment() unverändert nutzen. Beim Weltwechsel einmal PMREMGenerator.fromScene in einer ruhigen Aufgabe rechnen (wie die Brett-Texturen), scene.environment im Moment des Überblendens tauschen, die alte Textur freigeben. Kantenlicht über onBeforeCompile an MAT.metalDark, MAT.stone und dem Stein des Blockers. Kosten: einmal je Weltwechsel geschätzt 10 bis 20 Millisekunden auf dem Handy (nicht gemessen), je Bild null; eine Textur im Speicher. 

**Risiko.** CONTEXT.md sagt, Drehteller und Sockel sähen überall gleich aus: Die Form bleibt gleich, nur das Licht ändert sich; das sollte der Nutzer an einem Vergleichsbild bestätigen. Eine helle Umgebung kann Glas und Kristalle auswaschen, darum bekommen diese eine eigene feste Umgebung (siehe E4). Alle Referenzbilder des Bildvergleichs ändern sich.

**Belege.** material/nah/welt-2-nah.jpg; material/nah/welt-3-nah.jpg; material/nah/welt-5-nah.jpg; src/seite/himmel/sterne.js:17-20 und 54-61; src/seite/schleife.js:261; src/seite/brett/elemente.js:84-89

**Gegenprüfung.** Die Beobachtung stimmt: In material/nah/welt-2-nah.jpg und welt-3-nah.jpg sind Drehteller, Sockel und Lampengehäuse reines Schwarz ohne erkennbare Oberseite, in welt-5-nah.jpg bleiben rote Quadrate und weisse Ringe übrig. Die genannte Hauptursache stimmt aber nur zur Hälfte. Ich habe die Materialwerte nachgerechnet (src/seite/brett/elemente.js:84-98 und 773-775): Das dunkle Metall hat Metallwert 1 und spiegelt nur rund 2,6 Prozent, der Stein streut 0,6 Prozent, der Blocker 0,4 Prozent des Lichts. Selbst eine Umgebung mit Helligkeit 0,6 ergibt damit etwa 0,02, also weiterhin fast Schwarz; die vorgeschlagene Farbe 0x30333c ist kaum heller als die heutige. Das Hauptlicht ist vorhanden (bildschritte.js:16, die Steine werfen sichtbare Schatten auf den Sand), die Steine können es nur nicht zeigen. Das Kantenlicht mit der dritten Potenz wirkt auf flachen Oberseiten praktisch nicht (bei der steilen Handy-Ansicht bleibt unter 1 Prozent der Stärke), es hilft nur an hohen runden Körpern. Dazu zwei Dinge, die das Gutachten nicht gesehen hat: Die Bretter hängen an derselben Umgebung (brett/brett.js:588, 802, 1061, 1479 mit Stärke 1,2 bis 1,6 und eigens abgestimmtem Eigenleuchten), ein Tausch von scene.environment würde also die vom Nutzer gewählten Bretter aufhellen. Und ein heller Rand nach Blickwinkel ist heute schon das Zeichen für «du zeigst darauf» (eingabe.js:159-168).

**Machbarkeit.** In three r147 machbar, aber nicht wie beschrieben. Die Umgebung darf nicht über scene.environment getauscht werden, sondern nur an den Materialien der Steine. Der Generator für die Umgebung wird nach dem Seitenstart freigegeben (schleife.js:265); ein Neubau je Weltwechsel übersetzt seine Shader neu, und genau an Weltgrenzen gab es schon Hänger von 100 bis 175 Millisekunden (PLAN 1.1, Ticket 11). Jede solche Textur belegt rund 6 Megabyte, das Dorf und die Eishöhle liegen bei 295 von 300 Megabyte. Die geschätzten 10 bis 20 Millisekunden sind nicht belegt. Zusammen mit Fasen und Zweiton an allen Steinen und neuen Referenzbildern in beiden Sprachen ist das ein grosser Umbau. Messing ist ein Geschmacksurteil ohne Beleg: Auf den beiden Sandbrettern hat es von allen Metallen den geringsten Kontrast, und Gelb ist eine Spielfarbe.

**Besserer Vorschlag des Prüfers.** Drei Schritte ohne neue Textur. Erstens die Materialien anheben, damit das Hauptlicht die Form zeichnet: dunkles Metall auf Farbe 0x4a4e5a mit Metallwert 0,35 und Rauheit 0,5, Stein auf 0x3a3d47 mit Rauheit 0,6. Oberseiten werden dunkelgrau statt schwarz, Seiten fallen ab, auf Sand bleibt alles klar dunkel. Zweitens das Licht der Welt als drei Farben (Boden, Horizont, Zenit) je Himmel direkt im Shader der geteilten Stein-Materialien (onBeforeCompile): ein Verlauf nach der Höhe der Flächennormale für den matten Anteil und nach der Spiegelrichtung für den Glanz, mit der Formel des heutigen Raums. Die Werte blenden beim Weltwechsel mit dem Brett über, die Bretter bleiben unberührt, Kosten je Bild praktisch null. Drittens die helle Kontur durch echte Fasen im vorhandenen kühlen Silber (siehe E5) statt durch ein Kantenlicht. Messing höchstens als Variante zur Wahl zeigen.

### E2 Der Spiegel ist eine blaugraue Platte im schwarzen Rahmen und liest sich als Bildschirm

Wirkung hoch (Prüfer: hoch), Aufwand mittel (Prüfer: gross), Urteil des Prüfers: **teilweise**

**Beobachtung.** Der Spiegel zeigt in allen sechs Welten dieselbe gleichmässige blaugraue Fläche mit zwei aufgemalten, unbeweglichen Lichtstreifen. Er spiegelt weder den Abendhimmel am Meer noch die Lava noch die Sterne, weil er einen eigenen festen «silbrigen Raum» spiegelt. Der Rahmen besteht aus vier schwarzen Quadern ohne Fase. Zusammen ergibt das ein Tablet oder ein Solarpanel auf einem Ständer; der Kommentar im Code nennt das Problem selbst («wie ein ausgeschalteter Bildschirm»). In The Room oder Monument Valley wäre der Spiegel das begehrenswerteste Objekt: dickes Glas mit geschliffener Facette, Metallfassung, und ein Glanz, der wandert, sobald man ihn dreht.

**Vorschlag.** Der Spiegel wird zum Heldenstück. Glas: abgerundetes Rechteck mit umlaufender geschliffener Facette (ExtrudeGeometry, Tiefe 0,014, Fase 0,012 unter 45 Grad), Material weiss, Metallwert 1, Rauheit 0,02. Es spiegelt die Lichtstimmung seiner Welt in einer helleren Fassung mit deutlichem Horizontband: am Meer ein Verlauf von Orange zu Türkis, am Vulkan Glut von unten, im All ein Sternenband. Die Facette fängt rundum eine helle Linie. Die aufgemalten Streifen entfallen; an ihre Stelle tritt ein Glanzstreifen, der von der Blickrichtung abhängt und beim Drehen des Spiegels (0,26 Sekunden) einmal über das Glas läuft, wie das Aufblitzen eines echten Spiegels. Helligkeit des Streifens 0,25, also unter der Bloom-Schwelle; trifft ein Strahl, kurz 0,6 für 0,2 Sekunden. Fassung: statt des schwarzen Kastens eine Gabel aus zwei schlanken Messingstützen mit Drehzapfen und einer Kopfschiene (siehe E3), beim festen Spiegel dieselbe Form in dunklem Stahl (0x5a5f6b). So unterstützt auch die Fassung die Regel drehbar/fest. Körpertiefe 0,05 statt 0,03.

**Umsetzung.** elemente.js makeMirror(): Rahmen als eine zusammengefügte Geometrie (mergeGeometries gibt es schon), Glas als ExtrudeGeometry. Heute hat ein Spiegel sieben Zeichenaufrufe für Rahmen, Glas und Stützen plus acht einzelne für die Teilstriche; neu zwei bis drei. Der Glanzstreifen über onBeforeCompile an MAT.mirror (wenige Rechenschritte, kein zusätzlicher Durchgang). Die Spiegel-Umgebung entsteht zusammen mit der aus E1. Auf dem Handy wird das Spiel dadurch eher leichter.

**Risiko.** Ein Spiegel, der warmen Sand spiegelt, kann auf dem Sandbrett an Kontrast verlieren; die helle Facette, die Messingfassung und ein kühler Himmelsanteil in der Umgebung halten ihn sichtbar, das ist auf allen sechs Brettern zu prüfen. Der Nutzer hat den silbrigen Spiegel auf dem Handy früher bewusst heller gemacht; die neue Fassung muss dort mindestens so hell bleiben.

**Belege.** material/nah/welt-2-mirror-fest.jpg; material/nah/welt-3-mirror-fest.jpg; material/nah/welt-6-mirror.jpg; material/nah/welt-2-mirror.jpg; src/seite/brett/elemente.js:90-95 und 273-299; src/seite/texturen.js:89-108; src/seite/himmel/sterne.js:13-19

**Gegenprüfung.** Richtig beobachtet: Das Glas hat in welt-2-mirror-fest.jpg, welt-3-mirror-fest.jpg und welt-6-mirror.jpg denselben blaugrauen Ton mit zwei festen Streifen (texturen.js:94-108, eigener Raum in himmel/sterne.js:19), der Rahmen besteht aus vier Quadern ohne Fase (elemente.js:278-286). Falsch gewichtet ist das Urteil «liest sich als Bildschirm»: Genau dieses Aussehen ist ein jüngerer Entscheid. Der Commit c1d3136 vom 20.10.2026 heisst «schwarzer Rahmen, silbriges Glas mit Lichtstreifen statt Bildschirm-Look», und der Commit 7580329 vom 08.10.2026 hält fest, dass ein Spiegel, der die wirkliche Umgebung spiegelte, auf dem Handy «kaum vom Brett zu unterscheiden» war. Der zitierte Kommentar beschreibt also das Problem, das die Streifen lösen, nicht den heutigen Zustand. In den Aufnahmen lesen sich die Streifen tatsächlich als Spiegel. Was fehlt, ist Leben (die Streifen stehen still) und eine Kante mit Qualität.

**Machbarkeit.** Die Glasform mit Fase und der wandernde Glanz sind in r147 günstig machbar. Drei Punkte halten nicht: Die Fase von 0,012 ist auf dem Handy weniger als ein halbes Bildschirmpixel (eine Welteinheit misst dort rund 36 Pixel, gemessen in material/standbilder/handy-welt-3-vor.jpg) und fängt keine sichtbare Linie; sie braucht mindestens 0,03. Eine Spiegelung der Welt wird bei dieser Technik nur ein weicher Verlauf, ein «Sternenband» entsteht nicht, und im All würde das Glas wieder dunkel wie vor dem 08.10. Mit der heutigen Stärke 1,7 muss die gespiegelte Helligkeit unter 0,45 bleiben, sonst überschreitet das Glas die Bloom-Schwelle von 1,0 (konfiguration.ts:66) und glüht. Die Gabel mit Drehzapfen ist die Formensprache für Kippen um eine waagrechte Achse, im Spiel dreht der Spiegel aber um die senkrechte. Der Vorschlag ersetzt Rahmen, Glas, Umgebung und Streifen zugleich und hängt an E1; das ist gross, nicht mittel.

**Besserer Vorschlag des Prüfers.** Den Entscheid vom 20.10. behalten und veredeln. Glas: 70 Prozent heutiger silbriger Raum, 30 Prozent Horizontfarbe der Welt, so nimmt der Spiegel einen Hauch seiner Welt an und bleibt überall hell. Streifen: dieselbe Textur, aber waagrecht verschoben um das 0,35-Fache des Skalarprodukts aus Blickrichtung und Spiegelachse; sie gleiten beim Drehen der Kamera und laufen während der Drehung von 0,26 Sekunden einmal über das Glas, mit kurzer Spitze 0,6 unter der Bloom-Schwelle. Rahmen: schwarz bleiben, als eine zusammengefügte Geometrie mit 0,03 breiter Fase aussen in satiniertem Silber, dazu die Kopfschiene aus E3. Zeichenaufrufe sieben auf zwei.

### E3 Von der Kante und von oben ist der Spiegel ein Haarstrich: Seine Richtung, die wichtigste Auskunft des Spiels, ist nicht lesbar

Wirkung hoch (Prüfer: hoch), Aufwand klein (Prüfer: mittel), Urteil des Prüfers: **teilweise**

**Beobachtung.** In der steilen Handy-Ansicht zeigt die erste Übung zwei drehbare Spiegel als leere Ringe mit einem ein Pixel breiten Strich; der Satz darunter sagt «Spiegel lenken es um», aber ein Neuling sieht keine Spiegel. Am Meer sind es schwarze Scheiben mit einem Dorn. Auch auf dem Desktop ist ein Spiegel, der zur Kamera zeigt, nur eine drei Pixel breite schwarze Linie auf schwarzer Scheibe. Die acht gravierten 45-Grad-Marken sind 4 Millimeter hoch und in keiner Aufnahme zu erkennen. Ein Studio entwirft jedes Stück zuerst aus der Spielkamera: Was sieht man von oben?

**Vorschlag.** Der Spiegel bekommt eine Draufsicht. (1) Kopfschiene: oben auf dem Spiegel eine 0,045 breite und 0,02 hohe Schiene über die ganze Breite aus satiniertem hellem Metall (Rauheit 0,35), an beiden Enden ein kleiner Knauf (Kugel, Radius 0,03). Von oben ist der Spiegel damit ein heller Balken mit zwei Punkten, auf dem Handy drei bis vier Pixel breit statt einem. (2) Kiellinie: auf dem Drehteller liegt unter dem Spiegel ein heller Einlagestreifen von 0,70 mal 0,028 in derselben kühlen Farbe und Helligkeit wie der Strichring (0,66 / 0,70 / 0,80 mal 0,85). Er dreht mit dem Spiegel. Ring und Linie ergeben zusammen eine Kompassnadel, die auch dann die Richtung zeigt, wenn das Glas selbst nicht zu sehen ist. Beim Überfahren wird sie mit dem Ring heller. (3) Statt der unsichtbaren Teilstriche acht kleine helle Punkte (Radius 0,012) auf der Fase des Tellers: Die Nadel rastet sichtbar an ihnen ein, die 45-Grad-Schritte werden begreifbar. (4) Der Teller selbst dreht mit (innere Scheibe als Teil des Drehkörpers in einem festen Aussenring), damit die Drehung nicht nur am Aufbau, sondern am ganzen Stück zu sehen ist.

**Umsetzung.** elemente.js makeMirror() und makePedestal(): Schiene und Knäufe in die Rahmengeometrie; Kiellinie und Punkte als je eine flache Geometrie mit MeshBasicMaterial auf der Ebene ohne Bodenspiegelung (wie die Prismenpfeile, makePrismMarks ist das Muster). Die acht einzelnen Teilstrich-Netze entfallen, das spart sieben Zeichenaufrufe je drehbarem Spiegel. Kosten je Bild: keine.

**Risiko.** Die weisse Linie darf nicht mit einem weissen Strahl verwechselt werden: Sie liegt auf dem Teller, bleibt klar unter der Bloom-Schwelle und endet am Ring. In den Würfel-Leveln gibt es keinen Teller; dort braucht es eine eigene Lösung oder die Kopfschiene allein.

**Belege.** sicht/steine-hoch-uebung1.jpg (aus Film uebung-1-hoch, Sekunde 2,0); sicht/steine-hoch-meer.jpg (aus Film welt-2-hoch, Sekunde 4,0); material/nah/welt-4-mirror.jpg; material/nah/welt-5-mirror.jpg; material/standbilder/desktop-dorf-uebung-1.jpg; src/seite/brett/elemente.js:261-267

**Gegenprüfung.** Die Beobachtung ist voll bestätigt und für das Spiel wichtig: In material/nah/welt-4-mirror.jpg ist der Spiegel von der Kante eine schwarze Linie auf schwarzer Scheibe, in sicht/steine-hoch-uebung1.jpg und material/standbilder/handy-dorf-uebung-1.jpg ein Haarstrich im Ring. Die Teilstriche sind in welt-2-mirror.jpg bei doppelter Pixeldichte knapp zu ahnen, im Spiel aber wertlos; der Kommentar in elemente.js:175-176 sagt das selbst. Der Vorschlag löst das Problem nur zum Teil. Der Spiegel ist 0,92 breit (logik.js:49 mal Zellgrösse 1,2) und 0,03 dick. Die Kiellinie von 0,70 mal 0,028 liegt genau darunter, ist kürzer und schmaler und wird gerade im kritischen Fall, dem Blick entlang der Spiegelebene, vom Spiegel selbst verdeckt. Die acht Punkte mit Radius 0,012 sind auf dem Handy unter einem Pixel und wiederholen den Fehler der Teilstriche. Die Kopfschiene von 0,045 ist dort 1,7 statt 1,1 Pixel breit; sie hilft vor allem, weil sie hell ist.

**Machbarkeit.** Technisch einfach, Kosten je Bild null. Der mitdrehende Teller verlangt eine Anpassung in eingabe.js:200: Dort wird der Radius des Leuchtrings aus dem ersten Netz des Sockels gelesen, ebenso hängen Trefferfläche und Überlagerung beim Überfahren an der heutigen Struktur. Mit Teller, Punkten und Abstimmung auf sechs Brettern und zwei Geräten ist das mittel, nicht klein.

**Besserer Vorschlag des Prüfers.** Alles Gewicht auf die Oberkante, denn die Kamera steht immer über dem Stein. Kopfschiene als T-Profil: 0,07 breit, 0,02 hoch, über die ganzen 0,92, Oberseite satiniertes Silber, darin ein 0,03 breiter Streifen in Farbe und Helligkeit des Strichrings (0,66 / 0,70 / 0,80 mal 0,85, ohne Bodenspiegelung), an den Enden Knäufe mit Radius 0,04. Von oben ist der Spiegel dann ein heller Balken mit zwei Punkten, auf dem Handy 2,6 Pixel breit und hell auf Schwarz. Kiellinie und Punkte entfallen. Für die 45-Grad-Schritte als Variante zur Wahl: den Strichring von sechs auf acht Striche stellen, so dass die Spiegelenden sichtbar auf Striche einrasten.

### E4 Der Zielkristall ist ein blasses Bonbon statt eines Edelsteins

Wirkung hoch (Prüfer: hoch), Aufwand mittel (Prüfer: gross), Urteil des Prüfers: **teilweise**

**Beobachtung.** Der Kristall ist ein Drehkörper mit acht Seiten und sechs Profilpunkten, flach schattiert, zu 84 Prozent deckend, seine Farbe bis zu 30 Prozent mit Weiss gemischt, dazu Schillern und Lack. Im Bild ergibt das matte Pastelltöne: Lachs statt Rot, Flieder statt Blau, Butter statt Gelb; der weisse Kristall sieht aus wie ein Papierlampion. Er hat kein Innenleben und funkelt im Ruhezustand nicht. Die Strahlen sind seit PLAN 1.5 bewusst satt, das Ziel, zu dem sie sollen, ist blasser als sie. Dabei ist der Kristall das Belohnungsobjekt des Spiels; bei Nintendo (Rubine in Zelda) oder ustwo ist genau dieses Objekt das satteste und lebendigste im Bild.

**Vorschlag.** Ein echter Brillant mit vorgetäuschter Lichtbrechung. Form: im Code gebauter Brillantschliff mit Tafel (Achteck, 53 Prozent des Radius), acht Stern-, acht Drachen- und sechzehn Rundistfacetten oben, schmaler Rundiste, unten acht Haupt- und sechzehn Nebenfacetten bis zur Spitze; rund 120 Dreiecke, flache Normalen. Material in zwei Durchgängen auf derselben Geometrie: zuerst die Rückseiten, Farbe = Körperfarbe mal (0,35 + 1,4 mal Umgebung in gespiegelter Richtung), das ergibt innere Reflexe, die beim langsamen Drehen (heute 0,25 Radiant je Sekunde) von selbst hell und dunkel wechseln; dann die Vorderseiten mit Fresnel für Brechzahl 2,4 (0,17 + 0,83 mal (1 − N·V) hoch 5): Spiegelung der Umgebung mal 1,5 plus Körperfarbe mal Umgebung in gebrochener Richtung. Für das «Feuer» drei Abfragen mit Brechzahl 2,38, 2,42 und 2,46 für Rot, Grün und Blau, zu einem Viertel eingemischt; beim weissen Kristall zu 60 Prozent, er wird ein klarer Diamant mit Regenbogenkanten. Als Umgebung dient ein eigener kleiner «Juwelierraum» (Würfeltextur 64 Pixel, schwarz mit sechs bis acht kleinen, sehr hellen Flächen), unabhängig von der Welt, damit die Zielfarbe überall gleich bleibt. Körperfarbe: die reine Strahlfarbe ohne Weissanteil. Im Ruhezustand alle 2,5 bis 4 Sekunden ein kleiner Sternblitz (0,25 Sekunden, Grösse 0,12, unter der Bloom-Schwelle) an einer Kronenfacette. Schweben, Drehen, Atmen des Kerns, Farbring und Lichthof bleiben, sie sind gut.

**Umsetzung.** elemente.js makeGemGeometry() und gemMat: ShaderMaterial oder MeshPhysicalMaterial mit onBeforeCompile; die Würfeltextur einmal beim Start mit WebGLCubeRenderTarget und CubeCamera. Zeichenaufrufe je Kristall drei statt zwei. Die Fläche eines Kristalls ist auf dem Handy rund 40 mal 40 Pixel, die Mehrkosten im Shader sind daher vernachlässigbar; kein zusätzlicher Durchgang über die Szene.

**Risiko.** Die Zielfarbe muss auf den ersten Blick erkennbar bleiben, das war der Wunsch hinter PLAN 1.5. Reflexe dürfen den Farbton nicht verwässern: Der grösste Teil der Fläche muss die Körperfarbe zeigen. Abnahme wie damals mit allen sieben Farben auf drei Brettern, Desktop und Handy, am besten als Vergleich alt gegen neu zur Wahl.

**Belege.** material/nah/welt-2-target.jpg; material/nah/welt-5-target.jpg; material/nah/welt-6-target.jpg; material/nah/welt-3-nah.jpg (weisser Kristall unten links); src/seite/brett/elemente.js:306-317 und 368-378

**Gegenprüfung.** Bestätigt: In welt-2-target.jpg und welt-4-target.jpg ist Rot ein Lachston, in welt-5-target.jpg Blau ein Flieder, in welt-6-target.jpg Gelb ein Butterton, der weisse Kristall in welt-3-nah.jpg wirkt wie Papier. Das widerspricht dem Ziel von PLAN 1.5 (reine Farben auch für Ziele). Die Werte im Code stimmen (elemente.js:306-317, 370-378). Die Ursache ist genauer: Der Stein ist gleichmässig hell beleuchtet wie Kunststoff, dazu kommen Lack und Spiegelung der Leuchtflächen, und die Tonwertabbildung entsättigt helle reine Farben. Ein Edelstein wirkt satt, weil er überwiegend dunkel-farbig ist und nur kleine Flächen blitzen. Die Richtung des Vorschlags (Körperfarbe mal dunkler Juwelierraum) ist deshalb richtig. Überzogen ist die Ausführung für die Grösse im Spiel.

**Machbarkeit.** Im Shader bezahlbar, auch auf dem Handy. Drei Einwände: Der Kristall misst auf dem Handy rund 19 Bildschirmpixel im Durchmesser; ein Schliff mit rund 120 Dreiecken ergibt Facetten von zwei bis drei Pixeln, und auf dem Handy gibt es keine Kantenglättung (szene.js:34). Beim Drehen flimmert das, statt zu funkeln. Regenbogenkanten zu 60 Prozent machen den weissen Kristall bunt, und Weiss ist eine Auskunft (alle drei Farben). Der Vorschlag sagt nicht, wie der deckende Leuchtkern, das Atmen, der Treffer, der Blitz und das Abdunkeln in der Bodenspiegelung (aufloesung.js:183-196) in das neue Material kommen; ein undurchsichtiger Stein verdeckt den Kern. Mit Abnahme aller sieben Farben auf drei Brettern und zwei Geräten ist das gross.

**Besserer Vorschlag des Prüfers.** Zwei Stufen. Erste Stufe, klein: Form achtzählig lassen, Profil mit echter Tafel (55 Prozent des Radius) und höherer Krone; Material ohne Weissanteil, Schillern 0, Spiegelung der Umgebung 0,8 statt 1,8, Deckkraft 0,92, Körperfarbe auf 60 Prozent abgedunkelt, Eigenleuchten 0,25. Das ergibt einen dunkel-satten Stein mit kleinen Glanzlichtern. Zweite Stufe, mittel, nur wenn die erste nicht reicht: eigenes kleines Material in einem Durchgang, Farbe gleich Körperfarbe mal (0,3 plus 0,9 mal Abfrage eines scharfen Würfelbilds von 32 Pixeln in Spiegelrichtung), der Kern als Leuchtterm zur Mitte hin im selben Shader, keine Farbzerlegung bei farbigen Steinen, beim weissen höchstens 15 Prozent. Sechzehnzählige Krone nur auf dem Desktop. Der Sternblitz alle 2,5 bis 4 Sekunden ist gut und bleibt.

### E5 Sockel ohne Masse und Fase: flache schwarze Aufkleber, im All nur rote Drahtquadrate und weisse Kreise

Wirkung hoch (Prüfer: mittel), Aufwand mittel (Prüfer: mittel), Urteil des Prüfers: **teilweise**

**Beobachtung.** Der Drehteller ist ein 6 Zentimeter hoher Zylinder mit einem 8 Millimeter dünnen Ring, der feste Sockel ein 7 Zentimeter hoher Quader mit einer 1,7 Zentimeter breiten roten Leiste. Keine Fase, keine Stufe, kein Fuss. Aus der Spielkamera wirken beide wie aufgeklebte schwarze Flächen mit Umrandung. Im All verschwindet der Körper im Brett, und es bleiben ein rotes Quadrat und ein weisser Strichkreis in der Luft stehen, was wie Auswahlrahmen eines Editors aussieht. Beim roten Kristall liegt ein roter Bogen in einem roten Quadrat: Welches Rot ist die Auskunft? Der Schlagschatten der Aufbauten wird vom schwarzen Sockel verschluckt, die Steine stehen nicht auf dem Brett, sie liegen darauf.

**Vorschlag.** Die Regel rund/eckig und weiss/rot bleibt, die Ausführung wird ein Stück Handwerk. Drehteller: Drehkörper mit Profil (Radius / Höhe) 0,42/0 – 0,42/0,02 – 0,40/0,04 – 0,40/0,075 – 0,385/0,09 – 0/0,09, also Fuss, Schaft und eine 45-Grad-Fase oben. Die Fase in satiniertem hellem Metall, sie fängt in jeder Welt eine helle Ellipse und gibt dem Teller einen Umriss; der Schaft gebürstet mit feinen senkrechten Riefen. Der weisse Strichring liegt wie heute obenauf. Fester Sockel: flacher Pyramidenstumpf aus dunklem, mattem Stein (0x1a1b22, Rauheit 0,55), 9 Zentimeter hoch, unten 0,66, oben 0,60 breit, an den vier Ecken ein kleiner Messingbolzen (Halbkugel, Radius 0,022): «verschraubt» sagt fest, ohne Worte. Die rote Linie bleibt in Farbe und Breite, liegt aber als Emaille in einer 4 Millimeter tiefen Nut, damit sie Teil des Steins ist und der höher liegende Farbring des Kristalls davor steht. Mit dem Kantenlicht aus E1 ist der Stein auch im All sichtbar, die rote Linie schwebt nicht mehr. Dazu unter jedem Stein ein weicher, dunkler Bodenschatten (runde Fläche 1,05 mal 1,05 mit Verlauf, Deckkraft bis 0,45, knapp über dem Brett): Das verankert die Steine auf Sand und Moos, wo die Schattenkarte des Handys (1024 Pixel) zu grob ist.

**Umsetzung.** elemente.js makePedestal() mit LatheGeometry (64 Segmente, zwei Materialgruppen), fixedBase() mit einer vierseitigen CylinderGeometry(0,42, 0,47, 0,09, 4), um 45 Grad gedreht, und einer Nut in der Deckfläche; das Netz mit userData.sockelRand bleibt, damit die Weigerung weiter blitzt. Bodenschatten als ein InstancedMesh für alle Steine eines Levels (ein Zeichenaufruf). Rund 400 Dreiecke je Sockel, keine Kosten je Bild, Zeichenaufrufe gleich oder weniger.

**Risiko.** Der Nutzer hat den roten Rand in mehreren Runden selbst feiner gemacht (Eckleuchten, dann schmaler Rand, dann gedämpfte Linie). Darum Farbe und Breite nicht anfassen und die neue Fassung als Vergleich alt gegen neu vorlegen. Helle Fasen plus Strichring können unruhig werden: Fase satiniert und deutlich dunkler als der Ring halten.

**Belege.** material/nah/welt-5-source.jpg; material/nah/welt-6-source.jpg; material/nah/welt-5-mirror-fest.jpg; material/nah/welt-2-target.jpg; material/nah/welt-3-combiner.jpg; src/seite/brett/elemente.js:160-170 und 184-213

**Gegenprüfung.** Bestätigt: In welt-5-source.jpg und welt-6-source.jpg bleibt vom Sockel ein rotes Drahtquadrat, in welt-2-target.jpg liegt ein roter Bogen im roten Quadrat, auf Sand sind Teller und Sockel flache schwarze Flächen. Die Masse im Code stimmt (elemente.js:160-170, 184-200). Einzelne Teile des Vorschlags halten der Prüfung nicht stand. Eine 4 Millimeter tiefe Nut ist in keiner Spielgrösse sichtbar und senkt die rote Linie unter den Lichthof des Ziels; der Kommentar in elemente.js:180-181 hält fest, dass ihr Rand dann flimmert. Bolzen mit Radius 0,022 sind auf dem Handy unter einem Pixel und bringen die Eckakzente zurück, die der Nutzer am 07.10.2026 entfernt hat (Commit 06905d8, «statt Eckleuchten»). Der weiche Bodenschatten ist auf fünf von sieben Brettern unsichtbar, weil sie dunkel sind.

**Machbarkeit.** Machbar ohne Kosten je Bild. Die neue Höhe von 0,09 statt 0,06 und 0,07 verschiebt aber alles, was auf dem Sockel liegt: Leuchtring (eingabe.js:208), Zeichen des Prismas (Höhe 0,078), Farbbögen, Lichthof, Stützen und Säulen, dazu das Auslesen des Radius in eingabe.js:200 und die Proben. CONTEXT.md Zeile 39 sagt, Teller und Sockel sähen überall gleich aus; das bleibt erfüllt, solange nur die Form veredelt wird. Im All müsste der Bodenschatten aus der Bodenspiegelung ausgenommen werden.

**Besserer Vorschlag des Prüfers.** Die Höhen 0,06 und 0,07 behalten, dann bleibt alles Aufliegende, wo es ist. Drehteller als Drehkörper mit einer 0,03 breiten Fase unter 45 Grad oben im vorhandenen Silber, satiniert mit Rauheit 0,4 und klar dunkler als der Strichring. Fester Sockel als flacher Pyramidenstumpf (unten 0,66, oben 0,60) mit derselben Fase. Körper mit den angehobenen Materialwerten aus E1, damit die Oberseite das Hauptlicht und den Schlagschatten des Aufbaus zeigt. Rote Linie unverändert in Lage, Breite und Farbe. Keine Nut, keine Bolzen. Den Bodenschatten nur auf den beiden Sandbrettern als Variante vorlegen.

### E6 Das Prisma, Namensgeber des Spiels, sieht aus wie ein graues Zelt mit dunklem Dach

Wirkung hoch (Prüfer: hoch), Aufwand mittel (Prüfer: mittel), Urteil des Prüfers: **bestaetigt**

**Beobachtung.** Das Glasprisma steckt zwischen zwei Metalldreiecken, die grösser sind als das Glas. Aus jeder Spielkamera ist das obere Dreieck die grösste Fläche und erscheint als dunkles, blaugraues Dach. Das Glas darunter ist ein zu 42 Prozent deckender grauer Schleier mit weissen Haarlinien an den Kanten. Auf dem Handy bleibt ein schwarzes Dreieck. Die Dreiecksform selbst ist richtig und sofort als Prisma erkennbar, und die Pfeile auf dem Teller sind gut. Aber das Stück, nach dem das Spiel heisst, ist das am wenigsten schöne auf dem Brett; ein Studio würde es zum Schmuckstück machen (klares, massives Glas mit hellen Schliffkanten, in dem immer ein Hauch Regenbogen wohnt).

**Vorschlag.** Massives, klares Glas ohne Dach. Form: dreiseitiges Prisma mit gefasten Kanten (ExtrudeGeometry aus dem gleichseitigen Dreieck mit Radius 0,33, Höhe 0,5, Fase 0,018): Die Fasen zeichnen die hellen Schliffkanten, die heute die Haarlinien vortäuschen; die Linien entfallen. Das obere Metalldreieck entfällt ganz, die Oberseite ist poliertes Glas, durch das man von oben auf Teller und Pfeile sieht. Unten bleibt eine flache Messingfassung (Dreieck Radius 0,35, Höhe 0,02) mit drei kleinen Krallen an den Ecken, die 5 Zentimeter am Glas hochgreifen. Material: dieselbe vorgetäuschte Brechung wie beim Kristall (E4) mit Brechzahl 1,5 und Körperfarbe (0,92 / 0,96 / 1,0), Rückseiten ohne Tiefenschreiben, damit Strahlen im Glas sichtbar bleiben. Innenleben: das vorhandene Spektralfenster liegt neu als feiner waagrechter Regenbogenfächer auf Strahlhöhe im Glas, im Ruhezustand kaum sichtbar (Stärke 0,08), mit Licht wie heute hell (1,1). Die Pfeile und der Eingangsstrich auf dem Teller bleiben unverändert (PLAN 1.3).

**Umsetzung.** elemente.js makePrism() und makeGlassMaterial(): Geometrie tauschen, oberen Deckel und glassEdges entfernen (zwei Zeichenaufrufe weniger), Glas in zwei Durchgängen (Rück- und Vorderseiten). Fläche klein, kein zusätzlicher Durchgang über die Szene.

**Risiko.** Klares Glas kann auf hellem Sand zu unsichtbar werden; Fasen, Messingfassung und der Bodenschatten aus E5 halten die Silhouette, das ist am Meer und in der Wüste zu prüfen. Festes Prisma auf dem Steinsockel braucht dieselbe Fassung in kleiner.

**Belege.** material/nah/welt-1-prism.jpg; material/nah/welt-2-prism.jpg; material/nah/welt-3-prism.jpg; material/nah/welt-4-prism.jpg; sicht/steine-hoch-wueste.jpg (aus Film bedienung-hoch, Sekunde 0,5; Prisma rechts); src/seite/brett/elemente.js:475-495 und 600-615

**Gegenprüfung.** Voll bestätigt. In welt-1-prism.jpg, welt-2-prism.jpg, welt-3-prism.jpg und welt-4-prism.jpg ist das obere Metalldreieck die grösste und dunkelste Fläche des Steins, das Glas darunter ein grauer Schleier mit Haarlinien. Der Code passt dazu: Deckel mit Radius 0,36 über Glas mit Radius 0,33 (elemente.js:602 und 611-615), Glas zu 42 Prozent deckend (478). Dunkel ist das Dach, weil helles Metall nach oben den fast schwarzen Zenit des Raums spiegelt. Gut und zu behalten sind die Dreiecksform und die Pfeile. Dass ausgerechnet der Namensgeber das unschönste Stück ist, wiegt schwer.

**Machbarkeit.** Machbar mit zwei Anpassungen. Die Fase von 0,018 ist auf dem Handy 0,7 Pixel und auf dem Desktop 1,7 Pixel breit, also wieder eine Haarlinie; sie braucht 0,035 bis 0,04. Und «klares Glas» kann ohne echtes Durchlicht nur überblendet gezeichnet werden: Ein deckender Shader mit vorgetäuschter Brechung eines schwarzen Raums ergäbe schwarzes Glas und würde die Strahlen im Inneren verdecken, die heute bewusst sichtbar bleiben (elemente.js:474). Also Deckkraft nach Blickwinkel (0,12 in der Mitte bis 0,9 am Rand), Spiegelung addiert, Reihenfolge nach dem dunklen Saum der Strahlen wie heute. Die untere Fassung muss hell bleiben, damit von oben weiter ein Dreieck zu sehen ist.

**Besserer Vorschlag des Prüfers.** In zwei Schritten vorgehen und den ersten sofort als Vergleich zeigen: nur den oberen Deckel entfernen und die untere Platte hell lassen. Das kostet eine Zeile und behebt den grössten Teil des Eindrucks «Zelt mit Dach». Danach die gefaste Glasform und das Material wie oben angepasst. Fassung in Silber statt Messing, damit sie auf Sand Kontrast hat.

### E7 Filter und Zielkristall sind zum Verwechseln ähnlich

Wirkung mittel (Prüfer: mittel), Aufwand klein (Prüfer: klein), Urteil des Prüfers: **bestaetigt**

**Beobachtung.** Beide sind farbige, facettierte, schwebende, sich langsam drehende Kristalle auf einem eckigen Sockel mit rotem Rand und farbigem Ring. In der Wüste stehen ein cyanfarbener Kristall und ein cyanfarbener Filter direkt nebeneinander, im Bergwald ein roter Filter zwei Felder neben einem roten Kristall; auf dem Handy sind es zwei gleiche farbige Punkte auf roten Quadraten. Der Unterschied (schlanker statt breit, ganzer Ring statt drei Bögen) ist eine Feinheit. Ein Neuling muss aber auf einen Blick trennen: Das eine will Licht, das andere verändert Licht. In der Übung «Farbenlehre» tritt der Filter erstmals auf und sieht aus wie ein zweiter, blasser Kristall.

**Vorschlag.** Schweben und Drehen gehört allein dem Ziel. Der Filter behält seinen sechseckigen Schliff und seine satte Farbe, wird aber zur gefassten Laterne: eine stehende sechseckige Glassäule (Radius 0,17, von Höhe 0,10 bis 0,74), unten in einem Messingring, oben unter einer kleinen Messingkappe (Radius 0,09) mit Spitze. Sie steht still. Von oben zeigt sie einen farbigen Sechseckrand um eine Metallkappe, der Kristall dagegen eine runde, offene Tafel; von der Seite ist sie hoch und schlank, der Kristall breit und schwebend. Glas wie beim Prisma (E6) in der Durchlassfarbe mit dem heutigen Eigenleuchten (0,18 bis 0,30); läuft Licht durch, glüht die Säule von innen. Der farbige Ring am Boden bleibt.

**Umsetzung.** elemente.js makeFilter(): Profil der LatheGeometry (sechs Segmente) ändern, Kappe und Fussring als eine Messinggeometrie, Drehung und Schweben in update() streichen. Keine Mehrkosten.

**Risiko.** Die Kappe darf die Farbe in der steilen Handy-Ansicht nicht verdecken, darum klein halten und dort prüfen. Der Nutzer hat die Filterkristalle früher eigens satter gemacht; die Farbe bleibt, nur Haltung und Fassung ändern sich. In den Würfel-Leveln schweben alle Steine, dort bleibt die alte Form oder es braucht eine eigene Fassung.

**Belege.** material/standbilder/desktop-welt-3-vor.jpg; material/standbilder/desktop-welt-1-vor.jpg; material/standbilder/handy-welt-3-vor.jpg; material/standbilder/desktop-dorf-uebung-3.jpg; material/nah/welt-6-filter.jpg; src/seite/brett/elemente.js:651-694

**Gegenprüfung.** Auf dem Handy bestätigt: In material/standbilder/handy-welt-3-vor.jpg sind der cyanfarbene Kristall und der cyanfarbene Filter links oben zwei gleiche Punkte auf dunklen Quadraten. Auf dem Desktop (desktop-welt-3-vor.jpg, welt-5-filter.jpg) sind sie durch hoch und schlank gegen breit unterscheidbar, die Aussage «zum Verwechseln ähnlich» gilt dort nur abgeschwächt. In desktop-dorf-uebung-3.jpg ist der Filter bei seinem ersten Auftritt eine blasse, geisterhafte Säule. Beide schweben und drehen (elemente.js:689-690 und 446-447), beide stehen auf demselben Sockel.

**Machbarkeit.** Einfach und ohne Kosten; ein stillstehender Filter spart sogar Bewegung. Zu beachten: Die Kappe mit Radius 0,09 verdeckt von oben die Mitte einer Säule mit Radius 0,17, auf dem Handy bleibt ein farbiger Rand von rund 3 Pixeln; die Kappe sollte höchstens 0,06 messen. Der heutige Farbring des Filters hat eine Rohrstärke von 0,008 und ist auf dem Handy unsichtbar; als geschlossenes Sechseckband von 0,02 Breite in der Filterfarbe unterscheidet er den Sockel von den drei Bögen des Ziels auch von oben. Kappe und Fussring in Silber statt Messing.

### E8 Der Blocker ist im All praktisch unsichtbar

Wirkung mittel (Prüfer: mittel), Aufwand klein (Prüfer: klein), Urteil des Prüfers: **bestaetigt**

**Beobachtung.** Die Steinsäule ist fast schwarz (0x0c0c10, Rauheit 0,62) mit einem dunklen Metallband und steht in der Welt der Sterne auf einem schwarzen, spiegelnden Brett. In der Nahaufnahme ist nur die oberste Facette schwach zu ahnen, in der Handy-Ansicht ein Schatten. Ein Stück, das Strahlen aufhält, muss der Spieler sehen, bevor der Strahl daran endet; sonst wirkt das Ende des Strahls wie ein Fehler.

**Vorschlag.** Die sechseckige, sich verjüngende Säule bleibt (sie ist als höchstes Stück unverwechselbar) und wird ein Obelisk: oben eine 12 Zentimeter hohe Spitze aus hellem Metall oder Messing (Rauheit 0,3), die das Licht fängt und von oben als helles Sechseck zu sehen ist; statt des einen dunklen Bands zwei Messingringe bei 0,1 und 0,8 Höhe; der Stein etwas heller (0x23252d, Rauheit 0,7) und kanneliert (zwölf Segmente mit abwechselnd Radius 0,27 und 0,255), was auch in dunkler Umgebung senkrechte Hell-Dunkel-Streifen gibt; dazu das Kantenlicht aus E1 (im All 0,12, kühl) und der Bodenschatten aus E5.

**Umsetzung.** elemente.js makeBlocker(): Geometrie der Säule, Spitze und Ringe als zwei Netze (Stein, Messing). Keine Mehrkosten.

**Risiko.** Der Blocker hat bewusst keinen Sockel und reagiert nicht aufs Antippen; er darf durch Messingringe nicht drehbar wirken, also kein weisser Ring und nichts Rundes am Fuss. Auf hellen Brettern ist er im Material nicht belegt (siehe fehlendes Material).

**Belege.** material/nah/welt-6-blocker.jpg; material/nah/welt-6-ganz.jpg (oben rechts); material/standbilder/handy-welt-6-vor.jpg; src/seite/brett/elemente.js:771-791

**Gegenprüfung.** Voll bestätigt: In material/nah/welt-6-blocker.jpg ist nur die oberste Facette als mattes Grau zu ahnen, in welt-6-ganz.jpg oben rechts und in handy-welt-6-vor.jpg ist die Säule praktisch nicht zu sehen. Der Stein streut 0,4 Prozent des Lichts (elemente.js:773-775), das Band ist dunkles Metall. Ein unsichtbares Hindernis lässt das Ende eines Strahls wie einen Fehler aussehen; das ist ein Mangel der Lesbarkeit, nicht nur der Schönheit.

**Machbarkeit.** Machbar ohne Kosten. Die vorgeschlagene Steinfarbe 0x23252d streut nur 1,7 Prozent und bleibt im All fast schwarz; die Kannelierung mit 1,5 Hundertstel Unterschied im Radius ist in dieser Dunkelheit nicht zu sehen. Die helle Spitze und die Ringe tragen die Sichtbarkeit allein. An diesem hohen Körper wirkt ein Kantenlicht tatsächlich, es ist aber nicht nötig.

**Besserer Vorschlag des Prüfers.** Den Stein deutlich anheben: Farbe 0x4b4f5a, Rauheit 0,75, flache Facetten wie heute. Das Hauptlicht gibt den sechs Seiten dann drei verschiedene Grautöne, auf Sand bleibt die Säule klar das dunkelste hohe Stück. Die obere Kappe (heute Stein) und ein Band in satiniertem Silber, von oben ein helles Sechseck. Keine Kannelierung, kein Messing.

### E9 Kombinator: milchiger Vielflächner mit Haarringen, Austrittsrichtung kaum lesbar

Wirkung mittel (Prüfer: mittel), Aufwand klein (Prüfer: klein), Urteil des Prüfers: **bestaetigt**

**Beobachtung.** Die Glaskugel ist ein flach schattierter Zwanzigflächner mit weissen Kantenlinien und 38 Prozent Deckkraft; sie sieht aus wie ein milchiger Golfball. Die beiden Kardanringe sind 1 Zentimeter dünn und flimmern als Haarlinien. Die Austrittsdüse ist ein kurzer grauer Stutzen, auf dem Handy ein winziger Strich. Die Idee der kardanischen Fassung ist die beste aller Steine, die Ausführung bleibt darunter.

**Vorschlag.** Eine glatte, klare Glaskugel (SphereGeometry, Radius 0,2, 32 mal 20) mit derselben vorgetäuschten Brechung wie Prisma und Kristall, darin der vorhandene Kern, der die Mischfarbe annimmt. Kardanringe aus Messing mit Rohrstärke 0,016 statt 0,01. Die Düse wird ein kleines Fernrohr: 0,2 lang, Messing, mit hellem Linsenrand. Auf dem Teller liegt in Austrittsrichtung eine weisse Pfeilspitze (die Form der Prismenpfeile, bei Radius 0,3), die mitdreht. Damit gilt eine Regel für alle Steine: Pfeile auf dem Teller zeigen, wohin das Licht den Stein verlässt.

**Umsetzung.** elemente.js makeCombiner(): Kugelgeometrie und Glasmaterial tauschen, glassEdges entfernen, Pfeil aus prismMarkGeometries() wiederverwenden. Ein Zeichenaufruf weniger, sonst keine Kosten.

**Risiko.** Die Ringe drehen sich dauernd und werfen deshalb bewusst keinen Schatten; das bleibt so. Eine klare Kugel auf Sand braucht wie das Prisma den Test auf den hellen Brettern.

**Belege.** material/nah/welt-3-combiner.jpg; material/nah/welt-4-combiner.jpg; material/nah/welt-6-combiner.jpg; material/standbilder/handy-welt-6-vor.jpg; src/seite/brett/elemente.js:705-737

**Gegenprüfung.** Bestätigt: In welt-3-combiner.jpg und welt-6-combiner.jpg ist die Kugel ein milchiger Vielflächner mit sichtbaren Kantenlinien, die Ringe sind Haarlinien (Rohrstärke 0,01, elemente.js:723). In welt-4-combiner.jpg zeigt die Düse von der Kamera weg und ist nur noch ein dunkler Stutzen; wohin der Stein sendet, ist dort nicht zu erkennen. Die Fassung als Idee ist tatsächlich das Stärkste aller Steine.

**Machbarkeit.** Machbar. Eine glatte Kugel mit 32 mal 20 Segmenten sind rund 1200 Dreiecke, unbedenklich. Rohrstärke 0,016 ergibt auf dem Handy gut einen Pixel, das ist die untere Grenze; 0,02 wäre sicherer. Das Glas gelingt nur zusammen mit dem Glasmaterial aus E6 und mit denselben Anpassungen (überblendet, nicht deckend). Der Pfeil auf dem Teller ist der wertvollste Teil und für sich allein klein. Ringe und Düse in Silber statt Messing.

**Besserer Vorschlag des Prüfers.** Den Pfeil nicht nur weiss lassen: Kommt Licht an, nimmt er wie die Linse die Mischfarbe an (unter der Bloom-Schwelle). So zeigt er Richtung und Ergebnis und folgt der Regel der Prismenpfeile.

### E10 Lampe: Von hinten sagt nichts, welche Farbe sie sendet, von vorn deckt ein weisser Fleck sie zu

Wirkung gering (Prüfer: mittel), Aufwand klein (Prüfer: klein), Urteil des Prüfers: **teilweise**

**Beobachtung.** Das Gehäuse ist ein schwarzer Zylinder mit hellen Rippen; die Stütze und die Linsenfassung gehen im Schwarz unter. Blickt man von vorn, überstrahlt die Linse als weisser Fleck das ganze Stück. Blickt man von hinten (im Bergwald die gelbe Lampe links), ist die Farbe der Lampe nur am Strahl selbst abzulesen. Im All bleiben von der Lampe vier weisse Ringe über einem roten Quadrat.

**Vorschlag.** Die Silhouette mit den Rippen bleibt. Das Gehäuse wird geschwärzter Stahl mit Messingfassung vorn (E1), die Stütze eine sichtbare Messinggabel. Am hinteren Ende sitzt ein kleines farbiges Schauglas (Scheibe, Radius 0,06) und um den Hals ein schmaler Leuchtring in der Farbe der Lampe (Helligkeit 0,7, unter der Bloom-Schwelle): Die Farbe ist aus jeder Richtung und von oben lesbar. Die Linse leuchtet statt mit 5,5 mit etwa 3 und zeigt innen einen dunkleren Rand, damit das Gehäuse hinter dem Schein sichtbar bleibt.

**Umsetzung.** elemente.js makeSource(): zwei kleine Netze mit MeshBasicMaterial in COLOR_RGB der Lampe, Wert von MAT.lens senken; die Stelle in geschichte.js:2396, die die Linse färbt, mit anpassen. Keine Kosten je Bild.

**Risiko.** Eine schwächere Linse lässt den Strahlanfang weniger kräftig wirken; der Übergang zum Strahl ist mit dem Verantwortlichen für die Strahlen abzustimmen.

**Belege.** material/nah/welt-1-ganz.jpg (gelbe Lampe links, von hinten); material/nah/welt-1-source.jpg; material/nah/welt-5-source.jpg; src/seite/brett/elemente.js:217-254

**Gegenprüfung.** Bestätigt ist, dass die Farbe von hinten nicht lesbar ist (gelbe Lampe links in material/nah/welt-1-nah.jpg) und dass im All nur Rippen über einem roten Quadrat bleiben (welt-5-source.jpg, welt-6-source.jpg). Übersehen hat das Gutachten das Wichtigere: Die Linse ist bei jeder Lampenfarbe weiss (elemente.js:99 und 247), auch von vorn sagt die Lampe ihre Farbe nicht (welt-5-source.jpg: weisse Linse, grüner Strahl). Die genannte Stelle geschichte.js:2396 färbt die Linse nicht im Spiel, sie gehört zu einer Taste (C), die Lampenfarben zum Ausprobieren weiterschaltet.

**Machbarkeit.** Schauglas und Leuchtring sind zwei kleine Netze ohne Kosten. Ein Schauglas mit Radius 0,06 ist auf dem Handy gut 4 Pixel gross, das reicht. Die Linse von 5,5 auf 3 zu senken ist möglich, verändert aber den Strahlanfang und gehört mit den Strahlen abgestimmt. Fassung in Silber statt Messing.

**Besserer Vorschlag des Prüfers.** Zuerst die Linse in der Lampenfarbe leuchten lassen (siehe übersehener Befund U1), dann das Schauglas hinten. Der Leuchtring um den Hals wird damit überflüssig.

## Vom Prüfer ergänzt (im Gutachten übersehen)

### U-U1 Die Linse jeder Lampe leuchtet weiss, auch wenn die Lampe Grün, Blau oder Gelb sendet

Wirkung mittel, Aufwand klein

**Beobachtung.** Alle Lampen bekommen dieselbe weisse Linse mit Helligkeit 5,5; die Farbe der Lampe geht nicht in das Modell ein. In den Nahaufnahmen sitzt eine weisse Scheibe am Anfang eines grünen und eines blauen Strahls. Ein Studio vom Rang von Nintendo lässt die Quelle selbst ihre Farbe tragen, damit der Spieler die Farbe am Gegenstand lernt und nicht erst am Strahl.

**Vorschlag.** Die Linse leuchtet in der Farbe der Lampe: Farbe des Strahls mal 4, bei hellen Farben (Weiss, Gelb, Grün, Cyan) um bis zu 45 Prozent gedämpft wie beim Kombinator. In der Mitte bleibt ein kleiner weisser Kern (Scheibe mit Radius 0,04, Helligkeit 5,5), damit die Lampe weiter «brennt». Die weisse Lampe bleibt wie heute.

**Umsetzung.** elemente.js, makeSource(): Farbe des geklonten Linsenmaterials aus COLOR_RGB der Lampe setzen, ein zusätzliches kleines Netz für den Kern. Keine Kosten je Bild.

**Risiko.** Helles reines Rot kippt in der Tonwertabbildung ins Orange und Cyan ins Weisse; die Stärke je Farbe muss wie bei den Strahlen einzeln abgeglichen werden. Die Referenzbilder aller Welten ändern sich.

**Belege.** src/seite/brett/elemente.js:99 und 247; src/seite/geschichte/geschichte.js:2390-2397 (nur eine Taste zum Ausprobieren färbt die Linse); material/nah/welt-5-source.jpg; material/nah/welt-1-source.jpg

### U-U2 Die Steine haben praktisch kein mattes Material, darum kann das Hauptlicht sie nicht formen

Wirkung hoch, Aufwand klein

**Beobachtung.** Das Spiel hat ein warmes Hauptlicht mit Stärke 1,5, das auf den Brettern Schatten und Verlauf zeichnet. Die Steine zeigen davon nichts: Dunkles Metall hat Metallwert 1 und damit keinen matten Anteil, Stein und Blocker streuen 0,6 und 0,4 Prozent des Lichts. Auf dem Sandbrett liegt deshalb neben einem fein beleuchteten Boden eine Fläche in reinem Schwarz. Das ist die eigentliche Ursache der «schwarzen Löcher», und sie ist mit wenigen Zahlen zu beheben, ohne eine Umgebung je Welt. Dazu hängen die Bretter an derselben Umgebung wie die Steine; wer sie tauscht, verändert die vom Nutzer gewählten Bretter.

**Vorschlag.** Die dunklen Massen werden brünierter Stahl und Schiefer statt Schwarz: dunkles Metall Farbe 0x4a4e5a, Metallwert 0,35, Rauheit 0,5; Stein 0x3a3d47, Rauheit 0,6; Blocker 0x4b4f5a, Rauheit 0,75. Oberseiten erscheinen dunkelgrau mit warmem Licht, Seiten fallen ins Dunkle, Schlagschatten der Aufbauten werden auf dem Sockel sichtbar. Vorbild ist die Art, wie Monument Valley jede Figur mit hellem Deckel und dunkler Flanke zeichnet.

**Umsetzung.** Drei Materialzeilen in elemente.js. Danach, falls gewünscht, das Licht der Welt als drei Farbwerte je Himmel im Shader dieser Materialien (siehe Urteil zu E1). Keine Textur, keine Kosten je Bild.

**Risiko.** Im All und im Dorf heben sich Sockel und Teller dann als graue Flächen vom schwarzen Brett ab; der Nutzer muss das als Vergleich alt gegen neu sehen. Der weisse Strichring und die rote Linie brauchen weiter klaren Abstand zur Fläche darunter.

**Belege.** src/seite/bildschritte.js:13-16; src/seite/brett/elemente.js:84-98 und 773-775; src/seite/brett/brett.js:586-588 und 800-802; material/nah/welt-2-nah.jpg

### U-U3 Es fehlt eine Mindestgrösse für Details: Vieles ist im Spiel dünner als ein Pixel

Wirkung mittel, Aufwand klein

**Beobachtung.** Auf dem Handy misst eine Welteinheit rund 36 Bildschirmpixel, auf dem Desktop rund 90, und der Desktop zeichnet mit Pixeldichte 1 ohne Kantenglättung im Grundstand. Ring am Drehteller (Durchmesser des Rohrs 0,016), Kardanringe (0,02), Stützen des Spiegels (0,024 bis 0,032), Filterring (0,016) und Teilstriche (0,004 hoch) liegen auf dem Handy alle unter einem Pixel. Die Nahaufnahmen des Materials sind mit Pixeldichte 2 aufgenommen und zeigen diese Teile feiner, als der Spieler sie sieht. Mehrere Vorschläge des Gutachtens wiederholen das Muster: Punkte mit Radius 0,012, Bolzen mit 0,022, Fasen von 0,012 und 0,018, eine Nut von 0,004, ein Schliff mit 120 Dreiecken auf 19 Pixeln.

**Vorschlag.** Eine feste Regel für jeden Umbau der Steine: Was der Spieler lesen muss (Richtung, drehbar oder fest, Farbe), ist mindestens 0,05 Einheiten breit, also knapp 2 Pixel auf dem Handy. Jedes tragende Teil der Form (Ring, Fase, Stütze) mindestens 0,03. Feineres ist Schmuck nur für den Desktop und wird auf dem Handy weggelassen statt verkleinert. Kristalle auf dem Handy achtzählig. So entwirft Supercell seine Figuren: zuerst in der kleinsten Grösse, in der sie gespielt werden.

**Umsetzung.** Als Konstanten oben in elemente.js und als Prüfliste bei der Abnahme; Schmuckteile hinter dem vorhandenen Schalter für das Handy. Spart auf dem Handy Zeichenaufrufe.

**Risiko.** Dickere Ringe und Stützen können plump wirken; die Masse sind am echten Gerät abzustimmen, nicht an Aufnahmen mit Pixeldichte 1.

**Belege.** src/seite/konfiguration.ts:39; src/seite/szene.js:34; src/seite/brett/elemente.js:165, 263, 295, 678 und 723; material/standbilder/handy-welt-3-vor.jpg; sicht/steine-hoch-uebung1.jpg

## Bemerkung des Prüfers

Alle zehn Beobachtungen des Gutachtens haben sich in den Aufnahmen und im Code bestätigt; keine ist widerlegt. Ich habe alle 52 Dateien im Ordner nah, die sechs Handy-Standbilder vor dem Lösen, die vier Übungen im Dorf und die drei Ausschnitte des Gutachters selbst angesehen und elemente.js ganz gelesen. Der Stand des Codes ist d44c752, unverändert.

Die Schwächen liegen in Ursache und Lösung, nicht im Blick:

1. Die Hauptursache der schwarzen Steine ist falsch benannt. Nicht die dunkle Umgebung, sondern Materialien ohne matten Anteil machen sie schwarz. Eine Umgebung je Welt würde daran wenig ändern, dafür die gewählten Bretter aufhellen und an Weltgrenzen Hänger und Speicher kosten. Drei Materialzeilen wirken stärker.

2. Mehrere Vorschläge ersetzen jüngere Entscheide des Nutzers statt sie zu veredeln: der schwarze Rahmen mit silbrigem Glas und Streifen (20.10.2026), der silbrige Spiegel auf dem Handy (08.10.2026), der Verzicht auf Eckakzente am festen Sockel (07.10.2026).

3. Die Leitidee «geschwärzter Stahl, Messing, geschliffenes Glas» ist beim Messing ein Geschmacksurteil ohne Beleg. Auf den beiden Sandbrettern hätte Messing den geringsten Kontrast, und Gelb ist eine Spielfarbe. Das vorhandene kühle Silber erfüllt die Zweiton-Regel ohne diesen Konflikt. Die drei Prüffragen der Leitidee sind gut und sollten bleiben.

4. Der Aufwand ist bei E1, E2 und E4 unterschätzt (gross statt mittel), bei E3 leicht (mittel statt klein). Mehrere Details sind für das Handy zu fein.

Meine Reihenfolge nach Wirkung je Aufwand: Materialwerte der dunklen Massen (U2), Kopfschiene am Spiegel (E3), Deckel des Prismas weg (E6, erster Schritt), Linse in Lampenfarbe (U1), Blocker aufhellen (E8), Kristall satter in der ersten Stufe (E4). Erst danach Fasen an Sockel und Teller, Glas und die Feinheiten am Spiegel.

Note 5 statt 4,5: Die Formensprache ist stark, der gelöste Zustand auf den dunklen Brettern überzeugt, und fünf der sieben Schauplätze sind dunkel, wo die Steine besser stehen als auf Sand.

Fehlendes Material, das ich bestätige: Nahaufnahmen vom Handy mit Pixeldichte 2, Blocker und Filter auf einem hellen Brett, ein festes Prisma und ein fester Kombinator, die Würfel-Level und Aufnahmen mit der entschiedenen Kantenglättung. Meine eigenen Zusammenstellungen liegen als gegen-*.jpg unter sicht/.

## Fehlendes Material

- Handy-Aufnahmen gibt es nur mit 390 Pixeln Breite (Pixeldichte 1). Das echte Gerät zeichnet mit Pixeldichte 2; feine Dinge wie die rote Linie, die Teilstriche und die Spiegelkante lassen sich für das Handy deshalb nicht abschliessend beurteilen. Nötig wären Nahaufnahmen im Hochformat mit Pixeldichte 2, wie es sie für den Desktop im Ordner nah gibt.
- Keine Nahaufnahme eines festen Prismas und eines festen Kombinators (beide laut Code möglich), kein Blocker und kein Filter auf einem hellen Brett (Meer, Wüste), kein Filter in Nahaufnahme ausser im All.
- Keine Nahaufnahmen vom Brett des Tutorials (Hochbeet im Dorf) und keine Aufnahme aus der Eishöhle; das Dorf konnte ich nur in 1280 Pixeln Breite beurteilen.
- Keine Aufnahmen der Würfel-Level: Ring mit Achszapfen und eckiger Rahmen statt Sockel sind nur im Code gelesen, nicht gesehen.
- Der Film zur Bedienung hat während der Spiegeldrehung eine Lücke (kein Bild zwischen Sekunde 22,39 und 22,52), und mein Ausschnitt zum Antippen eines festen Elements traf den Stein nicht. Überfahren, Drehung und Weigerung sind deshalb hier nicht bewertet.
- Keine Aufnahmen mit der bereits entschiedenen Kantenglättung; Treppenkanten an Ringen und Rahmen habe ich wie verlangt nicht gewertet, kann aber nicht sagen, wie die feinen Ringe damit aussehen.
- Kein Foto vom echten Gerät (Poco) bei Tageslicht: Ob die dunklen Steine dort noch Zeichnung haben, ist offen.
- Die Kosten der Umgebung je Welt (einmal je Weltwechsel) sind geschätzt, nicht gemessen.
