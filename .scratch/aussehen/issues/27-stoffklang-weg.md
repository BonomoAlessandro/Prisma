# 27: Der Stoffklang der Lichtwelle fällt weg

**Typ:** Aufgabe (AFK)

**Parent:** `.scratch/aussehen/spec.md` (Welle 3, P8 Töne; Ticket 22)

**Status:** ready-for-human (31.12.2026: umgesetzt b4b2ed5/468d311, von der Leitung gegengelesen und lokal nach `feature/aussehen` gemergt; am Gerät hört der Nutzer selbst)

## Anlass

Der Nutzer am 31.12.2026 nach dem Test am Poco, wörtlich: «mir ist am handy noch etwas aufgefallen und zwar der Ton
(das rauschende geräusch) welches kommt wenn ein level geschafft ist und die "Welle" über die karte rollt, klingt
schlecht. ich will diesen sound entfernen».

Gemeint ist der **Stoffklang** (`audio.stoffklang`, P8 von Welle 3): der Klang, mit dem eine Welt auf die Lichtwelle
antwortet (Laub, auslaufende Welle, Sand, Glut, singender Stein, Sternenstaub, Holz im Dorf). Er fällt in allen Welten
und im Dorf weg, auch dort, wo er eher Ton als Rauschen ist (Planeten, Sterne): ein Klang, der nur in einzelnen Welten
antwortet, wäre kein Ganzes mehr.

## Was bleibt

Alles andere am Lösungsmoment und am Levelwechsel bleibt, wie es ist: die Töne der Ziele (`audio.hit`), der Akkord
(`audio.chord`), die Abbautöne und Ticks des Levelwechsels, Sterne des Kleinen Wagens, Tastenton, Glitzern. Am Bild
(Lichtring, Steinwelle, Funken) ändert sich nichts.

## Umfang

1. `src/seite/levelfluss.js`: der Aufruf `audio.stoffklang(…)` in der Feier weg.
2. `src/seite/ton.js`: `stoffklang`, `klang`, `_schichten`, `_vorwaermen`, `_rausch`, `_sinus`, `_huelle`,
   `_rauschpuffer`, `_rauschen` weg, soweit nichts anderes sie braucht (vor dem Löschen je Name prüfen).
3. `src/klangwerte.js`: `KLAENGE`, `STOFF_JE_HIMMEL`, `RAUSCHEN`, `rauschwerte`, `durchlass`, `rauschAusgleich`,
   `schlaege`, `klicks`, `GLUT`, `STAUB`, `staubStimme`, `LEISE` weg, soweit nichts anderes sie braucht. `STERN_HZ`,
   `WECHSELTON` und `tickzeiten` bleiben. Kopfkommentar der Datei anpassen.
4. `tests/klangwerte.test.mjs`: Tests zum Stoffklang und zum Rauschen weg; die Tests zu Ticks, Abbautönen, «Stumm»,
   Vorbereiten und Wechsel bleiben und behalten ihre Schärfe. Neu: ein Test, dass die Feier ausser den Tönen der Ziele
   und dem Akkord nichts baut (keine `BufferSource`, kein zusätzlicher Oszillator), in jeder Welt und im Dorf; mit
   Gegenprobe (Aufruf wieder eingesetzt → rot).
5. `README.md` (Zeile zu `klangwerte.js`) und `CONTEXT.md` (Eintrag «Stoffklang» weg; wo andere Einträge ihn nennen,
   nachführen).
6. Suche am Schluss: `stoffklang`, `Stoffklang`, `klang-`, `KLAENGE`, `rausch` in `src tests README.md CONTEXT.md docs`
   (nicht über Binärdateien in `tools/`); was bleibt, begründen.

## Nicht anfassen

Referenzbilder, `bilder/`, `main`, Vorschauseiten, `.scratch/aussehen/STAND.md`, `CLAUDE.md`.

## Beleg

- Node-Tests `klangwerte logic typecheck testschnittstelle` und der Bau grün.
- Knoten der Feier vorher gegen nachher an der Attrappe des Tests: nachher fehlen genau die Knoten des Stoffklangs, die
  übrigen (Ziele, Akkord) sind nach Art, Zeit und Pegel gleich.
- Kein Ton am echten Gerät geprüft: das macht der Nutzer.
