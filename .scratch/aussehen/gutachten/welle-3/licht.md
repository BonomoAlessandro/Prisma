# Neubenotung «Licht und Strahlen» nach Welle 3 (30.12.2026, Stand 26d8c2c)

Massstab unverändert (1 = Hobby, 10 = Spitzenstudio). Nur Handy, hochkant. Belege ab `.scratch/aussehen/uebergabe/neu4/`
(Aufnahmen des heutigen Stands); `neu3/…` ist der Stand vom 28.12. (vor Welle 3). Bei Filmen steht die Zeit in Sekunden,
Einzelbilder als `film/<name>/NNNN.jpg`. Farbwerte sind an den Standbildern ausgelesen (R/G/B), Pixel als x/y.

## Note

**Neu 8, sicher** (am 28.12.: 8, knapp; am 26.12.: 8; am 23.12.: 7,5; am 21.12.: 6). Nicht am Rand: Die 8 ist nicht
mehr knapp, die 8,5 ist nicht erreicht.

## Urteil

Die 8 steht jetzt, ohne dass ich dazu sagen muss «knapp». Der Grund, der sie am 28.12. knapp machte, ist halb
behoben: Rot und Blau haben auf Sand und am Meer einen hellen Faden in der Mitte, sie sind keine flachen Farbbänder
mehr, und die Funken eines Treffers sind auf hellem Grund zu sehen. Dazu kommt Licht, das nicht auf meiner Liste stand
und mehr wiegt als diese zwei Punkte: Bei Planeten und Sternen glüht nach der Welle das Gitter nach, und die Adern des
Steins füllen sich mit Sternenstaub; der Lösungsmoment hat dort jetzt einen eigenen Stoff wie Wasser am Meer und Staub
in der Wüste. Die Landung der Reise setzt ein Licht mit Ring aufs Brett, das auch auf Sand trägt, und die Weigerung
spricht zwei Wörter statt eines (Rot doppelt für «steht fest», ein blasser Schein für «jetzt nicht»).

Für die 8,5 reicht es nicht, und zwar aus dem Grund, den ich am 28.12. genannt habe: Der ruhende Strahl ist weiter
ein stehendes Bild, das Licht lebt nur in den Augenblicken (Komet, Treffer, Lösung, Wechsel). Auf hellem Grund bleibt
ausserdem ein Gefälle: Grün und Cyan haben einen fast weissen Kern (214/248/185 und 190/235/246), Rot und Blau einen
aufgehellten (255/150/108 und 159/170/252), und Weiss ist dort weiter halb so breit wie die Farben. Den heissen Kern
gab es nur als Vergleich, das breite Weiss hat der Nutzer abgewählt; beides ist damit entschieden und bleibt als
kleiner Abzug. Und niemand hat das Ganze am Poco im Tageslicht gesehen.

## Was sich gegenüber dem 28.12. geändert hat

**Selbst geprüft, ob nur das Gewählte anders ist: ja.**
- *Standbilder:* alle 24 in `ganz/`, alle 46 in `nah/` und 21 aus `oberflaeche/` mit einem eigenen Leser gegen `neu3`
  gelegt (3 Pixel Nachsicht), dazu gegen die zweite Aufnahme des alten Stands (`neu4-kontrolle/`). In der Wüste, wo
  nichts schwebt, bleiben je Bild 423 bis 1284 von 2,6 Millionen Pixeln, gleich viel wie in der Kontrolle (276 bis
  1287); sie liegen als feine Linien in den roten und blauen Strahlen und an den Ringen von Kombinator und Filter. Am
  Meer und bei den Sternen schwebt das Brett; dort habe ich `vergleich/licht-farbspiel-meer.jpg` (feste Uhr)
  angesehen: Es weichen nur die roten und blauen Strahlen und zwei Ringe ab.
- *Querschnitte* (`ganz/welt-3-geloest.jpg`): Weiss in Zeile 1100 gleich (Kern 239/239/237 gegen 237/237/234, rund
  8 Pixel breit); Blau in derselben Zeile gleich breit (rund 18 Pixel), Flanke gleich (108/96/203 gegen 113/99/204),
  nur der Kern heller (siehe unten). Grün und Cyan unverändert.
- *Zeit:* Die Abläufe sind gleich getaktet. Am ersten Treffer in der Wüste stehen Ring und Stern in beiden Ständen
  bei gleichem Abstand zum Treffer in derselben Phase (`film/welt-3-hoch`, `neu3` Bilder 0426–0453 ab 7,10 s, `neu4`
  0372–0399 ab 6,89 s). Letzter Zug bis Karte und «Weiter» bis spielbar liegen je Welt höchstens 0,11 s auseinander
  (`zeiten.md`, innerhalb der Streuung).
- *Code:* `strahlen.js` unterscheidet sich in zwei Werten (Kern von Rot 0,35 → 0,6, von Blau 0,4 → 0,65, nur auf
  hellem Grund); die Funken hängen an einer Zeile (`levelfluss.js:514`), Nachglühen und Sternenstaub an `brett.js`.
- **Schlechter geworden ist nichts.** Eine Nebenwirkung, kein Abzug: Der Kern zieht Rot am Meer leicht ins Lachsfarbene
  (255/126/89 → 255/149/107, `ganz/welt-2-geloest.jpg`, Zeile 1250); die Flanken bleiben rot (245/100/66), eine
  Verwechslung gibt es nicht, weil das Spiel kein Orange kennt.

**Kern in Rot und Blau auf hellem Grund (`kern`).** Blau in der Wüste: Kern 135/146/246 → 159/170/252
(`ganz/welt-3-geloest.jpg`, Zeile 1100, x 414), waagrecht 132/143/252 → 152/164/250 (Spalte 600, y 1265). Rot:
255/126/88 → 255/150/108 (Spalte 490, y 924). Der Kern war vorher so hell wie der Sand daneben (Helligkeit 154 und 160
gegen rund 150), jetzt liegt er deutlich darüber (176 und 177), die Flanken darunter: Der Strahl hat zum ersten Mal ein
Profil «dunkler Saum, heller Faden» statt einer Farbfläche. Am Handy ist es ein feiner Schritt, kein Sprung
(`licht/kern-brett.jpg`, nicht vergrössert; `licht/kern-rot.jpg`, `licht/kern-blau.jpg`). Dorf und Planeten unverändert.

**Funken eines Treffers (`funken`).** Die zehn Funken in Strahlrichtung sind auf Sand rund anderthalbmal so gross und
jetzt als Tropfen zu sehen statt als Körner (`film/welt-3-hoch`: `neu4` Bilder 0378–0399, 6,99–7,34 s, gegen `neu3`
0432–0453). Sie bleiben klein und kurz (rund 0,4 s, unterhalb des Kristalls). **Achtung beim Lesen des Materials:**
Die Bögen `boegen/eng-w3-funken-wueste.jpg` und `-meer.jpg` zeigen nicht diese Funken, sondern die der Feier nach der
Lösung (`film/w3-licht-wueste-hoch/beobachtet.json`: gelöst 2,09 s, Funken ab 2,72 s). Die Feier-Funken sind
unverändert gross (`film/welt-3-hoch`, `neu3` Bilder 0573–0591 gegen `neu4` 0516–0534: gleich); grösser sind nur die
Funken eines Treffers vor der Lösung (`sprueh`, `levelfluss.js:505-515`). Das ist richtig so gebaut, aber die Tabelle
in `filme.md` führt dafür die falschen Bögen.

**Nachglühen und Sternenstaub (`nachgluehen`, `steinstoff`).** Hinter der Front der Welle leuchten bei Planeten und
Sternen die Gitterlinien rund 1 s nach, und die Adern des Bretts füllen sich mit körnigem Licht, das danach langsam
verklingt (`boegen/eng-w3-loesung-planeten.jpg`, 7,24–8,86 s; `boegen/eng-w3-loesung-sterne.jpg`, 7,35–9,05 s;
im selben Abstand zum letzten Zug gegen `neu3`: `film/welt-6-hoch`, `neu4` Bilder 1575–1671, `neu3` 1679–1775, dort nur
der Ring). Das ist der grösste Gewinn der Welle für das Licht: Die zwei dunklen Welten hatten als einzige keine eigene
Antwort des Bretts. Die Karte kommt, während der Staub noch glimmt (`film/w3-licht-planeten-hoch`, Bilder 0448–0496);
auf dem Poco deckt sie das Brett nicht, es stört nicht.

**Naht beim Wechsel (`naht`).** Das Brett ist nicht mehr leer: Das letzte Korn des alten Levels und das erste der
neuen Lampe folgen sich von Bild zu Bild (`film/w3-licht-wueste-hoch`, Bilder 0423–0425, 7,08–7,12 s). Für das Auge
bleibt ein Augenblick von rund 50 ms, in dem nur Körner stehen; in `neu3` waren es rund 100 ms ohne alles
(`neu3/boegen/eng-wechsel-sand.jpg`, 14,13–14,23 s). Bei den Planeten erscheint die neue Lampe zuerst als Lichtpunkt
und zieht das Auge (`boegen/eng-w3-naht-planeten.jpg`, 11,07–11,41 s). Kleiner, echter Gewinn. Unverändert: Zwischen
«Steine stehen» und «Licht läuft ein» liegen rund 0,3 s (`boegen/eng-w3-naht-wueste.jpg`, 7,48–7,82 s).

**Licht der Weigerung und der Führung.**
- *Doppelte rote Welle:* zwei Ringe nacheinander, der zweite grösser, zusammen rund 0,5 s; auf Sand und im Dunkeln
  klar (`boegen/eng-w3-nein-hell-spiegel.jpg`, 0,97–1,43 s; `boegen/eng-w3-nein-dunkel-spiegel.jpg`).
- *«Jetzt nicht» im Dorf:* statt der roten Welle öffnet sich das Dunkel um den getippten Stein mit einem blassen
  Schein, der Kegel am richtigen Stein pulst warm (`boegen/eng-w3-jetztnicht-brett.jpg`, 3,03–3,57 s). Als Licht
  leiser als die rote Welle vom 28.12., als Sprache sauberer: Rot heisst jetzt überall «steht fest».
- *Lektion «steht fest»:* die doppelte Welle in voller Stärke, im hellen Kegel aber schwächer als auf Sand
  (`boegen/eng-w3-lektion-stein.jpg`, 2,95–3,42 s). Sie trägt; der zweite Ring verliert sich am Rand des Kegels.
- *Landung:* ein Stern setzt auf, ein weisser Ring läuft über gut ein Feld und verblasst in rund 0,25 s; auf Sand
  gut zu sehen (`boegen/eng-w3-landung-wueste-nah.jpg`, 16,81–17,06 s). Dieselbe Form wie der Trefferring: eine Sprache.

## Die Liste vom 28.12.

1. **Abnahme am Poco im Tageslicht: offen.** Liegt beim Nutzer.
2. **Heisser Kern für Rot und Blau auf Sand: teilweise.** Gebaut ist der helle Kern (Werte oben); `kern-heiss` war nur
   Vergleich und kam nicht zur Wahl. Rot und Blau bleiben die zwei dunkelsten Strahlen auf hellem Grund.
3. **Weiss und Gelb auf Sand so breit wie die Farben: offen, vom Nutzer abgewählt** (`weissbreit`). Weiss rund
   8 Pixel, Blau rund 18 Pixel (`ganz/welt-3-geloest.jpg`, Zeile 1100), unverändert. Entschieden; bleibt als Abzug.
4. **Funken des Treffers auf hellem Grund 1,5-mal: erledigt** (Beleg oben, `film/welt-3-hoch`).
5. **Fächer im Prisma: offen.** `faecher` kam nicht zur Wahl. `nah/welt-3-prism.jpg`, `nah/welt-6-prism.jpg` unverändert.
6. **Roter Rand des festen Spiegels im Kegel kräftiger: offen.** Der Rand bleibt im Kegel blassrosa
   (`boegen/eng-w3-lektion-stein.jpg`, 2,80–2,93 s); die volle rote Welle der Lektion macht den Punkt kleiner, weil
   jetzt die Welle «fest» sagt und nicht der Rand.
7. **Vignette auf den Tagwelten: offen.** `vignette` kam nicht zur Wahl.
8. **Ruhender Strahl strömt; Schein von unten im Vulkan: offen.** `atem` und `strahl-kurz` sind im Review
   ausgeschieden. Es bleibt der Schritt zur 8,5.
9. **Harter weisser Strich an der Brettkante der Planeten im steilsten Blick: offen, unverändert**
   (`ganz/welt-5-ruhe-oben.jpg`, untere Kante, rund 560–800/1675).
10. **Rote Welle am Brettrand begrenzen: offen, vom Nutzer gelassen** (`wellenrand`). Entschieden.

## Neu gefunden

- **Falsche Bögen für `funken` auf hellem Grund** (siehe oben): `eng-w3-funken-meer`, `-wueste`, `eng-w3-treffer-meer`
  und `-wueste` zeigen die Lösung, also die unveränderten Funken der Feier. Kein Fehler im Spiel; die Tabelle in
  `filme.md` belegt die Wahl dort nicht. Die grösseren Funken sind in `film/welt-3-hoch` (6,9–7,4 s) zu sehen und
  nach der Mitschrift auch in `film/bestwert-hoch` (Treffer bei 10,05 s; nicht angesehen), beide mit Pixeldichte 1.
- **Rot am Meer zieht ins Lachsfarbene** (Werte oben). Gering; zu prüfen am Gerät im Tageslicht.
- **Zwei Klassen von Kern auf hellem Grund:** Grün 214/248/185 (`ganz/welt-3-geloest.jpg`, Zeile 1100, x 614) und Cyan
  190/235/246 (Zeile 1215, x 860) fast weiss, Rot und Blau aufgehellt, Weiss schmal. Vorher fiel das nicht auf, weil
  Rot und Blau gar keinen Kern hatten; jetzt sieht man, dass die Familie nicht ganz einheitlich ist. Gering.
- **Der Ring der Welle läuft bei den Sternen als heller Bogen über das Brett hinaus ins All**
  (`film/w3-licht-sterne-hoch`, Bilder 0467 und 0479, 7,85–8,05 s). War in `neu3` schon so (`neu3/film/welt-6-hoch`,
  Bilder 1703 und 1715), dort nicht notiert. Mit dem Nachglühen wirkt es stimmig (das Licht verlässt das Brett); kein
  Abzug.

## Zur 8,5

Die 8 ist erreicht und sicher. Was darüber hinaus fehlt, nach Wirkung am Handy:

1. **Abnahme am Poco im Tageslicht.** Kein Bau. Sie entscheidet, ob Kern und Funken auf Sand draussen halten, was
   die Aufnahmen zeigen; ohne sie hängt die Note an Bildern.
2. **Der ruhende Strahl lebt** (leises Strömen in Laufrichtung, im Vulkan Schein von unten). Rund 0,25; der einzige
   Punkt, der allein zur 8,5 führt. Die zwei Versuche (`atem`, `strahl-kurz`) sind ausgeschieden; es bräuchte einen
   neuen Ansatz, und er darf die Ruhe-Bildrate nicht kosten.
3. **Eine Familie auf hellem Grund:** Rot und Blau mit heisserem Kern, Weiss so breit wie die Farben. Zusammen rund
   0,15. Beides ist entschieden (Vergleich nicht gezeigt, `weissbreit` abgewählt); es steht hier als Feststellung.
4. **Fächer im Prisma.** Gering, rund 0,1: der Ort, an dem das Spiel sein Thema zeigen könnte.
5. **Funken des Treffers länger oder zahlreicher auf hellem Grund.** Gering, rund 0,05.
6. **Kleine Reste:** roter Rand des festen Spiegels im Kegel, Vignette auf den Tagwelten, weisser Strich an der Kante
   der Planeten, rote Welle am Brettrand. Zusammen unter 0,1.

Ehrlich: Ohne Punkt 2 bleibt es bei 8, auch wenn 3 bis 6 gebaut würden. Am zurückgestellten Paket «Kristall und Glas»
hängt diese Note nicht; es würde dem Licht nur dort helfen, wo es durch Glas geht (Prisma, Filter).

## Nicht beurteilbar

- Kein echtes Gerät, kein Tageslicht, keine OLED-Anzeige: Kern, Funken und die blasse Antwort «jetzt nicht» sind nur
  an Aufnahmen beurteilt.
- **Grössere Funken auf hellem Grund aus der Nähe:** kein Bogen und kein scharfer Film zeigt einen Treffer vor der
  Lösung an Meer oder Wüste; beurteilt an `film/welt-3-hoch` mit Pixeldichte 1. Am Meer gar kein Bild.
- Bewegung nur an Bögen und Einzelbildern, kein laufender Film; wie weich Nachglühen und Naht wirken, ist aus
  Bildfolgen geschlossen. Töne (auch Sternenstaub und Landeton) und Haptik nicht beurteilt.
- Nachglühen im Bergwald, am Meer, in Wüste und Vulkan nur als Vergleich angesehen (dort unverändert nach Bild);
  Vulkan gar nicht (kein Bogen `eng-w3-loesung-vulkan`).
- Mit «weniger Bewegung»: kein Bild. Eishöhle, Würfel-Level, Querformat: kein Material.
- Gerechnet verglichen sind alle genannten Standbilder. Angesehen: die sieben Paare in `licht/`, die Bretter
  `ganz/welt-<w>-ruhe.jpg` und `-geloest.jpg` aller Welten, `ganz/welt-5-ruhe-oben.jpg`; die Bögen
  `eng-w3-funken-wueste`, `-meer`, `-planeten`, `eng-w3-treffer-wueste`, `eng-w3-loesung-wueste`, `-meer`,
  `-planeten`, `-sterne`, `eng-w3-naht-wueste`, `-planeten`, `eng-w3-jetztnicht-brett`, `eng-w3-nein-hell-spiegel`,
  `eng-w3-nein-dunkel-spiegel`, `eng-w3-lektion-stein`, `eng-w3-landung-wueste-nah`, aus `neu3` `eng-treffer-sand` und `eng-wechsel-sand`; dazu
  Einzelbilder aus `film/welt-3-hoch`, `film/welt-6-hoch` (beide Stände), `film/w3-licht-wueste-hoch`,
  `-planeten-hoch`, `-sterne-hoch`, `-wald-hoch`. Nicht angesehen: `eng-w3-funken-sterne`, `eng-w3-treffer-meer`,
  `-planeten`, `-sterne`, `eng-w3-loesung-wald` als Bogen, `eng-w3-naht-wald`, `-meer`, `-sterne`. Nichts aufgenommen,
  nichts gestartet; die Hilfsskripte (JPEG-Leser in Node) liegen nur im Scratchpad.
