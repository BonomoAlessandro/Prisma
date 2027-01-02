# 07 – Flackernde Fichten, verzerrte erste Baumreihen des Panoramas

Status: ready-for-agent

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
