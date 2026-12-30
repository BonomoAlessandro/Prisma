# Neubenotung «Spielsteine» nach Welle 3 (30.12.2026, Stand 26d8c2c)

Massstab unverändert (1 = Hobby, 10 = Spitzenstudio). Nur Handy, hochkant. Belege ab `.scratch/aussehen/uebergabe/neu4/`
(Aufnahmen des heutigen Stands); `neu3/…` ist der Stand vom 28.12. (vor Welle 3). Standbilder haben Pixeldichte 2,75,
die Filme mit den Namen von `neu3` Pixeldichte 1. Farbwerte sind an den Standbildern ausgelesen (R/G/B), Pixel als x/y.

## Note

**Neu 7,5, am unteren Rand** (am 28.12.: 7, oberer Rand; am 26.12.: 7; am 23.12.: 6,5; am 21.12.: 5).

## Urteil

Die halbe Stufe ist erreicht, aber knapp, und sie setzt sich aus zwei kleinen Schritten zusammen: dem Viertelpunkt vom
28.12. (Filter satt, Ziel im Dorf hell) und rund 0,2 von heute. Heute neu sind nur die feinen Teile: Die Kardanringe des
Kombinators sind Rohre statt Haarlinien und tragen ein Glanzlicht, sein Pfeil ist am Handy als Pfeil zu lesen, und der
Bodenring des Filters ist ein flaches Band statt eines Fadens. Der Kombinator liest sich damit zum ersten Mal als Gerät
und nicht als milchige Kugel mit Kratzern; der Filter hat ein eigenes Zeichen am Sockel.

Mehr ist es nicht. Spiegel, Lampe, Kristall, Prisma und Blocker sind Bild für Bild dieselben wie am 28.12., also die
Steine, die man in jedem Level sieht; Kombinator und Filter kommen im Bergwald gar nicht und am Meer selten vor. Das
Urteil über die Hauptdarsteller bleibt darum wörtlich stehen: lesbar und sauber, aber nicht begehrenswert (Kristall
flach schattiert, Spiegelglas eine getönte Platte, Prisma auf Sand ein grauer Schleier, Spiegel von der Kante ein
Strich). Von den drei Punkten, die ich am 28.12. für die 7,5 genannt hatte, ist einer gebaut (feine Teile); der Himmel
im Spiegelglas und der Fächer im Prisma kamen nie zur Wahl, den Filter als Glas hat der Nutzer abgewählt.

**Die 8 hängt am zurückgestellten Paket «Kristall und Glas».** Das ist eine Feststellung, kein Auftrag: Ohne Innenleben
im Kristall und ohne klares Glas an Kombinator, Filter und Prisma sehe ich bei den Spielsteinen keine 8, auch wenn
alles Übrige der Liste unten gebaut würde (das bringt zusammen rund 0,3 und macht aus der knappen 7,5 eine sichere).

## Was sich gegenüber dem 28.12. geändert hat

**Selbst geprüft, ob nur das Gewählte anders ist: ja.**
- *Gerechnet:* alle 46 Bilder in `nah/`, alle 24 in `ganz/` und 21 aus `oberflaeche/` (`dorf-uebung-*`, `filter-*`,
  `rezept-*`) mit einem eigenen Leser gegen `neu3` gelegt (3 Pixel Nachsicht, Schwelle 24 von 255) und, wo vorhanden,
  gegen die zweite Aufnahme des alten Stands (`neu4-kontrolle/`). An den 34 Ausschnitten der Steine bleiben meist
  unter 500 von 108 900 Pixeln, gleich viel wie zwischen den zwei Aufnahmen des alten Stands (Drehlage von Kristall
  und Filter); mehr nur, wo Lava oder Sterne im Bild sind, und dort weniger oder gleich viel wie in der Kontrolle
  (`nah/welt-4-target.jpg` 6062 gegen 10 564, `nah/welt-6-target.jpg` 909 gegen 685). Darüber liegen nur die drei Kombinatoren (`nah/welt-3-combiner.jpg` 412 gegen 145,
  `welt-4-combiner.jpg` 717 gegen 343, `welt-6-combiner.jpg` 238 gegen 15) und Bilder, in deren Ecke ein Kombinator
  steht (`nah/welt-6-mirror.jpg`, 91 gegen 1, alle bei 280–320/280).
- *Angesehen:* alle 34 Ausschnitte der Steine als Paar `neu3` | `neu4` mit Unterschiedsbild; die ganzen Bretter aller
  sechs Welten in Ruhe und gelöst. Spiegel (auch von der Kante, `nah/welt-3-mirror.jpg`, `nah/welt-5-mirror.jpg`),
  Lampe, Kristall, Prisma und Blocker sind gleich. In Meer und Wüste weichen Steine nur dort ab, wo ein roter oder
  blauer Strahl über sie läuft (Kern, siehe `licht.md`).
- *Grosse Abweichungen ohne Belang für die Steine:* Kasten mit dem Satz im Bergwald (`ganz/welt-1-ruhe.jpg`, unten),
  das schwebende Brett am Meer und bei den Sternen, Sternenstaub im gelösten Brett der Sterne, drehender Planet
  (`nah/welt-5-nah.jpg`, 520–640/360).
- *Code:* `elemente.js` unterscheidet sich zwischen 08814e8 und 26d8c2c in 17 Zeilen, alle zu den vier Massen aus
  `src/nachlesewerte.js` (Kardanrohr 0,01 → 0,02; Filterring Faden 0,008 → flaches Band 0,03; Pfeil 1,5-fach, auf festem
  Sockel 1,1-fach; Füsse des Spiegels 0,012/0,016 → 0,015/0,018).
- **Schlechter geworden ist nichts.**

**Kombinator (`fein`).** Die Ringe sind rund 3 statt 1,5 Pixel breit (gut 1 Punkt) und haben eine helle und eine dunkle
Seite; der Pfeil auf dem Teller ist ein klares Dreieck (`licht/kombinator.jpg`, alle sechs Paare;
`nah/welt-3-combiner.jpg`, `nah/welt-6-combiner.jpg`). Mit Licht bleibt der gelbe Kern frei, die Ringe decken ihn nicht
zu (`licht/kombinator-licht.jpg`). Am ganzen Brett liest man jetzt «Kugel im Ring» (`ganz/welt-3-ruhe.jpg`, 796/1278;
`ganz/welt-6-ruhe.jpg`, 665/1160). Der Körper selbst ist unverändert eine milchige Kugel mit grauem Fleck.

**Filterband (`filterband`).** Der Ring am Boden ist rund 4 statt 2 Pixel breit und satter (`oberflaeche/filter-wueste.jpg`,
Spalte 795: Zeilen 1421–1425, Mitte 157/25/31; in `neu3` Zeilen 1423–1425, Mitte 125/39/49). Er liegt flach auf dem
Sockel und ist von oben als geschlossener Kreis zu sehen, auch auf dunklen Brettern (`licht/filterband.jpg`,
`nah/welt-5-filter.jpg`, `nah/welt-6-filter.jpg`). Im Licht trägt er die Farbe des Filters weiter
(`licht/filterband-licht.jpg`). Körper des Filters unverändert (226/58/52 bei 795/1385; `neu3` 230/69/62, Drehlage).

**Füsse des Spiegels.** Im Code 3 bis 4 Hundertstel dicker, im Bild nicht zu finden (alle Spiegelbilder auf dem
Niveau der Kontrolle). Kein Gewinn, kein Schaden.

## Die Liste «zur 8» vom 28.12.

1. **Kristall mit Innenleben, klares Glas an Kombinator und Filter: offen.** Zurückgestellt («Kristall und Glas»);
   `filterglas` hat der Nutzer abgewählt, `filterglas-klar` kam nicht zur Wahl. Kristall unverändert flach
   (`nah/welt-3-target.jpg`, `nah/welt-5-target.jpg`), Kombinator milchig (`nah/welt-3-combiner.jpg`).
2. **Feine Teile auf Mindestgrösse: erledigt** für Kardanringe, Filterring und Pfeil (Belege oben). Die Füsse sind
   gebaut, aber ohne sichtbare Wirkung.
3. **Filter und Kristall gleicher Farbe auseinanderhalten: teilweise.** Das Band ist jetzt ein Zeichen, das der
   Kristall nicht hat. Farbton und Helligkeit sind weiter fast gleich (Filter 226/58/52 bei 795/1385, Kristall
   221/33/35 bei 925/1395 in `oberflaeche/filter-wueste.jpg`), beide stehen auf dem rot gerahmten Sockel, und beim
   roten Filter verschwindet das rote Band neben dem roten Rahmen fast (`oberflaeche/filter-nah.jpg`, Zeile 1 links).
   Beim grünen trägt es (Zeile 2). Der Abstand im Tonwert oder in der Deckkraft fehlt weiter.
4. **Spiegelglas mit dem Himmel der Welt; Spiegel von der Kante im Dorf: offen.** `zenit` kam nicht zur Wahl (im
   Review ohne sichtbaren Unterschied), `knauf` hat der Nutzer gelassen. Glas unverändert (`nah/welt-2-mirror-fest.jpg`,
   `nah/welt-6-mirror.jpg`); von der Kante bleibt der Spiegel ein Strich von rund 5 Pixeln (`nah/welt-3-mirror.jpg`),
   im abgedunkelten Dorf dunkel auf dunkel (`oberflaeche/dorf-uebung-1-schritt-1.jpg`, 795/932).
5. **Prisma: Fächer im Glas; grauer Schleier auf Sand: offen.** `faecher` kam nicht zur Wahl.
   `nah/welt-3-prism.jpg` unverändert.
6. **Kleine Reste: offen, unverändert.** Heller Fleck neben frontalen Spiegeln im All (`ganz/welt-5-ruhe.jpg`,
   742/1197), roter Stein auf rotem Sockel (`nah/welt-3-target.jpg`), Treppenstufen an Kanten auf Sand
   (`oberflaeche/filter-nah.jpg`, `licht/kombinator.jpg`).

## Neu gefunden

- **Glanzlicht am Kardanring.** Das dickere Rohr fängt ein helles Glanzlicht, das mit der Drehung wandert; im Vulkan
  steht es als heller Bogen mit Schein links am Ring (`nah/welt-4-combiner.jpg`, rund 160–190/150–200, hellster Punkt
  253/242/245; in `neu3` 233/233/233). Es liest sich als Metall, nicht als Licht, und tut dem Stein gut. Kein Abzug;
  zu beobachten bleibt, ob es am Gerät beim Drehen blitzt.
- **Rotes Band am roten Filter trägt wenig** (siehe Punkt 3): Band, Sockelrahmen und Körper haben denselben Farbton.
  Gering.
- **Der Kombinator hat jetzt zwei Stoffe:** saubere Metallringe um eine Kugel, die weiter milchig ist. Der Abstand
  zwischen Fassung und Inhalt ist grösser geworden; das gehört zu «Kristall und Glas» und ist kein eigener Punkt.

## Zur 8

Nach Wirkung am Handy:

1. **Kristall mit Innenleben, klares Glas an Kombinator, Filter und Prisma.** Schwer, rund 0,5: der Abstand zwischen
   «lesbar» und «begehrenswert». Zurückgestellt («Kristall und Glas»). **Ohne dieses Paket bleibt es bei 7,5.**
2. **Filter und Kristall im Tonwert trennen** (Filter heller oder durchscheinender, oder der Sockel des Filters ohne
   roten Rahmen). Mittel, rund 0,1. Den Weg über das Glas hat der Nutzer abgewählt; es bräuchte einen anderen.
3. **Spiegelglas mit dem Himmel der Welt; Spiegel von der Kante als Körper.** Gering, zusammen rund 0,1. Beide
   Vorschläge (`zenit`, `knauf`) sind an der Vorschau oder davor ausgeschieden; offen ist damit auch der Weg.
4. **Prisma: Fächer im Glas, kein grauer Schleier auf Sand.** Gering, rund 0,1.
5. **Kleine Reste** (heller Fleck im All, roter Stein auf rotem Sockel, Treppenstufen). Zusammen unter 0,1.

Ehrlich: Die Punkte 2 bis 5 machen aus der knappen 7,5 eine sichere, mehr nicht. Die 8 liegt hinter Punkt 1.

## Nicht beurteilbar

- Kein echtes Gerät, kein Tageslicht. Ob die breiteren Ringe und das Band beim Drehen ruhig bleiben (die Kanten haben
  in den Standbildern Treppenstufen) und ob das Glanzlicht am Kardanring blitzt, zeigen Standbilder nicht; die Filme
  mit Pixeldichte 1 sind dafür zu grob.
- Filter auf hellem Grund weiter nur in Rot und Grün (Wüste) und Grün (Meer, Dorf); Blau, Cyan, Magenta, Gelb auf Sand:
  kein Bild. Filter im Bergwald und im Vulkan: kein Bild.
- Kombinator auf festem Sockel (Pfeil 1,1-fach), festes Prisma, Blocker auf hellem Brett, Würfel-Level (dort bleibt
  der Filterring nach Code ein Faden), Eishöhle: kein Material.
- Bewegung der Steine nur an Bögen und Einzelbildern; Töne und Haptik nicht beurteilt.
- Gerechnet verglichen sind alle genannten Bilder; angesehen habe ich alle 34 Ausschnitte der Steine als Paar, die
  zwölf Bretter `ganz/welt-<w>-ruhe.jpg` und `-geloest.jpg`, `ganz/welt-5-ruhe-oben.jpg`, die sieben Paare in `licht/`,
  `oberflaeche/filter-nah.jpg` und `filter-wueste.jpg`, `vergleich/licht-farbspiel-meer.jpg`. Nichts aufgenommen,
  nichts gestartet; die Hilfsskripte (JPEG-Leser in Node) liegen nur im Scratchpad.
- Aus `auffaellig.md` selbst nachgesehen: Treppenstufen (zählt wie bisher, gering) und «Kristall leuchtet schon gelb»
  (zählt nicht, wie am 28.12.).
