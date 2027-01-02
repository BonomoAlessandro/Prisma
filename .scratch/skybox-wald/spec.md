# Skybox Wald neu: Spec

Abgeschlossen: am 2.1.2027 vom Nutzer am Poco abgenommen und in `main` (Übergabe in `STAND.md`). Stand der Spec 1.1.2027
mit Nachträgen vom 2.1.2027, Branch `feature/skybox-wald`. Erste Welt des Vorhabens «Skyboxen im Zeichenstil der Strandinsel».

Grundlagen, beide vollständig lesen, bevor gebaut wird:

- `konzept-art-direction.md` (im Folgenden **AD**): Stilanalyse Strand, Diagnose Wald, Zielbild, Palette, Lesbarkeit,
  Abnahmekriterien.
- `konzept-szene-technik.md` (im Folgenden **ST**): Bauplan, Ebenen, Stil, Etappen, Kostenrahmen, Blender, Aufrufe.

Diese Spec legt fest, was gilt, wo die beiden Konzepte sich widersprechen oder etwas offen lassen. Sonst gilt für
das Aussehen AD und für den Bau ST.

## Vorgaben des Nutzers (1.1.2027, wörtlich)

1. «Persönlich finde ich den Strand bisher am schönsten und ich mag den zeichenstil der Inseln im Hintergrund sehr.
   Ich will versuchen den Zeichenstil auch auf die anderen skyboxen zu übernehmen.»
2. «das wichtigste bei diesem umbau ist, dass die skybox danach professionell aussieht als wäre sie von einem der
   renomiertesten gamestudios der welt»
3. «es insegsamt aber doch auch arauf geachtet werden, dass die bneötigte rechnenleitunst und die grösse der skybox
   nicht zu gross wird. Das spiel sollte am schluss auch möglichst effizient und mit möglichst tiefen akkuverbrauch
   gespielt werde könne»

Massgeblich ist das Handy: hochkant, Blick steil von oben (393 × 873). Dort sieht man nur Boden und Bäume im Umkreis
von rund 30 m um das Brett (ST 1.3). Dieses Bild ist das Hauptbild.

## Entscheide

| Nr. | Frage | Entscheid | Herkunft |
| --- | --- | --- | --- |
| E1 | Tageszeit | **Mondnacht in Farbe** (AD 3.1, Variante A). ST rechnet mit Abendlicht; es gelten die Nachtwerte aus ST 2.9 (Hauptlicht kühl, `belichtung` um 5) und die Palette aus AD 3.3. Der Gegensatz ist Mintgrün im Licht gegen Indigoviolett im Schatten, Warmes nur als Akzent (2 bis 6 % der Fläche) | Geschichte, Sterne, Glühwürmchen, Mondbrett |
| E2 | Neubau oder Umbau | **Neubau** `tools/blender/szenen/forest/szene.py` mit Stil `forest`, Daten `sky/forest` (ST 5). `wald_scene.py`, Stil `anime`, `wald_anime.blend`, `sky/anime`, `out/anime` bleiben bis zur Abnahme unberührt | ST 5 |
| E3 | Komposition | **Lichtung** unter dem Brett, dunkler Waldrand als Rahmen, vier Blickpunkte im Ring, Hauptgipfel geradeaus (AD 3.5). Masse aus AD sind Bildanteile und werden am Kamerakegel geeicht (ST 2.1, `top_max(r)`) | AD 3.5, ST 2.1 |
| E4 | Nahe Fichten | Ebene `paintedInstances`, Fichte aus `rohr` und gefalteten `blatt` (ST 2.3, Anhang A als Start), 5 Modelle (seit 1.1.2027 sechs: Das sechste ist die gemalte Kulisse aus Felsen, Stümpfen, Farn und Kieseln und ersetzt die Felsebene `bakedMesh` aus E5, ohne zusätzlichen Zeichenaufruf; kein siebtes), **höchstens 400 Instanzen**, drei Grössen, in Gruppen mit Lücken. Form nach AD 3.4 nacharbeiten (Etagen, Rosette von oben, Lichtseite) | ST 2.3, AD 3.4 |
| E5 | Nahe Felsen | **Ja, als `bakedMesh`**: zwei bis drei kantige Felsgruppen mit Mooskappe (`S.boulder`), höchstens 6 000 Ecken und 9 000 Dreiecke, Textur 512². AD wollte sie nur gemalt; am Handy ist das Panorama am Boden aber weich (ST 1.3), Schärfe und damit der Zeichenstil der Insel kommt nur aus Ebenen des Spiels. Alles unter 1 m bleibt im Panorama | ST 2.4, 6.3 |
| E6 | Nebel | Nur gemalt (Shader der Szene, ST 2.6). `mistSheets` entfällt, `toonInstances` entfällt | ST 2.6, AD 3.6 |
| E7 | Glühwürmchen | Bleiben (`glowParticles`, höchstens 50, gelbgrün: in den Daten `color [0.2, 0.27, 0.0]`, `halo [0.13, 0.19, 0.0]`, linear und additiv; die AD nannte `#D9F06A`, Entscheid im Ticket 06), in Schwärmen bei Blickpunkten und Waldrand, nicht am Umriss des Bretts | AD 3.6 |
| E8 | Himmel | Nachthimmel mit Mond und Sternen. Erste Wahl: gemalt mit `himmel: 'mondnacht'` wie heute (das Dorf nutzt denselben Weg mit `sterne` aus einer eigenen Szene), Mond rund dreimal so gross wie echt, Wolken nur unter 35° und nicht im Feld des Kleinen Wagens (AD 3.7). Verlangt der Weg die alte realistische Fassung (`anime.sky_mask()`, ST 5) und lässt sich das nicht klein lösen: gerenderter Nachthimmel (`himmel: None`, eigene `sky_group`). `sky.stars` 0.3 mit `starsAboveHorizon` bleibt | AD 3.7, ST 2.8 |
| E9 | Licht | Mondlampe mit `hauptlicht`, Azimut wie heute, Höhe Start 45° (AD 3.2); in Etappe 2 drei Höhen vergleichen (38°, 45°, 52°). Kräftiges indigoblaues Fülllicht, kein Fleck unter L 10 | AD 3.2, ST 2.9 |
| E10 | Pinsel am Handy | Aus (`"mobile": 0`). In der Gestaltungsprüfung drei Fassungen vergleichen (aus, 3, 2). An nur mit Akkuvergleich am Poco und Ja des Nutzers | ST 6.3 |
| E11 | Moosbrett | Zuerst unverändert. Die Nachfärbung (`#1D4A57` nach `#1E5850`, AD 4.1) ist ein **eigener Commit** nach der Gestaltungsprüfung, nur Daten (`pack.mjs --brett forest`), weil sie die Wahl des Nutzers vom 9.11.2026 ändert. **Vom Nutzer am 2.1.2027 am Bildpaar angenommen** («ich bleibe beim grüneren brett»), Commit `e20d667` bleibt | AD 4.1 |
| E12 | Lichter von Noas Dorf, goldene Lärchen | Nicht in dieser Runde | AD 6 |
| E13 | Spielcode | Unter `src/` keine Änderung nötig (ST 2.11). Zeigt sich doch eine: klein halten, begründen, Tests des Teils. Zugelassen am 1.1.2027: Option `on` an `glowParticles` (Anteil der Zeit an, Vorgabe 0.3 = bisheriges Verhalten), damit 4 bis 8 Glühwürmchen im Bild leuchten, ohne mehr Partikel | ST 2.11 |
| E14 | Rendern | CPU (dieser Rechner hat nur eine Intel Arc 140T, kein OptiX; ST 7.2). Headless über `kopflos.py`, immer `--python-exit-code 1`, immer nur ein Blender-Prozess | ST 7 |

## Kostenrahmen (hart)

Aus ST 6.2, gemessen gegen den Wald von heute:

| Grösse | Grenze | heute |
| --- | --- | --- |
| `base` | höchstens 1,40 MB | 1,44 MB |
| `hd` | höchstens 4,0 MB | 4,56 MB |
| Grafikspeicher base | Ziel 43 MB, höchstens 45 MB (Felstextur) | 43 MB |
| Grafikspeicher hd | höchstens 214 MB | 214 MB |
| Zeichenaufrufe ganzes Bild (Handy, Ausgangsansicht) | höchstens 79 | 79 |
| Dreiecke der Ebenen im Bild | höchstens 60 000 | 58 568 |
| Ecken der Instanzen im Bild | höchstens 50 000 bei Zoom 1 (Entscheid vom 2.1.2027, unten) | 33 118, quer 108 120 |
| bildfüllende durchsichtige Ebenen | 0 | 2 |
| zusätzliche Renderpässe am Handy | 0 | 0 |
| Partikel | höchstens 50 | 50 |
| Zeit je Bild (`tests/himmel-kosten.js`) | höchstens heute plus 5 %, je Format für sich | hochkant 2,16 ms, quer 2,35 ms (Review, allein gemessen) |

Ruhe-Bildrate 30 bleibt ungestört (ADR 0009), keine Spiegelung (ADR 0010). Wird eine Grenze gerissen, wird das
gemeldet und nicht still hingenommen; die Gestaltung weicht dann auf das gemalte Panorama aus.

**Entscheid zur Grenze der Ecken (Orchestrierung, 2.1.2027, nach dem Review M1):** Die Grenze gilt für Zoom 1. Quer und
ganz herausgezoomt (Faktor 1,25) sind es bis 51 619 Ecken, in 43 von 1200 Ansichten über 50 000; bei Zoom 1 höchstens
48 762, hochkant höchstens 37 865. Hingenommen, weil die Grenze der Bildzeit dient und diese gemessen besser ist als
beim alten Wald (quer 2,18 gegen 2,35 ms, alter Wald quer 108 120 Ecken), und weil Abhilfe ein neues Rendern verlangte.
Ein weiteres Modell oder weitere Instanzen im Nahbereich sind damit ausgeschlossen.

## Abnahme

Die 21 Kriterien aus AD 5 gelten. Zusätze:

- Kriterium 18 (Grafikspeicher): Grenze wie oben (Ziel 43 MB, höchstens 45 MB).
- Kriterium 19: Grenzen wie in der Tabelle oben (höchstens 400 nahe Fichten statt «nicht mehr als 1464»).
- Die gestalterische Prüfung macht ein Fable-Gutachter an Bildern aus dem Spiel (Handy hochkant zuerst, neben dem
  Strand), nicht der Umsetzer. Ohne sein Ja wird nicht lang gerendert.
- Am Ende urteilt der Nutzer am Poco.

## Ablauf

Etappen nach ST 4.2, als Tickets unter `issues/`:

| Ticket | Etappen | Wer | Ergebnis |
| --- | --- | --- | --- |
| 01 | 0 bis 2: Basis und Messwerte, Gerüst, Modelle, Nahbereich | Opus | Vorschauen aus Blender (Handy zuerst), Modellblatt |
| 02 | Zwischenprüfung der Vorschauen | Fable | Mängelliste oder Ja |
| 03 | 3 und 4: Ferne, Himmel, Vorabfassung im Spiel | Opus | Wald läuft im Spiel, Kosten gemessen |
| 04 | 5: Gestaltungsprüfung an Spielbildern | Fable | Mängelliste, Entscheid Pinsel und Brettfarbe |
| 05 | 6 und 7: Nachbesserung, Endrendern, Packen | Opus | `backgrounds/forest/` neu |
| 06 | 8: Tests, Messungen, Review, Referenzen, README, Aufräumen | Opus, Review Fable | fertig zur Abnahme am Poco |

## Rohdaten

Sparsam (ST 4.6): Vorschauen nach `tools/blender/out/forest/vorschau/`, nach jeder Runde bis auf die letzte löschen;
EXR nach dem Packen löschen. Nichts aus `out/anime`, `sky/anime`, `wald_anime.blend` löschen, bevor der Nutzer den
neuen Wald abgenommen hat. Der Ordner `bilder/` gehört dem Nutzer.
