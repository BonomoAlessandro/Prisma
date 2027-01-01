# 12: Welle 2 nach der Wahl: Gewähltes wird Standard, Schalter und Verworfenes fallen weg

**Spec:** ../spec.md (Welle 2) · Wahl: ../welle-2-wahl.md (wörtlich, mit der Liste «wird Standard» und «fällt weg») ·
Nahtstellen der Schalter: 06-welle-2-nahtstellen.md · Übergabe: ../STAND.md, Abschnitt «Stand am 25.12.2026»

**Status:** erledigt (gemergt als edf156a am 25.12.2026)

**Blocked by:** nichts (07 bis 11 sind gemergt)

## Ziel

Ohne jeden Schalter verhält sich und zeigt sich das Spiel genau so wie heute mit
`?w2=knoepfe,glas-dicht,tastenton,karte,dorf-satz,welt-wagen,dorf-uebersicht,lampe,angebot,vorladen,einstieg,angebot-gold,ablauf,band,lang-nur,hand,schein,kopf,rauten,schleier-kraeftig`.
Der Schalter `?w2=` und `src/seite/welle2.js` gibt es danach nicht mehr. Das ist ein reiner Umbau: Am gewählten
Aussehen und Verhalten ändert sich nichts, auch nichts «zum Besseren».

## Umfang

1. **Gewähltes wird Standard** (20 Namen, siehe Wahl): Jede Abfrage `welle2('<name>')` und jede Klasse
   `html.w2-<name>` dieser Namen fällt weg, der neue Zweig bleibt allein stehen. Der alte Zweig, den er ersetzt hat
   (alter Einstieg mit sechs Tafeln und altem Angebot, alte Knopfleiste, altes Feld «Gelöst», einzeilige Kopfzeile,
   alter Ablauf im Dorf mit `schritte`/`nebenbei`, wo `schritteW2`/`nebenbeiW2` an ihre Stelle treten), wird gelöscht
   samt allem, was dann niemand mehr braucht (Funktionen, Konstanten, CSS-Regeln, Texte in `de.json` und `en.json`).
   Namen mit «W2» oder «w2» im Code und in den Textschlüsseln (`schritteW2`, `geschichte.w2.…`) bekommen den
   schlichten Namen des ersetzten Teils.
2. **Verworfenes fällt weg** (14 Namen, siehe Wahl): Zweig, CSS, Texte, Töne (`glocke`) und Tests dieser Varianten
   löschen; es bleibt, was heute ohne Schalter gilt. Ausnahme zum Nachdenken: Wo ein verworfener Name nur zusammen mit
   einem gewählten gebaut wurde (etwa `schild` im Ablauf, `kegel2`, `nicken`), bleibt genau das Verhalten, das die
   gewählte Liste oben heute zeigt.
3. **CSS:** Die Regeln aus `src/stil/w2-*.css` wandern ohne `html.w2-…` in die Dateien, in die sie fachlich gehören
   (wo sie eine alte Regel überschreiben, ersetzt die neue die alte; keine doppelten Regeln, keine
   Spezifitäts-Krücken). Die fünf Dateien und ihre `@import` fallen weg. Achtung Spezifität: `html.w2-x .a` schlägt
   heute `.a.b`; nach dem Umzug muss das Bild trotzdem gleich bleiben (dafür ist der Pixelvergleich da).
4. **Tests und Proben:** `tests/logic.test.mjs`, `tests/texte.test.mjs`, `tests/geschichte-probe.mjs` (kennt heute
   `karte` und `ablauf` nicht: an den neuen Standard anpassen, die eigene Abfrage `welle2(…)` dort fällt weg),
   `tests/app-probe.mjs:81` und `tests/bildvergleich.mjs:411` (wählen den Knopf des Angebots per `nth-child`: auf
   `data-wahl="ueben|los"` umstellen), dazu jede weitere Probe, die das alte Verhalten annimmt (`brett-probe`,
   `sprachwechsel-probe`, `app.test`, `geschichte.test`, Testschnittstelle). Tests des Verworfenen löschen, Tests des
   Gewählten ohne Schalter weiterführen. Keine Abdeckung verlieren.
5. **Kommentare und Doku:** Verweise auf `?w2=…` in Kommentaren berichtigen (der Kommentar beschreibt, was der Code
   tut, nicht seine Geschichte). `README.md` (Abschnitt Tests, Adress-Schalter), `CONTEXT.md` (Begriffe: Kapsel, Karte,
   Band, Kicker, Raute, Angebot, wo sie fehlen oder Altes beschreiben) und `docs/` nachführen, soweit sie das Ersetzte
   beschreiben. `CLAUDE.md` und `.scratch/aussehen/STAND.md` fasst der Auftraggeber selbst an.
6. **Nicht anfassen:** `tests/bildvergleich/referenz*/` (keine `--write`; die Referenzen sind bis nach Welle 3
   veraltet), `bilder/`, `main`, die Werkzeuge unter `.scratch/aussehen/uebergabe/` (nur lesen und benutzen; neue
   Werkzeuge dorthin sind in Ordnung), `PRISMA_SCHALTER` als Mechanik der Werkzeuge (bleibt, auch wenn es gerade
   keinen Schalter mehr gibt, sofern andere Schalter wie `?t=` darüber laufen).

## Beleg (Abnahme)

- **Pixelvergleich im Handyformat (hochkant, wie die bisherigen `*-gleich.mjs`):** «vorher» aus der Arbeitskopie
  `../prisma.worktrees/aufnahme` (Stand 2246fcc, im Code gleich wie der Ausgangsstand) mit der Schalterliste oben,
  «nachher» aus der eigenen Arbeitskopie ohne Schalter. Mindestens: Menü, Übersicht (mit und ohne gelöste Level,
  Dorf fertig und offen), Einstellungen; Prolog jede Tafel, Angebot, beide Wege (Üben, Gleich in den Wald) je am
  Ende der Überblendung; im Dorf jede Übung in jedem Schritt der Führung, die Hand, das lange Drücken mit Füllring,
  der Kegel beim Weigern, das Band, «Gelöst» im Dorf (jede Übung), Ende des Dorfs; je Welt ein Brett am Anfang, mit
  einem getroffenen Ziel, mit Hinweis, «Gelöst» (erste Lösung, Bestwert, kein Bestwert), Abschluss der Welt mit Satz
  und Kleinem Wagen; Kopfzeile bei langem Titel; Querformat des Handys für Kopfzeile, Kapsel und Karte. Mit fester
  Zeit (`?t=`), wo Animationen laufen. Erwartet: Abweichung 0. Jede Abweichung einzeln erklären (nur «Animation
  nach der echten Uhr» zählt als Erklärung, und nur wenn «vorher» gegen «vorher» dieselbe Streuung zeigt).
- **Kontaktbogen** der «nachher»-Bilder (ein Bogen je Bereich: Oberfläche, Einstieg, Dorf, Welten) unter
  `uebergabe/welle-2/fest/`, damit der Auftraggeber die gewählte Zusammenstellung am Stück durchsehen kann.
- **Dorf ohne Sackgasse:** Die Prüfung aller Stände der Führung (aus dem Review von P5, in `tests/logic.test.mjs`)
  läuft auf dem neuen Standard grün.
- **Tests:** `logic`, `testschnittstelle`, `texte`, `app`, `geschichte`, `loesungsplan`, `rezept`, `speicher`,
  `typecheck`, `golden`; Build ohne neue Warnung; Proben ohne Zeitmessung `geschichte-probe` (ganz und `--dorf`),
  `app-probe`, `sprachwechsel-probe` im Handyformat. Kein Bildvergleich gegen Referenzen, nichts im Desktopformat,
  nichts auf Englisch ausser `texte`.
- `grep -rn "w2\|welle2\|W2" src tests tools README.md CONTEXT.md docs` findet nichts mehr, was den Schalter meint.

## Bericht

Was gelaufen ist und mit welchem Ergebnis, was nicht gelaufen ist, jede Abweichung im Pixelvergleich, jede Stelle, an
der die gewählte Zusammenstellung ohne die verworfenen Teile auffällt (etwa Dorf ohne Schild), und was gelöscht wurde
(Zeilen je Datei). Nichts beschönigen; ein Agent ist nicht die Abnahme.
