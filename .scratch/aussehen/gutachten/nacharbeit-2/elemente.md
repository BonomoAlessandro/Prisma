# Neubenotung «Spielsteine» nach der Nacharbeit zu Welle 2 (28.12.2026, Stand 08814e8)

Massstab unverändert (1 = Hobby, 10 = Spitzenstudio). Nur Handy, hochkant. Belege ab `.scratch/aussehen/uebergabe/neu3/`
(Aufnahmen des heutigen Stands); `neu2/…` ist der Stand vom 26.12. Standbilder haben Pixeldichte 2,75, Filme 1. Bei Filmen
steht die Zeit in Sekunden. Farbwerte sind an den Standbildern ausgelesen (R/G/B).

## Note

**Neu 7** (am 26.12.: 7; am 23.12.: 6,5; am 21.12.: 5).

## Urteil

Die Note bleibt, aber sie steht jetzt am oberen Rand: Die Nacharbeit hat die zwei Punkte der Liste erledigt, die ihr
zugedacht waren, und das ist rund ein Viertelpunkt. Der Filter ist auf Sand und Meer kein Geist mehr, seine Farbe liest
man am Handy auf den ersten Blick; im Dorf steht das genannte Ziel in voller Helligkeit im Dunkeln. Für die halbe Stufe
reicht es nicht, weil der Filter seinen Gewinn mit zwei neuen Schwächen bezahlt: Auf hellem Grund ist er kein Glas mehr,
sondern ein kleiner, deckender Farbstein mit feinem Kantennetz, und er hat jetzt denselben Farbton und dieselbe Helligkeit
wie der Kristall, neben dem er im ersten Level der Wüste steht. Alles Übrige ist Bild für Bild gleich wie am 26.12., also
auch das Urteil: lesbar und sauber, aber nicht begehrenswert (Kristall flach schattiert, Spiegelglas eine getönte Platte,
Kombinator milchig, Prisma auf Sand ein grauer Schleier, feine Teile als Haarlinien).

## Was sich gegenüber dem 26.12. geändert hat

**Geprüft, ob nur das Genannte anders ist: ja.** Alle 46 Bilder in `nah/`, alle 24 in `ganz/`, die sechs
`oberflaeche/rezept-<welt>.jpg` und die Filme `welt-1` bis `welt-6`, `weigern-sand`, `weigern-dunkel`, `bedienung`,
`bestwert`, `nach-geloest`, `reise` sind Pixel für Pixel gegen `neu2` gelegt (mit 2 bis 3 Pixeln Nachsicht, Filme an
gleichen Abständen zum Tipp). An den Steinen weichen nur Kristalle und Filterkörper ab, und nur in ihrer Drehlage (beide
drehen langsam). Sonst unterscheidet sich, was sich bewegt (Lava in `nah/welt-4-target.jpg`, Glühwürmchen, Wellen) oder
zur Oberfläche gehört (Rauten der Kopfzeile, Kapsel und Karte mit 16 Punkten Rand). **Kein Befund.** Dazu passt der
Code: Zwischen cca6aff und 08814e8 hat `elemente.js` nur den Filter angefasst (`FILTER_SATT`, `elemente.js:1387-1408`,
`:1432`, `:1454`). Nur zur Aufnahme: In `nah/welt-3-geloest-nah.jpg` und `nah/welt-3-nah.jpg` steht die Kamera um einige
Pixel anders, der Inhalt ist gleich.

**Filter auf hellem Grund.**
- *Wüste und Meer: Farbe ja, Glas nein.* Der Körper ist von Blassmint (oben 180/223/168) zu sattem Grün (90/194/80)
  geworden, die Kanten sind hell in der eigenen Farbe (`oberflaeche/filter-wueste.jpg` gegen
  `neu2/oberflaeche/rezept-wueste.jpg`, gleiche Stelle; `oberflaeche/filter-nah.jpg`, Zeilen 1 bis 3). Am Handy liest
  man «grüner» bzw. «roter Stein» sofort, und mit Licht stimmt die Aussage: Weiss geht hinein, Rot kommt heraus, Rot
  bleibt am grünen Filter stecken (`filter-nah.jpg`, rechte Spalte; im Film `film/welt-3-hoch`, 9,8 s: die beleuchteten
  Filter sind grün und rot statt weisslich). Durchsicht und Glanzpunkt fehlen aber ganz (Deckkraft 0,9, Spiegelung
  zurückgenommen, `elemente.js:1389`): Der Sockel scheint nicht durch, die Flächen sind gleichmässig matt. Das ist ein
  geschliffener Farbstein, kein farbiges Glas. Zu satt ist er nicht, eher stumpf.
- *Neu: Verwandtschaft mit dem Kristall.* Filter und Kristall haben fast dieselben Werte (Grün 90/194/80 gegen
  104/205/81, Rot 223/61/55 gegen 218/31/35) und stehen beide auf dem rot gerahmten festen Sockel. In «Sandkorn» steht
  der rote Filter direkt neben dem roten Kristall, der grüne direkt über dem grünen (`oberflaeche/filter-wueste.jpg`,
  Pixel 795/1395 gegen 925/1395 und 400/1390 gegen 393/1505). Es trennen nur noch Grösse (rund 14 gegen 21 Punkte breit),
  Kantennetz und der Bodenring, der mit 0,008 eine Haarlinie ist (`elemente.js:1439`). E7 «Filter gleich Kristall»
  vom 21.12. ist damit auf hellem Grund wieder teilweise offen. Gewicht: mittel.
- *Dorf: besser, aber verhalten.* Gelöst ein klarer grüner Stein mit hellen Kanten; abgedunkelt (Übung 3, Schritt 1)
  nur etwas tiefer grün als vorher (`oberflaeche/filter-nah.jpg`, Zeile 4; `oberflaeche/dorf-uebung-3-schritt-1.jpg`
  gegen `neu2`). Dort trägt der Farbwechsel des Strahls, nicht der Stein.
- *Dunkle Bretter: wirklich gleich.* `nah/welt-5-filter.jpg` und `nah/welt-6-filter.jpg` weichen von `neu2` nur in
  der Drehlage ab (Körper 50/64/76 gegen 49/64/77, 177/222/235 gegen 176/222/234); der Wert `satt` ist ausser an Meer,
  Wüste und im Dorf 0 (`brett.js:2054-2095`). Folge: Der Filter hat jetzt zwei Stoffe, leuchtendes Glas im Dunkeln und
  deckenden Stein im Hellen. Jeder passt zu seinem Grund, zusammen sind sie nicht ein Material.

**Dorf.**
- *Das genannte Ziel bleibt hell: gelungen.* In Übung 1, Schritt 1 ist der Kristall ein weisser Stein mit seinem
  Rezeptring statt eines grauen Knaufs (Körper 206/205/205 statt 100/100/102, `oberflaeche/dorf-uebung-1-schritt-1.jpg`,
  Pixel 787/1263), ohne zweiten Kegel. Ebenso das Prisma in Übung 2 (`film/uebung-2-hoch`, 2,0 s) und die Kristalle der
  späteren Schritte (Übung 2 ab 8,3 s vier Steine zugleich; Übung 3 ab 6,3 s; Übung 4 ab 4,4 s).
- *Falscher Stein:* Die rote Welle öffnet für rund 0,75 s das Dunkel um den getippten Stein; man sieht ihn dabei in
  voller Helligkeit (`boegen/eng-falsch-1-stein.jpg`, 3,92–4,45 s; Kristall in `film/falsch-4-hoch`, 7,82–8,5 s).
- *Unverändert offen:* Lampe, fester Spiegel und der Spiegel von der Kante sind im Abgedunkelten weiter dunkel auf
  dunkel (`oberflaeche/dorf-uebung-1-schritt-1.jpg`, Pixel 150/1255, 425/927 und 795/932). Das ist entschieden und
  bleibt als Abzug.

## Zur 8

Aus der Liste vom 26.12. **erledigt:** Punkt 3 (Filter satter) und Punkt 4 (Ziel im Dorf nicht abdunkeln). **Entschieden
und kein Punkt mehr:** die Kante der Spiegel (dunkelste Stufe; der feste Spiegel bleibt auf dunklen Brettern das
blasseste Stück). Offen, nach Wirkung am Handy:

1. **Kristall mit Innenleben, klares Glas an Kombinator und Filter.** Schwer, es ist der Abstand zwischen «lesbar» und
   «begehrenswert». Kein Paket, vom Nutzer zurückgestellt («Kristall und Glas»); P10 trifft es nicht. Ohne dieses
   Paket sind bei den Spielsteinen höchstens 7,5 möglich.
2. **Feine Teile auf Mindestgrösse** (Kardanringe, Filterring, Pfeil des Kombinators, Füsse; alle unverändert). Mittel,
   rund 0,2. **P10 trifft es.** Der Filterring als Band ist mit dem heutigen Filter wichtiger geworden: Er ist das
   Zeichen, das ihn vom Kristall trennt.
3. **Filter und Kristall gleicher Farbe auseinanderhalten** (neu, siehe oben). Mittel, rund 0,1. **Keinem Paket
   zugeordnet;** P10 hilft nur über den Filterring aus Punkt 2. Die Form bleibt; es fehlt ein Abstand im Tonwert oder
   in der Deckkraft.
4. **Spiegelglas mit dem Himmel der Welt; Spiegel von der Kante im Dorf.** Gering, zusammen rund 0,1. **P10 trifft
   beides** (Zenitfarbe; Knauf nur als Vergleich).
5. **Prisma: Fächer im Glas; auf Sand ein grauer Schleier** (`nah/welt-3-prism.jpg`). Gering. **P10 trifft den Fächer,**
   den Schleier auf Sand nicht.
6. **Kleine Reste, hingenommen und in keinem Paket:** heller Fleck neben frontalen Spiegeln im All
   (`ganz/welt-5-ruhe.jpg`, Pixel 742/1197), roter Stein auf rotem Sockel (`nah/welt-3-target.jpg`), Treppenstufen an
   Kanten auf Sand (`oberflaeche/filter-wueste.jpg`, alle Sockel).

Ehrlich: Mit P10 (Punkte 2, 4, 5) komme ich auf 7,5, sofern Punkt 3 dabei mit aufgeht. Die 8 liegt hinter Punkt 1.

## Lücken des Materials

- Kein echtes Gerät, kein Tageslicht. Ob das Kantennetz des Filters (Linien von einem Pixel, rund 0,4 Punkte) beim
  Drehen ohne Kantenglättung flimmert, zeigen weder Standbilder noch Filme mit Pixeldichte 1.
- Filter auf hellem Grund nur in Grün und Rot (Wüste), Grün (Meer, Dorf); Blau, Cyan, Magenta, Gelb auf Sand: kein
  Bild. Filter im Bergwald und im Vulkan (dort nach Code unverändert): kein Bild.
- Bewegung nur an Bögen und Einzelbildern; Töne und Haptik nicht beurteilt.
- Blocker auf hellem Brett, festes Prisma, fester Kombinator, Würfel-Level, Eishöhle: kein Material.
- Alle Bilder in `nah/` und `ganz/` sind gerechnet verglichen, rund 40 davon auch angesehen (alle 34 Ausschnitte der
  Steine, dazu Wüste, Meer und Planeten als ganzes Brett). Angesehen ausserdem: `oberflaeche/filter-nah.jpg`,
  `filter-wueste.jpg`, `filter-dorf.jpg` (die übrigen Filterbilder nur über ihre Ausschnitte in `filter-nah.jpg`),
  `dorf-uebung-1-schritt-1.jpg`, `dorf-uebung-3-schritt-1.jpg`, `dorf-uebung-4-schritt-3.jpg`; die Bögen
  `eng-falsch-1-stein`, `eng-falsch-1-brett`, `eng-falsch-1-fest`, `eng-falsch-4-brett`, `eng-kegel-aus`,
  `eng-kegel-weigern`, `eng-kegel-mischung`, `eng-treffer-sand`. Nichts aufgenommen, nichts gestartet.
- Aus `auffaellig.md` selbst nachgesehen: Treppenstufen (zählt wie am 26.12., gering) und «Kristall leuchtet schon
  gelb» (zählt nicht: Der gelbe Kristall zeigt seine Körperfarbe, der Schein um ihn ist grün; gleich wie in `neu2`).
