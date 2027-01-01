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
