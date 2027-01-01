# 01 Gerüst, Modelle, Nahbereich (Etappen 0 bis 2)

Status: ready-for-agent

Spec: `../spec.md`. Bauplan: `../konzept-szene-technik.md` (ST), Kapitel 2, 3, 4.1, 4.2, 7. Aussehen:
`../konzept-art-direction.md` (AD), Kapitel 3 und 4. Getestete Entwürfe aus der Konzeptphase: `../entwurf/`
(`fichte.py`, `vorschau.py`, `kosten-probe.js`).

## Umfang

**Etappe 0, Basis**
- `tests/himmel-kosten.js` (ST Anhang D) anlegen und für den Wald von heute und den Strand laufen lassen (Handy,
  leichter Lauf); Werte in `../messwerte.md` festhalten (Vergleichsbasis, selber Rechner).
- Gerüst: `tools/blender/szenen/forest/szene.py`, `fichte.py`, Eintrag `forest` in `tools/blender/stile.py`
  (Nachtwerte, Entscheid E1), `tools/blender/kopflos.py` (ST Anhang C) samt `wald_mcp.plan(stil)`,
  `tools/blender/vorschau.py` (ST Anhang B, Ansicht Handy und quer).

**Etappe 1, Modelle**
- 3 Fichten, 1 Jungfichte, 1 Dürrständer; Felsblöcke (`S.boulder`) mit Mooskappe und eine Felsgruppe.
- Modellblatt: je Modell von der Seite und von oben wie das Handy, gemalt, im Licht der Szene (Mondnacht in Farbe).
- Form nach AD 3.4: gestufte Etagen, von oben eine Rosette mit heller und dunkler Hälfte, drei Töne, Lichtseite zum
  Mond, unregelmässiger Umriss, Stamm unten sichtbar.

**Etappe 2, Nahbereich**
- `ground()` bis 60 m: Lichtung, Pfad, Tümpel oder Bachschlaufe neben dem Fusspunkt, Platten, Unterwuchs, vier
  Blickpunkte (AD 3.5), Streuung der Fichten in Gruppen mit Lücken (höchstens 400 nahe), Felsgruppen, Regel
  Kamerakegel `top_max(r)` (ST 2.1).
- Licht: Mondlampe mit `hauptlicht`, drei Höhen vergleichen (38°, 45°, 52°), Fülllicht, kein Schwarz.
- Standardsatz an Vorschauen (ST 4.1): Handy Ausgangsansicht, Handy flach, quer, je aus vier Richtungen, gemalt.

## Nicht in diesem Ticket

Ferne, Berge, Himmel, Export, Packen, Spiel (Ticket 03). Kein langes Rendern.

## Fertig, wenn

- `kopflos.py -- bau forest` baut `forest.blend` ohne Fehler.
- Modellblatt und Standardsatz liegen in `tools/blender/out/forest/vorschau/` (nur die letzte Runde).
- In der Vorschau «Handy Ausgangsansicht» sind erkennbar: helle ruhige Lichtung, dunkler Waldrand als Rahmen, Fichten
  mit Licht- und Schattenseite, kantige Felsen mit Mooskappe, keine langen schwarzen Schattenstreifen, mindestens drei
  Farbfamilien (AD 5, Kriterien 4 bis 7, 9, 11).
- `../messwerte.md` enthält die Basiswerte.
- Lokal committet auf `feature/skybox-wald` (kein Push).

## Comments

- 1.1.2027 (Opus 5.6, Umsetzung): Etappen 0 bis 2 gebaut. Zur Gestaltungsprüfung bereit, im Spiel noch nicht gesehen
  (kein Export in diesem Ticket).
  - **Dateien:** `tests/himmel-kosten.js`, `tools/blender/kopflos.py`, `tools/blender/vorschau.py` (Einzelbild und
    Standardsatz, Messwerte nach AD 5, Brett als Platzhalter, Schalter `scharf`: Fichten und Felsen ungemalt wie am
    Handy), `wald_mcp.plan(stil)`, Stil `forest`, `szenen/forest/szene.py` und `fichte.py`. Aufrufe stehen in den
    Dateiköpfen; Modellblatt: `kopflos.py -- ruf forest modellblatt <ordner>`.
  - **Vorschauen:** `tools/blender/out/forest/vorschau/` (nicht im Git): `modellblatt_seite.png`, `modellblatt_oben.png`,
    `handy_*`, `handyflach_*`, `quer_*` (000, 090, 180, 270), `querflach_000.png`.
  - **Mond 45°:** Bei 38° laufen die Schatten der Saumbäume als lange Zungen durch die Lichtung und das Bild wird
    dunkler (Median L 38), bei 52° verlieren die Kronen die dunkle Hälfte und die Lichtung wird flau (L 46). Verglichen
    in der Ausgangsansicht auf einem Zwischenstand.
  - **Zahlen:** 397 nahe Fichten (83, 196, 69 Fichten, 23 Jungfichten, 26 Dürrständer); Ecken / Dreiecke je Modell
    837/450, 681/362, 669/354, 483/260, 126/150; Felsgruppen 3522 / 2076 (68 Blöcke, ein Netz). Im Bild am Handy von oben
    höchstens 34 Instanzen, 12 198 Dreiecke, 22 737 Ecken, flach 69, 23 822, 43 839 (gerechnet wie `cullInstances`, ohne
    Felsen). Bau 50 s, Vorschau 14 bis 23 s je Bild.
  - **Abweichungen:** (1) Äste und Kern sind ebene Vielecke mit eigenen Ecken statt `blatt`: Der Shader des Spiels rundet
    das Sechseck zur Zunge und mittelt die Normale am First, die harte Kante ginge verloren. Beim Packen also das
    allgemeine Netz von `pack_model` nehmen; rund 51 kB roh, knapp 70 kB als Base64. (2) Eigener Felsblock `block()` statt
    `S.boulder`: fünf bis sechs Seiten und klare Brüche nach AD 3.4, `boulder` behält runde Reste. (3) Felsen bis 3,1 m
    statt 1,5 m (AD 3.4), weil sie nach Spec als eigenes Netz kommen. (4) Platten liegen als geborstene Felsplatten im
    Gras, nicht als Trittsteine im Pfad. (5) Füllung und Grundlicht sind aus der Palette zurückgerechnet statt
    (0,55 / 0,65 / 1,0) × Anteil. (6) Gras wirft keinen Schatten (gemalte Striche). (7) Hinter 48 m stehen Fichten bis
    92 m und ein leerer Hang als Platzhalter, damit die flachen Ansichten lesbar sind.
  - **Noch nicht erfüllt (AD 5):** Kriterium 9: von oben sind nach Messung 19 bis 24 % ruhig statt 55 %. Kriterium 4:
    warm 0,5 bis 1,8 % statt 2 bis 6 % (ohne Glühwürmchen). Kriterium 6, streng gelesen: Der Baumschatten unten links in
    der Ausgangsansicht misst rund 45 % der Bildbreite. Median von oben ohne Brett L 43 bis 47, mit Brett 35 bis 41
    (Ziel 30 bis 36). Blick 270° liegt im Band der Kopfzeile mit L 35,0 genau an der Grenze. Quer stehen bis
    58 923 Ecken im Bild, über der Grenze von 50 000, die am Handy eingehalten ist.
  - **Für Ticket 03:** `wald_mcp.plan('forest')` liefert noch dieselben 13 Schritte wie `anime`; was davon bleibt,
    entscheidet die Spec.
