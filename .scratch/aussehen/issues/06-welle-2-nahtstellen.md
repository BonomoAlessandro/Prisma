# 06: Welle 2, Nahtstellen (gilt für P6a, P6b, P7, P5, P6c)

**Spec:** ../spec.md (Abschnitte «Handy zuerst», «Der untere Rand als ein Stück», «Welle 2», «Vorgehen») · Stand und
Entscheide: ../STAND.md · Vorbild für die Form: `00-nahtstellen.md` (Welle 1)

**Status:** ready-for-agent

**Blocked by:** nichts (Welle 1 ist Standard, `?nach=` und `?schiene=` sind entfernt; Basis `feature/aussehen` @ 536c3c9)

**Blocks:** 07 (P6a), 08 (P6b) und die Tickets für P7, P5, P6c (noch nicht geschrieben)

**Gilt vor den Einzeltickets, wo beide sich widersprechen.** Der Nutzer hat am 23.12.2026 den neuen Zuschnitt der
Welle 2 freigegeben («ja baue welle 2 im neuen zuschnitt»): V2, P6a, P6b, P7, P5, P6c.

## Worum es geht

Fünf Pakete bauen an denselben Flächen des Handys: am unteren Rand (Knöpfe, Band, «Gelöst»), an der Bühne des
Einstiegs, an der Führung im Dorf und an der Kopfzeile. Dieses Blatt legt fest, wem welche Datei gehört, wie die
Varianten hinter Schaltern stehen (Alt bleibt Standard, bis der Nutzer wählt), welche Bausteine P6a für die anderen
liefert und was jeder Umsetzer abgibt. Zahlen stehen je einmal in der Wertetabelle des Tickets, das sie baut; hier
steht nur die Schnittstelle.

## Reihenfolge

| Platz | Paket | Ticket | Hängt ab von | Branch und Arbeitskopie |
|---|---|---|---|---|
| 0 | V2 (Textseite, Hörprobe, Aufnahme mit Haltezeit) | macht die Leitung | – | – (nur `uebergabe/`) |
| 1 | P6a Knöpfe und unterer Rand | 07 | – | `feature/aussehen-p6a`, `../prisma.worktrees/p6a` |
| 2 | P6b «Gelöst» als Glaskarte | 08 | 07 (Bausteine, Schaltermodul, Kapsel) | `feature/aussehen-p6b`, `../prisma.worktrees/p6b` |
| 3 | P7 Einstieg | folgt | 07 (Bausteine) | `feature/aussehen-p7` |
| 4 | P5 Dorf | folgt | 07, 08 (eine Zeile in `eingabe.js`), P7 (Einstieg ins Dorf) | `feature/aussehen-p5` |
| 5 | P6c Kopfzeile | folgt | 08 (`ui.js`) | `feature/aussehen-p6c` |

Zusammengeführt wird in dieser Reihenfolge nach `feature/aussehen`, je nach dem Review, von der Leitung. P6b und P7
können nebeneinander laufen, sobald 07 zusammengeführt ist (sie teilen nur `geschichte.js`, nach Funktionen getrennt,
und die Textdateien). Kein Umsetzer führt zusammen oder pusht.

## Schalter in der Adresse

**Ein Modul, ein Parameter, je Teil ein Name.** Vorbild ist `src/seite/nacharbeit.js` aus Welle 1 (Stand eadadfe,
entfernt mit 4c2b6f0).

- **Modul `src/seite/welle2.js`** (legt P6a als ersten Teil an). Erster Import `./konfiguration.ts`; `szene.js`
  importiert es als Erstes (dieselbe Stelle der Ladekette wie früher `nacharbeit.js`; der Test der Ladekette in
  `tests/logic.test.mjs`, Block «Module», verlangt beides). Es liest **`?w2=<liste>`** (Namen mit Komma getrennt),
  löst Kurznamen auf und setzt **vor dem ersten Bild** je aktivem Namen die Klasse `w2-<name>` auf `<html>`.
  Ausgeführte Funktion: **`welle2(name)`** gibt `true`, wenn der Teil an ist. Gerüst (verbindlich in der Wirkung, nicht
  im Wortlaut):

  ```js
  import './konfiguration.ts'; // Reihenfolge beim Laden: nach der Konfiguration, vor der Szene
  const KURZ = { p6a: ['knoepfe', 'namen'], toene: ['tastenton'] }; // je Paket eine Zeile dazu
  KURZ.neu = ['p6a'].flatMap((p) => KURZ[p]);                        // alle Pakete in der empfohlenen Fassung, ohne Töne
  const an = new Set((new URLSearchParams(globalThis.location?.search ?? '').get('w2') ?? '')
    .split(',').filter(Boolean).flatMap((n) => KURZ[n] ?? [n]));
  for (const n of an) globalThis.document?.documentElement.classList.add(`w2-${n}`);
  export const welle2 = (name) => an.has(name);
  ```

- **«Aus» heisst: der Name fehlt.** Ohne `?w2=` läuft kein neuer Zweig, steht keine Klasse auf `<html>`, und das Spiel
  ist Bild für Bild das von 536c3c9 (Beleg: Pixelvergleich, unten). Ein unbekannter Name tut nichts.
- **Varianten sind eigene Namen**, keine Wertepaare (`zeit-best`, nicht `zeit=best`). Schliessen zwei einander aus,
  nennt das Ticket, welcher gewinnt.
- **Kurznamen:** `p6a`, `p6b`, `p7`, `p5`, `p6c` schalten alle sichtbaren Teile des Pakets in der **empfohlenen**
  Fassung ein; `neu` alle Pakete zusammen; **`toene`** alle Töne der Welle 2.
- **Töne stehen nie in einem Paket-Kurznamen.** Jeder Ton hat einen eigenen Namen (`tastenton`, `glocke`, …), damit der
  Nutzer das Sichtbare an der Vorschau wählen kann und die Töne erst nach der Hörprobe am Poco zählen.
- **CSS:** Jede Variante hängt an der Klasse auf `<html>` (`html.w2-knoepfe #controls { … }`). Das Modul läuft, bevor
  eine der betroffenen Flächen sichtbar wird (Knöpfe, «Gelöst», Band, Menü und Übersicht sind bis zum Start verborgen
  oder noch nicht gebaut, der Startbildschirm deckt alles). Darum **kein** dritter Leser in den Inline-Skripten von
  `index.html` (der Test erlaubt genau zwei, je unter 80 Zeilen).
- **JavaScript:** `if (welle2('karte')) …` an der Stelle, die sich ändert; der alte Zweig bleibt wörtlich stehen.
- **Werkzeuge und Proben** bekommen die Schalter über `PRISMA_SCHALTER='w2=p6a'` (`seite()` in
  `tools/spielserver.mjs`). `w2` ist in der Adresse frei (vergeben sind `sky, t, spiegel, ruhetakt, ruhepunkte, takt,
  diag, wagen, alles, sprache, perf, nointro, noadapt, ohnevorbereitung, ohnestrahl, ohneleuchten`); `?alles` und
  `?sprache` schreiben die Adresse um und lassen `w2` wörtlich stehen.
- **Nach der Wahl ohne Rest:** Ein Aufräumauftrag (Leitung) sucht `welle2(` und `.w2-`, zieht das Gewählte in die
  Grundregeln und in die alten Dateien, löscht das Abgewählte, das Modul, den Import in `szene.js` und die Dateien
  `src/stil/w2-*.css`. Darum: jeder neue Zweig steht hinter genau einem Namen, nie hinter einer Verknüpfung.

### Namen je Paket

| Paket | Name | Was er einschaltet | Im Kurznamen |
|---|---|---|---|
| P6a | `knoepfe` | Zustände aller Knöpfe, Ring am Tipp-Punkt, Kapsel mit neuen Zeichen, Band auf 80, «Überspringen» in der Neben-Form, Neustart-Pfeil | `p6a` |
| P6a | `namen` | Namen der Knöpfe einmal je Spielstand als Zeile über der Kapsel | `p6a` |
| P6a | `schliessen` | «Schliessen» der Übersicht unten statt oben rechts | – (Wahl an der Vorschau) |
| P6a | `tastenton` | Tastenton, für Hauptknöpfe eine Terz höher | `toene` |
| P6b | `karte` | «Gelöst» als Glaskarte samt Auftritt, Zählen, Aufleuchten von «Weiter», Kapsel tritt zurück; Zeit klein hinter den Drehungen; Abschluss mit Satz und Linie | `p6b` |
| P6b | `zeit-best`, `zeit-gross` | Zeit nur bei neuer Bestzeit bzw. so gross wie heute (ändern `karte`) | – |
| P6b | `welt-wagen` | zu `karte`: Abschluss einer Welt mit dem Kleinen Wagen (ohne ihn: nur Satz und Linie) | `p6b` |
| P6b | `rueckfahrt` | Kamera weicht am Abschluss einer Welt um 3 % zurück | – (Versuch) |
| P6b | `dorf-satz`, `dorf-uebersicht` | Im Dorf ein Satz statt Zeit und Drehungen; Bestwerte der Übungen auch in der Übersicht weg | – (Entscheid 6, Textseite) |
| P6b | `glocke` | Glockenton, wenn die Karte steht | `toene` |
| P7, P5, P6c | legen ihre Tickets fest | – | je `p7`, `p5`, `p6c` |

## Dateibesitz

**Grundsatz: Bis zur Wahl bleiben die vorhandenen Stildateien unberührt.** Jedes Paket schreibt seine Varianten in
eine eigene neue Datei `src/stil/w2-<paket>.css` (alle Regeln hinter `html.w2-…`) und hängt in `src/stil/index.css`
eine Importzeile an (am Ende, in der Reihenfolge der Pakete). Damit ist «ohne Schalter Abweichung 0» für den Stil von
selbst erfüllt, und zwei Pakete stossen im Stil nie zusammen. Der Test «Build: der Stil enthält die Teile aus
`src/stil/`» liest die Liste aus `index.css`.

| Datei | P6a | P6b | P7 | P5 | P6c |
|---|---|---|---|---|---|
| `src/seite/welle2.js` | legt an | eine Zeile in `KURZ` | eine Zeile | eine Zeile | eine Zeile |
| `src/seite/szene.js` | eine Zeile (erster Import) | – | – | – | – |
| `src/stil/baustein.css` (neu, bleibt) | **besitzt** | – | – | – | – |
| `src/stil/w2-p6a.css` … `w2-p6c.css` (neu, fallen beim Aufräumen weg) | eigene | eigene | eigene | eigene | eigene |
| `src/stil/index.css` | zwei Zeilen | eine Zeile | eine Zeile | eine Zeile | eine Zeile |
| `src/stil/oberflaeche.css`, `geschichte.css`, `menue.css`, `uebersicht.css`, `grund.css`, `sprachliste.css`, `start.css` | – | – | – | – | – |
| `index.html` | – (alles Neue baut das Skript) | – | `#story`, nur wenn nötig | – | Block `#hud` |
| `src/seite/oberflaeche/knopf.js` (neu) | **besitzt** | ruft auf | ruft auf | ruft auf | – |
| `src/seite/oberflaeche/sprachliste.js` | eine Zeile (erster Import) | – | – | – | – |
| `src/seite/oberflaeche/ui.js` | – | `showSolved`, `geloestTexte`, `hideSolved`, neu `weiterLeuchte`, eine Zeile in `advance`, in `sprachwechsel` nur «Gelöst» | – | – | `showHud`, `hudTexte`, `showGoal`, `wechsel` |
| `src/seite/levelfluss.js` | – | in `celebration` die Stellen am Akkord und bei `ui.showSolved`, dazu das Zurücksetzen | Einstieg (`enterLevel`), nur wenn nötig | – | – |
| `src/seite/eingabe.js` | – | eine Zeile beim Tipp aufs gelöste Brett (`pointerup`, bei `geloestRing`) | – | der Rest (langes Drücken, Hand) | – |
| `src/seite/ton.js` | `audio.taste()` | `audio.glocke()` | eigene Funktionen | eigene Funktionen | – |
| `src/seite/kamera.js` | – | ein Faktor (`rueckfahrt`) | – | – | – |
| `src/seite/geschichte/geschichte.js` | – (nutzt `story.see`/`seen` unverändert) | `solvedText`, neu `geloestStufe`, der Aufruf von `fillPath` in der Reise | Prolog, Angebot, Einstieg ins Dorf | – | `hudText` |
| `src/seite/geschichte/buehne.js`, `daten.js` | – | – | **besitzt** | – | – |
| `src/seite/oberflaeche/uebersicht.js` | – | Werte der Übungen (`dorf-uebersicht`) | – | – | – |
| `src/seite/fuehrung.js`, `rezept.js`, `src/logik.js`, `src/daten/level.js` | – | – | – | **besitzt** | – |
| `src/texte/de.json`, `en.json` | `steuerung.kurz.*` | `geloest.dorf.*` | eigene Schlüssel | eigene Schlüssel | eigene Schlüssel |
| `src/spielstand.js` | – | – | – | – | – |
| `tests/` | nur Prüfungen des eigenen Teils | ebenso | ebenso | ebenso | ebenso |
| `.scratch/aussehen/uebergabe/werkzeug/` | neue Dateien `p6a-*` | `p6b-*` | `p7-*` | `p5-*` | `p6c-*` |

### Geteilte Dateien und die Regel fürs Zusammenführen

- **`welle2.js`, `index.css`, Textdateien, `ton.js`:** Jedes Paket fügt nur an (eine Zeile in `KURZ`, eine
  Importzeile, eigene Schlüssel, eine Funktion am Ende von `audio`). Beim Zusammenführen gilt die Vereinigung, in der
  Reihenfolge der Pakete. Die Textdateien bleiben in der festen Form (`tools/texte.mjs`, Test `texte`).
- **`ui.js`, `geschichte.js`, `levelfluss.js`, `eingabe.js`:** nach Funktionen getrennt (Tabelle). Wer eine fremde
  Funktion ändern müsste, meldet es der Leitung, statt es zu tun.
- **Vorhandene Stildateien:** niemand. Braucht ein Paket eine Regel, die den alten Zustand ändert (etwa ein
  Schwebezustand, der am Handy hängen bleibt), überschreibt es sie in seiner `w2-`Datei hinter seiner Klasse.
- **`index.html`:** nur P6c (`#hud`) und allenfalls P7 (`#story`). P6a und P6b bauen neue Elemente im Skript, damit
  die Datei frei bleibt und ohne Schalter kein neues Element im Dokument steht.
- **Werkzeuge unter `uebergabe/werkzeug/`:** vorhandene Dateien ändert niemand (auch nicht `spiel.mjs`, `film.mjs`,
  `welle2-filme.sh`). Neue Szenen kommen in neue Dateien mit dem Namen des Pakets vorn.

## Gemeinsame Bausteine (liefert P6a, Werte in 07, Wertetabelle)

| Baustein | Schnittstelle | Wert aus dem Konzept | Wer ihn braucht |
|---|---|---|---|
| Glas | Klasse `.glas`; Variablen `--glas`, `--glas-rand` | Fläche rgba(8, 8, 16, 0.8), Rand 1 px rgba(232, 230, 240, 0.26), keine Unschärfe | P6a (Kapsel), P6b (Karte), P5 (Band), P7 |
| Hauptknopf | `.k-haupt`; zweizeilig `.k-haupt.k-zwei` | Pille 48 px hoch (zweizeilig 64), Schrift 13 px, Gewicht 400, Sperrung 0,16 em, Fläche rgba(10, 10, 24, 0.88), Rand 1 px rgba(255, 255, 255, 0.72) | P6b («Weiter»), P7 («Mit Noa üben») |
| Nebenknopf | `.k-neben` | gleiche Form, leiser Rand (wie Glas) | P6a («Überspringen»), P7 |
| Leiser Knopf | `.k-leise` | nur Schrift, Tippfläche 44 px | P7 («Gleich in den Wald»), P5 |
| Runder Knopf | `.k-rund` | 44 px, gedrückt 90 % und Scheibe 14 % Weiss | P6a |
| Gedrückt | Klasse `.gedrueckt`, setzt `knopfwerk` an jedem Knopf selbst | 96 % und hellere Fläche in 70 ms, zurück in 260 ms, Überschwingen höchstens 2 % | alle, ohne eigenes Zutun |
| Ring am Tipp-Punkt | `knopfwerk.ring(x, y)` (Koordinaten des Zeigers, `clientX`/`clientY`) | 64 px, klingt 150 ms nach | P6a (jeder Knopf, von selbst), P7 (Tippen auf der Bühne), P5 |
| Aufleuchten | `knopfwerk.leuchte(el, ms = 300)` | einmal, 300 ms | P6b («Weiter»), P7 |
| Tastenton | `audio.taste(hoeher = false)` | ein Ton, für Hauptknöpfe eine Terz höher | P6a (jeder Knopf, von selbst) |

Regeln dazu:

- **Gold bleibt der Führung und Noa** (`.fuehrung-weiter`, Kegel, Hand). Die Bausteine haben keine goldene Stufe;
  ob «Mit Noa üben» Gold trägt, entscheidet das Ticket P7 (Widerspruch in ../kritik/nutzer.md).
- **Die Baustein-Klassen wirken ohne Schalter** (sie hängen an keinem alten Element). Ein Paket setzt sie im Skript,
  **nur wenn sein Schalter an ist** (`el.classList.toggle('k-haupt', welle2('karte'))`); nach der Wahl wandern sie ins
  Dokument.
- **Vorrang:** Die alten Regeln hängen an Kennungen (`#solved button`, `#controls button`, `#story .actions button`).
  Damit eine Baustein-Klasse sie ohne Zutun schlägt, schreibt P6a die Bausteine mit dem Vorrang-Kniff
  `:not(#x#x)` (zählt wie zwei Kennungen, trifft jedes Element). Er fällt beim Aufräumen weg.
- **Keine Haptik an Knöpfen.** Die Vibration bleibt ungeprüft (im Browser stumm).
- **Name im Skript: `knopfwerk`**, nicht `knopf` (die Proben benutzen `knopf` als Namen; Test `testschnittstelle`,
  Welle 1 musste `nach()` deshalb umbenennen).

## Regeln für alle Aufträge

1. **Nur das Handy.** Massgeblich ist hochkant 393 × 873 Punkte bei Pixeldichte 2,75 (Poco; dort ist `SEITE` 1,375,
   und nur dort zeigt sich, ob eine Lage aus dem Skript richtig umgerechnet ist: `clientX`, `getBoundingClientRect`
   und `innerWidth` messen in Pixeln des Layouts, also Oberfläche mal `SEITE`). Masse zählen in Punkten bei 393 Breite,
   Höhen ab dem unteren Rand ohne Sicherheitsrand. **Handy quer und Desktop behalten ihre Anordnung**; dort genügt je
   ein Standbild als Beleg, dass nichts bricht. Keine Filme und Tests im Desktopformat.
2. **Kein Bildvergleich gegen die Referenzen.** Sie sind seit der Nacharbeit veraltet und werden erst nach Welle 3 neu
   geschrieben (Nutzer, 23.12.2026). Niemand schreibt Referenzen (`--write`).
3. **Stattdessen der Pixelvergleich ohne Schalter:** dieselben Standbilder mit stehender Zeit (`?t=12`), Format Poco,
   verlustfrei (PNG), einmal von der Basis (Arbeitskopie von `feature/aussehen`) und einmal vom eigenen Stand, **ohne**
   `?w2=`. Verlangt ist **Abweichung 0** in jedem Bild. Vorbild: `uebergabe/werkzeug/steine-gleich.mjs` (aufnehmen,
   vergleiche, `WT=<pfad>`). Welche Bilder, steht im Ticket.
4. **Node-Tests des geänderten Teils**, als leichte Läufe (`LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node
   tests/alle.mjs <name> …`). Für jedes Paket der Welle 2 mindestens `logic` (Ladekette, Stil im Build, Gerüst von
   `index.html`), `testschnittstelle`, `texte`, `typecheck`.
5. **Proben als Handy**, mit dem Schalter (`PRISMA_SCHALTER`): leichte lässt der Umsetzer laufen
   (`sprachwechsel-probe.mjs`), die mit Bildzeiten (`geschichte-probe.mjs --handy` bzw. `--groesse 393x873 --dpr 2.75`,
   `brett-probe.mjs`) **nur der Reviewer**, allein, und nur, wenn die Änderung den Bildtakt berühren kann. Eine
   einzelne Lücke über 100 ms zählt nur, wenn sie auf der Basis nicht kommt.
6. **Texte deutsch und englisch unter eigenen Schlüsseln**, bis der Nutzer gewählt hat. Vorhandene Schlüssel ändert
   niemand. Der Test `texte` verlangt, dass jeder Schlüssel im Code genannt wird (auch hinter einem Schalter) und in
   beiden Sprachen steht. Je neuer Fläche **ein Standbild auf Englisch mit dem längsten Text**.
7. **Keine Schrift unter 11 px.** Die Werte der lesbaren Schrift (17.12.2026) bleiben.
8. **Töne zählen erst nach der Hörprobe am Poco.** Jeder Ton einzeln schaltbar, in A-Dur wie die übrigen, mit Anteil
   über 400 Hz, über `audio._bell` und `audio.muted`. Fällt ein neuer Ton auf einen Tipp, der heute schon tönt, kommt
   er nicht dazu.
9. **«Weniger Bewegung»** (`wenigerBewegung()` in `konfiguration.ts`): alles steht sofort, kein Wachsen, kein Zählen,
   kein Fahren; Rückmeldungen ohne Weg (Fläche, Ring ohne Wachsen) bleiben.
10. **Stehende Zeit (`?t=`):** Neues, das in echter Zeit läuft (Zählen, Auftritt), steht dort sofort im Endzustand,
    damit Standbilder ruhen.
11. **Keine neuen Abhängigkeiten**, kein Weichzeichnen der Szene (`backdrop-filter`), nichts je Bild, solange nichts
    zu sehen ist. Der Spielstand (`src/spielstand.js`, Test `speicher`) bekommt kein neues Feld.
12. **Fest aus Welle 1:** das geschützte gelöste Brett bis «Weiter», der helle Ring als Antwort auf einen Tipp, die
    Zeitleiste des Lösungsmoments (`src/loesungsplan.js`), der Abgang der Tafel in 0,25 s, die stehende Kopfzeile beim
    Wechsel.

## Was jeder Umsetzer abliefert

- **Commits im eigenen Branch**, je Teil des Tickets einer, deutsch, im Stil des Verlaufs. Kein Merge, kein Push,
  keine Referenzbilder, `STAND.md` und `spec.md` nicht ändern.
- **Beleg «ohne Schalter gleich»:** die Zahlen des Pixelvergleichs (Regel 3), je Bild die Abweichung.
- **Masse:** eine Datei `uebergabe/welle-2/<paket>/masse.json`, gemessen bei 393 × 873 und Pixeldichte 2,75 mit dem
  Schalter (Lage und Grösse jedes gebauten Teils in Punkten der Oberfläche, also `getBoundingClientRect` durch
  `SEITE`), neben den Sollwerten der Wertetabelle. Abweichungen über 1 px nennt die Antwort.
- **Bilder und Filme vom Handy, vorher gegen nachher**, für die Vorschauseite: Filme aus den Drehbüchern von
  `uebergabe/werkzeug/film.mjs` (Ansicht `hoch`, lückenlos, über `welle2-filme.sh`), nachher mit
  `WT=<arbeitskopie> ZIEL=welle-2/<paket>-<fassung> PRISMA_SCHALTER='w2=…'`; vorher nur, was unter
  `uebergabe/welle-2/vorher/film/` noch fehlt. Standbilder im Format Poco aus einer eigenen Datei `<paket>-bilder.mjs`
  (Vorbild `welle2-kopf.mjs`). Filme von Knöpfen **ohne Fingerzeichen** (der helle Kreis des Werkzeugs verdeckt den
  gedrückten Knopf).
- **Antwort an die Leitung** (höchstens 25 Zeilen): Commits, was gebaut ist und was nicht, Ergebnis der Tests, wo ein
  Wert der Tabelle nicht aufging (beide Zahlen), wo eine Vorgabe aus «Offene Fragen» nicht trug, was nur am Poco zu
  klären ist.

Die Vorschauseite baut die Leitung, die Abnahme am Poco macht der Nutzer; Leistung wird je Paket am Poco abgenommen.

## Für später vorgemerkt

- **P9a (Welle 3), «Sicht zurück»:** «Dorf überspringen» wird in der Kapselform breiter (07, W23: rechte Kante bei
  rund 137 statt 108 Punkten). Der im Konzept gerechnete Überstand von «rund 7 px» mit «Sicht zurück» (113 … 157) wird
  damit rund 24 px. P9a muss den Knopf anders setzen.
- **Menü und Übersicht** bekommen in Welle 2 nur die Zustände (Drücken, Ring), nicht die neue Form der Knöpfe; die
  zweizeilige Stufe des Hauptknopfs (64 px) liegt als Baustein bereit.
- **Aufnahmen mit `namen`:** Das Werkzeug `oeffne()` setzt einen Spielstand ohne den Moment `knoepfe`; mit `w2=p6a`
  oder `w2=neu` steht darum in den ersten 2,5 s jedes Films die Namenszeile. Wer das nicht will, nennt die Teile
  einzeln (`w2=knoepfe,karte`).

## Offen

- **Entscheide 2 bis 9 der Spec** sind, soweit hier bekannt, noch nicht gefällt. Für 07 und 08 zählt nur Entscheid 6
  (Zeit und Drehungen der Übungen); 08 baut beide Seiten hinter Schaltern.
- **Zusammenführen von 07 vor dem Start von 08:** braucht wie jeder Merge das Ja des Nutzers bzw. der Leitung.

## Comments

23.12.2026 (Fable): Angelegt mit den Tickets 07 und 08. Gegen den Code gelesen (nichts ausgeführt): Ladekette
(`sprachliste.js` importiert heute `ui.js` als Erstes, `szene.js` die Konfiguration), Regeln der Tests `logic`,
`texte`, `testschnittstelle`, die Werkzeuge unter `uebergabe/werkzeug/` (`film.mjs` hat die Drehbücher
`bedienung-<welt>[-ohne]`, `geloest-meer|wueste|vulkan|planeten|welt|dorf` schon; `hoch` ist dort 390 × 844 bei
Pixeldichte 2, das Format Poco haben nur die Standbild-Werkzeuge).
