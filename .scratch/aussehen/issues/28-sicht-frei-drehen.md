# 28: Die Sicht dreht wieder frei, nichts rastet ein

**Typ:** Aufgabe (AFK)

**Parent:** `.scratch/aussehen/spec.md` (Welle 3, P9a Steuerung; Tickets 15, 25, 26)

**Status:** ready-for-human (1.1.2027: umgesetzt a4d70d7/fe96e4e/669aa3a, Review «mergen» ohne Muss, lokal nach `feature/aussehen` gemergt 6011105; aus dem Review dazu 252de75 (Tests) und 01c97c9 (Zoomen bricht den Rückflug nicht mehr ab); wie es sich anfühlt, prüft der Nutzer am Poco)

## Anlass

Der Nutzer am 1.1.2027 nach dem Test am Poco, wörtlich: «aktuell kann man sich nicht frei drehen, sondern die kamera
rastet sich auf den einzelnen seiten ein. das will ich wieder rückgängig machen, es soll möglich sein die kamera absolut
frei zu drehen wie vorhin».

Damit fallen zwei frühere Entscheide weg, die er an Filmen getroffen hatte: `raste` (Welle 3: innerhalb von 12 Grad rastet
die Sicht an der Vierteldrehung ein) und `raste-immer` (Nachlese: nach jedem Loslassen steht sie gerade). «Absolut frei»
heisst: **gar keine Raste**, auch nicht die nahe an der Vierteldrehung.

Auf die Rückfrage, ob auch der Schwung weg soll, am 1.1.2027 wörtlich: «der schwung soll bleiben».

## Zielverhalten

- **Loslassen ohne Tempo** (der Finger hielt vor dem Loslassen still, oder «weniger Bewegung» ist an): Die Sicht bleibt
  genau dort stehen, wo sie ist. Kein Gleiten, kein Nachrücken.
- **Loslassen mit Tempo:** Der Schwung bleibt (der Nutzer hat ihn nicht bemängelt). Er läuft frei aus, mit dem Tempo des
  Fingers und der Zeitkonstante `schwungZeit`, und die Sicht bleibt stehen, wo er endet. Er hat kein Ziel mehr.
- **Aufsetzen im Schwung** hält ihn an, die Sicht bleibt dort. Die Regel für den Tipp dabei bleibt (`tippBis`: dreht das
  Bild noch schnell, hält das Aufsetzen nur an und ist kein Tipp).
- **Zoomen mit zwei Fingern, Abbruch:** Danach bewegt sich nichts.
- **Neues Brett:** Rückflug zur Ausgangsansicht wie heute (`cameraGoHome`), auch unter dem Finger; im Rückflug gibt es
  keinen Schwung (Behebung 868489e bleibt sinngemäss).
- **«Sicht zurück»** unverändert: zeigt sich, sobald die Sicht dort, wo sie zur Ruhe kommt, mehr als 8 Grad verdreht ist,
  und fliegt sie zurück.
- Die Runden-Wicklung (`wickleTheta`) bleibt.

## Umfang

1. `src/kamerawerte.js`: `rasteZiel`, `nahAmViertel`, `KAMERAWERTE.raste`, `KAMERAWERTE.gleitZeit` weg; `schwungAb` und
   `schwungBild` ohne `ziel` und ohne eigene `zeit` (eine Zeitkonstante für Drehung und Neigung, wie in Welle 3).
2. `src/seite/kamera.js`: das Gleiten (`kameraRuht` mit `nachlauf`), `gehalten`, `haltGleiten`, `gleitTempo`, die Raste in
   `kameraLos` weg, soweit nichts anderes sie braucht; `ruhelage` ist die Lage, bei laufendem Schwung sein freies Ende.
   Was nach dem Loslassen, dem Zoomen und dem Abbruch noch zu tun bleibt («Sicht zurück» prüfen, Füllring), bleibt.
3. `src/seite/eingabe.js`: die Aufrufe dazu; die Tipp-Schwelle gilt nur noch für den Schwung.
4. Der Code des Schwungs bleibt für sich lesbar (es kann sein, dass der Nutzer auch ihn noch weg haben will).
5. Tests (`tests/kamerawerte.test.mjs` und was sonst die Raste erwartet): Tests der Raste und des Gleitens weg; neue Tests
   für das Zielverhalten oben, je mit Gegenprobe: bleibt stehen, wo losgelassen (mehrere Winkel, auch 3, 11, 44, 46, 89
   Grad); Schwung endet, wo er frei ausläuft, bei 30, 60 und 120 Bildern je Sekunde gleich weit; über die Naht bei 180
   Grad; «weniger Bewegung»; neues Brett im Wisch und unter dem Finger; Aufsetzen im Schwung; Tipp in Ruhe dreht die
   Sicht nie; «Sicht zurück» erscheint und verschwindet an der richtigen Stelle.
6. Proben und Abläufe, die eine gerade Sicht erwarten (`tests/ruhetakt-probe.mjs`, `tests/geschichte-probe.mjs`, die
   Führung im Dorf): suchen und an das Zielverhalten anpassen, ohne dass sie weniger prüfen.
7. Doku: `CONTEXT.md` (Eintrag «Raste» weg, «Schwung» und was sonst Raste oder Gleiten nennt nachführen), `README.md`.
8. Suche am Schluss nach `raste`, `Raste`, `gleit`, `Gleiten`, `nachlauf`, `gehalten`, `Vierteldrehung` in
   `src tests README.md CONTEXT.md docs`; was bleibt, begründen (der Folgefilter `NACHLAUF` bleibt).

## Nicht anfassen

Der Aufsetzring (`ring-hell`), die Drehung der Steine samt ihrem Einrasten, Referenzbilder, `bilder/`, `main`,
Vorschauseiten, `.scratch/aussehen/STAND.md`, `CLAUDE.md`.

## Beleg

- Node-Tests der geänderten Teile, `logic`, `typecheck`, `testschnittstelle`, `geschichte` und der Bau grün.
- An einer Attrappe der Steuerung (wie `tests/kamerawerte.test.mjs` sie baut): Zufallsfolgen von Fingern (Tipps, Wische
  mit und ohne Tempo, zwei Finger, neues Brett, «Sicht zurück», «weniger Bewegung»), dabei gilt immer: Ohne Schwung und
  ohne Rückflug ändert sich die Sicht zwischen zwei Bildern nicht; nach einem Rückflug steht sie bei 0; kein Tipp in Ruhe
  wird verschluckt.
- Kein Bildvergleich nötig (die Bilder zeigen die Ausgangsansicht); Proben mit Bildtakt fährt der Reviewer.
