# 22: P8 Töne: Stoffklang und Wechsel

**Status:** ready-for-agent
**Blocked by:** 15, 16, 17, 18, 19, 20, 21 (zuletzt: nach allem Sichtbaren)

Rahmen, Schalter, Dateibesitz, Regeln und Lieferung stehen in `15-welle-3-nahtstellen.md`. Konzept: `spec.md`, «P8
Töne: Stoffklang und Wechsel». Kurzname: `toene` (alle Klänge dieses Tickets, dazu `nein-schlag` aus Ticket 16 und
`landeton` aus Ticket 20). Töne gehören **nicht** zu `neu`: Man hört sie nur, wenn man `toene` oder ihren Namen nennt.

**Dieses Paket zählt nur mit der Hörprobe des Nutzers am Handy.** Ein Agent kann keinen Klang beurteilen; er kann nur
belegen, dass ein Klang da ist, wie lang und wie laut er ist und dass er nichts stört (Abschnitt «Beleg ohne Gehör»).

## Ziel

Die Lichtwelle jeder Welt klingt nach ihrem Stoff, und der Levelwechsel ist nicht mehr stumm. Jeder Klang ist einzeln
zu hören und einzeln zu verwerfen.

## Befunde

| Quelle | Befund |
|---|---|
| animation B6 (28.12.) | «Kein neuer Klang seit dem 26.12. … Welle, Wechsel und Karte bleiben stumm» |
| animation B4 (28.12.) | Levelwechsel «im Bild behoben, ohne Ton»: in `ton.js` kein Klang für Abbau und Aufbau |
| animation, Vorschlag 8 | «Töne für Welle und Wechsel (P8; bis 0,25, nur wenn die Hörprobe trägt)» |
| alle Gutachten | Filme sind stumm: kein Gutachten hat je einen Ton gehört; auch die Töne von Welle 1 und 2 (Tonpaar, Schlag der Weigerung, Tastenton, Schritt) sind beim Nutzer offen (`STAND.md`) |

Die Karte bleibt stumm: Der Ton zur Karte (`glocke`) ist am 25.12. abgewählt.

## Was der Code heute macht (`src/seite/ton.js`, Stand b360dfc)

- Alles ist erzeugt, aus einer einzigen Bauform: `_bell(hz, { when, gain, attack, decay, partials, wet, out })`
  (`:217`), Sinus-Teiltöne mit Hüllkurve, trocken und über den Hall (`HALL_WET` 0,55). **Eine Rauschquelle gibt es
  nicht**; ein Stoff (Wasser, Sand, Moos) ist aus Sinustönen allein nicht zu machen.
- Ausgang: Kompressor (Schwelle −14 dB, Verhältnis 3), Master 0,9. Abbrechbar ist ein Klang über `audio.bus()`
  (`{ dry, wet, fadeOut }`); die Feier nutzt einen je Lösung (`celebration.start`, `levelfluss.js:373`).
- Lösungsmoment: Töne der Ziele, dann `audio.chord(this.colors, this.chordAt, out)` (`levelfluss.js:378`); mit dem
  Akkord startet der Ring (6,5 Einheiten je Sekunde, `SHOCK_SPEED`), er verlässt das Brett nach rund 0,75 s.
- Levelwechsel (`changeLevel`, `levelfluss.js:595`): Abbau als Diagonale (je Element 0,25 s, höchstens rund 0,47 s),
  Aufbau in Rollen (`ROLLEN` in `src/wechselplan.js`: Lampen und Blöcke, Spiegel, Prismen, Filter, Kombinatoren,
  Kristalle; je Gruppe 0,06 s später, Wachsen 0,45 s). Zu hören ist nur der Tastenton von «Weiter» (`taste(true)`,
  659 Hz) bzw. «Neustart» (554 Hz).

## Umfang

### Gemeinsame Grundlage (ohne Schalter, ohne Klang)

- **Werte als reine Daten:** neues Modul `src/klangwerte.js` (ohne Dokument und ohne AudioContext): je Klang ein
  Rezept (Quellen, Bänder, Verlauf, Dauer, Pegel). Test `tests/klangwerte.test.mjs`, in `tests/alle.mjs` eingetragen.
- **Rauschquelle:** ein Puffer weisses Rauschen (2 s, mono, fester Zufall aus `src/zufall.js`), einmal in
  `audio.prepare` erzeugt, nicht im Lösungsmoment. Bauform `audio._rausch({ when, dauer, gain, filter, verlauf, wet,
  out })`: Puffer → ein bis zwei Biquad-Filter → Hüllkurve → `out`. Höchstens **12 Knoten je Klang**.
- **Dieselbe Bauform läuft offline:** Die Funktionen, die Knoten bauen, bekommen Kontext und Ausgang als Parameter,
  damit das Messwerkzeug sie in einem `OfflineAudioContext` rendern kann (kein zweiter Nachbau im Werkzeug).
- Stumm (`audio.muted`) und Abbruch wie heute: Jeder Klang der Feier läuft über den Ausgang der Feier (`out`), die
  Töne des Wechsels über einen eigenen `bus()`, den der nächste Wechsel ausblendet.
- Regeln für alle: Grundton und tragende Anteile **über 400 Hz** (der Lautsprecher des Handys gibt darunter kaum etwas
  wieder), gestimmte Anteile in A-Dur, kein Klang länger als 2 s, kein Klangbett, mit «weniger Bewegung» dieselben
  Klänge (sie sind keine Bewegung).

### Stoffklang der Lichtwelle (je Welt ein Name)

Start mit dem Akkord (`chordAt`), über `out` der Feier; der Verlauf des Filters folgt dem Ring: In den ersten 0,75 s
(Ring auf dem Brett) wandert das Band, danach klingt es aus. Welche Welt gilt, sagt `skyTheme.current`. Die Werte
sind Startwerte für die erste Hörprobe; Pegel als `gain` wie bei `_bell` (der Akkord hat je Ton rund 0,05).

| Name | Welt, Stoff | Klangbild | Startwerte |
|---|---|---|---|
| `klang-wald` | Bergwald, Moos | ein Hauch geht durchs Laub | Rauschen, Bandpass 600 → 1600 Hz in 0,7 s (Güte 1,2), Einsatz 60 ms, aus bis 1,4 s, 0,030 |
| `klang-meer` | Meer, Gezeitentümpel | eine kleine Welle läuft aus | Rauschen, Bandpass 2400 → 700 Hz in 1,0 s (Güte 0,8), Einsatz 150 ms, aus bis 1,8 s, 0,035 |
| `klang-wueste` | Wüste, Lehm und Sand | Sand rieselt | Rauschen, Hochpass 2500 Hz, sechs Schübe je 90 ms im Abstand 110 ms, abnehmend, bis 1,2 s, 0,025 |
| `klang-vulkan` | Vulkan, Basalt | Glut knistert auf Stein | zehn Klicks (je 8 ms Rauschen, Bandpass 1800–3500 Hz, fester Zufall, am Anfang dichter) und ein Schlag (Bandpass 450 Hz, 120 ms), bis 1,3 s, 0,030 |
| `klang-planeten` | Planeten, Steinbrett im All | der Stein singt | Sinus 880 und 1318,5 Hz, Einsatz 0,2 s, dazu leises Rauschen um 4000 Hz, aus bis 2,0 s, 0,020 |
| `klang-sterne` | Sterne, Steinbrett im All | Sternenstaub | sieben Glöckchen (`STERN_HZ` mal 4: 1760–3520 Hz, Abklingen 0,3 s) im Abstand 0,1 s, bis 1,5 s, je 0,008 |
| `klang-dorf` | Dorf, Hochbeet aus Holz | Holz antwortet | drei gedämpfte Schläge bei 0, 0,18 und 0,36 s (Rauschen 600–1200 Hz, 40 ms, mit Sinus 440, 554, 659 Hz, Abklingen 0,12 s), bis 1,2 s, 0,030 |

Im Würfel (3D) kein Stoffklang. Nach einem Abbruch der Feier (wieder verdreht) verstummt er mit dem Akkord.

### Töne des Wechsels

Nur beim Wechsel mit Zeitplan (`flow.plan`: «Weiter», Übung zu Übung, Neustart), nie in der Geschichte (Reise,
Einstieg) und nie im Würfel.

- **`ticks`: ein Tick je Gruppe im Aufbau.** Je Rolle, die auf dem Brett vorkommt, ein Ton in dem Moment, in dem ihr
  erstes Element den Scheitel des Wachsens erreicht (Beginn der Gruppe + 0,27 s; der Abstand der Gruppen ist 0,06 s).
  Gestimmt und steigend: `STERN_HZ` mal 2 (880, 988, 1109, 1319, 1480, 1760 Hz), `_bell` mit Abklingen 0,09 s,
  Einsatz 2 ms, Pegel 0,012, Hall 0,3; der Tick der Kristalle (letzte Rolle) 0,016. Die Zeiten kommen aus
  `aufbauplan` (reine Rechnung, Test), nicht aus einer zweiten Uhr.
- **`ticks-trocken` (gewinnt über `ticks`):** dieselben Zeiten, ungestimmt: Rauschen 6 ms durch Bandpass 3000 Hz
  (Güte 4), Pegel 0,014, ohne Hall.
- **`abbautoene`: drei absteigende Töne im Abbau.** E6, Cis6, A5 (1318,5, 1108,7, 880 Hz) bei 0,06, 0,16 und 0,26 s
  nach dem Tipp, Abklingen 0,14 s, Pegel 0,012, Hall 0,4: eine Oktave über dem Tastenton von «Weiter» (E5), der bei
  0 s bleibt. **Nur bei «Weiter» und von Übung zu Übung, nicht beim Neustart** (dort kommt dasselbe Brett wieder:
  Ticks ja, Abschied nein). Der letzte Ton liegt vor dem ersten Tick (Aufbau beginnt frühestens nach 0,25 s plus
  0,27 s).
- **`abbautoene-tief` (gewinnt über `abbautoene`):** dieselbe Figur eine Oktave tiefer (659, 554, 440 Hz), ohne den
  ersten Ton (er wäre der Tastenton): zwei Töne bei 0,12 und 0,24 s.

### Töne aus anderen Tickets (dort gebaut, hier gehört)

`nein-schlag` (Ticket 16) und `landeton` (Ticket 20) gehören zu `toene` und kommen in Messung und Hörprobe dieses
Tickets mit. Ebenso offen und auf demselben Hörzettel: die Töne von Welle 1 und 2, die fest im Code sind (Tonpaar der
Drehung, Schlag der Weigerung, Tastenton, Schritt, Sterne).

## Beleg ohne Gehör

Werkzeug `uebergabe/werkzeug/p8-klangmessung.mjs` (Chrome wie die anderen Werkzeuge; rendert jeden Klang mit der
Bauform des Spiels in einem `OfflineAudioContext`, 48 kHz, 4 s, mit Kompressor und Hall wie in `audio.prepare`).
Je Klang nach `uebergabe/welle-3/p8/`: eine WAV-Datei, ein Spektrogramm als PNG und eine Zeile in `messung.md`:

| Grösse | Grenze |
|---|---|
| Dauer (bis der Pegel 40 dB unter der Spitze ist, trocken) | Stoffklang 1,2–2,0 s; Tick unter 0,15 s; Abbauton unter 0,3 s |
| Anteil der Energie über 400 Hz | mindestens 80 Prozent |
| Spitze allein | höchstens −12 dBFS (der Akkord allein als Vergleich in derselben Tabelle) |
| Spitze zusammen mit dem lautesten Akkord (fünf Farben) und den Tönen der Ziele | unter −1 dBFS, kein Abtastwert bei 1,0 |
| Pumpen | Pegel des Akkords im Band 100–400 Hz mit und ohne Stoffklang: Unterschied unter 1 dB |
| Knoten je Klang; Zeit für den Aufbau der Knoten (Chrome, CPU sechsfach gedrosselt) | höchstens 12; unter 2 ms |

Dazu im Spiel (nicht offline): Der Klang startet wirklich (Zähler der Aufrufe über die Testschnittstelle je Name,
einmal je Lösung bzw. je Gruppe), verstummt bei «Ton aus» und beim Abbruch der Feier, und ohne Schalter entsteht kein
einziger neuer Knoten (Zähler 0). Bildtakt: nur der Reviewer, allein: `brett-probe` (Lösen, Wechsel) ohne Schalter
und mit `PRISMA_SCHALTER='w3=toene'`; es zählt nur eine Lücke, die ohne Schalter nicht kommt.

## Hörprobe (Nutzer, am Poco, Lautsprecher und Kopfhörer)

- **Im Spiel:** Bereitstellung fürs Handy mit `?w3=toene` oder einzelnen Namen (`?w3=klang-meer,ticks`): ein Level
  jeder Welt lösen, einmal «Weiter», einmal Neustart.
- **Hörseite:** eine einzelne Seite mit einem Knopf je Klang (allein und mit Akkord), gebaut aus denselben Modulen
  (`ton.js`, `klangwerte.js`), damit der Nutzer nicht sechs Welten durchspielen muss. Sie ist ein Werkzeug (Quelle
  unter `uebergabe/welle-3/p8/`), kein Teil des Spiels: Das Bundle des Spiels wächst durch sie nicht.
- **Hörzettel** `uebergabe/welle-3/p8/hoerzettel.md`: je Name eine Zeile «behalten / leiser / anders / weg», von der
  Leitung nach der Probe ausgefüllt.
- **Zwei Runden, dann Schluss:** Trägt ein Klang nach der zweiten Hörprobe nicht, fällt er weg. Ein aufgenommenes
  Geräusch (unter 30 Kilobyte, eigene Aufnahme oder gemeinfrei, mit Herkunft im Ticket) nur, wenn der Nutzer es für
  genau diesen Klang verlangt; es wäre die erste Tondatei des Spiels (Service Worker, Vorladen, Stores) und ist
  darum ein eigener kleiner Auftrag, nicht Teil dieses Tickets.

## Nicht im Umfang

- Klangbett, Musik, Ton zur Karte (`glocke`, abgewählt), Haptik.
- Die Töne von Welle 1 und 2 ändern (nur hören; was der Nutzer dazu sagt, wird ein eigener Punkt).
- Lautstärkeregler, getrennte Schalter für Musik und Geräusche.
- Sichtbares: Ring, Welle, Wechsel bleiben, wie sie nach den Tickets 16 bis 21 sind.

## Tests und Proben

- `klangwerte` (neu): jede Welt und das Dorf haben ein Rezept; Dauer 1,2–2,0 s; kein Band und kein Teilton unter
  400 Hz; Pegel unter der Obergrenze; gestimmte Töne liegen auf A-Dur; Zeiten der Ticks aus `aufbauplan` (eine Rolle,
  die fehlt, gibt keinen Tick; nie mehr als sechs; steigend). Mutationen: ein Band bei 200 Hz, Dauer 2,5 s, ein Tick
  für eine fehlende Rolle.
- `logic` (Block «Module»), `testschnittstelle` (Zähler je Name, Stumm), `wechselplan`, `loesungsplan`, `typecheck`.
- Ohne Schalter: `ton.js` baut dieselben Knoten wie auf der Basis (Zähler), Bilder unberührt (kein Pixelvergleich
  nötig, wenn die Änderung nur `ton.js`, `klangwerte.js` und je einen Aufruf in `levelfluss.js` berührt; sonst Regel
  3 in 15).

## An der Vorschau

Kein Bild, nur der Hörzettel: je Welt der Stoffklang; Ticks gestimmt, trocken oder keine; Abbautöne hoch, tief oder
keine; Schlag beim vollen Nein (16); Ton der Landung (20). Dazu zwei Fragen, die nur das Ohr beantwortet: Wird ein
Klang nach dem zehnten Level lästig? Passt er zum Akkord, oder deckt er ihn zu?

## Bericht

Wie in 15, «Was jeder Umsetzer abliefert»; dazu `messung.md`, die Liste der Namen mit gebauten Werten und ein Satz je
Klang, was er sein soll. Kein Urteil darüber, wie etwas klingt.
