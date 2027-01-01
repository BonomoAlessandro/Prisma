# 04: Auftrag C «Drehen» (P3 «Drehen mit Gewicht», dazu aus P4 die Antwort auf zu frühe Tipps)

**Spec:** ../spec.md (Leitbild, Helligkeitsleiter, Rangordnung, «Zeitleiste einer Drehung», Leitplanken, Paket P3,
Entscheid 4) · Umsetzungsschnitt: ../kritik/technik.md (ganz unten, «AUFTRAG C», und die drei Korrekturen «P3») ·
Hauptquelle der Werte: ../gutachten/steuerung.md, dazu ../gutachten/animation.md (B1, B7, B10)

**Status:** ready-for-agent

**Blocked by:** 01 (mit dem Nachtrag vom 22.12.2026)

**Blocks:** 05 (Auftrag D nutzt das Sperr-Prädikat, die Antwort auf frühe Tipps und den Ringblitz)

**Nahtstellen zu A, B und D:** `00-nahtstellen.md` (gilt vor diesem Ticket, wo beide sich widersprechen)

## Worum es geht

Das Leitbild sagt: «jede Berührung antwortet sofort» und «Glas hat Gewicht». Heute antwortet das Spiel erst beim
Loslassen, die Drehung gleitet ohne Anschlag aus, auf dem Handy liegt alles unter dem Finger, die Weigerung sieht und
hört man dort nicht, und ein Tippen nach dem lösenden Zug dreht die Lösung wieder weg. Dieser Auftrag baut die
Antwort der Hand: Druckzustand, Feder, Einrasten als Licht, Ton und Impuls, Füllring beim Halten, Heben beim
Schweben, eine Weigerung, die man auch auf dem Poco bemerkt, und den Schutz des Lösungsmoments.

**Alt bleibt Standard.** Ohne Schalter in der Adresse verhält sich das Spiel genau wie heute (Abschnitt «Schalter»).
Die ruhenden Ansichten ändern sich auch mit Schalter nicht: Der Bildvergleich bleibt grün, ohne neue Referenzen.

## Was C besitzt und was nicht

Zeilennummern im Umsetzungsschnitt gelten für den Stand vor der Vorarbeit. Massgebend sind die Funktionsnamen.

| Datei | C ändert |
|---|---|
| `src/seite/eingabe.js` | ganz (`INPUT`, `pickElement`, `setHovered`, `makeInteractive` mit `updateHover` und `warmup`, die Zeiger-Ereignisse, `endPointer`) |
| `src/seite/brett/feld.js` | nur `ROTATE`, `rotateElement`, `animateRotations`, `WEIGERN`, `makeRefusing`, `weigern`, `animateWeigern` und die zwei Prädikate der Vorarbeit (`eingabeFrei(el)`, `loesungBleibt()`) |
| `src/seite/ton.js` | ganz; `audio.rotate()` ohne Argument klingt weiter wie heute (zwei Aufrufer in `geschichte/buehne.js` und `geschichte/geschichte.js` bleiben unberührt) |
| `src/seite/haptik.js` | ganz (aus dem Nachtrag der Vorarbeit: vier leere Funktionen, schon in der Ladekette; B und D rufen sie nur) |
| neu | `src/drehkurve.js` (ohne THREE, für die Drehkurve) mit `tests/drehkurve.test.mjs`; ein Modul für Wertesatz und Schalter dieses Auftrags (nicht `konfiguration.ts`: geteilte Datei). **Ladekette beachten:** Der Node-Test `logic` (Block «Module») verlangt, dass jedes Modul unter `src/seite/` in der Kette der ersten Importe steht; ein neues dort kommt zwischen `eingabe.js` und `ton.js` (beide C). `feld.js` wird vor `eingabe.js` geladen: Was `feld.js` schon beim Laden braucht (Wertesatz, Schalter), liegt darum besser als Modul ohne THREE direkt unter `src/` (steht nicht in der Kette) |
| `index.html`, `src/stil/oberflaeche.css` | nur der DOM-Ring fürs Halten (neue Regeln, nichts Bestehendes) |
| `package.json`, `package-lock.json`, `android/` | nur was `@capacitor/haptics` braucht (Teil 9) |
| `tests/` | `wackel-probe.js` und `interaction-probe.js` (gehören C), der neue Node-Test samt einer Zeile `drehkurve` in `ALLE` von `tests/alle.mjs` (**direkt nach `rezept`**; D trägt am Ende ein, so stossen die Zeilen nicht zusammen), eine Prüfung in `tests/app.test.mjs` |
| `README.md` | nur wo es sonst falsch würde (Abschnitt Android-App: neues Modul; Abschnitt Tests: Aufruf der zwei Proben) |

**Keine Ausnahme vom Dateibesitz mehr:** `src/seite/levelfluss.js` gehört D, C ändert dort nichts. Der Zweig «wieder
verdreht» in `updateFlow` fragt seit dem Nachtrag der Vorarbeit `loesungBleibt()` (in `feld.js`, neben
`eingabeFrei`); C füllt dieses Prädikat für `?schutz=frei` (Teil 10). Aus `levelfluss.js` liest und ruft C nur:
`flow.state`, `flow.solved`, `celebration.panelShown`, `flow.bedienbar(el)`, `flow.strahlVerzug()`.

**C fasst nicht an:** `elemente.js` (A), `strahlen.js` und in `feld.js` `recomputeBeams`, `updateTargetGoals` (B),
`buildElements`, `prepareLevel`, `loadLevel` (D), `szene.js` (niemand nach der Vorarbeit), `schleife.js` (A),
`fuehrung.js`, `rezept.js`, `konfiguration.ts`, `geschichte/`, `levelfluss.js` (D), `tools/spielserver.mjs`. Am
Modell schreibt C nur die Felder des Vertrags: die Höhe (`position.y`) von `u.teller`, `u.pivot` und dem eigenen
Strichring, **alle drei gemeinsam um denselben Betrag** (Entscheid vom 22.12.2026; die 45°-Marken hängen seit dem
Nachtrag in `u.teller`, A hängt neue Teile in `u.teller` oder `u.pivot`), `u.pivot.rotation.y` wie heute, `u.zeigt`,
dazu die eigenen aus `makeInteractive` (darunter `u.ringblitz`).

**Anschlüsse** (hier nur genannt, nicht gebaut):
- **Haptik:** Das Modul gehört C und hat **vier** Signale. `haptik.treffer()` ruft B neben `audio.hit` in
  `updateTargetGoals`, `haptik.geloest()` ruft D beim Akkord; beide rufen ohne eigene Bedingung. Ob etwas geschieht
  (App, Schalter von C, Ton an), entscheidet allein das Modul.
- **Ringblitz:** D ruft für «Lichtwelle und Neustart» `u.ringblitz?.(verzug)` (W5). C füllt den Stub
  `u.ringblitz(verzug = 0)` aus dem Nachtrag in `makeInteractive`: Nach `verzug` Sekunden blitzt der Strichring
  einmal 120 ms auf Stufe W5. Feste Elemente haben das Feld nicht und blitzen nicht (Rot ist allein «fest» und
  «nein»). `u.startPulse` bleibt daneben, wie es ist (Puls zu Levelbeginn, ruft D wie heute).
- A liest `u.zeigt` (Farbbögen des Kristalls beim Schweben, steuerung E7); der Wert dazu steht bei A.
- **Freigabe je Element:** D gibt in P4a jedes drehbare Element frei, «sobald es selbst steht». `eingabeFrei(el)`
  nimmt das Element und fragt dafür `flow.bedienbar(el)` (Stub aus dem Nachtrag, heute `flow.state === 'play'`; D
  füllt ihn). Nichts wird beim Zusammenführen von Hand verdrahtet.
- **Drehen im Aufbau:** Dreht ein Element, während `flow.strahlVerzug()` grösser als 0 ist (Stub aus dem Nachtrag,
  heute immer 0; D füllt ihn), ruft `rotateElement` wie `loadLevel`: `beamView.reset(); recomputeBeams(false,
  flow.strahlVerzug())`, statt `recomputeBeams(false, ROTATE.beamDelay)`. So wachsen die Strahlen weiter erst, wenn
  das Brett steht, und gleich in der neuen Stellung. Zu sehen erst nach dem Zusammenführen mit D.
- **«Die Tafel dieses Bretts steht»** ist `flow.solved && celebration.panelShown` (`panelShown` allein stünde noch
  vom vorigen Level).

## Zeitleiste der Drehung (verbindlich, aus spec.md; R = Loslassen)

Sie gilt vor allen Einzelwerten der Gutachten. Die Zeitpunkte stehen hier als Zeilenköpfe; jede Zahl steht mit Quelle
genau einmal in der Wertetabelle (W-Nummern).

| Zeit | Was | Wem |
|---|---|---|
| beim Drücken | Strichring auf die Stufe «Drücken» (W3), im selben Bild. Am Desktop senkt sich der Teller aus der Schwebe-Hebung (W6, W8). Kein Ton, keine Haptik. Langes Drücken: Füllring (W10 bis W14) | **C** |
| R+0 | die Logik dreht (wie heute in `rotateElement`: Zug zählen, `fuehrung.gedreht`), die Feder startet, erster Ton des Paars (aufwärts für vorwärts, abwärts für rückwärts) | **C** |
| R+70 | **Einrasten**, alles im selben Bild: Ringblitz (W4), ein Ring läuft am Boden aus (W19, W20), zweiter Ton, Haptik leicht (W29) | **C** |
| R+70 | hier startet der neue Strahl: C übergibt nur die Verzögerung (`recomputeBeams(false, ROTATE.beamDelay)`, W15) | **C** gibt die Zeit, **B** den Strahl |
| R+70 | hier beginnt das alte Licht abzufliessen | B (Anschluss; eigener, streichbarer Strang von B) |
| R+90 | Scheitel der Feder (W16, W17) | **C** |
| ab R+70 | Komet an der Front | B (Anschluss) |
| R+340 | das Drehteil ruht, exakt auf dem Ziel (W18) | **C** |
| bei Ankunft am Kristall | Stern, Federung, Sockelring, Funken, Trefferton | A und B (Anschluss) |
| bei Ankunft am Kristall | Haptik mittel (W30) | **C** liefert die Funktion, **B** ruft sie |
| spätestens R+900 | alles steht still; ohne Treffer bei R+520 (W22): Bis dahin sind alle Teile von C fertig und keine Weckstelle von C steht mehr an | **C** für seinen Teil |

Dazu aus spec.md: «Die Feder ist eine geschlossene Kurve über die Zeit, die am Ende exakt auf dem Ziel steht; der
Strahl macht das Überschwingen nicht mit.»

## Schalter in der Adresse (Vorschlag; Vorbilder `?spiegel=alle`, `?ruhetakt`)

Gelesen einmal beim Laden über `new URLSearchParams(location.search)`, im eigenen Modul für Wertesatz und Schalter.
Unbekannte Werte zählen als «alt».

| Schalter | Werte | Wirkung |
|---|---|---|
| ohne | | alles wie heute |
| `?drehen=` | `0`, `3`, `5` | die neue Drehung (Teile 2 bis 6, 8, 9, 11); die Zahl ist das Überschwingen in Grad (W17), `0` heisst «ohne» |
| | `neu` | Sammelschalter im Muster aller Aufträge: wie `drehen=5&weigern=ruetteln&schutz=frei`; ein einzelner Schalter daneben geht vor |
| `?drehteile=` | Liste aus `druck`, `feder`, `einrasten`, `fuellring`, `heben`, `ton`, `haptik` | nur mit `drehen`: zeigt nur diese Teile (Vorgabe: alle). Für die Vorschau der Teile einzeln und für den Vergleich «zurückhaltend gegen voll» |
| `?weigern=` | `wackeln`, `ruetteln` | die neue Weigerung in dieser Variante (Teil 7, samt Ton, roter Welle und Haptik) |
| `?schutz=` | `frei`, `zu` | Schutz des Lösungsmoments (Teil 10). `frei` (Empfehlung der Spec): nach der Tafel darf weitergedreht werden, «Weiter» bleibt stehen. `zu`: gesperrt bis «Weiter» oder Neustart |

Muster und Namen aller Schalter von Welle 1: `00-nahtstellen.md`. Werkzeuge bekommen sie über die Umgebungsvariable
`PRISMA_SCHALTER` (Nachtrag der Vorarbeit; `QUERY` von `tests/screenshot.mjs` bleibt daneben gültig).

Für das Poco: `?drehen=5&weigern=ruetteln&schutz=frei` und die Gegenstücke. **Der Nutzer entscheidet an der Vorschau:**
Stärke der Drehfeder (ohne, 3 oder 5 Grad), Weigerung (Wackeln verstärkt oder seitliches Rütteln), was nach der Tafel
gilt. Schalter und nicht gewählte Varianten fallen beim Aufräumen nach Welle 1 wieder weg (`STAND.md`).

## Was zu bauen ist (Teile, einzeln vorzeigbar)

Je Teil ein Commit. Vor dem Ändern jede Stelle selbst lesen.

- [ ] **1. Wertesatz und Schalter.** Alle Zahlen dieses Tickets stehen an einer Stelle im Code (ein Objekt, benannt
      wie die Zeilen der Wertetabelle), daneben die gelesenen Schalter. `INPUT`, `ROTATE`, `WEIGERN` behalten ihre
      heutigen Werte für «alt»; Proben lesen diese Namen (`tests/`, `tools/` nach `INPUT.`, `ROTATE`, `WEIGERN`
      durchsuchen).

- [ ] **2. Druckzustand** (`eingabe.js`: `pointerdown`, `updateHover`, `endPointer`). Ein eigener Zustand «gedrückt»
      am Element, gesetzt beim Drücken auf ein Element, das `rotatableOnly` durchlässt, für Maus und Finger. Im selben
      Bild springt der Strichring auf W3 (kein Einblenden). Am Desktop senkt sich der Teller (Teil 6). Kein Ton, keine
      Haptik, kein Ring am Boden. Der Zustand endet beim Loslassen (dann folgt die Drehung), beim Auslösen des langen
      Drückens und bei jedem Abbruch: Aus dem Drücken wird ein Ziehen der Kamera, ein zweiter Finger kommt dazu,
      `pointercancel`, `lostpointercapture`, `blur`, Levelwechsel. Beim Abbruch geht alles in W9 zurück auf den Wert,
      der dann gilt, ohne Ton, ohne Haptik, ohne Ring. `u.hover` behält seine Bedeutung (weich nachgeführt, Ziel
      `input.hovered`): `szene.js` prüft genau das und wird nicht angefasst.

- [ ] **3. Feder der Drehung** (`feld.js`: `ROTATE`, `rotateElement`, `animateRotations`; neues Kurvenmodul).
      Eine **geschlossene Kurve** über die Zeit seit dem Klick, als reine Funktion in einem Modul ohne THREE (Vorbild
      `src/rezeptlage.js`) mit Node-Test. Fest sind: erster Durchgang durchs Ziel bei W15, Scheitel bei W16 mit W17
      über dem Ziel, Ruhe bei W18 und von da an **exakt** das Ziel, auch wenn die Schleife in Schritten von 50 ms
      rechnet (längster Zeitschritt, `schleife.js`; so spult auch der Bildvergleich vor). Kein numerisch gerechnetes
      Federsystem. Nur die Drehachse des Drehteils (`u.pivot.rotation.y`), für Spiegel, Prisma und Kombinator gleich;
      keine Gegendrehung vor dem Start, keine Neigung des Glases, der Strichring dreht nicht mit.
      - `drehen=0` («ohne»): dieselbe Kurve ohne Scheitel; sie kommt bei W15 im Ziel an und bleibt.
      - **Folgeklicks:** Ein Klick, solange die Drehung noch läuft, addiert wie heute zum Ziel. Die neue Kurve
        beginnt beim jetzigen Winkel mit der Geschwindigkeit aus der alten; die unterbrochene Drehung läuft **ohne
        Überschwingen** weiter. So schwingt nur das Ende einer Folge über (spec.md, Rangordnung).
      - `u.rotation` bleibt das Zeichen «dreht» (`szene.js`, `tests/interaction-probe.js` und die Ruhetakt-Probe
        lesen `u.rotation` und `u.rotation.to`); am Ende steht `u.pivot.rotation.y` auf `to`, und `u.rotation` ist `null`.
      - `ROTATE.beamDelay` wird W15. Der Strahl folgt weiter der Logik und springt auf den Endwinkel.
      - `__prismaDebug.loese` (`schleife.js`) ruft `rotateElement` mit bis zu sieben Schritten auf einmal: Die Kurve
        gilt für jeden Winkel, das Überschwingen ist ein fester Betrag in Grad, kein Anteil.
      - Mit «weniger Bewegung» (`prefers-reduced-motion`) gilt `drehen=0`.

- [ ] **4. Einrasten** (`animateRotations`, `makeInteractive`). Beim ersten Durchgang durchs Ziel (W15), im selben
      Bild: Ringblitz des Strichrings (W4), ein auslaufender Ring am Boden (Maus W19, Finger W20), zweiter Ton
      (Teil 8), Haptik (Teil 9). Das ist der **eine Lichtakzent** der Drehung.
      - Die Zeigerart reicht `eingabe.js` an `rotateElement` durch (drittes, freiwilliges Argument); ohne Angabe
        (`loese`) gelten die Werte der Maus.
      - Der Ring nutzt Textur und Materialart des heutigen Lichtkreises (`hoverRingTexture`, `MeshBasicMaterial`
        additiv). Er ist ein eigenes Netz: Der Lichtkreis des Schwebens bleibt daneben stehen. Er beginnt so hell wie
        der Lichtkreis bei vollem Schweben, blendet bis zum Ende ganz aus und bleibt unter der Bloom-Schwelle
        (`LOOK.bloomThreshold`).
      - Schnelle Folgen: Ringblitz und Ring höchstens alle W21; Töne und Haptik je Klick.
      - Den Ringblitz für D stellt `u.ringblitz(verzug = 0)` bereit (Stufe W5, 120 ms; Anschlüsse oben). Das
        Einrasten (W4) löst C selbst aus; beide teilen Kurve und Weckstelle.
      - Der auslaufende Ring gehört allein dem angenommenen Zug: nie bei Abbruch, Sperre, Weigerung.

- [ ] **5. Füllring beim langen Drücken** (DOM, kein WebGL; Vorbild `.fz-ring` in `fuehrung.js` und
      `oberflaeche.css`). Nur für Finger und Stift, wie der Zeitgeber heute, und nur wo das Halten zurückdrehen würde
      (`rotatableOnly`, Prädikat frei). Ein SVG-Ring (W11, W13) an der Bildschirmlage des Elements, nicht des
      Fingers; er füllt sich von W12 bis W10 gegen den Uhrzeigersinn. Ist er voll, dreht das Element zurück: Das
      Auslösen ist R dieser Drehung, Ton und Einrasten folgen der Zeitleiste; der heutige Aufruf `navigator.vibrate`
      an dieser Stelle entfällt mit Schalter (ein Impuls je Drehung, Teil 9). Loslassen vorher bleibt ein Tippen
      vorwärts, der Ring verschwindet in W14; ebenso bei jedem Abbruch. Kein Wiederholen beim Weiterhalten.
      Die Ebene nimmt keine Zeiger an (`pointer-events: none`) und liegt unter Band, Tafel und Knöpfen.

- [ ] **6. Heben beim Schweben** (nur Maus; `updateHover`). Schwebt der Mauszeiger über einem drehbaren Element,
      hebt sich `u.teller` um W6, mit einer **eigenen Kurve mit festem Ende** (W7), nicht mit der weichen Nachführung
      von `u.hover` (die braucht rund 0,9 s bis zur Ruhe). Beim Drücken senkt er sich (W8), nach dem Loslassen hebt
      er sich wieder, wenn der Zeiger noch darauf steht. `markShadowsDirty()` nur in Bildern, in denen sich die Höhe
      ändert. **Beim Finger kein Heben** und darum auch kein Senken: `pointerdown` setzt heute auch beim Finger
      `setHovered`; das Heben hängt an der Zeigerart, nicht an `input.hovered`. Bewegt werden `u.teller`, `u.pivot`
      und der eigene Strichring, alle drei um denselben Betrag über ihrer Ruhelage vom Bau, sonst nichts: nie das
      Element (`obj.position`), der Trefferzylinder oder der Lichtkreis am Boden. In Würfel-Leveln ist `u.teller`
      `null`: nichts.
      Dazu aus steuerung E7: Über einem Kristall, der mit seinem Rezept antworten würde, zeigt der Mauszeiger die
      Hand, und C führt `u.zeigt` weich auf 1 (sonst 0), mit der Glättung des heutigen Schwebens (`INPUT.hoverFade`).

- [ ] **7. Weigerung als ein Wertesatz mit zwei Varianten** (`WEIGERN`, `weigern`, `animateWeigern`,
      `makeRefusing`). Ein Satz für alle Geräte; nur die Bewegung hat zwei Fassungen.
      - `weigern=wackeln`: das heutige Wackeln um die senkrechte Achse, verstärkt (W25).
      - `weigern=ruetteln`: seitlicher Versatz in der Brettebene (W26), drei abklingende Ausschläge; die Lampe
        (`source`) entlang ihrer Strahlrichtung (der Strahl verdeckt den Versatz), alle anderen quer zum Blick der
        Kamera. Am Ende steht das Modell exakt in seiner Lage (wie heute `rotY`), auch nach einem Levelwechsel mitten
        in der Bewegung.
      - In beiden: Der Randblitz bleibt (W27). Dazu der Schlag (Teil 8), bei Zeigerart Finger eine rote Welle (W28)
        und in der App der Doppelimpuls (W31). Rot ist allein das «Nein».
      - Ton, rote Welle und Haptik hängen am selben Argument wie der Blitz (`blitz`): Ein Kristall, der mit seinem
        Rezept antwortet, bewegt sich nur (Glossar: Der rote Rand hiesse «geht nicht»).
      - **Unter der Führung** (Bedingungen, «Im Dorf leiser»): stumm, ohne rote Welle, ohne Haptik; die Bewegung
        bleibt, drehbare Elemente unter der Sperre weiter ohne Blitz.
      - Die rote Welle ist dieselbe Fläche wie der auslaufende Ring in der Farbe `FIXED_EDGE.color`. Feste Elemente
        durchlaufen `makeInteractive` nicht und die Vorwärm-Elemente `makeRefusing` nicht: siehe Bedingung
        «vorgewärmt».
      - Mit «weniger Bewegung» entfällt die Bewegung beider Fassungen; Randblitz und Ton bleiben.

- [ ] **8. Töne** (`ton.js`). Zwei neue Klänge, beide über `_bell`:
      - **Tonpaar der Drehung:** zwei Glastöne im Klang von `audio.rotate` (W23), der erste bei R+0, der zweite
        beim Einrasten (W15), über `when` geplant und nicht aus der Bildschleife. Vorwärts steigt das Paar, rückwärts
        fällt es. Kein dritter Ton (kein Klack), keine Tonhöhe nach Stellung.
      - **Schlag der Weigerung** (W24): kurz, trocken, deutlich anders als das Glas, nicht tadelnd, leiser als der
        Ton des Kristalls (`audio.hit`).
      Beide schweigen wie alle Töne bei Ton aus (`_bell`). `audio.rotate()` bleibt für die Geschichte.

- [ ] **9. Haptik in der Android-App** (`src/seite/haptik.js`, **vier Signale**; **letzter, abtrennbarer Teil
      dieses Auftrags:** nach allen anderen bauen, eigene Commits am Ende des Branchs). `haptik.einrasten()` (W29),
      `haptik.treffer()` (W30), `haptik.weigerung()` (W31), `haptik.geloest()` (W34), mit den festen Stufen von
      `@capacitor/haptics`, keine eigenen Millisekunden. Das Modul besteht seit dem Nachtrag der Vorarbeit als Stub
      mit diesen vier Namen. Einrasten und Weigerung ruft C selbst, `treffer` ruft B (`updateTargetGoals`),
      `geloest` ruft D (Akkord); die Aufrufer prüfen nichts, **alle Bedingungen stehen im Modul:** nur in der App,
      nur mit dem Schalter von C (`drehteile` mit `haptik`), nur bei Ton an.
      **Zwei Schritte.** (a) Jetzt: die vier Funktionen mit ihren Bedingungen, die eigenen Aufrufe, und so gebaut,
      dass sie im Browser still nichts tun. (b) Erst wenn der Nutzer die Bauumgebung für Android eingerichtet hat
      (auf diesem Rechner fehlt sie noch, `STAND.md`): `@capacitor/haptics` einbinden und am Gerät prüfen. Ohne
      (b) bleibt die Haptik auch in der App still, und der Rest von C ist für sich fertig.
      Nur in der App: nachgeladen wie `@capacitor/app` in
      `geschichte.js` (`if (import.meta.env.MODE === 'app') import(…)`); `tests/app.test.mjs` verlangt, dass die
      Browser-Fassung kein Capacitor enthält. Im Browser tun die vier Funktionen nichts. Die Haptik folgt dem
      Tonschalter (`audio.muted`), kein neuer Menüpunkt (offene Frage 7). Je Drehung genau ein Impuls, beim
      Einrasten; nie beim Drücken, nie beim Ziehen der Kamera.
      Einbinden: die Fassung von `@capacitor/haptics`, die zu `@capacitor/core` 8.6.2 passt, fest ohne `^` wie die
      übrigen; `npm run build:app` (führt `cap sync android` aus und schreibt `android/app/capacitor.build.gradle`
      und `android/capacitor.settings.gradle` neu), danach `npm run build`. Prüfen, ob das Manifest des Moduls die
      Berechtigung zum Vibrieren mitbringt; sonst in `android/app/src/main/AndroidManifest.xml` ergänzen.
      `tests/app.test.mjs` um eine Prüfung ergänzen (in der App vorhanden, im Browser nicht).

- [ ] **10. Schutz des Lösungsmoments** (Entscheid des Nutzers vom 21.12.2026; Sperr-Prädikat in `feld.js`).
      **Ein Zustand, keine Zeit:** gesperrt ab der Drehung, mit der die Logik gelöst meldet (`game.result.solved`
      nach `recomputeBeams` in `rotateElement`), bis die Tafel dieses Bretts steht. Abgeglichen mit D ist das ein
      Ausdruck ohne eigenen Speicher, gelesen an genau einer Stelle:
      `game.result.solved && !(flow.solved && celebration.panelShown)`. D hält dafür: `panelShown` wird im selben
      Bild falsch, in dem `flow.solved` wahr wird, und wahr im ersten Bild der Tafel; den Zeitpunkt verschiebt D mit
      P4b, der Ausdruck bleibt. In der Sperre dreht die Eingabe nichts, auch nicht
      über das lange Drücken (kein Füllring). Die Sperre gilt nur der Eingabe: `__prismaDebug.loese` (ruft
      `rotateElement` ohne Zeigerart) dreht weiter alle seine Elemente, auch wenn die Logik schon vor seiner letzten
      Drehung gelöst meldet; sonst änderten sich die gelösten Bilder der Proben. Frei bleiben Kamera, Neustart,
      Menü, Übersicht, Ton, «Überspringen» und Enter für «Weiter»; feste Elemente weigern sich wie heute.
      - Tippen auf ein drehbares Element in der Sperre: Druckzustand (Teil 2), sonst nichts (kein Ton, keine Haptik,
        kein Ring, kein Rot). Offene Frage 5.
      - `schutz=frei`: Mit der Tafel endet die Sperre. Dreht der Spieler danach weiter, bleiben Tafel und «Weiter»
        stehen (das Level ist gespeichert), eine laufende Lichtwelle läuft zu Ende, `flow.solved` bleibt, eine
        zweite Feier gibt es nicht. Dafür liefert `loesungBleibt()` in `feld.js` dann `true`; der Zweig «wieder
        verdreht» in `updateFlow` (D) fragt es schon.
      - `schutz=zu`: gesperrt, solange das Level gelöst ist, bis «Weiter» oder Neustart; `updateFlow` unverändert.
      - Ohne Schalter wie heute (ein Tippen dreht weg, die Tafel verschwindet).

- [ ] **11. Antwort auf zu frühe Tipps** (aus P4; `pickElement` und Prädikat). Während das Level heranwächst
      (`flow.state === 'in'`), wählt `pickElement` ein Element an, dessen Wachsen begonnen hat; es zeigt den
      Druckzustand, dreht nicht und weigert sich nicht. Während des Versinkens (`'out'`) bleibt alles wie heute.
      Schweben und Heben bleiben an `'play'` gebunden. Im Dorf antwortet nur, was die Führung zulässt
      (`rotatableOnly`); keine Freigabe vor `fuehrung.start`. Alle Sperren laufen über das eine Prädikat: Es
      unterscheidet «frei», «antwortet nur» (Aufbau, Lösungsmoment) und «zu». «Frei» im Aufbau ist allein
      `flow.bedienbar(el)` (D; in der Arbeitskopie von C also nie); «Wachsen begonnen» liest C an der Grösse des
      Modells, ohne neues Feld.

- [ ] **12. Proben.** `tests/interaction-probe.js`: prüft zusätzlich Druckzustand (nach `pointerdown`, vor
      `pointerup`), dass ein Ziehen ihn zurücknimmt, den Winkel nach der Ruhe (exakt das Ziel) und nach drei schnellen
      Klicks das Ziel; mit `schutz` den geschützten Lösungsmoment und was nach der Tafel gilt. `tests/wackel-probe.js`:
      misst je nach Variante den Ausschlag um die Achse oder den seitlichen Versatz und die Rückkehr in die Lage.
      Beide laufen ohne Schalter (alt) und mit (`QUERY=…` von `tests/screenshot.mjs`) grün.

## Wertetabelle

Regel der Spec: Wo das Konzept einen Wert nennt, gilt er; wo es nur auf einen Befund verweist, gilt der «bessere
Vorschlag des Prüfers» (bP), sonst der Vorschlag des Gutachters. Die Zeitleiste gilt vor allem. «Bestand» heisst: Wert
von heute, bleibt. Einheiten sind Welteinheiten; px sind Pixel der Oberfläche.

| Nr. | Was | Wert | Quelle |
|---|---|---|---|
| W1 | Strichring in Ruhe | Stufe 1,0; das ist der heutige Faktor 0,85 in `updateHover`, alle Stufen sind Vielfache davon | spec.md Helligkeitsleiter; Bestand `eingabe.js` |
| W2 | Strichring beim Schweben | 1,4 (heute rund 1,47) | spec.md Helligkeitsleiter |
| W3 | Strichring beim Drücken | 1,8 | spec.md Helligkeitsleiter und Zeitleiste |
| W4 | Ringblitz beim Einrasten | 2,5 für 120 ms | spec.md Helligkeitsleiter; animation B1 bP |
| W5 | laufender Puls (Lichtwelle, Neustart) | 1,8 für 120 ms; ruft D über `u.ringblitz(verzug)` | spec.md Helligkeitsleiter; Dauer: Zeitleiste des Lösungsmoments |
| W6 | Schwebe-Hebung des Tellers | 0,04 | spec.md Zeitleiste; steuerung E7 bP |
| W7 | Dauer des Hebens | 120 ms, feste Kurve | steuerung E7 bP; technik.md P3 (sollte) |
| W8 | Senken beim Drücken | auf 0 in 60 ms | spec.md Zeitleiste; steuerung E1 |
| W9 | Rücknahme bei Abbruch | 120 ms | steuerung E1 Vorschlag (3); art-director.md P3 |
| W10 | langes Drücken löst aus | 450 ms (Bestand, `INPUT.longPressMs`) | spec.md Zeitleiste; steuerung E2 |
| W11 | Füllring, Halbmesser | 36 px | spec.md Zeitleiste; steuerung E2 bP |
| W12 | Füllring beginnt | nach 120 ms | spec.md Zeitleiste; steuerung E2 bP |
| W13 | Füllring, Strich | wie `.fz-ring`: weiss, 3 px (Bestand) | steuerung E2 Vorschlag (a) «dieselbe Form»; `oberflaeche.css` |
| W14 | Füllring verschwindet | in 120 ms | animation B10 Vorschlag 3 (vom Prüfer nicht geändert) |
| W15 | Einrasten: erster Durchgang durchs Ziel, Start des neuen Strahls | R+70 ms; `ROTATE.beamDelay` 0,07 s (heute 0,17) | spec.md Zeitleiste |
| W16 | Scheitel der Feder | R+90 ms | spec.md Zeitleiste; animation B1 bP |
| W17 | Überschwingen | 0, 3 oder 5 Grad (Schalter) | spec.md Zeitleiste und «An der Vorschau» |
| W18 | Drehteil ruht | R+340 ms (heute `ROTATE.duration` 0,26 s) | spec.md Zeitleiste; animation B1 bP |
| W19 | auslaufender Ring, Maus | Halbmesser 0,5 auf 0,8 in 200 ms, auslaufende Kurve | spec.md Zeitleiste; animation B1 bP |
| W20 | auslaufender Ring, Finger | bis 1,1 in 350 ms | spec.md Zeitleiste |
| W21 | Ringblitz und Ring bei schnellen Folgen | höchstens alle 200 ms | spec.md Rangordnung |
| W22 | alles still ohne Treffer | spätestens R+520 ms | spec.md Zeitleiste |
| W23 | Tonpaar, Klang | wie `audio.rotate`: Töne aus `GLASS_HZ`, Teiltöne, Abklingzeit und Lautstärke von heute | steuerung E1 bP; Bestand `ton.js` |
| W24 | Schlag der Weigerung | Doppelschlag um 500 bis 700 Hz, je 60 ms, fast ohne Hall | animation B7 bP |
| W25 | Weigerung «wackeln» | Ausschlag 0,22 rad (heute 0,1); Dauer und Zahl der Schwingungen Bestand (`WEIGERN`) | steuerung E4 bP |
| W26 | Weigerung «ruetteln» | Versatz 0,09, 0,05 und 0,025 bei 9 Hz über 360 ms | animation B7 bP |
| W27 | Randblitz | Bestand (`WEIGERN.blitz`) | animation B7 bP («Der Randblitz bleibt») |
| W28 | rote Welle | Grösse und Dauer wie W20, Farbe `FIXED_EDGE.color`; nur Zeigerart Finger | steuerung E4 bP («dieselbe Welle in Rot»); spec.md Zeitleiste (Einheiten statt Pixel) |
| W29 | Haptik Einrasten | Stufe «leicht» | spec.md Zeitleiste; steuerung E5 bP (Stufen des Moduls) |
| W30 | Haptik Treffer | Stufe «mittel» | spec.md Zeitleiste |
| W31 | Haptik Weigerung | Doppelimpuls: zweimal «mittel», Abstand 40 ms | animation B10 bP (Doppelimpuls); animation B7 Vorschlag (Abstand); steuerung E5 bP (Stufen) |
| W32 | Einrasten im Dorf | halbe Stärke (Faktor 0,5; worauf: offene Frage 3) | spec.md Leitplanken |
| W33 | Zieh-Schwellen und Toleranz des Fingers | Bestand (`INPUT`) | steuerung, Stärken |
| W34 | Haptik «gelöst» | die Erfolgsmeldung des Moduls (`Haptics.notification`, Typ Erfolg); surrt sie auf dem Poco, einmal Stufe «schwer» | spec.md Zeitleiste des Lösungsmoments (nennt nur das Signal); steuerung E5 bP (nur Stufen des Moduls); die Stufe selbst ist eine Vorgabe ohne Quelle |

### Widersprüche der Quellen und wie sie gelöst sind

- **Überschwingen:** animation B1 bP 5 Grad bei jedem Klick, steuerung E1 bP höchstens 3 Grad nur am Ende einer Folge.
  Zeitleiste: höchstens 5 Grad, Wert an der Vorschau (W17); «nur am Ende der Folge» gilt (Rangordnung).
- **Auslaufender Ring:** steuerung E4 bP 22 auf 38 px in 350 ms, animation B1 bP 0,5 auf 0,8 Einheiten in 200 ms,
  animation B10 Vorschlag bis 1,1 in 280 ms. Zeitleiste: ein Ring in Einheiten (W19, W20); die Welle in Pixeln entfällt.
- **Start des Strahls:** animation B1 0,11 s, technik.md 0,09 bis 0,11 s. Zeitleiste: beim Einrasten (W15).
- **Ton:** animation B1 bP Glaston plus Klack bei 90 ms und Tonhöhe nach Stellung, steuerung E1 bP Tonpaar im Abstand
  von 40 ms. Zeitleiste: Tonpaar, zweiter Ton beim Einrasten; kein Klack, keine Tonhöhe nach Stellung.
- **Vorwegnahme:** animation B1 bP zwei Bilder Gegendrehung, steuerung E1 Senken um 0,03 für Maus und Finger.
  Zeitleiste: nur das Senken aus der Schwebe-Hebung am Desktop; keine Gegendrehung.
- **Füllring:** steuerung E2 Vorschlag 40 px und Wiederholen alle 320 ms, animation B10 füllt den Strichring.
  Zeitleiste und technik.md: DOM-Ring (W11), kein Wiederholen.
- **Schweben:** steuerung E7 bP hebt «das Element», technik.md nur den Teller-Knoten mit eigener Kurve. Es gilt
  technik.md (Schatten, Trefferzylinder).
- **Weigerung, Bewegung:** steuerung E4 bP 0,22 rad, animation B7 bP Rütteln, spielfluss Z11 bP 0,15 rad in 0,5 s
  (von P3 nicht genannt, aber Empfehlung in nutzer.md). Gebaut: die zwei von P3 genannten (offene Frage 8).
- **Weigerung, Ton:** steuerung E4 bP «dumpf», animation B7 Vorschlag 110 Hz, B7 bP trocken um 500 bis 700 Hz, weil
  der Lautsprecher des Handys Tiefes nicht wiedergibt. Es gilt B7 bP (W24).
- **Weigerung unter der Führung:** animation B7 bP halbe Lautstärke, spec.md «stumm und ohne rote Welle». Es gilt
  spec.md; «ohne Haptik» aus nutzer.md P3.
- **Rote Welle:** spec.md nennt kein Gerät, steuerung E4 bP und technik.md nur Geräte mit Finger. Gebaut: nur Finger.
- **Haptik der Weigerung:** animation B7 bP Doppelimpuls je 20 ms, steuerung E5 bP nur Stufen des Moduls, steuerung
  E4 bP «ein Stoss». Gebaut: Doppelimpuls aus Stufen des Moduls (W31), ohne eigene Millisekunden.
- **Haptik der Drehung:** animation B10 Vorschlag «Drehen 6 ms, Einrasten nichts». Zeitleiste: ein Impuls beim
  Einrasten.
- **Folgeklicks:** steuerung E1 (Risiko) nennt 150 ms als Schwelle. Es gilt technik.md: Jeder Klick in eine laufende
  Drehung übernimmt die Geschwindigkeit, die unterbrochene Drehung schwingt nicht über.
- **Tippen in der Sperre:** steuerung U-G1 Druckzustand mit leisem Ton, technik.md Druckzustand ohne Drehen,
  art-director.md kein Druckzustand und Leiste sofort nach dem Akkord. Gebaut: technik.md (offene Frage 5).
- **Nach der Tafel:** technik.md empfiehlt «gesperrt», spec.md, nutzer.md und art-director.md «weiterdrehen erlaubt».
  Gebaut: beide (`?schutz`), Empfehlung der Spec.

## Bedingungen

- **Rangordnung** (spec.md, wörtlich): «Drehung: genau ein Lichtakzent, zwei Töne, ein Haptik-Impuls. Keine Teilchen,
  nichts über der Bloom-Schwelle ausser dem Ringblitz.» Der Lichtakzent ist das Einrasten (Ringblitz und
  auslaufender Ring im selben Bild). Der Druckzustand ist ein Zustand, kein Akzent.
- **Schnelle Klickfolgen** (spec.md): Ringblitz und auslaufender Ring höchstens alle W21, Überschwingen nur am Ende
  der Folge. Die Feder schaukelt nicht auf; nach der Folge steht das Drehteil exakt auf dem Ziel.
- **Im Dorf leiser** (spec.md): Auf einem Brett der Führung (`fuehrung.fuehrt(game.levelIndex)`, nicht
  `fuehrung.aktiv()`: Die Führung endet schon in `fuehrung.gedreht` der lösenden Drehung) das Einrasten in halber
  Stärke (W32), die Weigerung stumm, ohne rote Welle, ohne Haptik.
- **Die strikte Sperre der Führung bleibt** in allen Schritten: `fuehrung.darf` und `fuehrung.vorrang` bleiben, wo
  und wie sie sind; unter der Sperre weigern sich auch drehbare Elemente, ohne Blitz.
- **Weniger Bewegung** (spec.md): Mit der Systemeinstellung entfallen Feder (dann `drehen=0`) und die Bewegung der
  Weigerung; es bleiben Ringblitz und Ton. Gelesen über `wenigerBewegung()` aus `konfiguration.ts` (Nachtrag der
  Vorarbeit; dieselbe Abfrage nutzen A und D). Offene Frage 11.
- **Schatten nur, solange sich die Höhe ändert.** Während der Drehung und der Weigerung wie heute je Bild.
- **Neue Flächen vorgewärmt, kein neues Programm.** Auslaufender Ring und rote Welle haben dieselbe Materialart und
  dieselben Schalter wie der heutige Lichtkreis (Farbe ist ein Uniform), hängen mit endgültigen Parametern unsichtbar
  an der Szene oder entstehen in `makeInteractive` (das durchlaufen die Vorwärm-Elemente) und stehen in `u.warmup`.
  Nachweis: `renderer.info.programs` ist vor und nach dem ersten Ring und der ersten roten Welle gleich lang.
  Geteilte Geometrien und Materialien in `SHARED_GEOMETRIES` eintragen bzw. nicht unter ein Element hängen:
  `disposeTree` gibt sonst beim Levelwechsel frei, was geteilt ist. Ebene `LAYER_NO_REFLECT`, `raycast` leer.
- **Kein zusätzlicher Durchgang je Bild, kein Zeichenaufruf in Ruhe:** Ring und Welle sind nur sichtbar, solange
  sie laufen. Kein neues Licht, kein Wechsel von `map`, `side` oder einem Wert, der ein Programm ändert.
- **Weckstellen über das Register** (`sceneLoop.weckstelle`, Vorarbeit): je eine für Druckzustand und Tellerkurve
  («Druck»), Einrasten samt `u.ringblitz`, Ring und roter Welle («Einrasten») und `u.zeigt` («Zeigt»); je Name
  einmal eingetragen. Jede kurze Antwort weckt (`sceneLoop.wake`) und meldet sich
  ab, sobald sie fertig ist; nach W22 steht keine mehr an. Der Füllring ist CSS und braucht keine.
- **Kein Heben beim Finger.** Kein Ton und keine Haptik beim Drücken (mit der Toleranz des Fingers beginnt fast
  jedes Wischen an der Kamera auf einem Element).
- **Würfel-Level** laufen unverändert: Bewegung und Licht dort wie heute (offene Frage 12); `cube-click` bleibt grün.
- **Namen und Kommentare** deutsch und nach `CONTEXT.md`; wo `// @ts-check` oder `.ts` gilt, bleibt `typecheck` grün.

## Was fest bleibt (spec.md, wörtlich die betroffenen Punkte)

- «Regel „rund und weiss dreht, eckig und rot steht fest“»
- «rote Linie der festen Sockel in Lage, Breite und Farbe (07.10.)» und «Höhen der Sockel»
- «Zeichnung der Zeigehand („Wahl B“)» (der Füllring übernimmt nur die Form ihres Rings)
- «strikte Sperre der Führung in allen Schritten (14.11.)»
- «Rezept-Schild», «Farbring der Kristalle», «Bloom», «Lichtwellen der fünf Bretter (ab ihrem Start unverändert)»
- aus den Leitplanken: «Kein zusätzlicher Durchgang je Bild, nach jeder Bewegung Ruhe (ADR 0009). Kurze Antworten
  stehen in der Weckliste, dauerhafter Schmuck nicht.»

Abgenommen ist auch das heutige Wackeln (0,1 rad, 0,42 s): Es bleibt ohne Schalter, bis der Nutzer wählt.

### Glossar, wenn der Nutzer das Rütteln wählt

`CONTEXT.md` ändert nicht dieser Auftrag, sondern wer nach der Wahl zusammenführt. Nachzuführen sind dann:
- **Weigerung:** «wackelt beim Antippen kurz» wird «rüttelt kurz seitlich (die Lampe entlang ihres Strahls)»; dazu
  neu der Schlag, die rote Welle bei Berührung und der Doppelimpuls in der App; «Ein Kristall (Ziel) wackelt ohne
  Blitz» wird «rüttelt ohne Blitz, ohne Ton und ohne Welle».
- **Sperre:** «(Wackeln ohne Blitz, kein Zug, keine Drehung)» wird «(Rütteln ohne Blitz, stumm, ohne rote Welle, …)».
- Kommentare in `feld.js` (`WEIGERN`, `weigern`, `animateWeigern`) und der Kopf von `tests/wackel-probe.js`.
- Wählt er das verstärkte Wackeln, kommen nur Ton, rote Welle und Haptik in die beiden Einträge.
- Unabhängig davon neu im Glossar, wenn P3 angenommen ist: Druckzustand, Einrasten, Füllring, Schutz des
  Lösungsmoments; in ADR 0009 die Regel der Weckliste; «Drehteller … sehen überall gleich aus» bleibt wahr.

## Nicht in diesem Auftrag

Komet, Abfliessen, Blitze an Umlenkungen (B); Einschlag am Kristall, Fasen, Kopfschiene (A); Feier, Tafel,
Levelwechsel, «bedienbar, sobald es selbst steht» (D); Knopf «Rückgängig», Taste Z, die Geste zum Zurückdrehen als
Hinweis nach fünf Tipps, Verzeih-Regel für verrutschte Tipps, Kamera (Rasten, Schwung, «Sicht zurück»), Druckzustand
der Knöpfe, Tastatur und Gamepad (zurückgestellt oder spätere Wellen); ein Schalter «Vibration» im Menü.

## Tests (gezielt, Regel «Gezielt prüfen» in `CLAUDE.md`)

Alles über `tools/leise.sh`. In der Arbeitskopie fehlt `.claude/settings.local.json`: `PRISMA_GPU=Intel` beim Aufruf
setzen. Bildvergleich nur Deutsch. **Keine Referenzbilder schreiben**, nichts unter `tests/bildvergleich/` anfassen.

**Der Umsetzer** (leichte Läufe, `LEISE_ART=leicht`):
- `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/alle.mjs rezept testschnittstelle typecheck app`
  und der neue Node-Test der Drehkurve (in `tests/alle.mjs` eingetragen).
- `PRISMA_GPU=Intel LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 1800 node
  tests/bildvergleich.mjs --gpu --sprache de --nur dorf,welt-1-2` muss **grün bleiben** (ruhende Ansichten ändern
  sich nicht). Ein einzelnes rotes Dorf-Bild einmal wiederholen (`--jobs 1`, ohne `LEISE_ART`), bevor es zählt.
- Die drei Proben über `tests/screenshot.mjs`, je ohne Schalter und mit (`QUERY='drehen=5&weigern=ruetteln&schutz=frei'`,
  dazu `weigern=wackeln` und `schutz=zu`):
  `LEISE_ART=leicht LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 600 node tests/screenshot.mjs
  interaction 1440 900 800 "$(cat tests/interaction-probe.js)"`, ebenso `wackeln 1440 900 300` mit
  `tests/wackel-probe.js` (auch als Handy: `MOBILE=1 DPR=3 … wackeln-handy 393 852 300`) und `cube-click 1440 900 500`
  mit `tests/cube-click-probe.js` (unverändert; ihr Level liegt im Vorrat, Vorgehen im Kopf der Datei).

**Nur der Reviewer:**
- denselben Bildvergleich in SwiftShader (ohne `--gpu`), leicht;
- allein (ohne `LEISE_ART`): `GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30 900 node tests/geschichte-probe.mjs
  --dorf` (langes Drücken, Weigerung unter der Sperre; die Probe kennt keinen Schalter und prüft damit, dass «alt»
  unverändert ist) und `GPU=1 LEISE_MAX_CPU=100 LEISE_CPU=100 sh tools/leise.sh timeout -k 30 900 node
  tests/ruhetakt-probe.mjs --nur ruhe` (Drehen und Lösen: Ruhe kehrt zurück, keine Meldung «Weckstelle fehlt»).
  Eine einzelne Lücke über 100 ms zählt nur, wenn sie auf der Basis nicht kommt (`CLAUDE.md`).

## Arbeitsweise

- Eigene Arbeitskopie, abgezweigt von `feature/aussehen` **nach** der Vorarbeit:
  `git worktree add ../prisma.worktrees/drehen -b feature/aussehen-drehen feature/aussehen`, dort `npm ci`.
- Commits im Branch sind erlaubt (je Teil einer, deutsch, im Stil des Verlaufs). **Kein Merge, kein Push.**
- Zusammengeführt wird später in der Reihenfolge Vorarbeit, A, B, C, D; Referenzen schreibt, wer zusammenführt.
- `bilder/` und `.scratch/aussehen/uebergabe/` im Projektordner nicht anfassen; neue Szenen kommen in eine **neue**
  Datei unter `uebergabe/werkzeug/` (unten).

## Lieferung für die Vorschau

Filme **vorher und nachher aus denselben Drehbüchern**, je in Handygrösse (`hoch`) und am Desktop (`desktop`). Das
Werkzeug liegt nur im Projektordner (nicht in Git) und nimmt mit `WT=<pfad>` die Arbeitskopie auf:

`WT=C:/workspace/custom/prisma.worktrees/drehen ZIEL=drehen-<fassung> PRISMA_SCHALTER='drehen=5' LEISE_ART=leicht sh
tools/leise.sh node .scratch/aussehen/uebergabe/werkzeug/film.mjs <drehbuch> [hoch]` (höchstens zwei Filme
gleichzeitig, Rechner wach lassen). «Vorher» ist dieselbe Arbeitskopie ohne `PRISMA_SCHALTER`; das zeigt zugleich,
dass Alt unverändert ist.

- Drehbücher `bedienung` und `uebung-1`, je vorher und nachher. Fassungen nachher: `drehen=0`, `3`, `5`; für die
  Weigerung `weigern=wackeln` und `ruetteln` (in `bedienung` die Marke `fest`, in `uebung-1` der Schritt mit dem
  festen Spiegel und ein Fehltipp unter der Sperre); `schutz=frei` und `zu`.
- Die Schalter gibt `PRISMA_SCHALTER` mit (die Werkzeuge laden `tools/spielserver.mjs` aus der Arbeitskopie).
  `bedienung` zeigt weder schnelle Folgen noch das lange Drücken auf dem Handy, ein Tippen in der Sperre oder im
  Aufbau; sein Tippen auf dem Handy hält den Finger nicht. **Die bestehenden Dateien unter `uebergabe/werkzeug/`
  ändert kein Auftrag** (sie liegen ausserhalb von Git, nur im Projektordner, und alle vier nutzen sie gleichzeitig).
  Darum legt der Umsetzer **neue** Dateien an, mit dem Namen des Auftrags vorn, etwa `drehen-folgeklicks.mjs`: Sie
  importieren `spiel.mjs`, nehmen aus `film.mjs` als Kopie, was sie zum Aufnehmen brauchen, und bringen ein Halten
  mit Dauer und die Szenen mit (einzelne Drehung vor und zurück, vier schnelle Tipps, langes Drücken, Abbruch durch
  Ziehen, Weigerung an Lampe und festem Spiegel, lösender Zug mit sofortigem Tippen danach, Tippen nach der Tafel,
  Tippen im Aufbau nach dem Neustart), mit einer Marke je Szene. Aufnahme mit `WT=<pfad>` und `PRISMA_SCHALTER`;
  im Bericht nennen.
- **Lückenlos mit 60 Bildern je Sekunde:** In `zeiten.json` darf von 0,1 s vor R bis 0,9 s nach R kein Abstand
  liegen, der ein ausgelassenes Bild bedeutet. Sonst die Aufnahme wiederholen (allein, ohne zweiten Film).
- **Kontaktbögen der Drehung Bild für Bild** (`blatt.mjs <filmordner> <aus.jpg> <von s> <bis s> <schritt s> <spalten>
  <massstab> [x,y,w,h]`): je Fassung und Grösse ein Bogen mit einem Bild je Schritt von R bis zur Ruhe, Ausschnitt um
  das Element, dazu je einer für Druckzustand und Füllring, Weigerung (beide Varianten) und den geschützten
  Lösungsmoment.
- Im Bericht: die Pfade, je Film die Marken, und die Adressen mit Schaltern für das Poco.

## Beobachtungsfragen für das Poco F4 GT (Ja oder Nein)

Im Browser über die Adresse mit Schaltern; die Haptik nur in der App (offene Frage 7).

**Druckzustand**
- Siehst du beim Auflegen des Fingers, noch vor dem Loslassen, dass das Element antwortet?
- Bleibt ein Wischen an der Kamera, das auf einem Element beginnt, ohne Ton, ohne Ring und ohne Impuls?

**Feder** (je mit 0, 3 und 5 Grad)
- Siehst du auf dem Poco überhaupt einen Unterschied zwischen 0 und 5 Grad?
- Wirkt die Drehung schwerer als heute, ohne verspielt zu sein?
- Passt der Strahl in jedem Moment zum Spiegel (kein Knick am Glas)?
- Vier schnelle Tipps auf denselben Spiegel: Dreht er ruhig bis ans Ziel, ohne zu zappeln?

**Einrasten**
- Kommt nach dem Abheben ein Ring unter dem Finger hervor, sodass du siehst, welches Element gedreht hat?
- Bleiben die Nachbarelemente dabei erkennbar (der Ring wirkt nicht wie eine Auswahl)?
- Ist das Brett bei schnellen Tipps ruhig (kein Flackern)?

**Füllring**
- Siehst du beim Halten den Ring um den Finger sich füllen, und dreht das Element genau dann zurück, wenn er voll ist?
- Bleibt ein normales kurzes Tippen ohne störenden Ring?
- In der Übung mit dem Zurückdrehen: Stehen der Ring der Zeigehand und dein Ring nie störend übereinander?

**Weigerung** (je `wackeln` und `ruetteln`)
- Bemerkst du das «Nein» eines festen Elements, ohne genau hinzuschauen?
- Liest sich das Rütteln klarer als das verstärkte Wackeln?
- Bleibt bei der Lampe der Strahl am Gehäuse?
- Im Dorf: Bleibt ein Fehltipp ohne Ton und ohne Rot, also ohne Tadel?

**Töne**
- Hörst du am Tonpaar, ob du vorwärts oder rückwärts gedreht hast?
- Klingen acht schnelle Drehungen noch angenehm?
- Hörst du den Schlag der Weigerung über den Lautsprecher des Poco, und klingt er klar anders als das Drehen?

**Haptik** (App)
- Spürst du je Drehung genau einen Impuls, im Moment des Einrastens?
- Tickt er (statt zu surren)?
- Unterscheidest du die Weigerung (doppelt) vom Drehen (einfach), ohne hinzusehen?
- Bleibt die Hand ruhig, wenn du nur die Kamera drehst oder den Finger auflegst?
- Mit Ton aus bleibt auch die Haptik aus: Ist das so richtig?

**Schutz des Lösungsmoments und frühe Tipps**
- Tippst du gleich nach dem lösenden Zug weiter: Bleibt die Lösung stehen?
- Wirkt ein Element, das in dieser Zeit nur aufleuchtet und nicht dreht, wie ein Fehler?
- Mit `schutz=frei`: Bleibt «Weiter» stehen, wenn du nach der Tafel weiterdrehst, und ist das richtig so? (Sonst
  `schutz=zu`.)
- Antwortet ein Element sichtbar, das du während des Aufbaus antippst?

**Im Dorf**
- Ist das Einrasten in Übung 1 leiser als in einer Welt, und stört es dort nicht (am 14.11. hast du das Funkeln je
  Schritt entfernt)?

**Am Desktop** (nicht Poco): Hebt sich der Teller beim Überfahren sichtbar, und bleibt das Brett ruhig, wenn du mit
der Maus quer darüber fährst?

## Abnahme

- Ohne Schalter: Verhalten wie heute; `interaction`, `wackeln`, `cube-click` und der Bildvergleich
  `--nur dorf,welt-1-2` grün ohne neue Referenzen; die Node-Tests grün.
- Mit Schaltern: beide Proben grün in allen Varianten; die Kontaktbögen zeigen die Zeitleiste (Einrasten im Bild bei
  W15, Scheitel bei W16, Ruhe bei W18 exakt auf dem Ziel, Ringblitz genau W4 lang); nach W22 ruht die Schleife, keine
  Meldung «Weckstelle fehlt»; kein neues Programm.
- Rangordnung eingehalten: je Drehung ein Lichtakzent, zwei Töne, ein Impuls.
- `git diff --stat` gegen den Abzweig zeigt nur die Dateien aus «Was C besitzt»; `levelfluss.js` ist nicht dabei.
- Der Umsetzer berichtet je Teil: was gebaut ist, wo er abgewichen ist und warum, jeden Wert, den er selbst wählen
  musste (offene Fragen), die Antworten auf die Prüfaufträge darin, und die Pfade der Filme und Bögen.
- Ein Agent ist nur der Vorfilter. Die Abnahme macht der Nutzer an der Vorschau und am Poco.

## Offene Fragen

Der Umsetzer baut mit der genannten Vorgabe weiter und fragt nicht zurück; er nennt die Stelle im Bericht.

**Geklärt durch die Koordination (22.12.2026)**
1. **Was hängt an `u.teller`?** Der Nachtrag der Vorarbeit hängt die 45°-Marken des Spiegels in `u.teller`. C hebt
   `u.teller`, `u.pivot` und den eigenen Strichring gemeinsam um denselben Betrag; A hängt neue Teile in `u.teller`
   oder `u.pivot`. Im Kontaktbogen prüfen, ob der Versatz des Drehteils gegen den Strahl sichtbar ist (steuerung E7,
   Risiko).
2. **Werkzeuge:** `PRISMA_SCHALTER` kommt mit dem Nachtrag der Vorarbeit; bestehende Dateien unter
   `uebergabe/werkzeug/` ändert niemand, neue Szenen kommen in neue Dateien (Lieferung).
3. **Haptik beim Treffer und beim Lösen:** B ruft `haptik.treffer()`, D ruft `haptik.geloest()`; C baut beide im
   Modul (Teil 9).

**Der Nutzer entscheidet (über die drei Entscheide an der Vorschau hinaus)**
4. **«Ohne» Feder** ist in den Quellen nicht bestimmt. Vorgabe: neue Zeitleiste ohne Scheitel (Ankunft bei W15); die
   heutige Kurve bleibt als «alt» daneben sichtbar.
5. **Tippen in der Sperre:** Vorgabe Druckzustand ohne Drehen (technik.md). art-director.md will keinen
   Druckzustand und stattdessen nach dem Akkord die Leiste sofort (das wäre ein Eingriff bei D); steuerung U-G1
   will dazu einen leisen Ton, nennt aber keinen.
6. **Nach der Tafel mit `schutz=frei`:** Vorgabe: Die ganze Tafel bleibt stehen. steuerung U-G1 will «nur Feier und
   Statistik zurücknehmen, den Knopf lassen»; das bräuchte einen Eingriff in `ui.js`.
7. **Haptik:** (a) Vorgabe: folgt dem Tonschalter (animation B10 bP, nutzer.md); wer stumm spielt, spürt dann
   nichts. steuerung E5 bP will einen Schalter im Menü. (b) In der App gibt es keine Adresse: Für den Test auf dem
   Poco braucht es einen Bau der App mit fest eingeschalteten Schaltern (Vorschlag: eine Variable beim Bau, die das
   Schalter-Modul als Vorgabe liest; `vite.config.mjs` gehört keinem Auftrag: Das macht, wer zusammenführt, sobald
   die Bauumgebung steht), und auf diesem Rechner fehlt die Bauumgebung für Android noch (`STAND.md`). Bis dahin
   gilt Schritt (a) von Teil 9. (c) Kein Rückfall über `navigator.vibrate` im Browser (spec.md: nur
   App); der heutige Aufruf beim langen Drücken bleibt ohne Schalter, wie er ist. (d) Ob das Modul die
   Systemeinstellung beachtet und ob die Stufen auf dem Poco ticken statt surren, zeigt nur das Gerät. (e) Die
   Stufe für «gelöst» (W34) nennt keine Quelle; sie ist eine Vorgabe.
8. **Verstärktes Wackeln:** gebaut mit W25 (steuerung E4). nutzer.md empfiehlt 0,15 rad in 0,5 s (spielfluss Z11);
   das wäre eine dritte Fassung.
9. **Zieh-Schwelle:** steuerung E4 bP hebt sie von 10 auf 14 px, wenn die Berührung auf einem drehbaren Element
   beginnt. P3 zählt das nicht auf; nicht gebaut.

**Werte, die die Quellen nicht nennen** (Umsetzer wählt in der genannten Grenze und nennt den Wert im Bericht)
10. **Helligkeitsleiter gegen Bestand:** (a) Der heutige Puls zu Levelbeginn (`startPulse`) erreicht rund das
    3,6-Fache der Ruhe und liegt über dem Einrasten; die Leiter nennt ihn nicht. Vorgabe: bleibt, wie er ist.
    (b) W3 liegt rechnerisch knapp über der Bloom-Schwelle (Helligkeit rund 1,07 bei Schwelle 1,0), die Rangordnung
    erlaubt das nur dem Ringblitz. Vorgabe: Die Leiter gilt; im Kontaktbogen prüfen, ob beim Drücken ein Hof
    entsteht, und melden.
11. **Weniger Bewegung:** spec.md nennt Feder und Rütteln als entfallend, Ringblitz und Ton als bleibend. Für
    auslaufenden Ring, rote Welle, Heben, Senken und Füllring sagt sie nichts. Vorgabe: Sie bleiben.
12. **Würfel-Level:** Vorgabe: Feder, Ringe, Heben und die neue Weigerung gelten dort nicht (Drehung wie heute);
    Töne, Haptik, Druckzustand am Strichring und der Schutz des Lösungsmoments gelten überall.
13. **Im Dorf «halbe Stärke» (W32):** Vorgabe: halbiert werden die Überhöhung des Ringblitzes über die Ruhe, die
    Helligkeit des auslaufenden Rings und die Lautstärke des zweiten Tons; der Impuls bleibt («leicht» ist die
    kleinste Stufe). Der Ringblitz liegt damit unter W3: im Film von `uebung-1` zeigen.
14. **Tonpaar:** Welche zwei Töne aus `GLASS_HZ` und wie laut der zweite ist, steht nirgends. Vorgabe: erster Ton
    zufällig wie heute, zweiter die Nachbarstufe darüber bzw. darunter, gleich laut. **Schlag:** Lautstärke (unter
    `audio.hit`) und Abstand der zwei Schläge nach Gehör. Beides entscheidet die Hörprobe am Poco.
15. **Auslaufender Ring:** Die Quellen nennen Grösse und Dauer, keine Helligkeit. Vorgabe: Teil 4. Ob «0,5» den
    Halbmesser meint, ist Auslegung (der heutige Lichtkreis hat seinen hellsten Kreis bei rund 0,43).

## Comments

- 22.12.2026 (Fable, Abgleich mit 02, 03 und 05; Übersicht `00-nahtstellen.md`): C ändert `levelfluss.js` nicht
  mehr; «weiterdrehen mit stehendem Weiter» läuft über `loesungBleibt()` in `feld.js`. `eingabeFrei(el)` fragt
  `flow.bedienbar(el)`, Drehen im Aufbau nutzt `flow.strahlVerzug()`, das Ende der Sperre ist
  `flow.solved && celebration.panelShown`. Der Ringblitz für D heisst `u.ringblitz(verzug = 0)`, feste Elemente
  haben keinen. C bewegt `u.teller`, `u.pivot` und den Strichring gemeinsam. Die Haptik hat vier Signale (neu
  «gelöst», W34), B und D rufen sie, und sie ist der letzte, abtrennbare Teil. Schalter über `PRISMA_SCHALTER`,
  Sammelschalter `drehen=neu`; bestehende Werkzeuge bleiben unberührt, neue Szenen in `drehen-….mjs`. Neu genannt:
  die Ladekette für Module unter `src/seite/` und die Namen `src/drehkurve.js`, `tests/drehkurve.test.mjs`.
- 22.12.2026 (Fable): Am Code gegenüber dem Umsetzungsschnitt anders vorgefunden: (1) Die Vorarbeit entstand,
  während dieses Ticket geschrieben wurde (uncommittet im Projektordner). Ihre Namen sind hier übernommen:
  `eingabeFrei()` in `feld.js`, `sceneLoop.weckstelle(name, pruef)`, `u.teller` und `u.tellerRadius` aus
  `stelleAufSockel`. Nach ihrem Abschluss gegen den Vertrag oben in `elemente.js` prüfen. (2) Der Umsetzungsschnitt
  nennt für C keine Dateien der Haptik (`package.json`, `android/`, `tests/app.test.mjs`, neues Modul); sie stehen
  jetzt oben. (3) «Weiterdrehen mit stehendem Weiter» braucht den Zweig «wieder verdreht» in `updateFlow` (D).
  (4) `u.teller` allein genügt im heutigen Aufbau nicht (offene Frage 1). (5) Die rote Welle fester Elemente kann
  nicht in `makeRefusing` vorgewärmt werden und `schleife.js` gehört A: darum eine geteilte Fläche. (6) «Im Dorf»
  lässt sich nicht an `fuehrung.aktiv()` festmachen. (7) Das Filmwerkzeug kennt keine Schalter und kein Halten.
- 22.12.2026 (Fable): Die Namen der Schalter sind ein Vorschlag; `?drehteile` ist nicht in der Spec und darf
  entfallen, wenn die Vorschau die Teile anders einzeln zeigt.
