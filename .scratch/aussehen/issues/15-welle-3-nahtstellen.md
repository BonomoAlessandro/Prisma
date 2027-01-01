# 15: Welle 3, Nahtstellen (Rahmen für die Tickets 16 bis 22)

**Spec:** ../spec.md («Welle 3: Zuschnitt nach der Neubenotung vom 28.12.2026» und die Abschnitte P7b bis P10) ·
Gutachten: ../gutachten/nacharbeit-2/ · Stand: ../STAND.md · Vorbild: Ticket 06 (Nahtstellen der Welle 2)

**Status:** ready-for-agent

**Blocked by:** –

**Blocks:** 16, 17, 18, 19, 20, 21, 22

## Worum es geht

Welle 3 hat sieben Pakete. Dieses Ticket legt fest, was sie teilen: den Schalter in der Adresse, die Namen, wem
welche Datei gehört, in welcher Reihenfolge gebaut und zusammengeführt wird, und die Regeln, die für alle gelten.
Zahlen und Code-Stellen stehen je einmal im Ticket, das sie baut.

**Runde 0 (Leitung, vor allen Paketen, auf `feature/aussehen`):** `src/seite/welle3.js` mit der **ganzen** Liste der
Namen unten, der Import in `szene.js`, die sieben leeren Stildateien samt Importzeilen, Tests `logic` (Block «Module»)
und `testschnittstelle` nachgeführt. Danach fasst kein Paket `welle3.js` und `index.css` mehr an.

## Reihenfolge

| Runde | Paket | Ticket | Hängt ab von | Branch, Arbeitskopie |
|---|---|---|---|---|
| 1 | P9a Kamera und Finger | 16 | 15 | `feature/aussehen-p9a`, `../prisma.worktrees/p9a` |
| 1 | P10 Nachlese Brett und Licht | 18 | 15 | `feature/aussehen-p10`, `../prisma.worktrees/p10` |
| 1 | P7b Start und Marke | 19 | 15 | `feature/aussehen-p7b`, `../prisma.worktrees/p7b` |
| 1 | P11 Nachlese Oberfläche | 21 | 15 | `feature/aussehen-p11`, `../prisma.worktrees/p11` |
| 2 | P7c Vom Dorf in den Bergwald | 17 | 16 (`fuehrung.js`, Hand, Band) | `feature/aussehen-p7c`, `../prisma.worktrees/p7c` |
| 2 | P9b Reise und Schrift | 20 | 16 (Ringe in `eingabe.js`), 18 (`levelfluss.js`), 21 (`bildschritte.js`) | `feature/aussehen-p9b`, `../prisma.worktrees/p9b` |
| 3 | P8 Töne | 22 | alle | `feature/aussehen-p8`, `../prisma.worktrees/p8` |

- **Runde 1 läuft nebeneinander.** Die vier Pakete teilen keine Funktion (Tabelle «Dateibesitz»); gemeinsame Dateien
  sind `ui.js`, `eingabe.js`, `menue.js`, `geschichte.js`, je in anderen Funktionen.
- **Runde 2 läuft nebeneinander, wird aber nacheinander zusammengeführt:** zuerst P7c, dann P9b (P9b zieht vor dem
  Review auf den Stand mit P7c nach). Grund: Beide arbeiten in `geschichte.js` am Einstieg (P7c am Anfang von
  `enter`, P9b in `anhalten`, `travel`, `fall`) und in `levelfluss.js` an `enterLevel`; und der Schleier aus P9b
  trägt den Abschied, den P7c baut.
- **P8 zuletzt:** Es hängt Aufrufe an Feier und Wechsel, die P10 und P9b ändern, und zählt nur mit der Hörprobe.
- Zusammengeführt wird nach `feature/aussehen`, je nach dem Review, von der Leitung: in Runde 1 in der Folge 16, 18,
  19, 21. Kein Umsetzer führt zusammen oder pusht.
- **Berichtigung zum Zuschnitt:** Dort stehen P9a, P10, P7b, P11 nebeneinander und «P7c und P9b danach bzw.
  versetzt». Das stimmt am Code, mit zwei Zusätzen: P9b braucht auch P11 (beide hängen ein Glied in den letzten
  Bildschritt, `bildschritte.js`), und P7c und P9b sind nicht unabhängig (siehe oben).

## Schalter in der Adresse

**Ein Modul, ein Parameter, je Teil ein Name.** Vorbild: `src/seite/nacharbeit.js` (Stand 6bd2946, mit dem Fix
414af69).

- **Modul `src/seite/welle3.js`.** Erster Import `./konfiguration.ts`; `szene.js` importiert es **als Erstes** (Test
  `logic`, Block «Module»). Es liest **`?w3=<liste>`** (Namen mit Komma), löst Kurznamen auf und setzt je Namen die
  Klasse **`w3-<name>`** auf `<html>`. Ausgeführt: **`welle3(name)`**. Die Menge heisst `gesetzt` (nicht `aktiv`: Der
  Test `testschnittstelle` sucht dieses Wort). Gerüst (verbindlich in der Wirkung):

  ```js
  import './konfiguration.ts';
  export const WELLE3 = [/* alle Namen der Tabelle unten */];
  const KURZ = { p9a: [/* … */], p7c: [], p10: [], p7b: [], p9b: [], p11: [], toene: [] };
  KURZ.neu = ['p9a', 'p7c', 'p10', 'p7b', 'p9b', 'p11'].flatMap((p) => KURZ[p]); // ohne Töne, ohne ⚠
  const gesetzt = new Set((new URLSearchParams(globalThis.location?.search ?? '').get('w3') ?? '')
    .split(',').flatMap((n) => KURZ[n] ?? [n]).filter((n) => WELLE3.includes(n)));
  for (const n of gesetzt) globalThis.document?.documentElement.classList.add(`w3-${n}`);
  export const welle3 = (name) => gesetzt.has(name);
  ```

- **«Aus» heisst: der Name fehlt.** Ohne `?w3=` läuft kein neuer Zweig, steht keine Klasse auf `<html>`, und das
  Spiel ist Bild für Bild das von b360dfc (Regel 3). Ein unbekannter Name tut nichts.
- **Jeder neue Zweig steht hinter genau einem Namen,** nie hinter einer Verknüpfung (das Aufräumen nach der Wahl
  sucht `welle3(` und `.w3-`). «Nur mit» heisst: Der zweite Name tut allein nichts.
- **Varianten sind eigene Namen.** Zwei Stufen desselben Teils: Der zweite Name **gewinnt**, wenn beide gesetzt
  sind (in der Tabelle «gewinnt über …»).
- **Kurznamen** `p9a`, `p7c`, `p10`, `p7b`, `p9b`, `p11`: alle sichtbaren Teile des Pakets in der **Grundfassung**
  (Spalte «Kurz»: ja). **`neu`**: alle sechs zusammen. **`toene`**: alle Töne.
- **Nicht in den Kurznamen und nicht in `neu`**, also nur, wenn man sie nennt: die zweite Stufe einer Variante, die
  begrenzten Varianten mit Risiko, alle Töne und alles mit **⚠**.
- **⚠ heisst «streift eine frühere Wahl des Nutzers».** Diese Namen stehen an der Vorschau in einem eigenen Block mit
  dem Satz, was damals gewählt wurde. Sie sind Vorschläge zum Vergleich, keine Empfehlung.
- **Werkzeuge und Proben:** `PRISMA_SCHALTER='w3=p9a'` (`seite()` in `tools/spielserver.mjs`). `w3` ist in der
  Adresse frei.
- **Zeitpunkt:** Das Modul läuft, bevor Knöpfe, Karte, Band, Menü und Übersicht sichtbar sind, aber **nach** dem
  ersten Bild des Startbildschirms. Darum die eine Ausnahme: P7b setzt `w3-startbild` mit einer Zeile in einem der
  zwei vorhandenen Inline-Skripte von `index.html` (kein drittes; Test `logic`).

### Namen je Paket

63 sichtbare Namen und 13 Töne. «Kurz»: im Kurznamen des Pakets und in `neu`.

| Paket | Name | Was er einschaltet | Kurz |
|---|---|---|---|
| P9a (16) | `sicht` | Knopf «Sicht zurück» in der Kapsel, sobald die Kamera bewegt ist; im Dorf weicht «Dorf überspringen» | ja |
| | `sicht-band` | im Dorf stattdessen als Zeile über dem Band (zusätzlich zu `sicht`) | nein |
| | `raste` | weiche Raste um die Vierteldrehungen, 12 Grad | ja |
| | `raste-weit` | Raste 15 Grad (gewinnt über `raste`) | nein |
| | `schwung` | Schwung der Kamera nach dem Loslassen | ja |
| | `aufsetzring` | Ring beim Aufsetzen und Füllring als ein Zeichen | ja |
| | `nein-doppelt` | eigene Form für «Nein» (zwei Schläge statt eines Rings) | ja |
| | `jetztnicht` | «jetzt nicht» im Dorf ohne Rot | ja |
| | `nein-voll` | volles «Nein» in Übung 1, Schritt 2; roter Rand des festen Spiegels im Kegel kräftiger | ja |
| | `wellenrand` | die rote Welle endet am Brettrand | ja |
| | `weiterruf` | «Weiter» auf der Karte ruft wie im Band | ja |
| | `kameraschritt` ⚠ | Kamera als eigener Schritt in Übung 2 (Entscheid 5; nur mit `sicht`; Risiko: Dorf wird länger) | nein |
| P7c (17) | `uebergabe` | ein Tipp vom Dorf in den Bergwald, neuer Satz am Dorfende | ja |
| | `uebergabe-ruhig` | derselbe Ablauf mit 3,4 s Mindestzeit (gewinnt über `uebergabe`) | nein |
| | `wuermchen` | zwölf Glühwürmchen bleiben sitzen | ja |
| | `waldsatz` | je ein Satz in den ersten zwei Leveln des Bergwalds | ja |
| | `waldhand` ⚠ | die Hand zeigt im ersten Level einmal Tippen und langes Drücken, ohne Satz (gewählt war: kein Satz zur Geste) | nein |
| | `bandzeile` | kein Wort allein auf der dritten Zeile des Bands (ausgeglichener Umbruch) | ja |
| | `weiter-unten` | «Weiter» unter dem Satz (gewinnt über `bandzeile`) | nein |
| | `rezept-bleibt` ⚠ | Rezept in Übung 4 von Schritt 1 bis «Weiter» (abgewählt war: `schild`) | nein |
| | `nachwackeln` | Satzwechsel erst nach dem Wackeln | ja |
| P10 (18) | `fein` | feine Teile auf Mindestgrösse (Kardan, Spiegelfüsse, Pfeil) | ja |
| | `filterband` | Bodenring des Filters als Band | ja |
| | `filterglas` | Filter auf hellem Grund mit Durchsicht und Glanzpunkt (0,78) | ja |
| | `filterglas-klar` | Durchsicht 0,66 (gewinnt über `filterglas`) | nein |
| | `zenit` | Spiegelglas mit dem Himmel der Welt | ja |
| | `knauf` ⚠ | Knauf am festen Spiegel, nur Vergleich (gewählt war: Schiene schmal und ruhig) | nein |
| | `faecher` | Fächer im Prisma | ja |
| | `faecher-stark` | Fächer kräftiger (gewinnt über `faecher`) | nein |
| | `kern` | heisser Kern für Rot und Blau auf hellem Grund | ja |
| | `kern-heiss` | Kern heisser (gewinnt über `kern`) | nein |
| | `weissbreit` | Weiss und Gelb auf hellem Grund so breit wie die Farben | ja |
| | `funken` | Funken des Treffers auf hellem Grund grösser | ja |
| | `naht` | Levelwechsel ohne leeres Brett | ja |
| | `startpuls` | Startpuls auf hellem Grund ohne milchige Teller | ja |
| | `nachgluehen` | längeres Nachglühen der Welle auf dem Steinbrett | ja |
| | `steinstoff` | Welle der Planeten und Sterne aus eigenem Stoff (begrenzte Variante, Risiko Bildzeit) | nein |
| | `atem` | tieferes Einatmen auf hellem Grund (laut Gutachten entbehrlich) | nein |
| P7b (19) | `startbild` | Startbildschirm «Sternbild über Noas Dorf» | ja |
| | `strahl-kurz` | Strahl endet vor dem Dorf (Entscheid 11, Fassung b; nur mit `startbild`) | nein |
| | `tippantwort` | Antwort auf den Tipp im selben Bild | ja |
| | `ein-titel` | nie zwei Schriftzüge zwischen Start und Menü | ja |
| | `prologrein` | kein Text über Text vom Menü in den Prolog | ja |
| | `kopfmarke` | Schriftzug als Sternbild klein im Kopf des Menüs | ja |
| P9b (20) | `reisetext` | Text und Leiste der Reise gehen beim Tipp in 400 ms | ja |
| | `landung` | Licht verblasst später, Brett glüht auf, erster Aufbau von der Mitte (Bahn und Tempo des Falls bleiben) | ja |
| | `schleier` | gleichmässiger Schleier statt Oval hinter dem Satz, 0,22 (alle Ankünfte, auch das Dorf) | ja |
| | `schleier-dicht` | Schleier 0,32 (gewinnt über `schleier`) | nein |
| | `kicker` | Kicker der Geschichte 11 px, 0,3 em, 86 Prozent | ja |
| | `scheiben` | Scheiben der Leiste als Glas | ja |
| | `vignette` | Vignette auf den Tagwelten 0,35 | ja |
| | `vignette-leicht` | Vignette 0,2 (gewinnt über `vignette`) | nein |
| P11 (21) | `menuekarte` | Sternkarte des Menüs wie die der Übersicht | ja |
| | `kopfgrund` | Hintergrund unter der Kopfzeile am Vulkan und bei den Planeten gedämpft, 0,35 (begrenzte Variante mit Risiko) | nein |
| | `kopfgrund-stark` | Dämpfung 0,55 (gewinnt über `kopfgrund`) | nein |
| | `abschluss-takt` | Abschluss einer Welt gestaffelt: Zahlen, Wagen, Stern | ja |
| | `abschluss-luft` | Hof des neuen Sterns frei vom Satz | ja |
| | `abschluss-klein` | bei niedrigen Schirmen Wagen neben dem Satz: keine verdeckte Brettreihe | ja |
| | `pille` | «Neue Bestzeit» ohne Rahmen, mit eigenem Auftritt | ja |
| | `sprachliste` | Sprachliste deckend und 16 pt vom Rand | ja |
| | `datenschutz-leise` | «Datenschutz» im Menü leiser | ja |
| | `kapsel-ruhig` | Kapsel unter der Karte: Glas dicht, nur die Zeichen gedämpft | ja |
| | `tafelzeile` | kein Wort allein in der letzten Zeile einer Tafel des Prologs | ja |
| Töne | `nein-schlag` | Schlag der Weigerung beim vollen Nein (16; nur mit `nein-voll`) | `toene` |
| | `landeton` | Glockenton des Sterns eine Oktave tiefer bei der Landung (20; nur mit `landung`) | `toene` |
| | `klang-wald`, `klang-meer`, `klang-wueste`, `klang-vulkan`, `klang-planeten`, `klang-sterne`, `klang-dorf` | Stoffklang der Lichtwelle je Welt (22) | `toene` |
| | `ticks` | ein Tick je Gruppe im Aufbau (22) | `toene` |
| | `ticks-trocken` | Ticks ungestimmt (gewinnt über `ticks`) | `toene` |
| | `abbautoene` | drei absteigende Töne im Abbau (22) | `toene` |
| | `abbautoene-tief` | eine Oktave tiefer, zwei Töne (gewinnt über `abbautoene`) | `toene` |

Bei `toene` gelten die Vorrangregeln: Man hört `ticks-trocken` und `abbautoene-tief`; die Grundfassungen hört man,
indem man sie einzeln nennt.

### Fehler ohne Schalter

Eindeutige Fehler werden ohne Namen behoben. Jeder steht im Ticket einzeln, mit Beleg vorher und nachher, und ist die
einzige erlaubte Abweichung im Pixelvergleich:

| Ticket | Fehler |
|---|---|
| 16 | F1 echter Füllring im Dorf über der Abdunklung |
| 17 | F1 Anflug der tippenden Hand · F2 «TIPPEN» beim Abschied blendet aus · F3 «Dorf überspringen» auf der letzten Karte · F4 Hand nach Menü und Übersicht · F5 zwei Polarsterne beim Warten auf den Wald |
| 21 | F1 zwei Kopfzeilen beim Öffnen der Übersicht · F2 leerer Himmel beim Schliessen · F3 Übersicht gleich wieder öffnen · F4 Grundlinie «POLARSTERN»/«STERNE» · F5 tote Angabe an `.ueb-haken` |

18, 19, 20 und 22 haben keinen Punkt ohne Schalter.

## CSS

- **Je Paket eine Datei:** `src/stil/w3-p9a.css`, `w3-p7c.css`, `w3-p10.css`, `w3-p7b.css`, `w3-p9b.css`,
  `w3-p11.css`, `w3-p8.css` (bleibt leer, wenn P8 nichts Sichtbares baut), in dieser Folge **als letzte** in
  `src/stil/index.css` importiert. Jede Regel hängt an der Klasse auf `<html>`: `html.w3-pille #solved > .best { … }`.
- **Vorhandene Stildateien ändert niemand,** ausser für einen Fehler ohne Schalter. Braucht ein Paket eine alte Regel
  anders, überschreibt es sie in seiner Datei hinter seiner Klasse.
- **Lehre aus der Nacharbeit (Ticket 14, Paket B): Vorsicht mit Geschwister-Selektoren an Klassen, die beim Tippen
  wechseln.** Eine Regel wie `#halten.drueckt ~ #fuehrung .teil { … }`, die `animation` oder `transition` eines
  Teils berührt, lässt dessen laufende Animation neu beginnen, sobald die Klasse wechselt: Die Hand flog bei jedem
  Tipp neu an. Darum: Solche Regeln treffen das Ganze (ein Element, eine Eigenschaft wie `opacity`), nie Teile mit
  eigener Animation (Kommentar `oberflaeche.css:132–135`); und wer in der Nähe von `#halten`, `#fuehrung`, `#band`,
  `body.is-solved` oder `html.im-fall` eine Regel schreibt, misst die Hand im Dorf je Bild gegen vorher (Werkzeug
  `uebergabe/werkzeug/nach-b-hand.mjs`). Dasselbe gilt für `html.w3-…`-Regeln mit höherer Spezifität als die alte
  Regel: Sie dürfen keine `animation` neu setzen, die schon läuft.
- Neue Elemente baut das Skript, nicht `index.html` (ohne Schalter steht kein neues Element im Dokument).
  **Ausnahme P7b:** Das Startbild muss vor dem ersten Skript stehen; sein Markup liegt fest in `#intro` und ist ohne
  Schalter `display: none`.

## Dateibesitz

Wer eine Funktion ändern müsste, die einem anderen Paket gehört, meldet es der Leitung, statt es zu tun.

| Datei | P9a (16) | P10 (18) | P7b (19) | P11 (21) | P7c (17) | P9b (20) | P8 (22) |
|---|---|---|---|---|---|---|---|
| `src/seite/eingabe.js` | Halten, Ringe, Zeiger, `roteWelle` | nur `makeInteractive` (Startpuls) | – | – | – | nur ein Aufruf von `starteRing` (Export) | – |
| `src/seite/kamera.js`, `src/drehwerte.js`, neu `src/kamerawerte.js` | alles | – | – | – | – | – | – |
| `src/seite/brett/feld.js` | `weigern` | – | – | – | – | – | – |
| `src/seite/brett/elemente.js`, `strahlen.js` | – | alles | – | – | – | – | – |
| `src/seite/brett/brett.js` | – | `steinwelle`, `STEIN_GLUT_GLSL` | – | – | Glühwürmchen im Hochbeet (`raisedBed`) | – | – |
| `src/seite/levelfluss.js` | – | `sprueh`, Naht im Wechsel (`updateFlow`), Einatmen | – | – | eine Zeile in `enterLevel` (Führung) | `enterLevel` und `waveDelay` (Aufbau von der Mitte) | Aufrufe in `celebration.start`, `changeLevel`, `enterLevel` |
| `src/loesungsplan.js`, `src/wechselplan.js` | – | alles | – | – | – | – | nur lesen |
| `src/seite/fuehrung.js` | Ring der Hand, «nicht dran», Schein, Bild | – | – | – | Band, Satzwechsel, Anflug, Modus im Bergwald | – | – |
| `src/seite/rezept.js`, `src/seite/geschichte/daten.js` | – | – | – | – | alles | – | – |
| `src/seite/geschichte/geschichte.js` | – | – | Naht in `choose`/`begin` | `toOverview`, `openOverview`, `closeOverview`, `resume` | `dorfEnde`, Anfang von `enter`, `skyOf`, `offer`, `skippable` | `travel`, `fall`, `anhalten`, eine Zeile in `fillCaption` | – |
| `src/seite/oberflaeche/ui.js` | `weiterLeuchte` | – | `init`, `start` | `KARTE`, `karteZeigen` | – | – | – |
| `src/seite/oberflaeche/menue.js` | – | – | Kopf (`.menue-kopf`, Titel) | `karteBild` | – | – | – |
| `src/seite/oberflaeche/uebersicht.js`, `sprachliste.js` | – | – | – | alles | – | – | – |
| `src/seite/oberflaeche/knopf.js` | – | – | nur aufrufen | – | – | – | – |
| `src/seite/bildschritte.js` | – | – | – | Glied `uKopf` | – | `uVignette` je Welt | – |
| `src/logik.js`, `src/daten/level.js` | nur für `kameraschritt` | – | – | – | nur lesen | – | – |
| `src/seite/ton.js`, neu `src/klangwerte.js` | ein Aufruf (`nein-schlag`) | – | – | – | – | Wahl `oktave` in `stern` | alles Übrige |
| `index.html` | – | – | `#intro`, eine Zeile im Kopf-Skript | – | – | – | – |

**Geteilte Dateien, in die jedes Paket nur anfügt** (beim Zusammenführen gilt die Vereinigung): `src/texte/de.json`
und `en.json` (eigene Schlüssel, feste Form über `tools/texte.mjs`), `tests/alle.mjs` (eine Zeile je neuem Test:
`kamerawerte` aus 16, `klangwerte` aus 22). **Niemand:** `welle3.js`, `index.css`, vorhandene Stildateien,
`src/spielstand.js`, `icons/`, `store/`, `android/`, `sw.js`, vorhandene Werkzeuge unter `uebergabe/werkzeug/`
(neue bekommen den Namen des Pakets vorn: `p9a-…`).

## Regeln für alle Aufträge

1. **Nur das Handy.** Massgeblich ist hochkant **393 × 873** bei Pixeldichte 2,75 (Poco); dazu **360 × 640** und
   **Handy quer** (844 × 390), wo es zählt (das Ticket sagt, wo), sonst je ein Standbild als Beleg, dass nichts
   bricht. Keine Aufnahmen und Tests im Desktopformat.
2. **Kein Bildvergleich gegen die Referenzen,** niemand schreibt Referenzbilder (`--write`). Sie sind veraltet und
   werden erst nach Welle 3 neu geschrieben.
3. **Alt bleibt Standard und pixelgleich: Pixelvergleich ohne Schalter.** Dieselben Standbilder mit stehender Zeit
   (`?t=12`), Format Poco, PNG, einmal von der Basis (`feature/aussehen` zum Start des Pakets) und einmal vom eigenen
   Stand **ohne** `?w3=`: **Abweichung 0** in jedem Bild, ausser bei den aufgeführten Fehlern (je einzeln belegt).
   Vorbilder: `uebergabe/werkzeug/fest2-gleich.mjs` mit `fest2-vergleiche.mjs` (auch berechnete Stile),
   `steine-gleich.mjs`. **Wo eine Animation an einer Klasse hängt** (Hand, Band, Karte, Start, Kopfzeile, Übersicht),
   reicht das Standbild nicht: dazu eine **Zeitspur** in echter Zeit (Deckkraft, Lage oder `currentTime` je Bild,
   ohne Schalter gegen die Basis; Vorbilder `fest2-zeit.mjs`, `nach-b-hand.mjs`). Standbilder mit fester Uhr sehen
   nicht, wann eine Animation beginnt.
4. **Nur Deutsch,** dazu der Test `texte`. Neue Texte stehen in `de.json` **und** `en.json` unter eigenen Schlüsseln;
   vorhandene Schlüssel ändert niemand. Je neuer Fläche mit Text ein Standbild auf Englisch mit dem längsten Text.
5. **Node-Tests des geänderten Teils** als leichte Läufe: `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node
   tests/alle.mjs <name> …`; für jedes Paket mindestens `logic`, `testschnittstelle`, `texte`, `typecheck`. **Jeder
   neue Test mit Mutationsgedanken:** Das Ticket oder der Bericht nennt je Test die Änderung am Code, bei der er rot
   wird, und der Umsetzer hat sie einmal ausprobiert.
6. **Proben:** leichte (ohne Zeitmessung) lässt der Umsetzer laufen; Proben mit Bildzeiten (`geschichte-probe`,
   `brett-probe`, `start-probe`) **nur der Reviewer, allein** (`GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30
   900 node tests/geschichte-probe.mjs --dorf --handy`), ohne Schalter und mit dem Kurznamen des Pakets. Eine einzelne
   Lücke über 100 ms zählt nur, wenn sie auf der Basis nicht kommt. Alles über `tools/leise.sh`; ein Lauf, der lange
   wartet, kann von einem gleichrangigen überholt worden sein (`STAND.md`): dann nachsehen, nicht blind neu starten.
7. **Ruhe-Bildrate und Bildtakt dürfen nicht leiden.** In Ruhe bleibt es bei 30 Bildern je Sekunde, und nichts
   Neues läuft je Bild, solange nichts zu sehen ist (kein Dauerlauf, der die Ruhe verhindert). Kein neues
   Shaderprogramm im Spiel ohne Vorwärmen; keine neuen Abhängigkeiten; kein `backdrop-filter`.
8. **Das Dorf ohne Sackgasse.** Nach jedem Umbau an Führung, Band oder Geschichte läuft das Dorf von Übung 1 bis in
   den Bergwald durch, auch über Menü, Übersicht, «Dorf überspringen» und Neuladen mitten in einer Übung; der
   Spielstand bekommt kein neues Feld (Test `speicher`).
9. **«Weniger Bewegung» und stehende Zeit (`?t=`):** Neues, das läuft, steht dort sofort im Endzustand;
   Rückmeldungen ohne Weg bleiben.
10. **Keine Schrift unter 11 px.**
11. **Töne zählen erst nach der Hörprobe am Poco** (Ticket 22): jeder einzeln schaltbar, tragende Anteile über
    400 Hz, über `audio.muted` stumm, in keinem Paket-Kurznamen.
12. **Entscheide des Nutzers gelten:** Die Kante der Spiegel bleibt die dunkelste Stufe; Filter und Kombinator
    behalten ihre Form; Menü und Übersicht behalten die Sternkarte; im Bergwald die zwei gewählten Sätze und kein
    Satz zur Geste; die Rückfahrt der Kamera im Lösungsmoment bleibt weg; kein Paket «Kristall und Glas», keine
    Haptik, kein Desktop. Abgewählt aus Welle 2 und **nicht durch die Hintertür:** `namen`, `schliessen`, `glocke`,
    `zeit-best`, `zeit-gross`, `rueckfahrt`, `blende-lang`, `lang`, `kegel2`, `schild`, `nicken`, `strichring`,
    `kopf-ohne-grad`, `kicker-400`. Was eines davon streift, trägt ⚠ (heute: `waldhand`, `rezept-bleibt`, `knauf`,
    `kameraschritt`).
13. **Ein Agent ist nie die Abnahme.** Umsetzer und Reviewer belegen; gewählt wird vom Nutzer an der Vorschauseite
    und am Poco, Töne am Ohr.

## Was jeder Umsetzer abliefert

- **Commits im eigenen Branch,** je Punkt des Tickets einer, deutsch, im Stil des Verlaufs. Kein Merge, kein Push,
  keine Referenzbilder; `STAND.md`, `spec.md` und `CLAUDE.md` nicht ändern.
- **Belege nach `.scratch/aussehen/uebergabe/welle-3/<paket>/`** (`p9a`, `p7c`, `p10`, `p7b`, `p9b`, `p11`, `p8`):
  die Zahlen des Pixelvergleichs ohne Schalter (je Bild die Abweichung) und die Zeitspuren (Regel 3); je Name Bilder
  oder Filme vom Handy **vorher gegen nachher**, wie im Ticket unter «Beleg» verlangt, Varianten nebeneinander;
  `masse.json` mit Soll und Ist, wo das Ticket Masse nennt.
- **Antwort an die Leitung (höchstens 25 Zeilen):** Commits; was gebaut ist und was nicht; Ergebnis der Tests samt
  der ausprobierten Mutationen; wo ein Wert des Tickets nicht aufging (beide Zahlen); was nur am Poco oder am Ohr zu
  klären ist. Die Vorschauseite baut die Leitung.

## Punkt des Zuschnitts → Ticket, Name

| Paket im Zuschnitt | Punkt | Ticket | Name |
|---|---|---|---|
| P9a | Knopf «Sicht zurück»; Lage neben «Dorf überspringen» bei 360 pt | 16 | `sicht`, `sicht-band` |
| | weiche Raste, Schwung | 16 | `raste`, `raste-weit`, `schwung` |
| | echter Füllring im Dorf über der Abdunklung | 16 | F1 |
| | Füllring mit demselben Anfang wie der vorgezeigte; Ring beim Aufsetzen als ein Zeichen | 16 | `aufsetzring` |
| | eigene Form für «Nein» | 16 | `nein-doppelt` |
| | «jetzt nicht» ohne Rot; volles «Nein» in Übung 1, Schritt 2 | 16 | `jetztnicht`, `nein-voll`, Ton `nein-schlag` |
| | rote Welle endet am Brettrand | 16 | `wellenrand` |
| | «Weiter» auf der Karte ruft wie im Band | 16 | `weiterruf` |
| | Entscheid 5: Kamera als eigener Schritt | 16 | `kameraschritt` ⚠ |
| P7c | ein Tipp in den Bergwald, neuer Satz am Dorfende, Glühwürmchen | 17 | `uebergabe`, `uebergabe-ruhig`, `wuermchen` |
| | Sätze `fuehrung.wald.1` und `.2` | 17 | `waldsatz` |
| | Hand zeigt die Gesten im ersten Level (Vorschlag ohne Satz) | 17 | `waldhand` ⚠ |
| | Anflug der tippenden Hand | 17 | F1 |
| | kein Wort allein auf der dritten Zeile des Bands | 17 | `bandzeile`, `weiter-unten` |
| | Rezept in Übung 4 durchgehend | 17 | `rezept-bleibt` ⚠ |
| | Satzwechsel erst nach dem Wackeln | 17 | `nachwackeln` |
| | Einstiegssatz und Abschied im Dorf lesbar vor hellen Bergen | **20** | `schleier`, `schleier-dicht` (17 gibt dem Abschied mit `uebergabe` nur die Gestalt, an der die Regel greift) |
| | «TIPPEN» beim Abschied blendet aus | 17 | F2 |
| P10 | Mindestgrössen; Fächer; Himmel im Spiegelglas; Funken; Wechsel; Startpuls; Einatmen (Spec) | 18 | `fein`, `faecher`, `faecher-stark`, `zenit`, `funken`, `naht`, `startpuls`, `atem` |
| | heisser Kern Rot und Blau; Weiss und Gelb breit | 18 | `kern`, `kern-heiss`, `weissbreit` |
| | Filter mit Durchsicht und Glanzpunkt; Filterring als Band | 18 | `filterglas`, `filterglas-klar`, `filterband` |
| | roter Rand des festen Spiegels im Kegel kräftiger | **16** | `nein-voll` (dieselbe Funktion `weigern` in `feld.js`) |
| | Welle der Planeten und Sterne aus eigenem Stoff neben dem längeren Nachglühen | 18 | `steinstoff`, `nachgluehen` |
| P7b | Startbild, Tippzeit, App-Zeichen (Spec); Entscheid 11 | 19 | `startbild`, `strahl-kurz`; App-Zeichen als Dateien ohne Schalter |
| | nie zwei Schriftzüge; Schriftzug im Kopf des Menüs | 19 | `ein-titel`, `kopfmarke` |
| | Antwort auf den Tipp im selben Bild | 19 | `tippantwort` |
| | kein Text über Text vom Menü in den Prolog | 19 | `prologrein` |
| P9b | Text der Reise blendet beim Tipp | 20 | `reisetext` |
| | Stern verblasst später, Brett glüht auf, Aufbau von der Mitte | 20 | `landung` |
| | Glockenton eine Oktave tiefer | 20 | Ton `landeton` |
| | Schleier statt Oval, auch am Einstieg ins Dorf | 20 | `schleier`, `schleier-dicht` |
| | Kicker; Scheiben der Leiste; Vignette der Tagwelten | 20 | `kicker`, `scheiben`, `vignette`, `vignette-leicht` |
| P11 | Sternkarte des Menüs | 21 | `menuekarte` |
| | Kopfzeile am Vulkan und bei den Planeten | 21 | `kopfgrund`, `kopfgrund-stark` |
| | Abschluss gestaffelt; Hof frei; Pille; 360 × 640 | 21 | `abschluss-takt`, `abschluss-luft`, `pille`, `abschluss-klein` |
| | Sprachliste; «Datenschutz» | 21 | `sprachliste`, `datenschutz-leise` |
| | abgeblendete Kapsel unter der Karte | 21 | `kapsel-ruhig` |
| | zwei Kopfzeilen beim Öffnen; leerer Himmel beim Schliessen; Grundlinie | 21 | F1, F2, F4 |
| P8 | Stoffklang je Welt und Dorf | 22 | `klang-…` (sieben) |
| | Ticks im Aufbau, drei Töne im Abbau | 22 | `ticks`, `ticks-trocken`, `abbautoene`, `abbautoene-tief` |

**Dazu aus `STAND.md` und den Gutachten, nicht im Zuschnitt:** «Dorf überspringen» auf der letzten Karte (17, F3),
Hand nach Menü und Übersicht (17, F4), zwei Polarsterne (17, F5), Übersicht 1,8 s nicht wieder zu öffnen (21, F3),
`.ueb-haken` (21, F5), Tafel 4 «ein.» allein (21, `tafelzeile`).

## Abweichungen von Spec und Zuschnitt

- **16:** `aufsetzring` als Bahn bei 36 px statt des Bodenrings der Spec (0,65 Einheiten, 28 px); «Sicht zurück»
  nutzt den vorhandenen Rückflug; `kameraschritt` als ⚠-Variante; der rote Rand im Kegel kommt aus P10 hierher.
- **17:** Übergabe heute 15,54 s (Spec: 14,8 s; es gilt das Gutachten); `waldsatz` mit Messpflicht, weil das Band in
  Level 2 Steine der vorderen Reihen decken kann; drei Fehler zusätzlich (F3 bis F5); eigener Schlüssel
  `geschichte.dorf.endeLicht`; «lesbar vor hellen Bergen» baut 20.
- **18:** Masse nach sichtbarer Breite ab 0,03 (Filterband 0,03 statt 0,02 der Spec: Regel `SCHIENE` im Code); `naht`
  ohne Überlappen zweier Bretter (das gibt der Code nicht her: Das neue Brett entsteht erst, wenn das alte weg ist),
  stattdessen ohne leeres Bild dazwischen.
- **19:** «bereit» heute 3,88 s (Spec: 4,3 s); Markup in `index.html` und eine Zeile im Kopf-Skript; kein SVG-Filter
  (der Prototyp hat einen); App-Zeichen ohne Schalter als Dateien.
- **20:** Aufglühen über die vorgewärmten Ringe statt über die Lichtwelle (deren Uhr liefe weiter); Schleier als
  Farbe von `#story` statt als neues Element.
- **21:** `kopfgrund` dämpft das Bild im letzten Bildschritt, statt Lava oder Planet zu verschieben; `abschluss-klein`
  setzt den Wagen neben den Satz; zusätzlich `tafelzeile`, F3, F5.
- **22:** eine Rauschquelle kommt dazu (heute gibt es nur Sinustöne); Abbautöne nicht beim Neustart; ein
  aufgenommenes Geräusch wäre ein eigener Auftrag.

## Für später vorgemerkt (nicht in Welle 3)

«Das Dorf leuchtet» im Satz der Welten; eine Glasdichte und eine Schriftleiter für alles; Legende über gesperrter
Welt, unteres Drittel der Dorfseite, Titel beim Wischen der Übersicht; Reste zu Steinen und Licht aus Ticket 18,
«Nicht im Umfang»; `position: relative` an `#solved-satz`; Warteschlange von `tools/leise.sh`.

## Offen (entscheidet der Nutzer, alles an der Vorschau, nichts sperrt den Bau)

| Nr. | Frage | Ticket |
|---|---|---|
| 1 | Entscheid 11: Strahl bis ins Dorf (`startbild`) oder vorher enden (`strahl-kurz`)? Welches App-Zeichen? | 19 |
| 2 | Entscheid 5: Kamera als eigener Schritt im Dorf (`kameraschritt`) oder weiter eine Zeile? | 16 |
| 3 | Die ⚠-Vorschläge: Hand im ersten Level ohne Dorf (`waldhand`), Rezept bleibt in Übung 4 (`rezept-bleibt`), Knauf (`knauf`) | 17, 18 |
| 4 | Landung: Erkennt der Nutzer den abgenommenen Fall wieder? | 20 |
| 5 | Kopfzeile am Vulkan: Dämpfung im Bild annehmbar, oder lieber so lassen? | 21 |
| 6 | Töne: jeder Klang am Ohr; Abbautöne auch beim Neustart? | 22 |

## Comments
