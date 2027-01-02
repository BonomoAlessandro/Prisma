# Skybox Vulkan im Strandstil: Spec

Status: in Umsetzung. Das Go des Nutzers kam am 2.1.2027 («du kannst parallel mit dem vulkan starten, aber der wald
sollte vorrang haben»). Eigener Branch `feature/skybox-vulkan` in der Arbeitskopie `C:\workspace\custom\prisma-vulkan`,
abgezweigt vom Wald-Branch. **Der Wald hat Vorrang:** Läufe des Vulkans über `tools/leise.sh` mit `LEISE_VORRANG=900`,
Blender rendert erst, wenn die Orchestrierung es freigibt. Tickets unter `issues/`.

Zweite Welt des Vorhabens «Skyboxen im Strandstil» (erste: Wald, `../skybox-wald/`). Konzepte:
`konzept-art-direction.md` (AD), `konzept-szene-technik.md` (ST), `eckwerte.md`. Wo sich die Konzepte widersprechen,
gilt diese Spec.

## Vorgaben des Nutzers (1.1.2027, wörtlich)

1. «das wichtigste bei diesem umbau ist, dass die skybox danach professionell aussieht als wäre sie von einem der
   renomiertesten gamestudios der welt»
2. «es insegsamt aber doch auch arauf geachtet werden, dass die bneötigte rechnenleitunst und die grösse der skybox
   nicht zu gross wird. Das spiel sollte am schluss auch möglichst effizient und mit möglichst tiefen akkuverbrauch
   gespielt werde könne»
3. Zum Vulkan: «ich möchte den lavasee behalten». Zur Wand rundum (Sandhang mit Feuernestern nach Darvaza, sein Wunsch
   vom 11.11.2026): «es soll runherum bleiben, den rest kannst du selbst bestimmen».

Massgeblich ist das Handy, hochkant, Blick steil von oben. Vorbild ist der Strand; der neue Wald ist die Vorlage für
Werkzeuge und Arbeitsweise.

## Entscheide

| Nr. | Thema | Entscheid | Quelle |
|---|---|---|---|
| V1 | Zielbild | «Glutnacht im Krater»: Das Brett schwebt über einem Lavasee aus stiller Kruste in Schieferviolett mit wenigen breiten Glutfugen; rundum der Sandhang mit Feuernestern; Licht warm von unten aus den Fugen, kühl von oben | Nutzer, AD |
| V2 | Bau | Neubau als Stil `krater`, die `id` bleibt `volcano`. Die alte Fassung bleibt bis zur Abnahme packbar | ST |
| V3 | See, Form | Entworfene Platten nach Ringen (AD 2): Mutterscholle ohne Fuge unter der Brettmitte (bis 4,5 m), bis 15 m fünf bis sechs grosse Platten, 15 bis 18,5 m kleinere mit offener Glut, 18,5 bis 30 m Altkruste (dunkel, ruhig, liegt von oben hinter der Kopfzeile). Unregelmässig, länglich, keine Waben. Von oben höchstens 8 Fugenstücke im Bild, höchstens 3 kreuzen den Brettumriss | AD |
| V4 | Glut | Bis 15 m nur Glimmen (L 40 bis 46), offene Glut (L 52 bis 60) nur von 15 bis 18,5 m und mindestens 1,5 Felder vom Umriss, dahinter höchstens L 30. Farbton 18 bis 40°, kein reines Rot, kein Gelb, nichts Rundes in Feldgrösse. Glutfläche 5 bis 9 % der Welt; ruhige Fenster mindestens 50 %, im unteren Band mindestens 75 % | AD |
| V5 | Kruste und Brett | Kruste mit Mitteltönen (L 38 bis 44 ums Brett, nichts unter L 10). Alles am Brettumriss mindestens 10 L heller als das Brett. Das Basaltbrett bleibt; Flanke eine Spur heller (`#1A120E` nach etwa `#221A33`) nur als eigener, rücknehmbarer Schritt nach der Endfassung | AD |
| V6 | Blickpunkte | Vier Inseln im See bei 022°, 112°, 202°, 292°: Glutauge mit stehendem Basaltbündel, Schlotinsel, gestürzte Säulen, Fugenstern | AD |
| V7 | Hang | Sandhang mit Feuernestern rundum (Nutzer), als «ein Material, fünf Bilder»: Sattel mit Kegel (335–035), Feuertreppe (035–125), Rinnenhang (125–200), Feuernische (200–290), stiller Hang (290–335). 44 Nester in drei Grössen, je 27° mindestens 1 und höchstens 7, keine Lücke über 18° | Nutzer, AD |
| V8 | Kegel | Bleibt: schaut im Sattel über den Rand, der Sandhang läuft darunter durch. Krone höchstens 5° | AD |
| V9 | Kulisse | Ein Modell in `paintedInstances`, ein Zeichenaufruf, keine Textur, Ziel 7 200, höchstens 9 000 Ecken. Sie trägt die Fugen mit gezeichnetem Ufer, Inseln, Säulen und Blöcke bis 30 m. Platten und Altkruste malt das Panorama (grosse, weiche Formen) | ST |
| V10 | Bewegung See | Fassung B des ST: Die Kruste steht still; die Glut atmet und läuft als Welle durch die Fugen (`pulse`, je Ecke gerechnet, Modellfeld `glut8` mit Stärke und Phase). Aufglimmen als Puls, der die Fuge entlangläuft (zwei Bytes je Ecke); ein drittes Byte nur, wenn die Gestaltungsprüfung es verlangt. Schlieren im Glutauge weich, ohne eigenen Shader. Keine Drift, keine Blasen, keine Spritzer. Die stille Fassung A (dieselben Daten ohne `pulse`) bleibt für den Vergleich am Poco | AD, ST |
| V11 | Funken | Höchstens 50, nur am See (Glutauge, Schlot). Die Nester am Hang haben keine Funken; die Gestaltungsprüfung darf das wieder öffnen, wenn der Hang tot wirkt | AD, ST |
| V12 | Feuernester | Bewegte Ebene `fireNests`: höchstens 120 Zungen in 44 Nestern (heute 966 Flammen), Zunge in zwei Tönen, nicht additiv, kein flackernder Schein. Glutbett, Lichthof und Russ malt das Panorama. Fällt die Ebene aus dem Kostenrahmen, werden die Zungen gemalt | Nutzer, AD, ST |
| V13 | Licht, Himmel | Gemalt statt 156 Lampen, `himmel: None`, kein Backen, keine Volumen. Rauch nur gemalt, unter 10° | ST, AD |
| V14 | Pinsel | Kein Pinselpass, weder am Handy noch am Desktop | ST |
| V15 | Spielcode | Zugelassen in `src/seite/himmel/skybox.js`: (1) Option `pulse` an `paintedInstances`, rund 30 Zeilen; ohne die Option bleibt der Shadertext gleich (Wald und Strand bitgleich, mit Vorher-Nachher-Bild belegen). (2) `fireNests` ohne leere Netze, rund 8 Zeilen (sonst 76 Zeichenaufrufe). (3) `tests/logic.test.mjs:2407` bis `:2434` (verlangt `lavaPool` und `bakedMesh` im Register) umstellen. Je eigener Commit, Schema und Tests dazu. `lavaPool` und `lavaShore` bleiben im Code, bis der Nutzer den neuen Vulkan abgenommen hat | ST |
| V16 | Rendern | Prozessor, ohne Oberfläche über `kopflos.py`, ein Blender-Prozess, Endrendern mit niedriger Priorität | Wald E14 |

## Kostenrahmen (hart)

Ist unter Last gemessen (ST); die gültige Basis misst der Umsetzer in Etappe 0, wenn kein Blender läuft. Die Zeiten
der Fassungen A und B sind geschätzt.

| | Ist | Ziel | Harte Grenze |
|---|---|---|---|
| `base` | 736 898 B | 0,71 MB | 736 898 B |
| `hd` | 3,88 MB | 3,4 MB | 3,88 MB |
| Grafikspeicher `base` / `hd` | 44 / 219 MB | 43 / 214 MB | 44 / 219 MB |
| Zeichenaufrufe | 75 | 73 | 75 |
| Partikel | 1 118 | 48 | 50 |
| Ecken der Kulisse | – | 7 200 | 9 000 |
| Bildfüllende durchsichtige Ebenen | 1 (`lavaPool`) | 0 | 0 |
| Bewegte Bildfläche von oben | 100 % | höchstens 9 % | 9 % |
| Zusätzliche Renderpässe am Handy | 0 | 0 | 0 |
| Bildzeit hochkant von oben | 3,7 bis 3,8 ms | 2,0 ms | 2,1 ms (Welt ohne Ebenen + 0,28 ms) |
| Bildzeit hochkant flach | 3,27 ms | 2,25 ms | Welt ohne Ebenen + 0,3 ms |
| Bildzeit quer | 3,35 bis 3,5 ms | 2,2 ms | 2,3 ms |

Die Ruhe-Bildrate 30 (ADR 0009) bleibt ungestört (aus dem Code gelesen; der Reviewer misst es).

## Am Poco zu entscheiden (Nutzer)

- See bewegt (V10) oder still (Fassung A), auch nach Akku.
- Feuer am Hang bewegt oder gemalt, falls beides im Kostenrahmen liegt.
- Helligkeit von Kruste und Glimmen (± 5 L Spielraum).

## Ablauf

Wie beim Wald, mit dessen Lehren: früh ins Spiel, Prüfung an Spielbildern vor dem Endrendern, Fable prüft, Opus setzt
um. Eigener Branch `feature/skybox-vulkan` (siehe Status). Geschätzt 6 bis 8
Stunden, davon 3 bis 4 Stunden Blender.

**Etappe 0 zuerst, am alten Vulkan und nur über Daten:** gültige Basis messen; `pulse`, zwei Ebenen `fireNests` und
`fireNests` ohne Flammen sind im Spiel nie gelaufen und werden hier ausprobiert, bevor gebaut wird.

Nicht geprüft in der Konzeptphase: Bildzeiten der Fassungen A und B (geschätzt), alles in Blender (Ecken, Längen,
Renderzeiten, Grössen sind Schätzungen), die Winkel des Hangs (gerechnet, nicht gemessen), das Poco, Proben mit
Bildtakt, Würfel-Level im Vulkan.
