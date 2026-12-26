# Gutachten «Animation» nach Welle 2 (26.12.2026, Aufnahmen vom Stand cca6aff, Handyformat 390 × 844)

**Note neu: 7,5** (am 21.12.2026: 6, am 23.12.2026: 7). Massstab unverändert: 1 = Hobby, 10 = Spitzenstudio.

Belege liegen unter `.scratch/aussehen/uebergabe/neu2/` (Bögen `boegen/…`, Einzelbilder `film/<name>/NNNN.jpg`), Zeiten
in Sekunden ab Filmbeginn, gemessen aus `zeiten.json`, `tipps.json` und `beobachtet.json`.

## Urteil

Der Kern des Spiels ist jetzt auf hellen wie auf dunklen Brettern auf Studio-Niveau: Die Nacharbeit hat genau die drei
Dinge behoben, die am 23.12. zur 8 fehlten und im Brett lagen. Ring der Drehung, Trefferring und das rote «Nein» sind
auf Sand klar zu lesen, die Karte «Gelöst» kommt erst, wenn die Welle den Rand erreicht hat, und sie ist nach «Weiter»
in rund 0,1 s weg, bevor das neue Brett wächst. Welle 2 bringt dazu viele kleine, saubere Bewegungen: Die Raute der
Kopfzeile füllt sich 70 ms nach dem Treffer mit einem kleinen Stoss, die Knöpfe der Kapsel geben sichtbar nach, die
Hand kommt und geht weich, das Band wechselt den Satz in 0,2 s, der Prolog schwenkt zwischen den Tafeln statt zu
blenden, und Noas Lampe antwortet auf den Finger mit einem wachsenden Strahl.

Für die 8 reicht es noch nicht, aus zwei Gründen. Erstens haben die neuen Teile (Angebot, Überblendungen, Abschied vom
Dorf, Führung) an ihren Nahtstellen harte Schnitte in einem Bild, einen Textsprung und doppelte Sterne: Das ist die
Sprache einer Webseite mitten in den ersten zwei Minuten, die jeder neue Spieler sieht. Zweitens ist alles, was Welle 3
gehört, unverändert: leeres Brett im Wechsel, milchiger Startpuls auf Sand, die schwache Welle der Schlusswelten, zwei
Titel zwischen Start und Menü, die Landung der Reise ohne Akzent, der lange Weg vom Dorf in den Bergwald. Schlechter
geworden ist nichts; neu sind nur die Nahtstellen der neuen Teile. Den Ton kann ich weiter nicht beurteilen.

## Frühere Befunde

- **B1 Drehung ohne Gewicht: im Kern behoben.** Spiegel in rund 70 ms im Ziel (Wüste 5,08 bis 5,15 s), danach der Ring,
  jetzt auch auf Sand klar (5,17 bis 5,46 s, `boegen/eng-drehung-sand.jpg`; dunkel 5,15 bis 5,45 s). Der Grössenstoss
  beim Einrasten ist als kurzes Anschwellen zu ahnen (5,15 bis 5,20 s). Überschwingen und Vorwegnahme sieht man am Handy
  weiter nicht; das bleibt so.
- **B2 Lösungsmoment: weitgehend behoben, Kamera steht.** Auf Sand ist die Zeit vor der Welle gefüllt: Treffer mit
  rotem Ring 8,88 bis 9,13 s, Lichtstoss 9,15 bis 9,31 s, Welle ab 9,50 s (`boegen/eng-treffer-sand.jpg`,
  `eng-loesung-sand.jpg`); es bleibt eine Ruhe von rund 0,17 s. Meer: Lichtstoss 9,08 bis 9,28 s, Welle ab 9,38 s. Die
  Kamera steht still; die Rückfahrt hat der Nutzer abgewählt.
- **B3 Strahl springt um: behoben** (wie am 23.12.); der Trefferring ist jetzt auch auf Sand kräftig.
- **B4 Levelwechsel: im Bild behoben, ohne Ton.** Von «Weiter» bis spielbar 1,05 bis 1,28 s (alle sechs Welten,
  `beobachtet.json`). In `src/seite/ton.js` gibt es weiter keinen Klang für Abbau und Aufbau (P8).
- **B5 Tafel «Gelöst»: behoben.** Die Karte erscheint, wenn die Welle am Rand ist (Meer: Ring am Rand 10,18 bis
  10,28 s, Karte ab 10,28 s; Wüste ab 10,41 s), steigt 12 Pixel mit einer schnellen Kurve (420 ms, nach 0,1 s fast
  da), die Drehungen zählen in 0,18 s hoch (10,53 bis 10,71 s, `boegen/eng-karte-sand.jpg`). Vom letzten Treffer bis
  zur Karte 1,48 bis 1,68 s. Abgang 13,81 bis 13,91 s, kein Geist mehr (`boegen/eng-wechsel-sand.jpg`).
- **B6 Ton: nicht geprüft.** Neu laut Code der Tastenton (`taste`). Wellen, Wechsel und Karte bleiben stumm.
- **B7 Weigerung: auf Sand behoben.** Satter dunkelroter Ring 3,32 bis 3,68 s, deutliches Wackeln
  (`boegen/eng-weigern-sand-spiegel.jpg`). Neu schwach im abgedunkelten Dorf, siehe Neu 7.
- **B8 Start, Menü, Prolog: teilweise.** Der Prolog ist neu und gut (Schwenk zur nächsten Tafel rund 2,5 s, Text aus
  19,6 bis 20,1 s, neuer Text 20,2 bis 20,5 s; Lampe: Strahl wächst 27,66 bis 27,96 s). Offen: Zwischen Start und Menü
  stehen weiter zwei Schriftzüge «PRISMA» (`film/einstieg-hoch/0335.jpg`, 7,02 s), und 0,25 s nach dem Tipp (6,57 s)
  ist noch nichts geschehen (`0323.jpg`, 6,82 s).
- **B9 Zeigehand: behoben.** Auftritt in rund 0,2 s (8,48 bis 8,68 s), Abgang weich (7,05 bis 7,18 s), Tippwelle im
  Takt von 1,3 s (`boegen/eng-hand-tippen.jpg`, `eng-hand-lang.jpg`). Das Nicken des Steins hat der Nutzer abgewählt.
- **B10 Rückmeldung am Handy: weitgehend behoben.** Der Füllring beim langen Drücken ist da (Meer 16,86 bis 17,10 s,
  `boegen/eng-lang-level.jpg`). Haptik ungeprüft.
- **B11 Reise: teilweise.** Im heutigen Film läuft der Abstieg ohne Schrift (Tipp 29,39 s, Text bei 30,09 s weg,
  `film/reise-hoch/1806.jpg`). Die Landung hat keinen Akzent: Der Stern verblasst, das Brett steht, die Strahlen sind
  da (32,0 bis 32,6 s, `1921.jpg`, `1957.jpg`).
- **U-E1 Welle der Schlusswelten: offen.** Unverändert Doppelring mit rund 0,3 s Nachglühen der Rasterlinien
  (Planeten 7,65 bis 8,60 s, `boegen/eng-loesung-dunkel.jpg`).
- **U-E2 Funkenregen: behoben** (wie am 23.12.).
- **U-E3 Antwort nach «Weiter»: behoben.** Ein zu früher Tipp aufs gelöste Brett bekommt einen Ring am Tipp-Ort
  (`boegen/nach-geloest-hoch-loesen.jpg`, 7,23 bis 7,43 s), unter der Karte leuchtet «Weiter» 0,3 s auf (10,28 bis
  10,55 s, `boegen/eng-weiter-leuchtet.jpg`). Ein Tipp während des Aufbaus ist in keinem Film.
- **Welle 1, Neu 1 und 2: offen.** Leeres Brett im Wechsel (Wüste 14,06 bis 14,11 s, Planeten 12,25 bis 12,30 s,
  `boegen/eng-wechsel-…`); Startpuls färbt die Teller auf Sand milchig (`film/welt-3-hoch/0931.jpg`, 15,51 s, gegen
  `1021.jpg`, 17,01 s). **Neu 3 bis 5** (roter Ring, Loch vor der Welle, Geist der Tafel): behoben (B7, B2, B5).

## Neu aufgefallen

1. **Angebot: drei harte Schnitte.** Nach der Wahl verschwinden beide Knöpfe in einem Bild, der Tippring bleibt allein
   stehen (`film/einstieg-hoch/3262.jpg` und `3263.jpg`, 57,49 auf 57,50 s; «Gleich in den Wald» ebenso zwischen 57,80 und 57,85 s).
   Beim Erscheinen steht «IM DORF» in einem Bild voll da, alles andere blendet erst ab 54,0 s ein (`3046.jpg`,
   `3048.jpg`, 53,89 auf 53,92 s). «Überspringen» ist zwischen 53,25 und 53,32 s weg, der Text blendet erst ab 53,4 s.
   Gewicht: mittel bis hoch; es ist die erste Entscheidung des Spiels, und der goldene Knopf blendet 0,9 s lang ein,
   um dann in 16 ms zu verschwinden.
2. **Abschied vom Dorf: Der Text springt.** Beim Tippen fällt «TIPPEN» weg und der Satz rutscht in einem Bild rund
   33 Pixel nach unten (`film/uebung-4-hoch/1639.jpg` und `1641.jpg`, 27,38 auf 27,41 s). Gewicht: mittel.
3. **Der Lichtkegel der Führung geht in einem Bild aus**, der neue wächst in 0,45 s (uebung-1, 8,40 auf 8,41 s,
   `boegen/eng-kegel-weigern.jpg`; `src/seite/fuehrung.js:442` entfernt die alten Kegel sofort). Das geschieht bei jedem
   Schritt mit neuem Ziel. Gewicht: mittel.
4. **Doppelte Sterne in beiden Überblendungen.** Ins Dorf stehen 0,25 s lang zwei Polarsterne an verschiedenen Orten
   (57,62 bis 57,89 s, `film/einstieg-hoch/3274.jpg`); in den Wald zwei Sterne und zwei Schwärme (59,9 bis 60,3 s,
   `film/einstieg-wald-hoch/3409.jpg`). Gewicht: klein bis mittel; der Stern ist die Hauptfigur der Geschichte.
5. **Zwei Schriften übereinander an zwei weiteren Stellen.** Beim Schliessen der Übersicht liegen Kopfzeile und Kopf
   der Übersicht übereinander, die Kapsel steht schon (`film/bedienung-hoch/1638.jpg`, 28,41 s); vom Menü in den
   Prolog steht «Überspringen» voll über dem ausblendenden Menü (`film/einstieg-hoch/0431.jpg`, 10,31 s). Klein.
6. **Füllring in zwei Formen, und er schliesst nie.** Die Hand zeigt ihn zuerst klein und im Uhrzeigersinn (9,28 bis
   10,08 s), in der Schleife und beim echten Drücken ist er gross und läuft dagegen (17,90 bis 18,30 s); beim blossen
   Tippen liegen beide übereinander (`film/uebung-1-hoch/0761.jpg`, 12,75 s). Beim echten Drücken dreht der Spiegel bei
   rund 85 Prozent des Rings (22,83 auf 22,86 s; Meer 17,10 auf 17,13 s). Gewicht: klein bis mittel, weil genau dieser
   Schritt die schwierigste Geste lehrt.
7. **Weigern im abgedunkelten Dorf kaum zu sehen.** Das Prisma, das noch nicht dran ist, wackelt nur leicht, der rote
   Ring fehlt praktisch (uebung-2, 3,78 bis 3,95 s, `boegen/eng-nicht-dran.jpg`); am festen Spiegel im Kegel ist der
   rote Rand blass (7,76 bis 8,2 s). Gewicht: klein bis mittel.
8. **Vom Dorf in den Bergwald: 15,9 s und zwei Tipps** (22,0 bis 37,9 s), davon gut 1 s nur Satz vor fast leerem
   Himmel (23,9 bis 25 s, `boegen/eng-abschied-dorf.jpg`). Die Fahrt danach ist stark. Gewicht: mittel, bekannt (P7c).
9. **Abschluss einer Welt: gut, aber klein.** Der Wagen zeichnet sich 11,35 bis 11,58 s, der neue Stern blitzt bis
   11,85 s (`boegen/eng-abschluss-karte.jpg`), am Handy rund 50 Pixel breit (`film/reise-hoch/0703.jpg`). Kein Mangel.

## Was zur 8 fehlt (nach Wirkung am Handy)

1. **Nahtstellen des Einstiegs glätten** (Nacharbeit zu Welle 2; bringt rund 0,25). Knöpfe des Angebots nach der Wahl in
   180 ms ausblenden (der gewählte zuletzt, der Tippring läuft darauf aus); «IM DORF» mit derselben Verzögerung wie der
   Satz; «Überspringen» in 200 ms aus; beim Abschied die Zeile «TIPPEN» nur unsichtbar machen (Platz bleibt) oder den
   Satz in 250 ms (ease-out) nachrücken lassen.
2. **Kegel der Führung weich aus** (Nacharbeit zu Welle 2; rund 0,1). Alter Kegel in 200 ms auf Deckkraft 0 und Grösse
   0,6, dann entfernen; der neue wächst wie heute.
3. **Überblendungen mit einem Stern** (Nacharbeit zu Welle 2; rund 0,1). Gemalten Polarstern und gemalte Glühwürmchen
   in den ersten 150 ms der Blende ausblenden, erst dann kreuzen; oder der neue Stern beginnt am Ort des alten.
4. **Füllring vereinheitlichen und schliessen** (Nacharbeit zu Welle 2; rund 0,05 bis 0,1). Überall Halbmesser 36,
   gegen den Uhrzeigersinn; Füllung von 120 bis 400 ms, 50 ms geschlossen mit Aufhellen, dann dreht der Stein.
5. **Reste im Brett** (P10 Nachlese zu Welle 1; rund 0,1 bis 0,15). Wechsel ohne leeres Brett (erste Lampe 60 ms vor
   Ende des Abbaus), Startpuls auf hellem Grund nur als Strichring, Nachglühen des Steinbretts 1,2 s. Das «Loch vor der
   Welle» ist weitgehend zu und kann entfallen.
6. **Vom Dorf in den Bergwald** (P7c; rund 0,1). Ein Tipp, kein leerer Himmel, höchstens 11 s.
7. **Start ins Menü** (P7b; rund 0,1). Der Tipp antwortet im selben Bild; nie zwei Schriftzüge.
8. **Landung der Reise** (P9b; rund 0,05). Aufglühen des Bretts unter dem Stern, 300 ms.
9. **«Nein» im Dunkeln, doppelte Kopfzeile** (Nacharbeit zu Welle 2; rund 0,05). Roter Ring im Dorf mit voller
   Deckkraft über der Abdunklung; Kopfzeile erst einblenden, wenn die Übersicht unter 10 Prozent Deckkraft ist.
10. **Töne für Welle und Wechsel** (P8; bis 0,25, nur wenn die Hörprobe trägt).

**Ist die 8 erreichbar?** Ja, im Bild. Die Beiträge addieren sich nicht ganz: Die Punkte 1 bis 4 und 9 (Nacharbeit)
heben auf knapp 8, mit P10, P7c und P7b ist die 8 im Sichtbaren sicher. Eine 8, die auch den Ton einschliesst, kann ich nicht zusagen: Dafür braucht es die
Hörprobe am Poco (Tastenton, Tonpaar, Akkord, P8) und einen Film vom Gerät. Über die 8 hinaus bräuchte es Ungeplantes:
eine Kamera, die im Lösungsmoment mitspielt (abgewählt), und eine Welle der Schlusswelten aus eigenem Stoff.

## Nicht geprüft

- **Ton und Haptik.** Keine Tonspur; Tastenton, Tonpaar, Schlag der Weigerung und Akkord sind ungehört, die Haptik
  ist ohne Gerät. Nicht benotet.
- **Bildtakt am Handy.** Die Filme stammen von einem Laptop. Ob Lichtstoss, Welle, Überblendungen und das erste Wischen
  in der Übersicht (im Film 4,2 bis 4,8 s nur rund 10 Bilder je Sekunde) am Poco ruckeln, ist offen. Nicht benotet.
- **Nicht im Material:** schnelle Tippfolgen, Tipp während des Aufbaus, Abbruch der Feier durch Weiterdrehen,
  Würfel-Level, Finale, Epilog, «weniger Bewegung», Englisch. Handy quer und Desktop laut Auftrag nicht.
- **Nicht Bild für Bild:** Lösungsmoment und Wechsel der Welten 1, 4 und 6 (nur Zeitdaten), Übungen 3 und 4 nur an
  den engen Bögen. Stauchen der Kristalle und Überschwingen sind bei 25 bis 30 Pixeln nicht sicher zu messen.
