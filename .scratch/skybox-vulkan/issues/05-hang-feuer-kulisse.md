# 05 – Hang, Feuer, Kulisse im alten See

Status: needs-triage (wartet auf Ticket 04)

Grundlage: `../spec.md` (Fassung 2: V6 bis V11, Prüfwerte Hang, Kostenrahmen), `../pruefung-01.md` (M3, M4, M5,
Abschnitt 7 «Was vom neuen Stand bleibt»), `../konzept-szene-technik-3.md` (Abschnitte 5 und 10).

Ziel: Rundum ein glühender Sandhang mit vielen Feuern, gezeichnet im Strandstil; im See die Inseln, Säulen und Blöcke
des ersten Stands mit Glutsaum.

## Vorbereitung

- `feature/skybox-wald` in den Vulkan-Branch mergen (Node-Test `himmelsmodelle`, `tests/himmel-probe/`,
  `tests/himmel-winkel.js`). Bei Konflikten in erzeugten Dateien (`backgrounds/skies.js`, `sw.js`): Einträge des Walds
  von der Wald-Seite, die des Vulkans von der Vulkan-Seite. Kein `git clean`, kein `npm install` (`node_modules` ist
  eine Junction auf die Hauptkopie).

## Was zu tun ist

1. **Kulisse (V6):** Fugenbänder und violette Kruste aus der Kulisse nehmen; Inseln, Basaltbündel, gestürzte Säulen
   und Blöcke bleiben. Umrisse der festen Teile als `lavaPool.shore.data` ausgeben (wie bisher die Brocken).
   Kriterium: an jedem Fels ein Glutsaum von 0,4 bis 1,3 m; bei 000 kein Blickpunkt vom Bildrand angeschnitten;
   `himmelsmodelle` grün (keine verkehrten Fächer, keine deckungsgleichen Flächen).
2. **Hang (V7), Kegel (V8):** neu zeichnen. Drei Töne je Fläche, harte Kanten, kühle Schatten. Glutbett, Lichthof,
   Russ und warme Sandfläche im Panorama. Keine freistehenden gemalten Einzelteile zwischen Naht und Schale (Lehre aus
   dem Wald, Ticket 07: sie wandern beim Schwanken der Kamera); Fehlbewegung mit `tests/himmel-probe/` messen.
3. **Feuer (V9):** Flammendaten neu: 480 bis 966 Flammen, grösser, zwei Töne, hellere Kerne; Funken am Hang zurück.
4. **Grund unter dem See (V5):** dunkle Kruste ohne Fugen.

## Ablauf (Lehre aus der ersten Fassung)

1. **Proberender zuerst** (grob, wenige Minuten), packen, Spielbilder flach in vier Richtungen und von oben in zwei,
   je neben dem alten Hang (links alt, rechts neu).
2. **Gestaltungsprüfung durch Fable** an diesen Bildern gegen die Tabelle «Prüfwerte Hang». Die Koordination zeigt das
   Bildpaar dem Nutzer.
3. Erst danach das Endrendern (ein Blender-Prozess, niedrige Priorität), Spielbilder wie in Ticket 02 (acht von oben,
   vier flach, eines quer, je neben alt), Kosten gegen den Rahmen.

## Kommentare
