# 25: Nachlese zu Welle 3: Vorschläge aus der Neubenotung hinter dem Schalter `?n3=`

**Spec:** ../spec.md · Gutachten: ../gutachten/welle-3/ (steuerung.md, oberflaeche.md, animation.md, spielfluss.md) ·
Aufnahmen des heutigen Stands: ../uebergabe/neu4/ · Übergabe: ../STAND.md, Abschnitt «Stand 30.12.2026» · Die
Fehler aus der Neubenotung behebt ein eigener Auftrag (Branch `feature/aussehen-nach3`, ohne Schalter).

**Status:** ready-for-human (31.12.2026: beide Pakete gebaut, reviewt und nach `feature/aussehen` gemergt, b151477; Branches hiessen `feature/aussehen-n3-a` und `-n3-b`; die Vorschauseite ist angelegt, es fehlt die Wahl des Nutzers, danach ein eigenes Ticket für das Festschreiben)

## Ziel

Der Nutzer will die Vorschläge der Gutachter an einer Vorschauseite sehen und wählen (30.12.2026: «für die vorschläge
kannst du nochmals ein artefakt mit den einzelnen teilen machen wie sonst jeweils»). Jeder Vorschlag kommt hinter
einen eigenen Namen des Schalters `?n3=<liste>` (`src/seite/nachlese3.js`, Klasse `n3-<name>` auf `<html>`, Abfrage
`nachlese3('<name>')`). **Ohne `?n3=` bleibt alles Bild für Bild und in der Zeit wie heute.** Nur Handy (393 × 873 und
360 × 640), nur Deutsch.

## Die Namen

### Paket A, Steuerung (`eingabe.js`, `kamera.js`, `kamerawerte.js`)

| Name | Was | Anlass |
|---|---|---|
| `raste-immer` | Beim Loslassen (und am Ende des Schwungs) gleitet die Kamera immer zur nächsten Vierteldrehung, nicht nur innerhalb von 12°. Die Neigung bleibt frei. Dauer und Kurve wie die heutige Raste; aus grösserem Winkel entsprechend länger, höchstens rund 0,6 s. | steuerung.md, offener Punkt 1: Brett ruht angeschnitten |
| `sicht-passt` | Gegenentwurf dazu: Die Kamera bleibt, wo man sie loslässt, aber der Abstand passt sich der Drehung an, sodass das Brett auch bei 45° ganz im Bild ist (weich, ohne Ruck beim Drehen; bei 0° genau wie heute). | derselbe Punkt, ohne die Freiheit der Kamera zu nehmen |
| `ring-hell` | Der Aufsetzring ist auf hellem Grund (Wüste, Meer; heute 1,44 zu 1) so gut zu sehen wie auf dunklem: dunkler Begleitstrich oder mehr Deckkraft, je nach Helligkeit des Bretts der Welt. Auf dunklen Brettern unverändert. Ziel mindestens 2,5 zu 1 auf Sand. | steuerung.md, offener Punkt 2 |

Früher verworfen und zu beachten: `raste-weit` (weiterer Fangbereich), `kameraschritt`, `sicht-band`, `zenit`. Die
Vorschauseite sagt ehrlich, dass `raste-immer` weiter geht als das verworfene `raste-weit`.

### Paket B, Oberfläche (`geschichte.js`, `stil/geschichte.css`, `stil/menue.css`, `oberflaeche/menue.js`, `stil/oberflaeche.css`)

| Name | Was | Anlass |
|---|---|---|
| `reise-schnitt` | Kicker und Satz der Reise über hellem Himmel (Wüste, Meer) im Schnitt 400 statt leicht. Ziel: mindestens 3 zu 1 an der schlechtesten Stelle; messen wie `neu4/ankunft/kontrast.json`. Über dunklem Himmel unverändert. | oberflaeche.md, offener Punkt 2 |
| `reise-schatten` | Dasselbe Ziel mit kräftigerem Textschatten statt anderem Schnitt (eigene Fassung, einzeln und zusammen mit `reise-schnitt` zeigen). | derselbe Punkt |
| `satz-spaet` | Der Satz der Übergabe (Dorf → Bergwald) erscheint erst, wenn die Kamera über Dach und Schneebergen ist (heute rund 1,3 s darüber, 3,7 zu 1 gegen den Schnee). Die Gesamtdauer der Übergabe wächst höchstens um 0,3 s; die Lesezeit bleibt 2,6 s. | oberflaeche.md, spielfluss.md |
| `menue-grund` | Beim Öffnen des Menüs über einem hellen Brett (Wüste, Vulkan) deckt zuerst der Grund, dann kommen Reiter, Sternkarte und Text: nie Text über hellem Brett, nie zwei Titel übereinander («BIMSSTEIN» und «PRISMA»). Dauer des Öffnens höchstens 0,15 s länger. | animation.md, offener Punkt 1; oberflaeche.md |
| `umbruch` | Kein einzelnes Wort allein in der letzten Zeile: im Band (auch ohne «Weiter»: «braucht.» in Übung 4), im Text der Reise («Strand.» bei 360 × 640), in den Tafeln des Prologs. | oberflaeche.md |

## Je Paket verlangt

- Jeder Name wirkt allein und zusammen mit den andern seines Pakets; `raste-immer` und `sicht-passt` sind Gegenentwürfe
  (zusammen: beide wirken, muss nicht schön sein, aber nicht brechen).
- Werte als benannte Konstanten bei den bestehenden (`kamerawerte.js`, `nachlesewerte.js`, CSS-Variablen), nicht im
  Code verstreut. Node-Tests für die Werte und die Verdrahtung (je Name eine Gegenprobe).
- **Beleg «ohne Schalter unverändert»:** Pixelvergleich vorher (Basis) gegen nachher ohne Schalter an den betroffenen
  Ansichten in beiden Grössen, dazu Schritte mit virtueller Uhr für die betroffenen Abläufe (Kamera loslassen, Reise,
  Übergabe, Menü öffnen). Streuung mit vorher gegen vorher belegen.
- **Material für die Vorschauseite** nach `uebergabe/welle-3/n3-a/` bzw. `n3-b/` (von git ausgenommen): je Name ein
  Film «heute» und ein Film «neu» im gleichen Drehbuch (393 × 873, scharf wie die `w3-*`-Filme in `neu4`; wo die
  kleine Grösse zählt, auch 360 × 640), dazu Standbilder des entscheidenden Moments und je ein Bogen. `bericht.md` mit
  einer Zeile je Name: was man sieht, was es kostet (Zeit, Risiko), was ungeprüft ist, ehrliche Empfehlung.
- Betroffene Node-Tests, `npm run build`. Proben mit Bildzeiten lässt der Reviewer laufen.
- Nicht anfassen: alles ausserhalb der genannten Dateien, soweit vermeidbar (sonst im Bericht nennen); keine
  Referenzen des Bildvergleichs; nichts im Desktopformat.

## Danach

Review (Fable), Merge nach `feature/aussehen`, Vorschauseite (Baukasten `uebergabe/vorschau-w3/`) als Artifact, Wahl
des Nutzers, Festschreiben (Schalter `?n3=` weg).
