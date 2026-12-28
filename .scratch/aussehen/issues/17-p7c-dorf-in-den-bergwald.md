# 17: P7c Vom Dorf in den Bergwald, mit Nachlese im Dorf

**Status:** ready-for-agent
**Blocked by:** 15 (Nahtstellen), 16 (P9a: `fuehrung.js` und der Block der Hand in `oberflaeche.css`)
**Blocks:** 22 (P8, zuletzt)

Rahmen, Schalter, Dateibesitz, Regeln und Lieferung stehen in `15-welle-3-nahtstellen.md`; hier steht nur, was für
dieses Paket dazukommt. Konzept: `spec.md`, «P7c» und Zuschnitt vom 28.12. (Zeile 2). Kurzname: `p7c`.

## Ziel

Die Übergabe des Lichts an die Glühwürmchen ist zu sehen und kostet einen Tipp statt zwei; der Bergwald beginnt
nicht stumm; die kleinen Stolperer der Führung im Dorf sind weg.

## Befunde

| Quelle (Gutachten vom 28.12., `gutachten/nacharbeit-2/`) | Befund | Punkt |
|---|---|---|
| spielfluss Z6, animation Neu 8 | Dorf → Bergwald: 15,54 s und zwei Tipps (27,18 und 34,66 s); 23,4–28,4 s nur der Satz vor fast leerem Himmel, 28,0–28,45 s gar nichts (`boegen/eng-abschied-dorf.jpg`). Die Spec nannte 14,8 s; es gilt die neue Messung. | 1 |
| spielfluss Z5 | Der sitzende Schwarm fehlt | 2 |
| spielfluss «Bleibt» 4, Entscheid 10 | Der Bergwald beginnt ohne ein Wort; die Sätze sind am 23.12. gewählt | 3 |
| steuerung U-G2, Zuschnitt | Wer das Dorf überspringt, lernt Tippen und langes Drücken nirgends | 4 |
| oberflaeche «Offen», Vorschlag 5 | Neben «Weiter» bleiben dem Satz rund 230 pt, «nicht.» steht allein auf der dritten Zeile (`dorf-uebung-3-schritt-1.jpg`) | 5 |
| spielfluss Neu 2 | Rezept in Übung 4, Schritt 2: geht nach 4,0 s zu (3,19–7,20 s) oder mit dem ersten Tipp (7,79 s) | 6 |
| animation Vorschlag 4 | Der Satz wechselt, während der feste Spiegel noch wackelt | 7 |
| animation Neu 1 | Die tippende Hand steht in einem Bild voll da (4,40 → 4,42 s; 20,50 → 20,51 s), die drückende kommt in 0,17 s | F1 |
| animation «Abschied» 2 | «TIPPEN» verschwindet hart zwischen zwei Bildern (27,38 → 27,41 s) | F2 |
| spielfluss Neu 6 | «Dorf überspringen» steht noch auf der letzten Karte des Dorfs | F3 |
| `STAND.md`, vorgemerkt | Die Hand steigt nach Menü oder Übersicht mitten in der Schleife ein; beim Warten auf den Wald stehen zwei Polarsterne am Himmel (1,4–2,3 s, am Handy bis 8 s) | F4, F5 |

## Was der Code heute macht (Stand b360dfc)

- `story.dorfEnde(art)` (`src/seite/geschichte/geschichte.js:906`): Karte, Kopfzeile, Knöpfe weg; `gazeTo(1, 1.8)`;
  nach 0,6 s der Untertitel mit `STORY_DORF.ende` und «Tippen» (unten, ohne `.mitte`); `sinkTo`; `skyOf` lädt den
  Wald; `untilTap()` (**Tipp 1**); dann `enter()` (`:1698`): Träger `glow` (56 Punkte, `STORY_CARRIERS`,
  `makeCarrier` `:2300`) fliegt 3,4 s von der Seite (`STORY_FLUG.einstieg`), Untertitel des Bergwalds, `anhalten()`
  (**Tipp 2**), `fall` 2,8 s.
- Glühwürmchen im Dorf gibt es nur in der Lichtwelle des Lösens: `brett.js:1255–1296` (420 Punkte, `BED.flies`),
  sichtbar, solange `uShockT < BED.fliesEnd` (4,4 s; `setFade`, `:1322`). `uBed.w` ist frei (heute 0).
- Das Band (`#band`, `oberflaeche.css:60–118`) zeichnet nur die Führung (`fuehrung.zeichneBand`, `fuehrung.js:404`),
  und nur, wenn `aktiv()`. Der Satz kommt `FUEHRUNG.satz` = 120 ms nach dem geschafften Schritt, Kegel und Hand nach
  `FUEHRUNG.wechsel` = 0,6 s.
- `rezept.js`: `REZEPT.dauer` 4 s; `halte(el)` hält es offen, heute nur im Schritt mit `rezept: true` (Übung 4,
  Schritt 3, `src/daten/level.js:124`).
- `story.skippable()` (`:1944`) fragt nicht, ob die letzte Übung gelöst ist: Auf der letzten Karte ist «Dorf
  überspringen» tippbar und schreibt `dorf.ende = 'uebersprungen'`, obwohl alle vier Übungen gelöst sind.

## Umfang

### Ohne Schalter (eindeutige Fehler)

- **F1 Anflug der tippenden Hand.** Gedacht sind 0,25 s für beide Formen (`oberflaeche.css:139–141`); warum er beim
  Tippen ausbleibt, hat niemand geklärt (auch ich beim Lesen nicht: `wechsleHand`, `fuehrung.js:490`, setzt für beide
  Formen dasselbe). **Zuerst messen:** Zeitspur je Bild über die ersten 0,4 s der Hand in Übung 1, Schritt 1 und 2
  (Deckkraft und `translate` von `.fz-hand > g`, `getAnimations({ subtree: true })` mit `currentTime`; Vorlage
  `uebergabe/werkzeug/nach-b-hand.mjs`). Verdacht: Die Animation läuft schon ab, bevor die Ebene sichtbar ist, oder
  `zeigeSofort` (`:327`) stellt sie um. **Gelungen, wenn** die Deckkraft beim Schrittwechsel über mindestens fünf
  Bilder (≥ 0,15 s) steigt, bei beiden Formen gleich. Nach einem falschen Tipp darf sie sofort stehen (Gutachten).
- **F2 «TIPPEN» beim Abschied** blendet in 150 ms aus statt in einem Bild: eigene Klasse am Untertitel in
  `dorfEnde` (Deckkraft 150 ms, dann wie heute `visibility: hidden`; der Platz bleibt). Die Regel
  `#story .caption.warte .tap` (`geschichte.css:67`) nicht ändern: Sie gilt auch im Finale und beim Anhalten.
  Entfällt, falls Punkt 1 gewählt wird; trotzdem bauen, solange alt Standard ist.
- **F3 «Dorf überspringen» auf der letzten Karte:** `skippable()` gibt `false`, sobald die letzte Übung gelöst ist
  (`flow.solved` und `uebung === TUTORIAL_COUNT − 1`). Test: Zustand nach der vierten Übung, `skip()` ändert nichts,
  `dorf.ende` wird mit «In den Bergwald» `'gespielt'`.
- **F4 Hand nach Menü und Übersicht:** Die Schleife des langen Drückens beginnt beim Wiederkommen (`showHud`) mit
  ihrem Anflug, wie beim ersten Zeigen (die Dorf-Probe prüft das schon für das erste Mal, Ticket 14).
- **F5 Zwei Polarsterne beim Warten auf den Wald** (`story.offer`, `:809`): Bevor das Ladezeichen über der Bühne
  einblendet (0,4 s nach Beginn des Wartens, `ladeZeichen.warte(true, true)`), gehen Polarstern und Wagen der Bühne
  aus (`scene.himmelWeg()`, `buehne.js:1487`, 150 ms). Die Glühwürmchen der Bühne bleiben, wenn sich das trennen
  lässt; sonst gehen sie mit. Nicht länger warten als heute.

### Hinter Schaltern

1. **`uebergabe`: ein Tipp vom Dorf in den Bergwald.** Ablauf ab dem Tipp auf «In den Bergwald» (t = 0):
   - 0–1,2 s: Der Träger `glow` startet schon hier. Seine Punkte fliegen von den Kräuterstreifen am Brettrand
     (`BED.herbs`; mit `wuermchen` von den Sitzplätzen) zum Schwerpunkt der Kristalle, 0,9 Einheiten über dem Brett;
     dort entsteht der Lichtpunkt (`flare`, scheinbar so gross wie im Einstieg: Grösse 5 bei Abstand 60). Kein Punkt
     springt (höchstens 0,3 Einheiten je Bild).
   - 0–1,8 s: `gazeTo(1, 1.8)` wie heute; der Lichtpunkt steigt auf demselben Verlauf mit und endet, wo ihn der
     Untertitel braucht (`lichtFuer`). Das Brett versinkt wie heute erst danach.
   - 0,6 s: Untertitel mit Kicker «Im Dorf» und dem **neuen Satz** (Wahl vom 23.12., `texte-welle-2-wahl.md`), **ohne
     «Tippen»**, in der Gestalt der Ankunft (`path: 0`, also `.mitte` mit Leiste, wie der Einstieg ins Dorf): de «Jetzt
     hat Noa den Dreh raus. Die Glühwürmchen nehmen das Licht mit.», en «Noa has the hang of it now. The fireflies
     take the light with them.». Neuer Schlüssel `geschichte.dorf.endeLicht`; der alte Satz bleibt, bis gewählt ist.
   - Der Satz steht voll lesbar mindestens **2,6 s** (1,4–4,0 s) und so lange, bis der Himmel des Bergwalds da ist;
     ein Tipp in dieser Zeit kürzt die Mindestzeit ab. Solange er steht, kein Ladezeichen; fehlt der Himmel danach
     noch, wie heute (`skyOf`, höchstens 8 s).
   - Dann wechselt er mit `present()` (350 ms aus, 350 ms ein) in den Untertitel des Bergwalds («Kapitel 1 ·
     Bergwald», `ch.travel`, Leiste mit Stern 1), der Stern zuckt (`zucke`), `anhalten()` wartet auf **den einen
     Tipp**, dann `fall` wie heute. `enter()` bekommt dafür in `wie` den stehenden Lichtpunkt und lässt den Flug von
     der Seite (3,4 s) aus; der Träger läuft durch.
   - «Dorf überspringen» nimmt denselben Weg; ohne gelöste Kristalle sammelt sich der Schwarm über der Brettmitte.
     Esc landet wie heute (`land`). Mit «weniger Bewegung» kein Flug: Lichtpunkt und Träger blenden mit dem Satz ein.
   - **Gelungen, wenn** im Film `uebung-4-hoch` vom Tipp auf «In den Bergwald» bis zum stehenden Brett höchstens
     11 s vergehen (das Skript tippt wie bisher 0,3 s nach der Aufforderung; heute 15,54 s), genau ein Tipp nötig ist
     und der Himmel nie länger als 0,1 s ohne Text und ohne Lichtpunkt steht.
   - **`uebergabe-ruhig`** (schliesst `uebergabe` ein und gewinnt): derselbe Ablauf, Mindestzeit **3,4 s** (zwölf
     Wörter bei 3,5 Wörtern je Sekunde, Mass des Gutachtens Spielfluss). Rechnerisch rund 10,5 s statt 9,7 s.
2. **`wuermchen`: zwölf Glühwürmchen bleiben sitzen.** Nach der Lichtwelle einer gelösten Übung bleiben zwölf der
   Punkte über den Kräuterstreifen hinten und an den Seiten (nicht vorn, dort liegt das Band; nicht über dem Feld),
   0,25–0,6 Einheiten hoch, und bleiben über die folgenden Übungen: immer zwölf, kein Zähler. Vor der ersten
   gelösten Übung keine. Helligkeit halb so hoch wie in der Welle (`vA` rund 0,45), Glimmen mit Periode 2,4–4 s,
   Drift höchstens 0,05 Einheiten je Sekunde: Das läuft in der Ruhe-Bildrate (Atmen der Ziele ist heute schon
   Ruhe, `leistung.js:468`). Weg: `uBed.w` als Stärke der Sitzenden, `flies.visible` auch bei `uBed.w > 0`; oder
   ein eigenes `Points` mit zwölf Punkten (billiger; Umsetzer entscheidet, Bildzeit belegen). Mit `?t=` stehen sie
   still. **Gelungen, wenn** man sie in Übung 2 bis 4 am Poco sieht, ohne dass sie mit Strahlen oder Kegel streiten,
   und `geschichte-probe --dorf --handy` beim Reviewer keinen neuen Fehler zeigt.
3. **`waldsatz`: je ein Satz in den ersten zwei Leveln des Bergwalds.** Nur Grad «Leicht», nur im Durchgang der
   Geschichte, nur solange das Level noch nicht gelöst war (nicht beim Wiederholen aus der Übersicht):
   Level 1 («Moospolster», Schlüssel `Wasserfarbe`) `fuehrung.wald.1` de «Jetzt bist du dran. Bring jede Farbe zu
   ihrem Kristall.», en «Your turn now. Bring each color to its crystal.»; Level 2 («Farnwedel», `Lichtblick`)
   `fuehrung.wald.2` de «Weisst du nicht mehr, was ein Kristall braucht? {Tippe} ihn an.», en «Forgot what a crystal
   needs? {Tippe} it.» (wörtlich aus `texte-welle-2-wahl.md`). Neuer Modus des Bands ausserhalb der Führung
   (`fuehrung.js`): Kasten wie heute, ohne Punkte, ohne «Weiter», ohne Sperre, Kegel, Abdunkeln (`aktiv()` bleibt
   `false`). Er kommt 0,6 s, nachdem das Brett steht, und geht in 0,45 s mit der ersten Drehung, Satz 2 auch mit
   dem ersten Tipp auf einen Kristall (das Rezept antwortet). Welche Level: Daten in `geschichte/daten.js`
   (Grad, Kapitel 0, Plätze 0 und 1), nicht in `level.js` (die Level gibt es auch ausserhalb der Geschichte).
   **Am Code geprüft, die Spec sagt es nicht:** Level 2 hat drehbare Steine in den Reihen z = 5 und 6 (`level.js:168`
   ff.: Prisma 5,5; Spiegel 5,6), die Übungen im Dorf lassen genau diese Reihen für das Band frei. Der Umsetzer
   misst bei 393 × 873, 360 × 640 und quer den Abstand zwischen Kasten und Unterkante der Platte; unter 8 px steht
   der Satz in diesem Format **oben unter der Kopfzeile** (gleicher Kasten). Kein Stein darf unter dem Kasten
   liegen.
4. **`waldhand` ⚠ (streift die Wahl «kein Satz zur Geste» vom 23.12.; ohne Satz, darum als Vorschlag erlaubt):**
   Wer das Dorf nicht gespielt hat (`stand.dorf?.ende !== 'gespielt'`), sieht im ersten Level des Bergwalds einmal
   die Hand am ersten Stein der Lösung (`2,3`): 1,0 s nach dem Stehen des Bretts die Geste Tippen (2,6 s,
   `FUEHRUNG.hand.tippen`), dann einmal das lange Drücken mit Ring (eine Runde der Schleife, 1,8 s), dann geht sie
   (160 ms). Kein Abdunkeln, kein Kegel, keine Sperre, kein Satz; sie geht sofort, wenn der Spieler irgendetwas
   dreht. Einmal je Durchgang (Moment `waldhand` in `gesehen`, das Feld gibt es; kein neues Feld im Spielstand).
5. **`bandzeile`: kein Wort allein auf der dritten Zeile.** `text-wrap: balance` am `.band-satz`, nur solange
   «Weiter» daneben steht (Klasse am Band, die `zeichneBand` setzt; kein `:has()`). Höhe des Bands bleibt.
   **`weiter-unten`** (gewinnt): «Weiter» rechtsbündig unter dem Satz, der Satz bekommt die ganze Breite (rund
   330 pt, zwei Zeilen). Das Band wird dabei rund 30 px höher: an allen vier Übungen messen, dass es keinen Stein
   und keinen Kegel deckt (360 × 640 zuerst).
6. **`rezept-bleibt` ⚠ (streift das abgewählte `schild`):** In Übung 4 bleibt das in Schritt 1 geöffnete Rezept in
   Schritt 2 offen (`rezept.halte`), bis Rot ankommt und Schritt 3 es ohnehin hält: ein durchgehendes Rezept von
   Schritt 1 bis «Weiter». **Nicht** dabei ist, was `schild` ausmachte (Ring und Punkt je Zutat, Aufflammen); das
   Gutachten nennt es ausdrücklich «ohne dass es das abgewählte Schild sein muss». Daten: ein Feld am Schritt
   (`mischung.2`), das ohne Schalter niemand liest.
7. **`nachwackeln`: Satzwechsel erst nach dem Wackeln.** Ist ein Schritt durch Antippen eines festen Steins
   geschafft (Übung 1, Schritt 2), kommt der nächste Satz nach `WEIGERN.dauer` + 60 ms = **480 ms** statt nach
   120 ms; Kegel und Hand wie heute nach 0,6 s. Mit `nein-voll` aus Ticket 16 (Schein 600 ms) verträglich halten;
   andere Schritte bleiben bei 120 ms.

**Lesbar vor hellen Bergen** (Zuschnitt): Der Grund hinter dem Satz ist eine Regel für alle Ankünfte und gehört
Ticket 20 (`schleier`). Dieses Paket sorgt nur dafür, dass der Abschied mit `uebergabe` dieselbe Gestalt hat
(`.mitte`) und damit denselben Grund bekommt; es baut keinen eigenen.

## Nicht im Umfang

- Rückfrage oder «Zurück ins Dorf» nach «Dorf überspringen» (spielfluss Vorschlag 8): nicht im Zuschnitt.
- Ein Satz zur Geste (abgewählt); der Einstiegssatz ohne eigenes Tippen (der Nutzer hat das Warten verlangt).
- Töne der Übergabe (Ticket 22), der Fall aufs Brett und die Reise (Ticket 20), der Füllring und das «Nein»
  (Ticket 16).
- Hand im letzten Schritt jeder Übung erst nach Zögern (Z9, zurückgestellt).

## Tests und Proben

- `geschichte`: `dorfEnde` mit `uebergabe` braucht genau ein `untilTap`/`anhalten`; mit und ohne Schalter endet es
  im Level 1 des Bergwalds; «Dorf überspringen» mitten in Übung 1, auf der Karte (F3) und während der Übergabe;
  Neuladen mitten in der Übergabe beginnt im Bergwald. Mutationen: zweites Warten wieder einbauen, `path` weglassen,
  Mindestzeit 0.
- `logic`: Wahl der Level für `waldsatz` (nur «Leicht», Plätze 0 und 1, nicht beim Wiederholen), Bedingung von
  `waldhand`, Verzögerung von `nachwackeln` als reine Funktion; «keine Sackgasse» in allen vier Übungen mit `w3=p7c`
  und mit jedem Namen einzeln.
- `texte` (neue Schlüssel in beiden Sprachen, `{Tippe}` in `fuehrung.wald.2`), `testschnittstelle`, `typecheck`.
- Reviewer, allein: `geschichte-probe --handy --dorf` ohne Schalter und mit `PRISMA_SCHALTER='w3=p7c'`; `--handy`
  (Einstieg) für F5.

## Beleg

Nach `uebergabe/welle-3/p7c/`: Pixelvergleich ohne Schalter (Regel 3 in 15; F2 bis F5 ändern kein Standbild, F3 das
der letzten Karte: einzeln ausweisen); Film `uebung-4-hoch` alt gegen `uebergabe` und `uebergabe-ruhig` mit Zeiten
(Tipp, Satz voll, Wechsel, Aufforderung, Tipp, Brett steht) und enger Bogen 0–6 s; Zeitspur der Hand vor und nach
F1; Bilder `wuermchen` in Übung 2 und 4; Level 1 und 2 des Bergwalds mit `waldsatz` in drei Formaten samt
gemessenem Abstand; `waldhand` als Bogen; Übung 3, Schritt 1 mit `bandzeile` und `weiter-unten` (de und en);
Übung 4 von Schritt 1 bis «Weiter» mit `rezept-bleibt`.

## An der Vorschau

1. Übergabe mit einem Tipp: ja oder nein; steht der Abschiedssatz lang genug (2,6 s oder 3,4 s)?
2. Sitzende Glühwürmchen: Schmuck oder Unruhe?
3. Die zwei Sätze im Bergwald: an ihrem Ort lesbar, ohne das Brett zu decken?
4. ⚠ Hand im ersten Level für alle ohne Dorf: ja oder nein (du hast «kein Satz zur Geste» gewählt; das ist kein
   Satz).
5. Band: ausgeglichene Zeilen oder «Weiter» unter dem Satz?
6. ⚠ Rezept bleibt in Übung 4 stehen (ohne Ring und Punkt): ja oder nein (du hast das Schild abgewählt).
7. Satz erst nach dem Wackeln: ja oder nein.

## Bericht

Wie in 15, «Was jeder Umsetzer abliefert»; dazu: Ursache von F1 in einem Satz, die gemessenen Zeiten der Übergabe,
der gemessene Abstand des Bands in Level 2 je Format und ob der Satz dort oben steht.
