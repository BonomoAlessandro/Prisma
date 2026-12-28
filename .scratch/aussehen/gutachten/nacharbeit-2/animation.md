# Gutachten «Animation» nach der Nacharbeit zu Welle 2 (28.12.2026, Stand 08814e8, Aufnahmen `neu3`, Handyformat 390 × 844)

**Note neu: 7,5** (am 21.12.2026: 6, am 23.12.2026: 7, am 26.12.2026: 7,5). Massstab unverändert: 1 = Hobby,
10 = Spitzenstudio. Die Zahl bleibt, der Stand ist klar besser: Am 26.12. lag die 7,5 in der Mitte, heute liegt sie am
oberen Rand; zur 8 fehlen noch rund zwei bis drei Zehntel.

Belege liegen unter `.scratch/aussehen/uebergabe/neu3/` (Bögen `boegen/…`, Einzelbilder `film/<name>/NNNN.jpg`), Zeiten
in Sekunden ab Filmbeginn, aus den Bögen, aus `zeiten.json`, `tipps.json` und `beobachtet.json`. Ein Tipp ist im Bild
rund 0,1 s nach dem Loslassen zu sehen (`filme.md`); Aussagen über die Verzögerung der Eingabe mache ich darum keine.

## Urteil

Die Nacharbeit hat getan, wofür sie da war: Die Nahtstellen der neuen Teile sind zu. Die Knöpfe des Angebots blenden
in rund 0,17 s aus, der Kicker kommt mit dem Satz, in den Überblendungen stehen nie zwei Sterne, der Satz des Abschieds
bleibt stehen, der Lichtkegel der Führung geht weich, der Füllring schliesst und steht geschlossen, bevor der Stein
dreht, und beim Schliessen der Übersicht gibt es nie zwei Kopfzeilen. Dazu kommt Neues, das in der Zeit stimmt: Die
Antwort auf den falschen Stein im Dorf (roter Ring 0,3 s, das Dunkel öffnet sich, der Kegel des richtigen Steins pulst
einmal) ist die beste neue Bewegung dieser Runde, und der Abschluss einer Welt hat mit dem grossen Wagen und dem
aufleuchtenden Stern endlich einen eigenen Moment. Schlechter geworden ist nichts Wesentliches; der Prolog ist 6,9 s
kürzer, ohne gehetzt zu wirken.

Für die 8 reicht es noch nicht, weil ein Fachkollege an drei Stellen sofort hängen bliebe, und keine davon war Teil der
Nacharbeit. Erstens der allererste Tipp jeder Sitzung: Zwischen Start und Menü stehen weiter gut 0,4 s lang zwei
Schriftzüge «PRISMA» im selben Bild, und 0,2 s nach dem Aufsetzen ist noch nichts geschehen. Zweitens die Belohnung in den zwei
Schlusswelten: Auf Planeten und Sternen ist die Welle ein dünner Doppelring, der in 0,7 s durch ist, während Wüste und
Vulkan ein Bild aus eigenem Stoff zeigen; das Spiel wird gegen Ende leiser statt lauter. Drittens die Wege zwischen den
Welten: Vom Dorf in den Bergwald sind es weiter 15,5 s und zwei Tipps, der erste davon wird nur durch das Verschwinden
von «TIPPEN» quittiert, und die Reise landet ohne Akzent. Alles drei steht in Welle 3.

Daneben habe ich eine Handvoll kleiner Dinge gefunden, die keinem Paket zugeordnet sind (unten «Neu», 1 bis 6): Die
tippende Hand springt in einem Bild ins Bild, während die drückende weich kommt; der echte Füllring ist im Dorf grau,
der vorgezeigte weiss; das «Nein» am festen Spiegel im Lichtkegel, also die Lektion von Schritt 2, ist blass; der
Abschluss einer Welt spielt alles in 0,55 s zugleich ab. Jedes für sich ist klein, zusammen sind sie etwa ein Zehntel.
Den Ton kann ich weiter nicht beurteilen.

## Frühere Befunde (Gutachten vom 26.12.2026)

- **B1 Drehung ohne Gewicht: unverändert (im Kern behoben).** Spiegel in rund 70 ms im Ziel (Wüste 5,07 bis 5,13 s),
  Ring 5,13 bis 5,43 s (`boegen/eng-drehung-sand.jpg`). Überschwingen und Vorwegnahme sieht man am Handy nicht; bleibt.
- **B2 Lösungsmoment: unverändert (weitgehend behoben, Kamera steht).** Wüste: Trefferring 8,91 bis 9,2 s, Lichtstoss
  9,25 bis 9,35 s, Ruhe 9,35 bis 9,51 s, Welle 9,55 bis 10,35 s, Karte ab 10,48 s (`boegen/eng-loesung-sand.jpg`).
  Letzter Zug bis Karte 1,73 bis 2,11 s, je Welt auf 0,06 s gleich wie am 26.12. (`zeiten.md`).
- **B3 Strahl springt um: behoben** (unverändert; der Komet ist im selben Bogen 9,25 bis 9,35 s zu sehen).
- **B4 Levelwechsel: im Bild behoben, ohne Ton; unverändert.** «Weiter» bis spielbar 1,13 bis 1,38 s (`zeiten.md`);
  Karte weg 13,93 bis 13,98 s, Abbau bis 14,13 s, Aufbau 14,23 bis 14,9 s, Strahlen bis 15,4 s
  (`boegen/eng-wechsel-sand.jpg`). In `src/seite/ton.js` gibt es weiter keinen Klang für Abbau und Aufbau (P8).
- **B5 Tafel «Gelöst»: behoben, unverändert.** Karte ab 10,48 s, Drehungen zählen 10,61 bis 10,77 s
  (`boegen/eng-loesung-sand.jpg`); Abgang ohne Geist (`boegen/eng-wechsel-sand.jpg`, 13,93 bis 13,98 s).
- **B6 Ton: nicht geprüft.** Kein neuer Klang seit dem 26.12. (in `ton.js` weiter: Drehpaar, Weigern, Schritt, Taste,
  Treffer, Stern, Akkord). Welle, Wechsel und Karte bleiben stumm.
- **B7 Weigerung: auf Sand behoben, im Dunkeln jetzt auch** (siehe Neu 7 vom 26.12.). Sand: Ring 3,28 bis 3,65 s,
  deutliches Wackeln (`boegen/eng-weigern-sand-spiegel.jpg`).
- **B8 Start, Menü, Prolog: Prolog besser, Start unverändert offen.** Tipp bei 6,50 s, losgelassen bei 6,60 s; bei
  6,70 s ist noch nichts geschehen (`film/einstieg-hoch/0324.jpg`), bei 6,80 s scheint das Menü durch (`0330.jpg`), von
  6,90 bis mindestens 7,20 s stehen zwei «PRISMA», zwei Untertitel und «Tippen zum Starten» über dem Menü (`0336.jpg`,
  `0342.jpg`, `0348.jpg`, `0354.jpg`).
  Der Prolog ist 6,9 s kürzer (`zeiten.md`), «Tippen» kommt noch in der Fahrt und stört sie nicht
  (`boegen/eng-hinweis-tafel-1.jpg`, 13,6 bis 13,9 s); Tafelwechsel und Lampe wie am 26.12. gut
  (`boegen/eng-tafelwechsel.jpg`, `boegen/eng-lampe.jpg`: Strahl wächst 24,88 bis 25,2 s).
- **B9 Zeigehand: teils zurückzunehmen.** Abgang weich (7,05 bis 7,18 s, `boegen/eng-hand-tippen.jpg`), die drückende
  Hand kommt weich (8,43 bis 8,60 s, `boegen/eng-kegel-aus.jpg`). Die **tippende** Hand aber steht in einem Bild voll da;
  das war am 26.12. schon so und ist dort übersehen worden (siehe Neu 1).
- **B10 Rückmeldung am Handy: behoben bis auf die Haptik.** Füllring im Level 16,85 bis 17,05 s, geschlossen bis
  17,11 s, dann dreht der Spiegel (`boegen/eng-ring-echt-level.jpg`). Haptik bleibt ungeprüft.
- **B11 Reise: unverändert.** Text nach dem Tipp (29,78 s) bei 30,27 s weg, Abstieg ohne Schrift. Die Landung hat
  keinen Akzent: Stern über dem Brett bei 32,29 s (`film/reise-hoch/1916.jpg`), bei 32,64 s ist er weg und das Brett
  steht stumm da (`1937.jpg`), bei 32,94 s wachsen die Strahlen (`1955.jpg`). Der dunkle runde Fleck hinter dem Satz
  steht 21,8 bis 29,8 s im hellen Himmel (`boegen/eng-abschluss-reise.jpg`).
- **U-E1 Welle der Schlusswelten: unverändert offen.** Planeten: dünner Doppelring 7,65 bis 8,35 s, Rasterlinien glühen
  bis rund 8,6 s nach (`boegen/eng-loesung-dunkel.jpg`). Sterne: Doppelring 27,6 bis 28,6 s, bei 28,79 s ist nichts mehr
  zu sehen (`boegen/welt-6-hoch-loesen.jpg`). Zum Vergleich der Vulkan mit glühenden Waben über 1 s
  (`boegen/welt-4-hoch-loesen.jpg`, 9,11 bis 10,11 s).
- **U-E2 Funkenregen, U-E3 Antwort nach «Weiter»: behoben, unverändert** («Weiter» leuchtet 10,36 bis 10,56 s,
  `boegen/eng-weiter-leuchtet.jpg`).
- **Welle 1, Neu 1 und 2: unverändert offen.** Leeres Brett im Wechsel: Wüste 14,13 bis 14,18 s
  (`boegen/eng-wechsel-sand.jpg`), Planeten 12,26 bis 12,31 s (`boegen/eng-wechsel-dunkel.jpg`). Startpuls färbt die
  Teller auf Sand milchig (`film/welt-3-hoch/0927.jpg`, 15,50 s, gegen `1017.jpg`, 17,00 s: Teller von Prisma und
  mittlerem Spiegel hellgrau statt dunkel).

**«Neu aufgefallen» vom 26.12.:**

1. **Angebot, drei harte Schnitte: behoben.** Kicker, Satz und Knöpfe blenden zusammen ein (47,02 bis 47,8 s,
   `boegen/eng-angebot-kicker.jpg`); nach der Wahl gehen Knöpfe und Tippring gemeinsam in rund 0,17 s (50,57 bis
   50,74 s, `boegen/eng-angebot-knoepfe-aus.jpg`; Wald: `boegen/eng-angebot-knoepfe-aus-wald.jpg`); «Überspringen»
   blendet (halb bei 46,46 s, `film/einstieg-hoch/2607.jpg`). Der Druckzustand des goldenen Knopfs ist zu sehen (50,47 s).
2. **Abschied, Textsprung: behoben, kleiner Rest.** Der Satz bleibt stehen (`boegen/eng-abschied-satz.jpg`). «TIPPEN»
   selbst verschwindet hart zwischen zwei Bildern (`film/uebung-4-hoch/1643.jpg`, 27,38 s, gegen `1645.jpg`, 27,41 s);
   im Prolog blendet derselbe Hinweis mit dem Satz aus (17,2 bis 17,6 s, `boegen/eng-tafelwechsel.jpg`).
3. **Lichtkegel geht in einem Bild aus: behoben.** Alter Kegel 8,43 bis 8,55 s weich aus, der neue wächst 8,53 bis
   8,7 s (`boegen/eng-kegel-aus.jpg`); in «Mischung» wandert er mit dem Licht zum Kristall (10,15 bis 10,35 s,
   `boegen/eng-kegel-mischung.jpg`).
4. **Doppelte Sterne: behoben, kleiner Rest.** Dorf: gemalter Stern bis 50,70 s aus, neuer ab 50,77 s
   (`boegen/eng-sterne-dorf.jpg`); Wald: Stern und Wagen bis 52,57 s aus, Schwarm ab 52,67 s
   (`boegen/eng-sterne-wald.jpg`). Rest: Der Stern erlischt und entsteht rund 0,1 s später an anderer Stelle neu, er
   wandert nicht; im Wald zeichnet sich der Wagen 1,4 s lang (51,0 bis 52,4 s) und wird dann in 0,2 s weggeblendet
   (`boegen/eng-blende-wald.jpg`).
5. **Zwei Schriften übereinander: beim Schliessen behoben, sonst teils.** Schliessen der Übersicht: Kopf der Übersicht
   bis 28,51 s weg, Kopfzeile des Levels ab 28,61 s (`boegen/eng-uebersicht-schliessen.jpg`). Beim **Öffnen** liegen
   beide 25,13 bis 25,21 s übereinander (`boegen/eng-uebersicht-oeffnen-kopf.jpg`). Vom Menü in den Prolog steht
   «Überspringen» nicht mehr voll da, aber bei 10,50 s liegen der erste Satz des Prologs über «LEICHT / noch nicht
   begonnen» und «ÜBERSPRINGEN» neben «PRISMA» (`film/einstieg-hoch/0449.jpg`); sauber ab 10,66 s (`0459.jpg`).
6. **Füllring in zwei Formen, schliesst nie: behoben, zwei Reste.** Eine Form, gegen den Uhrzeigersinn, überall gleich
   gross; beim echten Drücken geschlossen 22,71 bis 22,78 s, dann dreht der Spiegel (`boegen/eng-ring-echt.jpg`); auf
   blosses Tippen antwortet nur noch ein Ring (12,66 bis 13,16 s, `boegen/eng-hand-nur-tippen.jpg`); die Hand weicht
   beim eigenen Drücken (22,44 bis 22,49 s). Reste: siehe Neu 2.
7. **Weigern im abgedunkelten Dorf: für fremde Steine behoben, im Kegel unverändert.** Prisma, das nicht dran ist:
   satter roter Ring 3,82 bis 4,13 s, danach öffnet sich das Dunkel (`boegen/eng-nicht-dran.jpg`); ebenso Spiegel,
   Kombinator und Kristall (`boegen/eng-falsch-1-stein.jpg`, `boegen/eng-falsch-4-brett.jpg`). Der feste Spiegel **im**
   Lichtkegel bleibt blass (siehe Neu 3).
8. **Vom Dorf in den Bergwald: unverändert.** 15,54 s und zwei Tipps (`zeiten.md`); 28,0 bis 28,45 s Himmel ohne Text
   (`boegen/eng-abschied-dorf.jpg`). Neu gemessen: Nach dem ersten Tipp (27,18 s) geht nur «TIPPEN» (27,4 s), der Satz
   steht bis rund 28,0 s weiter, weil der Himmel des Bergwalds noch lädt (`beobachtet.json`: «forest (lädt)» bis
   28,03 s). Auf dem Handy kann das länger dauern.
9. **Abschluss einer Welt, klein: behoben.** Der Wagen ist gross, der neue Stern leuchtet sichtbar auf
   (`boegen/eng-abschluss-meer.jpg`, 12,45 bis 12,65 s). Zum Zeitverlauf siehe Neu 4.

## Neu aufgefallen

1. **Die tippende Hand springt ins Bild.** In drei Fällen steht sie von einem Bild zum nächsten voll da: Schritt 2 der
   Übung 1 (`film/uebung-1-hoch/0265.jpg`, 4,42 s, das erste Bild nach ihrem Erscheinen bei 4,40 s), nach dem falschen
   Tipp (`film/falsch-1-hoch/0230.jpg`, 3,92 s, gegen `0229.jpg`) und in Übung 4 (`film/rezept-4-hoch/1230.jpg`,
   20,50 s, ohne Hand, `1231.jpg`, 20,51 s, mit voller Hand). Die drückende Hand kommt dagegen in rund 0,17 s
   (`boegen/eng-kegel-aus.jpg`, 8,43 bis 8,60 s), und der Kegel daneben wächst 0,45 s lang. Gedacht ist ein Anflug von
   0,25 s für beide (`src/stil/oberflaeche.css:139` bis 141); warum er beim Tippen nicht läuft, habe ich nicht geklärt.
   In `neu2` war es schon so (`uebergabe/neu2/film/uebung-1-hoch/0261.jpg`). Nach einem falschen Tipp ist «sofort»
   vertretbar, beim Schrittwechsel nicht. Gewicht: klein bis mittel, die Hand ist die Figur der ersten vier Minuten.
2. **Der echte Füllring ist im Dorf nicht der vorgezeigte.** Die Hand zeigt einen weissen Ring, der mit dem Aufsetzen
   beginnt und sich 0,45 s lang füllt (`film/uebung-1-hoch/1305.jpg`, 21,75 s). Der echte ist grau, weil er unter der
   Abdunklung der Führung liegt (`1362.jpg`, 22,69 s), beginnt erst 0,18 s nach dem Aufsetzen und füllt sich in 0,22 s
   (`boegen/eng-ring-nebeneinander.jpg`; `src/drehwerte.js:18`). Im Level ist er weiss und kräftig
   (`boegen/eng-ring-echt-level.jpg`). Den späten Beginn halte ich für richtig (ein Tipp soll keinen Ring zeigen); die
   graue Farbe genau in dem Schritt, der die Geste lehrt, nicht. Gewicht: klein.
3. **Das «Nein» der Lektion ist das schwächste.** In Schritt 2 der Übung 1 heisst es «schau, was passiert»: Der feste
   Spiegel im Kegel bekommt nur einen blassrosa Rand auf weissem Schein (7,76 bis 8,2 s, `boegen/eng-kegel-weigern.jpg`;
   ganzes Bild `film/uebung-1-hoch/0474.jpg`, 7,90 s: Rot ist kaum zu finden), und 0,2 s nach dem Loslassen (7,68 s)
   ist der alte Satz schon weg und das Band leer (dasselbe Bild). Ausserhalb des Kegels ist dasselbe «Nein» seit der Nacharbeit satt (`boegen/eng-falsch-1-fest.jpg`,
   7,80 bis 8,10 s). Gewicht: klein bis mittel.
4. **Abschluss einer Welt: alles zugleich.** Karte ab 12,08 s, Wagen zeichnet sich 12,18 bis 12,41 s, die Drehungen
   zählen 12,25 bis 12,48 s, der Stern leuchtet 12,45 bis 12,65 s auf; danach steht alles still
   (`boegen/eng-abschluss-meer.jpg`; Wüste gleich, 17,45 bis 18,0 s, `boegen/eng-abschluss-wueste.jpg`). Der Lohn für zehn
   Level dauert 0,55 s und teilt sich die Aufmerksamkeit mit dem Zählwerk. Ein Studio würde staffeln: Zahlen, dann der
   Wagen Stern für Stern, der neue zuletzt mit einem gehaltenen Schlag. Die Pille «Neue Bestzeit» hat keine eigene
   Bewegung, sie steht vom ersten Bild der Karte an da (19,30 s, `boegen/eng-karte-bestwert.jpg`). Gewicht: klein.
5. **Schliessen der Übersicht: 0,3 s leerer Himmel.** Über der Wüste stehen Kopfzeile und Kapsel 28,54 bis 28,84 s
   vor blankem Blau, die Dünen kommen ab 28,84 s (`boegen/eng-uebersicht-schliessen.jpg`), das Brett ist bei 29,24 s
   halb im Bild (`film/bedienung-hoch/1688.jpg`) und steht bei 29,6 bis 29,9 s (`1709.jpg`, `1727.jpg`): rund 1,6 s
   für eine Hilfsfunktion. Gewicht: klein.
6. **Übersicht: Titel und Wahlkreis springen.** Beim Wischen folgen die Kacheln dem Finger und rasten in 0,1 s ein
   (6,88 bis 6,98 s), der Titel wechselt aber in einem Bild von «MEER» auf «BERGWALD» (6,85 auf 6,88 s), der Kreis auf der
   Sternkarte springt (`boegen/eng-uebersicht-wischen.jpg`). Gewicht: sehr klein.
7. **Level aus einer anderen Welt: 7 s, davon gut 4 s stehender Himmel.** Wahl bei 15,78 s, spielbar bei 22,65 s; von
   16,1 bis 20,7 s lädt der Himmel, zu sehen ist ein fast stehender Kleiner Wagen
   (`boegen/uebersicht-hoch-uebersicht.jpg`, 17 bis 21 s). Auf dem Laptop gemessen; wie lang es am Handy ist, weiss ich
   nicht. Gewicht: klein, eher Spielfluss.

## Was zur 8 fehlt (nach Wirkung am Handy)

1. **Start ins Menü** (P7b; rund 0,1; wiegt am schwersten, weil es jede Sitzung eröffnet). Der Tipp antwortet im selben
   Bild, und es stehen nie zwei Schriftzüge. P7b sieht genau das vor (Kopf des Menüs erst unter 10 Prozent Deckkraft
   des Starts).
2. **Reste im Brett** (P10; rund 0,1). Startpuls auf hellem Grund ohne milchige Teller, Wechsel ohne leeres Brett.
   Für die Schlusswelten sieht P10 nur ein längeres Nachglühen des Steinbretts vor (1,2 s). Das hilft den Planeten; ob
   es die Sterne trifft und ob ein Nachglühen allein die Welle auf die Höhe von Wüste und Vulkan bringt, bezweifle ich.
   Eine Welle der Schlusswelten aus eigenem Stoff ist **keinem Paket zugeordnet**.
3. **Vom Dorf in den Bergwald** (P7c; rund 0,1). Ein Tipp, kein leerer Himmel, und der Tipp bekommt eine Antwort, die
   nicht vom Laden abhängt.
4. **Kleine Nachlese im Dorf** (**neu, keinem Paket zugeordnet**; zusammen rund 0,1): tippende Hand mit Anflug wie die
   drückende (Neu 1); echter Füllring über der Abdunklung, also weiss wie der vorgezeigte (Neu 2); roter Rand im Kegel
   mit voller Deckkraft und der Satzwechsel erst nach dem Wackeln (Neu 3).
5. **Landung der Reise** (P9b; rund 0,05). Aufglühen des Bretts unter dem Stern; dazu der Fleck hinter dem Satz.
6. **Abschluss einer Welt staffeln** (**neu, keinem Paket zugeordnet**; rund 0,05): Zahlen, Wagen, Stern nacheinander,
   zusammen rund 1,2 s; die Pille mit einem kleinen eigenen Auftritt nach dem Zählen.
7. **Letzte Nahtstellen** (**neu, keinem Paket zugeordnet**; unter 0,05): Kopfzeilen beim Öffnen der Übersicht
   nacheinander; Menü ganz aus, bevor der erste Satz des Prologs kommt (der Kopf gehört zu P7b); «TIPPEN» beim Abschied
   in 150 ms aus; Schliessen der Übersicht ohne leeren Himmel (Kopfzeile und Kapsel erst mit dem Brett).
8. **Töne für Welle und Wechsel** (P8; bis 0,25, nur wenn die Hörprobe trägt).

**Ist die 8 erreichbar?** Ja, im Bild. Mit P7b und P10 und der kleinen Nachlese (Punkt 4) ist sie erreicht, P7c und P9b
sichern sie. Die Punkte 4, 6 und 7 sind zusammen etwa ein Tag Arbeit und liessen sich an P10 anhängen. Eine 8, die auch
den Ton einschliesst, kann ich weiter nicht zusagen: Dafür braucht es die Hörprobe am Poco (P8) und einen Film vom
Gerät. Über die 8 hinaus bräuchte es Ungeplantes: eine Kamera, die im Lösungsmoment mitspielt (abgewählt), und eine
eigene Welle für Planeten und Sterne.

## Lücken des Materials

- **Ton und Haptik.** Keine Tonspur; Tastenton, Tonpaar, Schlag der Weigerung und Akkord sind ungehört, die Haptik
  ist ohne Gerät. Nicht benotet.
- **Bildtakt und Verzögerung am Handy.** Die Filme stammen von einem Laptop, und jeder Tipp erscheint im Bild rund
  0,1 s nach dem Loslassen. Ob Welle, Überblendungen und das erste Wischen der Übersicht (4,2 bis 4,8 s nur rund zehn
  Bilder je Sekunde) am Poco ruckeln, wie lang das Laden des Himmels dort dauert (Abschied, Level aus einer anderen
  Welt) und wie schnell ein Tipp wirklich antwortet, ist offen. Nicht benotet.
- **Füllring unter dem Finger.** Ob der Ring (Halbmesser 36 Punkte) neben einem echten Daumen zu sehen ist, zeigt
  kein Film.
- **Nicht im Material:** schnelle Tippfolgen, Tipp während des Aufbaus und während einer Fahrt des Prologs (seit
  «Tippen» früher kommt), Abbruch der Feier durch Weiterdrehen, Würfel-Level, Abschluss der Planeten, Finale, Epilog,
  «weniger Bewegung», Englisch. Handy quer und Desktop laut Auftrag nicht.
- **Nicht Bild für Bild:** Lösungsmoment und Wechsel der Welten 1, 4 und 6 (nur Bögen im Abstand von 0,2 s und
  Zeitdaten), Abschluss des Vulkans, Übungen 2 und 3 nur an den engen Bögen der neuen Teile. Stauchen der Kristalle und
  Überschwingen sind bei 25 bis 30 Pixeln nicht sicher zu messen. Warum der Anflug der tippenden Hand ausbleibt, habe
  ich im Code nicht gefunden.
