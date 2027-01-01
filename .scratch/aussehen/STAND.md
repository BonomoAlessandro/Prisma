# «Aussehen auf Studio-Niveau»: abgeschlossen am 1.1.2027

**Abgeschlossen.** Am 1.1.2027 hat der Nutzer am Poco abgenommen; `feature/aussehen` ist in `main` (Merge 688d2fe, gepusht).
Danach ist auf sein Ja aufgeräumt worden: alle 42 Arbeitskopien unter `../prisma.worktrees/`, alle Branches
`feature/aussehen…` (lokal und auf GitHub; der eine nicht übernommene Commit 93ac2e0 aus `feature/aussehen-p7b` ist
damit weg), der Stash «Kantenglättung MSAA 4», `.scratch/aussehen/uebergabe/` (93 GB Aufnahmen, Werkzeuge, Quellen der
Vorschauseiten, Berichte; war nie unter Git), `tests/output/` und die temporären Ordner der Testläufe. Sein Ordner
`bilder/` bleibt. Die Vorschauseiten auf claude.ai bestehen weiter.

**Alles Folgende ist der Verlauf, nicht mehr der Stand:** Pfade unter `uebergabe/`, Arbeitskopien, Branches und
Werkzeuge, die unten genannt sind, gibt es nicht mehr; die Commits sind über `git log main` erreichbar. Was weiter gilt,
steht kurz in `CLAUDE.md` (Abschnitt «Laufendes Vorhaben»). Zurückgestellt: Zusatzpaket «Kristall und Glas», Test mit
einer fremden Person, Haptik; die Referenzen `desktop` und Englisch des Bildvergleichs zeigen noch den Stand vor Welle 1.

---

## Übergabe (Stand 22.12.2026, historisch)

Diese Datei ist der Einstieg für eine neue Claude-Session, auch auf einem anderen Rechner. Der Nutzer ist am 21.12.2026 mit
dem ganzen Projektordner auf einen neuen Rechner umgezogen (Abschnitt «Der neue Rechner»). Alles, was die Arbeit braucht, liegt in diesem
Ordner; nichts Nötiges liegt mehr ausserhalb.

## Worum es geht

Der Nutzer will, dass Prisma wirkt wie von einem der renommiertesten Gamestudios: schöne Spielsteine, spektakuläre
Animationen, ein Tutorial, das trägt, eine einfache und intuitive Steuerung. Bewertung, Konzept und gestalterische
Prüfung macht **Fable 5.2**; alles Übrige, also die reine Umsetzung und Routine, macht **Opus** (Nutzer, 22.12.2026:
«für die komplexen dinge noch immer fable 5.2, für den rest dann aber opus 5.6»; am 21.12. hiess es noch Opus 5.5).

## Was fertig ist

- **Bewertung:** sechs Gutachten mit Gegenprüfung in `gutachten/`.
- **Konzept:** `spec.md` (zweite Fassung, nach drei Kritiken in `kritik/`). Enthält Leitbild, Ordnung der Farben,
  Rangordnung der Effekte, die verbindlichen Zeitleisten für Drehung und Lösungsmoment, alle Pakete und was fest bleibt.
- **Umsetzungsschnitt für Welle 1:** am Ende von `kritik/technik.md` (Vorarbeit, dann vier Aufträge nach Dateibesitz:
  A «Steine», B «Licht», C «Drehen», D «Lösung und Wechsel», mit Tests je Auftrag und der Reihenfolge beim
  Zusammenführen).
- **Übersichtsseite für den Nutzer** (privates Artifact in seinem Konto): https://claude.ai/artifact/3MBnU8115FHbFh2DJyu3ut

**Sichtbar gebaut ist noch nichts.** Am Code steht erst die Vorarbeit (Abschnitt «Stand der Arbeit»).

## Entscheide des Nutzers vom 21.12.2026

1. **Welle 1 wird gebaut.** Über Welle 2 und 3 entscheidet er, wenn Welle 1 steht.
2. **Die Kantenglättung (MSAA 4) ist verworfen.** Sie lag uncommittet auf `feature/kantenglaettung`. Der Branch ist
   gelöscht, der Stand liegt nur noch zur Sicherheit als `git stash` vor (siehe «Aufräumen»). Die Gutachten und
   Kritiken gehen noch davon aus, dass MSAA kommt; das gilt nicht mehr. `docs/adr/0014` gibt es nicht.
3. **Der farbige Saum** darf als Versuch neben dem gewählten dunklen Saum gebaut werden (Paket P2a, hinter Schalter).
4. **Der Lösungsmoment wird geschützt** (Paket P3): Bis die Tafel steht, dreht ein Tippen nichts weg.
5. **Am Ende muss das Verzeichnis wieder sauber sein** (Abschnitt «Aufräumen»).

## Zustand des Ordners

- Branch `feature/aussehen`, ausgecheckt in diesem Ordner. `main` steht auf 9770058 (neue Referenzen, ein Commit vor
  `origin/main`, **nicht gepusht**; Push nur auf Ja des Nutzers). Es gibt keine weiteren Arbeitskopien.
- Seit dem 22.12.2026 im Git (auf `feature/aussehen`, Wunsch des Nutzers, wie bei den anderen Vorhaben):
  `.scratch/aussehen/` ohne `uebergabe/` und die Zeile «Laufendes Vorhaben» in `CLAUDE.md`.
- `bilder/` gehört dem Nutzer (eigene Skizzen, nie in Git): nicht anfassen.
- `uebergabe/` ignoriert sich selbst (eigene `.gitignore` mit `*`) und kann darum nie versehentlich in einen Commit
  geraten. Inhalt:
  - `werkzeug/`: Aufnahmewerkzeuge (unten).
  - `material/nah/` (52 Nahaufnahmen aller Elemente je Welt), `material/boegen/` (46 Kontaktbögen der Filme),
    `material/filme.md` (Marken der Filme), `sicht/` (Bögen, die sich die Gutachter selbst erstellt haben). Die
    Gutachten nennen diese Bilder als Belege mit den Pfaden `material/…` und `sicht/…`.
  - `seite/`: Quelle der Übersichtsseite.
  - `memory/`: Kopie der Merkzettel der alten Session (unten).
- Die 18 Filme selbst (2,8 GB Einzelbilder) sind nicht mitgekommen. Sie lassen sich in rund 15 Minuten neu aufnehmen.
  Die 66 Standbilder sind die Referenzen unter `tests/bildvergleich/referenz-gpu/` (deutsch, `desktop-`, `handy-`,
  `quer-`).

## Der neue Rechner (eingerichtet am 22.12.2026)

Intel Core Ultra 7 265H (16 Kerne), Intel Arc 140T (Treiber 32.0.101.8976), Chrome 159.0.8154.113, Node 24.24.0 über
nvm (`%LOCALAPPDATA%\Author Software\nvm\.nodejs`). `npm ci` ist gemacht, die Merkzettel sind im Memory der Session,
`CLAUDE-global.md` wird auf Wunsch des Nutzers ignoriert.

- **Grafikkarte:** `tests/bildvergleich.mjs --gpu` prüft die Karte gegen `PRISMA_GPU` (Vorgabe `NVIDIA`). Auf diesem
  Rechner steht `PRISMA_GPU=Intel` in `.claude/settings.local.json` (nicht versioniert). Am Code war nichts anzupassen.
- **Referenzen neu** (Commit 9770058 auf `main`, Entscheid des Nutzers, einmalig auch die englischen): SwiftShader
  24 deutsche und alle 77 englischen Bilder, GPU alle 154. Gegen die alten Referenzen waren in SwiftShader 11 deutsche
  Bilder knapp rot (höchstens 0,085 %): Kantenglättung an HTML-Teilen (Knopfecken, Punkte der Schrittanzeige, Ecken
  des Hinweisbands), dazu bei `poco-welt-2` rund 300 Pixel an der Brandungslinie (in drei Läufen bytegleich). Alle
  Levelbilder von Desktop, Handy und quer waren bitgleich. Vermutete Ursache (nicht bewiesen): neuerer Chrome, wie
  schon bei 44ccfe0 für Chrome 158.
- **Laufzeiten hier:** Bildvergleich je Sprache in SwiftShader rund 14 bis 15 min (77 Bilder), auf der GPU knapp 7 min.
- **Wackler im Dorf:** Die Übungsbilder im Dorf schwanken in SwiftShader von Lauf zu Lauf um wenige Pixel (meist 4 bis
  7, innerhalb der Toleranz). Einmal war `en-quer-dorf-uebung-2` rot (69 Pixel, 0,021 %, eine Linie direkt über dem
  Hinweisband), in vier Wiederholungen bitgleich. Auf der GPU schwanken `desktop-welt-3-nach` (16 Pixel) und einzelne
  Übungsbilder (bis 24 Pixel, 0,007 %). Ein einzelnes rotes Dorf-Bild also erst wiederholen (Regel in `CLAUDE.md`).
- **Standby bricht Läufe ab:** Ein Lauf blieb mit «keine Antwort auf Runtime.evaluate» stehen, als der Rechner in den
  Standby ging. Während langer Läufe den Rechner wach lassen.
- **Probeaufnahme:** `film.mjs welt-3` läuft (1473 Bilder in 26 s); der Film liegt unter
  `uebergabe/material/film/welt-3`. Die übrigen 17 Filme sind noch neu aufzunehmen.
- Für die Android-App fehlt noch, was der README unter «Android-App» nennt; der Upload-Schlüssel liegt ausserhalb des
  Repos beim Nutzer. Nicht geprüft.

Merkzettel in Kurzform:
- Bildvergleich nur auf Deutsch (`--sprache de`); englische Läufe nicht laufen lassen.
- Nur testen, was geändert wurde; keine kompletten Testläufe (Regel «Gezielt prüfen» in `CLAUDE.md`).
- Dieses Vorhaben: siehe diese Datei.

## Wie der Nutzer arbeitet (wichtig)

- Er entscheidet an **Vorschauen mit Varianten** (private Artifact-Seite mit Bildern und Videos vorher und nachher) und
  nimmt auf seinem Handy (Poco F4 GT) ab. Ein Agent ist nie die Abnahme, nur der Vorfilter.
- **Alt bleibt Standard, bis er wählt:** Jede Änderung liegt hinter einem Schalter in der Adresse.
- Was er schon gewählt hat, wird veredelt und nicht ersetzt (`spec.md`, «Was fest bleibt»). Eine frühere Überarbeitung
  der Wellen am Strand hat er verworfen: «die Version vorher sieht besser aus».
- Commit, Merge nach `main` und Push nur auf sein ausdrückliches Ja. Danach Branch und Reste aufräumen.
- Antworten auf Hochdeutsch mit Schweizer Rechtschreibung («ss»). Seine Eingaben sind oft diktiert: nach dem Sinn deuten.

## Stand der Arbeit (22.12.2026)

- **Tickets geschrieben** unter `issues/`: `00-nahtstellen.md` (Übersicht für alle Umsetzer und fürs Zusammenführen:
  Nahtstellen, alle Schalter, geteilte Dateien, Reihenfolge), `01-vorarbeit.md` (mit Nachtrag N1 bis N12),
  `02` Auftrag A «Steine», `03` B «Licht», `04` C «Drehen», `05` D «Lösung und Wechsel». Die Tickets 02 bis 05 sind
  gegeneinander abgeglichen (gleiche Namen und Signaturen, ein Besitzer je Sache). Jedes hat einen Abschnitt «Offene
  Fragen» mit einer Vorgabe je Frage: Der Bau beginnt mit den Vorgaben, entschieden wird an der Vorschau.
- **Vorarbeit:** fertig und auf `feature/aussehen` committet (6b3781c, samt Nachtrag N1 bis N12; Tickets df39f8b).
  Von Opus 5.6 gebaut, von Fable geprüft: Bildvergleich `--nur dorf,welt-1-2` auf der GPU und in SwiftShader 40 von
  40 grün ohne neue Referenzen, `geschichte-probe --dorf` und die Bedienprobe `interaction` bestanden.
- **Welle 1 ist gebaut und zusammengeführt** (22.12.2026, `feature/aussehen` @ 912b1b9, nichts in `main`, nichts
  gepusht): Aufträge A «Steine» (1aa576f), C «Drehen» (0c3e167), D «Lösung und Wechsel» (46ee31d), B «Licht» (912b1b9),
  je von Opus 5.6 gebaut, von Fable am Code geprüft (kein Muss-Fehler) und nachgearbeitet. Auf dem ganzen Stand:
  Node-Tests grün (`drehkurve wechselplan loesungsplan logic strahlzeit testschnittstelle typecheck app`), Bildvergleich
  **ohne Schalter** auf der GPU grün (31 Bilder, `dorf,welt-1-2,welt-3-4,welt-5-6`, `desktop,poco`) **ohne neue
  Referenzen**; nach A allein auch in SwiftShader (Abweichung 0). **Abgenommen ist nichts:** Alt bleibt Standard.
- **Noch nicht gelaufen:** die Zeitproben allein gegen die Basis (`ruhetakt-probe`, `leerlauf-probe`,
  `geschichte-probe --dorf`, `brett-probe --nur mechanik` und `--nur reise`, `start-probe`, `spiegel-probe pruefe`,
  je ohne Schalter und mit `PRISMA_SCHALTER`), die Messung «Weiter bis spielbar» unter Drosselung
  (`werkzeug/loesung-zeiten.mjs 5 hoch 6`, dreimal, dazu Drossel 1 und ohne Schalter), Würfel-Level mit Schaltern,
  Haptik (vom Nutzer zurückgestellt), Töne von C (hat niemand gehört).
- **Bekannte Reste:** Taste C (Farbe der Lampen wechseln, `geschichte.js`) passt mit `steine=linse` Linse und Kern
  nicht an. Im Würfel gelten die geteilten Materialien von A auch (Form bleibt alt). Mit `abfluss=neu` sind «zweite
  Drehung, während verdrängtes Licht steht» und «zwei gleich lange Strahlen an einer Stelle» nur durch Node-Tests
  belegt, nicht im Bild. Dem Umsetzer D ist das Raster in Welt 5 eher zu dezent, die Sterne in den Adern stehen vorn
  links noch in Gruppen.
- **Vorschau (Stand 22.12.2026, 16:45; hier geht es weiter):** private Artifact-Seite «Prisma Vorschau Welle 1» (Adresse
  und Kennung im Merkzettel `aussehen-studio-niveau`, nicht hier). Quelle `uebergabe/vorschau/index.html` (Texte und Fragen
  je Paket stehen in der Seite, die Vergleiche in `inhalt.json`), Material in `clips/`, `bilder/`, `roh/`, Bögen in `boegen/`.
  Werkzeug `werkzeug/video.mjs` (Filmordner → WebM über WebCodecs in Chrome, ohne ffmpeg; `--pruefe`).
  - **Auf der Seite (23.12.2026, Fassung 1798012078):** alle acht Teile: Überblick, P1a, P2a, P3, P2b, P4a, P4b, P1b
    (101 Vergleiche, 235 Dateien). Je Paket steht «Beim Durchsehen aufgefallen» (Tabelle `ACHTE` in der Seite).
  - **Befunde aus den Aufnahmen** (Opus-Agent, 23.12.): (1) Ruheblitz der neuen Kristalle zu hell (57 → 104 statt 45 → 64),
    liest sich als Treffer: **Nacharbeit läuft** bei Umsetzer A in `../prisma.worktrees/steine` (danach nach
    `feature/aussehen` holen, `npm run build` für den Vorschau-Server, Clips mit Kristallen in Ruhe neu aufnehmen).
    (2) Neue Kristalle auf Sand: getroffen gegen wartend trägt nur der Lichthof; wirken matt (Entscheid des Nutzers).
    (3) `ursprung=kristall` wirkt nur auf Stein, Moos, Lehm (`SHOCK_MITTE_ARTEN`) und meint den Kristall, den der
    Lichtstoss zuletzt erreicht. (4) `abfluss=neu`: altes Licht steht 0,15–0,25 s weiter, kurz zweifarbig. (5)
    `schutz=frei`: Tafel bleibt über verdrehtem Brett. (6) Levelwechsel: Brett rund 0,1 s leer. (7) Rütteln am Handy
    klein; Trefferring auf Sand blass. Welt 3 ist die Wüste, Welt 4 der Vulkan.
  - **Fürs Poco:** läuft seit 23.12. als Hintergrundlauf dieser Sitzung (`npm run build`, `npm run preview -- --host`,
    Port 4173); nach einem Neustart neu starten. Vom Handy aus nicht geprüft.
  - **Die Wahl des Nutzers** liegt im Speicher seines Browsers (Schlüssel `prisma-vorschau-welle-1`): Schlüssel und die
    Kennungen der Fragen (`steine1`, `saum`, `drehen`, `weigern`, `schutz`, `licht`, `abfluss`, `wechsel`, `loesung`,
    `steinwelle`, `ursprung`, `steine2`, `laterne`, `kugel`, `glitzern`) und ihre Werte **nicht ändern**.
  - **Von mir angesehen** (nur verkleinerte Bögen): Lösungsmoment Meer und Milchstrasse («alles»), Licht am Meer, Abfliessen
    in der Milchstrasse, Welle «Adern» bei den Planeten: nichts Kaputtes. Nicht Bild für Bild geprüft: Drehen, Levelwechsel.
- **«Vorher»-Filme:** alle 18 neu aufgenommen (`uebergabe/material/film/`, 4 GB, Stand `main` 9770058).
- **Arbeitskopie `../prisma.worktrees/basis`:** das unveränderte `main` (9770058) mit `npm ci`, für den Vergleich
  «kommt der Fehler auch auf der Basis?». Bleibt bis zum Ende von Welle 1 stehen (Aufräumliste).
- **Modelle:** Komplexes (Tickets, Prüfung, Entscheide) Fable 5.2, Umsetzung Opus 5.6 (`model: "opus"`; am 22.12.2026
  geprüft, dass sich ein so gestarteter Agent als `claude-opus-5-6` meldet).
- **Wackler auf diesem Rechner:** `ruhetakt-probe` fällt auch auf der Basis in rund einem von drei Läufen durch (der
  Bildtakt sackt in Ruhe von 56 auf rund 50 ab, dann 24 bis 26 statt 28,9 Bilder je Sekunde). Erst nach drei Läufen
  gegen drei Läufe der Basis urteilen.

## Wahl des Nutzers (23.12.2026)

Der Nutzer hat an der Vorschauseite gewählt (wörtlich aus «Deine Wahl» kopiert). **Das Gewählte wird Standard, das
Verworfene und die Schalter kommen aus dem Code.**

| Paket | Frage | Wahl | Schalter |
|---|---|---|---|
| P1a | Erste Stufe der Steine | Neue Steine | `steine=1a` |
| P2a | Saum auf hellem Grund | Farbig mit Bodenschein | `saum=boden` |
| P3 | Neue Drehung | Neue Drehung | `drehen=5` |
| P3 | Weigern eines festen Elements | Stärkeres Wackeln | `weigern=wackeln` |
| P3 | Um den Lösungsmoment | Schutz, bis es weitergeht | `schutz=zu` |
| P2b | Komet, Einschlag, Zeichen an Prisma und Kombinator | Neues Licht | `komet=neu&blitze=neu`, `steine=2b` |
| P2b | Altes Licht fliesst ab | Abfliessen | `abfluss=neu` |
| P4a | Levelwechsel | Voll, mit Stauchen und Fall | `wechsel=voll` |
| P4b | Neuer Lösungsmoment | Neuer Lösungsmoment | `loesung=neu` |
| P4b | Welle im Steinbrett | Kreis | `steinwelle=kreis` |
| P4b | Ursprung der Welle | In der Brettmitte | (kein `ursprung`) |
| P1b | Zweite Stufe der Steine | Zweite Stufe | `steine=1b` |
| P1b | Filter als stehende Laterne | Wie heute | (kein `laterne`) |
| P1b | Kombinator als glatte Kugel | Wie heute | (kein `kugel`) |
| P1b | Sternblitz auf ruhenden Kristallen | Sternblitz | `glitzern=stern` |

Alles zusammen: `?steine=1a,2b,1b&glitzern=stern&saum=boden&komet=neu&blitze=neu&abfluss=neu&drehen=5&weigern=wackeln&schutz=zu&wechsel=voll&loesung=neu&steinwelle=kreis`

**Verworfen** (kommt aus dem Code): `saum=farbig`, `weigern=ruetteln`, `schutz=frei`, `drehen=0|3`, `wechsel=rollen`,
`steinwelle=gravur|adern`, `ursprung=kristall`, `steine=laterne`, `steine=kugel` und überall das heutige Aussehen.

**Bemerkung des Nutzers zu P1a (wörtlich):** «mit der Kopfschiene der Spiegel bin ich noch nicht zufrieden, die ist zu
hell und wirkt nicht sauber.» Dazu gab es zwei Varianten (`schiene=dunkel|schmal`). **Gewählt am 23.12.2026 (wörtlich):
«kopfschiene: schmal»**, und zur silbernen Kante seitlich am Spiegelrahmen: «ja die soll auch ruhiger werden».

**Nur Handy** (Nutzer, 23.12.2026): Das Spiel ist in erster Linie fürs Handy gedacht; vorerst keine Aufnahmen und keine
Tests für den Desktop. Die Referenzbilder werden darum nur in den Handygrössen `handy`, `poco` und `quer` (Deutsch) neu geschrieben, der Bildvergleich
für `desktop` bleibt rot, bis der Nutzer den Desktop wieder dazunimmt.

**Stand des Umbaus zum Standard (23.12.2026):** zusammengeführt in `feature/aussehen` sind Drehen (5fe3905), Licht
(042e2e9) und Steine (d582415), je mit Beleg «ohne Schalter gleich wie vorher mit der Wahl» (Abweichung 0, Format
Handy). Offen: Levelwechsel und Lösungsmoment (Umsetzer D, `../prisma.worktrees/loesung`), Kopfschiene «schmal» als
Standard samt ruhigerer Rahmenkante (Umsetzer A). Danach: Referenzen `poco` neu, README/CONTEXT/PLAN, Neubenotung,
Testsatz fürs Handy.

**Zeitproben (23.12.2026, Wahl gegen Basis, am Rechner im Handyformat):** Bildtakt nirgends klar schlechter; «Weiter» bis
spielbar unter Drossel 6 im Median 1290 ms (alt 2210 ms). Offen: eine einzelne Lücke von 459 ms im neuen Wechsel (1 von
3 Läufen) und 4–8 % mehr GPU-Zeit (ein Lauf je Seite). Tabellen: `uebergabe/material/zeitproben/ergebnis.md`.

## Neubenotung nach Welle 1 (23.12.2026, nur Handy)

Gutachten in `gutachten/welle-1/`, Aufnahmen des fertigen Stands (e04ec31) in `uebergabe/neu/` (`filme.md`).

| Blickwinkel | 21.12. | 23.12. | Kern |
|---|---|---|---|
| Spielsteine | 5 | 6,5 | lesbar und einheitlich; Spiegel von der Kante dünn, Kristall bleicht im Treffer auf Sand aus, Weltlicht kaum sichtbar |
| Licht und Strahlen | 6 | 7,5 | dunkle Bretter 8 bis 8,5; auf Sand gehen Komet, Trefferring und Lichtstoss am Handy fast unter |
| Animation | 6 | 7 | Drehung, Lösungsmoment und Wechsel haben Aufbau; Akzente auf Sand blass, Überschwingen am Handy nicht zu sehen |
| Spielfluss | 6 | 6 | Welle 1 hat den Einstieg nicht berührt (Welle 2/3); nach dem Tutorial ist der Rhythmus schneller |
| Steuerung | 6 | 7 | Antwort neben dem Finger; Haptik und Töne ungeprüft, Weigerung auf Sand schwach |
| Oberfläche | 6,5 | 6,5 | nicht Teil von Welle 1; Tafel hängt nach «Weiter» als Geist über dem neuen Level |

**Nacharbeit zu Welle 1** (meine Auswahl aus den Gutachten, Schwerpunkt «auf Sand am Handy»): sichtbare Änderungen hinter
`?nach=<liste>` (`src/seite/nacharbeit.js`, `neu` = alle), der Nutzer wählt am Handy. Ohne Schalter: Fehler (einzelne
Lücke um 500 ms unter Drossel 6 im Lösungsmoment/Wechsel, Tafel-Geist, Tick beim langen Drücken im Browser).
Für Welle 2/3 aus den Gutachten: Glasleiste «Gelöst» geht am Handy in einer Zeile nicht auf; Kopfzeile fürs Handy
steht erst in P9; P7b (Prolog mit Lampe) vorziehen; P5 braucht die Hand zuerst auf 80 %.

## Nacharbeit zu Welle 1: gebaut und gewählt (23.12.2026)

Elf Punkte hinter `?nach=<liste>`, alle auf `feature/aussehen` (04df656). Der Nutzer hat an der zweiten Vorschauseite
(Artifact «Prisma Vorschau Nacharbeit», Quelle `uebergabe/vorschau-nach/`, nur Handy, 86 Vergleiche) **alle elf
übernommen**, ohne Bemerkung:

| Name | Was |
|---|---|
| `treffer` | auf hellem Grund ein deckender Ring in der Lichtfarbe unter dem additiven (0,3 → 0,95 in 0,45 s) |
| `komet` | Kopf grösser und heller, längerer Schweif, Nachlauf am Lichtstoss (nur auf hellem Grund) |
| `farbe` | Rot und Blau auf Sand satter (additives Licht zurückgenommen) |
| `schein` | getönter Bodenring um erfüllte Kristalle auf hellem Grund |
| `kristall` | wartend dunkler, Weiss als Glas, halb erfüllter Mischkristall zeigt die angekommene Farbe |
| `fest` | rote Linie breiter und satter, Silberkante am festen Sockel auf hellem Grund zurückgenommen |
| `weltlicht` | Anteile je Welt angehoben, am Vulkan Oberseiten dunkler (`uWeltOben`) |
| `kante` | Rahmentiefe der Spiegel 0,042 → 0,084 |
| `weigern` | rote Welle auf hellem Grund deckend dunkelrot, Halbmesser 1,1, 0,55 s |
| `einrasten` | Grössenstoss 112 % für 50 ms, 150 ms zurück (im Dorf halb, bei «weniger Bewegung» und im Würfel nicht) |
| `geloest` | heller, warmer Ring beim Tipp auf ein Element des gelösten Bretts |

Ohne Schalter schon drin: Tafel «Gelöst» blendet in 0,25 s aus (nach «Weiter» in 0,24 s weg), Kopfzeile bleibt im
Wechsel stehen, Tick `navigator.vibrate(12)` beim langen Drücken im Browser wieder da.

**Die «Lücke um 500 ms» war kein Fehler im Spiel:** Sie kam vom modernen Standby des Rechners während der Messung
(GPU-Thread wartet rund 460 ms in einem Flush; im Standby 4 von 8 Läufen, bei wachem Rechner 0 von 21). Zeitproben nur
bei wachem Rechner; Werkzeug `loesung-luecke.mjs` (Uhrzeit je Lauf, `SPUR=1`).

Bekannte Reste, vom Nutzer mit der Wahl hingenommen bzw. noch nicht besprochen: mit `kante` ist ein schon vorhandener
heller Fleck im Spiegelbild neben einem frontal stehenden festen Spiegel (Milchstrasse) etwas grösser; mit `fest` wirkt
der Sockel roter Kristalle in Handygrösse fast wie ein rotes Quadrat; `weltlicht` ist an Meer und Wüste kaum zu sehen;
zwischen Lichtstoss und Funken bleibt eine kurze Lücke. Nicht beauftragt: grössere Funken (Gutachten Licht), Brett im
Wechsel nie ganz leer, Startpuls färbt Steine auf Sand milchig.

## Nach der Wahl der Nacharbeit (23.12.2026, Nachmittag)

- Die elf Punkte sind Standard, `?nach=` und `src/seite/nacharbeit.js` sind weg (4c2b6f0; 117 Bilder im Handyformat ohne
  Schalter gegen vorher mit `?nach=neu`: 116 mit Abweichung 0, «Wüste gelöst» hängt an einer Animation nach der echten Uhr).
- Der Nutzer hat den Stand am Handy über Render getestet («es sieht super aus»). Render: Static Site vom Branch
  `feature/aussehen`, Build `npm ci && npm run build`, Publish Directory `dist`, `NODE_VERSION=22`.
  `feature/aussehen` ist auf sein Wort gepusht (Stand 4c2b6f0); spätere Commits sind nur lokal, bis er es wieder sagt.
- **Kante am Spiegel dunkler:** Der Nutzer wollte den oberen Rand der Spiegel noch dunkler und hat aus drei Stufen die
  dunkelste gewählt (Farbe ×0,5 gegenüber `MAT.fase`; eigenes Material `MAT.spiegelkante` für Schiene und Rahmenfase,
  Teller und Sockel bleiben). Der helle Streifen der drehbaren Spiegel ist unverändert.
- **Prüfbilder vorerst weglassen** (Nutzer, wörtlich: «lasse die prüfbilder vorerst noch weg. das werden wir dann alles
  durchspielen wenn welle 2 und 3 ebenfalls durch sind»). Die Referenzen in `tests/bildvergleich/referenz*/` sind
  seit der Nacharbeit veraltet; der Bildvergleich gegen sie ist bis dahin rot und kein Massstab. Umbauten belegen die
  Umsetzer mit einem Pixelvergleich vorher gegen nachher. Der ganze Satz (Referenzen, Testsatz) folgt nach Welle 3.
- Das Konzept für Welle 2 und 3 ist aufs Handy hin überarbeitet (`spec.md`, a5a78b4): neuer Zuschnitt, zwölf
  Entscheide für den Nutzer, Erwartung der Noten. Über den Bau hat er noch nicht entschieden.

## Pause am 23.12.2026, Abend: Welle 2 ist angelaufen

Der Nutzer hat Welle 2 im neuen Zuschnitt freigegeben («ja baue welle 2 im neuen zuschnitt») und am Abend alles
anhalten lassen. Es läuft nichts mehr (Agenten und Vorschau-Server gestoppt, kein Chrome, kein Node von uns).
`feature/aussehen` ist bis 536c3c9 gepusht; alles danach ist nur lokal. **Morgen hier weiter.**

**Fertig**
- Kante am Spiegel in der dunkelsten Stufe ist Standard (536c3c9, gepusht; Render zeigt den Stand).
- Tickets `issues/06-welle-2-nahtstellen.md`, `07-p6a-…`, `08-p6b-…` (038aa59). Schalter der Welle: `?w2=<liste>` über
  `src/seite/welle2.js`, Stil je Paket in `src/stil/w2-<paket>.css`, Bausteine in `baustein.css`.
- **Texte gewählt:** `texte-welle-2-wahl.md` (3dd9989), wörtlich mit dem, was daraus folgt. Abweichend von der
  Empfehlung: Prolog mit fünf Tafeln, Titel von Übung 4 bleibt «Mischung». Die Textseite ist ein privates Artifact
  (Adresse im Merkzettel), Quelle `uebergabe/texte-welle-2/index.html`.
- «Vorher»-Aufnahmen vom Handy am Stand 536c3c9: `uebergabe/welle-2/vorher/` (`filme.md`, Filme, Bögen, Kopfzeile).
  Das Werkzeug hält je Tipp 100 ms und drückt lang echt (`werkzeug/spiel.mjs`, `film.mjs`; neu `welle2-*.sh/.mjs`).

**Mitten in der Arbeit angehalten**
- **P6a «Knöpfe und unterer Rand»** (Opus, Ticket 07): Arbeitskopie `../prisma.worktrees/p6a`, Branch
  `feature/aussehen-p6a` auf 038aa59, **nichts committet**. Im Arbeitsbaum liegen `welle2.js`, `oberflaeche/knopf.js`,
  `baustein.css`, `w2-p6a.css` und Änderungen an `szene.js`, `sprachliste.js`, `ton.js`, `index.css`, den Textdateien
  und `tests/logic.test.mjs`. Unter `uebergabe/` stehen schon `werkzeug/p6a-*.mjs` und `welle-2/p6a/` (`masse.json`,
  `bilder/`, `gleich/`); die Filme waren erst in der Schlange. Ungeprüft: kein Bericht, kein Review, Tests und
  Pixelvergleich nicht bestätigt. Fortsetzen: denselben Auftrag neu geben (Ticket 06 und 07, «sieh zuerst an, was im
  Arbeitsbaum steht»), danach Review, Vorschau, Wahl.
- **Tickets für P7, P5, P6c** (Fable): beauftragt mit der Textwahl und den Befunden der «Vorher»-Aufnahmen, noch
  keine Datei geschrieben. Neu beauftragen: `09-p7-einstieg.md`, `10-p5-dorf.md`, `11-p6c-kopfzeile.md`, dazu `06`
  nachführen. Zu prüfen ist dabei, ob jeder gewählte Satz zum Brett passt, und die Zielzahlen des Einstiegs sind für
  fünf Tafeln neu zu rechnen (heute ab «Beginnen»: Lampe 19,2 s, Angebot 49,7 s, erste Drehung 70,3 s und 11 Tipps).

**Noch offen beim Nutzer**
- Hörprobe der Töne von Welle 1 am Poco (vor Tastenton und Glockenton).
- An den Vorschauen der Pakete: Entscheid 8 (dreht im Schritt «langes Drücken» nur langes Drücken), Entscheid 6 für
  die Übersicht, Entscheid 7 (Kopfzeile); Entscheid 9 (Test mit einer fremden Person) ist als Abnahmebedingung von
  P5 vorgesehen. Die Vorschau soll als eine Seite wachsen, je Paket eine Ansicht.

**Zu klären**
- In zwei von fünf «Vorher»-Aufnahmen auf dem Vulkan stand das Bild 3,0 s still, jeweils vor dem Aufsetzen des
  Fingers (Belege in `uebergabe/welle-2/vorher/verworfen/`). Spiel oder Rechner ist offen; beim Review von P6a auf
  dem Vulkan gezielt nachmessen.
- Der Film `einstieg` hat beim Laden Lücken über 150 ms (bis 3,8 s nach Beginn), danach keine.
- Die Sperre `/tmp/prisma-leise.lock` stammt von einem gestoppten Lauf; `tools/leise.sh` räumt sie beim nächsten Lauf.
- Vorschau fürs Poco: Der Server ist gestoppt; neu starten mit `npm run preview -- --host` (Port 4173, serviert `dist/`).
- Arbeitskopien: `loesung` heisst jetzt `p6a`; `steine`, `licht`, `drehen` stehen auf alten Ständen und sind frei für
  P6b, P7, P5 (vorher auf `feature/aussehen` bringen und einen neuen Branch anlegen).

## Stand am 24.12.2026: Welle 2 im Bau (ersetzt die Liste «Mitten in der Arbeit» oben)

Der Nutzer hat am 24.12. fortsetzen lassen. `feature/aussehen` ist lokal weit vor `origin` (gepusht nur bis 536c3c9);
gepusht wird erst auf sein Ja. Alles Neue liegt hinter `?w2=<liste>`; ohne Schalter ist das Spiel wie am 23.12.

| Paket | Ticket | Stand | Merge |
|---|---|---|---|
| P6a Knöpfe, unterer Rand | 07 | gebaut, reviewt, sieben Korrekturen eingebaut | 1493c07, Korrekturen f347bbe |
| P6b «Gelöst» als Glaskarte | 08 | gebaut, reviewt (reif für die Vorschau), sieben Korrekturen laufen in `../prisma.worktrees/p6b` | 3e4cd30, Korrekturen offen |
| P7 Einstieg (Lampe, Angebot, Vorladen) | 09 | gebaut, reviewt (reif für die Vorschau), acht Korrekturen laufen in `…/p7` | cdc863b, Korrekturen offen |
| P5 Dorf (neuer Ablauf) | 10 | im Bau in `…/p5` (Branch `feature/aussehen-p5`, ab cdc863b), Bericht steht aus | offen; danach Review |
| P6c Kopfzeile | 11 | im Bau in `…/p6c` (ab f347bbe, vor P5 gestartet: Titel der Übungen über Schlüssel) | offen; danach Review |

- Kurznamen in `src/seite/welle2.js`: `p6a`, `p6b`, `p7`, `neu` (alle drei), `toene` (`tastenton`, `glocke`). Neu aus
  den Korrekturen: `glas-dicht` (Glas 0,88 statt 0,8; nicht in `p6a`).
- Reviews mit Belegen: `uebergabe/welle-2/p6a-review/`, `p6b-review/`, `p7-review/`. Lieferungen der Umsetzer:
  `uebergabe/welle-2/p6a/`, `uebergabe/p6b/`, `uebergabe/p7/` (bzw. `welle-2/<paket>/korr/` für die Korrekturen).
- **Bekannte Reste für die Vorschau** (der Nutzer entscheidet): Glas 0,8 gegen 0,88; kleiner Wagen im Abschluss (im
  Wald kaum lesbar); Lavanetz hinter der Karte am Vulkan; Sterne 10: der rote Strahl läuft unter der Karte bis an den
  Wagen; Dorf-Übersicht ohne Werte hat eine leere Kachelhälfte; Knopf golden gegen hell; Hinweiszeile zur Lampe sieht
  aus wie der allgemeine Hinweis; Glimmen der Lampe kaum zu sehen; Kicker «Im Dorf · Erstes Licht» liegt kurz auf dem
  hellen Grat.
- **Proben erwarten mit Schalter noch das Alte** (`geschichte-probe`: `#solved-msg`, Angebot; `brett-probe --nur
  reise`): kein Fehler des Spiels; wird mit dem Aufräumen nach der Wahl angepasst (für das Angebot schon in den
  Korrekturen von P7).
- Gefunden und behoben: Der Test `texte` war seit der Nacharbeit rot («Ring» in `eingabe.js`, «Vorwärmen» in
  `schleife.js`), weil er nach den Merges nicht lief; jetzt bewusste Ausnahmen (d34ecb4) und `texte` läuft bei jedem
  Merge mit (`logic testschnittstelle texte typecheck app`, dazu die betroffenen).
- Lehre: Zwei Pakete ergänzten denselben Import in `geschichte.js`; der Build brach erst nach dem Merge. Nach jedem
  Merge die Build-Ausgabe ganz ansehen. Agenten arbeiten im Scratchpad nur in eigenen Unterordnern (ein Protokoll
  eines anderen Auftrags wurde überschrieben).
- Die Prüfschlange ist der Engpass: Messläufe laufen allein, leichte Läufe warteten bis 1,5 Stunden dahinter.

**Als Nächstes:** Korrekturen P6b und P7 gegenlesen und mergen; P5 mergen und von Fable reviewen lassen (auch «keine
Sackgasse» und Bildtakt); P6c mergen und reviewen; dann **eine Vorschauseite für Welle 2** (je Paket eine Ansicht mit
Filmen und Bildern vom Handy, vorher gegen nachher, Auswahl und Text zum Kopieren). Nach der Wahl: Gewähltes wird
Standard, Schalter, `w2-*.css` und `welle2.js` aufräumen, Proben anpassen. Danach Welle 3.

## Pause am 24.12.2026, Nachmittag (gilt vor der Tabelle darüber, wo beide sich widersprechen)

Der Nutzer hat pausieren lassen («wir machen morgen weiter»). Es läuft nichts mehr: alle Agenten und der eigene
Testlauf gestoppt, kein Chrome, kein Node von uns. `feature/aussehen` steht lokal auf 564d907 (plus dieser Datei),
gepusht nur bis 536c3c9. Alle Arbeitskopien sind sauber (nichts uncommittet).

**Gemergt seit dem Morgen:** Korrekturen P6a (f347bbe), Korrekturen P6b (73a0efd), P6c Kopfzeile (bdc7769), P5 Dorf
(564d907). Kurzname `w2=neu` = `p6a`, `p6b`, `p7`, `p6c`, `p5`.

**Mitten in der Arbeit angehalten (morgen je neu anstossen)**
1. **Tests nach den Merges von P6c und P5 sind unvollständig.** Grün: `testschnittstelle texte app geschichte
   typecheck`. **Nicht gelaufen:** `logic`, `loesungsplan`, `speicher`, `golden` (P5 ändert `src/logik.js` und
   `src/daten/level.js`). `logic` brach einmal mit «fetch failed» ab (die lokale IPv6-Adresse `::1` ist auf dem
   Rechner zeitweise nicht erreichbar; mit `NODE_OPTIONS=--dns-result-order=ipv4first` starten), die Wiederholung
   stand 25 min in der Schlange und lief in die eigene Zeitgrenze. Morgen zuerst, mit langer Zeitgrenze und
   `LEISE_VORRANG=100`.
2. **P7 Einstieg, Korrekturen** (acht Punkte aus dem Review): fünf Commits auf `feature/aussehen-p7` (58d587d …
   d4b70a8, Arbeitskopie `…/p7`, vorher per ff auf f347bbe gebracht), **nicht gemergt**, die Schlussmessungen des
   Umsetzers liefen noch (Belege bisher in `uebergabe/welle-2/p7/korr/`). Offen laut Auftrag: Punkt 3 (eine
   Zeitgrenze von 8 s) und Punkt 8 (Lücke nach «Beginnen» unter Last) sind in den Commit-Titeln nicht zu erkennen;
   beim Umsetzer nachfragen bzw. Bericht abwarten. Dann mergen (Konflikte mit P6b/P6c/P5 in `geschichte.js`,
   `tests/geschichte-probe.mjs` möglich), bauen, testen.
3. **Review P5 Dorf** (Fable): angefangen, kein Bericht. Zwischenstand in `uebergabe/welle-2/p5-review/`
   (`probe-g1…g11.json`, `takt.json`, `gleich*`, Bilder, Film). Auftrag neu geben oder den Agenten fortsetzen;
   wichtigste Fragen: Sackgasse/Verwirrung, Entscheid 8 (`lang-nur` gegen `lang`), Bildtakt mit `nicken`, ohne Schalter
   gleich (auch `logik.js`, `level.js`), Zusammenspiel mit `w2=neu`.
4. **Review P6c Kopfzeile** (Fable): angefangen, kein Bericht; Zwischenstand in `uebergabe/welle-2/p6c-review/`.
   Mitgeben: Zeile der Ziele auf hellem Sand schwach, Lavaadern durch die Zeile (am Bogen
   `uebergabe/welle-2/p6c/kopfzeile/bogen.jpg` gesehen); der Hof ist weg, kein Umbruch mehr.
5. **Aufnahmen für die Vorschau, Teil 1 (Knöpfe, «Gelöst»)** (Opus): Werkzeuge geschrieben
   (`uebergabe/werkzeug/w2v-*.mjs/.sh`), Arbeitskopie `…/aufnahme` (losgelöst auf 564d907, `node_modules`
   verknüpft), aber **noch kein Clip und kein Bild** in `uebergabe/vorschau-w2/`: Die Läufe standen in der Schlange.
   Teil 2 (Einstieg, Dorf, Kopfzeile, Überblick) erst nach den Korrekturen aus den Reviews.

**Vorschauseite Welle 2 (Gerüst steht):** Baukasten im Scratchpad der Sitzung, Ordner `leitung/w2-seite/`
(`daten.js` mit fünf Ansichten und 25 Fragen, je Option die Schalter; `aufbau.js`, `baue.mjs` setzt aus
`uebergabe/vorschau-nach/index.html` zusammen; Probe gerendert). Das Scratchpad überlebt einen Neustart nicht
sicher: Die drei Dateien liegen als Kopie in `uebergabe/vorschau-w2/seite/`. Die Seite liest `inhalt.json`
(Vergleiche mit `paket` = Kennung des Punkts); die Aufnahmen liefern `inhalt-<ansicht>.json`.

**Ergebnisse des Tages in Kürze**
- P6b nach Korrektur: «Weiter» am Weltabschluss nimmt im ersten Bild an, Aufbau steht nach 0,5 s, Abgang ohne
  Sprung, Stern blitzt in der Leiste, wenn die Karte ihn nicht zeigen konnte. Die Glocke kommt am Abschluss nach
  0,42 s statt 1,0 s. Filme der Karte vom ersten Mal sind veraltet.
- P5 (Bericht des Umsetzers, ungeprüft): Übung 1 10,4 statt 13,2 s, Übung 2 10,2 statt 15,8 s, Übung 3 15,6 statt
  18,3 s, Übung 4 gleich; keine Sackgasse in 234 Ständen und 26 Zufallsläufen; ohne Schalter 17 von 17 Bildern
  gleich; Strichring im Bild nur ~6 % heller; `tests/geschichte-probe.mjs` kennt die neue Schrittfolge nicht.
- P6c (Bericht des Umsetzers, ungeprüft): 0 Umbrüche über 244 Kopfzeilen je Sprache, Unterkante überall 87,
  ohne Schalter 12 von 12 Bildern gleich.
- Die Prüfschlange ist der Engpass (bis zwölf Wartende; leichte Läufe warten hinter jeder Kette alleiniger Läufe).
  Morgen weniger Aufträge gleichzeitig messen lassen: erst Tests und P7 mergen, dann die zwei Reviews, die Aufnahmen
  zuletzt.

## Stand am 25.12.2026 (gilt vor den beiden Abschnitten darüber)

`feature/aussehen` steht lokal auf 2246fcc (plus dieser Datei), gepusht weiter nur bis 536c3c9. Die fünf Punkte aus
«Mitten in der Arbeit angehalten» sind erledigt. **Die Vorschauseite ist vollständig; es fehlt die Wahl des Nutzers.**

**Gemergt am 25.12.:** Korrekturen P7 Einstieg (e28aa24), Korrekturen P5 Dorf (706b324), Korrekturen P6c Kopfzeile
(2246fcc; danach `testschnittstelle texte app geschichte typecheck` grün). Nach jedem Merge Build in
Ordnung und grün: `logic` (2096), `testschnittstelle`, `texte`, `app`, `geschichte`, `loesungsplan`, `rezept`,
`typecheck`, `golden` (842 Level); am Stand 564d907 auch `speicher`.

**Reviews (Fable), alle «reif für die Vorschau»**
- **P7 Einstieg:** acht «Sollte», sieben behoben, Punkt 8 gemildert (unter vierfach gebremstem Prozessor in 2 von 6
  Läufen noch eine Lücke von 100 ms im ersten Bild nach «Beginnen»). «Üben»: Bühne weg nach 0,03 s (heute 1,66),
  bedienbar nach 9,06 s (12,57). «Gleich in den Wald» ist etwas langsamer als heute (11,1 gegen 10,6 s, der Wald lädt
  erst bei der Wahl). `tests/app-probe.mjs:81` und `tests/bildvergleich.mjs:411` wählen den Knopf noch per
  `nth-child`: beim Aufräumen auf `data-wahl="ueben|los"` umstellen.
- **P5 Dorf:** keine Sackgasse (246 Stände), Bildtakt in Ordnung, ohne Schalter gleich. Empfehlung zu Entscheid 8:
  `lang-nur` (nur langes Drücken dreht), mit Netz: Ab dem dritten vergeblichen Tipp bleibt die Hand stehen und zeigt
  das Drücken in Schleife (1,8 s je Runde). Strichring weglassen. `nicken` kostet Schattenläufe (5,8/s in Ruhe).
  Behoben: Schild wartet nach dem Menü, «Weiter» wächst mit Schein, Füllring bricht ab, die Hand behält ihre Seite.
- **P6c Kopfzeile:** alle Zustände in Ordnung, aber der Kontrast der Zeile der Ziele ist gefallen (Wüste 5,53 → 2,60,
  Meer 4,85 → 2,20). **Korrigiert und gemergt:** hellere Zeile und Schleier von 164 px als Standard mit `kopf` (Ziele
  Wüste 3,65, Meer 3,07), kräftiger Schleier als Schalter `schleier-kraeftig` (5,24 und 4,53; auf Sand als dunkleres
  Band zu sehen), alle Regeln der Rauten hinter `html.w2-rauten`, vor der ersten Drehung wächst keine Raute (27 von
  244 Leveln beginnen mit einem leuchtenden Ziel), Schleier reicht unter den Hinweis ausserhalb der Geschichte (dort
  auch `.sub` in der Farbe des Kickers). Belege in `uebergabe/welle-2/p6c/korr/`.

**Vorschauseite «Prisma Vorschau Welle 2»:** als Artifact angelegt (privat; Adresse im Merkzettel). Quelle
`uebergabe/vorschau-w2/`: `seite/daten.js` (sechs Ansichten, je Option die Schalter), `seite/aufbau.js`,
`seite/baue.mjs` (Aufruf `node baue.mjs ../../vorschau-nach/index.html ../index.html`), `inhalt.json`
(zusammengeführt aus `inhalt-<ansicht>.json`), `clips/`, `bilder/`. Drin sind alle sechs Ansichten mit 26 Fragen und 129
Vergleichen (292 Dateien): Überblick 7, Knöpfe 20, «Gelöst» 42, Einstieg 12, Dorf 22, Kopfzeile 26 (23 Bildvergleiche
aus `welle-2/p6c/korr/kopfzeile/`, ohne `knoepfe` aufgenommen, dazu drei Filme zum Treffer der Raute). Zum Ändern:
`daten.js` oder `inhalt-<ansicht>.json` anpassen, `inhalt.json` neu zusammenführen, neu bauen, mit `publish_files`
(Slug und letzte Version) nur die geänderten Dateien schicken. Geprüft im Browser (breit und 412 Punkte) mit `…/leitung/w2-seite/pruef/schau.mjs` im Scratchpad.

**Aufnahmen (alle fertig):** Knöpfe und «Gelöst» von 564d907, Einstieg und Dorf von 706b324, Raute und Überblick von
2246fcc; «heute» im Dorf, bei Knöpfen und «Gelöst» aus `welle-2/vorher/`, sonst neu ohne Schalter aufgenommen.
Grundfassung im Dorf `knoepfe,karte,dorf-satz,ablauf,band,hand,kegel2,schild,lang-nur,nicken,schein`; «alles Neue» im
Überblick ist `w2=neu` ausgeschrieben. Werkzeuge `uebergabe/werkzeug/w2v-*`.

**Beim Durchsehen aufgefallen, ungeklärt**
- In der Übersicht liegt der Kreis des Dorfs über dem Anfang von «IM DORF 4 / 4» (ob schon ohne Schalter so: prüfen).
- `schliessen` wirkt nur auf die Übersicht, nicht auf das Menü.
- `brett-probe` mit `w2=p6c` einmal 1 Pixel Lücke im Kernquader (vier Wiederholungen grün).
- Letztes Level der Sterne: Der rote Strahl läuft unter der Karte bis an den Wagen.
- Der Ring der zeigenden Hand füllt sich beim langen Drücken im Uhrzeigersinn und ist klein, der echte Füllring läuft
  gegen den Uhrzeigersinn und ist grösser (die Korrektur 87cbd10 gilt nur für die Schleife nach drei Tipps; heute
  schon so). Die Hand bleibt während des eigenen Drückens stehen und verdeckt einen Teil des echten Rings.
- Die Antwort auf den ersten und zweiten blossen Tipp (`lang`, `lang-nur`): zwei Ringe laufen ineinander, unklar.
- Ränder: Kapsel und «Dorf überspringen» stehen rund 12 px vom Rand, Karte, Band und «Mit Noa üben» rund 16 px.
- Überblendung ins Dorf: etwa 0,3 s zwei Polarsterne zugleich (beim Weg in den Wald auch zwei Schwärme Glühwürmchen).
- «Gleich in den Wald»: nach der Wahl etwa 2 s gemaltes Bild ohne Text; nicht schneller als heute.
- Kurz nach dem Erscheinen des Angebots Lücken von 140 bis 350 ms um den Tipp auf «Üben», heute wie neu (mit 8 s
  Ruhe davor weg); beim Weg vom Menü in die Wüste rund 270 ms, heute wie neu. Ursache nicht gesucht.
- Die Namenszeile der Knöpfe erscheint, während die Strahlen einlaufen; ein sofortiger erster Zug ist ungeprüft.
- «Tippen» unter dem ersten Satz im Dorf liegt auf dem hellen Berggrat, kaum lesbar (heute wie neu).

**Nach der Wahl des Nutzers:** Gewähltes wird Standard; Schalter, `w2-*.css` und `welle2.js` aufräumen; Proben
anpassen (`geschichte-probe` für `karte` und `ablauf`, `app-probe`, `bildvergleich`). Offen beim Nutzer: Hörprobe der
Töne am Poco, Abnahme am Gerät.

## Wahl des Nutzers für Welle 2 (25.12.2026, Nachmittag; gilt vor dem Abschnitt darüber)

Die Wahl steht wörtlich in `welle-2-wahl.md` (20 Namen werden Standard, 14 fallen weg; Bemerkung des Nutzers: «die
knöpfe brauchen keine namen»). Abweichend von der Empfehlung: Glas dichter, keine Namen, Tastenton übernommen (ohne
Hörprobe), am Abschluss einer Welt Satz und Kleiner Wagen, kein Schild mit dem Rezept, Kegel beim Weigern.

**Ablauf danach (wie nach Welle 1):**
1. **Aufräumen (Ticket 12):** Branch `feature/aussehen-w2-fest`, Arbeitskopie `../prisma.worktrees/fest`. Der Schalter
   `?w2=`, `welle2.js` und `w2-*.css` fallen weg, das Gewählte ist Standard. Beleg des Umsetzers in
   `uebergabe/welle-2/fest/` (192 Stände im Handyformat vorher mit Schalterliste gegen nachher ohne; Kontaktbögen
   `blatt-*.jpg`). Ein unabhängiges Review läuft; gemergt wird nach dem Review.
2. **Aufnahmen des fertigen Stands** nach `uebergabe/neu2/` (Aufbau wie `uebergabe/neu/`, aus der Arbeitskopie
   `../prisma.worktrees/neu2`, losgelöst auf dem Stand des Aufräumens).
3. **Neubenotung** der sechs Blickwinkel nach `gutachten/welle-2/`.
4. **Nacharbeit zu Welle 2** hinter einem Schalter, mit Vorschauseite für den Nutzer: die ungeklärten Punkte aus dem
   Abschnitt darüber, soweit die Wahl sie nicht erledigt hat (die Namenszeile entfällt), und was die Gutachten finden.
5. Danach Welle 3 (`spec.md`); den Bau gibt der Nutzer frei.

**Beim Durchsehen der gewählten Zusammenstellung aufgefallen (Umsetzer des Aufräumens, nichts geändert):**
- Handy quer: Die Karte ist nur eine Zeile oben, ohne Drehungen, Zeit und Kleinen Wagen (schon mit Schalter so).
- Dorf, Übung 1: Der Satz nennt den Kristall, im Lichtkegel steht nur der Spiegel (kein zweiter Kegel gewählt).
- Dorf, «Mischung»: Ohne Schild steht das Rezept nur kurz am Kristall; bei «Rot und Grün ergeben Gelb» ist es weg.
- Dorf: «Ein Finger dreht die Ansicht …» steht ab Übung 2 in jedem Schritt ab dem zweiten, bis man einmal dreht.
- Neben der Kapsel ohne Namen steht im Dorf «Dorf überspringen» in Worten; «Weiter» auf der Karte ist dunkel, im
  Band golden.
- Reise ins Meer und in die Wüste: Kicker und «Tippen» auf hellem Himmel schwach lesbar.

## Pause am 25.12.2026, Abend (hier weitermachen; gilt vor dem Abschnitt darüber)

Der Nutzer hat pausiert («pausiere alles, wir werden morgen weitermachen»). Es läuft kein Agent und kein Lauf.

**Erledigt**
- **Aufräumen gemergt (edf156a, lokal):** `?w2=`, `welle2.js` und `w2-*.css` sind weg, das Gewählte ist Standard
  (42 Dateien, +929 −1834). Umsetzer: 192 Stände im Handyformat vorher mit Schalterliste gegen nachher ohne, 177 mit
  Abweichung 0, 15 mit höchstens 1/255 (Streuung der Rasterung, durch Wiederholung belegt); Node-Tests, Golden,
  Typecheck und die Proben `geschichte-probe`, `app-probe`, `sprachwechsel-probe` grün. Unabhängiges Review (Fable):
  «mergen», kein «Muss»; 7310 Knopfzustände mit Maus im Handyformat ohne sichtbare Abweichung; die eine Zeile im
  README ist berichtigt (172e923). Nach dem Merge: Build in Ordnung; die Tests sind auf dem gemergten Stand nicht noch
  einmal gelaufen (der Baum ist bis auf `.scratch/` derselbe wie auf dem Branch).
- **Angenommene Abweichung:** Eintrag der Sprachliste mit stehengebliebenem Hover und Tastaturfokus zeigt jetzt die
  Fokusfläche und weisse Schrift (vorher von einer Rücksetzregel unterdrückt).
- **Aufnahmen des fertigen Stands:** `uebergabe/neu2/` (Stand cca6aff, im Code gleich wie edf156a; 19 Filme, 89
  Kontaktbögen, 127 Standbilder, 1,6 GB; Einstieg `neu2/filme.md`). Beobachtungen des Aufnahme-Agenten und des
  Umsetzers, ungeprüft: `neu2/auffaellig.md`.

**Als Nächstes**
1. **Neubenotung:** sechs Gutachten (Fable) nach `gutachten/welle-2/` (Ordner ist angelegt, leer): `elemente`,
   `licht`, `animation`, `spielfluss`, `steuerung`, `oberflaeche`. Grundlage: `neu2/filme.md`, die früheren Gutachten
   (`gutachten/<x>.md`, `gutachten/welle-1/<x>.md`), `spec.md` (Massstab, Erwartung der Noten), `welle-2-wahl.md`;
   `neu2/auffaellig.md` nur als Hinweis, wo hinsehen. Aufbau wie `gutachten/welle-1/` (Note, Urteil, frühere Befunde,
   neu aufgefallen, was zur 8 fehlt, nicht geprüft), je Punkt: Nacharbeit zu Welle 2, Paket von Welle 3 oder ungeplant.
2. **Nacharbeit zu Welle 2** aus den Gutachten und den ungeklärten Punkten, hinter einem Schalter, mit Vorschauseite.
3. Welle 3 gibt der Nutzer frei.

**Aufräumen (zur Liste unten dazu):** Arbeitskopien `fest`, `neu2` (beide mit Junction `node_modules`: zuerst die
Junction mit nicht-rekursivem `rmdir` entfernen), Branch `feature/aussehen-w2-fest`; `uebergabe/neu2-verworfen/`
(957 MB) und in `uebergabe/welle-2/fest/` alles ausser `vorher-1`, `vorher-2`, `nachher-2`, `gruppen.txt`,
`bericht.md` und den Bögen; die unbenutzte Regel `.k-haupt.k-zwei` in `src/stil/baustein.css` (schon vor Welle 2 tot).

## Neubenotung nach Welle 2 (26.12.2026, nur Handy; gilt vor dem Abschnitt «Pause am 25.12.»)

Gutachten in `gutachten/welle-2/`, Aufnahmen des fertigen Stands (cca6aff, im Code gleich wie edf156a) in
`uebergabe/neu2/` (`filme.md`, `auffaellig.md`).

| Blickwinkel | 21.12. | 23.12. | 26.12. | Kern | Zur 8 |
|---|---|---|---|---|---|
| Spielsteine | 5 | 6,5 | 7 | der halbe Punkt kommt aus der Nacharbeit zu Welle 1; lesbar, aber nicht begehrenswert (Kristall flach, Glas milchig, Filter auf Sand blass) | mit Nacharbeit und P10 rund 7,5; die 8 braucht ein ungeplantes Paket «Kristall und Glas» |
| Licht und Strahlen | 6 | 7,5 | 8 | Komet, Trefferring und Lichtstoss tragen auf Sand; knapp, weil Rot und Blau dort ohne heissen Kern sind | erreicht; Bestätigung am Poco im Tageslicht fehlt |
| Animation | 6 | 7 | 7,5 | saubere kleine Bewegungen neu; harte Schnitte, ein Textsprung und doppelte Sterne an den Nahtstellen des Einstiegs | mit der Nacharbeit knapp 8, mit P10, P7c, P7b sicher; Ton ungehört |
| Spielfluss | 6 | 6 | 7 | Dorf auf Studio-Niveau (zwölf Schritte, zwei «Weiter»), Angebot eindeutig; erste Drehung erst nach 70,6 s, Weg aus dem Dorf unverändert | 7,5 mit P7c, 8 mit Nacharbeit, P7b und bestandenem Test mit einer fremden Person |
| Steuerung | 6 | 7 | 7,5 | Brett und Knöpfe antworten auf jedem Grund; Kamera ohne Weg zurück, Ring fürs lange Drücken in drei Gestalten | auf der Kippe mit P9a; belastbar erst mit Hörprobe oder Haptik |
| Oberfläche | 6,5 | 6,5 | 7,5 | Kapsel, Karte und Kopfzeile tragen in jedem Level; Kollisionen in der Übersicht, zwei Randmasse, Reise und Start noch alt | mit Nacharbeit, P9b und P7b die 8 am unteren Rand |

**Nacharbeit zu Welle 2 (Ticket 13, meine Auswahl aus den Gutachten):** drei Pakete nebeneinander, Branches
`feature/aussehen-nach-a` (Einstieg), `-nach-b` (Dorf), `-nach-c` (Oberfläche), Arbeitskopien
`../prisma.worktrees/nach-a|b|c`. Fehler (harte Schnitte im Angebot, doppelte Sterne in den Überblendungen,
Textsprung beim Abschied, Kegel erlischt in einem Bild, Füllring schliesst nicht, zwei Kopfzeilen beim Schliessen der
Übersicht) ohne Schalter; zwölf Vorschläge hinter `?nach=<liste>` (`src/seite/nacharbeit.js`, `neu` = alle): `ring`,
`nein`, `ziel`, `rezept`, `kamerahinweis`, `prolog`, `rand`, `uebersicht`, `hauptknopf`, `kopf`, `abschluss`,
`filter`. Danach Review, Vorschauseite, Wahl des Nutzers.

**Entscheid des Nutzers (26.12.2026, wörtlich: «nei lass die offenen punkte mal noch weg»):** Das zusätzliche Paket
«Kristall und Glas» (für die 8 bei den Spielsteinen) wird vorerst nicht eingeplant, und der Test mit einer fremden
Person (für die 8 beim Spielfluss) bleibt vorerst liegen. Beides nicht von mir aus wieder aufbringen, höchstens beim
Zuschnitt von Welle 3 einmal erwähnen.

**Nicht in der Nacharbeit, für Welle 3 vorgemerkt (P10):** heisser Kern für Rot und Blau auf Sand als Vergleich,
Weiss und Gelb auf Sand so breit wie Rot, feine Teile auf Mindestgrösse, Zenitfarbe im Spiegelglas. **Bewusst nicht:**
die Kante der Spiegel wieder heller (der Nutzer hat am 23.12. die dunkelste Stufe gewählt). **Für P7c:** Wer «Gleich
in den Wald» wählt, bekommt nie eine Geste gezeigt (die Textwahl sieht keinen Satz vor, `spec.md` P7c schon: beim
Zuschnitt von Welle 3 klären). **Beim Nutzer:** Hörprobe am Poco, Test mit einer fremden Person (ohne ihn vergibt der
Gutachter beim Spielfluss keine 8), Haptik.

## Nacharbeit zu Welle 2 im Bau (26.12.2026, Abend; hier weitermachen, gilt vor dem Abschnitt darüber)

Ticket 13 (`issues/13-nacharbeit-welle-2.md`) ist in drei Paketen gebaut, jedes unabhängig geprüft (Fable) und nach
der Prüfung korrigiert. Alles nur lokal, nichts gepusht.

| Paket | Stand | Auf `feature/aussehen` |
|---|---|---|
| A «Einstieg» (A1–A3 ohne Schalter, `prolog`) | geprüft, korrigiert (9 Commits) | gemergt als `fceef98` |
| B «Dorf» (B1–B3 ohne Schalter, `ring`, `nein`, `ziel`, `rezept`, `kamerahinweis`) | geprüft, korrigiert (11 Commits) | gemergt als `0e68946` |
| C «Oberfläche» (C1 ohne Schalter, `rand`, `uebersicht`, `hauptknopf`, `kopf`, `abschluss`, `filter`) | geprüft («mergen»), Korrekturen laufen auf `feature/aussehen-nach-c` (Arbeitskopie `nach-c`) | noch nicht |

- **Mein Fehler in 6bd2946, behoben mit `414af69`:** `nacharbeit.js` stand nicht richtig in der Ladekette (`logic` rot)
  und der Name `aktiv` stiess mit einem Probentext zusammen (`testschnittstelle` rot).
- **Nach dem Merge von A und B gelaufen:** Build, `logic` 2098, `testschnittstelle` 3, `geschichte` 35, `rezept` 8,
  `texte` 22, `drehkurve` 11, `typecheck`. **Noch nicht gelaufen auf dem gemergten Stand:** `geschichte-probe --handy
  --dorf` ohne Schalter und mit `nach=neu` (beim Umsetzer von B zuletzt nur unter Fremdlast, mit Bildlücken; einmal
  wiederholen, wenn kein Android-Emulator läuft), `app-probe` mit `nach=neu` (erst mit C sinnvoll).
- **Offen bei C (Korrekturauftrag aus der Prüfung):** `hauptknopf` nennt beim Wiederholen eines gelösten Levels das
  falsche Level (`menue.js`, `naechstesLevel`); `filter` wirkt zu schwach (im Dorf fast null): ernsthafter Versuch,
  sonst fällt der Vorschlag weg; `rand` allein rückt «Dorf überspringen» bei 360 px an die Kapsel; C1: auf Wüste und
  Meer steht nach dem Schliessen der Übersicht 0,3 s der Himmel ohne Schleier.
- **Was die Prüfungen sonst ergaben (für die Vorschauseite wichtig):** `prolog` bringt den frühen Hinweis «Tippen» auf
  allen fünf Tafeln (Menü → Angebot 28,4 statt 35,0 s), auf Tafel 3 und 5 knapp 2 s vor dem Ende der Fahrt; er bleibt
  aus, solange das Dorf lädt. `nein` hat die rote Welle (ein Gutachter wollte sie ohne Rot). `ziel` und `rezept`
  streifen Abgewähltes (`kegel2`, `schild`): auf der Seite so benannt.
- **Vorschauseite «Prisma Vorschau Nacharbeit Welle 2»:** Gerüst steht in `uebergabe/vorschau-nach2/` (`seite/daten.js`
  mit den Texten und zwölf Fragen plus Ansicht «Schon behoben», `seite/aufbau.js`, `seite/baue.mjs`; Bau in `seite/`:
  `node baue.mjs ../../vorschau-nach/index.html ../index.html`). Die Aufnahmen für «behoben» (A, B), Einstieg und Dorf
  macht gerade ein Opus-Agent aus der Arbeitskopie `../prisma.worktrees/schau` (0e68946; «vorher» aus `neu2`,
  6bd2946) nach `vorschau-nach2/clips|bilder` mit `inhalt-behoben-ab.json`, `inhalt-einstieg.json`,
  `inhalt-dorf.json`. Die Aufnahmen für C (C1, sechs Vorschläge, «alle zusammen» als `paket: 'alle'`) folgen nach dem
  Merge von C. Dann `inhalt.json` aus den Teilen zusammensetzen, Seite prüfen (`schau.mjs`), als Artifact anlegen
  (URL nur in den Merkzettel).
- **Danach:** Wahl des Nutzers → Gewähltes wird Standard, `?nach=`, `nacharbeit.js`, `nach-a|b|c.css` aufräumen (die
  Prüfberichte nennen je Paket, was dabei wegfällt: bei A das fast unsichtbare Gras und die `boden`-Stufen, `.eigen`,
  `ruhe.wartend` nur falls `prolog` fällt; bei B der Verlauf `#fz-puls`, die fünf Abfragen in `fuehrung.js`; bei C
  `HELLE_HIMMEL`), README um den Stand ergänzen, STAND.md und CLAUDE.md nachführen.
- **Für Welle 3 zusätzlich vorgemerkt:** Beim Warten auf den Wald stehen 1,4–2,3 s (am Handy bis 8 s) der gemalte
  Polarstern und das Ladezeichen mit eigenem Polarstern zugleich am Himmel (schon vor der Nacharbeit so). Beim Öffnen
  der Übersicht stehen 133 ms zwei Kopfzeilen (C1 betraf nur das Schliessen). Direkt nach dem Schliessen ist die
  Übersicht 1,8 s lang nicht wieder zu öffnen. Tafel 4: «ein.» allein auf der dritten Zeile. `tools/leise.sh`: wartende
  Läufe können von neu gestarteten gleichen Vorrangs überholt werden (ein Reviewer wartete 95 Minuten).
- **Aufräumliste, neu dazu:** Arbeitskopie `schau` (mit Junction), Branches `feature/aussehen-nach-a|b|c`,
  `uebergabe/vorschau-nach2/roh/`, Ordner `review-a|b|c` im Scratchpad.

## Vorschauseite der Nacharbeit zu Welle 2 liegt beim Nutzer (26.12.2026, Abend; gilt vor dem Abschnitt darüber)

- Alle drei Pakete sind geprüft, korrigiert und lokal gemergt: A `fceef98`, B `0e68946`, C `784357f` (Konflikte nur in `src/stil/index.css`). Nach dem letzten Merge grün: Build, `logic` 2098, `testschnittstelle` 3, `geschichte` 35, `app` 8, `texte` 22, `rezept` 8, `typecheck`. **Nicht gelaufen auf 784357f:** `geschichte-probe --handy --dorf` (ohne Schalter und mit `nach=neu`) und `app-probe` mit `nach=neu` (auf den Branches je grün; nachholen, wenn kein Android-Emulator läuft).
- Korrekturen bei C nach der Prüfung: `hauptknopf` nennt das Level über `story.weiterZiel`/`menuStand` (auch im Dorf eine zweite Zeile, neuer Schlüssel `menue.wohin.uebung`); `filter` ist jetzt deutlich (Glas spiegelt den hellen Himmel kaum, Sättigung in der Wüste 0,26 → 0,56 bei Grün); `rand` allein rückt «Dorf überspringen» nicht mehr an die Kapsel; C1 ohne hellen Zwischenstand (Schleier sofort, nur die Schrift wartet); kleiner Wagen (34 pt) unter 860 px Höhe.
- **Artifact «Prisma Vorschau Nacharbeit Welle 2»** angelegt (privat; Slug und Adresse im Merkzettel): 121 Vergleiche (68 Filme, 174 Bilder, 62 MB), Ansichten «Schon behoben», Einstieg, Dorf, Oberfläche, «Deine Wahl»; zwölf Fragen. Quelle `uebergabe/vorschau-nach2/`; Aufnahmen aus den Arbeitskopien `schau` (0e68946) und `schau-c` (784357f), «vorher» aus `neu2`. Geprüft mit `schau.mjs` (kein Fehler, kein leerer Vergleich); die Filme hat niemand in Bewegung angesehen, nur als Einzelbilder.
- **Wartet auf:** die Wahl des Nutzers (eingefügter Text «Meine Wahl für die Nacharbeit zu Welle 2 von Prisma: …»). Dann wie im Abschnitt darüber unter «Danach».
- Beobachtungen der Aufnahmeläufe (ungeprüft, für Welle 3 oder das Festschreiben): mit `ring` zeichnet die Hand den Ring hellweiss, der echte ist im Dorf grauer; im Menü steht «0 / 10» beim Bergwald knapp über dem Kreis; bei den Planeten liegt ein Planet hinter «DIE» der Kopfzeile; am Vulkan läuft ein Lavariss durch «ZIELE»; `hauptknopf` allein: «Dorf überspringen» 3–4 pt links vom Band; `abschluss`: der Schein des neuen Sterns reicht bei Meer und Wüste bis an den Titel.
- Aufräumliste, neu dazu: Arbeitskopie `schau-c` (mit Junction), `uebergabe/vorschau-nach2/roh/` (rund 5,7 GB), Werkzeuge `nach2-*`, `nach2c-*` bleiben.

## Wahl des Nutzers für die Nacharbeit zu Welle 2 (26.12.2026, Abend; gilt vor dem Abschnitt darüber)

- **Alle zwölf «Übernehmen», keine Bemerkungen** (wörtlich in `nacharbeit-welle-2-wahl.md`); kein Einwand zu den sieben behobenen Fehlern.
- **Ticket 14** (`issues/14-nacharbeit-welle-2-fest.md`): alle zwölf werden Standard, `?nach=`, `nacharbeit.js` und `nach-a|b|c.css` fallen weg. Ein Opus-Agent baut es in `../prisma.worktrees/fest2` (Branch `feature/aussehen-nach-fest`), Beleg nach `uebergabe/welle-2/fest2/` («vorher» aus `schau-c` mit `nach=neu`).
- **Danach:** unabhängiges Review (Fable), Merge mit `--no-ff` nach `feature/aussehen`, Build und Tests, CLAUDE.md nachführen; dann Neubenotung der sechs Noten am fertigen Stand (kurz, an den vorhandenen Aufnahmen plus Stichproben) und der Zuschnitt von Welle 3 (den Bau gibt der Nutzer frei).

## Pause am 26.12.2026, spät: Ticket 14 umgebaut, Beleg unvollständig (hier weitermachen)

- **Stand des Umsetzers** (Branch `feature/aussehen-nach-fest`, Arbeitskopie `../prisma.worktrees/fest2`, sauber, Basis 1398881, nicht gemergt): 275d309 Prolog, 53535fc Dorf, fb9b9ef Oberfläche, b305521 Schaltermodul gelöscht, 07459b1 README, cbfde2a Fix Schleife der Hand, 373afb5 Test dazu, 69fdba0 Fix `position` am Satz des Abschlusses. Umfang 1 bis 6 laut ihm erledigt.
- **Beleg bisher (Angaben des Umsetzers, von der Leitung nicht nachgeprüft):** Pixelvergleich 278 von 283 Ständen bytegleich; fünf Stände «Abschluss einer Welt» wichen um höchstens 2/255 ab, 69fdba0 soll das beheben, ist aber nicht nachgemessen. Zeitmessungen stimmen in ungestörten Läufen; drei Läufe hatten Bildlücken ungeklärter Ursache. Node-Tests und `typecheck` grün, nach den letzten Fixes aber nur teilweise wiederholt (nichts nach 69fdba0). Proben `app-probe`, `sprachwechsel-probe`, `geschichte-probe --handy --grad leicht` bestanden; `--handy --dorf` erst in der Wiederholung (erster Lauf zwei Lücken 127/129 ms).
- **Fehlt:** Aufnahme `nachher-6` mit dem endgültigen Build (bei 21 von 283 abgebrochen; «vorher» ist vollständig), Zeittabellen der Runden 8 und 9, Kontaktbögen, `bericht.md`, Tests nach 69fdba0. Befehle, Ablage und Beobachtungen: `uebergabe/welle-2/fest2/pause.md`.
- **Weiter so:** den Umsetzer (oder einen neuen Opus-Agenten mit `pause.md` als Einstieg) den Beleg fertigstellen lassen; dann Review mit Fable (besonders: cbfde2a zeigt, dass der Umbau Verhalten ändern konnte, das nur die Zeitmessung sieht; Tests nicht aufgeweicht?), Merge `--no-ff`, Build und Tests, CLAUDE.md nachführen.
- Proben der Leitung auf 784357f vor dem Umbau: `app-probe` grün ohne Schalter und mit `nach=neu`; `geschichte-probe --handy --dorf` rot nur wegen Bildlücken (Fremdlast) und weil die Probe die zweite Zeile des Hauptknopfs nicht kannte (dem Umsetzer gemeldet).

## Welle 2 ist abgeschlossen (27.12.2026; hier weitermachen, gilt vor allen Abschnitten darüber)

- **Ticket 14 gemergt:** `323e6ee` (Umbau, acht Commits bis 69fdba0) und `c369ea9` (Nachtrag 08814e8: `geschichte-probe --dorf` prüft am Handy, dass die Schleife der Hand mit ihrem Anflug beginnt). Die zwölf Vorschläge der Nacharbeit gelten ohne Schalter; `?nach=`, `src/seite/nacharbeit.js` und `src/stil/nach-a|b|c.css` gibt es nicht mehr. `feature/aussehen` ist nur bis 536c3c9 gepusht; `main` unberührt.
- **Beleg des Umsetzers** (`uebergabe/welle-2/fest2/bericht.md`, `zeit.md`, vier Kontaktbögen): 283 Stände, für jeden ein bytegleiches Bild zu «vorher mit `nach=neu`» (Rest Streuung der Rasterung, je mit Gegenprobe vorher/vorher); Zeiten von Hand und Ring, frühem Hinweis, Übersicht, Angebot gleich.
- **Unabhängige Prüfung (Fable): «mergen», kein Muss.** Eigene 88 Stände (auch quer, 360 × 640, Maus, «weniger Bewegung», Englisch) samt aller berechneten Stile, eigene Zeitspuren (Hand in neun Abläufen und vier Lagen, Abschluss der Welten 2 bis 6, Übersicht), sieben Mutationsproben erkannt. Einziger «Sollte»-Befund (Fehler von cbfde2a ohne Test) ist mit dem Nachtrag behoben (Mutation fällt mit 2499 ms, Stand 0 ms, zweimal bestanden).
- **Nach dem Merge auf dem Hauptverzeichnis grün:** Build, `logic` 2098, `testschnittstelle` 3, `geschichte` 35, `app` 8, `texte` 22, `rezept` 8, `drehkurve` 11, `speicher` 5, `levelliste` 54, `golden`, `typecheck`. Proben liefen auf dem Branch (gleicher Code): `app-probe`, `sprachwechsel-probe`, `geschichte-probe --handy` mit `--dorf`, `--grad leicht`, `--menue`, `--uebersicht`, `--finale leicht`. **Nicht gelaufen:** `--quer` mit der neuen Prüfung, die übrigen Grade, ganzer Testsatz, Bildvergleich (bewusst), Desktop, echtes Gerät.
- **Unsichtbare Stiländerungen des Umbaus** (von der Prüfung gemessen, ohne Wirkung im Bild): `.fuehrung-weiter` im Handy quer Radius 22 statt 999 px und `min-height: 0`; verborgene Bestmarke am Abschluss 1 × 1 px; `#btn-skip` erbt `min-height: 44px`. `position: relative` an `#solved-satz` (`oberflaeche.css` um 331) steht nur für die Bytegleichheit und kann weg, wenn die Referenzen nach Welle 3 neu geschrieben werden.
- **Für Welle 3 vorgemerkt, neu:** kommt die Hand im Dorf von selbst wieder, steigt sie mitten in der Schleife ein (wie bisher); `.ueb-haken` 13 px (die 16 px aus der Nacharbeit wirkten nie); viele alte Profilordner `prisma-chrome-*` im Temp-Ordner (Aufräumen).
- **Nächste Schritte:** (1) Neubenotung der sechs Noten am Stand c369ea9 (Fable, nur Handy; Aufnahmen aus `fest2` und der Vorschauseite, dazu Stichproben in Bewegung); (2) Zuschnitt von Welle 3 (P9a, P7c, P10, P8, P7b, P9b plus Vormerkungen); den Bau gibt der Nutzer frei. Push von `feature/aussehen` und alles zu `main` nur auf sein Ja.
- **Aufräumliste, neu dazu:** Arbeitskopie `fest2` (mit Junction) und Branch `feature/aussehen-nach-fest`; Scratchpad-Ordner `review-fest2`; `uebergabe/welle-2/fest2/` bis auf `bericht.md`, `zeit.md` und die Kontaktbögen.

## Pause am 27.12.2026, Nachmittag: Neuaufnahme für die Neubenotung angehalten (hier weitermachen)

- `feature/aussehen` ist auf Ja des Nutzers bis `41d7558` gepusht (27.12.); `main` unberührt.
- **Neuaufnahme des fertigen Stands** (Arbeitskopie `fest2`, 08814e8, ohne Schalter) nach `uebergabe/neu3/`, Aufbau wie `neu2/`: 10 von 25 Filmen fertig (`einstieg`, `einstieg-wald`, `uebung-1`, `uebung-2`, neu `falsch-1`, `falsch-4`, `rezept-4`, `abschluss-meer`, `abschluss-wueste`, `abschluss-vulkan`). **Fehlen:** `uebung-3`, `uebung-4`, `welt-1` bis `welt-6`, `bedienung`, `reise`, `weigern-sand`, `weigern-dunkel`, `bestwert`, `uebersicht`, `nach-geloest`, alle Bögen und Standbilder, `filme.md`, `auffaellig.md`, `zeiten.md`. Werkzeuge `uebergabe/werkzeug/neu3-*` sind angelegt; Befehle und erste Auffälligkeiten in `neu3/pause.md` (`neu3-filme.sh` mit den 15 fehlenden Namen aufrufen, ohne Namen nimmt es alles neu auf).
- Vorläufige Zeiten (je eine Aufnahme, Angabe des Aufnehmers): Menü offen → Angebot 40,4 s (vorher 47,3), erste Drehung ab Filmbeginn 63,6 s (vorher 70,6).
- **Danach:** Neubenotung mit Fable an `neu3/` (voll: Animation, Spielfluss, Steuerung, Oberfläche; Spielsteine nur wegen `filter`; Licht ist unverändert und braucht kein neues Gutachten), Gutachten nach `gutachten/nacharbeit-2/`; dann Zuschnitt von Welle 3 (spec.md ab «Welle 3», plus Vormerkungen in den Abschnitten oben), Bau erst auf Ja des Nutzers.

## Neubenotung nach der Nacharbeit zu Welle 2 und Zuschnitt von Welle 3 (28.12.2026; hier weitermachen)

- **Aufnahmen des fertigen Stands** (`fest2`, 08814e8): `uebergabe/neu3/` (25 Filme, 128 Bögen, 176 Standbilder, `filme.md`, `zeiten.md`, `auffaellig.md`; Werkzeuge `werkzeug/neu3-*`). Erste Drehung ab Filmbeginn 63,6 statt 70,6 s; schneller ist nur der Prolog.
- **Gutachten** (Fable, fünf Gutachter, nur am Material, kein Gerät, kein Ton): `gutachten/nacharbeit-2/`. **Noten: Spielsteine 7, Licht 8, Animation 7,5, Spielfluss 7, Steuerung 7,5, Oberfläche 7,5** (alle wie am 26.12., aber fester; verschlechtert nichts). Pixelvergleich `neu2` gegen `neu3` an Steinen und Licht: keine Abweichung ausserhalb des Beabsichtigten.
- **Zuschnitt von Welle 3** steht in `spec.md`, Abschnitt «Welle 3: Zuschnitt nach der Neubenotung vom 28.12.2026»: sieben Pakete (P9a, P7c mit Nachlese Dorf, P10, P7b, P9b, neu P11 Nachlese Oberfläche, P8), Schalter `?w3=<liste>`, Vorschauseite, Wahl, Festschreiben wie bei Welle 2. Erwartet danach: Licht, Animation, Steuerung, Oberfläche 8; Spielsteine und Spielfluss 7,5 (die 8 hängt an den zurückgestellten Punkten «Kristall und Glas» und Test mit einer fremden Person; dem Nutzer am 28.12. einmal genannt).
- **Wartet auf:** das Ja des Nutzers zum Bau von Welle 3. Dann Tickets 15 ff. unter `issues/` schreiben (je Paket Wertetabelle, Schalternamen, Tests, Beleg), Schaltermodul `?w3=` anlegen, Umsetzer (Opus) in eigenen Arbeitskopien, Reviews (Fable).
- Lokal vor dem Server: alles nach `41d7558` (nur Doku). Push nur auf Ja.

## Welle 3 im Bau (28.12.2026, Nachmittag; hier weitermachen, gilt vor dem Abschnitt darüber)

- **Freigabe des Nutzers (28.12.2026, wörtlich): «ja baue welle 3 mit allen sieben paketen».**
- **Tickets 15 bis 22** (`issues/`, geschrieben von einem Fable-Agenten, von der Leitung nur Ticket 15 ganz gelesen): 15 Rahmen (Schalter, 63 sichtbare Namen und 13 Töne, Dateibesitz, dreizehn Regeln), 16 P9a, 17 P7c, 18 P10, 19 P7b, 20 P9b, 21 P11, 22 P8. Kurznamen `p9a` … `p11` und `neu` schalten nur die Grundfassung; zweite Stufen, Varianten mit Risiko und alles mit ⚠ (streift eine frühere Wahl: `waldhand`, `rezept-bleibt`, `knauf`, `kameraschritt`) nur bei Nennung; Töne unter `toene`.
- **Runde 0 erledigt:** `5f6790a` (`src/seite/welle3.js`, Import als Erstes in `szene.js`, sieben leere `src/stil/w3-<paket>.css`, README); Build, `logic` 2098, `testschnittstelle` 3, `typecheck` grün. Vergleichsstand «vorher»: Arbeitskopie `../prisma.worktrees/w3-basis` (31bdcc1, gebaut).
- **Runde 1 läuft (vier Opus-Umsetzer nebeneinander):** P9a in `../prisma.worktrees/p9a-w3` (Branch `feature/aussehen-p9a`), P10 in `p10-w3` (`-p10`), P7b in `p7b-w3` (`-p7b`), P11 in `p11-w3` (`-p11`). Belege nach `uebergabe/welle-3/<paket>/`, je mit `inhalt.md` für die Vorschauseite.
- **Danach:** je Paket Review (Fable), Korrekturen, Merge `--no-ff` in der Folge 16, 18, 19, 21; Runde 2: P7c und P9b (zuerst P7c mergen, P9b zieht nach); Runde 3: P8. Dann Vorschauseite (Fragen bündeln: 63 Namen sind zu viele Einzelfragen; je Paket Grundfassung als Bündel mit Einzelabwahl, Stufen als Auswahl, ⚠ in eigenem Block), Wahl, Festschreiben, Neubenotung, Referenzen neu, ganzer Testsatz, Abnahme am Poco.
- Fragen, die der Ticket-Autor für den Nutzer vorgemerkt hat (alle an der Vorschau, keine sperrt den Bau): Entscheid 11 (`strahl-kurz`, App-Zeichen), Entscheid 5 (`kameraschritt`), die drei ⚠-Vorschläge, `landung` (erkennt er den abgenommenen Fall wieder), `kopfgrund`, Töne am Ohr, Rot im Dorf nur noch für «steht fest».
- Gepusht ist `feature/aussehen` bis 41d7558; alles danach lokal.

## Stand 28.12.2026, 20 Uhr: Runde 1 von Welle 3 ist gemergt, Runde 2 im Bau (hier weitermachen)

- **Runde 1 ist ganz in `feature/aussehen`** (HEAD 5d48607, nur lokal): P10 f0e2d5b, P7b 95ae329 (bis 10e09e5), P9a 62aacb2 (bis 3fea73a, samt Behebung der Ruhe-Bildrate e672a96), P11 2ddad10 (bis 1a555c2); dazu zwei Korrekturen der Leitung für doppelte `import { welle3 }` (ca2e0e5, 5d48607: Git führt gleiche Zeilen an verschiedenen Stellen ohne Konflikt zusammen, der Bau bricht dann). Nach dem letzten Merge grün: Build, `logic` 2109, `geschichte` 35, `oberflaechenplan`, `kamerawerte` 19, `nachlesewerte`, `startbild`, `testschnittstelle`, `texte`, `app`, `speicher`, `drehkurve`, `wechselplan`, `loesungsplan`, `strahlzeit`, `golden`, `typecheck`, `geschichte-probe --handy --rueckfahrt`.
- **Proben mit Bildtakt auf 5d48607, alle bestanden** (ohne Schalter und mit `w3=p9a,p10,p7b,p11`): `geschichte-probe --handy --dorf`, `--uebersicht`, `--menue` (längste Lücke 18 bis 19 ms, keine über 50), `app-probe` (13 Schritte). Mit Grafikkarte: `ruhetakt-probe --handy --nur ruhe,wald` OK (stehendes Level 30 Bilder/s bei 60 Hz, 150 von 150 Bildern in Ruhe, drei Kristalle); `start-probe --handy --laeufe 2 --nur weiter` ohne Schalter, mit `w3=p7b` und mit `einladung-frueh` je «in Ordnung», p95 16,9 bis 17,2 ms in allen Phasen, Knopf 2,90 s gegen 2,61 s nach `.go`; ein einzelner Ausreisser von 162 ms in der Startphase mit `w3=p7b` (einer von vier Läufen mit Startbild; am Poco ansehen). **Aufruf merken:** `ruhetakt-probe` und `start-probe` brauchen `GPU=1 LEISE_MAX_CPU=100 LEISE_CPU=100` vor `tools/leise.sh`; ohne `GPU=1` laufen sie in SwiftShader mit rund einem Bild je Sekunde und sagen nichts aus (die Schalter `--gpu` kennen sie nicht).
- **Runde 2 im Bau** (Opus, parallel, Basis 5d48607): P7c in `../prisma.worktrees/p7c-w3` (`feature/aussehen-p7c`, Ticket 17), P9b in `p9b-w3` (`feature/aussehen-p9b`, Ticket 20); «vorher» ist `w3-basis2` (5d48607, detached). Zuerst P7c mergen, P9b zieht nach. Danach je ein Review (Fable, gestaffelt, Vorlage: Aufträge der Runde 1), dann Runde 3: P8 Töne (Ticket 22).
- Die Abschnitte darunter sind der Verlauf der Runde 1 (Reviews, Korrekturen, Vormerkungen für die Vorschauseite).

- **Stand Runde 2, 28.12. spät:** P9b ist vom Umsetzer fertig gemeldet (`feature/aussehen-p9b` bis 56a8bc1, zehn Commits; Material in `uebergabe/welle-3/p9b/`, neu `tests/reise.test.mjs`). Offen aus seinem Bericht: «Tippen» erreicht in der Wüste 4,5 zu 1 nicht (2,0 heute / 2,3 `schleier` / 3,0 `schleier-dicht`), `vignette` ist kaum sichtbar, mit `reisetext` lässt sich das Schweben nicht mehr durch Tippen beschleunigen, Aufbau mit `landung` ab k 0,67 statt 0,6; Beleg «ohne Schalter» hat Lücken (Fall Reise 1 Schritt 900–966, Reise 4 Schritt 270). Das Review (Fable) läuft, Hilfsdateien in `…\scratchpad\leitung\review-p9b\`. **P7c ist ebenfalls fertig gemeldet** (`feature/aussehen-p7c` bis f978446, 18 Commits; Material in `uebergabe/welle-3/p7c/`, Rohdaten `film\`, `spur\`, `gleich\` rund 4,8 GB von git ausgenommen; neu `tests/uebergabe.test.mjs`): F1 bis F5 ohne Schalter, `uebergabe` (ein Tipp statt zwei, Brett steht nach 9,13 statt 13,23 s; lädt den Bergwald schon auf der letzten Karte), `uebergabe-ruhig` laut Umsetzer ohne sichtbaren Unterschied (nicht als eigene Frage zeigen), `wuermchen` (Bildzeit ungemessen), `waldsatz` (steht quer unten statt oben), `waldhand` ⚠, `bandzeile` (Empfehlung des Umsetzers) gegen `weiter-unten`, `rezept-bleibt` ⚠, `nachwackeln`. Ausserhalb der Besitzliste: `geschichte.js` (`preloadNext`, `blendSky` mit `nurFarben`, `haltUndFall`, `imFall`, `land`, `makeCarrier`), `buehne.js` (F5), `daten/level.js:125`. Beim Nachziehen von P9b Konflikt in `geschichte.js` Zeile 9 (Import aus `brett.js`: beide Namen behalten). Review P7c (Fable) läuft, Hilfsdateien in `…\scratchpad\leitung\review-p7c\`. Für P8: Zeiten der Übergabe in `STORY_UEBERGABE` (`geschichte/daten.js`); vorgemerkt: `audio.stern` kennt `oktave`, Landeton sitzt in `story.aufgluehen`.

- **Review P9b (28.12., 22 Uhr): «mergen nach Korrektur».** Ohne Schalter bestätigt unverändert (beide Beleglücken des Umsetzers geschlossen: Reise 4 bytegleich, Fall von Reise 1 streut auch Basis gegen Basis); `geschichte-probe --handy --grad leicht` ohne/mit `w3=p9b`, `--dorf` mit Schalter, `--fall` (`pruefeFallImBild`) bestanden, einzige Lücke >100 ms beim Seitenstart wie auf der Basis. **Muss M1:** `reisetext` schliesst `#story` beim Tipp (`geschichte.js:2141`), Fingertipps gehen ans Canvas: kein Beschleunigen im Schweben (bis 10,9 statt 4,0 s Warten), ein Wisch dreht die Kamera unsichtbar. **Soll S1:** Verdrahtung in `enterLevel` ungetestet (drei Mutationen überleben). Korrekturen sind beim Umsetzer P9b in Arbeit. **Für die Vorschauseite:** zeigen `reisetext`, `landung`, `schleier` (ehrlich: Schleier dunkelt das ganze Bild samt Licht über den ganzen Flug ab, rund 7 s; «Tippen» erreicht in der Wüste 4,5 zu 1 nicht), `schleier-dicht` als Variante, `kicker`, `scheiben` (Wüste als kritischer Beleg: wartendes Zeichen 3,2 → 2,3, Linie scheint durch); **nicht zeigen** `vignette`, `vignette-leicht`; `landeton` auf den Hörzettel (klingt mit «weniger Bewegung» nicht: in der Hörprobe klären). **Merge mit P7c:** ein Konflikt, `geschichte.js` Import aus `brett.js` → `{ shockUniforms, urlSky, weltwerte, wuermchen }`; README und `tests/alle.mjs` führt Git selbst zusammen; danach Bau und `reise uebergabe wechselplan logic geschichte typecheck`. Ungesehen: `schleier` zusammen mit `uebergabe` (Satz am Ende des Dorfs trägt `.mitte`, Schleier liegt dann über dem Aufstieg). Reviewer-Aufnahmen `review-p9b\schritt\` 1,5 GB (Aufräumliste).

- **Review P7c (28.12., 23 Uhr): «mergen», kein Muss; P7c ist gemergt (b284972, bis f978446).** F1 bis F5 als eindeutige Fehler bestätigt (bleiben ohne Schalter). Bau und `uebergabe logic texte testschnittstelle geschichte typecheck app startbild oberflaechenplan kamerawerte` im Hauptverzeichnis grün. Proben des Reviewers: `geschichte-probe --handy --dorf` ohne Schalter bestanden (19 ms), `--grad leicht` bestanden; **mit `w3=p7c` scheitert die Dorf-Probe an zwei Erwartungen (S4: die Probe kennt `uebergabe` nicht)**, Bildtakt dabei ohne Lücke. `wuermchen` kostet nichts Messbares, Ruhe-Bildrate bleibt 30. Soll S1–S3 (Testlücken F4, F5, `haltUndFall`) und S4 sind beim Umsetzer P7c in Arbeit (auf `feature/aussehen-p7c`, nach `--ff-only` auf b284972; danach kleiner zweiter Merge). **Für die Vorschauseite:** zeigen `uebergabe`, `wuermchen` (bewegt), `waldsatz`, `bandzeile`, `nachwackeln` (bewegt); als Variante `waldhand`, `weiter-unten` (gewinnt über `bandzeile`), `rezept-bleibt`; **nicht zeigen** `uebergabe-ruhig`. Bekannt (K3, nicht neu): nach Neuladen auf der letzten Karte beginnt das Dorf bei Übung 1. Zusammen ansehen: Satz der Übergabe auf Schnee mit `schleier` (Auftrag an P9b).
- **P9b zieht nach:** Umsetzer behebt M1/S1, mergt dann `feature/aussehen` in seinen Branch und prüft die Kombinationen `uebergabe` mit `reisetext`, `schleier`, `landung`. Danach merge ich P9b (`--no-ff`) und lasse die Proben mit Bildtakt auf dem Gesamtstand laufen.
- **Runde 3 gestartet:** P8 Töne (Opus) in `../prisma.worktrees/p8-w3` (`feature/aussehen-p8`, Basis b284972); baut zuerst alles ausser `levelfluss.js` und mergt `feature/aussehen`, bevor es dort verdrahtet (wegen P9b). Liefert Hörseite (eine HTML-Datei) und `hoerzettel.md` nach `uebergabe/welle-3/p8/`.
- **Vorschauseite Welle 3:** Gerüst mit den vier Paketen der Runde 1 baut ein Fable-Agent in `uebergabe/vorschau-w3/` (Baukasten wie `vorschau-nach2/`, keine neuen Aufnahmen, Liste «fehlt»); Runde 2 und Hörzettel kommen als weitere Ansichten dazu.

### Stand 29.12.2026, Mittag: alle sechs sichtbaren Pakete sind gemergt, P8 Töne im Review (hier weitermachen)

- **`feature/aussehen` = 26c6560** (nur lokal; gepusht weiter bis 41d7558): Nacharbeit P7c gemergt (c8762a4, bis ce0142f: Tests zu F4/F5/`haltUndFall`, K1 eng gefasst über die Kennung `ebene`, Dorf-Probe kennt `uebergabe`; `geschichte-probe --handy --dorf` und `--dorf-raender` ohne Schalter und mit `w3=p7c` bestanden, längste Lücke 24/18 ms), **P9b gemergt (26c6560, bis cdc6af3)**. Bau und `reise uebergabe wechselplan logic geschichte testschnittstelle texte typecheck app` grün, keine doppelten Importe.
- **P9b mit P7c zusammen (Umsetzer, belegt):** `uebergabe,reisetext` in Ordnung (ein Tipp genügt, 9,28 s; Tippen/Wischen/Esc in jeder Phase landen im Level, `userTheta` 0); `landung` nach `uebergabe` wie im gewöhnlichen Einstieg (Lichtkreis 2,62 s, spielbar 2,75 s). **Für die Vorschau:** `bogen\uebergabe--schleier--{390,360}.jpg` und zwölf Bilder in `welle-3/p9b/bilder\`: mit Schleier ist der dunkle Fleck hinter dem Satz im Himmelswechsel weg, das Licht verliert beim Aufsteigen rund ein Fünftel (Kern 248 → 195), auf Schnee hilft der Schleier dem Kicker nicht (360 × 640: 3,7 zu 1 ohne, 3,2 mit; erst `kicker` hebt ihn auf 6,0).
- **P8 Töne gebaut** (`p8-w3`, `feature/aussehen-p8`, HEAD 587b1bc, enthält c8762a4, **noch ohne P9b**: `landeton` fehlt in Messung und Hörseite). Alle Grenzen der Messung eingehalten ausser **«Aufbau der Knoten unter 2 ms»** (erster Aufruf 1,3 bis 8,7 ms, ganze Tickfolge warm 3,45/4,10 ms, schlimmster Einzelwert 17,86 ms; nichts vorgewärmt). Ohne Schalter Knotenfolge gleich (Lösen 80 bis 172, «Weiter»/Neustart je 6). Abweichungen (von mir genehmigt): Ticks steigen nach der Zeit statt nach der Rolle (Mindestabstand 40 ms), Pegel des Rauschens als gleich starker Sinus, Ausklang bei Wüste/Sterne/Dorf; vom Umsetzer: Sterne mit drei Stimmen, Hochpass 400 Hz beim Schlag des Vulkans, Pumpen erst ab Beginn des Akkords gemessen. Auffällig leise neben dem Akkord (Spitze −11,6 dBFS): `klang-sterne` −41,2, `ticks-trocken` −40,5, `klang-vulkan` Effektivwert −51,4. In `toene` gewinnen die zweiten Stufen (`ticks-trocken`, `abbautoene-tief`): für die Grundfassungen einzeln nennen. **Material (Hörseite `hoerseite/index.html` 181 KB, `messung.md`, `hoerzettel.md`, WAV, Spektrogramme) liegt nur in der Arbeitskopie `p8-w3\.scratch\aussehen\uebergabe\welle-3\p8\` (von git ausgenommen): beim Merge ins Hauptverzeichnis kopieren.** Review P8 (Fable) läuft, Hilfsdateien `…\scratchpad\leitung\review-p8\`. Danach: Korrekturen, P8 mergt `feature/aussehen` (26c6560), Messung und Hörseite mit `landeton` neu, Merge.
- **Proben mit Bildtakt auf dem Gesamtstand 26c6560, alle bestanden** (alleiniger Stapel, `GPU=1`, Protokolle `…\scratchpad\leitung\runde2\`): `geschichte-probe --handy --dorf` ohne Schalter und mit `w3=neu` (längste Lücke 18/19 ms), `--grad leicht` ohne und mit `w3=neu`, `--fall` mit `w3=neu`, `--menue` ohne und mit (17–22 ms), `--uebersicht` mit `w3=neu` (18–20 ms). Einzige Lücke über 100 ms ist die beim Laden der Seite (200 ms), ohne Schalter wie mit. Noch nicht gelaufen auf dem Gesamtstand: `ruhetakt-probe`, `start-probe`, `app-probe` (vor dem Festschreiben).
- **Vorschauseite:** Agent füllt Runde 1 fertig und die Ansichten P7c und P9b; Liste «fehlt» kommt mit seinem Bericht. Danach fehlende Aufnahmen, Hörseite als eigenes Artifact, Seite prüfen, als Artifact anlegen.

- **Review P8 (29.12., Mittag): «mergen», kein Muss.** Ohne Schalter Tonkette unverändert (eigener Mitschnitt jedes `create…`/`connect`/Automation: Meer 100 Knoten/409 Aufrufe, Planeten 172/707, Dorf 80/327, «Weiter»/Neustart 6/25, vorher gleich nachher). Bildtakt (eigener Lauf, Poco-Format, Welt 2, kalt und warm; `brett-probe` hat keinen Handy-Teil für Lösen und Wechsel): ungedrosselt keine Lücke (16,8–18,4 ms), bei CPU 4× Lücken bis 67 ms in allen Fällen auch auf der Basis. Aufbauzeit bestätigt über 2 ms (erster Aufruf bis 7,9 ms, warm Ticks 3,7–4,3 ms). **Soll:** (1) `messung.md` misst Klänge mit hartem Einsatz zu leise (Klang beginnt bei 0 s, Kompressor blendet ein; z. B. `klang-vulkan` Spitze −23,1 statt −30,0; Tick-Dauer 0,093 statt 0,146 s); (2) Testlücke gemeinsamer Ausgang der Wechseltöne (`ton.js:354`); (3) vorwärmen oder Grenze ehrlich fassen. Neben dem Akkord sehr leise: `ticks-trocken` (−41 dB), `abbautoene`/`-tief` (−28), `ticks`, `klang-sterne` (−26). Im Spiel alles wie verlangt (je Lösung ein Stoffklang, Ticks je Rolle, kein Abschied beim Neustart, nichts in der Geschichte, Stumm und Abbruch). Merge mit P9b: ein Konflikt in `README.md`. **Korrekturen beim Umsetzer P8 in Arbeit:** Merge von `feature/aussehen`, Messung ab 0,5 s, Tests, Vorwärmen in `prepare` (nur mit Namen), Ticks ein Bild später bauen, **Hörseite mit Pegelstufen (−6/0/+6 dB) je neuem Klang, Wahl je Klang (behalten/leiser/lauter/anders/weg) und «Deine Wahl» als Text samt Schalterzeile**. Danach mergen, Material ins Hauptverzeichnis kopieren, Hörseite als eigenes Artifact.
- **Vorschauseite steht** (`uebergabe/vorschau-w3/`, geprüft: 9 Ansichten, 46 Fragen, 129 Vergleiche, 97 Filme, 126 Bilder, 70,3 MiB in zwei Schüben laut `seite/schub.json`; «Deine Wahl» unberührt 36 Namen; drei Fragen bewusst offen: Einladung, App-Zeichen, Schleier). **Acht fehlende Aufnahmen** (`seite/fehlt.json`) holt ein Opus-Agent nach, aus der neuen Arbeitskopie `../prisma.worktrees/w3-schau` (26c6560, `dist/` gebaut; «vorher» aus `w3-basis` bzw. `w3-basis2`), Rohmaterial nach `uebergabe/welle-3/nachtrag/`, baut sie ein und schreibt `schub.json` neu. Danach: Seite selbst ansehen, als Artifact anlegen (zwei Schübe; Adresse nur in den Merkzettel).

- **P8 gemergt (29.12., c715bf8, bis 8485fc8): alle sieben Pakete von Welle 3 sind in `feature/aussehen`.** Bau und `klangwerte reise wechselplan loesungsplan logic testschnittstelle uebergabe typecheck app` grün. Nach dem Review gebaut und von mir am Diff gelesen (kein zweites Review): Messung ab 0,5 s (`messung.md` neu), Tests zum gemeinsamen Ausgang, Vorwärmen in `prepare` nur mit Ton-Namen (`_vorwaermen`), Ticks ein Bild nach `enterLevel` (`aufbau` mit `requestAnimationFrame`). Aufbauzeit beim ersten Aufruf weiter bei 7 von 11 Klängen über 2 ms (Median 1,4 bis 6,9 ms bei CPU 6×; nach einer Speicherbereinigung ist der Gewinn teils weg). **`landeton` (P9b) liegt in fünf von sechs Welten fast ganz unter 400 Hz (4 bis 7 Prozent darüber): am Handylautsprecher vermutlich kaum zu hören; in der Hörprobe klären.** Bildtakt auf 8485fc8 nicht neu gemessen (Messung des Reviews galt 587b1bc): vor dem Festschreiben nachholen. Material und Werkzeuge ins Hauptverzeichnis kopiert (`uebergabe/welle-3/p8/`, 37 MB, `werkzeug/p8-*`, von git ausgenommen).
- **Hörseite als Artifact angelegt** («Prisma: Töne zum Anhören», privat; Adresse im Merkzettel): 21 Klänge (13 neue mit Pegelstufen −6/0/+6 dB und Wahl behalten/leiser/lauter/anders/weg, 8 feste aus Welle 1 und 2 mit passt/stört), «Deine Wahl» beginnt mit «Meine Wahl für die Töne von Welle 3 (Prisma):». Zwei Runden Hörprobe, dann Schluss (Ticket 22). Für die Probe im Spiel (`?w3=toene` bzw. `ticks,abbautoene`) muss der Branch gepusht sein: Nutzer gefragt.

- **Proben auf dem Gesamtstand c715bf8 (mit P8), bestanden:** `ruhetakt-probe --handy --nur ruhe,wald` ohne Schalter und mit `w3=neu,toene` (30 Bilder/s in Ruhe, 120/120 ruhend), `start-probe --handy --laeufe 2 --nur weiter` ohne und mit `w3=neu,toene` («in Ordnung», p95 16,9 ms, je eine Lücke 83 ms im Menü in beiden Fassungen). Protokolle `…\scratchpad\leitung\runde3\`.
- **Vorschauseite fertig** (`uebergabe/vorschau-w3/`): die acht fehlenden Aufnahmen sind nachgeholt (Roh in `welle-3/nachtrag/`, `roh/` rund 1,5 GB; `fehlt.json` leer). Dabei gefunden und behoben: `w3v-kleiner.mjs` übergab die Farbangaben nicht, alle umgerechneten Filme waren im Dunkeln zu dunkel (Mittel 21 → 7); alle 91 neu gerechnet, `w3v-farbe.mjs` prüft Quelle gegen Seite. Stand: 9 Ansichten, 46 Fragen, 136 Vergleiche, 114 Filme, 132 Bilder, 80,3 MiB in 248 Dateien, zwei Schübe (`seite/schub.json`, schreibt `baue.mjs`). Von mir gelesen (alle Texte der Ansichten Behoben, Start, Steuerung, Dorf → Bergwald, Reise, Töne) und angepasst: Ansicht «Töne» verweist auf die fertige Hörseite (Marke «Handy»). `w3v-pruefe.mjs`: alles in Ordnung, Voreinstellung 36 Namen. Ehrliche Vermerke auf der Seite: Grundfassung von «Licht und Steine» ist in Handygrösse fast nicht zu sehen (Feinheiten), `funken` wirkt nur bei Treffern vor der Lösung, `nachgluehen`/`steinstoff` in der Wüste nicht sichtbar, Abschluss «Luft und kleine Handys» am Poco kaum, bei 360 × 640 deutlich. **Als Artifact «Prisma Vorschau Welle 3» angelegt (29.12., privat, 248 Dateien in zwei Schüben, Prüfsummen gegen die Platte abgeglichen; Adresse im Merkzettel). Im Browser auf claude.ai hat sie noch niemand von uns geöffnet: Wenn der Nutzer meldet, dass etwas nicht spielt, dort zuerst nachsehen.**
- **Als Nächstes:** Wahl des Nutzers an der Vorschauseite (Text «Deine Wahl») und an der Hörseite («Meine Wahl für die Töne von Welle 3 (Prisma):»); dann Festschreiben (`?w3=` weg, nicht Gewähltes entfernen), Bildtakt für die Töne auf dem Endstand nachmessen, Neubenotung, Referenzen neu, ganzer Testsatz fürs Handy, Aufräumen, Abnahme am Poco.

- **Wahl des Nutzers für alles Sichtbare ist da (29.12., `welle-3-wahl.md`, wörtlich):** 38 Namen werden Standard, 27 fallen weg (alles Fragliche auf «Lassen», dazu `kopfmarke`, `wellenrand`, `weissbreit`, `filterglas`, `startpuls`, `kapsel-ruhig`). Offene Fragen entschieden: Einladung Fassung B (`einladung-frueh`), App-Zeichen bleibt das heutige, hinter der Schrift der Reise der Schleier statt des Ovals (`schleier`, nicht `schleier-dicht`). Schwung «so übernehmen» (kein Nachbau). **Die Wahl für die Töne steht noch aus** (Hörseite am Handy).
- **Gepusht (29.12., auf «und pushe den branch, damit ich die töne auf dem handy testen kann»):** `feature/aussehen` bis f6a0a05 (mit `?w3=` für alles, damit der Nutzer am Handy mit `…,toene` testen kann). Alles danach wieder nur lokal; nächster Push nur auf sein Ja. **Das Festschreiben nicht pushen, bevor er die Töne gewählt hat** (sonst gilt seine Testadresse nicht mehr).
- **Festschreiben läuft: Ticket 23** (`issues/23-welle-3-wahl-fest.md`): ein Opus-Agent baut in `../prisma.worktrees/fest3` (Branch `feature/aussehen-w3-fest`, Basis 72eb00e), «vorher» ist `../prisma.worktrees/w3-vorher` (72eb00e, losgelöst), Beleg nach `uebergabe/welle-3/fest3/` (`bericht.md`, Kontaktbögen; bei Pause `pause.md`). `welle3.js` bleibt mit den 13 Ton-Namen. Danach: Review (Fable; Proben mit Bildtakt `ruhetakt-probe`, `start-probe`, dazu Töne am Vulkan/Planeten), Merge `--no-ff`, dann Töne nach der Hörwahl festschreiben (kleiner zweiter Umbau), Neubenotung, Referenzen neu, ganzer Testsatz, Aufräumen (neu dazu: `fest3`, `w3-vorher`, Branch `feature/aussehen-w3-fest`).

- **Töne: Wahl der Leitung übergeben (29.12., Nutzer wörtlich: «Was die töne angeht, kann ich die am handy nicht wirklich beurteilen. verwende einfach die bestmögliche töne. Also übernehme überall bei den tönen deine vorschläge»).** Entscheid in `welle-3-toene-wahl.md`, ohne Gehör, aus `messung.md` und einer Abschätzung für den Handylautsprecher (`…\scratchpad\toene\hoerbar.mjs`, Hochpass vierter Ordnung bei 600 Hz): Standard werden alle sieben `klang-*`, `ticks`, `abbautoene`, `nein-schlag`, `landeton`; weg fallen `ticks-trocken` (−63 dBFS, unhörbar) und `abbautoene-tief`. Zwei Änderungen am Klang: `klang-sterne` +6 dB, `landeton` in der Tonhöhe des Sterns statt eine Oktave tiefer (verlor am Handy geschätzt 12 bis 20 dB). **Ticket 23 ist darum erweitert (b63e2e6): `?w3=` und `welle3.js` fallen ganz weg; die zwei Klangänderungen kommen als eigener letzter Commit.** Dem laufenden Umsetzer mitgeteilt. Die Hörseite braucht es nicht mehr (Artifact bleibt bestehen); der Hinweis «nicht pushen, bevor er die Töne gewählt hat» ist damit erledigt, es gilt wieder nur: Push auf sein Ja.

### Stand 30.12.2026: Welle 3 ist fest im Code (hier weitermachen)

- **Ticket 23 ist erledigt und gemergt: `feature/aussehen` = 843f7ac** (Merge `--no-ff` von `feature/aussehen-w3-fest`, bis 26d8c2c; nur lokal, gepusht weiter bis f6a0a05). Die 38 gewählten Namen und die elf Töne sind Standard, die 27 verworfenen samt `ticks-trocken` und `abbautoene-tief` sind weg, `src/seite/welle3.js`, `src/stil/w3-*.css` und der Schalter `?w3=` gibt es nicht mehr (`grep "welle3\|w3-\|w3="` in `src tests tools README CONTEXT docs` findet nichts). Zwei gewollte Klangänderungen als eigener Commit 26f3118: `klang-sterne` +6 dB, `landeton` in der Tonhöhe des Sterns.
- **Beleg des Umsetzers** (`uebergabe/welle-3/fest3/bericht.md`, Kontaktbögen `bogen\`): 486 Ansichten bei 393 × 873 und 360 × 640, 482 bytegleich (427 auf Anhieb, 55 in einer Wiederholung), 4 nie (`takt-klein`, `takt-poco`: laufende Animation, streut auch vorher gegen vorher); 36 Abläufe in der Zeit gleich bis auf Streuung; Töne vor 26f3118 in allen 22 Abläufen gleich, danach nur die zwei gewollten (Sternenstaub −25,5 → −19,5 dB gegen den Akkord; Landeton 1 bis 5 über 400 Hz von 4–7 % auf ≥ 99,8 %). Drei Proben auf die Wahl eingestellt (`geschichte-probe`: Landeton für sich; `sprachwechsel-probe`: Sprachliste 16 statt 8 px vom Rand; `wackel-probe`: zwei rote Wellen).
- **Review (Fable, 30.12.): «mergen», kein Muss** (`…\scratchpad\leitung\review-fest3\review.md`). Bestätigt mit eigenen Messungen: 15 Abläufe mit virtueller Uhr (rund 19 900 Schritte) weichen nur ab, wo auch zwei Läufe derselben Seite abweichen, dazu vier umbenannte Keyframes (`karte-hof-klein` → `karte-hof`, `w3-bahn` → `fz-bahn`, `w3-fuellen` → `fz-halten`) und die Signatur von `abbautoene`; Audio-Knoten in zwölf Abläufen identisch, nach 26f3118 nur Sternenstaub (0,008 → 0,016) und Landeton (Frequenzen verdoppelt). Die fünf schwachen Stellen: `angebot-los-gedrueckt` nicht vom Umbau (dasselbe Muster vorher gegen vorher; Rasterung plausibel, nicht bewiesen), Takt des Abschlusses unverändert (0 abweichende Schritte), `dorf-1/3/4` Streuung des Messwerkzeugs an schon unsichtbaren Elementen, die drei Proben richtig und scharf (je grün am Bau, rot an der Mutation), `HIMMEL.schrift` 11 im Querformat schon vorher so (CSS dort 10 px: Vermerk, nicht behoben). 28 Mutationen, 22 rot.
- **Proben mit Bildtakt (Review, vorher / nachher):** `ruhetakt-probe` Ruhe 30,2 / 30,0, Feier 60,3 / 60,3 Bilder je s; `start-probe` je 22 Läufe, Knopf 2,60–2,62 s, «spielt» 4,15 / 4,15 s; Lösen mit Tönen am Vulkan und bei den Planeten p99 17,0 / 17,3 ms; Vorwärmen der Töne in `prepare` rund 3 ms, wie vorher mit Schalter; `geschichte-probe --handy --wagen` dreimal bestanden (längste Lücke 18 / 17 ms); `brett-probe --nur netz` in Ordnung. **Offene Beobachtung:** Lücken über 100 ms nach «Weiter» in 2 von 22 Läufen nachher (150 und 181 ms, beide im ersten Aufruf bei fremder Last), 0 von 22 vorher; in 20 weiteren Läufen keine über 58 ms. Als Störung gewertet, am Poco im Auge behalten.
- **Nach dem Review von der Leitung behoben (26d8c2c):** `uebergabe.test` nagelt die Lesezeit wieder mit 2,6 fest (verglich sie mit sich selbst), `nachlesewerte.test` hält alle Werte mit `deepEqual` (kern, funken, band hielt kein Test mehr), beides mit Gegenprobe rot; `0.74` in `eingabe.js` heisst `RING_HELL`; README-Zeile zum Test. Nach dem Merge im Hauptverzeichnis: Bau grün, alle 28 Gruppen von `tests/alle.mjs` grün (auch `geschichte`, `generator`, `typecheck`, `golden`).
- **Nicht geprüft:** Desktop, Querformat, Englisch (ausser `texte.test`), echtes Gerät, «weniger Bewegung», Haptik; gehört hat die Töne niemand (Nutzer hat die Wahl übergeben); kein Bildvergleich gegen Referenzen.
- **Aufnahmen des fertigen Stands sind da (30.12., 15:30): `uebergabe/neu4/`** (aus `fest3` 26d8c2c, nur Handy, 4,8 GB; Werkzeuge `werkzeug/neu4-*`): 54 Filme (25 mit den Namen von `neu3`, 29 neue `w3-*` bei 393 × 873, vier davon 360 × 640), 243 Bögen (64 neue `eng-w3-*`), 233 Standbilder, `filme.md` (am Ende: wo jeder gewählte Name zu sehen ist), `zeiten.md`, `auffaellig.md`, `vergleich-neu3.md`. **Zeiten gegen `neu3`:** erste Drehung ab Filmbeginn 63,67 statt 63,64 s; Abschied vom Dorf → erstes Level 11,85 statt 15,54 s (ein Tipp); Prolog Tafel 1 Satz → «Tippen» 2,48 statt 2,17 s; Kopfzeile nach dem Menü nach rund 1,1 statt 0,4 s (mit dem Brett); «Weiter zum Meer» → spielbar 16,93 s wie zuvor. **Pixelvergleich:** an Steinen und Licht weicht nur `fein`, `filterband`, `kern` ab, nichts Unerwartetes (Aussage des Aufnehmers; die Gutachter prüfen nach). **Aufgefallen (neu, ungeprüft, Einzelheiten in `auffaellig.md`):** blockiger Bergzug hinter «LEICHT / noch nicht begonnen» im Menü nach dem Start; Menü über dem Vulkan («BIMSSTEIN» und «PRISMA» kurz übereinander); beim Schliessen der Übersicht über der Wüste rund 0,3 s nur Himmel mit leerem Verlauf; Satz der Übergabe über Dach und Schneebergen; «Jetzt hat Noa den Dreh raus» nach «Dorf überspringen» ohne gelöste Übung; Landung auf den Planeten: Stern und Ring nicht auf derselben Stelle; «jetzt nicht» auf dunklem Brett schwach; Kontrast der Reiseschrift über Wüste (2,2–2,3) und Meer (2,6) besser, aber tief. Löschbar: `uebergabe/neu4-verworfen/` (613 MB), `uebergabe/neu4-kontrolle/` (443 MB).
- **Neubenotung nach Welle 3 (30.12., fünf Gutachter Fable, nur am Material `neu4`, kein Gerät, kein Ton): `gutachten/welle-3/`.** **Noten: Spielsteine 7,5 (unterer Rand; vorher 7), Licht 8 (sicher; 8 knapp), Animation 8 (unterer Teil; 7,5), Spielfluss 7,5 (obere Hälfte; 7), Steuerung 8 (unterer Rand, rechnerisch 7,8 bis 7,9; 7,5), Oberfläche 7,5 (oberer Rand; 7,5).** Schlechter geworden ist an Steinen, Licht und Bewegung nichts (von den Gutachtern selbst nachgerechnet).
  - **Oberfläche:** Die 8 scheitert an einem neuen Fehler: nach frühem Tipp auf dem Startbild steht im Menü ein heller, klotziger Bergzug hinter «LEICHT / noch nicht begonnen» (`neu4/film/w3-start-tipp-hoch/0362.jpg`; Helligkeit 41–45 statt 9; bei spätem Tipp nicht). Ohne ihn 8 am unteren Rand. **Behebung läuft** (Opus, `../prisma.worktrees/nach3`, Branch `feature/aussehen-nach3`, Basis 71e156c; Beleg nach `uebergabe/welle-3/nach3/`). Weiter offen: Reiseschrift über Wüste und Meer unter 3 : 1 (`schleier-dicht` verworfen; denkbar Schnitt 400, kräftigerer Schatten), Kopfzeile am Vulkan und Planet hinter dem «D» (`kopfgrund` verworfen), Menü rund 1 s über hellem Brett (schon in `neu3`), leerer Verlauf beim Schliessen der Übersicht (neu, klein), Satz der Übergabe rund 1,3 s über Dach und Schnee, Umbrüche («braucht.» allein in Übung 4; «Strand.» allein bei 360 × 640).
  - **Spielsteine:** Die 8 hängt am zurückgestellten Paket «Kristall und Glas» (rund 0,5); alles Übrige zusammen rund 0,3 (Filter und Kristall gleicher Farbe im Tonwert trennen; Spiegelglas; Fächer im Prisma). Feststellung, kein Auftrag (Nutzer am 26.12.: offene Punkte weglassen).
  - **Spielfluss:** Dorf → Bergwald behoben (ein Tipp, 11,85 statt 15,54 s). Die 8 hängt am Beleg mit einer fremden Person (zurückgestellt) und am unveränderten Weg hinein (63,65 s und neun Tipps bis zur ersten Drehung). Fehler: «Jetzt hat Noa den Dreh raus» nach «Dorf überspringen», auch ohne gelöste Übung; wer das Dorf überspringt, bekommt keine Geste erklärt (`waldhand` abgewählt; Sätze im Wald nur im Grad «Leicht», `src/waldhilfe.js:15`).
  - **Steuerung:** hängt an zwei Dingen, die kein Film zeigt (Aufsetzring neben echter Kuppe, Gefühl von Schwung und Raste). Offen: Kamera ruht nach einem Wisch schräg, Ecken des Bretts ragen rund 55 Punkte aus dem Bild (Raste fängt nur 12° um die Vierteldrehungen); Aufsetzring auf Sand 1,44 : 1; **Tipp während des Schwungs hält nur die Kamera an** (`eingabe.js` um Zeile 632, `haltSchwung`: so gebaut, kann im kriechenden letzten Drittel einen Tipp verschlucken); Haptik und Töne mit null gewertet.
  - **Animation:** offen die Nebenwege (Menü über hellem Brett, Schliessen der Übersicht, Weltwechsel aus der Übersicht: Wagen setzt zweimal an, schon in `neu3`), Gewicht am Stein.
  - **Licht:** offen der ruhende Strahl (für die 8,5), Abnahme im Tageslicht; Rot am Meer zieht durch den Kern leicht ins Lachsfarbene (am Gerät ansehen).
  - **Fehler im Material:** `eng-w3-funken-*` und `eng-w3-treffer-*` für Wüste und Meer zeigen den lösenden Treffer (Funken der Feier, unverändert), nicht `funken` (wirkt nur in `sprueh()`, `levelfluss.js:505-515`); belegt ist `funken` an `film/welt-3-hoch` 0372–0399.
- **Stand des Ziels «jede Note mindestens 8»:** erreicht bei Licht, Animation, Steuerung; Oberfläche nach der Behebung des Bergzugs; Spielsteine und Spielfluss hängen an den zwei zurückgestellten Punkten (dem Nutzer am 30.12. als Feststellung genannt).
- **Entscheid des Nutzers (30.12., Abend):** Fehler werden behoben; für die Vorschläge will er wieder eine Vorschauseite als Artifact («für die vorschläge kannst du nochmals ein artefakt mit den einzelnen teilen machen wie sonst jeweils»). Daraus drei laufende Aufträge (alle Opus, parallel):
  - **Fehlerbehebung ohne Schalter** (`../prisma.worktrees/nach3`, `feature/aussehen-nach3`, Basis 71e156c; Beleg `uebergabe/welle-3/nach3/`): A Bergzug hinter dem Menü nach frühem Tipp; B nach «Dorf überspringen» nur «Die Glühwürmchen nehmen das Licht mit.» (eigener Textschlüssel); C ein Tipp im kriechenden Rest des Schwungs gilt (Schwelle der Winkelgeschwindigkeit, `haltSchwung` in `eingabe.js`); D dunkler Verlauf des Kopfs nur zusammen mit der Kopfzeile (Schliessen der Übersicht). B bis D per SendMessage nachgereicht.
  - **Vorschläge hinter `?n3=<liste>`** (`src/seite/nachlese3.js`, f0b7b62; Ticket `issues/25-nachlese-welle-3-vorschlaege.md`): Paket A Steuerung in `n3-a` (`feature/aussehen-n3a`): `raste-immer`, `sicht-passt` (Gegenentwurf), `ring-hell`. Paket B Oberfläche in `n3-b` (`feature/aussehen-n3b`): `reise-schnitt`, `reise-schatten`, `satz-spaet`, `menue-grund`, `umbruch`. Material für die Vorschauseite nach `uebergabe/welle-3/n3-a/` und `n3-b/`. «Vorher» ist `fest3` (26d8c2c).
  - **Danach:** je ein Review (Fable, gestaffelt; Proben mit Bildtakt), Merge in der Reihenfolge `nach3`, `n3a`, `n3b` (Überschneidungen: `eingabe.js` Anfang von `pointerdown`, `geschichte.js` um Zeile 1005, `kamerawerte.js`; nach jedem Merge Bau prüfen), Vorschauseite aus dem Baukasten `uebergabe/vorschau-w3/` als Artifact (Adresse nur in den Merkzettel), Wahl des Nutzers, Festschreiben (`?n3=` weg), dann erst Referenzen, Testsatz, Aufräumen, Abnahme.
- **Danach:** (1) Referenzen des Bildvergleichs neu schreiben (zuerst SwiftShader, dann `--gpu --write`; nur Deutsch); (2) ganzer Testsatz fürs Handy; dabei `brett-probe --nur mechanik` anpassen (erwartet Wald, bekommt Dorf), `position: relative` an `#solved-satz` kann weg, `HIMMEL.schrift` quer; (3) Aufräumen (neu dazu: Arbeitskopien `fest3`, `w3-vorher`, `review-fest3`, `nach3` samt Junctions, Branches `feature/aussehen-w3-fest`, `feature/aussehen-nach3`, `uebergabe/welle-3/fest3/` gut 4 GB, `uebergabe/neu4-verworfen/`, `neu4-kontrolle/`, `…\scratchpad\leitung\review-fest3\`, `…\scratchpad\gutachten-w3\`); (4) Abnahme am Poco durch den Nutzer. Push nur auf sein Ja; die Testadresse auf onrender zeigt bis dahin den Stand f6a0a05 mit Schalter.

### Stand 31.12.2026, Morgen (hier weitermachen)

- Importkette gerichtet (d33f33f: `import './nachlese3.js'` ist die erste Importzeile von `szene.js`; `logic` und `typecheck` grün). Die drei Umsetzer laufen wieder (mit SendMessage fortgesetzt): Fehlerbehebung `nach3` (Punkt D, Prüfung von B und C im Spiel, Tests, Bericht), Paket A `n3-a` und Paket B `n3-b` (holen d33f33f mit `cherry-pick`; Beleg, Material für die Vorschauseite, Bericht). Danach wie unten unter «Weiter so».
- **Mittag:** Fehlerbehebung fertig (`feature/aussehen-nach3`, a4e4470; alle vier Punkte mit Test und Gegenprobe; Bericht `uebergabe/welle-3/nach3/bericht.md`, Bögen `nach3/boegen/`). Zu A: Ursache `panoSky` ohne Parallaxe, jetzt `uPreviewKugel`; ändert auch die Reise Bergwald → Meer (rötliche Wolke beim Überblenden weg); neuer Fall `start-probe --handy --nur grund`. Zu D: Der Verlauf kommt jetzt mit der Kopfzeile, davor rund 0,5 s blanker Himmel (Bogen `d-schliessen-wueste.jpg` von der Leitung angesehen: besser als vorher). Ungeprüft dort: übrige Reisen nach A, C im Würfel und beim Neigen. Paket B fertig (`feature/aussehen-n3-b`, 831b9cc; Bericht `uebergabe/welle-3/n3-b/bericht.md`, 14 Filme, Bögen, Standbilder). Ehrlich für die Vorschauseite: 3 zu 1 gegen das hellste Pixel erreicht nur der Satz über dem Meer mit Schatten (unter den Strichen alle mit Schatten); `satz-spaet` kostet 0 s, bei 360 × 640 bleibt Schnee hinter der zweiten Zeile; `menue-grund` (zweite Fassung, Grund in Himmelsfarben) nimmt den Schwenk über Dünen/Lava weg, im Vulkan rund 0,2 s fast schwarz; `umbruch` 0 statt 3 bzw. 4 einzelne Wörter. Für beide läuft je ein Review (Fable; `…\scratchpad\leitung\review-nach3\`, `review-n3-b\`, eigene Arbeitskopien `review-nach3`, `review-n3-b` → Aufräumliste). Paket A noch im Bau.
- **Nachmittag:** Paket A fertig (`feature/aussehen-n3-a`, 8c82dbb; Bericht `uebergabe/welle-3/n3-a/bericht.md`, 22 Filme, 14 Bögen, Bilder). `raste-immer`: gleitet aus 40 Grad in 0,45 s gerade, nach kräftigem Wisch 0,75 s; Preis: keine schrägen Ansichten mehr, Wisch unter 45 Grad geht zurück (geht weiter als das abgelehnte `raste-weit`). `sicht-passt`: Umsetzer rät eher ab (38 % weiter weg bei 45 Grad, Pumpen im Schwung, am 9.10.2026 als b873cb8 schon einmal verworfen). `ring-hell`: Begleitstrich 4,5 px, Kontrast Wüste 1,34 → 3,21, Meer 1,25 → 3,49. **Offen für den Merge:** Die Schwelle 0,18 rad/s aus `nach3` (Punkt C) gilt im Gleiten von `raste-immer` noch nicht (dort zählt jeder Tipp); beim Zusammenführen ergänzen (Vorschlag kommt vom Review). Merge `n3-a` auf `nach3`: drei textliche Konflikte (`src/kamerawerte.js`, `src/seite/kamera.js`, `tests/kamerawerte.test.mjs`), Auflösung im Bericht. Review Paket A läuft (`…\scratchpad\leitung\review-n3-a\`, Arbeitskopie `review-n3-a`). Die Vorschauseite wird in `uebergabe/vorschau-n3/` gebaut (Opus; Kopie des Bausatzes von `vorschau-w3`, Werkzeuge `werkzeug/n3v-*`; vier Ansichten: Schon behoben, Steuerung, Oberfläche, Deine Wahl; Anlegen als Artifact macht die Leitung nach Durchsicht).
- **Abend:** Alle drei Reviews sagen «mergen», kein Muss; ohne Schalter ist überall nachweislich nichts anders (`…\scratchpad\leitung\review-nach3\`, `review-n3-a\`, `review-n3-b\`, je `review.md`). Korrekturen: Paket B fertig (8797675, 46fa466: `menue-grund` bei schnellem Auf-zu-auf ohne Sprung, Testlücken zu). Fehlerbehebung: vier kleine Punkte in Arbeit (Tests zu C, `GRUND_MAX` enger, Muster in `reise.test`, `stand.dorf?.ende`). Paket A Teil 1 in Arbeit (Umkehr bei Aufsetzen im Schwung, Schlenker beim Rückflug, vier Testlücken, «weniger Bewegung» einheitlich, CSS-Vorsatz; Skizzen des Reviews in `review-n3-a\vorschlag-*.{diff,mjs,patch}`). **Teil 2 erst nach dem Merge der Fehlerbehebung:** `feature/aussehen` in `n3-a` mergen (drei Textkonflikte) und `vorschlag-punkt4.patch` einbauen (im Gleiten von `raste-immer` gilt ein Tipp erst unter `tippBis`); dem Umsetzer von Paket A dann Bescheid geben. Bekannt und belassen: nach wiederholtem letztem Wald-Level und «Weiter» am Meer rund 0,7 s eine blasse helle Scheibe unter dem Brett (Vorschau des Himmels, vorher halb verdeckt am unteren Rand).
- **Vorschauseite «Prisma Vorschau Nachlese Welle 3» ist als privates Artifact angelegt** (Adresse im Merkzettel; Quelle `uebergabe/vorschau-n3/`, 80 Dateien, 32 MiB, ein Schub; neu bauen: im Ordner `seite/` `node baue.mjs ../../vorschau-nach2/index.html ../index.html`, prüfen mit `werkzeug/n3v-pruefe.mjs`, Medien mit `werkzeug/n3v-medien.mjs`). Vier Ansichten, sechs Fragen für acht Namen; vorbelegt `reise-schnitt,reise-schatten,satz-spaet,umbruch`, offen «Sicht nach dem Drehen» (Empfehlung `raste-immer`), `ring-hell` (Empfehlung ja), `menue-grund` (ohne Empfehlung). Die Wahl des Nutzers kommt als Text «Meine Wahl für die Nachlese zu Welle 3 von Prisma: …». Danach: Merge `nach3` → `n3-a` → `n3-b`, Festschreiben (`?n3=` weg), Referenzen, Testsatz, Aufräumen.
- **Spätabend (hier weitermachen): alles ist lokal auf `feature/aussehen` zusammengeführt** (28f1ac2 Merge `nach3` bis 00febc9; 227556f Merge `n3-b` bis 46fa466; b151477 Merge `n3-a` bis d026840, darin der Merge von `feature/aussehen` 104168c und Punkt 4 «Tipp im Gleiten erst unter `tippBis`»). Gepusht weiter nur bis f6a0a05. Auf dem zusammengeführten Stand grün: Bau, `logic typecheck kamerawerte drehkurve nachlese3-oberflaeche nachlesewerte oberflaechenplan reise uebergabe texte testschnittstelle startbild app geschichte`, `ruhetakt-probe --handy` OK (Ruhe 30,1 Bilder/s in Wüste und Wald, Feier 60,3, keine Lücke). **Nach den Reviews nicht mehr gegengelesen:** die Korrekturen an Paket A (0efd19e, ae1168d, d026840; der Umsetzer wich bei K1/S1 von den Skizzen des Reviews ab, 27 Mutanten, 25 rot, ohne Schalter 49 630 Bilder der Attrappe bitgleich und 1864 Schritte im Spiel gleich) und an Paket B (8797675, 46fa466) → das Review des Festschreibens muss sie mit abdecken. Offen aus den Reviews, klein: Belege für `satz-spaet` stammen vom zweizeiligen Satz (nach «Dorf überspringen» ist er einzeilig: beim Festschreiben ansehen); `sicht-passt` am Meer von hinten (Sichtfeld 51 bis 52 statt 44 Grad) nur relevant, falls gewählt; wird `raste-immer` Standard, kann die 12-Grad-Zeile in `kameraLos` weg.
- **Wartet auf den Nutzer:** seine Wahl an der Vorschauseite. Dann Ticket für das Festschreiben (Gewähltes Standard, `?n3=` und `nachlese3.js` weg, `nachlese3-oberflaeche.test` umbauen), Review, Merge; danach Referenzen, Testsatz, `CLAUDE.md` nachführen (nennt `?n3=` noch nicht), Aufräumen (neu dazu: Arbeitskopien `review-nach3`, `review-n3-a`, `review-n3-b` und im Scratchpad `leitung\review-nach3\merge-a`, `merge-b` je mit Junction `node_modules`; Branches `feature/aussehen-nach3`, `-n3-a`, `-n3-b`; Scratchpad `n3v-fotos`).

- **Nacht: Der Nutzer hat gewählt** (`../aussehen/nachlese-welle-3-wahl.md`, wörtlich): Standard werden `raste-immer`, `ring-hell`, `reise-schnitt`, `reise-schatten`, `satz-spaet`, `umbruch`; weg fallen `sicht-passt`, `menue-grund`. Festschreiben läuft als **Ticket 26** (`issues/26-nachlese-welle-3-fest.md`) in `../prisma.worktrees/fest4` (Branch `feature/aussehen-n3-fest`, Opus), «vorher» ist `../prisma.worktrees/n3-vorher` (losgelöst, 2eceed8); Beleg und Bericht nach `uebergabe/welle-3/fest4/`, Werkzeuge `werkzeug/fest4-*`. Danach: Review (Fable; deckt auch die nach den Reviews ergänzten Korrekturen der Steuerung ab, Proben mit Bildtakt), Merge `--no-ff`, `CLAUDE.md` nachführen, dann Referenzen, Testsatz, Aufräumen (neu dazu: `fest4`, `n3-vorher`, Branch `feature/aussehen-n3-fest`). Die Frage nach einem Push hat der Nutzer nicht beantwortet: nicht pushen.
- **Silvesternacht: Ticket 26 ist umgesetzt, das Review läuft.** Branch `feature/aussehen-n3-fest`, HEAD **669cebf** (zehn Commits ab 2eceed8, 19 Dateien, +275/−638), Arbeitskopie `fest4` sauber; Bericht `uebergabe/welle-3/fest4/bericht.md` (Aufnahmen daneben 1,3 GB, nicht unter Git). Aussagen des Umsetzers, noch nicht gegengelesen: 28 Abläufe Schritt für Schritt, 22 davon ohne Unterschied; Attrappe der Steuerung 563 409 Bilder gleich; Umbruch 35 Texte gleich; 28 Node-Tests und Bau grün; 29 Mutationen rot. **Schwächer belegt:** Zeigehand in Übung 2 und Prolog (Beginn wandert je Lauf). **Punkt 3:** die Raste innerhalb von 12 Grad in `kameraLos` bleibt (ohne sie steht das Brett 0,1 s später gerade), nur Kommentar und Test (669cebf). **Sechs Punkte «aufgefallen, nicht geändert»** im Bericht (u. a. Tipp zwischen 1,8 und 2,2 s kürzt die Lesezeit der Übergabe nicht mehr; Tipp innerhalb von 12 Grad zählt sofort; Schwung und Rückflug zugleich beim neuen Brett; `toMenu` ohne eigenen Test): das Review ordnet sie ein. **Review (Fable)** in `../prisma.worktrees/review-fest4` (losgelöst, 669cebf), Ablage im Scratchpad `leitung\review-fest4\review.md`; es liest auch die nie gegengelesenen Korrekturen der Steuerung (0efd19e, d026840) und fährt die Proben mit Bildtakt. Danach: Korrekturen, Merge `--no-ff`, Bau und `logic`, `CLAUDE.md` nachführen, Ticket 26 erledigt, dann Referenzen, Testsatz, Aufräumen (neu dazu: `review-fest4`). Nicht pushen.
- **Silvesternacht, später (hier weitermachen): Die Nachlese zu Welle 3 ist fest im Code, `?n3=` gibt es nicht mehr.** Review von Ticket 26 (Fable): «mergen», kein Muss; Bericht im Scratchpad `leitung\\review-fest4\\review.md` (geht mit dem Aufräumen verloren, darum hier das Wesentliche). Selbst gemessen hat der Reviewer: eigene Attrappe der Steuerung 4000 Zufallsfolgen, 1 231 969 Bilder, 0 anders gegen «vorher mit der Wahl»; 54 eigene Mutationen, 42 rot; Proben mit Bildtakt je vorher und nachher (`leerlauf`, `ruhetakt`, `geschichte-probe --dorf/--menue/--grad leicht`, `start-probe`, alle `--handy`) bestanden; Übung 2 und Prolog enger gefasst (die Streuung kam vom Schrittwerkzeug, kein Versatz). `menue.js`/`menue.css` gleich wie 26d8c2c. **Gemergt `--no-ff`: 6f011f1.** Danach von der Leitung aus den Vorschlägen des Reviews übernommen: **1ced453** (vier Tests und eine Erweiterung: Naht bei 180 Grad, Loslassen und Weiterziehen im Rückflug, `.hellgrund` folgt dem Grund, `toMenu`; CONTEXT nennt die Raste innerhalb von 12 Grad) und **868489e** (Fehler, schon vor dem Umbau: Kam das neue Brett zwischen der letzten Fingerbewegung und dem Loslassen, lief ein Schwung neben dem Rückflug; das neue Brett stand in 18 % solcher Wische eine Vierteldrehung daneben, nach einem weiteren Aufsetzen drehte ein blosser Tipp die Sicht um 90 Grad. Jetzt kein Schwung im Rückflug, `gehalten` verfällt. Gegenprobe ohne Behebung rot; der eine Restfall von 2000 ist geklärt: Die Sicht stand beim neuen Brett schon gerade, es flog nichts zurück, der Wisch gilt dann wie immer). Bau, `logic typecheck kamerawerte drehkurve reise uebergabe texte testschnittstelle startbild app nachlesewerte oberflaechenplan` grün.
  - **Bewusst nicht übernommen (`vorschlag-tipp.diff`):** Innerhalb von 12 Grad zählt ein Tipp sofort, auch wenn das Bild noch bis rund 0,2 s nachdreht (aus 11 Grad wandert der Eckstein bis 0,65 Feld); im Gleiten wartet er. Das war vor der Nachlese gleich, der Nutzer hat es so abgenommen, und die Änderung würde Tipps kurz nach einem kleinen Verrutschen verschlucken: Abwägung, kein eindeutiger Fehler. Falls es am Poco stört: Der Vorschlag setzt eine Variable `rastet` in `kameraLos` und lässt `gleitTempo` auch dann `bildTempo()` liefern.
  - **Belanglos/Folge der Wahl:** Tipp zwischen 1,8 und 2,2 s kürzt die Lesezeit der Übergabe nicht (Folge von `satz-spaet`; der Test tippt bei 2,4 s, die Mutation «`fast` wird nicht zurückgesetzt» bleibt grün); Satz nach «Dorf überspringen» berührt bei 360 × 640 die Gipfel, bleibt lesbar; `sceneLoop.wake()` in `kameraRuht` prüft kein Test.
  - **Ungeprüft:** Poco, Grafikkarte im Fenster, Englisch (ausser `texte`), Bildvergleich gegen Referenzen (bewusst).
  - **Auf dem Endstand (868489e) im Hauptverzeichnis gelaufen:** `geschichte` grün (35 Tests, 276 s); `ruhetakt-probe --handy` OK (Wüste Ruhe 30 Bilder/s, Tippen 13,7 ms bis Bild, Drehen 63,2, Feier 60,3, Wald Ruhe 30,3, keine Lücken).
  - **Gepusht am 31.12.2026 auf das Ja des Nutzers («ja du kannst pushen»): `feature/aussehen` bis f2814aa.** Weitere Pushes wieder nur auf sein Ja.
  - **Wunsch des Nutzers nach dem Test am Poco (31.12.2026, wörtlich):** «der Ton (das rauschende geräusch) welches kommt wenn ein level geschafft ist und die "Welle" über die karte rollt, klingt schlecht. ich will diesen sound entfernen». Das ist der Stoffklang aus P8 (Ticket 22). **Ticket 27** (`issues/27-stoffklang-weg.md`): in allen Welten und im Dorf weg samt Rezepten, Rauschpuffer und Vorwärmen (`src/klangwerte.js` behält `STERN_HZ`, `WECHSELTON`, `tickzeiten`); Töne der Ziele, Akkord, Abbautöne und Ticks nach Art, Zeit, Pegel und Ausgang gleich (Aussage des Umsetzers, 75 Fälle an der Attrappe; neuer Test «Feier baut nur die Töne der Ziele und den Akkord» mit Gegenproben). Von der Leitung am Diff gegengelesen, gemergt `--no-ff`; Bau und `klangwerte logic typecheck testschnittstelle app` grün. Dem Nutzer gesagt, dass auch Planeten und Sterne (eher Ton als Rauschen) mit wegfallen; will er die zurück, liegen die Rezepte in 62ad00d (`src/klangwerte.js`, `KLAENGE`). Am Gerät ungehört. Die Arbeitskopie `stoffklang` und der Branch `feature/aussehen-stoffklang` kommen auf die Aufräumliste.
  - **Zweiter Push am 31.12.2026 auf sein Ja («ja pushe den branch»): `feature/aussehen` bis 5a648af** (mit dem entfernten Stoffklang). Alles danach nur lokal.
  - **Referenzen des Bildvergleichs fürs Handy sind neu (gemergt 3fc570d; Commits 25105fc Referenzen, 96e6b78 README):** nur Deutsch, `handy` 22, `quer` 21 (+ `quer-epilog` unverändert), `poco` 11, je SwiftShader und Grafikkarte; `desktop` und Englisch unverändert auf dem Stand vor Welle 1. Skript unverändert, alle Abläufe laufen durch, Toleranz und Ausnahmen unberührt; Kontrollläufe danach 55 von 55 grün auf beiden Wegen (Aussage des Umsetzers). «Fast ruhig» nie; zwischen SwiftShader-Läufen wackelten nur `quer-dorf-uebung-2` (7 Pixel) und `-4` (2 Pixel), weit unter der Toleranz. Die Leitung hat zwölf Bögen selbst angesehen (Start, Prolog, Dorf 1/2, Welt 1, Reise, Welt 2, Menü, Übersicht, Welt 3, Welt 6, Epilog; quer Welt 1/Reise/Epilog; Poco Welt 1 in voller Auflösung): kein Defekt. Mit festgenagelte Kleinigkeiten: Sterne des festen Zufalls berühren am Start die Schrift (bei `quer-start` wie Apostrophe); `quer-reise` «TIPPEN» dicht über der Leiste (war schon so); `quer-epilog` Satz über Noas Füssen (alt); `quer-menue` «DATENSCHUTZ» gross (steht so im Stil). Die Referenzen wurden vor Ticket 27 aufgenommen; der Stoffklang ändert kein Bild. Beleg: `uebergabe/referenzen/` (`bericht.md`, `boegen/`, alte Referenzen in `alt/`, `alt-gpu/`; 57 MB), Werkzeuge `werkzeug/ref-bogen.mjs`, `ref-diff.mjs`. `CLAUDE.md` nachgeführt.
  - **Weiter:** ganzer Testsatz fürs Handy (dabei `brett-probe --nur mechanik` anpassen, `position: relative` an `#solved-satz` weg, `HIMMEL.schrift` quer), Aufräumen (neu dazu: Arbeitskopien `review-fest4`, `referenzen`, `stoffklang`, Branches `feature/aussehen-referenzen`, `-stoffklang`, Scratchpad `leitung\\review-fest4`, Aufnahmen `uebergabe/welle-3/fest4/` 1,3 GB), Abnahme am Poco. Nicht pushen ohne neues Ja.
  - **Angehalten (siehe Pause unten):** ganzer Testsatz fürs Handy (Opus) in `../prisma.worktrees/testsatz`, Branch `feature/aussehen-testsatz` (ab ef7ab56); Bericht `uebergabe/testsatz/bericht.md`. Der Nutzer hat nach dem Sinn gefragt und dann gesagt: «ok lass es durchlaufen».
  - **Aufräumen erst nach dem Merge nach `main`** (Nutzer, 31.12.2026, wörtlich): «am ende wenn alles abgeschlossen ist und der branch nach main gemerged wurde, will ich, dass wir alles was wir im laufe der überarbeitung erstellt haben und nicht brauchen wieder löschen. Ich will vermeiden, dass der rechner zugemüllt wird». Also nicht schon nach dem Testsatz; vor dem Löschen die Liste zeigen (was weg kommt, was bleibt). Stash und `bilder/` nur auf sein ausdrückliches Ja.

### Abgenommen und nach `main` (1.1.2027, hier weitermachen)

Der Nutzer hat den gepushten Stand (5d327fc: freies Drehen, ohne Stoffklang) am Poco getestet und freigegeben, wörtlich: «ich habe am poco getestet, merge nach main und pushe». Zum Schwung (Nachlaufen, Weite) hat er nichts beanstandet. `feature/aussehen` ist mit `--no-ff` nach `main` gemergt und `main` gepusht; der Merge nimmt auch 9770058 mit (Referenzen für den neuen Rechner, lag seit dem 22.12. lokal auf `main`). **Offen ist nur noch das Aufräumen:** dem Nutzer zuerst die Liste zeigen (was weg kommt, was bleibt), dann löschen; Junctions `node_modules` in den Arbeitskopien zuerst nicht-rekursiv entfernen; `git stash drop` («Kantenglättung MSAA 4») und sein Ordner `bilder/` nur auf sein ausdrückliches Ja. Zurückgestellt bleiben «Kristall und Glas», der Test mit einer fremden Person und die Haptik; `desktop` und Englisch im Bildvergleich zeigen weiter den Stand vor Welle 1.

### Stand 1.1.2027, Vormittag (erledigt, siehe darüber)

Der Nutzer hat am 1.1. fortgesetzt («mach weiter») und nach dem Test am Poco einen neuen Wunsch gebracht. `feature/aussehen` ist seit dem Abend **gepusht bis 5d327fc** (siehe unten). `main` unberührt.

- **Ticket 28, die Sicht dreht wieder frei** (`issues/28-sicht-frei-drehen.md`). Wörtlich: «aktuell kann man sich nicht frei drehen, sondern die kamera rastet sich auf den einzelnen seiten ein. das will ich wieder rückgängig machen, es soll möglich sein die kamera absolut frei zu drehen wie vorhin»; auf Rückfrage: **«der schwung soll bleiben»**. Damit ist `raste-immer` aus der Nachlese (und die Raste aus Welle 3) verworfen, am Gerät, nicht an der Vorschau. Folgerung der Leitung: Steuerungsgefühl lässt sich an Filmen nicht verlässlich wählen. Umgesetzt (Opus) auf `../prisma.worktrees/frei-drehen`, Branch `feature/aussehen-frei-drehen`, ab ee36f56, HEAD 669aa3a (a4d70d7 Code und Tests, fe96e4e README/CONTEXT, 669aa3a `interaction-probe`); Bericht `uebergabe/frei-drehen/bericht.md`, Werkzeuge `uebergabe/werkzeug/frei-*`. Weg sind `rasteZiel`, `nahAmViertel`, `KAMERAWERTE.raste`, `gleitZeit`, `kameraRuht`, `haltGleiten`, `gleitTempo`, `nachlauf`, `gehalten`; der Schwung läuft ohne Ziel aus (neu `auslauf`). Drei Ränder hat der Umsetzer dazu behoben, die nicht im Ticket standen (Rückflug unter ziehendem Finger auch aus der Ausgangsansicht, kein Schwung nach dem Zoomen, `haltSchwung` wickelt). **Review (Fable): «mergen», kein Muss** (Bericht im Scratchpad `leitung\\review-frei\\review.md`, geht mit dem Aufräumen verloren, darum hier das Wesentliche). Selbst gemessen: eigene Attrappe und eigenes Modell, 90 000 Zufallsfolgen bei 30 bis 144 Bildern je Sekunde mit Rucklern bis 250 ms, 0 Verstösse (auf der Basis verstossen 1969 von 2000); still losgelassen bleibt die Sicht in jedem Winkel genau stehen; der Schwung trägt Tempo mal 0,18 s, bei jeder Bildrate gleich (250 px/s: 10,3 Grad; 500: 20,6; 1000: 41,3; ab 1500 gedeckelt 61,9); 92 Mutationen, 74 rot, 6 echte Lücken; die drei zusätzlichen Änderungen des Umsetzers sind richtig und nötig (je einzeln zurückgenommen und gemessen); `ruhetakt-probe --handy` OK; `interaction-probe` als Handy scheitert in SwiftShader **auf der Basis gleich** (langes Drücken bei 0,45 s je Bild), auf der Grafikkarte bestanden. **Gemergt `--no-ff`: 6011105.** Danach von der Leitung aus den Vorschlägen des Reviews: **252de75** (drei neue Tests und ein Fall mehr: Grenzen der Neigung im Schwung und beim Ziehen, Zoomen mit zwei Fingern, Fokusverlust, erster Weg der Spur; README) und **01c97c9** (`zoomCamera` bricht den Rückflug nicht mehr ab: Rest aus der Zeit, als der Rückflug auch den Zoom heimflog, d0bb430; mit der Raste fiel es nicht auf, frei drehend stand ein neues Brett schräg, wenn man beim Wechsel zoomte. Gegenprobe von der Leitung: ohne Behebung sind der neue Test und die Zufallsfolgen rot). Auf dem zusammengeführten Stand von der Leitung: Bau, `kamerawerte drehkurve logic typecheck testschnittstelle oberflaechenplan` grün; als Handy auf der Grafikkarte `interaction-probe` (mit Finger, `MOBILE=1 DPR=3 … 393 852`; die Sicht bleibt nach dem Ziehen schräg stehen, die Tipps drehen sie nicht), `leerlauf-probe --handy` OK (Ruhe 30,1 Bilder/s, Eingabe 60,2, erstes Bild nach 20 bis 31 ms), `ruhetakt-probe --handy` OK (Ruhe 30,2, Tippen 13 ms bis Bild, Drehen 63,2, Feier 60,3, Wald 30,3, keine Lücke). Ticket 28 steht auf `ready-for-human`, CLAUDE.md ist nachgeführt. **Nicht behoben, für die Abnahme am Poco (entscheidet der Nutzer am Gerät):** (a) schon die kleinste Bewegung beim Abheben gibt Schwung (`schwungEnde` 0,02 rad/s: 2 px Weg in den letzten 80 ms lassen die Sicht 1 Grad nachlaufen, 8 px 4 Grad); das kann wie «rückt nach» wirken, Abhilfe wäre eine eigene Anlaufschwelle; (b) der Schwung trägt weit, Stelle `schwungZeit`; (c) schräg bei 30 bis 45 Grad liegen die seitlichen Eckfelder hochkant halb ausserhalb des Bilds (`sicht-passt` hatte der Nutzer abgelehnt; herausgezoomt passt alles); (d) ein Tipp gleich nach einem raschen Zug zählt, während das Bild dem Finger noch bis 0,3 s folgt (nach 30 ms ist das Eckfeld gut ein Feld gewandert, nach 150 ms ein Drittel); das gab es auf der Basis nahe den Vierteldrehungen auch. **Gepusht bis 5d327fc** (1.1.2027, auf sein Ja «ja pushe den branch»); er testet das freie Drehen am Poco. Alles danach ist wieder nur lokal.
- **Ganzer Testsatz fürs Handy: durch, auf dem Endstand grün, gemergt `--no-ff` (7933960; Branch `feature/aussehen-testsatz` bis 4198d89).** Kein Fehler am Spiel gefunden (Aussage des Umsetzers; Bericht `uebergabe/testsatz/bericht.md`, Protokolle `laeufe\\`, Bögen `boegen\\`). Gelaufen: `npm test` (28 Gruppen), Bildvergleich Deutsch `handy,quer,poco` auf beiden Wegen (je 55 Bilder), `offline` (drei Arten), `app-probe`, `sprachwechsel-probe`, `geschichte-probe` hoch und quer mit allen Abläufen, `brett-probe`, `ruhetakt-`, `start-`, `leerlauf-`, `spiegel-probe`, `buehne-messung`, Screenshot-Proben. Angepasst, weil der Test veraltet war: `brett-probe` `mechanik` und `menue` (neuer Spieler beginnt seit Welle 2 im Dorf; 8992208), `spiegel-probe` (rundete 3,7·10⁻⁸ auf 0; 4198d89). Wackler: `brett-probe formen` einmal ein Pixel Lücke, zweimal allein grün, gegen `main` nicht geprüft. **Behoben:** `HIMMEL.schrift` im Querformat (8cb613b: Wert aus derselben Medienabfrage wie im CSS, neuer Test in `oberflaechenplan`, mit dem alten Wert rot; nur Referenz `quer-uebersicht` auf beiden Wegen neu, e54d469; Bogen von der Leitung angesehen: «Polarstern» und «Sterne» stehen auf einer Grundlinie). In vier kleinen Querformaten (568×320 bis 740×360) stehen die Namen weiter 5 bis 12 px auseinander, wie bisher (dort greift das Angleichen nicht). **`position: relative` an `#solved-satz` bleibt:** Ohne sie wäre der Bildvergleich grün, aber am Abschluss der Wüste wird die Karte zwischendurch weicher gezeichnet (bis 83 von 255 im Format des Poco, mit angehaltenen Animationen gemessen). Nach dem Merge von der Leitung: Bau, `logic oberflaechenplan typecheck` grün. Der Testsatz lief auf dem Stand **mit** Raste: Nach dem Merge von Ticket 28 `interaction-probe` und `leerlauf-probe` gezielt noch einmal fahren. Fürs Aufräumen: unter `%TEMP%` liegen 464 Ordner `prisma-*` (Chrome-Profile und Bauten der Läufe vom 21. bis 31.12.).
- **Aufräumliste neu dazu:** Arbeitskopien `frei-drehen`, `review-frei` (evtl. `review-frei-basis`), alle mit Junction; Branch `feature/aussehen-frei-drehen`; `uebergabe/frei-drehen/`, `uebergabe/werkzeug/frei-*`; Scratchpad `leitung\review-frei`.

### Pause 31.12.2026, Abend (erledigt, siehe darüber)

Der Nutzer hat pausiert («jetzt will ich aber, dass du alles pausiert. wir werden morgen weitermachen»). Es läuft kein Agent und kein eigener Prozess (geprüft: kein Node und kein Chrome mit «prisma» in der Befehlszeile). `feature/aussehen` steht auf dem Commit dieser Notiz, Arbeitsbaum sauber bis auf `bilder/`. **Gepusht bis 5a648af** (zwei Pushes am 31.12., je auf sein Ja); alles danach nur lokal (Referenzen 3fc570d, Doku). `main` unberührt.

- **Fest und gemergt:** Nachlese zu Welle 3 (Ticket 26, 6f011f1; kein `?n3=` mehr), Tests und Behebung aus dem Review (1ced453, 868489e), Stoffklang entfernt (Ticket 27, 1d82f91), Referenzen des Bildvergleichs fürs Handy neu (3fc570d).
- **Ganzer Testsatz fürs Handy, angehalten bei rund einem Viertel** (`../prisma.worktrees/testsatz`, Branch `feature/aussehen-testsatz`, HEAD ef7ab56, noch kein eigener Commit, sauber; **`uebergabe/testsatz/pause.md`** mit Tabelle und den nächsten Befehlen, Protokolle `laeufe\\`, Hilfsskripte `werkzeug\\`). Grün: `npm test` (alle 28 Gruppen), Bildvergleich Deutsch `handy,quer,poco` in SwiftShader und auf der Grafikkarte (55 Bilder, Abweichung 0), `offline` und `offline --redirect`. Abgebrochen: Bildvergleich der Variante ohne `position: relative` an `#solved-satz` (Grafikkarte: Handy-Bilder gleich; `quer`, `poco` und SwiftShader fehlen). Noch nicht gelaufen: `offline --unterpfad`, `app-probe`, `sprachwechsel-probe`, Screenshot-Proben, alle Proben mit Bildzeiten (`geschichte`, `brett`, `ruhetakt`, `start`, `leerlauf`, `spiegel`, `buehne`). Die Anpassung von `brett-probe --nur mechanik` liegt ungetestet als `uebergabe/testsatz/brett-probe.patch`, nicht im Baum.
- **Befund `HIMMEL.schrift` quer, Entscheid der Leitung: berichtigen.** In der Übersicht im Querformat stehen «Polarstern» und «Sterne» 1,1 bis 1,2 px auseinander statt auf einer Grundlinie, weil `HIMMEL.schrift` dort 11 rechnet und das CSS 10 px setzt; falsch ist der Wert, nicht das CSS. Mit dem richtigen Wert wird nur `quer-uebersicht` rot (Grafikkarte 670 Pixel, 0,204 %; SwiftShader ungemessen). Eindeutiger Fehler, nur im Querformat sichtbar: Wert berichtigen, Bild vorher/nachher ansehen, dann **nur diese eine Referenz** auf beiden Wegen neu schreiben (`--nur` für den Ablauf mit der Übersicht, `--groesse quer`), eigener Commit.
- **Morgen:** den Umsetzer des Testsatzes mit SendMessage fortsetzen (er kennt den Stand; sonst neuer Opus-Agent mit dem Auftrag aus dieser Sitzung und `pause.md`), ihm den Entscheid zu `HIMMEL.schrift` mitgeben. Danach: Bericht durchsehen, Befunde am Spiel einordnen, Merge `--no-ff`, Bau und `logic`. Dann wartet alles auf den Nutzer: Abnahme am Poco (er testet den gepushten Stand; den Stoffklang hat er dort schon bemängelt und entfernen lassen), sein Ja zum Merge nach `main` und zum Push, **danach erst Aufräumen** (Liste zeigen, dann löschen; Stash und `bilder/` nur auf sein ausdrückliches Ja). Aufräumliste neu dazu: Arbeitskopien `fest4`, `n3-vorher`, `review-fest4`, `referenzen`, `stoffklang`, `testsatz` (alle mit Junction), Branches `feature/aussehen-n3-fest`, `-referenzen`, `-stoffklang`, `-testsatz`, `uebergabe/referenzen/` (57 MB), `uebergabe/testsatz/`, `uebergabe/welle-3/fest4/` (1,3 GB), Scratchpad `leitung\\review-fest4`.
- **Offen aus dem Review von Ticket 26, bewusst gelassen:** Tipp innerhalb von 12 Grad zählt sofort (Vorschlag `vorschlag-tipp.diff` im Scratchpad, geht mit dem Aufräumen verloren; Skizze oben unter «Bewusst nicht übernommen»).

### Pause 30.12.2026, Abend (erledigt, siehe oben; die Stände je Auftrag gelten weiter)

Der Nutzer hat pausiert («pausiere hier alles. wir werden morgen weitermachen»). Es läuft kein Agent und kein eigener Prozess (geprüft: kein Node, Chrome oder Shell mit «prisma» in der Befehlszeile; die Marken in `/tmp/prisma-leise.warte` sind tote, harmlos). `feature/aussehen` steht auf dem Commit dieser Notiz (gepusht bis f6a0a05, alles danach nur lokal), Arbeitsbaum sauber bis auf `bilder/`. **Die Branches heissen `feature/aussehen-n3-a` und `feature/aussehen-n3-b`** (mit Bindestrich; im Ticket und oben steht fälschlich `-n3a`/`-n3b`).

- **Zuerst beheben (Fehler der Leitung in f0b7b62):** `tests/logic.test.mjs` meldet «nicht alle Teile in der Kette», weil `import './nachlese3.js'` in `src/seite/szene.js` an der falschen Stelle der Importkette steht. Betrifft `feature/aussehen` und `n3-b`; in `n3-a` liegt die Korrektur uncommittet (zwei Importzeilen getauscht, noch nicht durch den Test bestätigt). Auf `feature/aussehen` richtigstellen, `logic` laufen lassen, committen; die Paket-Branches ziehen nach.
- **Fehlerbehebung (`nach3`, `feature/aussehen-nach3`, letzter Commit ea241fe; `uebergabe/welle-3/nach3/pause.md`, Bögen `boegen\`):**
  - **A Bergzug: behoben und belegt** (4a1a8f0, 615b6ca, ea241fe). Ursache: `panoSky` in `src/seite/himmel/sterne.js` zeichnete die Vorschau des Himmels ohne Parallaxe, der Horizont stand 12° zu hoch (393 × 873); hinter dem offenen Menü lädt das richtige Netz nicht weiter (`szene.js:380`), darum blieb er bis «Beginnen». Grenze vorher: bis das Netz steht, rund 2,1 bis 2,4 s nachdem der Tipp gilt. Auch Bergwald, Meer und Wüste hatten das beim frühen «Weiter». Tipp → Menü steht unverändert 1,18 s. Test: `start-probe --nur grund` (grün, ohne Behebung rot); `start-probe --handy` ganz durch.
  - **B Satz nach «Dorf überspringen»:** committet (95bf2ee), Node-Test grün, Gegenprobe rot; im Browser ungeprüft.
  - **C Tipp im auslaufenden Schwung:** committet (245f7d3), Schwelle 0,18 rad/s (gemessen begründet), Node-Test grün, Gegenproben rot; im Spiel nicht nachgemessen.
  - **D Verlauf ohne Kopfzeile:** geschrieben, **nicht committet** (vier geänderte Dateien: `geschichte.js`, `stil/geschichte.css`, `tests/geschichte-probe.mjs`, `tests/reise.test.mjs`). Verlauf stand in der Wüste 0,87 s allein, jetzt gar nicht. `geschichte-probe --handy --uebersicht` für die Pause abgebrochen (bis dahin ohne Fehler).
  - Offen: Probe und Commit D; B und C im Browser; Reise und Übergabe nach A vergleichen; Node-Tests `startbild testschnittstelle logic typecheck geschichte` liefen noch nie; `bericht.md`.
- **Paket A Steuerung (`n3-a`, `feature/aussehen-n3-a`, letzter Commit df9335f; `uebergabe/welle-3/n3-a/pause.md`, Werkzeuge `werkzeug/n3a-*`):** alle drei Namen gebaut (82ffe7c `raste-immer`, `sicht-passt`; df9335f `ring-hell`). Uncommittet: `stil/oberflaeche.css` (Begleitstrich 3,5 → 4 px, weil der gefüllte Ring auf Sand mit 3,5 px nur 2,27 : 1 erreicht; neuer Wert ungemessen) und `szene.js` (Importkette, siehe oben). Tests grün: `kamerawerte` 24, `drehkurve` 14, `testschnittstelle`, `geschichte`, `uebergabe`, `nachlesewerte`, `oberflaechenplan`; `logic` mit dem einen Fehler; `typecheck` nicht gelaufen. Beleg «ohne Schalter» erst für `level-1` (Kamera in 1858 Schritten gleich). **Material für die Vorschau fehlt ganz** (Werkzeuge für Filme, Bögen und `n3a-kette.sh` geschrieben, nie gelaufen).
- **Paket B Oberfläche (`n3-b`, `feature/aussehen-n3-b`, letzter Commit bd62ffd, sauber; `uebergabe/welle-3/n3-b/pause.md`):** Code aller fünf Namen committet (fünf Commits). Grün: `uebergabe`, neu `nachlese3-oberflaeche.test`, `reise`, Bau; nicht gelaufen: `typecheck texte testschnittstelle logic geschichte`. Zwischenergebnisse: `reise-schnitt`/`reise-schatten` erreichen 3 : 1 an der hellsten Stelle nur beim Satz über dem Meer mit Schatten (3,09), Kicker über der Wüste 2,29 (ehrlich auf die Seite); `satz-spaet` 1,4 statt 0,6 s, kostet im Node-Test keine Zeit; `menue-grund`: kein Text mehr über hellem Brett, Preis rund 0,5 s fast schwarzes Bild (frühere Fassung; die jetzige lichtet früher, ungesehen); `umbruch`: in 35 Texten kein einzelnes Wort mehr (heute 3 bzw. 4), nichts wird höher, gebaute Mischung noch nicht als Ganzes gemessen. Offen: Messungen am jetzigen Bau, Beleg «ohne Schalter», 14 Filme, Bögen, Standbilder, `bericht.md`, restliche Tests.
- **Weiter so:** Importkette richten; die drei Umsetzer mit SendMessage fortsetzen (sie kennen ihren Stand; sonst neue Opus-Agenten mit Ticket 25 bzw. dem Auftrag oben und der jeweiligen `pause.md`). Dann je ein Review (Fable, gestaffelt), Merge `nach3` → `n3-a` → `n3-b` (`--no-ff`, nach jedem Bau und `logic`), Vorschauseite aus dem Baukasten `uebergabe/vorschau-w3/` als Artifact, Wahl, Festschreiben (`?n3=` weg), Referenzen, Testsatz, Aufräumen (neu: Arbeitskopien `nach3`, `n3-a`, `n3-b` samt Junctions und Branches), Abnahme am Poco. Push nur auf das Ja des Nutzers.

### Pause 29.12.2026, 23:40 Uhr (erledigt, siehe oben)

Zweite Pause am selben Tag («pausiere hier, wir machen morgen weiter»). Es läuft kein Agent und kein eigener Prozess; `feature/aussehen` steht auf dem Commit dieser Notiz (gepusht bis f6a0a05), Arbeitsbaum sauber bis auf `bilder/`.

- **Ticket 23, Umsetzer wieder angehalten:** `fest3` (Branch `feature/aussehen-w3-fest`) sauber auf **f7ff803** (neu: Wackelprobe auf die zwei roten Wellen eingestellt, unabhängig vom Bildtakt); `w3-vorher` unverändert. **Der Commit mit den zwei Klangänderungen fehlt weiter** (`uebergabe/werkzeug/fest3-klang.cjs`, nur trocken geprüft).
- **Pixel:** 486 Ansichten, 427 auf Anhieb gleich, 46 in einer Wiederholung bytegleich, **13 noch nie genau gleich**. Weitere Aufnahmen (`nachher-4`, `vorher-4`, `vorher-5`) liegen vor, sind aber nicht ausgewertet. **Am auffälligsten: `angebot-los-gedrueckt` mit 64/255 in rund 167 000 Werten, Ursache unbekannt** (vorher zweimal gleich, nachher erst eine Aufnahme): zuerst klären, das kann ein echter Unterschied sein (Druckzustand des Knopfs im Angebot, P7b/Start). `dorf-1-schritt-1`, `dorf-3-schritt-2`, `einstieg-ueben-uebung`: 1/255 in 4 bis 10 Werten, vorher dreimal gleich, Streuung also nicht belegt. `menue-im-dorf`: 5 bis 11 Werte, vorher gegen vorher streut bis 6. Geklärt als Streuung: `uebersicht-geschafft-0`, `wald-poco-uebung-2`.
- **Zeit und Töne:** Schritte mit virtueller Uhr und Töne bisher ohne Abweichung, die dem Umbau zuzuordnen ist. Offen: `prolog` nach Marken ausgerichtet vergleichen (beginnt je nach Ladezeit verschieden); einzelne Schritte in `dorf-1` und `dorf-3` sowie der Menüring in `ankunft-3` bis `ankunft-6` (Streuung nur vermutet).
- **Noch gar nicht gelaufen:** Startzeiten (Befehle in `pause.md` als ungetestet vermerkt), `geschichte-probe` (fünf Läufe), `app-probe`, `sprachwechsel-probe`; alle Node-Tests am Schluss (`geschichte` zuletzt vor P9b und P8); Klang-Commit mit neuer Klangmessung und Tonvergleich; Kontaktbögen und `bericht.md`.
- **Zum Ticket:** «Stumm entsteht kein Knoten» stimmt wörtlich nicht, schon im «vorher»: Es entstehen leere Gain-Paare aus `audio.bus()`, aber kein Oszillator und kein Rauschen. Nicht geändert; im Review ansehen.
- **Weiter so:** denselben Umsetzer mit SendMessage fortsetzen, Reihenfolge wie oben (zuerst die 13 Ansichten, voran `angebot-los-gedrueckt`). Danach Review (Fable), Korrekturen, Merge `--no-ff`, Neubenotung, Referenzen neu, ganzer Testsatz, Aufräumen, Abnahme am Poco. Push nur auf das Ja des Nutzers.

### Pause 29.12.2026, 17:40 Uhr (erledigt, siehe oben)

Der Nutzer hat pausiert («ok wir pausieren hier und werden morgen weitermachen»). Es läuft kein Agent und kein eigener Prozess; `feature/aussehen` steht auf dem Commit dieser Notiz (gepusht bis f6a0a05, alles danach nur lokal), Arbeitsbaum sauber bis auf `bilder/`.

- **Ticket 23 (Festschreiben Welle 3 samt Tönen), Umsetzer angehalten:** Arbeitskopie `../prisma.worktrees/fest3`, Branch `feature/aussehen-w3-fest`, letzter Commit **749302f**, sauber, nicht gemergt. Der Umbau ist fertig und committet (acht Commits: P7b d60250d, P9a a12a704, P10 1a475b4, P11 ebe0775, P7c e007640, P9b 3a46875, P8 samt `welle3.js` weg a53536a, Doku 749302f). `w3-vorher` unverändert (72eb00e).
- **Beleg erst zum kleinen Teil da:** 110 Bilder verglichen, 106 gleich, 4 weichen um 1/255 in höchstens 10 Werten ab (eine als Streuung belegt, drei ungeklärt). Audio-Knoten im Spiel in allen sechs Welten und im Dorf gleich; Klangmessung wie P8 (ausser dem Drehton, dessen Tonhöhe gewürfelt ist). Node-Tests je Schritt grün; `geschichte` lief vor P9b und P8 und muss am Schluss nochmals laufen.
- **Offen, in dieser Reihenfolge** (Befehle und Einzelheiten in `uebergabe/welle-3/fest3/pause.md`; die offenen Aufnahmen startet `uebergabe/werkzeug/fest3-weiter.sh`): (1) restliche Aufnahmen vorher/nachher und Vergleich (Pixel, Verhalten in der Zeit, Töne je Ablauf; die letzten zwei noch gar nicht ausgewertet); (2) Startzeiten, `geschichte-probe` (fünf Läufe), `app-probe`, `sprachwechsel-probe`, Wackelprobe (erwartet noch eine rote Welle statt zwei: evtl. anpassen); (3) alle Node-Tests aus dem Ticket; (4) **der letzte Commit mit den zwei Klangänderungen fehlt noch** (`klang-sterne` +6 dB, `landeton` in der Tonhöhe des Sterns; Skript liegt bereit, nur trocken geprüft), danach Klangmessung und Tonvergleich neu; (5) Kontaktbögen und `bericht.md`.
- **Weiter so:** denselben Umsetzer mit SendMessage fortsetzen (er kennt den Stand; sonst neuer Opus-Agent mit Ticket 23 und `pause.md`). Danach Review (Fable; eigene Stichproben, `ruhetakt-probe`, `start-probe`, Bildtakt mit Tönen am Vulkan und bei den Planeten), Korrekturen, Merge `--no-ff`, dann Neubenotung, Referenzen neu, ganzer Testsatz fürs Handy, Aufräumen, Abnahme am Poco. Push nur auf das Ja des Nutzers.

### Pause 28.12.2026, 23:30 Uhr (erledigt, siehe oben)

Alles ruht, kein eigener Prozess läuft (geprüft). `feature/aussehen` steht bei P7c gemergt (b284972) plus Doku; gepusht ist weiter nur bis 41d7558. Vier Arbeiten sind angehalten, jede mit `pause.md`:

1. **P9b** (`p9b-w3`, `feature/aussehen-p9b`, HEAD cdc6af3, Baum sauber, `dist/` auf HEAD): M1 behoben und belegt (14714a5: Finger trifft wieder `#story`, `fast` 3, Schweben/Fall 3,05/0,93 s wie Basis, `userTheta` 0; Text weg nach 350 ms, Schleier nach 500 ms), S1 (c26f585), K3 (e96fb18), README (782f36b), `feature/aussehen` gemergt (cdc6af3, nur der erwartete Konflikt). Bau, `typecheck`, `reise wechselplan logic testschnittstelle geschichte uebergabe` grün. **Offen:** die drei Kombinationen mit P7c (`uebergabe,reisetext`; `uebergabe` ohne/mit `schleier` und `p7c,p9b` als Bildpaar in 390 × 844 und 360 × 640 samt Eintrag in `inhalt.md`; `landung` nach `uebergabe`, auch mit `wuermchen`); Werkzeug `werkzeug/p9b-dorfwald.mjs` ist neu und erst mit einer Szene erprobt. `pause.md`: `uebergabe/welle-3/p9b/pause.md` (im Hauptverzeichnis). Danach: P9b mergen (`--no-ff`), Bau, Tests, Proben mit Bildtakt auf dem Gesamtstand.
2. **P7c-Nacharbeit** (`p7c-w3`, `feature/aussehen-p7c`, HEAD 03d45e9, vier Commits über b284972, **Baum nicht sauber:** `tests/geschichte-probe.mjs` geändert für S4, unbelegt): S1 (87a1a44), S2 (bed050b), S3 (6713a71), K1 (03d45e9; ändert Code ohne Schalter in `fuehrung.js`, `geschichte.js`: beim Merge kurz gegenlesen), K4 und `inhalt.md` erledigt; Pixelvergleich auf 03d45e9 nachgeholt (alle 90 Zustände gleich). Grün: Bau, `typecheck`, `logic` 2127, `uebergabe` 17, `texte` 23, `geschichte-probe --handy --rueckfahrt` ohne Schalter. **Fehlt:** `--rueckfahrt` mit `w3=p7c` (leicht), `geschichte.test.mjs` (leicht), alleiniger Stapel `--handy --dorf` ohne Schalter und mit `w3=p7c`, dann S4 committen; der Umsetzer hat auch `--dorf-raender` angepasst (misst Bildzeiten, noch nicht gelaufen). `pause.md`: `uebergabe/welle-3/p7c/pause.md`. Danach zweiter kleiner Merge von P7c.
3. **P8 Töne** (`p8-w3`, `feature/aussehen-p8`, HEAD b284972, kein Commit, Baum sauber, kein `dist/`): nur Vorarbeit. `pause.md` und Werkzeuge `p8-werk.mjs`, `p8-knoten.mjs` liegen **nur in der Arbeitskopie** (`../prisma.worktrees/p8-w3/.scratch/aussehen/uebergabe/…`, von git ausgenommen: vor einem Löschen sichern); Bau der Basis für «vorher» im Scratchpad `…\scratchpad\p8\basis`. Knotenzähler «vorher» hat noch keine Zahl (erster Tipp entsperrte den Ton nicht; Fix unbestätigt). **Befunde des Umsetzers, vor dem Weiterbauen entscheiden:** Ticks: in 111 von 244 flachen Leveln folgen die Rollen nicht in der erwarteten Reihenfolge, 101 von 761 Abständen unter 0,02 s; Rauschen mit `gain` 0,030 ist nach dem Bandpass nur rund ein Fünftel so stark wie ein Sinus (er will ausgleichen, weicht vom Wortlaut ab); `klang-wueste`, `klang-sterne`, `klang-dorf` enden nach den Startwerten vor 1,2 s (Entwurf: leiser Ausklang). Vorschlag steht in seiner `pause.md`: lesen und antworten.
4. **Vorschauseite Welle 3** (`uebergabe/vorschau-w3/`, Werkzeuge `werkzeug/w3v-*`): Bausatz in `seite/` (`daten.js`, `aufbau.js`, `stil.css`, `baue.mjs`, `medien.mjs`, acht Ansichten: «Schon behoben», Start 7 Punkte, Steuerung 10, Licht und Steine 10, Oberfläche 7, drei Platzhalter P7c, P9b, Töne; 34 Punkte mit Wahl, Grundfassung als Bündel, Block «Fraglich»). Medien 154 von 157 (69 Filme, 85 Bilder, 41,9 MiB). **Halb:** drei Filme `p9a-kameraschritt-*` und `inhalt-steuerung.json` fehlen; `index.html`/`inhalt.json` veraltet; `w3v-pruefe.mjs` nie gelaufen, Seite nie im Browser geöffnet. Liste «fehlt» (sechs Aufnahmen) und offene Entscheide (u. a. Schwung «schwächer» ohne eigenen Schalter, 40 statt 35 Grad laut `masse.json`, Zeile «Am Handy ansehen: ?w3=…» je Punkt) in `vorschau-w3/pause.md`; dort stehen auch die Urteile zu Runde 2. Nächste Befehle: `LEISE_ART=leicht tools/leise.sh timeout 1700 node .scratch/aussehen/uebergabe/werkzeug/w3v-medien.mjs steuerung`; in `seite/`: `node baue.mjs ../../vorschau-nach2/index.html ../index.html`; `w3v-pruefe.mjs`.

**Reihenfolge beim Fortsetzen:** (a) die vier Agenten per Nachricht wieder aufnehmen (sie kennen ihren Stand; sonst mit `pause.md` neu beauftragen), P8 erst nach Antwort auf seine drei Befunde; (b) P9b mergen, P7c-Nacharbeit mergen, doppelte Importe prüfen, Bau, Tests, Proben mit Bildtakt (`GPU=1` wo nötig); (c) P8 mergt `feature/aussehen`, verdrahtet, Review P8 (Fable); (d) fehlende Aufnahmen, Ansichten P7c/P9b und Hörseite in die Vorschauseite, prüfen, als Artifact anlegen; (e) Wahl des Nutzers. Marken toter Läufe in `/tmp/prisma-leise.warte` sind harmlos.

### Verlauf Runde 1 (28.12.2026)

- **Alle vier Pakete der Runde 1 sind gebaut, keines ist gemergt** (Branches lokal, Arbeitskopien sauber, Basis 31bdcc1): P9a `feature/aussehen-p9a` in `p9a-w3` (13 Commits bis 8de3453), P10 `-p10` in `p10-w3` (15 Commits bis 9c3aef6), P7b `-p7b` in `p7b-w3` (6 Commits bis 84763c3), P11 `-p11` in `p11-w3` (16 Commits). Belege und Material für die Vorschauseite je unter `uebergabe/welle-3/<paket>/` mit `inhalt.md` und `masse.json` (P9a: 5,3 GB, davon 4,4 GB Einzelbilder in `film/`, nach der Vorschauseite löschbar).
- **Reviews (Fable) angehalten, kein Urteil.** Zwischenstand je Review in `C:\Users\AlessandroBonomo\AppData\Local\Temp\claude\s\389418316066\scratchpad\leitung\review-<paket>\pause.md` (`review-p9a`, `-p10`, `-p7b`, `-p11`). Der Scratchpad-Ordner kann bei einem Neustart verschwinden: Dann sind die Zwischenstände weg und die Reviews beginnen neu; die wesentlichen Befunde stehen darum hier.
  - **P9a** (Zeit und Kamera gemessen, Rest offen): kein Muss. Sollte: F1 legt den echten Ring auch über die Hand (`fuehrung.js:673`; sichtbar nur mit «weniger Bewegung»; Ursache der 2/255 über das ganze Bild offen); `sicht-band` im Dorf nach dem Lösen vermutlich ohne Knopf zurück. Kann: `cameraGoHome` setzt `schwung = null` erst nach dem frühen Return; Tipp im Schwung dreht zusätzlich den Stein; `fitCameraDistance` ohne `sicht.pruefe()`. Gestalt: Schwung mit Raste wirkt kräftig (35 Grad Wisch endet bei 90). Vom Umsetzer offen gemeldet: `nein-voll` erreicht das Rot nicht (1,39 bis 1,67 statt 2).
  - **P10** (nur gelesen): kein Muss. Sollte: README ohne `src/nachlesewerte.js` und `tests/nachlesewerte.test.mjs`; `nachgluehen` hält die Feier in jeder Welt 1 s länger aktiv (`levelfluss.js:500`, `:459`; nur wo `uWeltAll > 0`); Dateibesitz in `levelfluss.js` überschritten (`celebration`, `changeLevel`, `enterLevel`: Konflikte mit 17, 20, 22 erwarten); Verglimmen bei «Weiter» hängt an zwei Namen. Gestalt vorläufig: tragen `fein`, `filterband`, `kern`, `naht`, `nachgluehen`, `steinstoff`; fraglich `weissbreit` (zu fett?), `filterglas` (Punkt aufgesetzt), `startpuls`, `kern-heiss`; nicht zeigen `zenit`, `faecher`, `faecher-stark`, `atem`.
  - **P7b** (ein Viertel gemessen): kein Muss. Sollte: mit `ein-titel` und `startbild` liegen Polarstern und Strahl des Starts 0,5 bis 0,9 s über den Reitern des Menüs (`ui.js:441–447` blendet `.polar`, `.strahl`, `.dorf` nicht mit aus; eine Zeile); Rest-Strahl läuft durch Untertitel und Hinweis (`w3-p7b.css:36–41`); der Hinweis «Tippen zum Starten» kommt bei 4,96 statt 3,28 s, tippbar ab 2,6 s ohne Zeichen (eigene Frage an der Vorschau); zwei Formen für den Polarstern; Test `startbild` prüft nicht, dass alles neue Markup in `.nacht` liegt. `start-probe` dreimal in Ordnung. App-Zeichen A erinnert an ein bekanntes Plattencover, C zu kleinteilig.
  - **P11** (nur gelesen): kein Muss. Zuerst messen: F1/F2 entfernen `ueb-geht`/`KOPF_WARTET` ganz, der Ersatz `html.rueckfahrt` greift nur in `story.resume` (Kachel wählen über `playFromOverview`: hält noch etwas die Kopfzeile zurück?); F3: bleibt `rueckfahrt` auf `<html>` stehen, wenn `toOverview` die Rückfahrt vor der Hälfte abbricht (dann Kopfzeile, Band, Führung, Kapsel unsichtbar und nicht antippbar)? F2 macht die Kapsel rund 0,9 s nicht antippbar, auch nach «Weiter» und Esc im Menü (vom Ticket bestellt; Rückschritt in der Steuerung? hinter einen Namen?). F5 fehlt. F2 ruft `fuehrung.verbergen/zeigen` in `resume`: dieselbe Sache wie F4 in Ticket 17. `wagenBild` geändert (nicht in der Besitzliste). `menuekarte` ändert auch die Sternkarte der Übersicht.
- **Lehre für die Fortsetzung (Warteschlange):** Vier Umsetzer und vier Reviewer zugleich haben `tools/leise.sh` verstopft: leichte Läufe starten nicht, solange ein alleiniger wartet, zwei Reviewer haben in 40 Minuten nichts messen können. **Reviews gestaffelt** (höchstens zwei zugleich, oder jeder Reviewer bündelt seine Läufe in einem alleinigen Stapel) und nicht gleichzeitig mit Umsetzern von Runde 2.
- **Fortgesetzt am 28.12. gegen 15.45 Uhr, gestaffelt:** Reviews P9a und P10 messen (Vorgabe: zuerst alle leichten Läufe, dann ein alleiniger Stapel von höchstens rund 20 Minuten). Die Umsetzer von P7b und P11 beheben unterdessen die Punkte aus den Zwischenständen oben (P7b: Polarstern und Strahl über dem Menü, Rest-Strahl durch Text, Form des Polarsterns, Biss des Tests `startbild`; P11: Kopfzeile nach Wahl einer Kachel, stehen gebliebene Klasse `rueckfahrt`, Verzögerung der Kapsel nach «Weiter»/Esc im Menü, F5, `wagenBild`, Notiz für P7c). Danach laufen die Reviews P7b und P11 auf dem korrigierten Stand weiter.
- **Stand 28.12. gegen 18.45 Uhr (Nutzungsgrenze erreicht, hier weitermachen):** Alle vier Reviews sind durch, kein Muss. **Gemergt nach `feature/aussehen`:** P10 (f0e2d5b, nach fünf Korrekturen; Build, `nachlesewerte`, `logic` 2098, `wechselplan`, `loesungsplan`, `strahlzeit`, `testschnittstelle`, `golden`, `typecheck` grün) und P7b (95ae329, bis 10e09e5; der letzte Commit 93ac2e0 «Hof per `<use>`» bleibt draussen, spart gepackt nichts; Konflikte in `README.md` und `tests/alle.mjs` mit `scratchpad/leitung/beide.mjs` gelöst; Build, `logic`, `startbild`, `testschnittstelle`, `texte`, `app`, `typecheck` grün). Neuer Schaltername `einladung-frueh` (nur bei Nennung, mit `startbild`).
  - **Noch zu mergen:** P11 auf 1a555c2 (Review «mergen»; drei Nachträge gebaut: F1 bei «weniger Bewegung», zwei Köpfe beim Öffnen des Menüs, Test `!endeWartet`; von der Leitung noch nicht gegengelesen; Konflikte erwartet in `menue.js` mit P7b, `ui.js` (Import `welle3` nicht doppelt), README, `tests/alle.mjs`; danach `geschichte-probe --handy --uebersicht`, `--menue`, `--dorf` allein, und Kopfmarke von P7b zusammen mit dem wartenden Menütitel ansehen). P9a auf `feature/aussehen-p9a` (Review «mergen»; der Umsetzer baut Korrekturen: **Ruhe-Bildrate greift in Levels mit Kristallen nie** (`userData.stoss` als Funktion, Weckstelle `Einrasten` in `eingabe.js`; auf der Basis genauso, Fehler ohne Schalter), `sicht-band` (verdeckt Kristall bei 360 × 640, kein Knopf nach dem Lösen im Dorf), Schwung überlebt Levelwechsel, Tipp im Schwung dreht Stein, `kameraschritt` stumm; Bericht stand beim Abbruch aus: Stand in `p9a-w3` mit `git log` ansehen).
  - **Nachtrag 28.12. gegen 19 Uhr:** P9a ist fertig korrigiert (sieben Commits bis 3fea73a, von der Leitung noch nicht gegengelesen, nicht gemergt): Ruhe-Bildrate behoben (e672a96: nur ein laufender Stoss zählt, `u.stoss?.t`; Fehler seit 899d3de vom 23.12., `main` nicht betroffen; jedes Level war betroffen; stehendes Level 60 → 30 Bilder/s; neuer Node-Test der Weckstellen, `ruhetakt-probe` verlangt Kristalle), `sicht-band` fällt auf den Knopf zurück (Rat des Umsetzers: an der Vorschau weglassen), Schwung endet beim Levelwechsel, anhaltender Tipp dreht nichts, `kameraschritt` antwortet mit Wischhand. Nächster Schritt: Diff 8de3453..3fea73a lesen, P9a mergen, dann P11 (1a555c2).
  - **Messung `start-probe --nur weiter` nach dem Merge von P7b ist nicht brauchbar:** dreimal «in Ordnung» (Knopf 2,90 s ohne Schalter, 2,61 s mit `w3=p7b` und mit `einladung-frueh`), aber Lücken von 1 bis 2,3 s in allen drei Fassungen gleich, auch ohne Schalter (ohne `--gpu` in SwiftShader gelaufen, daneben arbeitete ein Umsetzer). Mit `--gpu` und ruhigem Rechner wiederholen.
  - **Offen aus dem Merge von P7b:** `start-probe --handy --laeufe 2 --nur weiter` ohne Schalter, mit `w3=p7b` und mit `w3=p7b,einladung-frueh` lief beim Abbruch (Protokolle in `scratchpad/leitung/merge-p7b/start-*.log`; sonst wiederholen, Rechner ruhig).
  - **Für die Vorschauseite vorgemerkt (Urteile der Reviews):** nicht zeigen: `zenit`, `faecher`, `faecher-stark`, `atem`, `filterglas-klar`, `kopfgrund`, `kopfgrund-stark`, `raste-weit` einzeln, `nein-schlag` (erst Hörprobe); nur als Vergleich: `kern-heiss`, `strahl-kurz`; fraglich: `kopfmarke`, `kapsel-ruhig`, `kameraschritt`, `wellenrand`. Fragen: Einladung A gegen B (zwei Filme), App-Zeichen A2/B/C2 (A nahe an einem Plattencover), Stärke des Schwungs, `nein-voll` unter dem Soll, `sicht` verdrängt im Dorf «Dorf überspringen», `menuekarte` ändert auch die Übersicht, F2 ohne Schalter («Neustart» 0,85 s später, «Übersicht»/«Menü» 0,9 s früher wirksam). `brett-probe --nur mechanik` scheitert schon auf der Basis (erwartet den Wald, bekommt das Dorf): nach Welle 3 anpassen.
- **Weiter so:** (1) Reviews fortsetzen (Agenten per Nachricht wieder aufnehmen; sie kennen ihren Stand) oder, wenn der Scratchpad weg ist, mit den Befunden oben neu beauftragen; (2) Korrekturen durch die Umsetzer; (3) Merge `--no-ff` in der Folge 16, 18, 19, 21 (Konflikte erwartet in `README.md`, `tests/alle.mjs`, `tests/logic.test.mjs`, `src/texte/*.json`), Build und Tests; (4) Runde 2: P7c (17) und P9b (20), dann P8 (22).

## Nächste Schritte (Stand Welle 1; für Welle 2 gilt der Abschnitt darüber)

1. **Vorschau fertigstellen** (Aufnahmen vorher und nachher je Paket, Seite veröffentlichen) und dem Nutzer geben;
   er wählt je Paket an der Seite und am Poco. Was er wählt, wird Standard; was er verwirft, kommt aus dem Code.
2. Die Zeitproben oben allein laufen lassen (je drei Läufe gegen drei der Basis, siehe «Wackler»).
3. Danach: Referenzen für das Gewählte neu schreiben (Deutsch, erst SwiftShader, dann GPU), README, CONTEXT und PLAN
   nachführen (Schalter, neue Tests, Glossar «Lichtwelle»; CONTEXT «Drehteller und Sockel sehen überall gleich aus»
   wird mit `welt` falsch). Die Arbeitskopien bleiben stehen, bis Welle 1 in `main` ist.
4. Reihenfolge der Vorschauen nach Paket: P1a, P2a, P3, P2b, P4a, P4b, P1b.
5. Nach Welle 1 benoten dieselben sechs Blickwinkel neu (Ziel: jede Note mindestens 8), einmal der ganze Testsatz.

Entscheide des Nutzers vom 22.12.2026: Die Vibration (Haptik, Auftrag C) bleibt **vorerst ungeprüft**; die
Bauumgebung für Android wird dafür jetzt nicht eingerichtet. Mit dem **Push von `main`** (9770058, Referenzen) **noch
warten**, bis er es sagt.

## Werkzeuge (`uebergabe/werkzeug/`)

Alle laufen aus dem Projektordner und bauen das Spiel selbst (`tools/spielserver.mjs`). Ausgabe nach
`uebergabe/material/` (über `ZIEL=<ordner>` nach `uebergabe/<ordner>/`). Mit `WT=<pfad>` nehmen sie eine andere
Arbeitskopie auf, etwa für «vorher» gegen «nachher».

| Werkzeug | Zweck |
|---|---|
| `film.mjs <drehbuch> [desktop\|hoch\|quer]` | Echtzeit-Film als Einzelbilder mit `zeiten.json` und `marken.json`. Drehbücher: `einstieg`, `uebung-1` … `uebung-4`, `welt-1` … `welt-6`, `reise`, `bedienung` |
| `nah.mjs [welten]` | Nahaufnahmen aller Elementtypen je Welt mit Pixeldichte 2 |
| `blatt.mjs <filmordner> <aus.jpg> <von> <bis> <schritt> <spalten> <massstab> [x,y,w,h]` | Kontaktbogen aus einem Film, um Animationen Bild für Bild zu prüfen |
| `boegen.mjs` | Übersichts-, Lösungs- und Wechselbögen für alle Filme unter `material/film/` |
| `spiel.mjs` | gemeinsame Hilfen: Spiel starten, einen Stand setzen, echt antippen (CDP) |

Immer über `tools/leise.sh` starten (`LEISE_ART=leicht`, höchstens zwei Filme gleichzeitig).

## Aufräumen, wenn Welle 1 in `main` ist (Wunsch des Nutzers)

Nach dem Merge nach `main`, den der Nutzer freigibt, soll das Verzeichnis wieder sauber sein:

1. `.scratch/aussehen/uebergabe/` löschen (Werkzeuge, Material, Seite, Kopie der Merkzettel). Vorher fragen, falls
   Welle 2 oder 3 unmittelbar folgen: Dann werden die Werkzeuge noch gebraucht.
2. Den beiseitegelegten Stand der Kantenglättung löschen: `git stash list` zeigt ihn als «Kantenglättung MSAA 4 …
   verworfen»; mit `git stash drop` entfernen (vorher kurz beim Nutzer bestätigen, es ist endgültig).
3. Arbeitsbranches (`feature/aussehen` und die Branches der Aufträge) und ihre Arbeitskopien unter
   `../prisma.worktrees/` entfernen, sobald sie in `main` enthalten sind; `git worktree prune`.
4. Die Schalter in der Adresse und die jeweils nicht gewählten Varianten aus dem Code nehmen.
5. `CLAUDE.md`, Abschnitt «Laufendes Vorhaben», auf den neuen Stand setzen; `PLAN.md`, `CONTEXT.md` und betroffene
   ADRs nachführen; diese Datei auf «abgeschlossen» stellen und den Abschnitt «Der neue Rechner» entfernen.
6. Prüfen: `git status` zeigt ausser `bilder/` (gehört dem Nutzer) nichts mehr, `git stash list` ist leer,
   `git worktree list` zeigt nur den Projektordner, `git branch` nur `main`.
