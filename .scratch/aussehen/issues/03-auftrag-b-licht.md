# 03: Auftrag B «Licht» (Farbe auf Sand, Komet, Blitze, Puls und Einatmen, Abfliessen)

**Spec:** ../spec.md (Pakete P2a und P2b, aus P4b der Shader-Teil; beide Zeitleisten) · Umsetzungsschnitt:
../kritik/technik.md (ganz unten, «AUFTRAG B») · Hauptquelle der Werte: ../gutachten/licht.md

**Status:** ready-for-agent

**Blocked by:** 01 mit dem Nachtrag vom 22.12.2026 (Stubs `atem`, `puls`, `ankunft`, `u.stoss`, `sprueh`,
`haptik`, Register der Weckstellen, `uWeltHell`, `src/strahlzeit.js`, `PRISMA_SCHALTER`)

**Nahtstellen zu A, C und D:** `00-nahtstellen.md` (gilt vor diesem Ticket, wo beide sich widersprechen)

## Worum es geht

Leitbild, Satz 1: **Licht hat Laufzeit.** Man sieht es von der Lampe zum Kristall reisen, einschlagen und wieder
abfliessen, und es behält auf Sand dieselbe satte Farbe wie vor dem Sternenhimmel. Heute bleicht Rot auf Sand zu Lachs
und Blau zu Lavendel aus, der Strahl schaltet sich ein, statt zu reisen, und altes Licht blendet aus wie eine Ebene.

Dieser Auftrag baut das in fünf Strängen, jeder hinter einem Schalter in der Adresse. **Alt bleibt Standard:** Ohne
Schalter sieht das Spiel aus wie heute, und der Bildvergleich bleibt grün. Entscheid des Nutzers vom 21.12.2026: Der
farbige Saum ist ein **Versuch neben** dem gewählten dunklen Saum; der dunkle bleibt Standard, bis er wählt.

Ein Umsetzer, in eigener Arbeitskopie (unten). Der Vorfilter ist Fable, die Abnahme macht der Nutzer an der Vorschau
und am Poco.

## Was B besitzt und was nicht

Zeilennummern sind die des Umsetzungsschnitts und nur ein Anhalt (die Vorarbeit verschiebt sie); es gelten die Namen
der Funktionen. Jede Stelle selbst lesen.

| Datei | Was B ändert |
|---|---|
| `src/seite/brett/strahlen.js` | ganz (Materialien, `BEAM`, `BEAM_EVEN`, `FLARE_STYLE`, `beamView`) |
| `src/strahlzeit.js` (aus dem Nachtrag der Vorarbeit, enthält schon die Rechnung des Stosses) | ganz: Zeitrechnung ohne THREE, dazu `tests/strahlzeit.test.mjs` (steht schon in `ALLE` von `tests/alle.mjs`; B ändert `alle.mjs` nicht). D importiert die vier Funktionen des Stosses: Namen und Bedeutung bleiben |
| `tests/logic.test.mjs` | nur der Test «Strahl: ankunft …» im Block «Schnittstellen für Welle 1»: Er zieht mit `frontAt` und `ankunftAt` nach `tests/strahlzeit.test.mjs` um |
| `src/seite/brett/feld.js` | nur `recomputeBeams` und `updateTargetGoals` (200–249), dazu die Importe, die sie brauchen; die Signaturen bleiben |
| `src/seite/aufloesung.js` | nur in `renderReflection` das Sichern, Setzen und Zurücksetzen der Uniforms des Strahls (173–175, 199) |
| `src/seite/brett/brett.js` | nur die Zeile `hell` je Himmel in `WELT_SAETZE` (wird `uWeltHell`; die Zeile der Farben gehört A, die Zeile `all` D) |
| `.scratch/aussehen/uebergabe/werkzeug/licht.mjs` (neu, nicht in Git, nur im Projektordner) | Vergleich für P2a und Film des Pulses. Die bestehenden Dateien dort ändert kein Auftrag; jede neue Datei trägt den Namen des Auftrags vorn |

**Nicht anfassen:** `elemente.js` (gehört A), `levelfluss.js` (D), `eingabe.js` und in `feld.js` alles ab `ROTATE`
(C), `szene.js`, `schleife.js`, `logik.js`, `konfiguration.ts`, `README.md`, `package.json` (`appVersion`), alles unter
`tests/bildvergleich/`, `tests/alle.mjs`, `tools/spielserver.mjs`, `src/seite/haptik.js`. B **ruft** nur `u.stoss`
(am Kristall, Stub in `elemente.js`), `sprueh(ort, richtung, farbe, anzahl, verzug)` (Export von `levelfluss.js`:
Weltposition, Einheitsvektor, Schlüssel von `COLOR_RGB`, Anzahl, Sekunden) und `haptik.treffer()` (Stub in
`haptik.js`); was sie zeigen, bauen A, D und C. In B's Branch tun alle drei nichts, das ist richtig so.

Überschneidungen beim Zusammenführen (Reihenfolge Vorarbeit, A, B, C, D): `renderReflection` (A dämpft dort Kristall
und Linsen in den Nachbarzeilen), `WELT_SAETZE` in `brett.js` (je Himmel setzt A die Zeile der Farben, B die Zeile
`hell`, D die Zeile `all`), die Importe von `feld.js` (Vereinigung aller Seiten). `ROTATE.beamDelay` gehört C: B
liest die Verzögerung nur als Argument `delay`.

## Schalter in der Adresse

Gelesen einmal beim Laden an einer Stelle oben in `strahlen.js` (Vorbild: `SPIEGEL_ALLE` in `konfiguration.ts:32`,
`?ruhetakt` in `leistung.js:538`, `?takt` in `leistung.js:419`); `feld.js` bekommt, was es braucht, als Export. Ein
unbekannter Wert gilt als «alt». Die Schalter überstehen `?alles=<grad>` und `?sprache=` (beide schreiben die Adresse
neu und behalten die übrigen Parameter). Muster und Namen aller Schalter von Welle 1: `00-nahtstellen.md`
(Ein-Aus-Schalter haben überall den Wert `neu`).

| Strang | Schalter | Wirkung | ohne Schalter |
|---|---|---|---|
| 1 | `?saum=farbig` | Stufe 2: schmaler farbiger Anteil im Saum | Stufe 1: dunkler Saum wie heute |
| 1 | `?saum=boden` | Stufe 3: Stufe 2, dazu getönter Bodenschein | |
| 2 | `?komet=neu` | Komet an der Wachstumsfront | weiche Front wie heute |
| 3 | `?blitze=neu` | Blitze mit 12 Prozent Weiss, Stern tritt zurück, Aufrufe von `u.stoss` und `sprueh` | Blitze wie heute, keine Aufrufe (ausser `haptik.treffer()`, das ohne Schalter neben dem Ton steht) |
| 4 | keiner | `atem` und `puls` wirken, sobald jemand sie ruft; den Schalter des Lösungsmoments besitzt D | niemand ruft sie |
| 5 | `?abfluss=neu` | altes Licht fliesst ab | Ausblenden in 0,22 s wie heute |
| alle | `?licht=neu` | Sammelschalter: alle Stränge von B an, Saum auf Stufe 3; ein einzelner Schalter geht vor (`?licht=neu&saum=farbig`) | |

## Stränge (feste Reihenfolge, jeder einzeln vorzeigbar, je Strang eigene Commits)

- [ ] **1. P2a Farbe auf Sand.** `beamShadeMaterial`: Der breite graue Saum bleibt, wie er ist. Dazu kommt unter dem
      Kern ein schmaler Anteil, der den Grund mit der Strahlfarbe multipliziert wie Licht durch farbiges Glas
      (Zielfaktor Quellfarbe statt «eins minus Quell-Alpha»; das Alpha des Bilds bleibt unangetastet, es markiert
      Himmel und gemalte Ebenen). Weiterhin ein Zeichenaufruf. Stufe 3: `floorGlowMaterial` auf hellen Brettern
      multiplizierend getönt, auf dunklen additiv wie heute. Ein Zeichenaufruf kann nur eines von beiden: Der Mischmodus
      wechselt mit der Welt, solange kein Strahl auf dem Brett liegt (GL-Zustand, kein neues Programm; `needsUpdate`
      nicht setzen). Die Stärke je Welt kommt aus `uWeltHell`: das Objekt `weltwerte.uWeltHell` aus `brett.js` selbst
      einsetzen, nicht kopieren (es blendet mit dem Brett über); B setzt dafür je Himmel die Zeile `hell` in
      `WELT_SAETZE` (Wert 1.4). Mit den farbigen Stufen wirken die Farben anders dick: `BEAM_EVEN` für diese Stufen neu
      abgleichen (Messweise im Kommentar dort: Breite quer zum Strahl, Perspektive herausgerechnet), der heutige Satz
      bleibt für Stufe 1. Lieferung: der Vergleich unten.
- [ ] **2. Komet.** Zuerst die Zeitrechnung (`frontAt`, `fadeAt`, `revealed`, `ankunft`) ohne Änderung des Verhaltens
      nach `src/strahlzeit.js` ziehen (das Modul und sein Test bestehen seit dem Nachtrag der Vorarbeit; der Test
      «Strahl: ankunft …» aus `tests/logic.test.mjs` zieht mit um).
      Dann im Fragmentprogramm des Strahls ein heller Kopf an der Front (`front` und `pathDist` stehen in
      `beamDistance` bereit): vorn ein kurzer Anstieg, dahinter ein Schweif, der exponentiell abklingt, damit sich die
      Köpfe aufeinanderfolgender Bilder überlappen (auch bei 30 Bildern je Sekunde). Nur an lebenden, wachsenden
      Abschnitten; übernommene Abschnitte (alte Geburt) und `instant` zeigen von selbst keinen. Das Tempo bleibt.
      Vorschlag ohne Quelle: in der Spiegelung aus, gebunden an `uCalm` wie die Energiepakete (im Bericht nennen).
- [ ] **3. Blitze und Ankunft am Kristall.** `FLARE_STYLE` und `tick`: Weissanteil aller Blitze senken; der Stern am
      Kristall blüht wie heute auf und tritt dann auf einen Dauerzustand zurück, in dem die Facetten sichtbar bleiben
      (zweite Zeichnung des Sterns ohne volle Mittelscheibe). Am Kombinator ein Blitz in der Mischfarbe statt einer je
      ankommender Farbe (`result.mixes` liegt in `beamView.update` vor), am Prisma ein kleinerer. Die Richtung der
      ankommenden Farbe trägt das Ereignis nicht (`src/logik.js:588`); sie lässt sich in `strahlen.js` aus dem
      Abschnitt lesen, der am Ort des Ereignisses endet. Geht das nicht sauber, die Eintrittsblitze weglassen und im
      Bericht nennen; `logik.js` bleibt unberührt. In `updateTargetGoals`, an der Stelle des Treffertons
      (`goal && !u.hitGoal`), der Einschlag als eigene kleine Funktion: `u.stoss(1)`, unter der Führung
      (`fuehrung.fuehrt(game.levelIndex)`) `u.stoss(1, { ring: false })`, und `sprueh` in Strahlrichtung, nach den
      Regeln der Tabelle. Signatur von `u.stoss` (abgeglichen, Ticket 02): `u.stoss(staerke = 1, { ring = true,
      antwort = false } = {})`; `antwort` ruft nur D. **Die Sperrzeit (3.8) hält allein B**, für den ganzen Einschlag
      (Stoss und Funken); `u.stoss` sperrt selbst nicht. Den Zustand dafür in `feld.js` halten, kein neues Feld in
      `userData` (der Vertrag steht in `elemente.js`). `sprueh` ruft B bei jedem Einschlag ohne eigene Prüfung: Ob
      Funken fliegen (Führung, «weniger Bewegung», lösende Drehung), entscheidet `sprueh` selbst (D). Keine neuen
      Töne. Dazu eine Zeile ausserhalb des Einschlags, ohne Schalter und ohne Sperrzeit, direkt neben `audio.hit`:
      `haptik.treffer()` (Modul von C, im Browser und bis C es füllt ohne Wirkung).
- [ ] **4. Puls und Einatmen (Shader-Teil; D verdrahtet).** Die Stubs füllen. `atem(k)`: eigenes Uniform, nicht
      `uIntensity` (das überschreibt `renderReflection` je Bild). `puls(start, tempo)`: **ein Uniform im Raum der
      Weglänge wie die Wachstumsfront**, in den Strahl-Materialien; so folgt der Ausgang des Kombinators der Weglänge
      der Logik ohne Sonderregel, und alle Lampen starten bei Weglänge 0 gemeinsam. Kein `#define`, kein zweites
      Programm. Hinter dem Paket steht der Strahl wieder auf 100 Prozent: `atem` dämpft nur vor der Pulsfront, ohne
      laufenden Puls überall. Die reinen Funktionen dazu stehen seit dem Nachtrag der Vorarbeit in `strahlzeit.js`,
      und D importiert sie: `stossTempo(laengsterWeg)` (längster Weg ist `beamView.maxEnd`), `stossLaenge(tempo)`,
      `stossAnkunft(weg, tempo)` (für `r.worldDist` der `u.arrivals`), `stossDauer(laengsterWeg, tempo)`. B rechnet
      im Shader mit denselben Funktionen und darf ihre Werte nach 4.3 und 4.7 nachziehen, nicht ihre Namen.
      **Vertrag von `puls` (abgeglichen mit D):** `tempo` > 0 startet, `tempo` ≤ 0 beendet sofort. Der Stoss
      **endet von selbst**, sobald das Paket den längsten Weg verlassen hat (`stossDauer`), und stellt dabei den
      Atem auf 1; D wartet auf nichts und ruft danach weder `atem` noch `puls` (nur beim Abbruch `puls(0, 0)` und
      `atem(1)`). Kein Rückgabewert. `puls` prüft «weniger Bewegung» nicht: D ruft es dann nicht. In
      `renderReflection` Puls und Einatmen sichern, neutral setzen (Puls aus, Atem 1), zurücksetzen.
- [ ] **5. Abfliessen (eigener, streichbarer Strang, zuletzt).** Umbau der Lebensdauer, nicht nur des Shaders. Erst
      beginnen, wenn 1 bis 4 geliefert und vom Vorfilter gesehen sind. Regeln unten. Eigene Commits am Ende des
      Branchs, damit der Strang ohne Rest zurückgenommen werden kann.

## Wertetabelle

Regel aus `spec.md`: Wo das Konzept einen Wert nennt, gilt dieser. Wo es nur auf einen Befund verweist, gilt dessen
«besserer Vorschlag des Prüfers» als Ganzes (kurz bV), sonst der Vorschlag des Gutachters. Die Zeitleisten gelten vor
allen Einzelwerten. Jede Zahl steht hier einmal. Was nicht in der Tabelle steht, bleibt wie im Code.

| Nr. | Grösse | Wert | Quelle |
|---|---|---|---|
| | **Strang 1** | | |
| 1.1 | breiter Saum, alle Stufen | grau, Stärke 0,4, Breite 0,13: unverändert (`BEAM.shade`, `shadeWidth`) | licht L1 bV; spec «Was fest bleibt» |
| 1.2 | schmaler Anteil, Breite der Glocke | 0,05 Einheiten, mit dem Breitenausgleich der Farbe wie der breite | licht L1 bV |
| 1.3 | schmaler Anteil, Stärke | 0,8 mal `uWeltHell` | licht L1 bV |
| 1.4 | helle Welten | Meer und Wüste: `uWeltHell` 1; alle anderen 0 | licht Urteil («helle Welten»); L1 bV |
| 1.5 | Tönung | Strahlfarbe auf feste Helligkeit 0,35 gebracht (Blau und Rot erreichen sie nur mit neutralem Anteil) | licht L1 bV und Machbarkeit |
| 1.6 | Gelb und Weiss | Tönung zu 40 Prozent neutral | licht L1 bV |
| 1.7 | Bodenschein auf hellen Brettern | multiplizierend getönt, Stärke 0,25, heutige Breite | licht L1 bV |
| 1.8 | Massstab | Der rote Strahl sieht über Sand aus wie heute über dem schwarzen Sockel | licht L1 Vorschlag |
| | **Strang 2** | | |
| 2.1 | Tempo der Front | 30 Einheiten je Sekunde: unverändert (`BEAM.revealSpeed`) | spec, Zeitleiste der Drehung |
| 2.2 | Anstieg vorn | 0,15 Einheiten | spec, Zeitleiste der Drehung |
| 2.3 | Schweif | 0,75 Einheiten, exponentiell | spec, Zeitleiste; Form: licht L3 bV |
| 2.4 | Hof am Kopf | mal 1,6 (gelesen als Breite, siehe Offene Fragen 4) | spec, Zeitleiste |
| 2.5 | Kern am Kopf | höchstens mal 1,4 | spec, Zeitleiste; Leitplanke «Farbe bleibt Farbe» |
| | **Strang 3** | | |
| 3.1 | Weissanteil aller Blitze | 12 Prozent (heute 35) | spec P2b; licht U-E2 |
| 3.2 | Stern am Kristall, Aufblühen | 170 ms, wie heute | spec, Zeitleiste; licht U-E2 |
| 3.3 | Stern am Kristall, Rücktritt | in 400 ms auf Grösse 0,5 und Helligkeit 1,4 (heute 0,95 und 3,2) | spec, Zeitleiste (Dauer); licht U-E2 (Ziel) |
| 3.4 | Zeichnung im Dauerzustand | nur die feinen Strahlen, Mitte höchstens 35 Prozent Deckung | licht U-E2 |
| 3.5 | Kombinator | ein Blitz in der Mischfarbe: Grösse 0,3, Helligkeit 1,4, höchstens 10 Prozent Weiss (heute je Farbe 0,45 und 2,2) | licht L6 bV |
| 3.6 | Kombinator, ankommende Farben | je ein reiner Blitz, Grösse 0,16, je 0,2 Einheiten zur Eintrittsseite | licht L6 bV |
| 3.7 | Prisma (`refract`) | Grösse 0,26, Helligkeit 1,6 (heute 0,42 und 2,4) | licht U-E3 |
| 3.8 | Einschlag, Auslöser | nur beim echten Wechsel auf «getroffen», je Kristall höchstens einmal in 400 ms | spec, Rangordnung; licht L3 bV |
| 3.9 | Funken | zehn, in Strahlrichtung (`sprueh`, `verzug` 0). Ab der lösenden Drehung fliegen keine mehr (auch nicht am letzten Kristall): Das setzt `sprueh` durch (Ticket 05), B ruft immer | spec, beide Zeitleisten |
| 3.10 | Federung und Sockelring | Werte in Ticket 02 (A, hinter `u.stoss`) | spec, Zeitleiste |
| | **Strang 4** | | |
| 4.1 | Einatmen, Strahlen | auf 70 Prozent, von T+0 bis T+250 (D fährt `atem` je Bild) | spec, Zeitleiste des Lösungsmoments |
| 4.2 | Start des Stosses | T+250, an allen Lampen | spec, Zeitleiste |
| 4.3 | Tempo | mindestens 40 Einheiten je Sekunde und so hoch, dass der längste Weg in höchstens 400 ms durchlaufen ist | spec, Zeitleiste |
| 4.4 | Hof im Paket | Stärke mal 1,8 | spec, Zeitleiste |
| 4.5 | Breite im Paket | mal 1,5 | spec, Zeitleiste |
| 4.6 | Kern im Paket | höchstens mal 1,3 | spec, Zeitleiste |
| 4.7 | Paketlänge | mindestens Tempo geteilt durch 30 (die 0,7 Einheiten des Prüfers greifen ab Tempo 40 nie) | licht L2 bV |
| 4.8 | hinter dem Paket | Strahlen wieder auf 100 Prozent | kritik/art-director P4 (muss) |
| | **Strang 5** | | |
| 5.1 | Beginn | Tod gleich jetzt plus `delay` (R+70, sobald C die Verzögerung gesetzt hat) | spec, Zeitleiste; technik P2 |
| 5.2 | Tempo des Endes | wie die Front; nie kleiner | licht U-E1 |
| 5.3 | Frist | Das alte Licht ist spätestens 300 ms nach Beginn fort: Bei längerem Restweg läuft das Ende schneller | art-director P3; animation B3 bV; spec «ohne Treffer bei R+520» |
| 5.4 | weiche Kante des Endes | 0,25 Einheiten | licht U-E1 |
| 5.5 | Nachglimmen des Hofs | 150 ms bei 30 Prozent | licht U-E1; art-director P3 |

### Widersprüche der Quellen und wie sie gelöst sind

- Einatmen: 250 ms auf 70 Prozent (spec, licht L2 bV) gegen 180 ms auf 80 Prozent (animation B2) gegen 100 ms auf 85
  Prozent (licht L2 Vorschlag). Es gilt die Zeitleiste.
- Tempo des Stosses: mindestens 40, längster Weg in 400 ms (spec) gegen 40 gedeckelt auf 0,6 s (animation B2 bV)
  gegen 16, höchstens 0,7 s (licht L2 Vorschlag). Es gilt die Zeitleiste.
- Richtung des Stosses: vorwärts ab den Lampen (spec, animation B2 bV) gegen rückwärts vom Kristall (animation B2
  Vorschlag). Vorwärts.
- Kern im Stoss: höchstens 1,3 (spec, licht L2 bV) gegen 2,2 (licht L2 Vorschlag). 1,3.
- Hof im Stoss: Stärke 1,8 und Breite 1,5 (spec, licht L2 bV) gegen Hof 1,6 (licht L2 Vorschlag). Zeitleiste.
- Nachleuchten hinter dem Stoss: 115 Prozent für 1,2 s (licht L2 Vorschlag) gegen 100 Prozent (art-director; licht
  L2 bV nennt keines). 100 Prozent.
- Bloom auf 85 Prozent, Kristalle auf 92 Prozent (animation B2): nicht B. Den Bloom fährt D, das Schrumpfen entfällt.
- Kombinator beim Stoss (technik: «offen»): erledigt durch das Uniform im Raum der Weglänge.
- Komet: Tempo 30 (spec, licht L3 bV) gegen 22 (licht L3 Vorschlag; animation B3 bV als Versuch) gegen Kurve 22 auf
  38 (animation B3 Vorschlag). 30.
- Kopf: Anstieg 0,15, Schweif 0,75, Kern höchstens 1,4 (spec) gegen Glocke 0,22 mit Kern 2,8 (licht L3 Vorschlag)
  gegen doppelte Helligkeit auf 0,3 Einheiten (animation B3 bV). Zeitleiste.
- Funken beim Einschlag: zehn (spec) gegen acht (animation B3 bV) gegen zwölf (animation B3 Vorschlag). Zehn.
- Abfliessen: höchstens 300 ms (art-director, animation B3 bV; die Zeitleiste rechnet damit: 70 + 300 + 150 = 520)
  gegen ohne Grenze, bis knapp eine Sekunde (licht U-E1). 300 ms.
- Töne am Strahl (Tick je Umlenkung, fallender Ton beim Lichtverlust, animation B3): entfallen (art-director «keine
  Ticks»; Führung ohne Tadel). B baut keinen Ton.
- Saum, Stärke: 0,8 (licht L1 bV) gegen Deckel 0,75 unter dem Kern wegen der Kreuzung (licht L1 Risiko). 0,8; die
  Kreuzung im Vergleich zeigt, ob es hält.
- Saum, breiter Anteil: grau (spec: drei Stufen) gegen «oder höchstens mit 0,4 getönt, beides zeigen» (licht L1 bV).
  Grau; eine vierte Stufe steht nicht im Konzept.
- Saum je Welt: nur Meer und Wüste (licht L1 bV) gegen dazu Dorf und Bergwald 0,5, Vulkan 0,4 (licht L1 Vorschlag,
  auf anderer Skala). Nur Meer und Wüste, siehe Offene Fragen 2.

## Vergleich für P2a (Format vom 10.11.2026)

Fundstellen des Vorbilds: `PLAN.md:218-227` (PLAN 1.5 mit dem Link der Vorschau), Commit 0f25004 («abgeglichen an
sieben parallelen Strahlen auf Milchstrasse, Strand und Dorf, Desktop und Handy»), Kommentar über `BEAM_EVEN` in
`strahlen.js`. **Das Skript von damals liegt nicht im Repo** (der Commit ändert nur `index.html`, `PLAN.md`, `sw.js`);
der Vergleich wird neu gebaut, in `licht.mjs`.

- **Aufbau:** ein Level nur für die Aufnahme, zur Laufzeit angehängt (`LEVELS.push(…)`, dann
  `__prismaDebug.zeige(index)`; beide sind über die Testschnittstelle erreichbar): sieben feste Lampen in einer Spalte,
  je Reihe eine Farbe (Rot, Grün, Gelb, Blau, Magenta, Cyan, Weiss), alle Strahlen parallel über das Brett. Ein
  zweites mit einer **Kreuzung Rot mal Grün**.
- **Himmel:** `?sky=beach`, `desert`, `village`, `milky` (Strand, Wüste, Dorf, Milchstrasse), dazu `nointro`, `noadapt`
  und `t=12` mit `__prismaDebug.settle`.
- **Grössen:** Desktop 1280 × 800 und Poco 393 × 873 mit Pixeldichte 2,75.
- **Bilder:** je Himmel und Grösse die drei Stufen nebeneinander, ganz und als Ausschnitt quer über die sieben
  Strahlen; die Kreuzung je Stufe auf Strand und Wüste. Dazu je Stufe ein Bild aus dem Spiel: ein Level am Strand mit
  Wasserrand im Bild (der Bodenschein darf dort nicht wie aufgemalt wirken) und eines in der Wüste.
- Dorf und Milchstrasse müssen in allen Stufen gleich aussehen wie heute (Wert 1.4): Das ist dort die Prüfung.

## Regeln fürs Abfliessen (Strang 5)

Aus technik P2 (muss). Der Befund stammt vom Prüfer ohne Gegenprüfung, darum streichbar.

1. **Ein Schnittort je Änderung:** die kleinste Weglänge der entfallenen Abschnitte, gerechnet wie `freshStart` in
   `beamView.update`. Alle Abschnitte, die in dieser Änderung sterben, teilen ihn (vierte Komponente von `aLife`).
2. **Tod gleich jetzt plus Verzögerung der Drehung** (`delay`): Neue Front und altes Ende starten am selben Ort zur
   selben Zeit, so wirkt es, als schwenke der Strahl um. `fadeAt` darf dabei nie über 1 liefern (Tod in der Zukunft).
3. **Kein Komet an sterbenden Abschnitten**, und sie wachsen nicht weiter: Ihre Front bleibt stehen wie heute, nur das
   Ende läuft. Sonst träfe umgelenktes Licht noch einen Kristall und löste Ton und Einschlag aus.
4. **Ein Kristall hält «getroffen», bis das Ende ihn erreicht.** `recomputeBeams` hält die Ankünfte der sterbenden
   Datensätze so lange; ebenso `u.events` von Prisma, Filter und Kombinator. `beamView.revealed` gilt für einen
   sterbenden Datensatz nicht mehr, sobald das Ende ihn passiert hat: So erlischt `activeColorOf` in `elemente.js`
   von selbst, ohne dass B die Datei anfasst. Ton und Einschlag gibt es nur für lebende Ankünfte.
5. Dem Ende folgen alle Stellen, die heute mit `BEAM.fadeOut` rechnen: das Verfallen (`expire`), das Aufräumen in
   `tick`, `settleAt` (Restweg durch Tempo plus Nachglimmen statt 0,22 s), die Blitze, der Staub (`_updateDust` kürzt
   heute nur vom Ende her), die Lichtflecken am Spiegel (heute nur für lebende Treffer).
6. `beamView.update(NO_LIGHT)` beim Levelwechsel und Neustart (`changeLevel` in `levelfluss.js`) bleibt beim heutigen
   Ausblenden in 0,22 s, auch mit Schalter (Offene Fragen 7). `instant` und `reset` bleiben, wie sie sind.

**Modul `src/strahlzeit.js`:** reine Funktionen ohne THREE, ohne Dokument, ohne `konfiguration.ts` (der Node-Test lädt
es direkt). Die Zeitwerte aus `BEAM` (Tempo, Ausblenden) ziehen dorthin um. Mindestens: Ort der Front, Ort des Endes,
Sichtbarkeit und Ausblenden eines Datensatzes zur Zeit t, Ankunftszeit, Schnittort, Zeit bis zur Ruhe, die Rechnung
des Stosses (Strang 4), die Sperrzeit des Einschlags. **Node-Test** mindestens: `revealed` gilt genau dann, wenn
`time >= ankunft`; mit Schaltern auf «alt» dieselben Zahlen wie die heutigen Formeln; das Ende überholt die Front nie
und ist nie langsamer; Frist 5.3 für kurze und lange Wege; Ausblenden bleibt in 0 … 1; schnelle Doppelklicks summieren
die Verzögerung nicht (Kommentar bei `freshStart`); Tempo und Länge des Stosses nach 4.3 und 4.7.

## Bedingungen

- **Kein zusätzlicher Durchgang je Bild.** Zeichenaufrufe je Level vorher und nachher nennen (`renderer.info`).
- **Keine neu übersetzten Shader im Spiel.** Es bleibt bei den drei Strahl-Materialien, die `vorwaermElemente`
  vorwärmt; Varianten über Uniforms oder einmal beim Laden gewählt, nie mitten im Spiel. Kein Tausch von `map` an
  einem laufenden Material: Die zweite Zeichnung des Sterns ist ein eigenes Sprite mit denselben Parametern (gleiches
  Programm) oder liegt in derselben Textur; neue Texturen beim Laden hochladen (`renderer.initTexture`).
- **Farbe bleibt Farbe.** Kern höchstens mal 1,4, Weissanteil in Blitzen höchstens 8 bis 12 Prozent. Prüfen an Rot
  und Blau: Sie kippen in der Tonwertabbildung zuerst ins Weisse (Vermerk bei `BEAM.coreWhite`).
- **Im Dorf leiser.** Unter der Führung kein Ring (`ring: false`) und keine Funken (die verwirft `sprueh` selbst).
  «Unter der Führung» heisst überall `fuehrung.fuehrt(game.levelIndex)`, **nicht** `fuehrung.aktiv()`: Das wird in
  `fuehrung.gedreht` der lösenden Drehung falsch (`beenden`), also noch bevor ihr Treffer ankommt. Komet, Blitze und
  Abfliessen gelten dort wie überall und müssen in den Filmen der Übungen ruhig wirken.
- **«Weniger Bewegung»:** B fragt die Einstellung nirgends ab. Den Lichtstoss lässt D weg (ruft `puls` nicht), die
  Funken verwirft `sprueh`, die Federung behandelt A in `u.stoss`. Der Rest siehe Offene Fragen 5.
- **Spiegelung:** Puls und Einatmen aus. Saum, Bodenschein und Blitze sind schon heute nicht in der Spiegelung.
- **Weckstellen:** Wachsen und Abfliessen halten die Schleife wie heute über `beamView.settleAt` wach (die Abfrage
  «Strahlen» in `sceneLoop.pending` bleibt; `szene.js` fasst niemand an). Der Stoss trägt sich über
  `sceneLoop.weckstelle('Lichtstoss', pruef)` ein und ruft `sceneLoop.wake()`; eintragen einmal, beim ersten Gebrauch, nicht beim
  Laden des Moduls (`szene.js` und `strahlen.js` laden sich gegenseitig). Nach jeder Bewegung Ruhe: Kein Strang lässt
  etwas dauerhaft laufen.
- **Zeit:** alles an `beamView.time` und `dt` binden, nie an `performance.now()`. Mit `?t=` steht die Uhr, und
  `__prismaDebug.settle` spult mit `dt` vor: Ein Stoss oder ein Rücktritt des Sterns muss so zur Ruhe kommen, sonst
  friert der Bildvergleich ihn in den Ansichten nach dem Lösen ein.
- `beamView.update(result, instant, delay)` behält genau diese drei Argumente: Der Bildvergleich hüllt die Funktion
  ein und reicht nur sie durch (`tests/bildvergleich.mjs`, `laden`).
- Würfel-Level laufen unverändert weiter (Bodenschein und Schnitte haben dort eigene Zweige).

## Was fest bleibt

Wörtlich aus `spec.md`, soweit es diesen Auftrag trifft: «Lichtwellen der fünf Bretter (ab ihrem Start unverändert)»,
«Farbring der Kristalle», «Bloom», «dunkler Saum der Strahlen als Standard (10.11.)». Aus den Leitplanken: «Veredeln,
nicht ersetzen», «Alt bleibt Standard, bis der Nutzer wählt», «Würfel-Level laufen unverändert weiter».

Dazu aus Code und Gutachten: alle Strahlen wirken gleich dick (Wunsch vom 10.11.2026, `BEAM_EVEN`); die Röhre bleibt
in Ruhe ruhig, ohne Wellen und Perlen (Kommentare im Strahl-Shader; «Lichtflocken im ruhenden Strahl» sind
zurückgestellt); der weisse Strahl bleibt auf Sand lesbar; die Spiegelung im All bleibt, wie sie ist (ADR 0010); der
Treffer klingt, wenn das Licht sichtbar ankommt.

## Tests (gezielt, Regel «Gezielt prüfen» in `CLAUDE.md`)

Alle über `tools/leise.sh`. In der Arbeitskopie fehlt `.claude/settings.local.json`: `PRISMA_GPU=Intel` beim Aufruf
setzen. Den Rechner während langer Läufe wach lassen (Standby bricht sie ab).

**Für alle Läufe mit Schalter:** die Umgebungsvariable `PRISMA_SCHALTER` (etwa `PRISMA_SCHALTER='licht=neu'`). Sie
kommt mit dem Nachtrag der Vorarbeit: `seite()` in `tools/spielserver.mjs` hängt sie an jede Adresse, im
Bildvergleich, in den Proben und in den Aufnahmewerkzeugen. B baut keinen eigenen Weg.

Der Umsetzer, nach jedem Strang, als leichte Läufe:
- `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 600 node tests/alle.mjs strahlzeit logic testschnittstelle
  typecheck` (`logic` prüft im Block «Module» auch die Form des neuen Moduls). `golden` nicht: Die Logik bleibt.
- `PRISMA_GPU=Intel LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 2700 node
  tests/bildvergleich.mjs --gpu --sprache de --nur dorf,welt-1-2,welt-3-4,welt-5-6 --groesse desktop,poco`
  **ohne Schalter: grün ohne neue Referenzen.** Das ist die Rückfallprüfung jedes Strangs. («poco» nimmt nur `dorf`
  und `welt-1-2` auf.) Bekannt: Einzelne Übungsbilder im Dorf und `desktop-welt-3-nach` schwanken auf der GPU um
  wenige Pixel; ein einzelnes rotes Bild einmal mit `--jobs 1` wiederholen, bevor es als Fehler zählt.
- Derselbe Lauf mit `PRISMA_SCHALTER=licht=neu` darf rot sein und zeigt, was sich im Standbild ändert (Strand, Wüste,
  alle gelösten Ansichten). Nie `--write`. **Der Auftrag schreibt keine Referenzbilder**, das tut, wer zusammenführt.
- `GPU=1 LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 900 node
  tests/spiegel-probe.mjs bilder --welten solar,milky` (die Strahlen in der Spiegelung bleiben gleich).
- Nur Deutsch. Keine englischen Läufe.

Nur der Reviewer, **allein** (ohne `LEISE_ART`), je einmal ohne Schalter und mit `PRISMA_SCHALTER=licht=neu`:
- der Bildvergleich oben in SwiftShader (ohne `--gpu`, ohne `PRISMA_GPU`), ohne Schalter grün;
- `tests/spiegel-probe.mjs pruefe`; `tests/leerlauf-probe.mjs` (Reaktion im nächsten Bild, Ruhe nach der Bewegung);
  `tests/ruhetakt-probe.mjs` (nach Drehung und Feier wieder 30 Bilder je Sekunde, keine «Weckstelle fehlt»);
  `tests/geschichte-probe.mjs --dorf` (die Führung hängt an den Zeiten des Strahls). Aufrufe: README, Abschnitt Tests.
- Scheitert eine Probe an einer einzelnen Lücke über 100 ms: wiederholen und mit der Basis (`feature/aussehen` nach
  der Vorarbeit) vergleichen; es zählt nur ein Fehler, der dort nicht kommt.

## Arbeitsweise

- Voraussetzung: Die Vorarbeit ist auf `feature/aussehen` committet. Dann im Projektordner:
  `git worktree add ../prisma.worktrees/licht -b feature/aussehen-licht feature/aussehen`, dort `npm ci`.
- Zuerst prüfen, dass es die Stubs gibt (`beamView.atem`, `puls`, `ankunft`, `u.stoss` am Kristall, `sprueh` als
  Export von `levelfluss.js`, `haptik` aus `src/seite/haptik.js`, `sceneLoop.weckstelle`, `uWeltHell` in den
  Weltwerten, `src/strahlzeit.js` mit den vier Funktionen des Stosses, `PRISMA_SCHALTER` in
  `tools/spielserver.mjs`). Fehlt einer: nicht selbst nachbauen, sondern melden.
- Commits im Branch sind erlaubt und erwünscht, je Strang getrennt. **Kein Merge, kein Push**, kein Rebase auf andere
  Aufträge. `bilder/` gehört dem Nutzer.
- Kommentare knapp, deutsch, im Stil der Datei; Namen nach `CONTEXT.md`. Neue Begriffe für den Nutzer (Komet,
  Lichtstoss, Abfliessen) kommen erst beim Zusammenführen ins Glossar.

## Lieferung für die Vorschau

Aufnahmen laufen **aus dem Projektordner** (dort liegt `uebergabe/`), mit `WT=<pfad der Arbeitskopie>`, als leichte
Läufe, höchstens zwei Filme gleichzeitig. «Vorher» und «nachher» kommen aus derselben Arbeitskopie: ohne Schalter und
mit `PRISMA_SCHALTER`. Beispiel:
`WT=C:/workspace/custom/prisma.worktrees/licht ZIEL=licht/vorher LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900
node .scratch/aussehen/uebergabe/werkzeug/film.mjs welt-3 hoch`

- **Strang 1:** die Bilder des Vergleichs (oben).
- **Stränge 2, 3, 5:** Filme vorher und nachher aus denselben Drehbüchern, je `desktop` und `hoch`: `welt-2`
  (Strand), `welt-3` (Wüste), `welt-5` (Planeten, mit Spiegelung im Brett), `uebung-1` (Dorf), `bedienung` (Wüste,
  Spiegel mehrmals gedreht). Je Strang ein eigener Satz «nachher», damit der Nutzer einzeln wählen kann. Dazu mit `blatt.mjs`
  ein Kontaktbogen Bild für Bild über eine Drehung mit Treffer.
- **Strang 4:** ein kurzer Film aus `licht.mjs`: ein gelöstes Level mit vielen Strahlen (Vorgabe wie in
  `spiegel-probe`: Level 212 «Kochab»), `atem` über 250 ms auf 0,7, dann `puls`; einmal in der Wüste, einmal im All.
- Bericht: je Strang, was gebaut ist, wo vom Ticket abgewichen wurde und warum, die neuen Werte von `BEAM_EVEN`, die
  Zeichenaufrufe vorher und nachher, die Pfade der Aufnahmen.

## Beobachtungsfragen für das Handy (Poco F4 GT)

Der Nutzer öffnet den Stand mit dem Schalter des Strangs (alle Welten: `?alles=leicht`) und antwortet mit Ja oder
Nein. «Ja» ist das gewünschte Ergebnis.

**Strang 1, `?saum=farbig`, dann `?saum=boden`** (Strand und Wüste, ein Level mit Rot und Blau):
1. Ist Rot über dem Sand so rot wie über einem dunklen Sockel?
2. Liest du Blau als Blau, ohne graues oder violettes Band daneben?
3. Siehst du Gelb auf dem Wüstensand auf den ersten Blick?
4. Wirken alle Farben gleich dick?
5. Bleibt eine Kreuzung zweier farbiger Strahlen frei von einem dunklen Fleck?
6. Sieht der weisse Strahl aus wie bisher?
7. Sehen Dorf, Bergwald und Milchstrasse aus wie bisher?
8. Nur `boden`: Liegt der farbige Schein natürlich auf dem Sand, auch am Wasserrand (nicht wie aufgemalt)?
9. Ist `farbig` besser als heute? Ist `boden` besser als `farbig`?

**Strang 2, `?komet=neu`:**
1. Siehst du nach einer Drehung, wie das Licht zum Ziel läuft, statt einfach da zu sein?
2. Liest sich die Spitze als eine Bewegung (keine Kette einzelner Blitze)?
3. Bleibt die Spitze bei Rot und Blau farbig?
4. Fühlt sich das Drehen so schnell an wie bisher?
5. Bleibt das Bild ruhig, wenn du schnell hintereinander drehst?

**Strang 3, `?blitze=neu`:**
1. Siehst du am getroffenen Kristall die Facetten, auch beim weissen und beim gelben?
2. Tragen die Blitze an den Spiegeln die Farbe des Strahls?
3. Zeigt der Kombinator die Mischfarbe statt Weiss?
4. Wirkt ein getroffener blauer oder roter Kristall auf Sand noch klar erfüllt?
5. Im Dorf: Ist der Treffer so ruhig wie bisher?

**Strang 4** (am Poco erst mit Auftrag D zu sehen, Ticket 05 übernimmt die Fragen; hier nur der Film):
1. Siehst du vor der Lichtwelle einen Stoss von den Lampen zu den Kristallen laufen?
2. Bleiben die Strahlen dabei farbig?
3. Wirkt der Moment davor wie Luftholen und nicht wie ein Hänger?
4. Im All: Bleibt die Spiegelung im Brett dabei ruhig?

**Strang 5, `?abfluss=neu`:**
1. Sieht eine Drehung aus, als schwenke der Strahl um?
2. Ist das alte Licht schnell genug weg?
3. Bleibt es übersichtlich, wenn du schnell hin und her drehst?
4. Erlischt ein Kristall genau dann, wenn sein Licht ihn verlässt?
5. Ist es besser als das bisherige Ausblenden?

**Alle zusammen, `?licht=neu`:** Läuft das Spiel so flüssig wie bisher, und wird das Handy nicht wärmer?

## Abnahme

- Ohne Schalter: Bildvergleich grün ohne neue Referenzen (GPU beim Umsetzer, SwiftShader beim Reviewer), die vier
  Node-Tests grün, die Proben des Reviewers ohne neuen Fehler gegenüber der Basis.
- Mit Schaltern: jede Zahl der Wertetabelle im Code auffindbar (eine Stelle je Wert); die Filme treffen die Zeitleiste
  der Drehung (Marken höchstens ein Bild daneben); nach jeder Bewegung ruht die Schleife.
- `git diff --stat feature/aussehen...feature/aussehen-licht` zeigt nur die Dateien der Besitztabelle. Nichts unter
  `tests/bildvergleich/`, nicht `tests/alle.mjs`, nicht `tools/spielserver.mjs`.
- Strang 5 lässt sich zurücknehmen, ohne dass 1 bis 4 brechen.
- Vorfilter durch Fable gegen Zeitleisten und Leitbild. Die Abnahme macht der Nutzer: an der Vorschau und am Poco.

## Offene Fragen

Jede hat eine Vorgabe, mit der gebaut wird, bis der Nutzer oder der Koordinator anders entscheidet.

1. **Vorschau vom 10.11.2026** (Artifact 4bkF9EMhK9UgfWYxuogP3w): liess sich auch aus dieser Session nicht öffnen.
   Ob unter den vier Varianten schon eine farbige war, ist ungeklärt; nur der Nutzer kann es sagen. Vorgabe: Der
   Versuch wird gebaut (sein Entscheid vom 21.12.2026).
2. **Farbiger Anteil ausserhalb von Meer und Wüste?** Der Prüfer nennt nur diese beiden; der Gutachter wollte auch
   Dorf und Bergwald (0,5) und Vulkan (0,4), auf anderer Skala. Vorgabe: nur Meer und Wüste.
3. **Eishöhle** (`icecave`): in keiner Quelle. Vorgabe: `uWeltHell` 0.
4. **«Hof mal 1,6» beim Komet:** Stärke oder Breite? Der Gutachter schrieb «Hofbreite», Prüfer und Konzept nur
   «Hof». Vorgabe: Breite. Der Vorfilter prüft am Film, ob der Kopf dann als Beule wirkt.
5. **«Weniger Bewegung»:** Das Konzept nennt nur Lichtstoss und Funken. Für Komet, Einatmen und Abfliessen steht
   nichts. Vorgabe: Sie bleiben. Ticket 05 ruft das Einatmen dann weiter und stellt bei T+250 selbst `atem(1)`.
6. **«Falsches Licht am Kristall bekommt ein Bild»** (P2b): keine Werte in den Quellen. Besitzer ist A (Ticket 02,
   offene Frage 9: der heutige Zustand, lesbar am neuen Stein). B baut nichts dazu, falsches Licht löst weder
   `u.stoss` noch Funken aus.
7. **Abfliessen beim Levelwechsel:** Flösse das Licht dort ab, läge es bis 0,3 s über dem Abbau (P4a: 0,25 s).
   Vorgabe: Regel 6 oben.
8. **Schnittstellen zu A und C: entschieden (22.12.2026).** `u.stoss` hat die Signatur aus Strang 3; die Sperrzeit
   von 400 ms hält nur B; die Haptik «Treffer» ruft B als eine Zeile neben `audio.hit` (`haptik.treffer()`), das
   Modul gehört C.
9. **Blitz am Prisma «an der Eintrittsfläche»:** Der Versatz ist nicht beziffert und hängt an der Form des Prismas
   (A). Vorgabe: Der Blitz wird kleiner und bleibt in der Mitte, bis der Fächer von A steht.
10. **Probe-Schalter für Strang 4 am Poco?** Ohne D ruft niemand `atem` und `puls`. Vorgabe: keiner; ein halber
    Lösungsmoment würde am Gerät falsch beurteilt.

## Comments

- 22.12.2026 (Fable, Abgleich mit 02, 04 und 05; Übersicht `00-nahtstellen.md`): «Unter der Führung» heisst
  `fuehrung.fuehrt(game.levelIndex)` statt `fuehrung.aktiv()`. `puls` endet von selbst und stellt den Atem auf 1,
  ohne Rückgabewert und ohne Abfrage von «weniger Bewegung»; die Rechnung des Stosses steht einmal, in
  `src/strahlzeit.js` aus dem Nachtrag, D importiert sie. Die Sperrzeit des Einschlags hält nur B, alle Regeln der
  Funken stehen in `sprueh` (D), dazu ruft B `haptik.treffer()`. Schalter `komet` und `abfluss` haben den Wert `neu`
  statt `an`. `PRISMA_SCHALTER` und die Zeile in `tests/alle.mjs` bringt der Nachtrag der Vorarbeit mit; der Test
  «Strahl: ankunft …» aus `tests/logic.test.mjs` zieht mit den Funktionen um.
- 22.12.2026 (Fable): **Anders als im Umsetzungsschnitt.** (a) Die Zeilennummern dort gelten für den Stand vor der
  Vorarbeit. Sie lag beim Schreiben dieses Tickets schon uncommittet im Projektordner: `beamView.atem` (merkt sich
  `atemFaktor`), `puls` (leer), `ankunft` (über `ankunftAt`), `u.stoss`, `sprueh`, `sceneLoop.weckstelle`,
  `WELT_SAETZE` mit `hell` 0 für alle acht Himmel. (b) B braucht darum einen Wert in `brett.js` (`hell` je Himmel);
  der Umsetzungsschnitt gibt `brett.js` nur A und D. (c) Der neue Node-Test braucht eine Zeile in `tests/alle.mjs`.
  (d) Die Schritte der Führung warten nicht auf den sichtbaren Strahl, sondern auf das Ergebnis der Logik
  (`fuehrung.gedreht`); `geschichte-probe --dorf` bleibt trotzdem die richtige Probe für den Bildtakt. (e) Der
  Bildvergleich hüllt `beamView.update` ein (drei Argumente) und nimmt in der Grösse «poco» nur `start`, `dorf` und
  `welt-1-2` auf: Wüste und All prüft er nie in der Pixeldichte des Poco.
- 22.12.2026 (Fable): **`PRISMA_SCHALTER`** fehlte beim Schreiben dieses Tickets: `spiel.mjs` (und damit
  `film.mjs`), der Bildvergleich und alle Proben bauen ihre Adresse über `seite(query)` in `tools/spielserver.mjs`.
  Erledigt durch den Nachtrag der Vorarbeit (N1); B baut es nicht. Die Werkzeuge unter `uebergabe/` laden
  `spielserver.mjs` aus der Arbeitskopie (`WT`) und müssen nicht geändert werden.
- 22.12.2026 (Fable): Der Wert 4.7 ist eine Rechnung, keine neue Zahl: Bei mindestens 40 Einheiten je Sekunde ist
  Tempo durch 30 immer grösser als 0,7.
