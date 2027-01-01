# Skybox Vulkan im Strandstil: Spec

Status: Konzept fertig, Umsetzung wartet auf das Endrendern des Waldes und auf die Antworten des Nutzers (unten).

Zweite Welt des Vorhabens «Skyboxen im Strandstil» (erste: Wald, `../skybox-wald/`). Konzepte:
`konzept-art-direction.md` (AD), `konzept-szene-technik.md` (ST), `eckwerte.md`. Wo sich die Konzepte widersprechen,
gilt diese Spec.

## Vorgaben des Nutzers (1.1.2027, wörtlich, gleichrangig)

1. «das wichtigste bei diesem umbau ist, dass die skybox danach professionell aussieht als wäre sie von einem der
   renomiertesten gamestudios der welt»
2. «es insegsamt aber doch auch arauf geachtet werden, dass die bneötigte rechnenleitunst und die grösse der skybox
   nicht zu gross wird. Das spiel sollte am schluss auch möglichst effizient und mit möglichst tiefen akkuverbrauch
   gespielt werde könne»

Massgeblich ist das Handy, hochkant, Blick steil von oben. Vorbild ist der Strand; der neue Wald ist die Vorlage für
Werkzeuge und Arbeitsweise.

## Entscheide

| Nr. | Thema | Entscheid | Quelle |
|---|---|---|---|
| V1 | Zielbild | «Glutnacht im Krater»: Brett über ruhiger, erkalteter Ascheplatte in Schieferviolett; Glut nur als wenige gezeichnete Lavafenster im Ring dahinter; Licht warm von der Seite, kühl von oben. **Vorbehalt: Frage 1 an den Nutzer** | AD |
| V2 | Bau | Neubau als Stil `krater`, die `id` bleibt `volcano`. Die alte Fassung bleibt bis zur Abnahme packbar | ST |
| V3 | Ringe | Boden −9 m. Ascheplatte bis 11 m, Blickpunkte 12 bis 18 m, Schlackengürtel 18,5 bis 30 m (von oben hinter der Kopfzeile, dunkel und ruhig), Hang ab 30 m | AD, ST |
| V4 | Blickpunkte | Vier, bei 022°, 112°, 202°, 292° (Glutauge mit Basaltsäulen, Schlot, gestürzte Säulen, Glutspalte): in jeder der acht Drehungen genau einer seitlich im oberen Band | AD |
| V5 | Glut | Sechs Regeln der AD gelten hart: nie näher als 12 m am Brett; nur Fläche mit scharfem Ufer (nie Linie, Netz, Kreis); von oben höchstens L 62; Farbton 20 bis 40°; höchstens 7 % der Fläche (das Glutauge liegt gerechnet bei 6 bis 7 %: bei Bedarf verkleinern); Hang flach höchstens L 56 | AD |
| V6 | Kulisse | Eine gemalte Kulisse in `paintedInstances`: ein Modell, ein Zeichenaufruf, keine Textur, Ziel 3 300, höchstens 5 000 Ecken. Sie trägt Ufer, Glutflächen, Säulen, Schlot und Blöcke bis 30 m; alles Scharfe im Umkreis des Handys kommt aus ihr, auch die Fliesszunge im Umkreis von 6 m. Der Rest ist Panorama mit grossen, weichen Formen | ST, Wald F2 |
| V7 | Licht | Gemalt statt 156 Lampen; eine Sonne als `hauptlicht` in heutiger Richtung; `himmel: None`; kein Backen, keine Volumen | ST |
| V8 | Bewegung | Nur Funken, höchstens 48 (harte Grenze 50), an Schlot und Glutauge gebunden. `lavaPool`, `bakedMesh`, Flammen und Schein entfallen. `fireNests` bleibt als Träger der Funken ohne Flammen und Schein (die AD strich den Typ, wollte aber steigende Funken: Die gibt es nur dort) | ST |
| V9 | Atmen der Glut | Grundfassung ohne. `pulse` (rund 20 Zeilen unter `src/`) nur mit Ja des Nutzers nach seinem Urteil am Gerät | AD, ST |
| V10 | Rauch | Kein aufragender Rauchfaden am Schlot (Russfahne am Boden), Rauch nur unter 10°, gemalt | AD |
| V11 | Pinsel | Kein Pinselpass, weder am Handy noch am Desktop. Die Gestaltungsprüfung darf das für den Desktop wieder öffnen | ST, Wald Prüfung 02 |
| V12 | Brett | Das Basaltbrett bleibt. Die Flanke eine Spur heller und violett (`#1A120E` nach etwa `#221A33`) nur als eigener, rücknehmbarer Schritt nach der Endfassung. **Vorbehalt: Frage 6** | AD |
| V13 | Spielcode | Unter `src/` nichts nötig. Anzupassen: `tests/logic.test.mjs` (verlangt heute `lavaPool` und `bakedMesh` im Register des Vulkans), README, Kommentar. Die Ebenentypen bleiben im Code, bis der Nutzer den neuen Vulkan abgenommen hat; Aufräumen danach als eigener Schritt | ST |
| V14 | Rendern | Wie beim Wald: Prozessor, ohne Oberfläche über `kopflos.py`, ein Blender-Prozess, Endrendern mit niedriger Priorität | Wald E14 |

## Kostenrahmen (hart)

Ist unter Last gemessen (ST); die gültige Basis misst der Umsetzer in Etappe 0, wenn kein Blender läuft.

| | Ist | Ziel | Harte Grenze |
|---|---|---|---|
| `base` | 0,74 MB | 0,70 MB | 0,74 MB |
| `hd` | 3,88 MB | 3,4 MB | 3,88 MB |
| Grafikspeicher `base` | 44 MB | 43 MB | 44 MB |
| Zeichenaufrufe | 75 | 72 | 75 |
| Partikel | 1 118 | 48 | 50 |
| Bildfüllende durchsichtige Ebenen | 1 (`lavaPool`) | 0 | 0 |
| Zusätzliche Renderpässe am Handy | 0 | 0 | 0 |
| Bildzeit hochkant | 3,68 ms | 2,0 ms | 2,1 ms (Welt ohne Ebenen + 0,28 ms) |
| Bildzeit quer | 3,35 bis 3,50 ms | 2,2 ms | 2,3 ms |

Die Ruhe-Bildrate 30 (ADR 0009) bleibt ungestört; das ist bisher nur im Code gelesen und wird vom Reviewer gemessen.

## Fragen an den Nutzer (Empfehlung der Art Direction jeweils ja)

1. Ascheplatte statt Lavasee unter dem Brett (grösste sichtbare Änderung). **Bestimmt den Bau.**
2. Der Darvaza-Sandtrichter (Wunsch vom 11.11.2026) wird eine von drei Seiten: Feuerhang, Basaltorgel, Blick auf den
   Kegel; Feuernester gemalt und in Gruppen. **Bestimmt den Bau.**
3. Vulkankegel am Horizont, grösser als echt.
4. Grundton Schieferviolett für die Ruhefläche.
5. Glut und Leben zurückhaltend: ein Blickpunkt je Drehung, Funken ja, Atmen erst nach dem Urteil am Gerät.
6. Brettflanke eine Spur heller und violett, eigener Schritt nach der Endfassung.

## Ablauf

Wie beim Wald, mit dessen Lehren: früh ins Spiel, Prüfung an Spielbildern vor dem Endrendern, Fable prüft, Opus setzt
um. Eigener Branch `feature/skybox-vulkan`, abgezweigt, sobald der Wald abgenommen oder zumindest fertig gerendert ist.
Geschätzt 6 bis 8 Stunden, davon 3 bis 4 Stunden Blender. Neben dem Wald gehen nur Etappe 0 (Basis messen) und das
Schreiben der Skripte.

Nicht geprüft in der Konzeptphase: gültige Bildzeiten, Poco, Proben mit Bildtakt, alles in Blender (Ecken,
Renderzeiten, Grössen sind Schätzungen), `fireNests` ohne Flammen und `paintedInstances` ohne `self8` im Spiel
(beim Wald fiel das Eigenlicht ohne `prims: []` aus), Würfel-Level im Vulkan.
