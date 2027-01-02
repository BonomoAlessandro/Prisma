# Skybox Vulkan im Strandstil: Spec (Fassung 2)

Status: in Umsetzung, Fassung 2 vom 2.1.2027. Die erste Fassung («stille Kruste in Schieferviolett», Tickets 01 und 02)
hat der Nutzer an den Spielbildern verworfen; sie steht in der Git-Geschichte (`676e5aa`). Eigener Branch
`feature/skybox-vulkan` in der Arbeitskopie `C:\workspace\custom\prisma-vulkan`, abgezweigt vom Wald-Branch, nicht
gepusht. Der Wald ist seit dem 2.1.2027 abgeschlossen und in `main` (in diesen Branch gemergt, `439ab34`); der Vorrang des
Walds und `LEISE_VORRANG=900` entfallen. Tickets unter `issues/`. **Stand:** Der See ist umgesetzt (Ticket 04), es folgen
Hang, Feuer und Kulisse (Ticket 05).

Zweite Welt des Vorhabens «Skyboxen im Strandstil» (erste: Wald, `../skybox-wald/`). Grundlagen dieser Fassung:
`pruefung-01.md` (Gestaltungsprüfung, Zielbild und Sollwerte) und `konzept-szene-technik-3.md` (Technik, gemessen;
kurz «T3»). Die älteren Konzepte (`konzept-art-direction.md`, `konzept-szene-technik.md`, `eckwerte.md`) gelten nur
noch, wo diese Spec auf sie verweist. Wo sich etwas widerspricht, gilt diese Spec.

## Vorgaben des Nutzers (wörtlich)

1. «das wichtigste bei diesem umbau ist, dass die skybox danach professionell aussieht als wäre sie von einem der
   renomiertesten gamestudios der welt» (1.1.2027)
2. «es insegsamt aber doch auch arauf geachtet werden, dass die bneötigte rechnenleitunst und die grösse der skybox
   nicht zu gross wird. Das spiel sollte am schluss auch möglichst effizient und mit möglichst tiefen akkuverbrauch
   gespielt werde könne» (1.1.2027)
3. «ich möchte den lavasee behalten». Zur Wand rundum (Sandhang mit Feuernestern nach Darvaza): «es soll runherum
   bleiben, den rest kannst du selbst bestimmen» (1.1.2027).
4. Zur ersten Fassung (2.1.2027): «die ersten beiden bilder des Vulkans finde ich noch sehr schwach. der lavasee hat
   zuvor massiv besser ausgesehen»; «also dass die umgebung unter dem brett ruhig sein muss ist überhaupt kein
   kriterium»; «genau, dass es nicht so ruhig ist, haben wir am strand zum beispiel noch fische die dargestellt werden
   und beim vulkan ist es die sich bewegeende lava».

Massgeblich ist das Handy, hochkant, Blick steil von oben.

## Massstab

**Der alte Lavasee ist der Massstab** (`backgrounds/volcano/base.2752cfc0.js`, in der Hauptkopie mit
`QUERY="sky=volcano"` zu sehen). Der See wird nicht neu erfunden, sondern günstiger gerechnet und danach in kleinen,
einzeln vorgelegten Schritten verfeinert. Der Strandstil (harte Kanten, drei Töne je Fläche) gilt für alles Feste:
Hang, Kraterrand, Inseln, Säulen, Blöcke.

**Ruhe unter dem Brett ist kein Kriterium.** Es gibt keine Sollwerte für ruhige Fenster, bewegte Fläche oder Abstand
der Glut zum Brett. Auslegung der Koordination (kein Wort des Nutzers): Steine und Strahlen müssen erkennbar, Kopfzeile
und Knöpfe lesbar bleiben; was am alten See reicht, reicht.

## Entscheide

| Nr. | Thema | Entscheid | Quelle |
|---|---|---|---|
| V1 | Zielbild | «Der alte Lavasee, gemastert»: schwarze Kruste, dichtes glühendes Netz, das treibt, sich verbiegt und atmet, mit Blasen, Spritzern und Funken; rundum ein glühender Sandhang mit vielen Feuern | Nutzer, Prüfung 01 |
| V2 | Bau | Stil `krater`, die `id` bleibt `volcano`. Die alte Fassung bleibt bis zur Abnahme packbar und ist die Referenz jedes Bildpaars | – |
| V3 | See, Technik | Bewegte Ebene `lavaPool` wie bisher, mit neuem Shader: Zellmuster, Rauschen und Verzerrung aus drei kachelbaren Texturen, die das Spiel beim Laden rechnet (T3, Stufe 1, Prototyp «p7»), dazu Verformen der Platten (`bend`) und Kantenglättung in der Ferne. Danach Stufe 2: Kern bis 26,5 m deckend vor dem Panorama, Ring aussen durchsichtig. Registerwerte des alten Stands (T3, Abschnitt 10). «Gemalter See» scheidet aus | T3 |
| V4 | See, Aussehen | Wie alt, geprüft an den Massen der Tabelle «Prüfwerte See». Die Glut wird über die Farbrampe auf den alten Median zurückgestellt (der Prototyp ist 2,3 L heller). `calm`, Blasen (12 Stellen, Takt 5 bis 11 s), 168 Spritzer, 300 Funken wie alt | Prüfung 01, T3 |
| V5 | Grund unter dem See | Das Panorama malt unter dem See nur dunkle Kruste (L 8 bis 12), keine Fugen (sie stünden beim Einblenden und im Ring doppelt) | T3 |
| V6 | Feste Teile im See | Inseln, Basaltbündel, gestürzte Säulen und Blöcke des ersten Stands bleiben als Kulisse (`paintedInstances`, ein Zeichenaufruf, höchstens 9 000 Ecken, keine Textur). Ihre gemalten Fugenbänder und die violette Kruste entfallen. Jeder Fels bekommt einen Glutsaum von 0,4 bis 1,3 m (`lavaPool.shore` aus den Umrissen der Kulisse). Violett bleibt als Schattenfarbe, nicht als Fläche. `pulse` bleibt im Code und darf Glut an festen Teilen tragen | Prüfung 01 (M4) |
| V7 | Hang | Glühender Sandhang mit vielen Feuern, rundum (Nutzer). Gezeichnet in drei Tönen je Fläche mit harten Kanten, Schatten kühl (Violett, L 14 bis 22). Sollwerte in der Tabelle «Prüfwerte Hang», in jeder der 12 Richtungen. Keine Lichthöfe, die als Augen oder Kästen gelesen werden, keine Y-Rinnen, keine gestuften Streifen | Nutzer, Prüfung 01 (M3) |
| V8 | Kegel | Neu gezeichnet als dunkle Silhouette (L 12 bis 20, drei Töne) vor einem vom Krater erhellten Himmel, Glut nur am Kraterrand und als schmale Rinne. Besteht er die Gestaltungsprüfung am Proberender nicht, entfällt er | Prüfung 01 (M5) |
| V9 | Feuer | Bewegte Ebene `fireNests`: 480 bis 966 Flammen in zwei Tönen, grösser als alt (Median der sichtbaren Höhe ab 9 CSS-Pixel flach hochkant), Kern heller als im ersten Stand (über L 74), dazu bis 650 Funken. Glutbett, Lichthof, Russ und die warme Sandfläche malt das Panorama; der bewegte Schein darf gemalt sein (spart einen Zeichenaufruf). Grenze über die Fläche, nicht über die Zahl (Kostenrahmen) | T3, Abschnitt 5 |
| V10 | Licht, Himmel | Gemalt, `himmel: None`, kein Backen, keine Volumen. Rauch nur gemalt | wie Fassung 1 |
| V11 | Pinsel | Kein Pinselpass, weder am Handy noch am Desktop | wie Fassung 1 |
| V12 | Spielcode | Zugelassen nach T3, Abschnitt 9: drei Textur-Generatoren, Shader des Sees, Kern und Ring in `src/seite/himmel/skybox.js`; `tools/sky-schema.mjs` (`plates.tile`, `plates.bend`); `tools/blender/pack.mjs` (`gpuMB` zählt gerechnete Texturen); Tests. Je Etappe ein eigener Commit. Alle anderen Himmel bleiben bitgleich (Bildvergleich). Bereits im Branch: `pulse` (be7c3ac), `fireNests` ohne leere Netze (40b6dd4) | T3 |
| V13 | Panorama zuletzt zeichnen | T3, Stufe 3: betrifft alle Himmel, am Desktop 0,18 ms, Bild bitgleich. **Nicht Teil dieses Vorhabens.** Eigenes Ticket erst nach der Abnahme des Vulkans und nur, wenn eine Messung am Poco einen Gewinn zeigt | T3 |
| V14 | Verfeinerungen | S1 bis S7 der Prüfung 01 (Fugen mit harter Kante und drei Tönen, gezeichnetes Muster statt Waben, Kruste mit Form, Schein um die Hauptfugen, gezeichnete Blasen, Farbton der Glut weiter weg vom roten Strahl, warmes Licht von unten). Erst wenn der See dem alten gleicht. Jede einzeln als Bildpaar alt gegen neu an den Nutzer; er wählt. Keine wird ohne sein Ja übernommen | Prüfung 01, Lehre aus Fassung 1 |
| V15 | Rendern | Prozessor, ohne Oberfläche über `kopflos.py`, ein Blender-Prozess, niedrige Priorität, `--python-exit-code 1` | Wald E14 |

## Prüfwerte See (hochkant von oben, ganze Seefläche, vier Drehungen)

Gemessen mit `prototyp-3/masse.js` (Vorlage für die Probe). Zeiten in Spielzeit (`uTime`). Pixel sind CSS-Pixel.

| Grösse | Soll | alter See | Prototyp p7 |
|---|---|---|---|
| Kruste, Median | L 10 bis 12 | 10,6 | 10,6 |
| Glutfläche | 22 bis 27 % | 23,5 % | 24,8 % |
| Glut, Median | L 52 bis 56 (alt ± 2) | 53,9 | 56,2 |
| Fugen je 100 Pixel | 2,4 bis 2,9 | 2,5 | 2,6 |
| Deckung der Glutfläche mit dem Ausgangsbild nach 1,3 / 2,6 / 10,4 s | 45 bis 55 / 29 bis 40 / 16 bis 24 % | 49 / 33 / 20 % | 51 / 36 / 20 % |
| Seepunkte, die sich in 0,65 s um mehr als 10 L ändern | 12 bis 17 % | 14,8 % | 14,6 % |
| Flach: flimmernde Punkte im fernen Drittel (je 1 000) | nicht mehr als alt | 90 | 35 |

Berichtigt gegenüber der Prüfung 01 (T3, Abschnitt 4): Der See ist von oben 26 bis 34 CSS-Pixel je Meter gross (nicht
17); die 42 % Deckung «nach 2,6 s» der Prüfung entsprechen 1,3 bis 1,6 s Spielzeit.

## Prüfwerte Hang (flach hochkant, jede der 12 Richtungen)

| Grösse | Soll | alter Hang |
|---|---|---|
| warme Fläche (Farbton 15 bis 45°, Sättigung ab 0,6) | 25 bis 45 % des Hangs, L 35 bis 55 | 17 bis 45 % |
| helle Flammenkerne je Richtung | mindestens 25, keine Richtung ohne Feuer | 24 bis 67 |
| Kraterrand gegen Himmel | mindestens 30 L auf höchstens 3 Pixeln, tiefer als 12 % der Bildhöhe | 38 bis 63 L auf 3 bis 5 Pixeln |
| Zeichnung | drei Töne je Fläche, Kanten höchstens 3 Pixel | ein verwaschener Ton |
| Fehlbewegung freistehender gemalter Teile (Lehre aus dem Wald, Ticket 07) | keine freistehenden gemalten Einzelteile zwischen Naht und Schale; gemessen mit `tests/himmel-probe/` | – |

## Lesbarkeit des Spiels (Auslegung der Koordination)

| Grösse | Soll | alter See |
|---|---|---|
| Strahlkern gegen seinen Grund | mindestens 40 L; Glut nirgends über L 80 | 45 bis 71 L |
| Kopfschrift gegen den Grund im Schriftfeld (95 %) | mindestens 48 L | 48 bis 54 L |
| Knopfzeichen gegen ihren Grund (95 %) | mindestens 56 L | 73 bis 75 L |

## Kostenrahmen (hart)

Gemessen wird im selben Lauf abwechselnd gegen «Welt ohne Ebenen», Median, allein, ohne laufenden Blender (die Basis
schwankt zwischen Läufen um bis zu 0,1 ms). Werte in Klammern: Desktop (Arc 140T) am 2.1.2027.

| Bildzeit | alt | Ziel | Harte Grenze |
|---|---|---|---|
| hochkant von oben | Welt + 1,92 (3,77 ms) | Welt + 0,22 | Welt + 0,45 (2,30 ms) |
| hochkant flach | Welt + 1,34 (3,30 ms) | Welt + 0,20 | Welt + 0,45 (2,41 ms) |
| quer von oben | Welt + 1,40 (3,37 ms) | Welt + 0,30 | Welt + 0,45 (2,42 ms) |
| quer flach | Welt + 0,71 (2,83 ms) | Welt + 0,22 | Welt + 0,45 (2,57 ms) |

| | alt | Ziel | Harte Grenze |
|---|---|---|---|
| `base` | 736 898 B | rund 650 kB | 736 898 B |
| `hd` | 3,88 MB | 3,4 MB | 3,88 MB |
| Grafikspeicher `base` (gerechnete Texturen mitgezählt) | 44 MB (+ 1 MB nie gezählt) | 45 MB | 46 MB |
| Zeichenaufrufe | 75 | 75 | 77 |
| Partikel | 1 118 | 468 am See, bis 650 am Hang | 1 200 |
| Flammen | 966 | 480 bis 966 | 1 000; Rechtecke flach hochkant höchstens 8 % des Bilds; Ebene `fireNests` höchstens 0,10 ms |
| Ecken der Kulisse | – | 7 200 | 9 000 |
| Bildfüllende durchsichtige Ebenen | 1 | 0 (nur der Ring aussen) | 1 |
| Texturzugriffe je Bildpunkt im See, offene Fläche | 1 | 9 | 10 (in einer Blase bis 11, im Saum am Fels bis 15: alter Code, unverändert; Entscheid der Koordination nach Ticket 04, weil die Bildzeit unter dem Ziel liegt) |
| Zusätzliche Renderpässe am Handy | 0 | 0 | 0 |
| Rechnen der Texturen beim Laden | – | in Häppchen, keines über 4 ms am Desktop | – |

Die Ruhe-Bildrate 30 (ADR 0009) bleibt unberührt; der See bewegt sich wie bisher nur über `uTime`.

## Ablauf

Nach Ticket 04 (2.1.2027, Richtwerte des Umsetzers): alle Prüfwerte See erfüllt, Bildzeit in allen vier Lagen unter dem
Ziel (hochkant von oben Welt + 0,10 ms), 76 Zeichenaufrufe. Das Kriterium «höchstens 20 Bildpunkte Abweichung zwischen
Etappe 2 und 3» war falsch gestellt (schon eine andere Eckenzahl derselben Scheibe gibt 67 bis 166); es gilt: deckend
gegen durchsichtig bei gleichem Netz höchstens 20 (gemessen 0 bis 2).

Fable prüft, Opus setzt um. **Jede Etappe endet mit einem Bildpaar alt gegen neu** (gleiche Ansicht, gleiche
Spielzeit; bei Bewegung dazu eine Bildfolge), zuerst hochkant von oben. Bilder nach
`tools/blender/out/volcano/spiel/`. Die Bilder des Prototyps liegen in `tools/blender/out/volcano/spiel/konzept3/`
(unversioniert), seine Skripte in `prototyp-3/`.

1. **Ticket 04, See** (T3, Etappen 0 bis 3): Basis am alten See, Texturen, Shader, Kern und Ring. Kein Rendern nötig.
   Bildpaar und Bildfolge an den Nutzer.
2. **Ticket 05, Hang, Feuer, Kulisse** (T3, Etappe 4): zuerst Proberender des Hangs, Gestaltungsprüfung durch Fable
   an Spielbildern neben dem alten Hang, Bildpaar an den Nutzer; erst danach das Endrendern.
3. **Abschluss:** Schema, `pack.mjs`, README, Review durch Fable, Abnahme am Poco durch den Nutzer; danach Referenzen
   des Bildvergleichs (`de`, `handy,quer,poco`) und Zusammenführen auf sein Ja.
4. **Verfeinerungen (V14)** nach Wahl des Nutzers, einzeln.

## Am Poco zu entscheiden (Nutzer)

- Gleicht der neue See dem alten (Aussehen und Bewegung)? Schlängeln die breiten Fugen zu stark (Ausschlag 1,6 m,
  auf 1,2 m senkbar)?
- Hang und Feuer: Dichte, Grösse der Flammen, Kegel.
- Fugenkanten: laufen sie stufig (8-Bit-Filter mancher Adreno; Gegenmittel Zelltextur 1024², + 4 MB)?

## Nicht geprüft

Am Poco ist nichts gemessen (T3, Abschnitt 8). Alle Bildzeiten stammen vom Desktop. Das Einblenden des deckenden Kerns
und die Naht zum Ring sind im Prototyp nicht ausgearbeitet. Der Hang ist nur in Sollwerten beschrieben; wie er
gezeichnet aussieht, zeigt erst der Proberender.
