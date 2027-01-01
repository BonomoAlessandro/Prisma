# 19: P7b Start und Marke

**Status:** ready-for-agent
**Blocked by:** 15 (Nahtstellen)
**Blocks:** 22 (P8, zuletzt)

Rahmen, Schalter, Dateibesitz, Regeln und Lieferung stehen in `15-welle-3-nahtstellen.md`. Konzept: `spec.md`, «P7b»
und Zuschnitt vom 28.12. (Zeile 4); der Startbildschirm ist PLAN 1.3 (`PLAN.md:185–200`, vom Nutzer am 01.11.2026
gewählt), der Prototyp liegt in `.scratch/startbildschirm/prototyp.html` (Variante 3: im Browser öffnen, Taste 3,
Taste r spielt neu). Kurzname: `p7b`. Das Paket läuft neben 16, 18 und 21.

## Ziel

Die ersten Sekunden zeigen Noas Dorf und die Sterne statt eines dunklen Bilds, der erste Tipp jeder Sitzung bekommt
sofort eine Antwort, zwischen Start, Menü und Prolog steht nie Schrift über Schrift, und die Marke hat ein Gesicht.
**Der Start wird dabei nicht länger.**

## Befunde

| Quelle (Gutachten vom 28.12., `gutachten/nacharbeit-2/`) | Befund | Punkt |
|---|---|---|
| spielfluss U-E2, oberflaeche G7/U-E1/U-E2 | Bereit bei 3,88 s, bis rund 2 s dunkel, nichts von Noa, kein Motiv (`oberflaeche/start.jpg`; Note «Start 6»). Die Spec nannte 4,3 s; es gilt die neue Messung | 1 |
| animation B8, «Zur 8» 1 | Tipp bei 6,50 s, losgelassen 6,60 s, bei 6,70 s noch nichts; 6,90 bis mindestens 7,20 s zwei «PRISMA», zwei Untertitel und «Tippen zum Starten» über dem Menü (`film/einstieg-hoch/0336.jpg` ff.); «wiegt am schwersten, weil es jede Sitzung eröffnet» | 3, 4 |
| animation 5, oberflaeche G4 | Menü → Prolog: bei 10,50 s liegt der erste Satz des Prologs über «LEICHT / noch nicht begonnen», «ÜBERSPRINGEN» neben «PRISMA» (`0449.jpg`); sauber ab 10,66 s | 5 |
| Entscheid 11 (`spec.md`) | Im Startbild erreicht der Strahl den Polarstern, im Prolog heisst es «das Licht kommt nicht weit» | 2 |

## Was der Code heute macht (Stand b360dfc)

- `#intro` steht fest in `index.html` (Z. 144 ff.: `.stage`, `.beam`, `.word`, `h1.title`, `svg.spectrum`, `.sub`,
  `.start`), Stil in `src/stil/start.css`; das Stylesheet hängt im Kopf, das Spiel lädt als Modul danach. Bis `.go`
  stehen alle Animationen (`#intro:not(.go) *`).
- `ui.init` (`src/seite/oberflaeche/ui.js:79`): `.go` nach Schrift (höchstens 0,8 s), Seitenstart, zwei Bildern und
  `vorwaermenVorStart`; `canStart` und `.ready` 2900 ms danach; `INTRO_REVEAL_MS` = 4200 gibt `introCalm` frei (erst
  dann zeichnet und lädt die Szene hinter dem Start, was liegen blieb).
- `ui.start` (`:416`) hört auf `click`: `#intro` blendet 1,1 s aus (`start.css:9`), `story.start()` öffnet das Menü
  gleichzeitig (`.menue`, Einblenden 0,8 s). Daher die zwei Schriftzüge.
- `story.choose` (`geschichte.js:650`) ruft `menu.hide()` (800 ms, `menue.js:82`) und sofort `begin()`; die erste
  Zeile der Bühne kommt nach 0,5 s (`geschichte.css:131`).
- An `#intro`, `.go`, `.ready` und `#intro .start` hängen `leistung.js:122`, `szene.js:232/379`, `ton.js:143` und
  die Proben (`start-probe`, `brett-probe`, `app-probe`, `bildvergleich`): Namen und Klassen bleiben.

## Umfang

Kein Punkt ohne Schalter.

1. **`startbild`: Startbildschirm «Sternbild über Noas Dorf»** nach PLAN 1.3 und Prototyp, Variante 3.
   - **Ab dem ersten Bild** stehen Himmel (Verlauf #020212 → #0a0d2c bei 55 Prozent → #241a4a), zwei Bergketten
     (#0b0b26, #05051a, unten 30 Prozent der Höhe), das Licht des Dorfs und die rund 110 Sterne. Das geht nur als
     festes Markup in `index.html` innerhalb von `#intro` (Ausnahme von der Regel «neue Elemente baut das Skript»,
     in 15 vermerkt): verborgen ohne Schalter, alte `.stage` verborgen mit Schalter. Weil `welle3.js` die Klasse erst
     nach dem ersten Bild setzt, setzt eine Zeile im vorhandenen Skript im Kopf von `index.html` die Klasse
     `w3-startbild` schon vor dem ersten Bild (aus der Adresse: `neu`, `p7b` oder `startbild`). Sterne und Sternbild
     als festes SVG (aus dem Skript des Prototyps einmal erzeugt, rund 7 KB), kein Skript zur Laufzeit.
   - **Ablauf ab `.go`** (PLAN 1.3): 0,6 s Strahl steigt 1,6 s vom Dorf zum Polarstern (oben Mitte, 16 Prozent der
     Höhe); 2,1 s Polarstern blitzt und dreht sich ein (1,4 s), pulsiert danach; Strahl verblasst auf 12 Prozent;
     2,6 s «PRISMA» als Sternbild, acht Linienzüge je 0,16 s versetzt (Sterne zuerst, Linie 0,9 s), fertig bei
     4,7 s; 4,1 s Untertitel, 4,6 s «Tippen zum Starten» (je 1,2 s); Ende rund 5,8 s.
   - **Ein Tipp gilt ab 2,6 s nach `.go`** (heute 2,9 s): `canStart` und `.ready` dann, der Hinweis erscheint erst
     bei 4,6 s. **Gelungen, wenn** `start-probe --handy` «bereit» nicht später meldet als auf der Basis (im Film
     3,88 s) und im ersten Bild Berge und Dorf stehen.
   - **Laden und Energie:** `INTRO_REVEAL_MS` bleibt 4200, wenn zwischen 4,2 und 5,8 s kein Bild über 33 ms dazukommt
     (messen); sonst 5800, dann aber belegen, dass `skyTheme.ready` nicht später kommt als heute (±0,1 s). Nur
     Animationen von `opacity` und `transform`; höchstens 14 Elemente bewegen sich nach der Enthüllung (Dorf, Polarstern,
     zwölf Sterne, Hinweis); **kein SVG-Filter** (der Prototyp setzt `feGaussianBlur` auf 42 Sterne: stattdessen ein
     zweiter, breiter, durchsichtiger Kreis). 1,2 s nach dem Start ist `#intro` wie heute `display: none`.
   - Sternbild: `viewBox` −14 −14 588 148, Breite `min(560px, 86vw)` (bei 393 pt: 338 pt, Buchstabe 34 pt breit),
     Linie #c9d4ff 1,6, Sterne r 3. `prefers-reduced-motion` und `?t=`: Endzustand sofort. Die alte Regel zählt die
     alten Elemente einzeln auf (`start.css`, letzte Zeilen); für die neuen neu schreiben.
   - 360 × 640 und quer: Sternbild, Untertitel und Hinweis überlappen nicht mit Polarstern und Bergen (messen).
2. **`strahl-kurz` (Entscheid 11, Fassung b; nur mit `startbild`):** Der Strahl endet auf 72 Prozent der Strecke und
   verglüht dort; der Polarstern steht von Anfang an matt (30 Prozent) und blitzt nicht, er pulsiert nur leise. Das
   Sternbild zeichnet sich wie in 1. Fassung a ist `startbild` allein (Vorausblick auf das Ende); Fassung c heisst:
   `startbild` nicht wählen.
3. **`tippantwort`: Antwort im selben Bild.** Auf `pointerdown` am Start (nicht erst `click`): Ring am Finger
   (`knopfwerk.ring`, `oberflaeche/knopf.js:129`) und der Hinweis «Tippen zum Starten» springt auf volle Helligkeit;
   mit `startbild` blitzt dazu der Polarstern (120 ms). Gestartet wird weiter beim Loslassen (`click`), der Ton
   braucht die Geste. Vor `canStart` antwortet nichts. **Gelungen, wenn** das erste Bild nach dem Aufsetzen sich
   sichtbar vom Bild davor unterscheidet (enger Bogen, 17 ms).
4. **`ein-titel`: nie zwei Schriftzüge.** Beim Start gehen Schriftzug, Untertitel und Hinweis des Starts in 250 ms
   aus (der Grund blendet wie heute 1,1 s); der Kopf des Menüs (`.menue-kopf`) bleibt verborgen, bis der Start unter
   10 Prozent Deckkraft ist (rund 0,8 s), und blendet dann in 300 ms ein. Reiter, Karte und Knopf kommen wie heute:
   Ein Wiederkehrer tippt «Weiter» nicht später. Mit `?nointro` steht der Kopf sofort. **Gelungen, wenn** in der
   Zeitspur (Deckkraft von Start-Schriftzug und Menükopf je Bild) nie beide über 10 Prozent liegen.
5. **`prologrein`: kein Text über Text vom Menü in den Prolog.** Wählt ein neuer Spieler einen Grad, geht der Inhalt
   des Menüs (`.menue-inhalt`) in 300 ms aus, sein Schleier wie heute in 800 ms; erste Zeile und «Überspringen» der
   Bühne kommen wie heute nach 0,5 s. Der Prolog beginnt nicht später. Nur dieser Weg (`choose` → `begin` mit
   Prolog); Menü → Level und Menü → Übersicht bleiben.
6. **`kopfmarke`: der Schriftzug als Sternbild klein im Kopf des Menüs.** Dasselbe SVG wie im Start statt des Texts
   «PRISMA» (`.menue-titel`, heute 24 px, Laufweite 0,5 em): 26 px hoch, Linie 1,2 px (`vector-effect:
   non-scaling-stroke`), Sterne r 1,3 px, kein Filter; der Text bleibt für Vorleser (`h2.menue-titel`, `menue.js:191`, verborgen wie `.menue-sr`). Ob das bei 393 pt
   trägt, zeigt erst die Vorschau; darum eigener Name, unabhängig von `startbild`.
7. **App-Zeichen: drei Fassungen als Dateien, kein Schalter.** Liniensprache des Spiels: flach, Linien 1,5 px bei
   48 px Kantenlänge, Grund #030308, weisser Strahl und drei Linien #ff5a50, #6eff8c, #6e96ff. (A) Prisma als
   Dreieck, Strahl hinein, Fächer hinaus (das heutige Motiv von `favicon.svg`, neu gezeichnet); (B) Sternbild-«P» mit
   Sternen an den Knicken, der Strahl als senkrechte Linie; (C) Polarstern über einer Berglinie, der Strahl steigt
   aus dem Dorf, der Fächer klein am Stern. Je als SVG und gerendert in 48, 72, 192, 512 px, dazu rund und als
   «Squircle» beschnitten (Schutzzone der maskierbaren Icons, `tools/icons.mjs`). **`icons/`, `favicon.svg`,
   `store/` und `android/` nicht anfassen;** erst das gewählte Zeichen geht beim Festschreiben über
   `tools/icons.mjs` und `tools/app-icons.mjs` hinein.

## Nicht im Umfang

- Vier Tafeln im Prolog oder ein Einstiegssatz ohne Tippen (spielfluss 4: «keinem Paket zugeordnet», liegt beim
  Nutzer); der Umbruch von Tafel 4 steht in Ticket 21.
- Die zweite Zeile des Hauptknopfs, die Sternkarte des Menüs, die Sprachliste (Ticket 21).
- Ton des Starts (Ticket 22). Startbild der Android-App (Capacitor) und Store-Grafik: erst nach der Wahl.
- Der Farbfächer hinter dem «A» des heutigen Starts: bleibt ohne Schalter, entfällt mit `startbild`.

## Tests und Proben

- `testschnittstelle`, `texte`, `typecheck`, `app`; `offline` (leicht) ohne Schalter und mit `w3=p7b`: Das Markup in
  `index.html` darf den Build und den Service Worker nicht stören.
- Neu, als Node-Test mit dem gebauten `index.html`: Ohne Schalter ist vom neuen Markup nichts sichtbar
  (`display: none` über die Regel des Pakets), das Skript im Kopf setzt die Klasse genau für `neu`, `p7b`,
  `startbild` und für nichts anderes (Mutation: `startbildx`, `w3=` leer, anderer Parameter mit demselben Wort).
- Zeitspur statt Standbild (Regel 3 in 15): ohne Schalter Deckkraft von `#intro`, `.title`, `.menue-kopf` und der
  ersten Zeile der Bühne je Bild vom Tipp bis 1,5 s danach, gleich wie auf der Basis.
- Reviewer, allein: `start-probe --handy` (neu und weiter) ohne Schalter und mit `PRISMA_SCHALTER='w3=p7b'`, je zwei
  Läufe; `geschichte-probe --handy` (Einstieg) mit dem Schalter.

## Beleg

Nach `uebergabe/welle-3/p7b/`: Pixelvergleich ohne Schalter (auch das erste Bild vor `.go`); Film des Starts alt
gegen neu am Handy (393 × 873, dazu 360 × 640 und quer als Bilder des Endzustands), enger Bogen 0–6 s; Tabelle der
Zeiten alt gegen neu: erstes Bild, `.go`, bereit, Hinweis sichtbar, `skyTheme.ready`, Tipp → Menü bedienbar, Wahl →
erste Zeile des Prologs; Zeitspuren zu 3, 4 und 5; der Menükopf mit `kopfmarke` in 1-fach und 4-fach; die drei
App-Zeichen auf einem Blatt in allen Grössen, daneben das heutige.

## An der Vorschau

1. Neuer Start: ja oder nein (Fassung c von Entscheid 11 heisst nein)?
2. Strahl bis zum Polarstern (a) oder davor verglüht (b)?
3. Antwort auf den Tipp: spürst du sie?
4. Start → Menü und Menü → Prolog: steht irgendwo noch Schrift über Schrift?
5. Sternbild im Kopf des Menüs: trägt es in dieser Grösse, oder bleibt der Text?
6. Welches App-Zeichen (A, B, C oder das heutige)?

## Bericht

Wie in 15, «Was jeder Umsetzer abliefert»; dazu die Tabelle der Zeiten, der gewählte Wert von `INTRO_REVEAL_MS` mit
Messung, das Gewicht des neuen Markups in `index.html` (Bytes vorher und nachher) und alles, was vom Prototyp
abweicht.
