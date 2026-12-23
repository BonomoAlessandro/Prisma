# 07: P6a «Knöpfe und unterer Rand» (Zustände, Bausteine, Kapsel, Schaltermodul der Welle 2)

**Spec:** ../spec.md («Handy zuerst», Tabelle «Der untere Rand als ein Stück», Paket P6a) · Befunde:
../gutachten/oberflaeche.md (G2, G3, G8), ../gutachten/steuerung.md (E8), ../gutachten/animation.md (B6),
../gutachten/welle-1/oberflaeche.md («zur 8» 2 und 3, Neu 3, 4, 6), ../gutachten/welle-1/steuerung.md («zur 8» 5)

**Status:** ready-for-agent

**Blocked by:** nichts (Basis `feature/aussehen` @ 536c3c9)

**Blocks:** 08 (P6b braucht Schaltermodul, Bausteine und die Kapsel), dazu P7 und P5 (Bausteine)

**Nahtstellen der Welle 2:** `06-welle-2-nahtstellen.md` (gilt vor diesem Ticket, wo beide sich widersprechen)

## Worum es geht

Am Poco antworten die Knöpfe heute nicht: Der Daumen verdeckt den Knopf, nichts gibt nach, und nach dem Tippen bleibt
er hell, weil der Schwebezustand am Handy hängen bleibt. Die vier Zeichen unten rechts stehen ohne Fläche auf dem
Bild und gehen auf Sand und Lava unter. P6a gibt **jedem** Knopf einen gedrückten Zustand und einen Ring am
Tipp-Punkt, fasst die vier Zeichen in eine Glaskapsel, rückt «Neustart» von den drei anderen ab und liefert die
Knopf-Bausteine, auf denen P6b, P7 und P5 aufbauen. Dazu legt dieses Ticket das Schaltermodul der Welle 2 an.

**Zuschnitt: Zustände überall, neue Form nur am unteren Rand.** Menü, Übersicht, Bühne und Startbildschirm bekommen
das Drücken und den Ring, aber keine neue Gestalt (ausser der Variante «Schliessen unten»).

## Befunde, die das Paket hebt

| Kennung | Befund | Antwort in diesem Ticket |
|---|---|---|
| oberflaeche G3, steuerung E8 | Kein gedrückter Zustand, kein Echo unter dem Daumen | Teil 3 (Drücken, Ring) |
| welle-1 oberflaeche Neu 3, «zur 8» 2 | Knopf bleibt nach dem Tippen hell (Schweben am Handy) | Teil 3 (Schweben nur mit Zeiger) |
| oberflaeche G2 | Vier Zeichen ohne Fläche, auf hellen Welten kaum zu finden | Teil 4 (Kapsel aus Glas) |
| oberflaeche G8 | Zeichen 18 px mit Strich 0,9 px sind auf Armlänge zu dünn | Teil 4 (22 px, Strich 1,5) |
| steuerung E8 (besserer Vorschlag) | «Neustart» liegt 6 px neben «Ton»: Fehltipp löscht den Stand | Teil 4 (14 px Abstand) |
| welle-1 oberflaeche Neu 4, 6 | «Überspringen» ohne Fläche, läuft über seinen Kasten | Teil 5 |
| welle-1 steuerung «zur 8» 5 | Was die vier Zeichen tun, erfährt man nur durch Probieren | Teil 7 (Namen einmal) |
| animation B6 | Knöpfe sind stumm | Teil 9 (Tastenton, nach Hörprobe) |

## Was P6a besitzt und was nicht

| Datei | P6a ändert |
|---|---|
| `src/seite/welle2.js` (neu) | legt an (06, «Schalter in der Adresse») |
| `src/seite/szene.js` | nur die erste Importzeile: `import './welle2.js';` vor dem Import der Konfiguration |
| `src/seite/oberflaeche/knopf.js` (neu) | `knopfwerk`: Drücken, Ring, Aufleuchten, Neustart-Pfeil, Namenszeile, Tastenton |
| `src/seite/oberflaeche/sprachliste.js` | nur die erste Importzeile: `./knopf.js` statt `./ui.js` (`knopf.js` importiert `./ui.js` zuerst) |
| `src/stil/baustein.css` (neu, bleibt) | Variablen, `.glas`, `.k-haupt`, `.k-neben`, `.k-leise`, `.k-rund`, `.gedrueckt`, `.leuchtet`, `#tippring` |
| `src/stil/w2-p6a.css` (neu) | alles hinter `html.w2-knoepfe`, `html.w2-namen`, `html.w2-schliessen` |
| `src/stil/index.css` | zwei Importzeilen am Ende (`baustein.css`, `w2-p6a.css`) |
| `src/seite/ton.js` | eine Funktion `audio.taste(hoeher = false)` |
| `src/texte/de.json`, `en.json` | vier Schlüssel `steuerung.kurz.*` |
| `tests/` | Prüfungen zu Schaltermodul und `knopfwerk`, wo ein Node-Test sie fassen kann |

Nicht anfassen: alle vorhandenen Stildateien, `index.html`, `ui.js`, `levelfluss.js`, `eingabe.js`, `geschichte.js`
(nur aufrufen: `story.see`, `story.seen`, `story.inDorf`, `story.drives`), `rezept.js`, `fuehrung.js`,
`spielstand.js`, vorhandene Werkzeuge.

## Schalter in der Adresse

| `?w2=` | Wirkung | «Aus» |
|---|---|---|
| `knoepfe` | Teile 3 bis 6 | Knöpfe wie heute, kein Ring, Band auf 72 |
| `namen` | Teil 7 | keine Namenszeile |
| `schliessen` | Teil 8 | «Schliessen» oben rechts wie heute |
| `tastenton` | Teil 9 | Knöpfe stumm wie heute |
| `p6a` | `knoepfe` und `namen` (Empfehlung) | – |
| `toene` | `tastenton` (und die Töne der späteren Pakete) | – |

`namen`, `schliessen` und `tastenton` setzen `knoepfe` nicht voraus, sind aber nur zusammen mit ihm beurteilt.

## Was zu bauen ist (Teile, je ein Commit)

- [ ] **1. Schaltermodul.** `src/seite/welle2.js` nach dem Gerüst in 06, mit `KURZ = { p6a: ['knoepfe', 'namen'],
  toene: ['tastenton'] }` und `KURZ.neu`. `szene.js` importiert es als Erstes. Node-Test (in `logic.test.mjs`, Block
  «Module», oder eigener kleiner Test): ohne `w2` ist `welle2(x)` für jeden Namen falsch; Kurznamen lösen auf; die
  Ladekette ist grün.
- [ ] **2. Bausteine.** `src/stil/baustein.css` mit den Variablen und Klassen der Wertetabelle (W11 bis W13, W20 bis
  W30). Jede Baustein-Regel trägt den Vorrang-Kniff `:not(#x#x)` (06). Die Klassen setzen **alle** Eigenschaften, die
  eine alte Regel am selben Element setzen könnte (Schrift, Sperrung, Grossschrift, Innenabstand, Rand, Radius,
  Fläche, Farbe, Schatten, `transition`), damit das Ergebnis nicht vom Träger abhängt. Kein `backdrop-filter`.
  Ohne Schalter trägt kein Element eine dieser Klassen.
- [ ] **3. `knopfwerk`: Drücken, Ring, Schweben, Fokus** (`knoepfe`). Modul `src/seite/oberflaeche/knopf.js`,
  ausgeführt `knopfwerk` (in `alsGlobal`, damit Werkzeuge messen können).
  - Ein Zuhörer am Dokument für `pointerdown` (passiv), `pointerup`, `pointercancel`. Ziel ist
    `e.target.closest('button, a[href], [role="button"]')`, nicht `disabled`, nicht in `[inert]`.
  - **Drücken:** Klasse `.gedrueckt` aufs Ziel und eine Animation der Eigenschaft `scale` (nicht `transform`: manche
    Knöpfe sind über `transform` gesetzt) über `el.animate`: hin in W20, zurück in W23. Rund (`.k-rund` oder höchstens
    48 × 48 Punkte) auf W21, sonst W20. Ein Ziel breiter als 361 oder höher als 80 Punkte wird nicht gestaucht (etwa
    eine Fläche, die den Schirm füllt), es bekommt nur den Ring. `.gedrueckt` bleibt mindestens W24 stehen, auch
    bei einem ganz kurzen Tipp, und fällt bei `pointerup`, `pointercancel`, bei einer Bewegung über 10 Punkte und beim
    Verbergen der Seite weg.
  - **Ring:** ein einziges Element `#tippring` (beim Laden gebaut, `position: fixed`, `pointer-events: none`,
    `aria-hidden`, über allen Flächen), nur für Finger und Stift (`pointerType` nicht `mouse`). Lage: `clientX / SEITE`,
    `clientY / SEITE` (das Element liegt im vergrösserten `body`; Vorbild `halten` in `eingabe.js`). Werte W25. Wie
    `#halten` einmal unsichtbar vorzeichnen, damit der erste Tipp nicht stockt. `knopfwerk.ring(x, y)` zeigt ihn von
    aussen (P7, P5), `knopfwerk.leuchte(el, ms)` setzt `.leuchtet` für `ms` (P6b).
  - **Schweben nur mit Zeiger:** in `w2-p6a.css` zu jeder vorhandenen `:hover`-Regel eine Gegenregel unter
    `@media (hover: none)`, die hinter `html.w2-knoepfe` den Ruhewert setzt (heute 18 Regeln: `oberflaeche.css` 3,
    `geschichte.css` 3, `menue.css` 6, `uebersicht.css` 4, `sprachliste.css` 2). Die Bausteine selbst kennen Schweben
    nur unter `@media (hover: hover)`.
  - **Fokus:** W27 für die Bausteine und für `#controls button`, `#btn-skip`, `#btn-next`, `#story .scene button`,
    `.fuehrung-weiter`. Menü, Übersicht und Sprachliste behalten ihren Fokus (dort gibt es Sonderregeln: kein Rahmen
    nach Zeiger, Rahmen innen in der Liste).
- [ ] **4. Kapsel, Zeichen, Band** (`knoepfe`). In `w2-p6a.css`: `#controls` wird die Glaskapsel (W14 bis W17), die
  Knöpfe bekommen im Skript `.k-rund`, die Zeichen W18, das Band rückt auf W19. Ton, Übersicht und Menü bleiben auf
  den Pixel am heutigen Ort, «Neustart» rückt 8 Punkte nach links.
- [ ] **5. «Überspringen» in der Neben-Form** (`knoepfe`). `#btn-skip` und der Knopf `.skip` der Bühne bekommen im
  Skript `.k-neben`; `#btn-skip` am Handy hochkant dazu Lage und Mass W31, sonst bleiben beide am heutigen Ort (W32).
  `.skip` baut `buehne.js` beim Aufbau der Bühne: die Klasse dort setzen, wo `knopfwerk` den Knopf zum ersten Mal sieht
  (beim Laden, falls er dann schon steht), ohne `buehne.js` zu ändern.
- [ ] **6. Neustart-Pfeil** (`knoepfe`). Bei `click` auf `#btn-restart` dreht sich sein Zeichen einmal (W33), nicht
  unter «weniger Bewegung». Ein zweiter Tipp während der Drehung beginnt sie neu.
- [ ] **7. Namen der Knöpfe** (`namen`). Einmal je Spielstand: beim ersten Mal, da die Kapsel in einem Level der
  Geschichte **ausserhalb des Dorfs** hochkant sichtbar wird (`story.drives(game.levelIndex)`, nicht `story.inDorf`,
  `flow.state === 'play'`, nicht `story.seen('knoepfe')`), baut `knopfwerk` die Zeile W34 über der Kapsel, hält sie
  2,5 s, blendet sie aus, **nimmt sie aus dem Dokument** und ruft `story.see('knoepfe')`. Auslöser ohne Eingriff in
  `ui.js`: ein `MutationObserver` auf das Attribut `class` von `#controls` (nichts je Bild). Erscheint in der Zeit
  «Gelöst», das Menü oder die Übersicht, verschwindet die Zeile sofort und gilt als gesehen. Texte W35, jeder Name
  mittig über seinem Zeichen, die Zeile `aria-hidden` (die Knöpfe haben ihre Namen schon als `aria-label`).
- [ ] **8. «Schliessen» der Übersicht unten** (`schliessen`, nur Handy hochkant). In `w2-p6a.css`: `.ueb-fuss` nach
  W36, die Liste rückt um 60 Punkte nach oben. Kein Eingriff in `uebersicht.js`. Verdeckt der Knopf eine Kachel oder
  die Sternkarte, die Antwort sagt es mit Bild (dann empfiehlt die Leitung «oben»).
- [ ] **9. Tastenton** (`tastenton`). `audio.taste(hoeher)` nach W37. `knopfwerk` ruft ihn bei `click` (nicht beim
  Aufsetzen) auf jedem Knopf, `hoeher` für `.k-haupt` und `#btn-next`. Nicht, wenn der Ton aus ist oder der Klick ihn
  ausschaltet; nicht, wo derselbe Klick heute schon tönt (prüfen und in der Antwort auflisten: `audio.schritt()` bei
  «Weiter» im Band, `audio.rotate()` in `geschichte.js`). Nur nach einer echten Geste (`e.isTrusted`).

## Wertetabelle

Masse in Punkten der Oberfläche bei 393 Breite; «safe» steht für `env(safe-area-inset-…)` der genannten Seite.

| Nr. | Was | Wert | Quelle |
|---|---|---|---|
| W1 | Knöpfe heute | 44 × 44, rund | gemessen im Code: `oberflaeche.css:202–208` |
| W2 | Abstand der Knöpfe heute | 6 | gemessen im Code: `oberflaeche.css:193–201` (`gap`) |
| W3 | Lage der Reihe heute | rechts und unten `max(16px, safe)` | gemessen im Code: `oberflaeche.css:193–201` |
| W4 | Zeichen heute | 18 × 18, `stroke-width: 1.2` in Einheiten der Zeichnung (24), am Schirm 0,9 | gemessen im Code: `oberflaeche.css:211` |
| W5 | Farbe der Zeichen heute | `var(--ink-dim)`, 58 % | gemessen im Code: `oberflaeche.css:202–208`, `grund.css` |
| W6 | Schweben heute | ohne Sperre, `#controls button:hover` | gemessen im Code: `oberflaeche.css:209` |
| W7 | Fokus heute | 1 px `var(--ink-dim)`, Abstand 4 | gemessen im Code: `grund.css:52` |
| W8 | Band heute | Unterkante `calc(max(16px, safe) + 56px)` = 72, Breite 361 | gemessen im Code: `oberflaeche.css:48–53` |
| W9 | `#btn-skip` heute (Handy) | unten `max(16px, safe)`, links `max(8px, safe)`, höchstens 9 em (108) breit, Innenabstand 8, Schrift 12 px, Sperrung 0,1 em, Zeilenhöhe 1,4 | gemessen im Code: `geschichte.css:192–198` |
| W10 | Glas des Rezept-Schilds heute | Fläche rgba(8, 8, 16, 0.84), Rand rgba(232, 230, 240, 0.26), Schatten `0 4px 18px rgba(0, 0, 0, 0.45)` | gemessen im Code: `oberflaeche.css:147–152` |
| W11 | Glas, Fläche (`--glas`) | rgba(8, 8, 16, 0.8) | Konzept P6a (das Schild hat 0.84, siehe W10; es gilt 0.8 wie beim Kasten des Bands, `oberflaeche.css:56–60`) |
| W12 | Glas, Rand (`--glas-rand`) | 1 px rgba(232, 230, 240, 0.26) | Konzept P6a; gleich W10 |
| W13 | Glas, Schatten | `0 4px 18px rgba(0, 0, 0, 0.45)`, keine Unschärfe | Gutachten oberflaeche G2 (besserer Vorschlag); gleich W10 |
| W14 | Kapsel | 210 × 52 mit vier Knöpfen; 160 × 52 mit dreien (ausserhalb der Geschichte ist «Übersicht» verborgen) | Konzept, Tabelle «unterer Rand»; nachgerechnet 4 × 44 + 14 + 6 + 6 + 2 × 4 |
| W15 | Kapsel, Innenrand und Radius | 4 ringsum (1 Rand, 3 Abstand, `box-sizing: border-box`), Radius 26 | gerechnet aus W14 |
| W16 | Kapsel, Lage | rechts und unten `max(12px, calc(safe - 4px))` | Konzept (12); Formel so, dass die Knöpfe bei jedem Sicherheitsrand am Ort von W3 bleiben |
| W17 | Abstand «Neustart» zu «Ton» | 14 (`margin-right: 8px` zu W2) | Konzept; Gutachten steuerung E8 (besserer Vorschlag) |
| W18 | Zeichen neu | 22 × 22, `stroke-width: 1.5` (am Schirm 1,375), Farbe `var(--ink-knopf)` (90 %) | Konzept, Tabelle; Gutachten oberflaeche G8 |
| W19 | Band neu | Unterkante `calc(max(16px, safe) + 64px)` = 80 (16 über der Kapsel, Oberkante 64) | Konzept, Tabelle |
| W20 | Gedrückt, Pille | `scale` 0,96 in 70 ms, `ease-out` | Konzept P6a (steuerung E8 schlug 92 % in 80 ms vor: es gilt das Konzept) |
| W21 | Gedrückt, rund | `scale` 0,90, Scheibe rgba(255, 255, 255, 0.14) | Konzept P6a |
| W22 | Gedrückt, Fläche der Pille | 10 % Weiss über der Fläche | **Ausgangswert** (Konzept: «hellere Fläche») |
| W23 | Loslassen | 260 ms, Kurve `cubic-bezier(0.3, 1.4, 0.6, 1)`; Scheitel höchstens 1,02 | Konzept (260 ms, 2 %); Kurve **Ausgangswert** |
| W24 | Mindestdauer des gedrückten Zustands | 70 ms | folgt aus W20 |
| W25 | Ring | Durchmesser 64, Rand 1,5 px rgba(255, 255, 255, 0.8), keine Füllung; da in 70 ms, nach dem Loslassen in 150 ms aus | Konzept (64, 150 ms); Rand **Ausgangswert** |
| W26 | Schweben | nur unter `@media (hover: hover)` | Konzept P6a |
| W27 | Fokus neu | 2 px `#fff`, Abstand 3 | Konzept (2 px); Farbe wie Übersicht, gemessen im Code: `uebersicht.css:42` |
| W28 | Hauptknopf `.k-haupt` | Höhe 48, Radius 24, Innenabstand 0 24, Schrift 13 px, Gewicht 400, Sperrung 0,16 em, Grossschrift, Farbe `var(--ink)`, Fläche rgba(10, 10, 24, 0.88), Rand 1 px rgba(255, 255, 255, 0.72); `.k-zwei`: Höhe 64, zweite Zeile 11 px | Konzept P6a; zweite Zeile gemessen im Code: `menue.css:136–144` |
| W29 | Nebenknopf `.k-neben` | wie W28, Fläche W11, Rand W12, Farbe `var(--ink-knopf)` | Konzept P6a («leiser Rand») |
| W30 | Leiser Knopf `.k-leise` | keine Fläche, Tippfläche mindestens 44 hoch, Schrift 12 px, Sperrung 0,18 em, Farbe `var(--ink-leise)` | Konzept (44); Schrift gemessen im Code: `menue.css:150–154` |
| W31 | `#btn-skip` neu (Handy hochkant) | links `max(12px, safe)`, unten wie W16, Höhe 52, Radius 26, Innenabstand 0 14, höchstens 138 breit, Schrift und Sperrung wie W9, Zeilenhöhe 16 px, höchstens zwei Zeilen, mittig | **Ausgangswert**; Rechnung unten |
| W32 | `.skip` der Bühne, `#btn-skip` am Desktop | Lage wie heute, Form W29 mit Höhe 44, Innenabstand 0 16 | gemessen im Code: `geschichte.css:152–157`, `:163–169`; Form **Ausgangswert** |
| W33 | Neustart-Pfeil | eine Umdrehung gegen den Uhrzeiger (Richtung des Pfeils), 450 ms, `cubic-bezier(0.3, 0, 0.2, 1)` | Konzept (450 ms); Kurve **Ausgangswert** |
| W34 | Namenszeile | Glas W11 bis W12, 210 × 22 (rechts wie die Kapsel), Radius 11, Unterkante `calc(max(16px, safe) + 54px)` (6 über der Kapsel); Schrift 11 px, Sperrung 0,06 em, `var(--ink-knopf)`; da in 300 ms, steht 2,5 s, aus in 400 ms | Konzept (2,5 s; steuerung E8, besserer Vorschlag); Masse **Ausgangswert** |
| W35 | Texte der Namen | `steuerung.kurz.neustart`, `.ton`, `.uebersicht`, `.menue`: «Neustart», «Ton», «Übersicht», «Menü» / «Restart», «Sound», «Overview», «Menu» | neu |
| W36 | «Schliessen» unten | runder Knopf 44 in einer Glasscheibe 52, rechts `calc(max(16px, safe) + 46px)`, unten wie W16 (genau am Ort des Knopfs «Übersicht»: auf und zu am selben Fleck); Liste 60 höher | Konzept (unten rechts, rund 60); Ort **Ausgangswert** |
| W37 | Tastenton | `audio._bell(STERN_HZ[2], { gain: 0.018, attack: 0.002, decay: 0.16, partials: [[1, 1], [2, 0.14]], wet: 0.3 })` (554 Hz); `hoeher`: `STERN_HZ[3]` (659 Hz, kleine Terz) | Konzept («eine Terz höher»); Gutachten animation B6 (weich, über 400 Hz); Zahlen **Ausgangswert** für die Hörprobe |

Mitten der Zeichen ab dem linken Rand (Soll für `masse.json`): Neustart 197, Ton 255, Übersicht 305, Menü 355;
linke Kante der Kapsel 171, Oberkante 64 ab unten.

## Wo das Konzept nicht aufging

- **Glas «wie beim Rezept-Schild»:** Das Schild hat im Code 0.84, das Konzept nennt 0.8 (W10, W11). Gebaut wird 0.8
  (so steht es im Konzept und beim Kasten des Bands); das Schild selbst bleibt, wie es ist.
- **Strich der Zeichen:** `stroke-width` zählt in Einheiten der Zeichnung (24). «1,5» sind bei 22 px am Schirm
  1,375 px (heute 0,9), nicht 1,5.
- **Kapsel mit drei Knöpfen:** Das Konzept kennt nur 210 × 52. Ausserhalb der Geschichte fehlt «Übersicht», die Kapsel
  ist dann 160 breit (W14). Die Kapsel folgt ihrem Inhalt, keine feste Breite.
- **Sicherheitsrand:** «rechts und unten 12» und «Ton, Übersicht, Menü bleiben am Ort» gehen nur für einen
  Sicherheitsrand bis 16 zusammen. Mit W16 gilt es für jeden.
- **«Dorf überspringen»:** Das Wort «ÜBERSPRINGEN» ist im Referenzbild `poco-dorf-uebung-2` rund 94,5 Punkte breit
  und läuft heute über seinen Inhaltskasten (108 − 16 = 92). In der Kapselform braucht es 94,5 + 28 + 2 = 124,5; die
  rechte Kante liegt dann bei rund 137, bis zur Kapsel (171) bleiben rund 34. Folge für Welle 3 in 06 vermerkt.
- **Überschwingen «höchstens 2 %»:** gelesen als Scheitel der Grösse höchstens 1,02. Die Kurve aus W23 bleibt weit
  darunter (rund 1,005); gemessen wird der Scheitel, nicht die Kurve.
- **«Zustände für alle Knöpfe» und die Form im Menü:** Das Konzept nennt beim Hauptknopf die zweizeilige Stufe des
  Menüs. Der Umbau des Menüs gehört nicht zum unteren Rand; hier entsteht nur der Baustein (`.k-zwei`), das Menü
  bekommt Drücken und Ring.

## Zustände und Sonderfälle

- **Im Dorf:** Band auf 80, «Dorf überspringen» links in der Kapselform (W31), die Kapsel rechts; keine Namenszeile
  (sie stünde im Band). Das Innere des Bands und die Hinweise gehören P5.
- **«Gelöst» und Abschluss einer Welt:** Die Kapsel bleibt bedienbar am Ort. Dass sie dort zurücktritt, baut P6b.
- **Menü und Übersicht:** Drücken und Ring an jedem Knopf dort, über den Zuhörer am Dokument; keine neue Form. Der
  Ring liegt über beiden Flächen. Wischen in der Übersicht (Kacheln) löst nach 10 Punkten Weg den gedrückten Zustand.
- **Würfel-Level:** wie flache Level. Ausserhalb der Geschichte: Kapsel mit drei Knöpfen, keine Namenszeile.
- **«Weniger Bewegung»:** kein Stauchen, kein Drehen des Pfeils; die hellere Fläche und der Ring (ohne Wachsen)
  bleiben, die Namenszeile erscheint und verschwindet ohne Weg.
- **Handy quer** (`@media (max-height: 500px)`, `oberflaeche.css:266–278`): Die Knöpfe bleiben als Spalte rechts in
  der Mitte, die Kapsel legt sich darum (52 breit), der Abstand von 14 steht dort unter «Neustart». Keine Namenszeile
  (E8 schlug «links daneben» vor: nicht in diesem Auftrag). `#btn-skip` bleibt, wo es heute steht, in der Form W32.
- **Desktop:** Kapsel am selben Ort, Schweben wie heute (W26), Drücken auch mit der Maus, kein Ring.
- **Englisch, längster Text:** «SKIP THE VILLAGE» in zwei Zeilen innerhalb 138; Namenszeile «Restart · Sound ·
  Overview · Menu» ohne Berührung der Nachbarn. Je ein Standbild.
- **Sprachwechsel:** Die Namenszeile steht nie verborgen im Dokument (Teil 7), sonst findet `sprachwechsel-probe` den
  alten Text.
- **Tastatur:** Leertaste und Enter zeigen die hellere Fläche über `:active`; kein Ring, kein Stauchen nötig.
- **Sicherheitsrand unten:** W16, W19, W31, W34, W36 hängen alle an `env(safe-area-inset-bottom)`; bei 0 gelten die
  genannten Zahlen, bei mehr rückt alles gemeinsam.
- **Rezept-Schild:** `rezept.js:118` liest die Oberkante von `#controls` als untere Grenze seines Felds. Sie liegt neu
  bei 64 statt 60; das ist gewollt, `rezept.js` bleibt.
- **Verborgene Kapsel** (`#controls.hidden[inert]`): keine Antwort, kein Ring.

## Was fest bleibt

- Ort von Ton, Übersicht und Menü; die Wirkung aller vier Knöpfe; ihre Namen fürs Vorlesen (`steuerung.*.name`).
- Der Text «Dorf überspringen» und «Überspringen» und wann die Knöpfe erscheinen.
- Gold bleibt der Führung und Noa (`.fuehrung-weiter` behält Farbe und Form; es bekommt nur Drücken und Ring).
- Die Werte der lesbaren Schrift (17.12.2026); keine Schrift unter 11 px.
- Der Füllring des langen Drückens (`#halten`) und der Ring am Stein aus Welle 1.
- Ohne `?w2=`: jedes Bild wie auf der Basis.

## Nicht in diesem Auftrag

- «Gelöst» als Karte und «Weiter» als Hauptknopf (08); dass die Kapsel bei «Gelöst» zurücktritt (08).
- Neue Form der Knöpfe in Menü, Übersicht, auf der Bühne (ausser `.skip`) und am Startbildschirm; das Innere des
  Bands; die Kopfzeile.
- Haptik an Knöpfen (das Konzept will keine).
- «Sicht zurück» und alles weitere aus Welle 3.
- Referenzbilder, Bildvergleich, Aufnahmen im Desktopformat über das eine Belegbild hinaus.

## Tests (gezielt, Regel «Gezielt prüfen» in `CLAUDE.md`)

Umsetzer, alles als leichte Läufe:

- `LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/alle.mjs logic testschnittstelle texte typecheck
  speicher geschichte` (Ladekette mit zwei neuen Modulen, Stil im Build mit zwei neuen Teilen und unverändertem
  Vorrang-Kniff, Namen der Testschnittstelle, vier neue Schlüssel in beiden Sprachen, der Moment `knoepfe` in
  `gesehen`).
- `PRISMA_SCHALTER='w2=p6a' LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/sprachwechsel-probe.mjs`
  und einmal ohne Schalter.
- **Pixelvergleich ohne Schalter** (06, Regel 3), neue Datei `uebergabe/werkzeug/p6a-gleich.mjs`: Level im Bergwald,
  in der Wüste und am Vulkan in Ruhe; Dorf, Übung 1 (Band und «Dorf überspringen»); «Gelöst» am Meer; Menü; Übersicht.
  Basis gegen eigenen Stand, Abweichung 0.
- **Masse mit Schalter** (`masse.json`, Format Poco): Kapsel, vier Knöpfe, Zeichen, Band, `#btn-skip`, Namenszeile,
  «Schliessen» unten; dazu der Ring: Mitte höchstens 1 Punkt neben dem Tipp-Punkt (prüft die Umrechnung mit `SEITE`),
  und der Scheitel der Grösse beim Loslassen (höchstens 1,02).

Nur der Reviewer, allein:

- `PRISMA_SCHALTER='w2=p6a' GPU=1 LEISE_CPU=50 sh tools/leise.sh timeout -k 30 900 node tests/geschichte-probe.mjs
  --dorf --groesse 393x873 --dpr 2.75` (prüft unter anderem, dass «Überspringen» nichts überdeckt und Band, Knöpfe und
  Satz einander nicht berühren) und `… --uebersicht --handy` mit `w2=knoepfe,schliessen` (tippt «Schliessen»).
  Schreibt eine Prüfung den alten Ort fest, wird sie nicht angepasst, sondern genannt.
- Eine Probe mit Bildzeiten nur, wenn der Ring oder das Drücken am Poco stocken.

## Arbeitsweise

- Eigene Arbeitskopie: `git worktree add ../prisma.worktrees/p6a -b feature/aussehen-p6a feature/aussehen`, dort
  `npm ci`.
- Commits im Branch sind erlaubt (je Teil einer, deutsch, im Stil des Verlaufs). **Kein Merge, kein Push.**
- `bilder/` und die vorhandenen Dateien unter `.scratch/aussehen/uebergabe/` nicht anfassen; neue Werkzeuge heissen
  `p6a-…`.

## Lieferung für die Vorschau

Nach 06, «Was jeder Umsetzer abliefert». Für die drei Fragen der Vorschau:

1. **Knöpfe alt gegen neu** als Film mit echtem Tippen **ohne Fingerzeichen**, Wüste und Vulkan: Drehbücher
   `bedienung-wueste-ohne` und `bedienung-vulkan-ohne` (in `film.mjs` vorhanden), vorher ohne Schalter, nachher mit
   `w2=knoepfe`. Dazu Standbilder im Format Poco: Kapsel in Ruhe auf Meer, Wüste, Vulkan; jeder der vier Knöpfe
   gehalten (Finger liegt auf, Bild nach 120 ms); «Dorf überspringen» in Übung 1 auf Deutsch und Englisch.
   Empfehlung: neu.
2. **Namen ja oder nein:** Film vom ersten Level im Bergwald mit `w2=knoepfe,namen` (neue Szene in `p6a-…`, die ersten
   5 s), Standbild der Zeile auf Deutsch und Englisch, auf Bergwald und Wüste. Empfehlung: ja.
3. **«Schliessen» oben oder unten:** Standbilder der Übersicht (erste Welt, letzte Welt, Sternkarte) mit
   `w2=knoepfe` und mit `w2=knoepfe,schliessen`. Empfehlung: unten, wenn die Sternkarte es verträgt.

Dazu je ein Belegbild Handy quer und Desktop mit `w2=p6a`.

## Beobachtungsfragen für das Poco F4 GT (Ja oder Nein)

1. Siehst du bei jedem Tipp auf einen der vier Knöpfe einen Ring neben dem Daumen?
2. Gibt der Knopf sichtbar nach, ohne zu zappeln?
3. Ist nach dem Loslassen kein Knopf mehr hell?
4. Findest du die vier Zeichen auf Sand und auf Lava auf Armlänge sofort?
5. Triffst du «Ton», ohne «Neustart» zu streifen?
6. Sitzt die Kapsel frei über dem unteren Rand des Schirms (Gestenleiste)?
7. Im Dorf: Stehen «Dorf überspringen», Band und Kapsel als ein Stück, ohne sich zu berühren?
8. Liest du die Namenszeile in ihrer Zeit, und ist sie danach nie wieder da?
9. Übersicht mit «Schliessen» unten: Erreicht der Daumen den Knopf ohne Umgreifen, und verdeckt er nichts?
10. Stockt beim allerersten Tipp auf einen Knopf nichts?
11. Hörprobe (getrennt, `w2=p6a,tastenton`): Ist der Tastenton leise genug, auch bei schnellem Tippen, und hörst du
    bei «Weiter» den höheren?

## Abnahme

- Tests und Pixelvergleich grün, `masse.json` innerhalb 1 Punkt der Wertetabelle (Abweichungen begründet).
- Review durch Fable an lückenlosen Filmen in Handygrösse; danach Vorschauseite und Wahl des Nutzers, zuletzt das Poco
  (Fragen 1 bis 10; Frage 11 in der Hörprobe).
- **Gelungen ist es** (Konzept), wenn am Poco bei jedem Knopftipp ein Ring neben dem Daumen zu sehen ist, die vier
  Zeichen auf Sand und Lava auf Armlänge sofort gefunden werden und kein Knopf nach dem Tippen hell bleibt.

## Offene Fragen

Der Umsetzer baut mit der Vorgabe und fragt nicht zurück.

1. **«Einmal je Spielstand» der Namenszeile.** Vorgabe: der Moment `knoepfe` in `gesehen` (`story.see`), also je Grad
   einmal und nach «Von vorn» wieder; kein neues Feld im Spielstand. Sagt der Nutzer «einmal je Gerät», wäre es ein
   Eintrag in `einstellungen` (dort steht heute: «Weitere Einstellungen merkt sich das Spiel nicht»).
2. **Ring auch mit der Maus?** Vorgabe: nein (er ist das Echo für den Daumen, der den Knopf verdeckt).
3. **Ort von «Schliessen» unten.** Vorgabe: am Ort des Knopfs «Übersicht» (W36). Wirkt der einzelne Knopf dort
   verloren, die Alternative ganz rechts (rechts wie W16) als zweites Standbild mitliefern.
4. **Stauchen grosser Flächen.** Vorgabe: Grenze 361 × 80. Welche Elemente dadurch nur den Ring bekommen, listet die
   Antwort auf.
5. **Vorrang-Kniff im Build.** Lässt der Build `:not(#x#x)` nicht unverändert stehen, melden; Ausweg ist eine Liste
   der Träger je Baustein (`html.w2-… #kennung`).

## Comments

23.12.2026 (Fable): Geschrieben gegen `feature/aussehen` @ 536c3c9, nur gelesen und gerechnet, nichts ausgeführt.
Nachgerechnet: Kapsel 210 × 52, Band 361 breit und auf 72 (Code und Referenzbild), Mitten der Zeichen. Nicht geprüft:
echte Textbreiten der Namenszeile und von «SKIP THE VILLAGE» (geschätzt), ob `scale` über `el.animate` an jedem
Knopf sauber mit seinem `transform` zusammengeht, ob `geschichte-probe` mit dem Schalter eine alte Lage festschreibt.
