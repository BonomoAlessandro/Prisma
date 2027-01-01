# 09: P7 Einstieg (Noas Lampe, Angebot, kein leeres Bild, Einstieg ins Dorf)

**Spec:** ../spec.md («Handy zuerst», Paket P7, Entscheide 3 und 4) · Gewählte Texte (verbindlich):
../texte-welle-2-wahl.md, Orte und Gründe: ../uebergabe/texte-welle-2/index.html · Befunde: ../gutachten/spielfluss.md
(Z1, Z4), ../gutachten/oberflaeche.md (G3, G4, G9), ../gutachten/welle-1/spielfluss.md («zur 8» 1),
../gutachten/welle-1/oberflaeche.md («zur 8» 5), ../kritik/nutzer.md (P7) · «Vorher»: ../uebergabe/welle-2/vorher/filme.md,
Bogen `boegen/einstieg-hoch-dorf.jpg`

**Status:** ready-for-agent

**Blocked by:** 07 (Schaltermodul `welle2.js`, Bausteine `.k-haupt` und `.k-leise`, `knopfwerk.ring`)

**Blocks:** 10 (P5 baut auf dem Einstieg ins Dorf auf), 11 (die Kopfzeile fliegt mit der Regel aus Teil 4 ein)

**Nahtstellen der Welle 2:** `06-welle-2-nahtstellen.md` (gilt vor diesem Ticket, wo beide sich widersprechen)

## Worum es geht

Bis zur ersten Drehung vergehen heute im Skript am Handy 80,5 s und elf Tipps, davon sechs Tafeln Prolog, in denen
jedes Tippen nur «weiter» heisst. Nach «Üben» steht 3,2 s lang fast nichts im Bild (64,2 bis 67,4 s, danach nur das
Sternbild bis 68,2 s), und beim Fall aufs Brett liegen Satz und Sternbild 2,2 s über Dorf und Brett (73,0 bis 75,2 s),
während oben schon derselbe Titel steht. P7 macht aus dem Prolog fünf Tafeln, in denen das Tippen Noas Lampe anknipst,
gibt dem Angebot einen Knopf für den Daumen, lädt das Dorf hinter der Bühne vor und räumt den Einstieg ins Dorf auf.

## Befunde, die das Paket hebt

| Kennung | Befund | Antwort in diesem Ticket |
|---|---|---|
| spielfluss Z1, welle-1 spielfluss «zur 8» 1 | 62 Prozent der Zeit bis zur ersten Drehung sind Prolog; kein Tippen bewirkt etwas | Teil 1 (fünf Tafeln, das Tippen knipst die Lampe an) |
| oberflaeche G3, «Handy zuerst» | Angebot: zwei kleine Knöpfe nebeneinander, die Abkürzung gleich laut wie der Weg | Teil 2 (Hauptknopf über die Breite, leise Zeile darüber) |
| spielfluss Z4, filme.md (64,2 bis 68,2 s) | nach «Üben» Schwarz, dann nur das Ladezeichen | Teil 3 (Dorf lädt vor, Bühne bleibt, Überblendung) |
| oberflaeche G4, G9, welle-1 oberflaeche «zur 8» 5, filme.md (73,0 bis 75,2 s) | Satz und Sternbild liegen über Dorf und Brett, der Titel steht zweimal | Teil 4 (Satz schliesst beim Beginn des Falls, Kopfzeile am Ende) |
| kritik nutzer P7 | «mir ist noch nicht klar, was genau beim Einstieg geändert werden soll» | Abschnitt «Vorher gegen nachher in einem Blick» |

### Vorher gegen nachher in einem Blick

| Stelle | Heute | Mit `?w2=p7` |
|---|---|---|
| Prolog | sechs Tafeln, sechsmal «Tippen zum Weitergehen»; die Lampe geht in Tafel 3 von selbst an | fünf Tafeln; in Tafel 2 steht «Tippen knipst Noas Lampe an», die Lampe glimmt, der Tipp knipst sie an |
| Angebot | «Üben» und «Gleich los» nebeneinander, je rund 44 hoch | «Mit Noa üben» 361 × 48 zuunterst, darüber leise «Gleich in den Wald» |
| Nach der Wahl | Bühne blendet aus, dann lädt das Dorf (Schwarz, Ladezeichen) | Dorf ist geladen, die Bühne blendet in 0,8 s ins Dorf über |
| Fall aufs Brett | Satz bleibt bis kurz vor dem Ende, Kopfzeile kommt mitten im Fall | Satz geht beim Beginn des Falls, Kopfzeile und Band kommen, wenn das Brett steht |

## Was P7 besitzt und was nicht

| Datei | P7 ändert |
|---|---|
| `src/stil/w2-p7.css` (neu) | alles hinter `html.w2-angebot`, `.w2-angebot-gold`, `.w2-blende-lang`, `.w2-einstieg` |
| `src/stil/index.css` | eine Importzeile am Ende |
| `src/seite/welle2.js` | eine Zeile in `KURZ`: `p7: ['lampe', 'angebot', 'angebot-gold', 'vorladen', 'einstieg']`, `p7` zu `neu` |
| `src/seite/geschichte/daten.js` | neu `STORY_PROLOG_FUENF` neben `STORY_PROLOG` (das bleibt wörtlich), neu `STORY_DORF.angebotNeu`, die Grenze der Warteschleife als Name |
| `src/seite/geschichte/buehne.js` | zwei neue Akte `heben` und `klick` in `act()`, `vorbereiten()` und `erhoben()` kennen sie, neu `hinweis(quelle)` für den Text der Hinweiszeile, in `actions()` die Klassen der Bausteine |
| `src/seite/geschichte/geschichte.js` | `begin` (Wahl der Folge, Himmel für neue Spieler), `playScene` (Akt vor der Fahrt, Hinweis der Tafel, Reihenfolge beim Überblenden), `offer` (Texte, Reihenfolge der Knöpfe, Warten nach «Üben»), `vorwaermen` (Folge), `enter` und `fall` (Überblendung, Satz schliessen, Klasse `im-fall`), der Aufruf von `tap()` (Ort des Zeigers für den Ring) |
| `src/texte/de.json`, `en.json` | `geschichte.w2.prolog.2`, `geschichte.prolog.lampe`, `geschichte.w2.dorf.angebot`, `.ueben`, `.los` |
| `tests/` | Prolog-Teil von `geschichte-probe.mjs` (liest die Folge, die läuft), `logic`, `texte`, soweit sie die neuen Namen betreffen |
| `uebergabe/werkzeug/` | neu `p7-film.mjs` (Drehbuch für fünf Tafeln), `p7-bilder.mjs`, `p7-leer.mjs` |

Nicht anfassen: `index.html` (die Bühne baut `buehne.js`), vorhandene Stildateien, `baustein.css`, `knopf.js`,
`fuehrung.js`, `ui.js`, `skybox.js` (`skyTheme` wird nur aufgerufen), `story.skyOf` (gilt für alle Welten),
`STORY_PROLOG`, `STORY_EPILOG`, die Sätze `geschichte.prolog.1`, `.4`, `.5`, `.6`, vorhandene Werkzeuge
(`film.mjs`: das Drehbuch `einstieg` tippt sechs Tafeln und passt nur zu «ohne Schalter»).

## Schalter in der Adresse

| `?w2=` | Wirkung | «Aus» |
|---|---|---|
| `lampe` | Teil 1: fünf Tafeln, zusammengelegter Satz, Hinweiszeile, Glimmen, Tipp knipst an | sechs Tafeln wie heute |
| `angebot` | Teil 2: neue Form und die gewählten Texte von Satz und Knöpfen; «Mit Noa üben» als heller Hauptknopf | zwei Knöpfe nebeneinander, heutige Texte |
| `angebot-gold` | zu `angebot`: der Hauptknopf in Gold (allein ohne Wirkung auf die alte Form) | heller Hauptknopf |
| `vorladen` | Teil 3: Dorf lädt in den Ruhepunkten des Prologs, Bühne wartet, Überblendung 0,8 s | Bergwald lädt vor, Bühne blendet aus, dann lädt das Dorf |
| `blende-lang` | Überblendung 1,6 s statt 0,8 s (wirkt nur mit `vorladen`) | 0,8 s |
| `einstieg` | Teil 4: Satz schliesst beim Beginn des Falls, Kopfzeile und Band kommen am Ende | wie heute |
| `p7` | `lampe`, `angebot`, `angebot-gold`, `vorladen`, `einstieg` | – |

Kein neuer Ton: Der Klick der Lampe ist der heutige (`audio.rotate()` im Akt `lamp`), das Glimmen ist stumm.

## Was zu bauen ist (Teile, je ein Commit)

- [ ] **1. Fünf Tafeln, die Lampe am Finger** (`lampe`).
  - `daten.js`: `STORY_PROLOG_FUENF` mit fünf Einträgen, die Kamerawerte aus `STORY_PROLOG` übernommen (P1 bis P6
    heissen hier die heutigen Einträge): **[P1; P3 mit der Fahrzeit von P2; P4; P5; P6]**. Die zusammengelegte Tafel
    trägt also die Kamera der heutigen Einstellung 3 (`cam 560/560/2.2`, gebaut für die erhobene Lampe), angefahren in
    4,5 s; die Einstellung 2 (`520/590/2`) entfällt als Halt. Eintrag 2: `text` ist `geschichte.w2.prolog.2`,
    `act: 'heben'`, `hinweis: 'geschichte.prolog.lampe'`. Eintrag 3 (heute P4): `vor: 'klick'`, sonst wörtlich
    (`act: 'reach'`, `move: 5`). `geschichte.prolog.3` wird in dieser Folge nicht genannt.
  - `buehne.js`, Akt **`heben`** (läuft mit der Fahrt, wie `act()` heute): Der Arm hebt sich wie in `lamp` (1,1 s,
    `storyEase`, auf `erhoben()`), aber so spät, dass er mit dem Ende der Fahrt oben ist (Beginn 3,0 s nach dem
    Beginn der Fahrt; W3). Danach **glimmt** die Lampe: nur ihr Leuchten (im Shader des Strahls, `buehne.js:821–860`,
    «Leuchten der Lampe»), ohne Kegel, im Takt von 1,2 s (W4). Der Strahl ist vorbereitet wie heute vor `lamp`
    (`vorbereiten`: Länge 0,3, Kraft 0).
  - Akt **`klick`** (beim Tippen): sofort `audio.rotate()`, Kraft auf 1, der Strahl wächst in 0,5 s von 0 auf 0,3
    (W5), das Glimmen endet. `playScene` wartet diese 0,5 s (im Zeitraffer und beim Überspringen nicht), dann folgen
    wie heute `act('reach')` und `moveTo`. Der Satz der Tafel 4 kommt wie heute mit dem Beginn (`say` vor der Fahrt).
  - `playScene`: Hat die Tafel ein `hinweis`, schreibt `sc.hinweis(quelle)` ihn in die Zeile `.hint` (über `quellen`,
    damit der Sprachwechsel ihn neu schreibt; `buehne.js:1072–1075` setzt heute fest `geschichte.weitergehen`); nach
    dem Tippen steht wieder der alte Text. Im Ruhepunkt dieser Tafel bereitet `vorbereiten` den Strahl vor (heute nur
    vor `lamp` und `answer`, Zeile 1502), `vorSagen` den Satz der Tafel 4.
  - **Jedes Tippen irgendwo im Bild zählt** (Noa ist am Handy rund 40 px hoch): keine Trefferprüfung, es gilt
    `story.tap()` wie für «Weitergehen». Am Tipp-Punkt erscheint der Ring (`knopfwerk.ring(x, y)`), nur bei diesem
    einen Tipp; dafür gibt die Stelle, die `story.tap()` ruft, den Ort des Zeigers mit.
  - `begin` (`geschichte.js:682`), `vorwaermen` (`:1205`): mit dem Schalter `STORY_PROLOG_FUENF`. Das Neuladen zwischen
    Prolog und Wahl nimmt weiter `.at(-1)` (derselbe letzte Eintrag). `erhoben()` (`buehne.js:1087`) behandelt `heben`
    und `klick` wie `lamp`. Die Probe liest die laufende Folge über einen Namen der Testschnittstelle.
- [ ] **2. Angebot** (`angebot`, `angebot-gold`). `offer` nimmt mit dem Schalter die Texte aus
  `STORY_DORF.angebotNeu` (Kicker bleibt «Im Dorf») und ruft `sc.actions` in der Reihenfolge **[«Gleich in den Wald»,
  «Mit Noa üben»]** (Dokument wie Bild, der Hauptknopf zuunterst); der Fokus geht auf den Hauptknopf (heute: erster
  Knopf). `actions()` setzt mit dem Schalter `.k-leise` und `.k-haupt`. Masse W8 bis W14. Gold (W15) nur mit
  `angebot-gold`. Der Umbau über `say(…, { umbau })` bleibt: Der Satz steht von Anfang an, wo er bleibt.
- [ ] **3. Dorf vorladen, überblenden** (`vorladen`, `blende-lang`).
  - `begin` (`:680`): Für **neue Spieler** (die Bedingung `angebot` der Zeile 675) wählt `setSky` das Dorf statt des
    Bergwalds. Es lädt auf demselben Weg wie heute der Wald: nur in den Ruhepunkten (`stillBild`, `ladeSperre`), nie
    in einer Fahrt, und fertig, wenn das Angebot steht (`offer`, Zeilen 737 bis 742 unverändert).
  - `offer` nach der Wahl: Die Warteschleife der Zeile 751 gilt für **beide** Antworten. «Mit Noa üben»: der Himmel
    steht meist schon; wenn nicht, bleibt die Bühne mit dem schwebenden Schwarm stehen und zeigt das Ladezeichen,
    höchstens `STORY_DORF.warte` (W17). «Gleich in den Wald»: jetzt erst `setSky` auf den Wald, dieselbe Schleife.
    `stand.dorf`, `see('angebot')`, `fast = 1` wie heute.
  - Überblenden statt Ausblenden (`playScene` ab Zeile 1185, `enter`): (1) Der Einstieg richtet sein erstes Bild ein
    (Blick wie in `enter`: `aimGaze`, `gaze = 1`, Lichtpunkt am Anfang seines Wegs), (2) `covered = false` und ein
    gezeichnetes Bild der Welt, (3) erst dann blendet die Bühne aus, in 0,8 s (W18; die Transition von `#story`
    hat diesen Wert schon, `geschichte.css:11`), mit `blende-lang` in 1,6 s, (4) danach beginnen Untertitel und
    Flug wie heute. Flug und Überblendung laufen **nacheinander** (zwei schwere Ebenen zugleich nur mit ruhendem
    Himmel dahinter).
- [ ] **4. Einstieg ins Dorf aufgeräumt** (`einstieg`). In `fall()`: Der Untertitel schliesst beim **Beginn** des
  Falls (heute bei `k > 0.8`), in 300 ms (W20). Zu Beginn setzt `fall` die Zustandsklasse **`im-fall`** auf `<html>`
  und nimmt sie am Ende des Falls weg (auch in `land()` und wenn die Geschichte abbricht). `w2-p7.css`: Solange
  `html.w2-einstieg.im-fall` gilt, sind die Zeilen der Kopfzeile (`#hud > *` ausser `#band` und `#rezept-vorlesen`),
  das Band und das Bild der Führung (`#fuehrung`) unsichtbar; fällt die Klasse, kommen die Zeilen 10 px von oben in
  560 ms (W21), Band und Führung 200 ms später (W22). **Nicht `#hud` selbst verschieben:** Das Band liegt fest
  (`position: fixed`) in `#hud`, eine Transformation dort risse es mit. `enterLevel` bei `k > 0.6`, die Knöpfe und
  `see(moment)` bleiben, wo sie sind.
- [ ] **5. Werkzeuge und Belege.** `p7-film.mjs`: Drehbuch `einstieg` für fünf Tafeln mit denselben Lesezeiten wie
  `film.mjs` (3,2 s je Tafel, 2,6 s im Dorf) und den Marken `tafel-1`, `tafel-2`, `lampe-an`, `tafel-4` bis
  `tafel-6`, `angebot`, `ueben`, `dorf-erstes-bild`, `tafel-7`, `uebung-1`, `erste-drehung`; `p7-leer.mjs` misst
  aus den Einzelbildern die längste Strecke ohne Inhalt (W19); `p7-bilder.mjs` die Standbilder im Format Poco.

## Wertetabelle

| Nr. | Was | Wert | Quelle |
|---|---|---|---|
| W1 | Folge des Prologs | fünf Tafeln: P1, zusammengelegt (Kamera P3 `560/560/2.2`, Fahrt 4,5 s), P4, P5, P6; Fahrzeiten 6 / 4,5 / 5 / 4 / 5,5 s | Wahl des Nutzers (Entscheid 3, fünf Tafeln); Kamerawerte gemessen im Code: `daten.js:452–466`; **Ausgangswert** für die Kamera der zusammengelegten Tafel |
| W2 | Satz der zusammengelegten Tafel | `geschichte.w2.prolog.2`: «Jeden Abend klettert Noa auf den Hügel und schaut zum Polarstern hinauf. Im Dorf erzählt man sich, dass er jedes Licht sieht. Heute ist die Taschenlampe dabei.» / «Every evening Noa climbs the hill and looks up at the North Star. In the village, people say it sees every light. Tonight Noa has brought the flashlight.» | texte-welle-2-wahl.md (dort `geschichte.prolog.2`) |
| W3 | Arm heben | 1,1 s, Beginn 3,0 s nach dem Beginn der Fahrt (oben bei 4,1 s) | Dauer gemessen im Code: `buehne.js:1514`; Beginn **Ausgangswert** |
| W4 | Glimmen | Leuchten der Lampe zwischen 25 und 70 Prozent, Sinus, Periode 1,2 s, kein Kegel | Konzept P7 (Takt); Stärken **Ausgangswert** |
| W5 | Nach dem Tipp | Klick sofort, Strahl 0 → 0,3 in 0,5 s (heraus gebremst), dann Fahrt 5 s mit `reach` | Konzept P7; heute Klick 1,5 s nach dem Tipp, Strahl 1,8 s (`buehne.js:1514–1525`) |
| W6 | Hinweiszeile | `geschichte.prolog.lampe`: «Tippen knipst Noas Lampe an» (Maus: «Klicken …») / «Tap to switch on Noa’s flashlight» («Click …»); 11 px, 0,28 em, Grossbuchstaben, eine Zeile: gerechnet rund 262 px (de) und 320 px (en) von 361 | texte-welle-2-wahl.md; Schrift gemessen im Code: `geschichte.css:132` |
| W7 | Ring am Tipp-Punkt | `knopfwerk.ring`, 64 px, klingt 150 ms nach | 07, W22 bis W25 |
| W8 | Satz des Angebots | `geschichte.w2.dorf.angebot`: «Bevor es in den Wald geht, übt Noa hinter dem Haus. Kommst du mit?» / «Before heading into the forest, Noa practices behind the house. Want to come along?» | texte-welle-2-wahl.md (Entscheid 4, «Als Einladung») |
| W9 | Hauptknopf | `geschichte.w2.dorf.ueben`: «Mit Noa üben» / «Practice with Noa»; `.k-haupt`, 361 × 48 | Wahl; Konzept P7; 07, W28 |
| W10 | Lage des Hauptknopfs | Unterkante 24 px über dem sicheren Rand (ohne Rand: 801 bis 849 von 873) | Konzept P7 |
| W11 | Leise Zeile | `geschichte.w2.dorf.los`: «Gleich in den Wald» / «Straight to the forest»; `.k-leise`, hier 13 px (der Baustein hat 12), Tippfläche 361 × 44 | Wahl; Konzept P7 |
| W12 | Abstand | 16 px zwischen der Tippfläche der Zeile und dem Knopf (Schrift rund 30 px über dem Knopf) | **Ausgangswert**, siehe «Wo das Konzept nicht aufging» 2 |
| W13 | Abstand Satz zu den Knöpfen | 22 px wie heute | gemessen im Code: `geschichte.css:135` |
| W14 | Auftritt der Knöpfe | wie heute (`story-angebot` 1,2 s) | gemessen im Code: `geschichte.css:144` |
| W15 | Gold | Fläche `#ffd98a`, Schrift und gedrückt wie `.fuehrung-weiter` | gemessen im Code: `oberflaeche.css:72–77`; Konzept (Empfehlung Gold) |
| W16 | Vorladen | Himmel `village` in den Ruhepunkten des Prologs, fertig am Angebot | Konzept P7; Gutachten spielfluss Z4 |
| W17 | Grenze der Warteschleife | 8 s, als `STORY_DORF.warte` | gemessen im Code: `geschichte.js:750`; wächst erst nach der Messung am Poco |
| W18 | Überblendung | 0,8 s; `blende-lang` 1,6 s | Konzept P7 («Wert an der Vorschau») |
| W19 | «Ohne Inhalt» | ein Einzelbild mit mittlerer Helligkeit unter 2 Prozent (von 255: unter 5); verlangt: keine Strecke über 0,6 s zwischen dem Tipp auf den Knopf und der stehenden Übung 1 | Konzept P7 (0,6 s); Mass **Ausgangswert** |
| W20 | Untertitel schliessen | beim Beginn des Falls, 300 ms | Konzept P7; heute bei `k > 0.8` in 350 ms (`geschichte.js:1705`, `geschichte.css:14`) |
| W21 | Kopfzeile | am Ende des Falls, 10 px von oben, 560 ms, `cubic-bezier(0.22, 1, 0.36, 1)` | Konzept P7; Kurve **Ausgangswert** |
| W22 | Band und Bild der Führung | 200 ms nach der Kopfzeile, 300 ms einblenden | Konzept P7; Dauer **Ausgangswert** |
| W23 | Fall | 2,8 s, Brett wächst bei `k > 0.6` | gemessen im Code: `daten.js:391`, `geschichte.js:1695`; bleibt |

## Zielzahlen mit fünf Tafeln (neu gerechnet)

Gerechnet aus den Marken des «Vorher»-Films (`filme.md`; «Beginnen» bei 10,1 s, Lesezeit des Werkzeugs 3,2 s je
Tafel und 2,6 s im Dorf). Das Konzept rechnete mit vier Einstellungen und ab Filmstart.

| Marke | Heute (Film / nach «Beginnen» / Tipps davor) | Fünf Tafeln, gerechnet | Ziel | Konzept (vier Einstellungen) |
|---|---|---|---|---|
| Lampe brennt | 29,3 s / 19,2 s / 4 (von selbst) | 27,5 s / 17,4 s, **durch** den 4. Tipp | höchstens 28 s (18 s) | höchstens 25 s |
| Angebot steht | 59,8 s / 49,7 s / 8 | 54,2 s / 44,1 s / 7 | höchstens 55 s (45 s), 7 Tipps | – |
| Erstes Bild des Dorfs nach dem Knopf | 5,4 s | höchstens 0,6 s (Überblendung) | wie W19 | 0,6 s |
| Brett bedienbar | 75,3 s / 65,3 s / 10 | 67,4 s / 57,3 s / 9 | höchstens 69 s (59 s) | – |
| Erste Drehung, ohne P5 | 80,5 s / 70,4 s / 11 | 72,6 s / 62,5 s / 10 | höchstens 74 s (64 s), 10 Tipps | 61 s, 9 Tipps |
| Erste Drehung, mit P5 (`ablauf`) | – | 70,0 s / 59,9 s / 9 | höchstens 71 s (61 s), 9 Tipps | unter 60 s, 8 Tipps |

Die Lampe brennt kaum früher als heute (rund 1,8 s), aber sie brennt durch den Finger. Gespart werden eine Tafel (5,6 s)
und das Laden nach dem Knopf (rund 2,4 s im Film; am Poco unbekannt). Mit `blende-lang` kommen 0,8 s dazu.

## Wo das Konzept nicht aufging

1. **«Lampe nach höchstens 25 s» geht mit fünf Tafeln nicht.** Vor dem Tipp liegen zwei Fahrten (6 und 4,5 s) und
   zwei Lesepausen; das sind 17,4 s nach «Beginnen», 27,5 s ab Filmstart. Die Fahrten bleiben (abgenommen). Neue
   Zielzahlen oben.
2. **16 px über dem Knopf und Tippfläche 44 px.** Liest man die 16 px bis zur Schrift, enden die Tippflächen von
   «Gleich in den Wald» und «Mit Noa üben» 2 px auseinander; ein Fehltipp überspringt dann das ganze Dorf. Derselbe
   Befund (12 px zwischen «Weiter» und «Neustart») ist in 08 mit 32 px beantwortet. Gebaut wird: 16 px zwischen den
   **Tippflächen**.
3. **13 px gegen den Baustein.** `.k-leise` hat 12 px (wie die leisen Knöpfe im Menü). Das Konzept nennt hier 13 px;
   P7 setzt sie an dieser einen Zeile in `w2-p7.css`, der Baustein bleibt.
4. **«Für neue Spieler statt des Bergwalds» macht den anderen Weg langsamer.** Wer «Gleich in den Wald» wählt, wartet
   neu auf den Wald (heute steht er schon). Die Bühne bleibt dabei stehen; die Zeit misst der Reviewer (unten).
   Zwei Panoramen zugleich gibt es dabei nur wie heute, solange das neue lädt und das alte noch steht (heute auf dem
   Weg «Üben», neu auf dem Weg «Wald»); auf dem Weg «Üben» ist es neu nur noch eines.
5. **Derselbe Fall gilt für alle Einstiege.** `fall()` ist eine Funktion für Dorf, Welten und Reisen, und derselbe
   Schatten steht in `uebung-4` (32 bis 33 s, Einstieg in den Bergwald) und `geloest-welt` (34 bis 35 s). `einstieg`
   wirkt darum in jedem Fall, nicht nur im Dorf (Offene Frage 4).
6. **Welche Einstellung die zusammengelegte Tafel trägt,** nennt weder Konzept noch Textseite. Gebaut wird die Kamera
   der Einstellung 3 (dort ist die erhobene Lampe im Bild), nicht die der Einstellung 2; der Satz hat neu vier Zeilen
   statt zwei (gerechnet bei 16 px auf 361), darum ein Standbild als Beleg, dass Noa frei steht.

## Zustände und Sonderfälle

- **Tippen während der Fahrt zur Lampe:** macht die Fahrt schneller wie heute und knipst nichts an. Erst das Tippen
  nach dem Ende der Fahrt zählt, dann ohne Wartezeit (auch wenn die Hinweiszeile noch einblendet).
- **«Überspringen» und Esc:** wie heute; im Zeitraffer kein Glimmen, kein Klick, kein Strahl über dem Angebot
  (`buehne.js:1515`, `klickAt`). Wer in der Tafel mit der Lampe überspringt, sieht das Angebot wie heute.
- **Neuladen zwischen Prolog und Wahl:** nur das Angebot auf dem letzten Bild, in der neuen Form; das Dorf lädt dann
  am Angebot (`vorladen`).
- **Himmel nach der Grenze noch nicht da:** wie heute für «Gleich los»: Der Einstieg wartet weiter (`skyOf`), das
  Ladezeichen bleibt, statt aus- und einzublenden.
- **Älterer Stand ohne «angebot»** (kein Angebot mitten im Wald), Fortsetzen, Wiederholen: unverändert, der Wald lädt
  wie heute.
- **Sprachwechsel:** Hinweiszeile, Satz und Knöpfe schreiben sich über `quellen` neu; `sprachwechsel-probe` deckt es.
- **«Weniger Bewegung»:** Lampe leuchtet gleichmässig bei 50 Prozent statt zu glimmen; der Strahl steht nach dem
  Klick sofort; Kopfzeile und Band blenden ohne Weg ein. **Stehende Zeit (`?t=`):** alles im Endzustand.
- **Einstieg übersprungen (`land`):** `im-fall` fällt sofort, die Kopfzeile kommt wie heute mit dem Brett.
- **Tastatur:** Leertaste und Enter gelten wie Tippen (auch für die Lampe); am Angebot liegt der Fokus auf «Mit Noa
  üben», Tab geht zur leisen Zeile darüber.
- **Handy quer, Desktop:** Angebot in derselben Folge, Knopf höchstens 361 breit und mittig; je ein Belegbild.

## Was fest bleibt

Die Sätze der Tafeln 1, 4, 5, 6 und des Einstiegs, der Kicker «Im Dorf · Erstes Licht», die Kamerafahrten und ihre
Dauern, die Akte `reach`, `gather`, `carry`, die Andeutung des Wagens, das Vorwärmen der Bühne, das Laden nur in
Ruhepunkten, der Epilog, das Warten des Einstiegssatzes auf ein Tippen (Wunsch des Nutzers), der Fall selbst, kein
neues Feld im Spielstand (`gesehen` bleibt, wie es ist).

## Nicht in diesem Auftrag

Führung und Band der Übung 1 (10), die Form der Kopfzeile (11), der neue Satz am Ende des Dorfs und der Bergwald
(Welle 3), eine kürzere Fassung der Fahrten, eine Entscheidung über die Grenze von 8 s.

## Tests (gezielt, 06 Regeln 3 bis 5)

Umsetzer:

- `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/alle.mjs logic testschnittstelle texte typecheck
  geschichte` (neue Schlüssel in beiden Sprachen und im Code genannt; neue Namen der Testschnittstelle).
- `PRISMA_SCHALTER='w2=p7' LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/sprachwechsel-probe.mjs`.
- Pixelvergleich ohne Schalter, Abweichung 0: Angebot, Einstiegssatz, Übung 1 nach dem Fall, Übung 1 nach dem
  Überspringen des Einstiegs, je im Format Poco; dazu die Tafeln des Prologs, soweit die Bühne mit `?t=12` ruht
  (was nicht ruht, nennt die Antwort).
- `p7-leer.mjs` über den eigenen Film und über «Vorher» (dort erwartet: rund 3,2 s).

Nur der Reviewer, allein (**die Ladestelle ist empfindlich**):

- `GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30 900 node tests/geschichte-probe.mjs --handy` und
  `… --dorf --groesse 393x873 --dpr 2.75`, je auf der Basis und mit `PRISMA_SCHALTER='w2=knoepfe,p7'`. Gemessen und
  berichtet wird: (a) Bildlücken über 100 ms in den **Fahrten** des Prologs, die auf der Basis nicht kommen (das Dorf
  ist schwerer als der Wald; es darf nur in Ruhepunkten laden); (b) Zeit vom Stehen des Angebots bis
  `skyTheme.ready`, bei 3,2 s Lesezeit je Tafel; (c) Zeit vom Tipp auf den Knopf bis zum ersten Bild des Dorfs und
  bis zum Einstiegssatz, für beide Antworten, gegen die Basis; (d) längste Strecke ohne Inhalt (W19); (e) wie viele
  Himmel gleichzeitig Grafikspeicher halten, alle 100 ms abgefragt: nie mehr als auf der Basis, zwei nur während des
  Ladens; (f) Bildlücken in der Überblendung und im Fall mit der einfliegenden Kopfzeile.
- Am Poco (Leitung mit dem Nutzer, nicht der Reviewer): Wartezeit nach beiden Antworten aus einer Aufnahme, und ob
  die Seite bei rund 300 MB Grafikspeicher für das Dorf neu lädt. Erst danach wird über W17 entschieden.

## Arbeitsweise

Branch `feature/aussehen-p7`, Arbeitskopie `../prisma.worktrees/p7`, von `feature/aussehen` nach dem Zusammenführen
von 07. Je Teil ein Commit. Alte Zweige bleiben wörtlich stehen (`if (welle2('lampe')) …`). Kein Merge, kein Push.

## Lieferung für die Vorschau

- Film `einstieg` aus `p7-film.mjs` (Ansicht `hoch`, lückenlos) mit `w2=knoepfe,p7`, mit `w2=knoepfe,p7,blende-lang`
  und ohne Gold (`w2=knoepfe,lampe,angebot,vorladen,einstieg`); «Vorher» liegt unter `vorher/film/einstieg-hoch`.
- `beobachtet.json` mit den Marken aus Teil 5, daneben die Tabelle «Zielzahlen» mit den gemessenen Werten.
- Standbilder Poco, deutsch und englisch: Tafel mit der Lampe (glimmend, Hinweiszeile), Angebot hell und Gold,
  Einstiegssatz, das erste Bild nach dem Fall; je ein Belegbild Handy quer und Desktop vom Angebot.
- `uebergabe/welle-2/p7/masse.json`: Hauptknopf, leise Zeile (Schrift und Tippfläche), Abstände, Hinweiszeile
  (Breite, eine Zeile, de und en), Höhe des Satzes der zusammengelegten Tafel (Zeilen, de und en).

## Beobachtungsfragen für das Poco F4 GT (Ja oder Nein)

1. Merkst du in der zweiten Tafel ohne Nachdenken, dass dein Tippen die Lampe anknipst?
2. Glimmt die Lampe sichtbar, ohne zu flackern?
3. Kommt der Strahl sofort nach dem Tipp?
4. Liest sich der Satz mit vier Zeilen bequem, und steht Noa frei darüber?
5. Triffst du «Mit Noa üben» mit dem Daumen, ohne hinzusehen?
6. Ist «Gleich in den Wald» zu finden, ohne dass es sich aufdrängt?
7. Gold oder hell: Gehört der goldene Knopf für dich zu Noa?
8. Siehst du zwischen dem Knopf und dem Dorf je ein leeres oder schwarzes Bild?
9. Wirkt die Überblendung mit 0,8 s ruhig genug (sonst 1,6 s)?
10. Steht beim Fall aufs Brett noch Schrift über dem Dorf?
11. Kommt die Kopfzeile, wenn das Brett steht, und stört ihr Einfliegen nicht?
12. Ruckelt eine der Fahrten des Prologs mehr als bisher?

## Abnahme

- [ ] Ohne `?w2=` Abweichung 0 in den Bildern oben; alle heutigen Tests grün.
- [ ] Fünf Tafeln, die Lampe geht nur durch ein Tippen an; «Überspringen» wie heute.
- [ ] Masse W9 bis W12 auf 1 px; Hinweiszeile einzeilig in beiden Sprachen und für Maus und Finger.
- [ ] Nach «Mit Noa üben» keine Strecke ohne Inhalt über 0,6 s (W19), im Film und beim Reviewer.
- [ ] Im Fall steht kein Satz über dem Brett, und der Titel steht nie zweimal zugleich.
- [ ] Die Messungen des Reviewers (a) bis (f) liegen vor.

**Gelungen ist es,** wenn der Film die Zielzahlen der Tabelle hält, der Reviewer in den Fahrten keine neue Lücke
findet und der Nutzer am Poco die Fragen 1, 3, 5 mit Ja und 8, 10, 12 mit Nein beantwortet.

## Offene Fragen

1. **Gold oder heller Hauptknopf** (Vorschau 1). Vorgabe: Gold im Kurznamen (Empfehlung des Konzepts), beide Bilder.
2. **Dauer der Überblendung** (Vorschau 2). Vorgabe: 0,8 s; 1,6 s als `blende-lang`.
3. **Grenze der Warteschleife.** Vorgabe: 8 s bleiben; entschieden wird nach der Messung am Poco.
4. **`einstieg` in allen Fällen oder nur im Dorf.** Vorgabe: alle (eine Funktion, derselbe Befund in den Welten).
   Will der Nutzer die Reisen unberührt, genügt eine Bedingung auf den Moment `dorf`.
5. **Kamera der zusammengelegten Tafel** (Einstellung 3 oder 2). Vorgabe: 3; das Standbild entscheidet.

## Comments

24.12.2026 (Fable): Geschrieben nach der Textwahl (3dd9989) und den «Vorher»-Aufnahmen. Gegen den Code gelesen,
nichts ausgeführt: `daten.js:337–343`, `:388–398`, `:452–466`; `geschichte.js` `begin`, `offer`, `skyOf`,
`playScene`, `vorwaermen`, `enter`, `fall`, `land`; `buehne.js` `act`, `vorbereiten`, `say`, `hint`, `kicker`,
`actions`; `skybox.js` `skyTheme` (`ready`, `ahead`, `preload`, `keep`). Am Bogen `einstieg-hoch-dorf.jpg` gesehen:
Schwarz von 64,3 bis 66,3 s, nur Sternbild und Satz bis 67,8 s, Satz über Dorf und Brett von 73,3 bis 74,8 s, die
Kopfzeile schon bei 74,8 s. **Nicht gelesen:** der Shader des Strahls (wie das Leuchten der Lampe an der Kraft
hängt), `gl.bereit` und `fahrtIndex` (ob sie in der übergebenen Folge zählen), wo `story.tap()` gerufen wird, ob die
Bühne mit `?t=` ruht. Die Zeiten der Tabelle «Zielzahlen» sind gerechnet, nicht gemessen; die Überblendung ist mit
0,8 s und der Flug mit 3,4 s plus 0,3 s angesetzt.
