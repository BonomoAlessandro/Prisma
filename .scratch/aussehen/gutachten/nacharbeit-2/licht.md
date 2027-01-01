# Neubenotung «Licht und Strahlen» nach der Nacharbeit zu Welle 2 (28.12.2026, Stand 08814e8)

Massstab unverändert (1 = Hobby, 10 = Spitzenstudio). Nur Handy, hochkant. Belege ab `.scratch/aussehen/uebergabe/neu3/`
(Aufnahmen des heutigen Stands); `neu2/…` ist der Stand vom 26.12. Bei Filmen steht die Zeit in Sekunden. Farbwerte sind
an den Standbildern ausgelesen (R/G/B).

## Note

**Neu 8** (am 26.12.: 8; am 23.12.: 7,5; am 21.12.: 6).

## Urteil

Die 8 steht, und sie steht etwas fester als am 26.12., ohne dass sie steigt. In den Welten ist am Licht nichts
anders: Strahlen, Farben, Komet, Treffer, Lichtstoss und Welle der Lösung sind Bild für Bild gleich, `strahlen.js` hat
zwischen den zwei Ständen keine Zeile Unterschied. Gewonnen hat das Licht im Dorf: Der Kegel der Führung geht weich aus
statt in einem Bild, er kommt in «Mischung» mit dem Licht am Kristall an, und das «Nein» am falschen Stein ist jetzt
eine rote Welle am Boden, die im Dunkeln sofort trägt und dieselbe Sprache spricht wie der Ring des Treffers. Knapp
bleibt die 8 aus denselben Gründen wie am 26.12.: Rot und Blau sind auf Sand satte Farbbänder ohne heissen Kern, Weiss
ist dort schmaler als die Farben, die Funken des Treffers gehen auf hellem Grund unter, und niemand hat das Ganze am Poco
im Tageslicht gesehen.

## Was sich gegenüber dem 26.12. geändert hat

**Geprüft, ob nur das Genannte anders ist: ja.**
- *Standbilder:* alle 24 in `ganz/`, alle 46 in `nah/` und die sechs `oberflaeche/rezept-<welt>.jpg` gegen `neu2`
  gelegt (mit 2 bis 3 Pixeln Nachsicht). Im Brett weichen nur Drehlagen von Kristall und Filter und Bewegtes ab (Lava,
  Wellen, Glühwürmchen). Querschnitte der Strahlen sind gleich bis auf Rauschen: Blau auf Sand im Kern 125/131/241 gegen
  126/134/241, Weiss 239/238/236 gegen 238/237/235 (`ganz/welt-3-geloest.jpg`, Zeile 1100), Rot am Meer 255/126/87
  gegen 255/126/88 (`ganz/welt-2-geloest.jpg`, Zeile 1200).
- *Filme:* `welt-1` bis `welt-6` an 27 Zeitpunkten um den letzten Zug (−0,2 bis +2,5 s) und über 4 s nach «Weiter»,
  dazu `weigern-sand`, `weigern-dunkel`, `bedienung`, `bestwert`, `nach-geloest`, `reise`: höchstens rund 1 Prozent der
  Pixel weicht ab, und nur an Einzelbildern (Komet oder Welle um ein Bild versetzt, Lava). Die Zeiten stimmen: letzter
  Zug bis Karte ±0,06 s, «Weiter» bis spielbar ±0,04 s (`zeiten.md`). Bogen `boegen/eng-treffer-sand.jpg`: gleiche
  Folge wie in `neu2`.
- **Kein Befund ausserhalb des Genannten.** Im Film `welt-3-hoch` (9,8 s) sind die beleuchteten Filter grün und rot
  statt weisslich; das ist die genannte Änderung am Filter (im Licht leuchtet er auf hellem Grund nur noch mit 0,35
  statt 0,8, `elemente.js:1454`). Der Strahl davor und dahinter ist gleich.
- *Nebenbefund aus dem Code, kein Abzug am Handy:* Die rote Welle kommt nur bei Berührung, nicht mit der Maus
  (`feld.js:440-441`). Wer das Dorf am Rechner prüft, sieht sie nicht.

**Dorf.**
- *Kegel blendet weich aus: behoben.* Beim Weigern in Übung 1 war der Kegel in `neu2` von einem Bild aufs nächste
  weg, jetzt geht er in rund 0,15 s aus (`boegen/eng-kegel-weigern.jpg`, 8,41–8,56 s). Beim Wechsel des Schritts
  blendet der alte Kegel aus, bevor der neue wächst (`boegen/eng-kegel-aus.jpg`, 8,13–8,86 s). Kein Schnitt mehr.
- *Kegel wandert in «Mischung» mit dem Licht: stimmt.* Der Kegel bleibt am Spiegel, bis der sich dreht (bis rund
  10,05 s), der rote Komet läuft 10,13–10,16 s, der Kegel steht ab 10,14 s am Kristall, das Rezept blendet ab 10,2 s
  ein (`boegen/eng-kegel-mischung.jpg`; `film/rezept-4-hoch/beobachtet.json`). In `neu2` kam der Kegel 0,6 s nach dem
  Schritt (`neu2/film/uebung-4-hoch`, 9,47 → 10,08 s), jetzt nach 0,14 s (9,48 → 9,62 s). Das Auge folgt dem Licht und
  ist am Ziel, wenn dort Gelb entsteht (`oberflaeche/dorf-uebung-4-schritt-3.jpg`).
- *Rote Welle beim falschen Stein: gut.* Ein roter Ring wächst in rund 0,3 s auf gut ein Feld und verblasst
  (`boegen/eng-falsch-1-brett.jpg`, 3,92–4,25 s; am festen Spiegel `boegen/eng-falsch-1-fest.jpg`, 7,80–8,13 s).
  Gleichzeitig pulst der Kegel am richtigen Stein warm auf und die Hand erscheint: «hier nicht, dort» in einem Blick.
  Auch neben einem roten Strahl bleibt der Ring lesbar (`boegen/eng-falsch-4-brett.jpg`, 3,9–4,2 s und 7,82–8,1 s).
  Es ist dieselbe Welle wie beim festen Stein in den Welten (`boegen/eng-weigern-sand-spiegel.jpg`, 3,28–3,65 s,
  unverändert), also eine Sprache für «geht nicht» im ganzen Spiel. Ein kleiner Abzug: Am Brettrand läuft der Ring
  über die Beete hinaus (`boegen/eng-falsch-4-brett.jpg`, 7,9–8,1 s).
- *Nur das genannte Ziel behält den hellen Umriss:* Als Licht ist das richtig gewichtet, es gibt einen Kegel (hier
  tippen) und einen hellen Stein (dorthin soll es), nicht zwei Kegel (`oberflaeche/dorf-uebung-1-schritt-1.jpg`,
  Kristall bei Pixel 787/1263). Übung 2, Schritt 2 hat vier helle Steine zugleich (`film/uebung-2-hoch`, ab 8,3 s);
  das ist dort die Aussage (Prisma und drei Farben) und stört nicht.
- *Offen geblieben:* Der rote Rand des festen Spiegels bleibt im hellen Kegel blassrosa
  (`boegen/eng-kegel-weigern.jpg`, 7,78–8,2 s), unverändert gegenüber `neu2`.

**Filter und Licht.** Auf Sand und Meer liest man jetzt, was der Filter mit dem Licht tut: Weiss hinein, Rot heraus;
Rot bleibt am grünen Filter stecken (`oberflaeche/filter-nah.jpg`, rechte Spalte). Vorher war der Filter im Licht ein
weisslicher Fleck. Für das Licht ist das ein kleiner Gewinn in der Lesbarkeit der Farbe.

## Zur 8

Die 8 ist erreicht; die Liste nennt, was sie sichert und was zur 8,5 fehlt. Aus der Liste vom 26.12. **erledigt:** die
erste Hälfte von Punkt 6 (Kegel blendet weich aus). Alles andere ist unverändert offen, nach Wirkung am Handy:

1. **Abnahme am Poco im Tageslicht.** Schwer, weil die Note ohne sie nur an Aufnahmen hängt. Kein Bau, liegt beim
   Nutzer; P10 trifft es nicht.
2. **Heisser Kern für Rot und Blau auf Sand** (als Vergleich). Mittel, rund 0,2: Es ist der Grund, warum die 8 knapp
   ist. In `STAND.md` für P10 vorgemerkt, **im Text von P10 in `spec.md` steht es noch nicht.**
3. **Weiss und Gelb auf Sand so breit wie die Farben** (Weiss rund 8 Pixel, Blau rund 18 Pixel breit,
   `ganz/welt-3-geloest.jpg`, Zeile 1100). Gering bis mittel, rund 0,1. War der Nacharbeit zugedacht und ist nicht
   gebaut; in `STAND.md` für P10 vorgemerkt, **im Text von P10 noch nicht.**
4. **Funken des Treffers auf hellem Grund 1,5-mal.** Gering, rund 0,1. **P10 trifft es.**
5. **Fächer im Prisma.** Gering. **P10 trifft es.**
6. **Roter Rand des festen Spiegels im Kegel kräftiger.** Gering. **Keinem Paket zugeordnet.**
7. **Vignette auf den Tagwelten.** Gering. P9b trifft es, nicht P10.
8. **Ruhender Strahl strömt; Schein von unten im Vulkan.** Das ist der Schritt zur 8,5. Zurückgestellt, in keinem
   Paket.
9. **Harter weisser Strich an der Brettkante der Planeten im steilsten Blick.** Klein. **Keinem Paket zugeordnet.**
10. **Rote Welle am Brettrand begrenzen** (neu). Klein. **Keinem Paket zugeordnet.**

Ehrlich: Mit den Punkten 2 bis 5 ist die 8 nicht mehr knapp, sondern sicher. Über die 8 hinaus führt nur Punkt 8.

## Lücken des Materials

- Kein echtes Gerät, kein Tageslicht, keine OLED-Anzeige: Sättigung und Helligkeit der Strahlen auf Sand sind nur an
  Aufnahmen beurteilt.
- Bewegung nur an Bögen und Einzelbildern (Filme mit Pixeldichte 1, rund 60 Bilder je Sekunde); kein laufender Film.
  Wie weich Kegel und Welle wirken, ist aus Bildfolgen geschlossen. Töne und Haptik nicht beurteilt.
- Rote Welle beim falschen Stein nur in Übung 1 und 4 aufgenommen (`falsch-1`, `falsch-4`), beide auf abgedunkeltem
  Gras; an einem Stein dicht am Rand nur einmal. Mit «weniger Bewegung»: kein Bild.
- Eishöhle, Würfel-Level, Querformat: kein Material.
- Die vorgeschlagenen Werte (Kern, Breite, Funken) sind nicht ausprobiert; nichts aufgenommen, nichts gestartet.
- Gerechnet verglichen sind alle genannten Bilder und Filme; angesehen habe ich davon die Blätter der Steine, Wüste,
  Meer und Planeten als ganzes Brett, die Filterbilder, drei Dorfbilder und neun Bögen (Liste in `elemente.md`, dazu
  `eng-weigern-sand-spiegel`).
