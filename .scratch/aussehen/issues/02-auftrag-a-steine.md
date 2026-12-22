# 02: Auftrag A «Steine» (Spielsteine in zwei Stufen, dazu die Stein-Teile aus P2)

**Spec:** ../spec.md (Pakete P1a und P1b; aus P2b die Teile an den Steinen) · Umsetzungsschnitt: ../kritik/technik.md
(ganz unten, «AUFTRAG A») · Hauptquelle der Werte: ../gutachten/elemente.md

**Status:** ready-for-agent

**Blocked by:** 01 (mit dem Nachtrag vom 22.12.2026)

**Nahtstellen zu B, C und D:** `00-nahtstellen.md` (gilt vor diesem Ticket, wo beide sich widersprechen)

## Worum es geht

Leitbild (spec.md): «Licht ist die Hauptfigur, die Steine sind kleine optische Instrumente, und jede Berührung antwortet
sofort.» Für diesen Auftrag zählt der zweite Satz: **Glas hat Gewicht.** Jeder Stein hat eine dunkle Masse und eine
helle Kante und steht auf Sand, auf Moos und im All gleich gut. Heute (Note 5): schwarze, formlose Sockel auf Sand, der
Spiegel von oben ein Haarstrich, das Prisma ein Zelt mit dunklem Dach, Kristalle in Pastell.

Drei Prüffragen für jede Änderung (elemente.md, Leitidee): Ist der Stein aus der Spielkamera, auf dem Handy fast
senkrecht von oben, auf einen Blick lesbar (was ist es, wohin zeigt es, darf ich es drehen)? Hat er eine dunkle Masse
und eine helle Kante? Trägt er das Licht seiner Welt?

Ordnung der Materialien (spec.md): brünierter Stahl und Schiefer sind die Masse, satiniertes kühles Silber ist jede
Kante und Fassung, kühlweisses Eigenlicht heisst nur «drehbar», Rot nur «fest», die sechs Spielfarben trägt nur Licht,
nie Metall. **Kein Messing, kein Kantenlicht im Shader** (beides verworfen: elemente E1, Gegenprüfung; technik.md, P1).

**Veredeln, nicht ersetzen.** Form und Zeichen der Steine bleiben, siehe «Was fest bleibt».

## Was A besitzt und was nicht

Zeilennummern im Umsetzungsschnitt gelten für den Stand vor der Vorarbeit (9fae930, am Code gleich d44c752). Massgebend
sind die Funktionsnamen.

| Datei | A ändert |
|---|---|
| `src/seite/brett/elemente.js` | ganz: `MAT`, `makePedestal`, `fixedBase`/`makeFixedBase`, `makeSource`, `makeMirror`, `makeGemGeometry`, `makeTarget`, `updateTarget`, `makeGlassMaterial`, `glassEdges`, `makePrismMarks`, `makePrism`, `makeFilter`, `makeCombiner`, `makeBlocker` |
| `src/seite/texturen.js` | nur die Texturen der Elemente (`createBrushedTexture`, `makeMirrorStreakTexture`); die Brett-Texturen dort nicht |
| `src/seite/himmel/sterne.js` | nur `ENV_ROOM` und `buildEnvironment`, und nur für die zweite Stufe des Kristalls (auf Zuruf) |
| `src/seite/schleife.js` | nur `vorwaermElemente` und `aufbau` (in `seitenstart`) |
| `src/seite/aufloesung.js` | nur in `renderReflection` die Schleife, die Leuchtkörper dämpft und zurücksetzt (heute nur Kristalle) |
| `src/seite/brett/brett.js` | nur in `WELT_SAETZE` je Himmel die eine Zeile mit `boden`, `horizont`, `zenit` und `anteil` (die Zeile `hell` gehört B, die Zeile `all` D); `weltSatz`, `weltwerte` und `weltwerteFolgen` ändert niemand |

**Nicht A** (lesen und aufrufen ja, ändern nein):
- `src/seite/eingabe.js` (C): `makeInteractive`, Strichring, Lichtrand, `u.ringblitz`. A darf `mergeGeometries` und
  `SHARED_GEOMETRIES` importieren und Geometrien in die Menge eintragen. Der Strichring liest nach der Vorarbeit
  `u.tellerRadius`.
- `src/seite/brett/feld.js` (B, C, D): `updateTargetGoals` (ruft `u.stoss`), `disposeTree`, `makeRefusing`,
  `buildElements`. `SHARED_MATERIALS` dort ist eine Menge, in die A eintragen darf (Vorbild `fixedBase`).
- `src/seite/brett/strahlen.js` (B): alle Lichtblitze (`FLARE_STYLE`), auch der eine Blitz in Mischfarbe am Kombinator,
  der kleinere Blitz an der Eintrittsfläche des Prismas, der Stern am Kristall und der Weissanteil der Blitze.
- `src/seite/levelfluss.js` (D): Funken (`sprueh`), Feier. `src/seite/szene.js`: niemand; eine Weckstelle trägt A über
  `sceneLoop.weckstelle` ein (Name «Stoss»). `src/seite/konfiguration.ts`, `src/seite/haptik.js` (C),
  `src/seite/geschichte/`, `tests/`: nicht anfassen. «Weniger Bewegung» liest A über `wenigerBewegung()` aus
  `konfiguration.ts` (Nachtrag der Vorarbeit).

**Überschneidungen:** In `renderReflection` ändern A (Leuchtkörper) und B (Uniforms des Strahls) benachbarte Zeilen: so
klein wie möglich halten, wer zusammenführt, prüft von Hand. In `brett.js` setzt A nur seine Zeile je Himmel in
`WELT_SAETZE`, B die Zeile `hell`, D die Zeile `all` und `stoneBoard`.

**Vertrag der Felder** (Kommentar oben in `elemente.js`, aus der Vorarbeit): Jedes dort genannte Feld bleibt mit
gleicher Bedeutung, namentlich `pivot`, `orient`, `update`, `gem`, `core`, `halo`, `ringSegs`, `lens`, `sockelRand`,
`hit`, `flash`, `teller`, `tellerRadius`, `stoss`, `zeigt`, `fall`. Ändert A ein Feld, steht das im Vertrag und im
Bericht.

- **`u.teller`** (die Gruppe des Drehtellers, gesetzt in `stelleAufSockel`) bleibt ein eigener Knoten und verschmilzt
  mit nichts ausserhalb. C hebt und senkt `u.teller`, `u.pivot` und den eigenen Strichring gemeinsam um denselben
  Betrag (`position.y`). Darum: Jedes neue Teil, das auf dem Teller liegt und nicht mitdreht, hängt A in `u.teller`
  (wie nach dem Nachtrag die 45°-Marken); was mitdreht, in `u.pivot`; nichts davon an das Modell selbst. Die Höhe
  beider Knoten setzt A nur beim Bau, nie in einer Animation.
- **`u.fall`** (Zahl, Höhe über der Schwebe; D schreibt es für den Fall der Kristalle im Aufbau): `updateTarget` zählt
  es nach dem Nachtrag schon zur Höhe des Steins. A behält diese eine Zeile beim Umbau.
- **`u.flash`** setzen weiter D und `geschichte.js`; die Regel dazu steht bei `u.stoss` unten.

## Schalter in der Adresse

**Alt bleibt Standard, bis der Nutzer wählt.** Ohne Schalter sieht das Spiel in diesem Branch Bild für Bild aus wie
vorher. Vorschlag: ein Parameter mit Liste, gelesen in `elemente.js` (Vorbild `DIAG` in `szene.js` für die Liste,
`SPIEGEL_ALLE` in `konfiguration.ts` für das einmalige Lesen), als Menge exportiert für `schleife.js` und
`aufloesung.js`.

`?steine=<name>,<name>,…`

| Name | Schaltet ein | Stufe |
|---|---|---|
| `masse` | Materialwerte der dunklen Massen | 1 |
| `schiene` | Kopfschiene des Spiegels, 45°-Marken weg | 1 |
| `deckel` | Prisma ohne oberen Deckel | 1 |
| `linse` | Lampe: Linse in Strahlfarbe mit Kern | 1 |
| `blocker` | Blocker heller, Kappe und Band in Silber | 1 |
| `kristall` | Kristall, erste Stufe | 1 |
| `1a` | Kürzel: alle sechs | 1 |
| `mischung` | Kombinator: Kern zeigt die Mischfarbe | 1, Zusatz |
| `faecher` | Prisma: Fächer im Glas | 1, Zusatz |
| `spiegelung` | Linsen gedämpft und Glaskanten nicht in der Bodenspiegelung | 1, Zusatz |
| `2b` | Kürzel: die drei | 1, Zusatz |
| `fase` | Fasen an Drehteller und festem Sockel | 2 |
| `glas` | Spiegel: Rahmen als ein Netz mit Fase, gleitende Streifen, Zenitfarbe | 2 |
| `prisma` | gefastes Prisma mit neuem Glas und Fassung (schliesst `deckel` ein) | 2 |
| `welt` | Licht der Welt in drei Farben (schliesst `masse` ein) | 2 |
| `pfeil` | Kombinator: Pfeil auf dem Teller | 2 |
| `schauglas` | Lampe: Schauglas hinten | 2 |
| `1b` | Kürzel: die sechs | 2 |
| `neu` | Sammelkürzel im Muster aller Aufträge: `1a,2b,1b` (ohne die Varianten) | alle |
| `laterne` | Variante: Filter als stehende Laterne | 2, nur einzeln |
| `kugel` | Variante: Kombinator als glatte Kugel mit dickeren Ringen und Fernrohr | 2, nur einzeln |

Dazu `?glitzern=stern` (Variante: Sternblitz der Kristalle in Ruhe; `facetten` erst mit der zweiten Stufe des Kristalls).

Alle Schalter von Welle 1 stehen in `00-nahtstellen.md` (ein Muster, keine Überschneidung). Werkzeuge bekommen sie
über die Umgebungsvariable `PRISMA_SCHALTER` (etwa `PRISMA_SCHALTER='steine=1a'`), die `seite()` in
`tools/spielserver.mjs` an jede Adresse hängt (Nachtrag der Vorarbeit).

Regeln: Jeder Name wirkt für sich (der Nutzer entscheidet «jedes Element der Spielsteine einzeln», spec.md, «An der
Vorschau»). Die Schalter werden **einmal beim Laden** gelesen; zur Laufzeit schaltet nichts um, jedes Material entsteht
mit seinen endgültigen Werten. `u.stoss` und das Lesen von `u.zeigt` brauchen keinen Schalter: Sie wirken erst, wenn B,
C oder D sie hinter ihren eigenen Schaltern rufen oder schreiben.

## Was zu bauen ist

Drei Abschnitte, in dieser Reihenfolge, je mit eigenem Commit, eigenem Bericht und eigener Lieferung. Die Welle zeigt
sie dem Nutzer in der Folge P1a, P2a, P3, P2b, P4a, P4b, P1b: Die zweite Stufe kommt also zuletzt vor den Nutzer,
entsteht aber in diesem Branch. Werte: Tabelle unten (W-Nummern).

### Stufe 1 (P1a): was am meisten wirkt und am wenigsten kostet

- [ ] **Massen** (`masse`): `MAT.metalDark` und `MAT.stone` auf W1 und W2. Nur Werte, kein neues Programm. Der Rahmen
      des Spiegels (`MAT.frameBlack`) bleibt, wie er ist.
- [ ] **Spiegel von oben** (`schiene`): Kopfschiene als T-Profil auf der Oberkante (W5), an den Enden Knäufe (W7). Nur
      auf **drehbaren** Spiegeln liegt darin der leuchtende Streifen (W6); feste bekommen dieselbe Schiene in Silber
      ohne Eigenlicht. Die acht gravierten 45°-Marken entfallen (W8). Rahmenleisten und Stützen dabei zu einem Netz
      zusammenfügen (gleiches Material), Glas und Streifentextur bleiben in dieser Stufe unverändert.
- [ ] **Prisma ohne Dach** (`deckel`): Die obere Metallplatte entfällt, die untere bleibt hell (W9). Glas, Kanten,
      Pfeile und Eingangsstrich unverändert.
- [ ] **Lampe sagt ihre Farbe** (`linse`): Linse in der Strahlfarbe (W10) mit kleinem weissem Kern (W11),
      Weissanteil nach W12. Rot und Cyan am Bild abgleichen (Rot kippt ins Orange, Cyan ins Weisse: U-U1, Risiko).
      `userData.lens` bleibt das Netz der Linse.
- [ ] **Blocker** (`blocker`): Stein nach W3, obere Kappe und Band in Silber (W4), von oben ein helles Sechseck. Ein
      geteiltes Material statt eines neuen je Blocker. Nichts Rundes am Fuss, kein weisser Ring: Er darf nicht drehbar
      wirken.
- [ ] **Kristall, erste Stufe** (`kristall`): Profil mit echter Tafel (W13) und Material nach W14 in `makeGemGeometry`
      und `makeTarget`; die Leuchtwerte in `updateTarget` so nachziehen, dass wartend und getroffen klar verschieden
      bleiben. Schweben, Drehen, Atmen des Kerns, Farbring und Lichthof bleiben. Der Zustand «falsches Licht»
      (`TARGET_WRONG`) bleibt wie heute und muss am neuen Stein lesbar sein.

### Zusatz zu Stufe 1: die Stein-Teile aus P2b und P3

Diese Teile brauchen B, C und D als Gegenstück; darum entstehen sie direkt nach Stufe 1.

- [ ] **`u.stoss` am Kristall** (P2b, licht L3; P4b). Signatur, abgeglichen mit B und D (Stub aus dem Nachtrag):
      `u.stoss(staerke = 1, { ring = true, antwort = false } = {})`.
      - Ohne `antwort`: **Treffer.** Federung nach W15 (Ausschlag mal `staerke`), dazu der Sockelring (W16).
        `ring: false`: ohne Ring (unter der Führung im Dorf; das weiss der Aufrufer B, `elemente.js` kennt die
        Führung nicht). B ruft `u.stoss(1)` bzw. `u.stoss(1, { ring: false })`.
      - `antwort: true`: **Antwort im Lösungsmoment** nach W18 statt der Federung, immer ohne Ring. Dafür skaliert
        der Stein in zwei Achsen (heute `setScalar`). D ruft `u.stoss(1, { antwort: true })`.
      - Federung und Antwort addieren sich nicht: Es gilt der spätere Aufruf, eine laufende Antwort geht vor einem
        Treffer.
      - **`u.flash` bleibt das Licht der Antwort.** D setzt bei jeder Antwort weiter `u.flash = 1` (im alten wie im
        neuen Ablauf), `geschichte.js` ebenso. Regel in `updateTarget`: Nach einem Aufruf von `u.stoss` trägt
        `u.flash` nur noch Licht (Kern, Lichthof, Farbring wie heute), bis es abgeklungen ist; die Grösse des Steins
        bestimmt dann allein der Stoss. Ohne Stoss skaliert `u.flash` wie heute (1 + 0,28 mal `flash`).
      - **Keine Sperrzeit in der Funktion:** W17 hält B als Auslöser, für Stoss und Funken zusammen (Ticket 03,
        Wert 3.8). `u.stoss` führt jeden Aufruf aus.
      - Sockelring: Vorgabe ist der vorhandene Lichthof (`u.halo`) mit Skalierung (licht L3, Umsetzung), also kein
        neues Netz. Liest sich das nicht als Ring, eine eigene Fläche mit geteilter Geometrie und einem Material der
        Art des Lichthofs (kein neues Programm); der Bericht nennt die Mehrkosten.
      - Die Funktion weckt die Schleife und steht über `sceneLoop.weckstelle` in der Weckliste, bis sie ausgeklungen
        ist. Kein Ton, keine Funken, kein Stern: Die gehören B und D.
      - «Weniger Bewegung» (`wenigerBewegung()`): keine Grössenänderung, auch nicht durch `u.flash` nach einem
        Aufruf; der Sockelring bleibt. Das prüft A in der Funktion, die Aufrufer prüfen es nicht.
- [ ] **Kombinator zeigt die Mischfarbe** (`mischung`, licht L6): Kern grösser und gedeckelt (W19). Die Linse der
      Düse blüht wie heute. Der Blitz dazu gehört B.
- [ ] **Fächer im Prisma** (`faecher`, licht U-E3): flacher Lichtkeil im Glas (W20), additiv, ohne Tiefe zu
      schreiben, nicht in der Bodenspiegelung, mit der vorhandenen `spectrumTexture`. Es leuchten nur die Farben, die
      austreten (`activeColorOf`); tritt nur eine Farbe ein, erscheint kein Regenbogen. Der Keil ersetzt das
      Spektralfenster auf der Austrittsfläche (elemente E6: «liegt neu als … Fächer»). Im Würfel liegt er in der
      Drehebene. Er darf nicht wie ein vierter Strahl wirken.
- [ ] **Spiegelung im All** (`spiegelung`, licht L10): Linse und Kern der Lampe in `renderReflection` dämpfen wie die
      Kristalle (W21, sichern und exakt zurücksetzen, ohne Allokation je Bild); die hellen Glaskanten (`glassEdges`)
      nicht in die Bodenspiegelung (W22). Die Unschärfe der Spiegelung nicht anfassen.
- [ ] **`u.zeigt` lesen** (P3, steuerung E7): Die drei Farbbögen des Kristalls werden mit `u.zeigt` heller (W23).
      C schreibt den Wert; ohne C bleibt er auf null.

### Stufe 2 (P1b): Kanten, Glas und das Licht der Welt

- [ ] **Fasen** (`fase`, elemente E5): Drehteller als Drehkörper und fester Sockel mit Fase oben (W24) im Silber,
      Höhen unverändert (W25), Körper mit den Werten der Massen. Rote Linie und Strichring bleiben, wo sie sind:
      **zuerst die offene Frage 1 lesen.** `u.tellerRadius` setzen. Ohne Kantenglättung am Desktop kann die Fase
      flimmern (spec.md, Entscheid 2): Breitere Fasen sind die erste Abhilfe, das Flimmern gehört in den Bericht.
- [ ] **Glas des Spiegels** (`glas`, elemente E2): Rahmen schwarz als ein Netz mit Fase aussen (W27). Die Streifen
      gleiten mit dem Blick (W29), gerechnet im Shader von `MAT.mirror` aus Normale und Blick: `MAT.mirror` ist ein
      Material für alle Spiegel, einen Wert je Spiegel gibt es nicht, auch nicht für die Spitze. Tönung nach W28,
      Obergrenze W30. Der Spiegel ist in keiner Welt dunkler als heute (Entscheid vom 08.10.); wo die Zenitfarbe
      dunkel ist, entfällt die Tönung.
- [ ] **Gefastes Prisma** (`prisma`, elemente E6): Form nach W31, die Kantenlinien entfallen. Glas nach W32:
      überblendet, nie deckend, Reihenfolge nach dem dunklen Saum der Strahlen wie heute, Strahlen im Glas bleiben
      sichtbar. Fassung unten nach W33. Pfeile und Eingangsstrich unverändert; festes Prisma mit derselben Fassung.
- [ ] **Licht der Welt** (`welt`, elemente E1, besserer Vorschlag, Schritt 2): drei Farben je Himmel (Boden, Horizont,
      Zenit) aus den Weltwerten, im Shader der Stein-Materialien (mindestens `metalDark`, `stone`, Stein des
      Blockers): ein Verlauf nach der Höhe der Flächennormale für den matten Anteil und nach der Spiegelrichtung für
      den Glanz, mit der Formel des heutigen Raums (`buildEnvironment`). Die Uniforms kommen aus den Weltwerten
      (Nachtrag der Vorarbeit; das Objekt `{ value }` selbst einsetzen): `uWeltBoden`, `uWeltHorizont`, `uWeltZenit`
      sind Licht, das **zum heutigen Raum dazukommt**, mal `uWeltAnteil`; Anteil 0 heisst: der heutige Raum, also
      keine Änderung. Startwerte W34, **zuerst am Vulkan zeigen**, dann Meer und Wüste. Die Werte blenden mit dem
      Brett über; die Bretter bleiben unberührt. Der Rahmen des Spiegels bleibt schwarz.
- [ ] **Pfeil am Kombinator** (`pfeil`, elemente E9): Pfeilspitze auf dem Teller in Austrittsrichtung (W39), aus
      `prismMarkGeometries`, dreht mit; kommt Licht an, nimmt sie die Mischfarbe an. Auf dem festen Sockel kleiner und
      näher wie die Pfeile des festen Prismas (`PRISM_MARKS`).
- [ ] **Schauglas** (`schauglas`, elemente E10): farbige Scheibe am hinteren Ende der Lampe (W40). Kein Leuchtring
      um den Hals.
- [ ] **Variante Laterne** (`laterne`, elemente E7): Filter als stehende sechseckige Glassäule mit Fussring und
      kleiner Kappe (W35), steht still, glüht mit Licht von innen, Glas wie das neue Prisma in der Durchlassfarbe.
      Der Farbring am Boden wird ein geschlossenes Sechseckband.
- [ ] **Variante Kugel** (`kugel`, elemente E9): glatte Kugel (W36) mit dem Glas des neuen Prismas, Kantenlinien
      weg, Ringe dicker (W37), Düse als Fernrohr (W38). Die Ringe werfen weiter keinen Schatten.
- [ ] **Variante Sternblitz** (`?glitzern=stern`, elemente E4): kleiner Blitz an einer Kronenfacette (W41).
      Dauerhafter Schmuck: steht **nicht** in der Weckliste und muss mit 30 Bildern je Sekunde ruhig wirken.

**Nur auf Zuruf** (nicht bauen, bis der Nutzer die erste Stufe des Kristalls gesehen hat): zweite Stufe des Kristalls
mit eigener Umgebung (W42). Die Umgebung entstünde in `aufbau` vor `vorwaermElemente` und hinge ab Erzeugung am
Material; `buildEnvironment` bräuchte dafür Parameter für die Lichtflächen.

## Wertetabelle

Regel (spec.md): Nennt das Konzept einen Wert, gilt er. Verweist es auf einen Befund, gilt dessen «besserer Vorschlag
des Prüfers» (bV), sonst der Vorschlag des Gutachters (V). Die Zeitleisten gelten vor allen Einzelwerten. Hat ein
Befund keinen bV, gelten V und die Korrekturen aus «Machbarkeit» (M). Längen in Welteinheiten.

| Nr | Was | Wert | Quelle |
|---|---|---|---|
| W1 | dunkles Metall | Farbe 0x4a4e5a, Metallwert 0,35, Rauheit 0,5 | spec.md, P1a |
| W2 | Stein (fester Sockel) | Farbe 0x3a3d47, Rauheit 0,6 | spec.md, P1a |
| W3 | Stein des Blockers | Farbe 0x4b4f5a, Rauheit 0,75, flache Facetten wie heute | spec.md, P1a; elemente E8, bV |
| W4 | Blocker, Kappe und Band | satiniertes Silber; keine Kannelierung | elemente E8, bV |
| W5 | Kopfschiene | T-Profil 0,07 breit, 0,02 hoch, über die ganze Breite des Spiegels (0,92) | elemente E3, bV |
| W6 | Streifen in der Schiene | 0,03 breit; Farbe (0,66 / 0,70 / 0,80) mal 0,85 wie der Strichring; nicht in der Bodenspiegelung; nur auf drehbaren | elemente E3, bV; «nur drehbar»: spec.md, P1a |
| W7 | Knäufe | Kugel, Radius 0,04, an beiden Enden | elemente E3, bV |
| W8 | 45°-Marken, Kiellinie, Punkte | entfallen | elemente E3, bV |
| W9 | Deckel des Prismas | obere Platte weg, untere bleibt hell | elemente E6, bV, Schritt 1 |
| W10 | Linse der Lampe | Strahlfarbe mal 4; helle Farben (Weiss, Gelb, Grün, Cyan) um bis zu 45 Prozent gedämpft wie beim Kombinator; die weisse Lampe wie heute | elemente U-U1 (spec.md, P1a verweist darauf) |
| W11 | Kern der Linse | weisse Scheibe, Radius 0,04, Helligkeit 5,5 | elemente U-U1 |
| W12 | Weissanteil der Linse | höchstens 8 bis 12 Prozent | spec.md, Leitplanken |
| W13 | Kristall, Form | achtzählig; Tafel 55 Prozent des Radius; höhere Krone (Mass: offene Frage 6) | elemente E4, bV, Stufe 1 |
| W14 | Kristall, Material | kein Weissanteil; Schillern 0; Spiegelung der Umgebung 0,8; Deckkraft 0,92; Körperfarbe auf 60 Prozent; Eigenleuchten 0,25 | elemente E4, bV, Stufe 1 |
| W15 | Federung beim Treffer | Grösse 1,0 auf 1,14 und zurück in 280 ms | spec.md, Zeitleiste der Drehung |
| W16 | Sockelring beim Treffer | Halbmesser 0,3 auf 0,75 in 400 ms, verblassend | spec.md, Zeitleiste der Drehung |
| W17 | Sperrzeit | je Kristall höchstens ein Einschlag in 400 ms; **hält B als Auslöser** (Ticket 03, 3.8), nicht `u.stoss` | spec.md, Rangordnung der Effekte |
| W18 | Antwort im Lösungsmoment | Stauchen 60 ms (Höhe 85, Breite 110 Prozent), Strecken 90 ms (Höhe 135 Prozent), Ausfedern 250 ms | Zeiten: spec.md, Zeitleiste des Lösungsmoments; Ausschläge: animation B2, V (bV: «wie vorgeschlagen») |
| W19 | Kern des Kombinators | Radius 0,10; in der Mischfarbe; Helligkeit höchstens 0,9 | licht L6, bV |
| W20 | Fächer im Prisma | Keil auf Strahlhöhe von der Glasmitte zur Austrittsfläche, füllt die 90 Grad zwischen rotem und blauem Austritt; rund zwölf Dreiecke; mit Licht 0,9, in Ruhe 0,08 | licht U-E3; Ruhe: elemente E6, V |
| W21 | Linse in der Spiegelung | Faktor 0,3 wie die Kristalle (`REFLECT_GLOW_DIM`) | licht L10, bV und Gegenprüfung |
| W22 | Glaskanten | `LAYER_NO_REFLECT` | licht L10, bV |
| W23 | Farbbögen beim Schweben | 30 Prozent heller bei `u.zeigt` = 1 | steuerung E7, bV |
| W24 | Fase an Teller und Sockel | 0,03 breit (Mindestmass), 45 Grad, oben; im vorhandenen Silber, satiniert mit Rauheit 0,4, klar dunkler als der Strichring | spec.md, P1b; elemente E5, bV |
| W25 | Höhen | Drehteller 0,06, fester Sockel 0,07, unverändert | elemente E5, bV; spec.md, «Was fest bleibt» |
| W26 | Form des festen Sockels | flacher Pyramidenstumpf, unten 0,66, oben 0,60 (offene Frage 1) | elemente E5, bV |
| W27 | Rahmen des Spiegels | schwarz, ein Netz, Fase aussen so breit wie W24, in satiniertem Silber | elemente E2, bV |
| W28 | Tönung des Glases | höchstens 20 Prozent Zenitfarbe der Welt | spec.md, P1b |
| W29 | gleitende Streifen | dieselbe Textur, waagrecht verschoben um das 0,35-Fache des Skalarprodukts aus Blickrichtung und Spiegelachse; kurze Spitze 0,6 | elemente E2, bV |
| W30 | Obergrenze am Glas | gespiegelte Helligkeit unter 0,45 (bei der heutigen Stärke 1,7), sonst blüht das Glas | elemente E2, M |
| W31 | Prisma, Form | gleichseitiges Dreieck Radius 0,33, Höhe 0,5, Fase 0,035 bis 0,04 | elemente E6, V; Fase: M |
| W32 | Prisma, Glas | Körperfarbe (0,92 / 0,96 / 1,0); Deckkraft nach Blickwinkel 0,12 in der Mitte bis 0,9 am Rand; Spiegelung addiert | elemente E6, V und M |
| W33 | Prisma, Fassung | unten, Silber, hell: Dreieck Radius 0,35, Höhe 0,02, drei Krallen 0,05 hoch | elemente E6, V; Silber: bV |
| W34 | Licht der Welt (Startwerte, am Bild abzustimmen; je Rot / Grün / Blau) | Meer: Boden 0,55 / 0,42 / 0,28, Horizont 0,75 / 0,45 / 0,35, Zenit 0,35 / 0,45 / 0,65. Wüste: Boden 0,60 / 0,40 / 0,20, Horizont 0,80 / 0,60 / 0,35, Zenit 0,45 / 0,55 / 0,75. Bergwald: Boden 0,03 / 0,08 / 0,09, Zenit 0,10 / 0,16 / 0,28. Vulkan: Boden 0,50 / 0,14 / 0,02. All: der heutige Raum mit Boden 0,01. **Lücken:** Fehlt eine einzelne Farbe, ist sie Schwarz (aus dieser Richtung kommt nichts dazu); fehlt ein Himmel ganz (Dorf, Eishöhle), gilt Anteil 0. Sonst Anteil 1 | elemente E1, V (bV nennt keine Zahlen); Lücken: Entscheid der Leitung vom 22.12.2026, siehe Comments |
| W35 | Laterne | Säule sechseckig, Radius 0,17, von Höhe 0,10 bis 0,74; Kappe Radius höchstens 0,06 mit Spitze; Fussring; Kappe und Ring in Silber; Eigenleuchten wie heute (0,18 bis 0,30); Farbring als Sechseckband, 0,02 breit | elemente E7, V; Kappe, Band, Silber: M |
| W36 | Kugel | Radius 0,2, 32 mal 20 Segmente | elemente E9, V |
| W37 | Kardanringe | Rohrstärke 0,02, Silber | elemente E9, M |
| W38 | Düse | Fernrohr 0,2 lang, Silber, heller Linsenrand | elemente E9, V; Silber: M |
| W39 | Pfeil am Kombinator | Form der Prismenpfeile, bei Radius 0,3; weiss, mit Licht in der Mischfarbe unter der Bloom-Schwelle | elemente E9, V und bV |
| W40 | Schauglas | Scheibe, Radius 0,06, in der Lampenfarbe (Helligkeit: offene Frage 6) | elemente E10, V und bV |
| W41 | Sternblitz in Ruhe | alle 2,5 bis 4 s, Dauer 0,25 s, Grösse 0,12, unter der Bloom-Schwelle | elemente E4, V (bV: «bleibt») |
| W42 | Kristall, zweite Stufe (nur auf Zuruf) | ein Durchgang: Körperfarbe mal (0,3 plus 0,9 mal Abfrage eines scharfen Würfelbilds von 32 Pixeln in Spiegelrichtung); drei schmale Lichtleisten, je etwa 8 Grad breit, Helligkeit 4 bis 6, eine warm, zwei kühl; Farbzerlegung nur beim weissen, höchstens 15 Prozent; sechzehnzählige Krone nur am Desktop | elemente E4, bV, Stufe 2; licht L5, bV |
| W43 | Mindestgrösse | was der Spieler lesen muss, mindestens 0,05; jedes tragende Teil mindestens 0,03; Feineres auf dem Handy weglassen statt verkleinern | spec.md, Leitplanken; elemente U-U3 |
| W44 | Netze je Element | nie mehr als heute; drehbarer Spiegel höchstens 8 | technik.md, P1 |

**Widersprüche der Quellen, entschieden nach der Regel:**
- Linse (W10, W11): licht L8 (bV) nennt «mal 2,6» und einen Punkt «mal 6». spec.md, P1a verweist auf elemente U-U1: Es
  gilt U-U1, der Weissanteil aus den Leitplanken. Mündungsschein und Atmen aus L8 stehen nicht im Konzept: nicht bauen.
- Glas (W28): elemente E2 (bV) nennt 30 Prozent Horizontfarbe. spec.md nennt einen Wert: Er gilt.
- Fächer (W20): elemente E6 (V) nennt mit Licht 1,1. spec.md, P2b verweist auf licht U-E3, und nur der Ringblitz darf
  über die Bloom-Schwelle: Es gilt 0,9.
- Licht der Welt (W34): licht L7 nennt andere Zahlen (Tag unten 0,30 / 0,22 / 0,14, Vulkan unten 0,50 / 0,12 / 0,02).
  L7 ist aus der Befundliste genommen (art-director.md, P1), elemente ist die Hauptquelle: Es gilt E1.
- Kardanringe (W37): V nennt 0,016, die Machbarkeit «0,02 wäre sicherer»: Es gilt der sichere Wert (W43).
- Kristall: Das Konzept stuft, das Gutachten Licht (L5) geht direkt zur eigenen Umgebung. spec.md, P1b: nur, wenn die
  erste Stufe nicht reicht.

**Netze heute** (flaches Brett, ohne die Zutaten von `makeInteractive`; am Code gezählt, bitte nachmessen): Lampe 11,
Spiegel drehbar 17 und fest 10, Kristall 9, Prisma drehbar 12 und fest 13, Filter 7, Kombinator drehbar 11 und fest 12,
Blocker 3. Jedes feste Netz zählt beim Schweben als Überzug und im All in der Spiegelung noch einmal.

## Bedingungen gegen Hänger (technik.md, P1, muss)

In r147 wird ein Programm gelöscht, sobald kein Material es mehr hält. `disposeTree` gibt bei jedem Levelwechsel alle
elementeigenen Materialien frei; am Leben halten die Programme nur die unsichtbaren Vorwärm-Elemente. Darum:

1. **Keine neu übersetzten Shader im Spiel.** Kein neues THREE-Licht, kein Tausch von `scene.environment`. Keine
   Animation schaltet `clearcoat`, `iridescence`, `transmission` oder `alphaTest` über null, keine wechselt `map`,
   `envMap`, `side` oder `flatShading`. Jede Variante entsteht beim Laden mit endgültigen Parametern.
2. **Ein Shader-Text.** Das `onBeforeCompile` hat für alle Stein-Materialien denselben Text, ebenso für alle Gläser;
   Unterschiede laufen über Uniforms (Weltwerte). Sonst entstehen mehr Programme.
3. **`vorwaermElemente` deckt jede Variante ab, nicht nur jede Art:** fest und drehbar je Spiegel, Prisma und
   Kombinator (auch wenn kein Level eines zeigt), und jede Form, deren Schalter an ist. Neue Flächen (Kern der Linse,
   Fächer, Pfeil, Schauglas, Sternblitz, ein eigener Sockelring) hängen unsichtbar an den Vorwärm-Elementen, mit
   endgültigen Parametern. Prüfung: Die Zahl der Programme (`renderer.info.programs.length`) ändert sich bei einem
   Levelwechsel innerhalb einer Welt nicht, je Variante einmal gezeigt.
4. **Geometrien teilen.** Je Elementart einmal bauen und in `SHARED_GEOMETRIES` eintragen (Vorbild `fixedBase`,
   `prismMarkGeometries`, `targetArcGeometry`); geteilte Materialien in `MAT` oder `SHARED_MATERIALS`. Was dort fehlt,
   gibt `disposeTree` beim ersten Levelwechsel frei. Starre Teile gleichen Materials zu einem Netz zusammenfügen
   (`mergeGeometries` verlangt indizierte Geometrien; `ExtrudeGeometry` ist nicht indiziert).
5. **Obergrenze der Netze:** W44. Was dazukommt, wird durch Zusammenfügen eingespart.
6. **Kein zusätzlicher Durchgang je Bild**, keine echte Transmission. Was dreht oder schwebt, wirft keinen Schatten
   (die Schattenkarte entsteht nur bei Änderungen).
7. **Ruhe (ADR 0009):** Kurze Antworten (`u.stoss`) stehen in der Weckliste, dauerhafter Schmuck (Sternblitz,
   gleitende Streifen) nicht.
8. **Messung vorher und nachher**, je Stufe, ohne und mit Schalter: Netze je Elementart und Zeichenaufrufe in einem
   ruhenden Level je Welt (Zahlen, keine Zeiten: Das misst der Umsetzer). «Level: Rest aufbauen» aus dem Protokoll der
   Arbeit und die Startzeit misst der Reviewer.

## Was fest bleibt

Wörtlich aus spec.md, soweit es die Steine betrifft: «Regel „rund und weiss dreht, eckig und rot steht fest“, Farbring
der Kristalle, Rezept-Schild, Bloom. Dazu ausdrücklich: schwarzer Rahmen und silbriges Glas des Spiegels (20.10.), rote
Linie der festen Sockel in Lage, Breite und Farbe (07.10.), Höhen der Sockel». Dazu:

- Keine Eckakzente am festen Sockel (07.10.), keine Nut, keine Bolzen. Der Spiegel ist auf dem Handy mindestens so
  hell wie heute (08.10.). Beides nutzer.md, P1.
- Pfeile und Eingangsstrich des Prismas (PLAN 1.3), Dreiecksform des Prismas, Silhouette der Lampe mit Kühlrippen,
  kardanische Fassung des Kombinators, sechseckige, sich verjüngende Säule des Blockers.
- Die satten Spielfarben (`COLOR_RGB`, Wunsch vom 10.11.). Zielfarben bleiben auf einen Blick lesbar (PLAN 1.5).
- **Würfel-Level** «laufen unverändert weiter und werden nicht veredelt» (spec.md): Die Zweige `inCube()` bauen die
  heutige Form (Ring, Rahmen, schwebende Steine), `placeInCube`, `makeCubeRing` und `makeCubeFrame` bleiben.
- **Weniger Bewegung:** «Mit der Systemeinstellung entfallen Feder, Rütteln, Stauchen, Lichtstoss und Funken» (spec.md).
- **Im Dorf leiser:** «Unter der Führung keine Funken und kein Ring am Kristall» (spec.md). Das Funkeln je Schritt hat
  der Nutzer am 14.11.2026 entfernt: Nichts an den Steinen blitzt von selbst, ausser hinter `?glitzern`.

## Tests (gezielt, Regel «Gezielt prüfen» in `CLAUDE.md`)

Alle über `tools/leise.sh`, aus der Arbeitskopie. `PRISMA_GPU=Intel` beim Aufruf setzen (die Arbeitskopie hat keine
`.claude/settings.local.json`). **Keine Referenzbilder schreiben, nie `--write`, nichts unter `tests/bildvergleich/`.**

Der Umsetzer, als leichte Läufe:
- `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 600 node tests/alle.mjs logic testschnittstelle typecheck`
- Bildvergleich **ohne Schalter muss grün bleiben** (Alt ist Standard):
  `PRISMA_GPU=Intel LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 1800 node
  tests/bildvergleich.mjs --gpu --sprache de --nur dorf,welt-1-2,welt-3-4,welt-5-6 --groesse desktop,poco`.
  Nur Deutsch. «poco» deckt nur `dorf` und `welt-1-2`. Ein einzelnes rotes Dorf-Bild einmal wiederholen (`--jobs 1`,
  ohne `LEISE_ART`), bevor es als Fehler zählt.
- Bildvergleich **mit Schaltern: rot ist gewollt.** Bild, Referenz und Differenzbild unter
  `tests/output/bildvergleich-gpu/` sind dann Vorher-Nachher-Belege. Der Schalter kommt über
  `PRISMA_SCHALTER='steine=1a'` vor dem Aufruf (Nachtrag der Vorarbeit).
- Leichte Proben über `screenshot.mjs`, je einmal ohne und einmal mit `QUERY='steine=1a'` (später die weiteren
  Schalter): `interaction` und `wackeln` (auch als Handy), Aufrufe im Kopf von `tests/interaction-probe.js` und
  `tests/wackel-probe.js`. `cube-click` (Kopf von `tests/cube-click-probe.js`): Das Level «Zahnbürste» liegt im
  Vorrat und muss vorher zurückgeholt und danach wieder abgelegt werden (`tools/vorrat.mjs`); diese Änderung an den
  Leveldaten nie committen.
- `tests/spiegel-probe.mjs bilder` für die Welten im All (Aufruf: README, Abschnitt Tests), sobald `spiegelung` steht.
- Zahlen aus Bedingung 8 (Netze, Zeichenaufrufe, Programme), etwa über ein kleines Skript an `screenshot.mjs`.

Nur der Reviewer:
- Derselbe Bildvergleich in SwiftShader (ohne `--gpu`), ohne Schalter: grün.
- Allein, ohne `LEISE_ART`: `tests/start-probe.mjs` (Umgebung und Programme beim Start), `tests/brett-probe.mjs --nur
  mechanik` (Lücken beim Aufbau, «Level: Rest aufbauen»), `tests/ruhetakt-probe.mjs` (Funkeln zählt als Ruhe), je ohne
  und mit den Schaltern der Stufe. Eine einzelne Lücke über 100 ms kommt schon auf der Basis vor: wiederholen bzw. mit
  der Basis vergleichen (`CLAUDE.md`).

## Arbeitsweise

- Eigene Arbeitskopie, abgezweigt von `feature/aussehen`, **nachdem die Vorarbeit dort liegt**:
  `git worktree add ../prisma.worktrees/steine -b feature/aussehen-steine feature/aussehen`, dort `npm ci`.
- Commits im Branch sind erlaubt (je Abschnitt mindestens einer). Kein Merge, kein Push, kein Rebase auf andere Aufträge.
- Namen deutsch und nach dem Glossar (`CONTEXT.md`), Kommentare knapp im Stil der Datei. `README.md`, `CONTEXT.md`,
  `PLAN.md` und ADRs führt nach, wer zusammenführt; der Bericht nennt, was dort falsch würde (etwa `CONTEXT.md`:
  Drehteller und Sockel «sehen überall gleich aus», mit `welt` ändert sich ihr Licht).
- `bilder/` gehört dem Nutzer. `appVersion` setzt, wer den Stand für das Poco baut.

## Lieferung für die Vorschau

Der Nutzer entscheidet an einer Vorher-Nachher-Seite und nimmt am Poco ab; die Seite baut, wer zusammenführt. Der
Umsetzer liefert das Material, je Abschnitt, aus **einem** Stand: «vorher» ohne Schalter, «nachher» mit.

Die Werkzeuge liegen nur im Projektordner (`.scratch/aussehen/uebergabe/werkzeug/`, nicht in Git) und nehmen die
Arbeitskopie über `WT`. Aufruf aus dem Projektordner, als leichte Läufe, höchstens zwei Filme gleichzeitig:

```
WT=C:/workspace/custom/prisma.worktrees/steine ZIEL=steine/vorher LEISE_ART=leicht sh tools/leise.sh \
  timeout -k 30 1800 node .scratch/aussehen/uebergabe/werkzeug/nah.mjs
```

«Nachher» nimmt derselbe Aufruf mit `PRISMA_SCHALTER='steine=1a'` davor auf (die Werkzeuge laden
`tools/spielserver.mjs` aus der Arbeitskopie). **Die bestehenden Dateien unter `uebergabe/werkzeug/` ändert kein
Auftrag:** Sie liegen ausserhalb von Git, nur im Projektordner, und alle vier Aufträge nutzen sie gleichzeitig.
Braucht A eine Szene, die sie nicht hergeben, entsteht eine **neue** Datei mit dem Namen des Auftrags vorn (etwa
`steine-kristalle.mjs`), die `spiel.mjs` importiert.

- **Nahaufnahmen** (`nah.mjs`, alle sechs Welten, Pixeldichte 2): je Elementart ein Ausschnitt, dazu «ganz», «nah»
  und «gelöst». Ordner `steine/vorher`, `steine/1a`, `steine/2b`, `steine/1b`, und je einer für `laterne`, `kugel`
  und `glitzern`.
- **Filme** (`film.mjs <drehbuch> [desktop|hoch|quer]`), je vorher und nachher: Stufe 1 `uebung-1 hoch` (Spiegel von
  oben im Dorf), `welt-2 hoch` und `welt-3 hoch` (Sand), `welt-6 hoch` (All, Blocker). Zusatz, wenn B steht:
  `welt-4` (Kombinator, Prisma). Stufe 2 dazu `bedienung` (Drehen: gleitende Streifen) und `welt-4 hoch` (Vulkan).
  Standbilder für das Handy aus den Filmen mit `blatt.mjs`.
- **Was die Werkzeuge nicht zeigen** und der Umsetzer eigens aufnimmt (über `screenshot.mjs` mit `QUERY` und
  `__prismaDebug.zeige`): die Steine im Dorf, Blocker und Filter auf einem hellen Brett, ein festes Prisma und ein
  fester Kombinator, alle sieben Kristallfarben wartend, getroffen und mit falschem Licht. Was kein Level hergibt,
  nennt der Bericht.
- **Bericht** je Abschnitt: Pfade der Bilder und Filme, die Tabelle aus Bedingung 8, je Punkt gebaut oder abgewichen
  und warum, jeder Wert, der am Bild anders gesetzt wurde als in der Tabelle.

## Beobachtungsfragen für das Handy (Poco F4 GT)

Jede Frage mit Ja oder Nein, je einmal ohne und mit Schalter ansehen. In Klammern die erhoffte Antwort.

**Stufe 1 (`?steine=1a`)**
1. Dorf, Übung 1, hochkant: Erkennst du die beiden drehbaren Spiegel sofort als helle Balken mit zwei Punkten? (Ja)
2. Siehst du bei jedem Spiegel, wie er steht, ohne ihn zu drehen? (Ja)
3. Trennst du feste und drehbare Spiegel auf einen Blick? (Ja)
4. Dorf und Sterne: Wirken Teller und Sockel als graue Flecken auf dem dunklen Brett? (Nein)
5. Meer und Wüste: Haben Teller, Sockel und Lampe eine erkennbare Oberseite statt reinem Schwarz? (Ja)
6. Sind der weisse Strichring und die rote Linie so klar wie vorher? (Ja)
7. Sieht das Prisma noch aus wie ein Zelt mit dunklem Dach? (Nein)
8. Erkennst du die Farbe jeder Lampe an ihrer Linse? (Ja) Wirkt eine Linse weiss oder orange statt farbig? (Nein)
9. Sterne: Siehst du den Blocker, bevor ein Strahl an ihm endet? (Ja)
10. Erkennst du jede Zielfarbe auf einen Blick, auch Rot, Blau und Weiss? (Ja) Ist ein Kristall zu dunkel? (Nein)

**Zusatz (`?steine=1a,2b`, zusammen mit den Schaltern von B)**
11. Kombinator: Siehst du in der Kugel die Mischfarbe statt eines weissen Flecks? (Ja)
12. Prisma: Siehst du im Glas, wie sich das Licht auffächert? (Ja) Wirkt der Fächer wie ein vierter Strahl? (Nein)
13. Planeten und Sterne: Steht unter der Lampe noch ein harter weisser Balken im Brett? (Nein)
14. Federt der Kristall sichtbar, wenn das Licht ankommt? (Ja) Stört das bei schnellem Drehen? (Nein)

**Stufe 2 (`?steine=1a,2b,1b`)**
15. Haben Teller und Sockel auf Sand und im All eine helle Kante? (Ja) Flimmert sie, wenn du das Brett drehst? (Nein)
16. Ist die Kante klar dunkler als der Strichring, bleibt der Ring also das Zeichen für «drehbar»? (Ja)
17. Liegt die rote Linie, wo sie immer lag? (Ja)
18. Gleiten die Streifen über das Glas, wenn du den Spiegel oder das Brett drehst? (Ja) Ist ein Spiegel dunkler als
    vorher? (Nein) Hebt er sich in der Wüste noch vom Sand ab? (Ja)
19. Liest sich das Prisma als klares Glas? (Ja) Siehst du die Strahlen im Glas noch? (Ja) Geht es auf Sand unter? (Nein)
20. Vulkan: Liegt ein warmer Schein von unten an den Steinen? (Ja) Wirken die Steine in einer Welt aufgehellt? (Nein)
21. Lampe von hinten: Erkennst du ihre Farbe am Schauglas? (Ja)
22. Variante `laterne`: Trennst du Filter und Kristall auf einen Blick? (Ja) Deckt die Kappe die Farbe zu? (Nein)
    Gefällt dir die Laterne besser als der schwebende Filter?
23. Variante `kugel`: Gefällt dir die glatte Kugel besser? Siehst du am Pfeil, wohin der Kombinator sendet? (Ja)
24. Variante `?glitzern=stern`: Lenkt der Sternblitz vom Rätsel ab oder liest er sich als «getroffen»? (Nein)
25. Stockt das Bild beim Levelwechsel oder beim ersten Level einer Welt? (Nein)

## Abnahme

- Ohne Schalter: Bildvergleich grün ohne neue Referenzen (GPU beim Umsetzer, SwiftShader beim Reviewer), die drei
  Node-Tests grün, die Proben `interaction`, `wackeln` und `cube-click` grün.
- Mit Schaltern: dieselben Proben grün, keine Konsolenfehler, keine Warnung «sceneLoop: Weckstelle fehlt».
- Bedingungen 1 bis 8 erfüllt und belegt: Zahl der Programme stabil, kein Element mit mehr Netzen als heute,
  drehbarer Spiegel nach W44, Zeichenaufrufe je Level nicht höher als vorher.
- Reviewer: Startzeit, Lücken beim Aufbau und Ruhe-Bildrate nicht schlechter als auf der Basis.
- `git diff --stat feature/aussehen` zeigt nur die sechs Dateien aus «Was A besitzt» (dazu dieses Ticket).
- «Was fest bleibt» hält: rote Linie in Lage, Breite und Farbe, Höhen der Sockel, schwarzer Rahmen, Spiegel nicht
  dunkler, Würfel-Level in der heutigen Form.
- Je Abschnitt liegt die Lieferung für die Vorschau samt Bericht vor.
- Fable prüft als Vorfilter gegen Leitbild und Prüffragen. **Die Abnahme macht der Nutzer** an der Vorschau und am
  Poco, je Element einzeln; was er nicht wählt, fällt beim Aufräumen aus dem Code.

## Offene Fragen

Was die Quellen nicht hergeben. Der Umsetzer baut nach der Empfehlung, erfindet keine weiteren Werte und nennt jede
dieser Stellen im Bericht.

1. **Fase gegen rote Linie und Strichring.** Die rote Linie liegt heute bei 0,602 bis 0,636 Kantenlänge
   (`FIXED_EDGE`), also ausserhalb einer Deckfläche von 0,60 (W26), und der Strichring liegt genau auf der Innenkante
   einer Fase am Tellerrand (Radius des Tellers minus 0,03). Linie, Ring und Höhen sind fest bzw. das Zeichen;
   W26 und W24 gehen so nicht zusammen. Empfehlung: Linie und Ring bleiben, die Fase wird aussen angesetzt (der Körper
   wird unten um die Fase breiter), W26 entfällt; an der Vorschau gegen heute zeigen. Entscheid des Nutzers.
2. **«Satiniertes Silber».** Die Quellen nennen nur die Rauheit (W24; für die Schiene 0,35 im Vorschlag zu E3), keinen
   Metallwert. `MAT.metalBright` hat Metallwert 1: Eine Fläche nach oben spiegelt dann den dunklen Zenit des Raums,
   darum ist der Deckel des Prismas heute dunkel (E6, Gegenprüfung). Schiene des festen Spiegels, Kappe des Blockers
   und Fasen könnten so dunkel statt hell ausfallen. Der Umsetzer zeigt sie zuerst aus Desktop- und Handy-Kamera und
   meldet das Ergebnis, bevor er einen matten Anteil festlegt; ob `welt` es löst, zeigt Stufe 2.
3. **Weltwerte: entschieden (22.12.2026).** (a) Der Nachtrag der Vorarbeit ersetzt die drei Farben durch
   `uWeltBoden`, `uWeltHorizont`, `uWeltZenit` (Licht, das dazukommt) und `uWeltAnteil` (0: der heutige Raum); A setzt
   nur Werte. (b) Lücken von W34: Regel in der Wertetabelle. (c) Zuordnung zu den Himmeln in `WELT_SAETZE`: Meer
   `beach`, Wüste `desert`, Bergwald `forest`, Vulkan `volcano`, All `milky` und `solar`, Dorf `village`, Eishöhle
   `icecave`.
4. **«Aufblühen des Kristalls»** (Umsetzungsschnitt) ist nirgends definiert. Die Zeitleiste kennt nur Stern (B),
   Federung und Sockelring. Das Licht der Antwort im Lösungsmoment bleibt `u.flash` mit den heutigen Werten (oben). Der Kernblitz (80 ms auf das 1,6-Fache, licht L3, V) steht nicht in der Zeitleiste; die
   Werte «getroffen» aus licht L5 (Eigenleuchten-Zuwachs 0,55, Kern-Zuwachs 4,5 bei Weiss und Gelb) nennt das
   Konzept nicht. Empfehlung: kein Kernblitz; die Werte aus L5 nur, wenn der getroffene Kristall der ersten Stufe an
   der Vorschau noch ein weisser Fleck ist.
5. **Sternblitz.** art-director.md nennt ihn «heutig»; im Code gibt es keinen. Er ist neu (W41) und liegt nah am
   Funkeln, das der Nutzer am 14.11.2026 entfernt hat. Darum hier nur als Variante. «Wandernde Facetten» gibt es erst
   mit der zweiten Stufe des Kristalls.
6. **Fehlende Masse:** Höhe der Krone (W13: «höher», ohne Zahl), Helligkeit des Schauglases (W40; 0,7 gilt im
   Vorschlag dem entfallenen Leuchtring), Breite der Krallen (W33), Spitze der Kappe (W35). Empfehlung: nach W43 und
   am Bild, Wert im Bericht.
7. **Werkzeuge und Schalter: entschieden.** `PRISMA_SCHALTER` kommt mit dem Nachtrag der Vorarbeit und wirkt im
   Bildvergleich, in den Proben und in den Aufnahmewerkzeugen; `QUERY` von `screenshot.mjs` bleibt daneben gültig.
8. **Signatur von `u.stoss`: entschieden**, siehe oben und `00-nahtstellen.md`.
9. **«Falsches Licht am Kristall bekommt ein Bild»** (spec.md, P2b): ohne Werte in den Quellen. **Besitzer ist A.**
   In Welle 1 bleibt der heutige Zustand (`TARGET_WRONG`), lesbar am neuen Stein; kein Einschlag bei falschem Licht
   (licht L3: nur beim echten Wechsel auf «getroffen»; B löst dort nichts aus), dazu eine Nahaufnahme für die
   Vorschau. Ob das als «Bild» genügt, entscheidet der Nutzer dort.
10. **Würfel-Level und geteilte Materialien.** Die Form bleibt, aber `MAT.metalDark` und `MAT.stone` gelten auch
    dort: Mit `masse` ändert sich im Würfel die Farbe. Eigene Materialien für den Würfel wären möglich (kein neues
    Programm); Empfehlung: nicht, solange `cube-click` grün ist.
11. **Zwei Varianten ausserhalb von A: nicht in Welle 1.** Acht statt sechs Striche am Strichring (elemente E3, bV)
    lägen in `eingabe.js` (C). Der weiche Bodenschatten nur auf den Sandbrettern (elemente E5, bV: Fläche 1,05 mal
    1,05, Deckkraft bis 0,45) bräuchte als ein Netz je Level eine Stelle in `feld.js` (D). Beide sind zurückgestellt,
    bis `masse` und `fase` auf Sand gezeigt sind; weder C noch D baut sie.
12. **Streifen der Kopfschiene und Helligkeitsleiter.** Der Streifen ist Eigenlicht «drehbar» wie der Strichring;
    ob er beim Schweben, Drücken und Einrasten mitgeht, sagt keine Quelle. Hier: Er bleibt in Ruhe-Helligkeit.
13. **`u.teller`: entschieden.** C bewegt `u.teller`, `u.pivot` und den Strichring gemeinsam; A hängt Teile nach
    der Regel im Abschnitt «Vertrag der Felder».

## Comments

- 22.12.2026 (Fable, Abgleich mit 03 bis 05; Übersicht `00-nahtstellen.md`): `u.stoss` hat die endgültige Signatur,
  die Sperrzeit W17 hält B, `u.flash` bleibt das Licht der Antwort und skaliert nach einem Stoss nicht mehr. Neu im
  Vertrag: `u.fall` (D schreibt, `updateTarget` addiert) und die Regel, was in `u.teller` und was in `u.pivot` hängt.
  Weltwerte heissen `uWeltBoden`, `uWeltHorizont`, `uWeltZenit`, `uWeltAnteil`; A setzt je Himmel nur seine Zeile.
  Schalter über `PRISMA_SCHALTER`, Sammelkürzel `neu`; die Werkzeuge unter `uebergabe/werkzeug/` ändert A nicht.
  Erledigt sind damit die offenen Fragen 3, 7, 8 und 13; 9 hat einen Besitzer, 11 steht «nicht in Welle 1».
- 22.12.2026 (Fable): Lücken in W34. Die Leitung gab vor: «Wo W34 Lücken hat, gilt Anteil 0.» Der Anteil ist eine
  Zahl je Himmel; wörtlich genommen blieben Bergwald und Vulkan (je eine oder zwei Farben fehlen) ganz ohne Wirkung,
  und das Konzept will das Licht der Welt zuerst am Vulkan zeigen. Darum hier: fehlende einzelne Farbe gleich Schwarz
  (wirkt wie Anteil 0 für diese Richtung), fehlender Himmel gleich Anteil 0.
- 22.12.2026 (Fable): Die Zuordnung der P2-Teile zu Stufe 1 ist meine Auslegung: B und D brauchen `u.stoss`, den Kern
  und den Fächer als Gegenstück, und P1b kommt in der Welle zuletzt.
- 22.12.2026 (Fable): Der Umsetzungsschnitt sagt für den Bildvergleich «rot ist gewollt». Mit der Regel «Alt bleibt
  Standard» gilt das nur mit Schaltern; ohne Schalter muss er grün bleiben. Das ist hier so festgehalten.
- 22.12.2026 (Fable): Beim Schreiben lag die Vorarbeit uncommittet im Projektordner (in Arbeit). Daraus stammen die
  Namen `stelleAufSockel`, `WELT_SAETZE`, `weltSatz` und `weltwerte`; ändert die Vorarbeit sie noch, gilt ihr Stand.
- 22.12.2026 (Fable): Der Umsetzungsschnitt geht noch vom Einzug der Kantenglättung aus; sie ist verworfen (Entscheid
  des Nutzers vom 21.12.2026). Folge für die Fasen: siehe Stufe 2.
