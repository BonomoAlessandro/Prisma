# PRISMA

Ein Lichtstrahl-Puzzle: Spiegel, Prismen, Filter und Kombinatoren lenken farbiges Licht von Quellen auf Ziele.
Dieses Glossar hält fest, wie wir über Level, ihre Beurteilung und den Ablauf des Spiels sprechen.

## Auf dem Feld

**Strahlregel**:
Wie Licht durchs Feld läuft und an Elementen umgelenkt, geteilt, gefiltert oder gemischt wird. Sie gilt in flachen
Leveln und Würfel-Leveln gleich.

**Flaches Level**:
Ein Level auf einem quadratischen Feld; alle Strahlen laufen in einer Ebene. Alle Level der Geschichte sind flach.
_Vermeiden_: 2D-Level

**Würfel-Level**:
Ein Level in einem Würfel aus mehreren Ebenen; Strahlen laufen auch zwischen den Ebenen. Alle liegen im Vorrat, ohne
Zugang im Spiel (ADR 0005).
_Vermeiden_: 3D-Level (dreidimensional dargestellt werden auch flache Level)

**Drehachse**:
Die feste Achse, um die sich ein Element dreht. In der Ebene senkrecht dazu wirkt es wie in einem flachen Level. In
flachen Leveln steht sie immer senkrecht.

**Strang**:
Der Weg eines Strahls von einer Quelle über Spiegel zu einem Ziel.

**Mischziel**:
Ein Ziel, dessen Farbe erst im Level gemischt wird, durch einen Kombinator oder durch mehrere Strahlen auf dem Ziel.
Ein weisses Ziel, das sein Weiss direkt aus einer weissen Quelle bekommt, ist keines.

**Brett**:
Das 7×7-Feld mit Oberfläche, Seiten und Kante, auf dem die Elemente stehen. Das Feld ist überall eben und gleich
gross; Rand, Dicke und Form hat jedes Brett für sich, innerhalb von 9,8 × 9,8 m (dem Umriss des Steinbretts). Es
schwebt in jeder Welt und folgt dem Himmel: Jeder Himmel aus Blender nennt sein festes Brett in seiner Beschreibung
(Brett-Angabe in `skybox.json`: Art und Werte); ohne Angabe gilt das Steinbrett. Die Bretter der Welten:
Gezeitenbecken am Strand (`tidePool`), Lehmterrasse in der Wüste (`clay`), Moospolster im Bergwald (`moss`), Hochbeet
im Dorf (`raisedBed`; nicht das Hochbeet in Noas Garten im Himmel des Dorfs) und Basaltsäulen am Vulkan (`basalt`).
Jedes hat seine eigene Lichtwelle beim Lösen. Drehteller, Sockel und der Teller des Prismas gehören nicht dazu: Ihre
Form ist überall gleich, ihre Farbe folgt dem Licht der Welt (am Strand und in der Wüste etwa warm vom Sand, am Vulkan
von der Glut; ihre Oberseiten bleiben dunkel). Im Code `boardTheme`, die Arten in `BOARD_TYPES`; an älteren Stellen
heisst es noch Platte (`PLATE`).
_Vermeiden_: Plattform, Steinplatte (für jedes Brett), Spielfeld (das ist nur das 7×7-Feld)

**Steinbrett**:
Das Brett aus dunklem, fein geädertem Schiefer mit eingravierten Rasterlinien, einer hellen Einlegelinie, polierten
Seiten und einer Metallkante, 9,8 × 9,8 m gross und 0,38 m dick, mit einem Rand von 0,7 m um das Feld. Es steht
unter der Milchstrasse und dem Sonnensystem und überall, wo ein Himmel kein eigenes Brett nennt. Im Code die Art
`stone`.
_Vermeiden_: Steinplatte, Plattform

**Weigerung**:
Ein festes Element auf eckigem Sockel (Quelle, Ziel, Filter, fester Spiegel, festes Prisma, fester Kombinator) wackelt
beim Antippen kurz, sein roter Rand blitzt auf; dazu klingt ein trockener Doppelschlag, und unter dem Finger laufen im
selben Takt zwei rote Wellen am Boden aus (nicht mit der Maus). In den Übungen mit Führung klingt der Schlag nur am
Spiegel der Lektion «steht fest», und was bloss nicht dran ist, drehbare Steine und Kristalle, wackelt ohne Rot. Ohne Text, ohne Zug;
Strahlen und Speicherstand bleiben. Es gilt im ganzen Spiel, nicht in Würfel-Leveln (dort Rahmen statt Sockel);
Elemente ohne Sockel (Blocker) reagieren nicht. Liegt ein drehbares Element im Toleranzbereich des Tippens, gewinnt
immer das drehbare (unter der Sperre der Führung gewinnt das markierte, und auch drehbare weigern sich dort, nur ohne
Rot). Rund heisst drehbar, eckig heisst fest. Ein Kristall (Ziel) wackelt ohne Blitz, Schlag und Welle, wo er mit
seinem Rezept antwortet. Im Code `weigern`, die Auswahl `pickTapped`.
_Vermeiden_: Fehlklick, Ablehnung

**Aufsetzring**:
Der feine Kreis um einen drehbaren Stein, der mit dem Finger erscheint, sobald er aufsetzt (nicht mit der Maus). Hält der
Finger, füllt sich auf ihm der Ring des langen Drückens; hebt er vorher ab, dreht der Stein vorwärts. Auf hellem Grund
(Meer, Wüste) liegt darunter ein breiterer dunkler Strich, sonst ginge er im Sand unter. Im Code `halten.bahn`,
`halten.begleit`.
_Vermeiden_: Füllring (das ist der, der sich auf ihm füllt)

**Schwung**:
Das kurze Auslaufen der Kamera, wenn der Finger beim Drehen der Ansicht in Bewegung loslässt, immer bis an eine
Vierteldrehung. Hält er vorher still, gibt es keinen (siehe Raste); setzt er wieder auf, hält sie an, und dieser Tipp dreht
keinen Stein, solange das Bild noch schnell dreht. Im Code `schwung` in `src/seite/kamera.js`, die Rechnung in
`src/kamerawerte.js`.

**Raste**:
Nach jedem Loslassen steht die Ansicht genau gerade, an der nächsten Vierteldrehung: Mit Schwung läuft sie gleich dorthin
aus, sonst gleitet sie weich dorthin (das Gleiten). Ein Tipp auf einen Stein gilt im Gleiten erst, wenn das Bild fast steht.
Schon fast gerade (innerhalb von 12 Grad) folgt das Bild der Vierteldrehung ohne den weichen Anlauf, und ein Tipp gilt dort
sofort. Mit «weniger Bewegung» steht sie sofort gerade. Im Code `rasteZiel`, das Gleiten `kameraRuht`, die 12 Grad
`nahAmViertel` in `kameraLos`.
_Vermeiden_: Einrasten (das ist der Stein, der nach einer Drehung in seine Lage springt)

**Sicht zurück**:
Der runde Knopf links neben der Kapsel, der die verdrehte Ansicht wieder in die Ausgangsansicht dreht. Er steht nur da, wenn
sie auch nach dem Loslassen um mehr als 8 Grad verdreht bliebe (andere Vierteldrehung, Neigung). Im Code `sicht`,
`#btn-sicht`.
_Vermeiden_: Kamera zurücksetzen

**Rezept**:
Was ein Ziel beim Antippen kurz neben sich zeigt: woraus sich seine Farbe mischt, «Rot + Grün = Gelb», je Farbe mit
Punkt und Namen; bei einer Grundfarbe «Nur Rot». Weiss ist immer Rot + Grün + Blau, auch wo es direkt aus einer weissen
Quelle kommt. Es geht nach 4 s, beim nächsten Tippen aufs Brett, mit der Kopfzeile und mit dem Lösen, nimmt nie Tippen
an und kostet keinen Zug. Die Übung «Mischung» beginnt damit: Der Spieler tippt den Kristall an und lernt so beides, die
Mischung und das Rezept. Unter der Sperre der Führung zeigt es sonst kein Ziel, ebenso in einem gelösten Level; dort
weigert es sich wie jedes feste Element. Im Code `rezept`, sein Platz `besterPlatz`.
_Vermeiden_: Tooltip, Hinweis, Formel

**Abfliessen**:
Wie altes Licht nach einer Drehung geht: Es schaltet nicht ab, sondern läuft von der Drehstelle her leer, nach
höchstens 0,3 s. Nimmt neues Licht denselben Weg, bleibt das alte stehen, bis die neue Front da ist, und weicht mit ihr.
Abfliessendes Licht hält einen Kristall noch hell, löst aber nie ein Level. Bei Levelwechsel und Neustart blendet das
Licht aus, statt abzufliessen. Im Code `abfliessen` (`src/strahlzeit.js`).
_Vermeiden_: Ausblenden (für das Licht nach einer Drehung)

**Komet** (am Strahl):
Der helle Kopf an der Front eines wachsenden Strahls, mit kurzem Schweif; ist der Strahl ausgewachsen, ist er weg. Im
Code `KOMET`, im Shader `kopf`. Abgrenzung: Der Komet der Geschichte ist ein Träger (siehe dort), er bringt das Licht von
Welt zu Welt.

**Lösungsmoment**:
Was geschieht, sobald der letzte Strahl den letzten Kristall erreicht: Das Licht atmet ein (Strahlen und Leuchten werden
kurz schwächer), ein Lichtstoss läuft von allen Lampen die Strahlen entlang, jeder Kristall antwortet mit Ton und Funken,
wenn er ihn erreicht (im Dorf ohne Funken), dann der Akkord mit der Lichtwelle, zuletzt «Gelöst». Ein gelöstes Level ist
geschützt: Von der lösenden Drehung bis «Weiter» oder Neustart lässt sich kein Element verdrehen. In Würfel-Leveln ohne
Einatmen und Lichtstoss, die Ziele leuchten dort nacheinander auf. Im Code `celebration`, der Zeitplan `loesungsplan`,
der Schutz `geschuetzt`.
_Vermeiden_: Sperre (für den Schutz; das ist die der Führung), Erwachen (das ist ein Stern)

**Lichtwelle**:
Der Ring aus Licht in der Mischung der Zielfarben, der mit dem Akkord des Lösungsmoments aus der Brettmitte über das
Brett läuft; wo er ein drehbares Element erreicht, blitzt dessen Ring. Jedes Brett antwortet auf seine Art (siehe
Brett). Auf dem Steinbrett im All (Planeten und Sterne) leuchten die Rasterlinien auf und glühen nach, in den Adern blitzen
Sterne und klingt Sternenstaub aus; über den Sternen läuft der Ring als Lichtkreis über den Rand hinaus in den Raum weiter. Im Code `shockUniforms`, der
Zusatz im All `steinwelle`, der Lichtkreis `raumkreis`. Den einfachen Ring lässt auch die Geschichte laufen, wenn das
Licht aufs Brett fällt (`story.shock`).
_Vermeiden_: Schockwelle, rote Welle (die gehört zur Weigerung)

**Stoffklang**:
Womit eine Welt auf die Lichtwelle antwortet, leise unter dem Akkord: Laub, auslaufende Welle, Sand, Glut, singender Stein,
Sternenstaub, im Dorf Holz. In Würfel-Leveln keiner. Im Code `audio.stoffklang`, die Rezepte in `src/klangwerte.js`.

**Ticks und Abbautöne**:
Die Töne des Levelwechsels: nach «Weiter» drei absteigende, während das alte Feld versinkt, dann je Art von Stein ein
aufsteigender Tick, sobald ihr erster Stein steht. Beim Neustart nur die Ticks; in der Geschichte zwischen den Welten und
in Würfel-Leveln keine. Im Code `audio.abbau`, `audio.aufbau`.

## Noas Geschichte

**Geschichte**:
«Ein Lichtsignal an die Sterne», der einzige Ablauf des Spiels: Noa will aus einem Bergdorf dem Polarstern ein
Zeichen schicken, und der Spieler gibt das Licht Welt für Welt weiter; jede Welt weckt dabei einen Stern des Kleinen
Wagens. Sie ersetzt die Reihe (ADR 0005). Im Code `story`.
_Vermeiden_: Storyline, Story-Modus, Signal (Namen aus der Zeit, als sie ein Prototyp neben der Reihe war)

**Grad**:
Kurz für Schwierigkeitsgrad. Der Spieler wählt ihn im Menü für einen ganzen Durchgang und wechselt ihn nur dort; jeder
Grad hat seine eigenen 60 Level und seinen eigenen Stand. Im Code `grad`.
_Vermeiden_: Schwierigkeit (das ist das Mass, aus dem der Grad folgt), Modus

**Startbildschirm**:
Was vor dem Menü steht: Noas Dorf bei Nacht, darüber der Kleine Wagen, der Name des Spiels und «Tippen zum Starten», sobald
ein Tipp gilt. Der erste Tipp startet und schaltet den Ton frei. Im Code `#intro`, sein festes Bild `.nacht`.

**Menü**:
Was nach dem Startbildschirm kommt und wohin «Menü» (Knopf, Esc) im Spiel und «Zum Menü» nach dem Epilog führen: die
vier Grade als Reiter, je mit seinem Stand («Wüste · 23 / 60», «noch nicht begonnen», geschafft mit dem Polarstern).
Der gewählte Grad zeigt seinen Kleinen Wagen wie auf einer Sternkarte: die Namen der Welten an ihren Sternen, wache
Sterne hell, fehlende Linien gestrichelt, der Stern der Welt, in der das Licht ist, mit Ring; ist seit dem letzten
Zeigen ein Stern erwacht, blitzt er auf. Darunter sein Knopf: «Weiter» beim zuletzt gespielten, nicht geschafften Grad
(ihn wählt das Menü beim Öffnen), sonst «Fortsetzen», «Beginnen» oder bei einem geschafften «Übersicht». In seiner
zweiten Zeile steht das Level, in das er führt («Level 3 · Brandung», im Dorf «Übung 1 · Erstes Licht»); führt er in
keines, hat er nur eine. Ein Reiter wählt nur; ausgeführt wird mit dem Knopf (oder Enter auf dem Reiter). «Von vorn»
(mit Rückfrage) löscht den Stand des gewählten Grads, nicht seine Bestwerte. Kommt das Menü aus dem Spiel, wartet das
Level darunter; die Zeit im Menü zählt nicht.
_Vermeiden_: Wahl (das ist die Wahl der Level, siehe unten), Levelauswahl

**Durchgang**:
Einmal die Geschichte in einem Grad: Prolog, auf Wunsch «Im Dorf», die sechs Welten, Finale beim Polarstern, Epilog.
Seine 60 Level stehen in fester Reihenfolge (`STORY_LEVELS`); sein Stand (Platz, gelöste Level, gesehene Momente,
geschafft) gilt nur für seinen Grad (`progress`, `prisma.noa.<grad>`). Geschafft ist ein Grad, wenn sein Finale
gesehen ist, nicht schon mit 60 gelösten Leveln. Nach «Von vorn» beginnt ein neuer Durchgang, mit Prolog und
Einstiegen.
_Vermeiden_: Reise (für die 60 Level eines Grads in ihrer Reihenfolge; im Code `story.steps`)

**Welt**:
Eine der sechs Stationen eines Durchgangs, in dieser Reihenfolge: Bergwald, Meer, Wüste, Vulkan, Planeten, Sterne. Je
Grad hat sie genau 10 Level; die Schwierigkeit steigt von Welt zu Welt, und jede weckt ihren Stern des Kleinen
Wagens. Im Spiel und im Code heisst sie Kapitel («Kapitel 2 / 6», `STORY_CHAPTERS`), in den Werkzeugen Welt
(`WELTEN`). Abgrenzung: Die Welt bestimmt ihre Skybox, ist aber mehr als der Hintergrund; dieselbe Skybox kann an
mehreren Orten stehen. «Im Dorf» ist ein Kapitel der Geschichte, aber keine Welt und hat keine Nummer.
_Vermeiden_: Skybox, Hintergrund (für die Welt)

**Kleiner Wagen**:
Das Sternbild aus sieben Sternen, an der Spitze seiner Deichsel der Polarstern; der Grund, warum das Licht durch alle
sechs Welten muss. Die sechs übrigen Sterne schlafen, bis jede Welt ihren weckt, zuerst die Schale, dann die Deichsel
hinauf; der Polarstern wird nicht geweckt, er antwortet im Finale. Er hat überall dieselbe Form (die des
Ladezeichens: Polarstern oben links, Schale unten rechts) und steht an einer festen Stelle hoch am Himmel jeder Welt
und des Dorfs; wechselt die Welt, bleibt er stehen. Zu sehen ist er, wenn die Kamera hinaufschaut (Einstieg, Ende
einer Welt, Reise, Finale), nicht im Spiel und nicht hinter dem Menü (Entscheid des Nutzers). Wache Sterne und ihre
Linien leuchten hell, auch bei Tag (Meer, Wüste); schlafende sind bei Nacht blasse Punkte und bei Tag unsichtbar, nur
der Stern der Welt bleibt ein feiner Funke. Im Prolog schlafen alle sechs, in Prolog 3 zeichnen sich die Linien einmal
schwach ab; am Ende des Finales blendet der Wagen am Himmel in den über dem Dorf (Wagen in Wagen; die Kamera schaut
dafür weiter, damit er über die Berge der Bühne passt), und im Epilog leuchten alle sieben. Menü, Übersicht und die
Leiste unter dem Untertitel der Ankunft zeigen ihn im Stand des Grads. Im Code `wagen` (Form, Linien, Stand), am
Himmel der Welten `himmelsWagen`.
_Vermeiden_: Sternzeichen (das ist ein Zeichen des Tierkreises), Planeten (für seine Sterne; Planeten heisst eine Welt)

**Stern einer Welt**:
Der Stern des Kleinen Wagens, den eine Welt weckt: Bergwald Stern 1 (aussen an der Schale), Meer 2, Wüste 3, Vulkan 4
(wo die Deichsel ansetzt), Planeten 5, Sterne 6 (neben dem Polarstern). Solange er schläft, atmet er bei Nacht kaum
merklich und ist bei Tag ein feiner Funke. Der Einstieg in eine Welt und die Reise dorthin führen das Licht an ihm
vorbei, er zuckt kurz auf; am Ende der Welt steigen die Strahlen der Ziele zu ihm, und er erwacht. «Im Dorf» hat
keinen Stern.

**Erwachen**:
Ein Stern des Kleinen Wagens wird wach, am Ende seiner Welt nach «Gelöst» und «Weiter»: Die Strahlen der Ziele steigen
zu ihm, er blitzt auf und bleibt hell, die Linie vom vorigen Stern zieht sich (mit dem Vulkan auch die zum Bergwald:
die Schale schliesst sich), und ein Glockenton klingt, von Stern zu Stern höher. Der sechste erwacht im Finale; dann
läuft ein Lichtpuls mit allen sechs Tönen durch den Wagen und über die Deichsel zum Polarstern, der den Schlusston setzt
und antwortet. Wach ist ein Stern, sobald das letzte Level seiner Welt im Durchgang gelöst ist, bis «Von vorn»; jeder
Grad hat seinen eigenen Wagen, ein geschaffter zeigt alle sieben wach. Neuladen, Fortsetzen, Menü, Übersicht und
Wiederholen zeigen diesen Stand ohne Erwachen (im Menü blitzt ein seit dem letzten Zeigen erwachter Stern nur auf);
wer nach dem letzten Level einer Welt neu lädt, sieht den Stern schon wach. Der Stand folgt aus den gelösten Leveln,
ohne eigenes Feld im Speicherstand. Im Code `story.erwache`, der Stand `wagen.stand`.

**Im Dorf**:
Das Kapitel der Geschichte zwischen Prolog und Bergwald, in dem Noa mit der Taschenlampe übt: die 4 Übungen, das sind
die Level des Tutorials mit ihren Namen und Schritten (seit PLAN 1a.3 «Tutorial neu»: Erstes Licht mit Spiegel,
rund gegen eckig und Zurückdrehen; Brechung, im Spiel «Drei Farben», mit Block und Prisma; Farbenlehre, im Spiel
«Buntes Glas», mit Filter, farbigen Lampen und dem Ring
am Kristall; Mischung mit Rezept, Mischen am Kristall und Kombinator; je ein eigenes Brett, dessen zwei unterste Reihen leer
bleiben, weil auf dem Handy das Band dort liegt). Kopfzeile «Im Dorf · Übung 2 von 4», darunter
«Drei Farben» und die Ziele, ohne Grad; der Satz des laufenden Schritts steht im Band, siehe Führung; einen festen
Hinweissatz je Übung gibt es seit der Führung nicht mehr. Nach «Mit Noa üben» im Angebot kommt der Einstieg ins Dorf,
dann die Übungen der Reihe nach. Die Karte nach dem Lösen zeigt dort nur einen Satz («Das Licht ist angekommen.»), weder
Zeit noch Drehungen; nach der 4. «Das Dorf leuchtet» mit «In den Bergwald». Der Knopf «Dorf überspringen»
beendet das Kapitel jederzeit (nicht Esc: Das öffnet im Dorf wie in jedem Level das Menü). Gespielt oder übersprungen,
folgt die Übergabe an den Bergwald. Es ist ein Kapitel, aber keine der sechs Welten:
ohne Nummer, sein Einstieg ohne Träger, und die Übungen zählen nicht zu den 60 Leveln des Grads (im Menü steht der Grad
dort auf «Dorf · 0 / 60»). Menü und Übersicht sind auch im Dorf erreichbar und behalten die laufende Übung und ihren
Schritt. Das Dorf merkt sich keinen Platz (Entscheid des Nutzers, 14.11.2026): Wer es startet, auch nach dem Neuladen
mitten im Dorf, beginnt bei Übung 1. Die Übersicht zeigt das Dorf, sobald «Mit Noa üben» gewählt ist, gelöste Übungen
bleiben dort gelöst (auch nach dem Neuladen), und wer dort die nächste offene wählt, spielt ab ihr weiter; nach dem
Überspringen sind alle Übungen frei, und eine Übung aus der Übersicht führt nach der 4. zurück in die Übersicht.
Hintergrund ist Noas Dorf bei Nacht (Skybox `village`, `STORY_DORF.sky`); an seinem Himmel steht der Kleine Wagen wie
im Prolog, alle sechs Sterne schlafend. Im Code `STORY_DORF` (Texte, Himmel), `story.inDorf` und `story.uebung` (die
laufende Übung), im Stand `prisma.noa.<grad>.dorf` nur das Ende (`ende`: null, solange es läuft, sonst gespielt oder
übersprungen), nur nach «Mit Noa üben»; ein altes Feld `platz` zählt nicht, ein beendetes Dorf bleibt beendet.
_Vermeiden_: Tutorial (für das Kapitel; Tutorial heissen die 4 Level selbst, in den Werkzeugen und ausserhalb der
Geschichte), Welt (für das Dorf)

**Übergabe**:
Der Weg vom Dorf in den Bergwald mit einem einzigen Tipp: Die Glühwürmchen, die seit der ersten gelösten Übung auf den
Kräutern am Rand des Hochbeets sitzen, heben ab, sammeln sich über den Kristallen und tragen das Licht in den Himmel, unter
dem Satz zum Ende («Jetzt hat Noa den Dreh raus. Die Glühwürmchen nehmen das Licht mit.», nach «Dorf überspringen» nur
der zweite; wartet nicht auf Tippen). Er kommt, wenn der Blick über Dach und Berge gestiegen ist, und wechselt von selbst
in den Untertitel des Bergwalds; erst dort hält das Licht an, und mit dem Tipp fällt es aufs Brett. In den ersten zwei
Leveln des Bergwalds steht danach je ein Satz im Band, bis zur ersten Drehung. Im Code `story.uebergabe`,
`STORY_UEBERGABE`, `src/wuermchen.js`, `fuehrung.waldhilfe`.
_Vermeiden_: Reise (die führt von Welt zu Welt), Abschied

**Führung**:
Wie eine Übung im Dorf den Spieler durch ihre Schritte leitet (Richtung «Vorzeigen», neu gestaltet mit PLAN 1a.3
«Tutorial neu»): Der Satz des Schritts steht im Band unten, die Szene ist leicht abgedunkelt, ein Lichtkegel liegt auf
dem Element des Schritts, und wohin das Licht soll, bleibt hell (siehe Ziel des Schritts). Bei einer Handlung zeigt eine
gezeichnete Zeigehand die Geste sofort vor und nach 5 s ohne Fortschritt wieder. Sie ist strikt (siehe Sperre). Ein
geschaffter Schritt bekommt eine Rückmeldung: Sein Punkt im Band füllt sich, ein leiser Ton (nur bei Ton an); nach etwa
0,6 s blendet der nächste weich ein. Fehlversuche bleiben ohne Tadel. Gelöst wird nie von selbst, der letzte Schritt
führt zur Lösung; wird die Übung früher gelöst, gilt das sofort, und nichts bleibt stehen. Sie läuft jedes Mal ganz, nur
im Dorf; Neustart beginnt beim ersten Schritt der Übung, Neuladen das Dorf bei Übung 1 (siehe Im Dorf), Menü und
Übersicht behalten Übung und Schritt. Ohne Speicherstand. Ein geschaffter Schritt funkelt nicht (Wunsch des Nutzers nach
dem Poco-Test, 14.11.2026). Im Code `fuehrung` (Band, Lichtkegel, Hand, Sperre), die Daten `schritte` und `nebenbei` je
Übung.
_Vermeiden_: Tutorial (für die Führung), Hilfe

**Band**:
Das feste Band der Führung am unteren Rand, immer an derselben Stelle: der Satz des Schritts, ein Punkt je Schritt der
Übung (● ○ ○: geschafft, der laufende mit Ring) und bei einer Erklärung der Knopf «Weiter»; darüber klein der
Hinweis nebenbei. Es lässt die Knöpfe frei (über ihrer Reihe unten, auf dem Handy quer links von ihnen) und geht mit
der Kopfzeile aus und ein; ist die Übung gelöst, steht an seinem Platz die Karte. Im Code `#band`,
`fuehrung.zeichneBand`.
_Vermeiden_: Leiste, Untertitel, Sprechblase

**Lichtkegel**:
Die weiche, helle Stelle im Abdunkeln der Szene auf dem Element eines Schritts (bei mehreren auf jedem); ein neuer
wächst kurz auf. Er ersetzt den gestrichelten Umriss aus 1a.1, das Abdunkeln zeigt zugleich, dass der Rest gesperrt
ist. Im Code `fuehrung.kegel`, `FUEHRUNG.kegel`.
_Vermeiden_: Umriss, Spotlight, Markierung (für den Kegel selbst)

**Ziel des Schritts**:
Das Element (oder mehrere), wohin das Licht nach dem Satz soll: Das Abdunkeln spart seinen Umriss aus, es bleibt so hell
wie ohne Führung, ohne Lichtkegel, und ist gesperrt wie der Rest. In den Daten `ziel` (nur fürs Bild, ohne Wirkung auf
Sperre und Weiterschalten), im Code `fuehrung.zeigeZiele`, der Umriss in `src/umriss.js`.
_Vermeiden_: Ziel (allein: das ist der Kristall, der leuchten soll)

**Sperre**:
Die strikte Führung: Bei einem Handlungsschritt reagiert nur das markierte Element (beim Antippen gewinnt es auch gegen
ein drehbares daneben), jedes andere weigert sich, auch drehbare (Wackeln, nur bei festen Steinen mit Rot, kein Schlag,
kein Zug, keine Drehung). Dabei gibt das Abdunkeln den Stein kurz frei, die Hand zeigt sofort wieder vor,
und der Lichtkegel des richtigen pulst einmal. Dreht im Schritt nur langes Drücken, dreht ein Tipp nicht: Die Hand zeigt
stattdessen die Geste, und ab dem dritten Tipp bleibt sie stehen. Während der Spieler drückt, geht die Hand. Bei einer
Erklärung ist das ganze Brett gesperrt, bis «Weiter» getippt wird; ein Tipp aufs Brett lässt den Knopf aufleuchten, und
das Rezept des Kristalls, das zu seinem Satz offen steht, bleibt offen. Frei bleiben immer Kamera, Knöpfe, Menü,
Übersicht, Ton, Neustart und «Dorf überspringen»; ausserhalb der Führung ist nichts gesperrt. Im Code `schrittErlaubt`,
`fuehrung.darf` und `fuehrung.vorrang`.
_Vermeiden_: Blockade, Lock

**Schritt**:
Ein Teil der Führung: ein oder zwei kurze Sätze im Du, höchstens 18 Wörter (Platzhalter je Gerät wie «Tippe» /
«Klicke»), und das, was ihn weiterschaltet: ein Element antippen (ein festes weigert sich dabei), ein Element drehen
(auch nur zurück), der Strahl trifft ein Element (auch eines, für das ein anderes, markiertes Element zu drehen ist,
und auch nur mit einer bestimmten Farbe, etwa Gelb am Kristall in «Mischung»), oder bei einer Erklärung der Knopf «Weiter» im
Band. Höchstens vier je Übung; der letzte ist eine Handlung und endet erst mit dem Lösen. Im Code `schritte`
(`SCHRITTE_MAX`, `SCHRITT_WEITER`, `schrittErfuellt`).
_Vermeiden_: Stufe, Hinweis (für einen Schritt)

**Hinweis nebenbei**:
Ein leiser Zusatz über dem Band zur Kamera, nur in der zweiten Übung und dort ab dem zweiten Schritt: Er wartet auf
nichts, zählt nicht zu den Punkten und geht mit der ersten Kamerageste oder spätestens mit dem Lösen; wer die Ansicht
einmal gedreht hat, sieht ihn im selben Dorf nicht wieder. Im Code `NEBENBEI`.

**Angebot**:
Die Frage nach dem Prolog, auf der Bühne: «Bevor es in den Wald geht, übt Noa hinter dem Haus. Kommst du mit?» mit
«Mit Noa üben» (das Kapitel «Im Dorf»; der Hauptknopf, zuunterst, mit dem Fokus) und darüber leise «Gleich in den Wald»
(Einstieg in den Bergwald). Kommt einmal je Grad, auch nach dem Überspringen des Prologs, und nur, solange der Bergwald
nicht gesehen ist. Die Wahl gilt sofort (gesehen: `angebot`); Neuladen vor der Wahl bringt nur das Angebot wieder, ohne
den Prolog. Es hat kein eigenes Überspringen: «Gleich in den Wald» ist es. Im Code `story.offer`, Texte in
`STORY_DORF.angebot`.

**Einstieg ins Dorf**:
Das Licht kommt nach «Mit Noa üben» ins Dorf: ein Untertitel «Im Dorf · Erstes Licht» (Noa übt hinter dem Haus mit der
Taschenlampe) in der Mitte wie bei der Ankunft in einer Welt, die Leiste darunter mit allen Zeichen blass; der
Lichtpunkt fällt ohne Träger aufs Brett, und die erste Übung wächst. Danach ist der Moment `dorf`
gesehen; er kommt je Grad nur einmal. Überspringbar wie der Einstieg in eine Welt (Esc). Abgrenzung: kein Einstieg in
eine Welt, das Dorf ist keine.

**Überspringen**:
Eine Zwischenszene abkürzen, ohne Schnitt: den Prolog (sein Knopf auf der Bühne oder Esc; danach kommt das Angebot),
einen Einstieg in eine Welt oder ins Dorf (nur Esc bzw. die Zurück-Taste von Android; das Licht landet weich auf dem
Brett) und das Kapitel «Im Dorf» (nur der Knopf «Dorf überspringen»). Im Einstieg gibt es keinen Knopf dafür
(Entscheid des Nutzers): Tippen genügt dort, das Licht wartet ohnehin nur aufs Tippen. Reisen und Finale laufen immer
ganz (Entscheid des Nutzers), sie lassen sich nur durch Tippen beschleunigen. Ein Level lässt sich nie überspringen
(ADR 0005).
_Vermeiden_: Überspringen für Level (gibt es nicht), Abbrechen

**Einstieg in eine Welt**:
Das Licht kommt zum ersten Mal je Grad in einer Welt an, ohne Reise davor (nach dem Prolog oder «Im Dorf», beim
Fortsetzen): Ein Träger bringt es am schlafenden Stern dieser Welt vorbei, der kurz aufzuckt, ein Untertitel nennt die
Welt (derselbe wie auf der Reise dorthin), und mit dem Tippen geht er, und es fällt aufs Brett (siehe Landung). Kommt je Grad nur einmal und lässt sich mit Esc
überspringen (ohne Knopf, siehe Überspringen); das Licht landet dann ohne Schnitt auf dem Brett. «Im Dorf» hat einen
eigenen Einstieg, ohne Träger und ohne Stern. Abgrenzung: Die Reise lässt sich nicht überspringen. Ein Einstieg im
Level ist ein kurzer Strang, den ein anderer Strahl an einem seiner Spiegel trifft (siehe Füllteil).

**Reise**:
Der Übergang von einer Welt in die nächste: Die Strahlen der Ziele steigen zum Stern dieser Welt auf, er erwacht; ein
Träger nimmt das Licht und fliegt am nächsten, noch schlafenden Stern vorbei, der kurz aufzuckt, hinab in die nächste
Welt. Der Kleine Wagen bleibt dabei stehen, nur die Welt darunter blendet über. Der Untertitel in der Mitte nennt
Kapitel und Welt und erzählt, welcher Stern erwacht ist und wohin er weist, das Licht steht darüber; die Leiste am
unteren Rand zeigt den Wagen mit den Zeichen der Welten, der eben geweckte Stern blitzt darin auf. Hinter der Schrift liegt
der Schleier; mit dem Tippen gehen beide, und das Licht fällt (siehe Landung). Sie läuft immer
ganz und lässt sich nicht überspringen (Entscheid des Nutzers), nur durch Tippen beschleunigen. Beim Wiederholen gibt
es keine; dann blendet nur der Hintergrund. Nach den Sternen kommt statt einer Reise das Finale. Im Code
`story.travel`.
_Vermeiden_: Reise für den Durchgang (die 60 Level eines Grads in ihrer Reihenfolge) und für den Einstieg in eine Welt

**Schleier** (der Ankunft):
Das gleichmässige leichte Abdunkeln des ganzen Bilds hinter dem Untertitel einer Ankunft, damit die Schrift vor jedem
Himmel zu lesen ist. Er kommt und geht mit ihm. Über hellem Himmel (Meer, Wüste) reicht er allein nicht: Dort ist die Schrift
kräftiger und ihr Schatten dichter. Im Stil `#story.mitte`, `.caption.hell`. Abgrenzung: Der Schleier der Kopfzeile ist ein
Verlauf am oberen Rand.

**Landung**:
Der Schluss von Reise und Einstieg: Das Licht fällt bis aufs Brett, aus dessen Mitte ein kühler Lichtkreis läuft, dazu
klingt leise der Stern der Welt (im Dorf keiner), und das Level wächst aus der Mitte heraus. Mit «weniger Bewegung» ohne
Kreis und Ton. Im Code `story.fall`, `LANDUNG`, `story.aufgluehen`.

**Träger**:
Was das Licht vom eben geweckten Stern in die nächste Welt trägt, je Welt eines: Glühwürmchen, Gischt, Sand, Glut,
Komet; die Sterne haben keinen, nach ihnen kommt das Finale. Beim Einstieg in eine Welt bringt es der Träger der Welt
davor, in den Bergwald die Glühwürmchen des Prologs.

**Kopfzeile**:
Was in einem Level oben steht, vor einem dunklen Schleier: klein der Kicker, darunter der Titel des Levels, dann die
Ziele und der Grad. Auf dem Handy quer stehen Kicker und Titel in einer Zeile. Im Code `#hud`, `ui.hudTexte`.
_Vermeiden_: HUD, Titelleiste

**Kicker**:
Die kleine Zeile über einem Titel oder Satz, die sagt, wo man ist: in der Kopfzeile die Welt («Das Meer»), im Dorf
«Im Dorf · Übung 2 von 4», bei einer Ankunft «Kapitel 2 · Das Meer», im Angebot «Im Dorf».
_Vermeiden_: Unterzeile (die steht unter dem Titel), Überschrift

**Raute** (der Ziele):
Das Zeichen für einen Kristall in der Kopfzeile, so viele, wie das Level hat: voll, wenn einer in seiner Farbe leuchtet.
Sie füllen sich von links und gehören keinem bestimmten Kristall; ohne Lichtfarbe. Vorgelesen wird «Ziele 1 / 3». Im
Code `#hud-rauten`, `ui.rautenZeigen`.
_Vermeiden_: Punkt (das sind die des Grads und des Bands)

**Kapsel**:
Die vier runden Knöpfe im Spiel (Neustart, Ton, Übersicht, Menü) auf einem gemeinsamen Grund aus Glas unten rechts, auf
dem Handy quer rechts in der Mitte. Im Code `#controls`.
_Vermeiden_: Leiste, Werkzeugleiste

**Karte** (nach dem Lösen):
Was nach dem Lösungsmoment am Platz des Bands steht, aus Glas: «Gelöst», die Drehungen und klein die Zeit, eine neue
Bestmarke und «Weiter». Nach dem letzten Level einer Welt trägt sie statt «Gelöst» (das wird dort nur vorgelesen) ihren
Satz («Der Wald leuchtet») unter dem Kleinen Wagen als Sternbild, in dem ihr Stern eben erwacht ist, und vor einer
besseren Zahl steht ein kleiner Stern statt der Zeile der Bestmarke; im Dorf nur ein Satz. Auf dem Handy quer eine Zeile
oben anstelle der Kopfzeile, ohne Glas, Zahlen und Wagen. Im Code `#solved`, `ui.showSolved`, ihr Text
`story.solvedText`.
_Vermeiden_: Dialog, Meldung, Feld (für die ganze Karte)

**Übersicht**:
Die Level eines Grads als Himmel mit seinem Kleinen Wagen: um den Stern jeder Welt ihre 10 Level als kleine Sterne
(gelöst hell, das nächste ungelöste mit Ring, spätere blass), dazu «Im Dorf» als eigener Haufen, sobald es gespielt
wurde. Ein gewählter Haufen zeigt seine Level daneben (auf dem Handy hoch darunter) als Liste, eine Welt zur Zeit:
gelöste wieder spielbar (Wiederholen), das nächste ungelöste offen, spätere gesperrt, je gelöstes Level die
Bestwerte (im Dorf ein Haken, dort wird nicht gezählt). Aus dem Spiel (Knopf «Übersicht», Taste L) wartet das Level
darunter wie beim Menü; aus dem Menü öffnet sie der Knopf «Übersicht» eines geschafften Grads.
Abgrenzung: Das Menü zeigt die vier Grade mit ihrem Stand, die Übersicht die Level eines Grads.
_Vermeiden_: Levelauswahl (abgelöst, siehe unten)

**Wiederholen**:
Ein gelöstes Level aus der Übersicht noch einmal spielen. Es kommt ohne Einstieg, Reise und Finale, also ohne
Erwachen; der Kleine Wagen zeigt den Stand des Durchgangs. «Weiter» führt zum nächsten Level, über eine Weltgrenze
blendet nur der Hintergrund. Erst beim nächsten ungelösten Level gilt wieder der normale Ablauf mit Reise und Finale.
Der Platz im Durchgang bleibt; in einem geschafften Grad führt das letzte Level zurück in die Übersicht, ebenso die 4.
Übung im Dorf. Im Code `story.replay`.
_Vermeiden_: Neu starten (setzt das Level auf dem Brett zurück), Von vorn (löscht den Stand eines Grads)

**Bestwerte**:
Je Level die Bestzeit (in ganzen Sekunden) und die wenigsten Drehungen, je für sich über alle Lösungen, auch beim
Wiederholen. Die Übersicht zeigt sie bei gelösten Leveln, je Welt die Summe der Bestzeiten und bei einem geschafften
Grad die ganze Summe; verbessert eine Lösung einen schon vorhandenen Wert, meldet es die Karte «Gelöst» («Neue
Bestzeit», «Weniger Drehungen»). Sie liegen je Grad getrennt vom Stand (`prisma.noa.<grad>.bestwerte`) und überleben
«Von vorn» (Entscheid des Nutzers).
_Vermeiden_: Rekord, Highscore, Statistik

**Speicherschicht**:
Der einzige Weg des Spiels zum Spielstand (Stand je Grad, Bestwerte, zuletzt gespielter Grad, Ton aus): lesen,
schreiben und löschen je Schlüssel, Werte als Text. Welche Umsetzung dahinter steckt, wählt die Plattform beim Start;
heute überall `localStorage`, später etwa eine Datei für Steam Cloud. Scheitert sie, läuft das Spiel ohne Stand weiter.
Schlüssel und Format des Spielstands bleiben dabei gleich (Umbau für die Stores, Ticket 05). Im Code `src/speicher.ts`,
Schlüssel und Format in `src/spielstand.js`.
_Vermeiden_: Datenbank, Cloud-Speicher (für die Schicht selbst), Savegame

**Übersetzungsschicht**:
Der einzige Weg zu einem Text, den der Spieler sieht: Der Code nennt einen Schlüssel, `t('schluessel', { werte })`
holt den Text aus der Datei der Sprache (`src/texte/de.json`, je Sprache eine Datei). Fehlt dort ein Schlüssel, gilt
der deutsche Text. Werte stehen als Platzhalter im Text («Übung {n} / {N}»), die Befehlsform je Gerät ebenso («{Tippe}»
ist am Handy «Tippe», mit der Maus «Klicke»). Auch die Titel der Level (unter ihrem Namen) und die Sätze der Führung
stehen dort; die Leveldaten nennen nur Schlüssel. Die Sprache ist beim ersten Start die des Geräts, danach die im Menü
gewählte (Speicherschicht, `prisma.sprache`): Deutsch bei einem deutschen Gerät, sonst Englisch
(`src/texte/en.json`, seit Ticket 08). Ein Wechsel im Menü lädt nicht neu (Sprachwahl, Ticket 01): Das laufende Spiel
zeigt gleich jeden Text in der neuen Sprache, auch was gerade verborgen ist, und bleibt, wo es ist. Umbau für die
Stores, Tickets 07 und 08; im Code `src/texte/`.
_Vermeiden_: i18n, Lokalisierung (für die Schicht selbst), Sprachpaket

**Testschnittstelle**:
`window.__prismaDebug`, nur über die Konsole: Werkzeuge, Proben und die Bilder der KI-Tester steuern das Spiel damit.
Sie bietet keinen Weg, ein Level zu überspringen; auch Taste N und `?signal` gibt es nicht mehr (ADR 0005).

## Level der Geschichte

**Wahl**:
Welche 60 Level ein Grad bekommt und in welcher Reihenfolge, nachbaubar gerechnet (`tools/geschichte.mjs wahl`,
`tools/geschichte/wahl.json`): kein abgelehntes Level, Vielfalt vor Bewertung, die Schwierigkeit steigt über die
Welten und innerhalb einer Welt.
_Vermeiden_: Levelliste (das sind die Regeln der Reihe)

**Bewertung**:
Die Rangfolge der Level für die Wahl: zuerst das Gefühl im Mittel der Urteile beider KI-Tester, dann der Anteil der
Urteile mit Aha-Moment, dann der Spielwert. Ohne Urteil wird sie aus dem Spielwert geschätzt. Abgrenzung: weder die
Schwierigkeit noch der Spielwert allein.

**Haupt-Kernidee**:
Unter den nötigen Kernideen eines Levels die, die dem Schliessen am meisten abverlangt, nach fester Rangfolge (Falle,
Abschalten, Farben abzählen, Sammelstelle, Lockvogel, Mischziel aus zwei Quellen). Ohne nötige Kernidee hat ein Level
keine. Nach ihr zählt die Vielfalt. (Hier und nicht unter «Was Spass macht»: Diesen Abschnitt lesen die KI-Tester, und
jede Änderung dort verlangt eine neue Version ihres Ablaufs, siehe `tools/ki-tester/protocol.mjs`.)

**Vielfalt**:
Die Regel der Wahl, die vor der Bewertung gilt: dieselbe Haupt-Kernidee höchstens zweimal je 10 aufeinanderfolgende
Level eines Grads, auch über die Grenzen der Welten, und keine zwei Level einander zu ähnlich.

**Name**:
Der stabile Schlüssel eines Levels (`name`), eindeutig über Spiel und Vorrat und nach dem Entfernen nie wieder
vergeben. Werkzeuge, Protokoll der KI-Tester, Golden-Test, Eichung und Stand erkennen ein Level daran.
_Vermeiden_: Name für das, was der Spieler in der Geschichte liest (das ist der Titel)

**Titel**:
Der Anzeigename eines Levels der Geschichte (`titel`): ein oder zwei Wörter, die zu seiner Welt passen, eindeutig über
alle Titel und Namen. Das Spiel zeigt den Titel, sonst den Namen; die Übungen im Dorf haben ihren Namen als Titel. Ein
Titel gehört zum Platz in der Welt: Ersetzt ein Level ein anderes, behält der Platz seinen Titel; ein Level im Vorrat
hat keinen. Seit Ticket 07 des Umbaus steht er in der Übersetzungsschicht (Bereich `titel` je Sprache), nicht mehr in
den Leveldaten.

**Vorrat**:
Die Level, die nicht im Spiel stehen, aber jederzeit zurückkommen können: die nicht gewählten flachen Level und alle
Würfel-Level. Sie behalten Leveldaten und Herkunft, ihre Urteile bleiben gültig. Versioniert unter `tools/vorrat/`,
ablegen und zurückholen mit `tools/vorrat.mjs`; wer alle Level braucht, liest Spiel und Vorrat zusammen über den Lader
(`tools/lader.mjs`). Abgrenzung: Ein entferntes Level ist endgültig weg, sein Name gesperrt (`entfernteNamen`); seine
Leveldaten stehen nur noch als feste Kopie für die Eichung.
_Vermeiden_: Archiv, entfernt, gelöscht (für Level im Vorrat)

## Beurteilung von Leveln

**Schwierigkeit**:
Wie viel Denkarbeit ein Level einem Spieler abverlangt. Bestimmt die Reihenfolge der Level.
_Vermeiden_: Wertung, Bewertung, Score

**Spielwert**:
Wie viel Spass ein Level macht, unabhängig von seiner Schwierigkeit. Entscheidet, ob ein Level ins Spiel kommt.
_Vermeiden_: Qualität, Bewertung, Wertung

**Schwierigkeitsgrad**:
Leicht, mittel, schwer oder sehr schwer; folgt über feste Schwellen aus der Schwierigkeit und sinkt entlang der
Reihenfolge nie. Jedes Level ausser dem Tutorial hat einen. Kurz: Grad.
_Vermeiden_: Stufe, Markierung

**KI-Tester**:
Ein KI-Agent, der Level aus Spielersicht beurteilt, wo der Code wenig weiss (Aha-Moment, Lesbarkeit, Gefühl). Er
darf ein Level ablehnen oder um wenige Plätze verschieben; sonst entscheidet der Code.
_Vermeiden_: Tester (ohne Zusatz klingt es nach Menschen)

## Was Spass macht

**Kernidee**:
Die Einsicht, um die ein Level gebaut ist. Ein Level ab „mittel“ hat mindestens eine.
_Vermeiden_: Muster, Grundmuster (das ist die Anordnung auf dem Feld)

**Aha-Moment**:
Der Moment, in dem der Spieler die Kernidee findet und das Level damit knackt.

**Schliessen**:
Lösen durch Folgern, Schritt für Schritt, ohne blind zu drehen.

**Farblogik**:
Mischen, Filtern oder Zerlegen von Farben ist für die Lösung nötig.

**Zusammenspiel**:
Strahlen kreuzen sich, ein Element wird mehrfach getroffen oder von mehreren Quellen genutzt.

## Kernideen

**Mischziel aus zwei Quellen**:
Ein Ziel, dessen Farbe nur entsteht, wenn sich Strahlen aus zwei verschiedenen Quellen darauf treffen.

**Abschalten**:
Ein Ziel bekommt Licht in der Farbe des Ziels und leuchtet schon, doch die Lösung verlangt, dieses Licht wegzunehmen.
Abgrenzung: Die Falle bringt dasselbe Licht auf einem anderen Weg ans Ziel, das Abschalten nimmt es dem Ziel weg.

**Farben abzählen**:
Aus den Zielfarben folgern, welche Grundfarbe von welcher Quelle wohin muss.

**Sammelstelle**:
Ein Prisma, das Licht aus mehreren Richtungen sammelt und neu verteilt.

**Falle**:
Eine naheliegende Stellung eines Prismas oder Spiegels, die in die Irre führt.
Abgrenzung: Die Falle bringt dasselbe Licht auf einem anderen Weg ans Ziel, das Abschalten nimmt es dem Ziel weg.

**Lockvogel**:
Ein festes Teil abseits der Lösung, das beim Probieren Licht bekommt.

## Was Spass verdirbt

Jeder dieser Punkte schliesst ein Level aus dem Spiel aus.

**Probieren**:
Lösen durch Drehen, bis es passt, weil es viele Fast-Lösungen gibt und Folgern nicht weiterhilft.

**Füllteil**:
Ein kurzer Strang (eine Quelle, höchstens drei Spiegel, eigenes Ziel), dessen Stellungen für keinen anderen Strahl
eine Rolle spielen. Gilt erst ab „mittel“; ein leichtes Level darf aus solchen Strängen bestehen.
_Vermeiden_: Füllteil für einen kurzen Strang, den ein anderer Strahl an einem seiner Spiegel trifft (das ist ein
Einstieg)

**Scheinmischung**:
Eine Mischung, die nichts bewirkt: Ein Kombinator gibt einen seiner Eingänge unverändert weiter, eine Mischung läuft
in ein Prisma, das genau ihre Eingänge wieder trennt, oder in einen Filter, der nur einen Eingang durchlässt. Sieht
nach Farblogik aus, ist aber keine. Gilt in allen Schwierigkeitsgraden.

**Zerfall**:
Das Level besteht aus unabhängigen Teilrätseln, die sich einzeln lösen lassen. Ein gemeinsames Mischziel verbindet
zwei Teile. Gilt erst ab „mittel“.

**Knäuel**:
So viele Elemente so dicht beieinander, dass das Feld unübersichtlich wird.

## Abgelöst

Begriffe aus älteren Specs, Tickets und Kommentaren, die den Ablauf des Spiels nicht mehr beschreiben.

**Später Fingerzeig**:
In der Führung aus PLAN 1a.1 zeigte sie nach 15 s ohne Fortschritt noch einmal: Der gestrichelte Umriss lief
schneller, die Hand zeigte die Geste wieder, «Weiter» stupste; nach den Schritten galt das dem nächsten Element
ausserhalb der Lösung. Im Code war das `FUEHRUNG.fingerzeig` und `fingerzeigZiel`.
_Abgelöst_ mit PLAN 1a.3 «Tutorial neu»: Die Hand zeigt sofort, die Sperre lässt nur das Markierte reagieren, der
Lichtkegel ersetzt den Umriss.

**Umriss** (der Führung):
In PLAN 1a.1 markierte ein gestrichelter Umriss, zuletzt ein Ring in der Szene, das Element des Schritts; der Satz
stand oben in der Kopfzeile, «Weiter» daneben.
_Abgelöst_ mit PLAN 1a.3 «Tutorial neu» durch Lichtkegel und Abdunkeln; der Satz steht im Band.

**Die neun Übungen**:
Bis PLAN 1a.3 hatte das Dorf 9 Übungen: Erstes Licht, Umweg, Sperre, Brechung, Schatten, Farbenlehre, Farbiges Licht,
Treffpunkt, Mischung, je höchstens drei Schritte. Die Übung «Sperre» (Blöcke) hat nichts mit der Sperre der Führung
zu tun.
_Abgelöst_ mit PLAN 1a.3 «Tutorial neu»: 4 Übungen auf neuen Brettern. Brechung, Farbenlehre und Mischung heissen wie
früher, ihre alten Bestwerte gelten aber für die alten Bretter. «Spiegel längs zum Strahl» und «Prisma von der
falschen Seite» werden nicht mehr gelehrt.

**Platz im Dorf**:
Bis PLAN 1a.3 merkte sich der Stand die laufende Übung (`prisma.noa.<grad>.dorf.platz`), Neuladen setzte dort fort.
_Abgelöst_: Das Dorf merkt sich keinen Platz, jeder Start beginnt bei Übung 1; ein altes `platz` zählt nicht.

**Funkeln** (Rückmeldung je Schritt):
Die Spec von PLAN 1a.3 sah ein kurzes Funkeln am Element vor, wenn ein Schritt geschafft ist.
_Abgelöst_ nach dem Poco-Test des Nutzers (14.11.2026): Rückmeldung sind nur der Punkt im Band und der leise Ton.

**Reihe** (500er-Reihe):
Bis zum 29.10.2026 der Ablauf des Spiels: das Tutorial und alle flachen Level in einer festen Folge nach
Schwierigkeit, zuletzt 500, daneben die Würfel-Level in einer eigenen Folge.
_Abgelöst_ als Ablauf durch die Geschichte (ADR 0005). Weiter die Folge aller flachen Level aus Spiel und Vorrat:
Referenz der KI-Tester, Platz im Vorrat und Ort, an dem neue Level ihren Grad bekommen (`ordne-level.mjs`,
Levelliste). Austausch, Seiten und der Bedarf je Gruppe sind weg (Ticket 08).

**Levelauswahl**:
Die Wahl eines Levels der Reihe, nach Fläche und Würfel getrennt, in Seiten zu 10.
_Abgelöst_ durch die Übersicht (ADR 0005).

**Hintergrund wählen**:
Der Spieler schaltete die Skybox selbst um (Knopf, Taste H).
_Abgelöst_: Die Welt bestimmt den Hintergrund (ADR 0005).

**Platzhalter** (Level der Geschichte):
Bis zum 30.10.2026 ein Level in «sehr schwer», das nur vorläufig in der Geschichte stand, weil dort die Vielfalt mit den
vorhandenen Leveln nicht aufging.
_Abgelöst_ mit Ticket 09: Besser bewertete, beurteilte Level ersetzen alle 23, die Vielfalt geht ganz auf; die
ersetzten liegen im Vorrat (ADR 0005). Im Code der Skyboxen heissen weiterhin die Farben Platzhalter, die stehen,
solange ein Bild lädt.
