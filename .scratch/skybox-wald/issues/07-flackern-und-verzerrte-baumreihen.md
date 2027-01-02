# 07 – Flackernde Fichten, verzerrte erste Baumreihen des Panoramas

Status: resolved (A1 und B1 umgesetzt; vom Nutzer am 2.1.2027 am Poco abgenommen: «der wald sieht super aus»)

Rückmeldung des Nutzers vom Poco (2.1.2027, wörtlich):

> Die 3d modelle der bäume flackern teilweise noch, ich gehe davon aus, dass es daran liegt, dass die kamera sich imer
> ein wenig bewegt und das rendern der modelle nicht ganz sauber ist. Ausserdem sind die ersten paar reihen der nicht 3d
> bäume noch nicht sauber, bzw man sieht noch sehr gut, dass sich die bäume verzerren. Das sollte nicht so offensichtlich
> sein. wäre es eine gute lösung mehr 3d bäume zu platzieren und erst später die "hintergrundbaume" zu rendern?

## Was man weiss

- Das Panorama liegt auf einem Netz um einen Punkt über dem Brett, jede Ecke so weit draussen wie die Szene in Blender
  (`src/seite/himmel/skybox.js:26`, `PANO`, Tiefe geglättet mit `blurDeg`, je Skybox `panorama.depth.blur`). Die Kamera
  kreist mit 28 m Abstand um das Brett, also weit neben dem Mittelpunkt: Dünnes vor Fernem (Stämme, Wipfel, Lücken) wird
  auf diesem Netz gedehnt.
- Die Fichten als Modelle enden bei 43 m, dahinter beginnt das Panorama mit einzelnen Bäumen.
- Die Kamera schwankt leicht. Die Fichten sind flach schattiert mit hartem Eigenlicht (Kontrast 1,7).
- Kosten: quer 47 981 von 50 000 Ecken, 79 von 79 Zeichenaufrufen; hochkant 26 693 Ecken.

## Teil A – Diagnose (Fable)

1. Beides am Rechner nachstellen (Handy hochkant, zuerst Ausgangsansicht und flach) und **messen**:
   - Flackern: Bildfolge bei ruhender Sicht (nur das Schwanken der Kamera), Streuung je Pixel über die Zeit im Bereich
     der Fichten gegen eine ruhige Fläche. Wo flackert es: Kanten, Spitzen, ganze Flächen, ganze Instanzen (Auswahl am
     Bildrand), Tiefenstreit?
   - Verzerrung: Bildfolge beim Drehen und beim Neigen; wo dehnt es sich, ab welchem Abstand nicht mehr sichtbar?
2. Ursache je Befund, mit Beleg (Schalter zur Laufzeit im Browser statt Änderungen an Dateien).
3. Abhilfen mit Wirkung, Kosten (Ecken, Aufrufe, Bildzeit, Grösse) und Aufwand, geordnet. Ausdrücklich beurteilen:
   - den Vorschlag des Nutzers (mehr Modelle, Panorama-Bäume erst weiter draussen), auch mit einem sparsamen
     Fernmodell;
   - die ersten Reihen des Panoramas als geschlossene Waldmasse ohne einzelne Stämme und Lücken;
   - stärkere Glättung der Tiefe an der Naht (nur Daten);
   - gegen das Flackern: Kantenglättung, weniger Kontrast oder gröbere Formen in der Ferne, ruhigere Auswahl am
     Bildrand.
4. Empfehlung: eine Lösung, die beide Vorgaben hält (Studio-Niveau, Kosten), und was sie für die anderen Welten lehrt.

Ergebnis: `.scratch/skybox-wald/diagnose-07.md`, Bilder im Scratchpad. Nichts am Code, an Daten oder Referenzen ändern.

## Teil B – Umsetzung (Opus)

Nach der Diagnose. Messbar: Flackern und Dehnung an denselben Bildfolgen vorher und nachher, Kostenrahmen der Spec.

Entscheid der Orchestrierung (2.1.2027, nach der Diagnose `../diagnose-07.md`): umgesetzt werden A1 (Astflächen richtig
zerlegen, nur Daten) und danach B1 (gemalter Waldgürtel als geschlossene Waldmasse, neues Rendern), nach dem
Umsetzungsplan der Diagnose, Schritt 1 und 2. Nach Schritt 1 wird gepusht, damit der Nutzer das Flackern sofort am Poco
prüfen kann. B1 nur, wenn der Proberender die Sollwerte hält; über das Aussehen der Waldmasse entscheidet der Nutzer am
Bildpaar und am Poco. Der Vorschlag des Nutzers (mehr Modelle, Panorama später, B6) wird nicht umgesetzt: gemessen der
teuerste Weg mit Teilwirkung. Kantenglättung (A3) ist ein Entscheid des Nutzers nach dem Test von Schritt 1. Die
Messskripte der Diagnose kommen als Probe ins Repo.

## Kommentare

**2.1.2027, Umsetzung Schritt 1 (A1), Claude Opus 5.6.** Flackern behoben, alle Sollwerte aus Plan 1.7 gehalten (Werte in
`../messwerte.md`, Abschnitt «Flackern der Fichten»). Kein Spielcode, kein neues Panorama.

- `fichte.py`, `_ast`: Die gespiegelte Asthälfte beginnt am Stamm. `szene.py`: `dreiecke()` zerlegt die Flächen fürs Spiel
  ohne verkehrte Dreiecke, `eigenlicht()` nimmt die Normale über alle Ecken.
- Test `tests/himmelsmodelle.test.mjs` über alle Welten: Soll 0, überall 0. Strand, Dorf, Vulkan und Wüste hatten den
  Fehler nie, die Eishöhle hat keine Netze in den Daten.
- Messskripte der Diagnose als Probe im Repo: `tests/himmel-probe/` (README, Abschnitt Tests). Die Zählung
  `v16-faecher.js` ist im Node-Test aufgegangen; die Varianten «Fix» entfallen, weil der Fix jetzt in den Daten steckt.

Abweichungen vom Plan, mit Beleg:
- **Kulisse: 3 statt 188 Stellen.** Von den 188 gezählten Paaren liegen nur 3 wirklich ineinander (Kosinus der Normalen
  unter −0,99, Felsflächen). Die übrigen 185 sind Falten im Moospolster (Kosinus −0,5 bis −0,7; gerechnet aus `_kuppe`:
  −0,61): zwei Flächen mit einer Kante, kein Tiefenstreit. Die Schwelle im Test ist darum −0,99 statt −0,5. Nebenbei: `_kuppe` verbindet ihre
  Ringe um einen Schritt versetzt, die Polster sind dadurch verdreht. Nicht geändert, es gehört nicht zum Flackern.
- **Drei Felsflächen haben keine passende Startecke** (mehrere Kerben nach dem Brechen der Kanten). Statt abzubrechen,
  zerlegt Blender sie (`tessellate_polygon`), ohne verkehrte Dreiecke.
- **Kein Modellblatt vorher und nachher:** Blender zerlegt die Kerbe selbst richtig und zeigt das Eigenlicht des Spiels
  nicht; das Blatt wäre gleich. Verglichen ist darum im Spiel.
- Bildvergleich (`--gpu --nur welt-1-2 --sprache de --groesse handy,quer,poco`): nur die sechs Bilder mit dem Wald sind rot,
  die übrigen neun weichen um 0 Pixel ab. Die Referenzen zeigen noch den alten Wald und werden erst nach der Abnahme neu
  geschrieben.

Offen: Prüfung am Poco durch den Nutzer, danach Schritt 2 (B1); gültige Messung der Bildzeit (Blender des Vulkans lief).

**2.1.2027, Nachtrag zu Schritt 1, Claude Opus 5.6.** Deckungsgleiche Flächen in der Kulisse behoben (58 auf 0, Hinweis aus
dem Vulkan), Prüfung in `tests/himmelsmodelle.test.mjs` (neue Welten: Soll 0). Messbar war ihr Flackern nicht. Gültige
Bildzeit nachgeholt (hochkant 2,06 ms, quer 2,22 ms), der 80. Aufruf ist der Glanzstern des Kristalls, keine Ebene des
Walds. Werte in `../messwerte.md`. Bildvergleich wie nach A1: nur die sechs Waldbilder rot, die übrigen neun 0 Pixel.

**2.1.2027, Umsetzung Schritt 2 (B1), Claude Opus 5.6.** Der gemalte Wald hinter den Fichten ist neu ein geschlossenes
Kronendach, das nach hinten ansteigt (`tools/blender/szenen/forest/waldmasse.py`), voll gerendert und gepackt (`b774c732`).
Die gedehnten Riesenbäume sind weg. Werte in `../messwerte.md`, Abschnitt «Waldmasse».

- **Gehalten:** Anteil am Tiefensprung 18,7 % (Soll 20), alle Grenzen des Kostenrahmens, Kopfzeile in allen acht Richtungen.
- **Verfehlt:** P90 am Rand vorn, Schwanken 3,3 statt 2 Pixel, Drehen um 10° 7,5 statt 5 (vorher 8,4 und 18,7). Über alle
  Punkte des Bands 45–60 m bewegen sich beim Schwanken noch 5 % um mehr als 2 Pixel, vorher 49 %.
- **Abweichung vom Plan:** ansteigendes Kronendach statt einer Masse 1–3 m hinter den Bäumen; Begründung bei den Messwerten.
- Nahe Fichten, Kulisse und ihre Orte unverändert, `src/` unverändert. Bildvergleich (`--gpu --nur welt-1-2 --sprache de
  --groesse handy,quer,poco`): nur die sechs Waldbilder rot, die übrigen neun 0 Pixel. Referenzen nicht neu geschrieben.

Offen: Prüfung am Poco durch den Nutzer (Neigen, Drehen, Aussehen der Waldmasse), danach die Referenzen neu schreiben.
